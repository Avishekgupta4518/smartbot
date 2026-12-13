import { Bot } from "../models/Bot.js";
import { Task } from "../models/Task.js";
import {
  ACTIVE_TASK_STATUSES,
  hasTaskCapacity,
  MAX_CONCURRENT_TASKS_PER_USER,
  cancelRunningTask,
} from "../data/assets.js";
import { FileRecord } from "../models/FileRecord.js";
import { startTaskExecution } from "../services/agentEngine.js";

// Get bot counts, task stats, and recent activity for the dashboard
export async function getDashboardStats(req, res) {
  const userId = req.user._id;

  const [totalBots, statusCounts, recentBots, activeBots, recentTasks] =
    await Promise.all([
      Bot.countDocuments({ userId }),
      Task.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
      Bot.find({ userId }).sort({ createdAt: -1 }).limit(4).lean(),
      Bot.find({ userId }).select("_id name avatar model").lean(),
      Task.find({ userId })
        .sort({ createdAt: -1 })
        .limit(6)
        .select("-executionLogs -browserActivity")
        .populate("botId", "name avatar model")
        .lean(),
    ]);

  const counts = Object.fromEntries(statusCounts.map((r) => [r._id, r.count]));

  return res.status(200).json({
    stats: {
      totalBots,
      tasksCompleted: counts.completed || 0,
      tasksRunning: counts.running || 0,
      failedTasks: counts.failed || 0,
      totalTasks: Object.values(counts).reduce(
        (total, count) => total + count,
        0,
      ),
    },
    recentBots,
    activeBots,
    recentTasks,
  });
}

// List tasks for the current user, filtered by status
export async function listTasks(req, res) {
  try {
    const filter = { userId: req.user._id };
    const { status } = req.query;

    if (status && status !== "all") {
      filter.status =
        status === "running" ? { $in: ACTIVE_TASK_STATUSES } : status;
    }

    const tasks = await Task.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .select("-browserActivity")
      .populate("botId", "name avatar model")
      .lean();

    return res.status(200).json({ tasks });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch tasks.",
      error: error.message,
    });
  }
}

// Get full details and logs for a single task
export async function getTask(req, res) {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    })
      .populate("botId", "name avatar model enabledTools")
      .lean();

    if (!task) {
      return res.status(404).json({ error: "Task not found." });
    }

    return res.status(200).json({ task });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid task ID." });
    }

    return res.status(500).json({
      error: "Failed to fetch task details.",
      message: error.message,
    });
  }
}

// Create a new task and start running it in the background
export async function createTask(req, res) {
  try {
    const { botId, title, description } = req.body || {};

    if (
      typeof botId !== "string" ||
      typeof description !== "string" ||
      !description.trim() ||
      description.trim().length > 8000 ||
      (title !== undefined &&
        (typeof title !== "string" || title.trim().length > 200))
    ) {
      return res.status(400).json({
        error: "Bot and task instructions are required.",
      });
    }

    // Verify assigned bot exists and belongs to user
    const bot = await Bot.findOne({
      _id: botId,
      userId: req.user._id,
    });

    if (!bot) {
      return res.status(404).json({
        error: "Selected bot not found.",
      });
    }

    // Enforce per-user concurrent task limit
    if (!hasTaskCapacity(req.user._id)) {
      return res.status(429).json({
        error: `Concurrent task limit (${MAX_CONCURRENT_TASKS_PER_USER}) reached. Wait for a running task to finish.`,
      });
    }
    // Create tassk record in "pending" state with initial log entry
    const task = await Task.create({
      userId: req.user._id,
      botId: bot._id,
      title: title?.trim() || description.trim().slice(0, 70),
      description: description.trim(),
      status: "pending",
      executionLogs: [
        {
          timestamp: new Date(),
          type: "created",
          message: `Task created and assigned to ${bot.name}`,
        },
      ],
    });

    // Start AI execution in the background so HTTP response returns immediately
    startTaskExecution(task._id, req.user._id).catch((error) => {
      console.error("[TaskController] Failed to start task:", error);
    });

    const populated = await Task.findById(task._id)
      .populate("botId", "name avatar model")
      .lean();

    return res.status(201).json({ task: populated });
  } catch (error) {
    if (error.name === "CastError" || error.name === "ValidationError") {
      return res.status(400).json({
        error: "Invalid task details.",
        message: error.message,
      });
    }

    return res.status(500).json({
      error: "Failed to create task.",
      message: error.message,
    });
  }
}

