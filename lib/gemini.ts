import { GoogleGenerativeAI } from '@google/generative-ai';

// Retrieve API key from environment variables
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.warn("Warning: GEMINI_API_KEY is not defined in environment variables. AI features will fail.");
}

const genAI = new GoogleGenerativeAI(apiKey || 'MOCK_KEY_FOR_BUILD');

// We use the 1.5 Flash model as recommended for speed and context
export const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });
