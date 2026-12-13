import Bot from "../models/Bot.js";
import { ChatSession } from "../models/ChatSession.js";
import { Task } from "../models/Task.js";
import { FileRecord } from "../models/FileRecord.js";


// List all bots belonging to the current user
export async function listBots(req, res) {
  try {
    const bots = await Bot.find({
      userId: req.user._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ bots });
  } catch (error) {
    return res.status(500).json({
      error: error.message,
    });
  }
}

// Get a single bot by ID for the current user
export async function getBot(req, res) {
  try {
    const bot = await Bot.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();

    if (!bot) {
      return res.status(404).json({
        error: "Bot not found.",
      });
    }

    return res.status(200).json({ bot });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        error: "Invalid bot ID.",
      });
    }

    return res.status(500).json({
      error: error.message,
    });
  }
}

// Create a new bot with the given settings
export async function createBot(req, res) {
  try {
    const { name, description, avatar, instructions, enabledTools } = req.body || {};

    if (!name?.trim()) {
      return res.status(400).json({
        error: "Bot name is required.",
      });
    }

    const bot = await Bot.create({
      userId: req.user._id,
      name,
      description,
      avatar,
      instructions,
      enabledTools,
    });

    return res.status(201).json({ bot });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: "Invalid bot settings." });
    }

    return res.status(500).json({ error: "Failed to create bot." });
  }
}

export async function updateBot(req, res) {
  try {
    const updates = req.body || {};
    const allowedFields = ["name", "description", "avatar", "instructions", "enabledTools"];
    const update = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(updates, field)) {
        update[field] = updates[field];
      }
    }

    if (Object.prototype.hasOwnProperty.call(update, "name") && !String(update.name || "").trim()) {
      return res.status(400).json({ error: "Bot name is required." });
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: "No bot settings provided." });
    }

    const bot = await Bot.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: update },
      { returnDocument: "after", runValidators: true },
    ).lean();

    if (!bot) {
      return res.status(404).json({ error: "Bot not found." });
    }

    return res.status(200).json({ bot });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid bot ID." });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: "Invalid bot settings." });
    }

    return res.status(500).json({ error: "Failed to update bot." });
  }
}

// Delete a bot and its chat history
export async function deleteBot(req, res) {
  try {
    const deleted = await Bot.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        error: "Bot not found.",
      });
    }

    await ChatSession.deleteMany({
      botId: req.params.id,
      userId: req.user._id,
    });
    await Task.deleteMany({
      botId: req.params.id,
      userId: req.user._id,
    });
    await FileRecord.deleteMany({
      botId: req.params.id,
      userId: req.user._id,
    });

    return res.status(200).json({
      ok: true,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        error: "Invalid bot ID.",
      });
    }

    return res.status(500).json({
      error: error.message,
    });
  }
}