// Cancel an active or pending task
export async function cancelTask(req, res) {
  const task = await Task.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!task) {
    return res.status(404).json({ error: "Task not found." });
  }

  if (!ACTIVE_TASK_STATUSES.includes(task.status)) {
    return res.status(400).json({
      error: "Only active tasks can be cancelled.",
    });
  }

  const cancelledAt = new Date();
  const cancellationLog = {
    timestamp: cancelledAt,
    type: "cancelled",
    message: "Task cancelled by user.",
  };

  if (task.status === "pending") {
    const cancelledPendingTask = await Task.findOneAndUpdate(
      { _id: task._id, userId: req.user._id, status: "pending" },
      {
        $set: {
          status: "cancelled",
          completedAt: cancelledAt,
          durationMs: 0,
        },
        $push: { executionLogs: cancellationLog },
      },
      { returnDocument: "after" },
    );

    if (cancelledPendingTask) {
      cancelRunningTask(req.user._id, task._id);
      return res.json({ ok: true, status: "cancelled" });
    }
  }

  if (!cancelRunningTask(req.user._id, task._id)) {
    const currentTask = await Task.findOne({
      _id: task._id,
      userId: req.user._id,
    });

    if (!currentTask || !ACTIVE_TASK_STATUSES.includes(currentTask.status)) {
      return res.status(409).json({
        error: "Task status changed before it could be cancelled.",
      });
    }

    const completedAt = new Date();
    const cancelledTask = await Task.findOneAndUpdate(
      {
        _id: currentTask._id,
        userId: req.user._id,
        status: { $in: ACTIVE_TASK_STATUSES },
      },
      {
        $set: {
          status: "cancelled",
          completedAt,
          durationMs: currentTask.startedAt
            ? completedAt.getTime() - currentTask.startedAt.getTime()
            : 0,
        },
        $push: {
          executionLogs: {
            ...cancellationLog,
            timestamp: completedAt,
          },
        },
      },
      { returnDocument: "after" },
    );

    if (!cancelledTask) {
      return res.status(409).json({
        error: "Task status changed before it could be cancelled.",
      });
    }
  }

  return res.json({ ok: true, status: "cancelled" });
}

// Reset a task and run it again
export async function retryTask(req, res) {
  const existingTask = await Task.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!existingTask) {
    return res.status(404).json({ error: "Task not found." });
  }

  if (!["failed", "cancelled"].includes(existingTask.status)) {
    return res.status(409).json({
      error: "Only failed or cancelled tasks can be retried.",
    });
  }

  if (!hasTaskCapacity(req.user._id)) {
    return res.status(429).json({
      error: `Concurrent task limit (${MAX_CONCURRENT_TASKS_PER_USER}) reached.`,
    });
  }

  const task = await Task.findOneAndUpdate(
    {
      _id: existingTask._id,
      userId: req.user._id,
      status: { $in: ["failed", "cancelled"] },
    },
    {
      $set: {
        status: "pending",
        error: "",
        finalResult: "",
        startedAt: null,
        completedAt: null,
        durationMs: 0,
      },
      $push: {
        executionLogs: {
          timestamp: new Date(),
          type: "created",
          message: "Task retried by user",
        },
      },
    },
    { returnDocument: "after" },
  );

  if (!task) {
    return res.status(409).json({
      error: "Task status changed before it could be retried.",
    });
  }

  startTaskExecution(task._id, req.user._id).catch((error) => {
    console.error("[TaskController] Failed to retry task:", error);
  });

  return res.json({ task });
}

// Delete a task and its generated files
export async function deleteTask(req, res) {
  const task = await Task.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!task) {
    return res.status(404).json({ error: "Task not found." });
  }

  if (task.status === "running") cancelRunningTask(req.user._id, task._id);

  await Promise.all([
    FileRecord.deleteMany({
      taskId: task._id,
      userId: req.user._id,
    }),
    Task.deleteOne({
      _id: task._id,
      userId: req.user._id,
    }),
  ]);

  return res.status(200).json({
    message: "Task and its generated files deleted successfully.",
  });
}
