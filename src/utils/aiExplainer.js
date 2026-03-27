/**
 * aiExplainer.js
 * Calls Google Gemini to explain a JavaScript runtime error in plain English.
 * Streams the response back via an async generator.
 * Automatically falls back to gemini-1.5-flash if the primary model is quota-limited.
 */
import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Model priority list — first available wins
const MODEL_CHAIN = [
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
];

function buildPrompt(errorMessage, errorStack, code) {
  return `You are a friendly JavaScript tutor helping a developer understand a runtime error.

**Error:**
\`\`\`
${errorMessage}
\`\`\`
${errorStack ? `\n**Stack Trace:**\n\`\`\`\n${errorStack}\n\`\`\`\n` : ''}
**User's Code:**
\`\`\`javascript
${code}
\`\`\`

Please:
1. Explain what this error means in simple, friendly language (2-3 sentences max).
2. Point out exactly what caused it in their code.
3. Show a short corrected code snippet (only the relevant part).
4. Give one tip to avoid this class of error in the future.

Use markdown formatting. Be concise and encouraging.`;
}

/**
 * @param {string} errorMessage
 * @param {string|null} errorStack
 * @param {string} code
 * @returns {AsyncGenerator<string>}
 */
export async function* explainError(errorMessage, errorStack, code) {
  if (!API_KEY || API_KEY === 'your_gemini_api_key_here') {
    yield '⚠️ **No Gemini API key configured.**\n\nAdd your key to the `.env` file:\n```\nVITE_GEMINI_API_KEY=your_key_here\n```\nThen restart the dev server.';
    return;
  }

  const genAI = new GoogleGenerativeAI(API_KEY);
  const prompt = buildPrompt(errorMessage, errorStack, code);

  let lastError = null;

  for (const modelName of MODEL_CHAIN) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContentStream(prompt);

      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) yield text;
      }
      return; // success — stop trying further models
    } catch (err) {
      lastError = err;
      const msg = err?.message ?? '';
      const isSkippable =
        msg.includes('429') ||
        msg.includes('404') ||
        msg.toLowerCase().includes('quota') ||
        msg.toLowerCase().includes('rate') ||
        msg.toLowerCase().includes('not found');

      if (isSkippable) {
        // Model unavailable or quota exceeded — try next
        continue;
      }

      // Unexpected error — don't retry
      break;
    }
  }

  // All models failed — show a friendly message
  const msg = lastError?.message ?? 'Unknown error';
  const is429 = msg.includes('429') || msg.includes('404') || msg.toLowerCase().includes('quota');

  if (is429) {
    yield `⚠️ **Gemini API quota exceeded** across all available models.\n\n` +
      `The free tier has a limit on requests per minute and per day. Options:\n` +
      `- **Wait a minute** and run again — rate limits reset quickly\n` +
      `- **Upgrade** your Google AI plan at [ai.google.dev](https://ai.google.dev)\n` +
      `- **Use a different API key** with remaining quota\n\n` +
      `_The error in your code is:_ \`${errorMessage}\``;
  } else {
    yield `⚠️ **Could not reach Gemini API**\n\n\`${msg.slice(0, 200)}\``;
  }
}
