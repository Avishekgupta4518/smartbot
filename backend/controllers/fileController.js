import { FileRecord } from "../models/FileRecord.js";
import { deletePrivateFile, readPrivateFile } from "../services/storageService.js";
import { buildContentDisposition } from "../data/assets.js";

// List all files and reports for the current user
export async function listFiles(req, res) {
  try {
    const filter = {
      userId: req.user._id,
    };

    if (req.query?.format && req.query.format !== "all") {
      filter.format = String(req.query.format).toLowerCase();
    }

    const files = await FileRecord.find(filter)
      .select("-data")
      .sort({ createdAt: -1 })
      .limit(200)
      .populate("taskId", "title")
      .populate("botId", "name")
      .lean();

    return res.status(200).json({ files });
  } catch (error) {
    return res.status(500).json({ error: "Failed to list files." });
  }
}

// Download or preview a saved file by ID
export async function downloadFile(req, res) {
  try {
    const fileRecord = await FileRecord.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!fileRecord) {
      return res.status(404).json({
        error: "File not found.",
      });
    }

    const buffer = await readPrivateFile(fileRecord);
    const inline = req.query?.inline === "1";

    const downloadName =
      fileRecord.originalName || `file.${fileRecord.format || "text"}`;

    return res
      .status(200)
      .set({
        "Content-Type": fileRecord.mimeType || "application/octet-stream",
        "Content-Length": buffer.length,
        "Content-Disposition": buildContentDisposition(downloadName, inline),
        "X-Content-Type-Options": "nosniff",
      })
      .send(buffer);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid file ID." });
    }

    return res.status(500).json({ error: "Failed to download file." });
  }
}

// Delete a saved file by ID
export async function deleteFile(req, res) {
  try {
    const fileRecord = await FileRecord.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!fileRecord) {
      return res.status(404).json({
        error: "File not found.",
      });
    }

    await deletePrivateFile(fileRecord);

    return res.status(200).json({
      ok: true,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        error: "Invalid file ID.",
      });
    }

    return res.status(500).json({
      error: error.message,
    });
  }
}