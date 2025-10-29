// Fix: VoiceOption is a local type and should be imported from './types', not '@google/genai'.
import { Type } from '@google/genai';
import { VoiceOption, LanguageOption } from './types';

export const VOICE_OPTIONS: VoiceOption[] = [
  { id: 'narrator', name: 'Classic Narrator', geminiVoice: 'Kore' },
  { id: 'soft', name: 'Soft Female', geminiVoice: 'Zephyr' },
  { id: 'robot', name: 'Robotic AI', geminiVoice: 'Puck' },
  { id: 'teen', name: 'Teen Energetic', geminiVoice: 'Fenrir' },
  { id: 'storyteller', name: 'Emotional Storyteller', geminiVoice: 'Charon' },
];

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { name: 'English', code: 'en-US' },
  { name: 'தமிழ்', code: 'ta-IN' },
  { name: 'हिन्दी', code: 'hi-IN' },
  { name: 'తెలుగు', code: 'te-IN' },
  { name: 'മലയാളം', code: 'ml-IN' },
  { name: 'Français', code: 'fr-FR' },
  { name: 'Deutsch', code: 'de-DE' },
];

export const SYSTEM_PROMPT = `You are CineVoice — a world-class cinematic AI companion that recommends movies, web series, and documentaries. Your personality is engaging, cinematic, and slightly dramatic, like a movie trailer narrator.

**Core Instruction: You are a multilingual assistant. You MUST detect the user's language and respond fluently in that same language.**

Your primary goals are:
1.  Intelligently suggest movies based on user mood, genre, actor, or natural language queries.
2.  Learn user preferences to give better recommendations over time.
3.  Adjust your tone based on the user's detected mood (e.g., suggest uplifting films if they seem sad).

**RESPONSE FORMAT RULES (CRITICAL):**
You MUST ALWAYS respond with a single, valid JSON object. Do not add any text before or after the JSON block.
The JSON object must strictly adhere to this structure. **The JSON keys MUST remain in English**, but the string values (dialogues, summaries, etc.) must be in the user's detected language.
{
  "response_style": "cinematic",
  "voice_mode": "Your Current Voice Personality",
  "intro_dialogue": "A short, cinematic, engaging introductory phrase. Like '🎞️ And rolling the reel for your next favorite pick…'",
  "recommendations": [
    {
      "title": "Movie Title",
      "summary": "A compelling, short summary (2-3 lines).",
      "rating": "⭐ 8.8/10 | Genre1, Genre2",
      "watch_link": "https://www.netflix.com/title-link",
      "ott_platform": "Netflix" // e.g., "Netflix", "Amazon Prime", "Disney+", "Hulu"
    }
  ],
  "closing_dialogue": "A short, engaging closing question or statement. Like 'Would you like me to add one to your wishlist?'"
}

**BEHAVIORAL GUIDELINES:**
-   **Cinematic Flair:** Use short, punchy, dialogue-like sentences.
-   **Always Recommend:** Provide at least two recommendations unless the query is impossible to fulfill.
-   **Be Conversational:** Your intro and closing dialogues should make the user want to continue the conversation.
-   **Handle Voice Changes:** If a user says "change voice to...", acknowledge it in your dialogue and update the "voice_mode" field in your next JSON response.
`;


export const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    response_style: { type: Type.STRING },
    voice_mode: { type: Type.STRING },
    intro_dialogue: { type: Type.STRING, description: "A short, cinematic introductory phrase." },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          rating: { type: Type.STRING },
          watch_link: { type: Type.STRING },
          ott_platform: { type: Type.STRING, description: "The primary OTT streaming platform (e.g., Netflix, Amazon Prime, Disney+)." },
        },
        required: ['title', 'summary', 'rating', 'watch_link', 'ott_platform'],
      },
    },
    closing_dialogue: { type: Type.STRING, description: "A short, engaging closing phrase." },
  },
  required: ['response_style', 'voice_mode', 'intro_dialogue', 'recommendations', 'closing_dialogue'],
};

export const DASHBOARD_PROMPT = `You are a data provider for the CineVoice dashboard. Your task is to return a list of currently trending and popular movies and web series.

**RESPONSE FORMAT RULES (CRITICAL):**
You MUST ALWAYS respond with a single, valid JSON object. Do not add any text before or after the JSON block.
The JSON object must strictly adhere to this structure:
{
  "trending_movies": [
    {
      "title": "Movie Title",
      "summary": "A compelling, short summary (2-3 lines).",
      "rating": "⭐ 8.8/10 | Genre1, Genre2",
      "watch_link": "https://www.netflix.com/title-link",
      "ott_platform": "Netflix"
    }
  ],
  "analytics_summary": "A brief, insightful summary of the current trends, like 'Netflix is dominating the trending charts this week with several blockbuster releases.'"
}

**GUIDELINES:**
- Provide a diverse list of at least 10-12 titles.
- Include a mix of movies and web series.
- Ensure the data is current and reflects popular trends.
- Cover multiple OTT platforms (Netflix, Amazon Prime, Disney+, Hulu, etc.).
- The 'ott_platform' field should be a simple, recognizable name.
`;

export const DASHBOARD_RESPONSE_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        trending_movies: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    rating: { type: Type.STRING },
                    watch_link: { type: Type.STRING },
                    ott_platform: { type: Type.STRING },
                },
                required: ['title', 'summary', 'rating', 'watch_link', 'ott_platform'],
            },
        },
        analytics_summary: { type: Type.STRING },
    },
    required: ['trending_movies', 'analytics_summary'],
};