const fs = require('fs');
const path = require('path');

// Manually parse .env.local
try {
    require('dotenv').config({ path: '.env.local' });
} catch (e) {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
        const lines = fs.readFileSync(envPath, 'utf8').split('\n');
        lines.forEach(line => {
            const match = line.match(/^([^=]+)=(.*)$/);
            if (match) {
                process.env[match[1]] = match[2].trim();
            }
        });
    }
}

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("FATAL: GEMINI_API_KEY not found");
    process.exit(1);
}

async function listModels() {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    console.log(`Checking models...`);

    try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.error) {
            console.error("API Error:", JSON.stringify(data.error));
        } else {
            console.log("\n=== VALID MODELS ===");
            const models = (data.models || [])
                .filter(m => m.name.toLowerCase().includes('gemini') || m.name.toLowerCase().includes('flash'))
                .map(m => m.name.replace('models/', '')); // Show clean names

            models.forEach(name => console.log(`- ${name}`));

            if (models.length === 0) {
                console.log("No 'gemini' models found! (Key might only have access to PaLM/others?)");
                console.log("All models:", data.models.map(m => m.name));
            }
        }
    } catch (e) {
        console.error("Net Error:", e);
    }
}

listModels();
