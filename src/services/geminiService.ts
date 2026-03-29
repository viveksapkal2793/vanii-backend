import Groq from 'groq-sdk';

// Initialize Groq API
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY || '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',
});

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export interface SessionContext {
    sessionType?: string;
    subject?: string;
    chapter?: string;
    standard?: number;
}

export class GeminiService {
    async generateFeedback(chatHistory: ChatMessage[], context?: SessionContext): Promise<string> {
        try {
            // Format chat history for Groq
            const formattedHistory = chatHistory.map(msg =>
                `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
            ).join('\n');

            // Build context information
            let contextInfo = '';
            if (context) {
                contextInfo = `
Session Context:
- Session Type: ${context.sessionType || 'learning'}
- Subject: ${context.subject || 'General English'}
- Chapter: ${context.chapter || 'N/A'}
- Standard/Level: ${context.standard || 'N/A'}
`;
            }

            const prompt = `You are an experienced English tutor providing personalized feedback to a language learner. Based on the conversation history and session context, provide comprehensive feedback that focuses on language learning progress.

${contextInfo}

IMPORTANT: Your response must be EXACTLY in this JSON format with no additional text:
{
    "type": "positive|negative|neutral",
    "title": "Brief summary of feedback (max 50 characters)",
    "content": "Detailed feedback content as an English tutor would provide"
}

As an English tutor, focus on:
1. Language Learning Progress: Assess improvement in vocabulary, grammar, and communication skills
2. Grammar and Vocabulary Usage: Identify strengths and areas for improvement
3. Communication Skills: Evaluate clarity, fluency, and confidence in expression
4. Specific Suggestions: Provide actionable recommendations for improvement
5. Encouragement: Offer positive reinforcement and motivation
6. Learning Objectives: Relate feedback to language learning goals

Conversation History:
${formattedHistory}

Analyze this conversation as an English tutor and provide constructive, encouraging feedback that helps the learner improve their English skills. The feedback should be specific, actionable, and motivating. Response must be valid JSON only.`;

            const message = await groq.chat.completions.create({
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                model: 'llama-3.3-70b-versatile',
                temperature: 0.7,
                max_tokens: 1024,
            });

            const response = message.choices[0]?.message?.content || '';
            return response;
        } catch (error) {
            console.error('Error generating feedback:', error);
            throw new Error('Failed to generate feedback');
        }
    }
} 