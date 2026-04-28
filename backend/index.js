import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import ytSearch from 'yt-search';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Gemini
// We need to gracefully handle missing API key
let ai = null;
try {
    if (process.env.GEMINI_API_KEY) {
        ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
} catch (e) {
    console.warn("Could not initialize Gemini API. Ensure GEMINI_API_KEY is set.");
}

app.post('/api/discover', async (req, res) => {
    try {
        const { keyword, category, brandName, brandOffering } = req.body;

        if (!keyword || !category || !brandName || !brandOffering) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (!ai) {
             if (process.env.GEMINI_API_KEY) {
                ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
             } else {
                return res.status(500).json({ error: 'GEMINI_API_KEY is missing. Please add it to your .env file in the backend folder.' });
             }
        }

        // 1. Real-time Discovery using zero-cost tool (yt-search) for YouTube
        const searchQuery = `${keyword} India`;
        const searchResults = await ytSearch(searchQuery);
        
        // Take top 8 YouTube videos to get a wider pool for IG links
        const youtubeCreators = searchResults.videos.slice(0, 8).map(v => ({
            platform: 'YouTube',
            title: v.title,
            description: v.description,
            authorName: v.author.name,
            authorUrl: v.author.url,
            views: v.views,
            url: v.url
        }));

        // 1a. Extract Real Instagram links from YouTube descriptions (Cross-platform discovery)
        let extractedIgProfiles = [];
        youtubeCreators.forEach(v => {
            const matches = v.description.match(/instagram\.com\/([a-zA-Z0-9._]{3,})/gi);
            if (matches) {
                matches.forEach(m => {
                    let username = m.split('/').pop().split('?')[0].replace(/[^a-zA-Z0-9._]/g, '');
                    if (username && !['p', 'reels', 'explore', 'stories', 'direct'].includes(username.toLowerCase())) {
                        extractedIgProfiles.push({
                            username,
                            url: `https://www.instagram.com/${username}/`,
                            sourceVideo: v.title
                        });
                    }
                });
            }
        });

        // Remove duplicates
        extractedIgProfiles = Array.from(new Map(extractedIgProfiles.map(item => [item.username, item])).values());

        // 1b. Programmatic Discovery for Instagram (Using Gemini to supplement and enrich)
        let instagramCreators = [];
        try {
             const igPrompt = `
You are a real-time Instagram discovery engine. 
Based on the keyword '${keyword}' and these potentially real handles extracted from related content: ${JSON.stringify(extractedIgProfiles.map(p => p.username))}
Find/Verify 5 real, active Indian micro-influencers on Instagram (5k-100k followers). 

CRITICAL: 
1. Only return handles that you are CERTAIN exist (e.g. established creators like 'shereenlovebug', 'komalpandeyofficial' [if they fit the niche], etc.)
2. Ensure the URL format is exactly https://www.instagram.com/username/
3. For the 'description', provide a brief summary of their content niche.

Return ONLY a JSON array of objects with keys: username, fullName, description, and url. Do not include markdown formatting.`;

             const igResponse = await ai.models.generateContent({
                 model: 'gemini-2.5-flash',
                 contents: igPrompt,
                 config: { temperature: 0.1, responseMimeType: "application/json" }
             });
             let igText = igResponse.text.replace(/```json/g, '').replace(/```/g, '').trim();
             const igParsed = JSON.parse(igText);
             instagramCreators = igParsed.map(ig => ({
                 platform: 'Instagram',
                 authorName: ig.fullName || ig.username,
                 authorUrl: ig.url,
                 description: ig.description,
                 title: `Instagram Profile: @${ig.username}`
             }));
        } catch (e) {
             console.log("Instagram discovery fallback failed:", e.message);
        }

        const combinedCreators = [...youtubeCreators.slice(0, 5), ...instagramCreators];

        if (combinedCreators.length === 0) {
            return res.status(404).json({ error: 'No creators found for this keyword.' });
        }

        // 2. Content Intelligence, Filtering, Enrichment & Personalization via Gemini
        const prompt = `
You are an advanced AI Influencer Marketing system. 
I have discovered the following creators across YouTube and Instagram for the keyword "${searchQuery}":
${JSON.stringify(combinedCreators, null, 2)}

Brand Context:
- Brand Name: ${brandName}
- Category: ${category}
- Offering: ${brandOffering}

Task:
Analyze these creator videos and generate a structured JSON array of enriched creator profiles. 
Filter out creators who do not seem relevant. For the remaining creators, provide the following structure for each:
{
  "name": "Creator Name",
  "platform": "YouTube or Instagram (based on the provided context)",
  "profileLink": "Creator Channel URL",
  "followerCount": "Generate a realistic estimate between 5K and 100K based on video views (e.g., '12,500')",
  "engagementEstimate": "Generate a realistic percentage (e.g., '4.2%')",
  "contentThemes": ["theme1", "theme2"],
  "nicheClassification": "e.g., Skincare, Investing, Math Olympiad",
  "segment": "Assign to one of 3 logical clusters based on content signals (e.g., 'Skincare educators', 'Product review creators')",
  "contactEmail": "Extract from description if present, otherwise null",
  "brandFitScore": "Integer 0-100 evaluating fit dynamically based on context",
  "collaborationStrategy": "Recommend one: paid sponsorship, affiliate programs, barter collaborations, UGC partnerships, product trials, ambassador programs",
  "outreach": {
    "email": "60-90 words email pitch referencing creator niche, recent content theme, collaboration value, and audience relevance. Make it highly personalized.",
    "dm": "15-30 words Instagram DM outreach referencing creator topic and collaboration intent."
  }
}

Return ONLY a valid JSON array of these objects. Ensure the JSON is well-formatted and escapes characters properly. Do not include markdown code blocks like \`\`\`json.
`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.7,
                responseMimeType: "application/json"
            }
        });

        const textResponse = response.text;
        
        let creators = [];
        try {
            creators = JSON.parse(textResponse);
        } catch (parseError) {
             // fallback to string cleanup if response has markdown
             const cleaned = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
             creators = JSON.parse(cleaned);
        }

        res.json({ creators });
    } catch (error) {
        console.error('Error during discovery:', error);
        res.status(500).json({ error: 'Internal server error during discovery', details: error.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
