import { Schema, model, Document } from "mongoose";
import { CreateSessionInput } from "../schema/sessionSchema.js";

export interface ISession extends CreateSessionInput, Document {
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>({
  userId: { type: String, required: true },
  roomName: { type: String, required: false },
  sessionType: {
    type: String,
    enum: ["learning", "class"],
    default: "learning"
  },
  // Class session metadata (only for class sessions)
  standard: { type: Number, required: false },
  subject: { type: String, required: false },
  chapter: { type: String, required: false },
  startTime: { type: Date, default: Date.now },
  endTime: { type: Date },
  status: {
    type: String,
    enum: ["active", "completed", "cancelled"],
    default: "active"
  },
  feedback: [{
    type: {
      type: String,
      enum: ["positive", "negative", "neutral"],
      required: true
    },
    title: { type: String, required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
  }],
  chatHistory: [{
    message: { type: String, required: false },
    sender: { type: String, required: false },
    timestamp: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

// Pre-save hook to clean up invalid chatHistory entries
sessionSchema.pre('save', function(next) {
  if (this.chatHistory && this.chatHistory.length > 0) {
    this.chatHistory = this.chatHistory.filter((msg: any) => 
      msg && msg.message && msg.sender
    ) as any;
  }
  next();
});

// Indexes for better query performance
sessionSchema.index({ roomName: 1 });
sessionSchema.index({ userId: 1 });
sessionSchema.index({ status: 1 });
sessionSchema.index({ createdAt: -1 });

export const Session = model<ISession>("Session", sessionSchema); 