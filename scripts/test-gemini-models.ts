import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

// Load env vars from .env.local
dotenv.config({ path: '.env.local' });

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("No API KEY found in .env.local");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function main() {
    try {
        console.log("Fetching available models...");
        // @ts-ignore - listModels might not be in the high-level types depending on version, generic catch
        const models = await genAI.getGenerativeModel({ model: 'gemini-pro' }).apiKey // Workaround to check connection
        // actually standard SDK doesn't expose listModels easily in the helper, we use the directly method if possible or just try-catch standard ones.

        // Better approach: Using the 'files' API or just standard inference to test.
        // The node SDK usually exposes `genAI.getGenerativeModel` but listing is often on the `GoogleGenerativeAI` instance or via REST.
        // Actually, looking at docs, typically it is not exposed in the high-level class easily.
        // Let's try a direct REST call which is 100% sure to work.

        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.models) {
            console.log("\n=== AVAILABLE MODELS ===");
            data.models.forEach((m: any) => {
                if (m.supportedGenerationMethods?.includes('generateContent')) {
                    console.log(`- ${m.name} (${m.displayName})`);
                }
            });
        } else {
            console.error("Failed to list models:", data);
        }

    } catch (error) {
        console.error("Error:", error);
    }
}

main();
