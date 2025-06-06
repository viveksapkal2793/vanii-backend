import { Session } from "../models/session.Schema.js";
import { CreateSessionInput, UpdateSessionInput } from "../schema/sessionSchema.js";

export class SessionService {
  static async createSession(data: CreateSessionInput) {
    const session = new Session(data);
    return await session.save();
  }

  static async getSessionByRoomName(roomName: string) {
    return await Session.findOne({ roomName });
  }

  static async getSessionById(id: string) {
    return await Session.findById(id);
  }

  static async getUserSessions(userId: string) {
    return await Session.find({ userId }).sort({ createdAt: -1 });
  }

  static async updateSession(roomName: string, data: UpdateSessionInput) {
    return await Session.findOneAndUpdate(
      { roomName },
      { $set: data },
      { new: true }
    );
  }

  static async addFeedback(roomName: string, feedback: {
    type: "positive" | "negative" | "neutral";
    title: string;
    content: string;
  }) {
    return await Session.findOneAndUpdate(
      { roomName },
      { 
        $push: { 
          feedback: {
            ...feedback,
            timestamp: new Date()
          }
        }
      },
      { new: true }
    );
  }

  static async addChatMessage(roomName: string, message: {
    message: string;
    sender: string;
  }) {
    // Only add message if it's not empty and has a valid sender
    if (!message.message || !message.message.trim() || !message.sender) {
      throw new Error("Message and sender are required and cannot be empty");
    }

    return await Session.findOneAndUpdate(
      { roomName },
      {
        $push: {
          chatHistory: {
            ...message,
            message: message.message.trim(), // Trim whitespace
            timestamp: new Date()
          }
        }
      },
      { new: true }
    );
  }

  static async endSession(roomName: string) {
    return await Session.findOneAndUpdate(
      { roomName },
      { 
        $set: { 
          status: "completed",
          endTime: new Date()
        }
      },
      { new: true }
    );
  }

  static async cancelSession(roomName: string) {
    return await Session.findOneAndUpdate(
      { roomName },
      { 
        $set: { 
          status: "cancelled",
          endTime: new Date()
        }
      },
      { new: true }
    );
  }
} 