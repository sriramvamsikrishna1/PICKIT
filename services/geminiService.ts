
import { GoogleGenAI, Type } from "@google/genai";
import { PrintJob } from "../types";

// Initialize AI right before calls to ensure latest API Key
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Analyzes document quality using Gemini 3 Pro for high-performance vision-to-text assessment.
 * User specifically requested gemini-3-pro-preview for image understanding.
 */
export const analyzePrintQuality = async (base64Image: string) => {
  const ai = getAI();
  try {
    // Determine mimeType from base64 data URL if available
    let mimeType = 'image/jpeg';
    if (base64Image.startsWith('data:')) {
      const match = base64Image.match(/data:([^;]+);/);
      if (match) mimeType = match[1];
    }
    
    // Extract raw base64 data
    const data = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: data
            }
          },
          { text: "Act as a document printing expert. Analyze this image for: 1. Legibility 2. Sharpness 3. Potential ink bleed. Provide a concise 1-sentence assessment and recommendation." }
        ]
      }
    });
    return response.text || "Quality looks good for standard printing.";
  } catch (error) {
    console.error("AI Analysis error:", error);
    return "Ready to print. (Deep scan unavailable)";
  }
};

/**
 * Verifies business locations using Gemini 2.5 Flash with Google Maps Grounding.
 */
export const verifyShopLocation = async (query: string, lat?: number, lng?: number) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [{ text: `Identify the specific business or address at this location: "${query}". Return the official business name and Google Maps link if it exists.` }]
      },
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: lat && lng ? { latitude: lat, longitude: lng } : undefined
          }
        }
      },
    });
    
    // Extract Maps URIs from grounding chunks
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const mapsChunk = groundingChunks?.find(c => c.maps);
    const mapsUri = mapsChunk?.maps?.uri;
    const placeName = mapsChunk?.maps?.title || "";

    return {
      verified: !!mapsUri,
      mapsUri: mapsUri || null,
      placeName: placeName,
      feedback: response.text
    };
  } catch (error) {
    console.error("Location verification error:", error);
    return { verified: false, mapsUri: null, placeName: "", feedback: "GPS confirmed, but business data unavailable." };
  }
};

export const getSmartSavingsTip = async (pages: number, type: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [{ text: `Give a 1-sentence tip to a student printing ${pages} pages in ${type}. Suggest double-sided if pages > 2. Make it sound encouraging.` }]
      },
    });
    return response.text;
  } catch {
    return "Try double-sided printing to save paper and cost!";
  }
};

export const getAITip = async (job: PrintJob) => {
  return await getSmartSavingsTip(job.pages, job.type);
};

export const getQueueOptimization = async (jobs: PrintJob[]) => {
  const ai = getAI();
  try {
    const jobSummary = jobs.map(j => `${j.fileName} (${j.pages} pgs, ${j.type})`).join(", ");
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [{ text: `Suggest a printing order or optimization tip for these active jobs: ${jobSummary}. Return a short 1-sentence suggestion for the shop owner.` }]
      },
    });
    return response.text || "Prioritize smaller jobs for faster turnaround.";
  } catch (error) {
    return "Optimize queue by processing B/W and Color separately.";
  }
};
