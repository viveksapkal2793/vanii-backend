import { Request, Response } from "express";
import { SessionService } from "../services/session.service.js";
import { createSessionSchema, updateSessionSchema } from "../schema/sessionSchema.js";

export class SessionController {
  static async createSession(req: Request, res: Response) {
    try {
      const validatedData = createSessionSchema.parse(req.body);
      const session = await SessionService.createSession(validatedData);
      res.status(201).json(session);
    } catch (error) {
      // @ts-ignore
      res.status(400).json({ error: error?.message || "Error creating session" });
    }
  }

  static async getSessionById(req: Request, res: Response) {
    const { sessionId } = req.params;
    try {
      console.log(`Getting session by ID: ${sessionId}`);

      const session = await SessionService.getSessionById(sessionId);
      if (!session) {
        console.log(`Session not found: ${sessionId}`);
        return res.status(404).json({ error: "Session not found" });
      }

      console.log(`Session found: ${session._id}`);
      res.json(session);
    } catch (error) {
      console.error(`Error getting session ${sessionId}:`, error);
      // @ts-ignore
      res.status(400).json({ error: error.message || "Error getting session"});
    }
  }

  static async getSessionByRoomName(req: Request, res: Response) {
    const { roomName } = req.params;
    try {
      console.log(`Getting session by room name: ${roomName}`);

      const session = await SessionService.getSessionByRoomName(roomName);
      if (!session) {
        console.log(`Session not found for room: ${roomName}`);
        return res.status(404).json({ error: "Session not found" });
      }

      console.log(`Session found for room ${roomName}: ${session._id}`);
      res.json(session);
    } catch (error) {
      console.error(`Error getting session by room name ${roomName}:`, error);
      // @ts-ignore
      res.status(400).json({ error: error.message || "Error getting session"});
    }
  }

  static async getUserSessions(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const sessions = await SessionService.getUserSessions(userId);
      res.json(sessions);
    } catch (error) {
      // @ts-ignore
      res.status(400).json({ error: error.message || "Error getting sessions" });
    }
  }

  static async updateSession(req: Request, res: Response) {
    try {
      const { roomName } = req.params;
      const validatedData = updateSessionSchema.parse(req.body);
      const session = await SessionService.updateSession(roomName, validatedData);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      // @ts-ignore
      res.status(400).json({ error: error.message || "Error updating session" });
    }
  }

  static async addFeedback(req: Request, res: Response) {
    try {
      const { roomName } = req.params;
      const feedback = req.body;
      const session = await SessionService.addFeedback(roomName, feedback);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      // @ts-ignore
      res.status(400).json({ error: error.message || "Error adding feedback" });
    }
  }

  static async addChatMessage(req: Request, res: Response) {
    try {
      const { roomName } = req.params;
      const message = req.body;
      const session = await SessionService.addChatMessage(roomName, message);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      // @ts-ignore
      res.status(400).json({ error: error.message || "Error adding chat message" });
    }
  }

  static async endSession(req: Request, res: Response) {
    try {
      const { roomName } = req.params;
      const session = await SessionService.endSession(roomName);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      // @ts-ignore
      res.status(400).json({ error: error.message || "Error ending session" });
    }
  }

  static async cancelSession(req: Request, res: Response) {
    try {
      const { roomName } = req.params;
      const session = await SessionService.cancelSession(roomName);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      // @ts-ignore
      res.status(400).json({ error: error.message || "Error canceling session" });
    }
  }
} 