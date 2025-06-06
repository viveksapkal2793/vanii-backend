import { Request, Response } from 'express';
import { GeminiService, ChatMessage, SessionContext } from '../services/geminiService.js';
import { Session } from '../models/session.Schema.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';

const geminiService = new GeminiService();

export const generateFeedback = async (req: Request, res: Response) => {
    try {
        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(400).json(new ApiError(400, 'Session ID is required'));
        }

        // Fetch session from database
        const session = await Session.findById(sessionId);
        if (!session) {
            return res.status(404).json(new ApiError(404, 'Session not found'));
        }

        // Check if feedback already exists (caching logic)
        if (session.feedback && session.feedback.length > 0) {
            console.log('Returning cached feedback for session:', sessionId);
            return res.status(200).json(new ApiResponse(200, { feedback: session.feedback[session.feedback.length - 1] }, 'Cached feedback retrieved successfully'));
        }

        // Validate chat history exists
        if (!session.chatHistory || session.chatHistory.length === 0) {
            return res.status(400).json(new ApiError(400, 'No chat history found for this session'));
        }

        // Clean up chat history by removing invalid entries before processing
        const cleanedChatHistory = session.chatHistory.filter((msg: any) =>
            msg &&
            msg.message !== undefined &&
            msg.message !== null &&
            typeof msg.message === 'string' &&
            msg.message.trim().length > 0 &&
            msg.sender &&
            typeof msg.sender === 'string'
        );

        // Update the session with cleaned chat history to prevent future validation errors
        if (cleanedChatHistory.length !== session.chatHistory.length) {
            console.log(`Cleaned chat history: removed ${session.chatHistory.length - cleanedChatHistory.length} invalid messages`);
            session.chatHistory = cleanedChatHistory;
            try {
                await session.save();
                console.log('Session chat history cleaned and saved');
            } catch (cleanupError) {
                console.error('Error cleaning up chat history:', cleanupError);
                // Continue with processing even if cleanup fails
            }
        }

        // Check if we have valid chat history after cleanup
        if (cleanedChatHistory.length === 0) {
            return res.status(400).json(new ApiError(400, 'No valid chat messages found for this session after cleanup'));
        }

        // Convert session chat history to the format expected by Gemini
        const chatHistory: ChatMessage[] = cleanedChatHistory.map((msg: any) => ({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.message.trim()
        }));

        // Generate new feedback using AI
        const feedbackString = await geminiService.generateFeedback(chatHistory, {
            sessionType: session.sessionType,
            subject: session.subject,
            chapter: session.chapter,
            standard: session.standard
        });

        // Parse the JSON response from Gemini
        try {
            // Clean the response string (remove markdown code blocks if present)
            let cleanedResponse = feedbackString.trim();
            if (cleanedResponse.startsWith('```json')) {
                cleanedResponse = cleanedResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
            } else if (cleanedResponse.startsWith('```')) {
                cleanedResponse = cleanedResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
            }

            const feedback = JSON.parse(cleanedResponse);

            // Validate feedback structure
            if (!feedback.type || !feedback.title || !feedback.content) {
                throw new Error('Invalid feedback structure from AI');
            }

            // Save feedback to database
            if (!session.feedback) {
                session.feedback = [];
            }
            session.feedback.push({
                type: feedback.type,
                title: feedback.title,
                content: feedback.content,
                timestamp: new Date()
            });

            try {
                await session.save();
            } catch (saveError) {
                console.error('Error saving session with feedback:', saveError);
                // If saving fails, still return the feedback but log the error
                console.log('Generated feedback but failed to save to database:', feedback);
                return res.status(200).json(new ApiResponse(200, {
                    feedback,
                    warning: 'Feedback generated but not saved to database due to data validation issues'
                }, 'Feedback generated with warnings'));
            }

            console.log('Generated and saved new feedback for session:', sessionId);
            res.status(200).json(new ApiResponse(200, { feedback }, 'Feedback generated and saved successfully'));
        } catch (parseError) {
            console.error('Error parsing Gemini response:', parseError);
            console.error('Raw response:', feedbackString);
            res.status(500).json(new ApiError(500, 'Failed to parse AI response'));
        }
    } catch (error) {
        console.error('Error in generateFeedback controller:', error);
        res.status(500).json(new ApiError(500, 'Failed to generate feedback'));
    }
};