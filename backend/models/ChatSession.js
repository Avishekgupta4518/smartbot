import mongoose from "mongoose";

const toolCallActivitySchema = new mongoose.Schema(
  {
    toolName: {
      type: String,
      required: true,
    },

    summary: {
      type: String,
      default: "",
      maxlength: 1000,
    },
  },
  { _id: false },
);

const chatMessageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: true,
      enum: ["user", "assistant", "system", "tool"],
    },

    content: {
      type: String,
      required: true,
    },

    toolCalls: {
      type: [toolCallActivitySchema],
      default: [],
    },

    generatedFiles: {
      type: [
        {
          fileId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "FileRecord",
          },

          name: {
            type: String,
            default: "",
          },

          size: {
            type: Number,
            default: 0,
            min: 0,
          },
          format: {
            type: String,
            default: "",
            trim: true,
          },
        },
      ],
      default: [],
    },

    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const chatSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    botId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bot",
      default: null,
    },

    messages: {
      type: [chatMessageSchema],
      default: [],
    },
  },
  { timestamps: true },
);

chatSessionSchema.index({ userId: 1, botId: 1, updatedAt: -1 });

export const ChatSession = mongoose.model("ChatSession", chatSessionSchema);