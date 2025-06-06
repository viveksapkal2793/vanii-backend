import express from 'express';
import { SessionController } from '../controllers/session.controller.js';
import { verificationMiddleware } from '../middlewares/verifyUser.js';

const router = express.Router();

// Create a new session
router.post("/", verificationMiddleware, SessionController.createSession);

// Get session by ID
router.get('/:sessionId', SessionController.getSessionById);

// Get all sessions for a user
router.get("/user/:userId", verificationMiddleware, SessionController.getUserSessions);

// Update session
router.patch("/room/:roomName", verificationMiddleware, SessionController.updateSession);

// Add feedback to session
router.post('/:sessionId/feedback', SessionController.addFeedback);

// Add chat message to session
router.post('/:sessionId/chat', SessionController.addChatMessage);

// End session
router.post('/:sessionId/end', SessionController.endSession);

// Cancel session
router.post("/room/:roomName/cancel", verificationMiddleware, SessionController.cancelSession);

export default router; 