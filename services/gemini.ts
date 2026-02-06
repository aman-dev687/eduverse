
import { GoogleGenAI, GenerateContentResponse, Type, Modality } from "@google/genai";

// @google/genai Guideline: Create a new instance right before making an API call.
const getAI = () => {
  const apiKey = import.meta.env.VITE_GEMINI_KEY;

  if (!apiKey || apiKey === 'undefined' || apiKey === '') {
    throw new Error("API_KEY_MISSING: The system cannot find your Google Gemini API Key. Ensure it is set in your environment variables.");
  }
  return new GoogleGenAI({ apiKey });
};

export const cleanText = (text: string): string => {
  if (!text) return "";
  return text
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/__/g, '')
    .replace(/\$/g, '')
    .replace(/^#+\s/gm, '')
    .replace(/^- /gm, '• ')
    .trim();
};

const BASE_SYSTEM_INSTRUCTION = "You are a helpful student tutor. Provide answers in PLAIN TEXT ONLY. DO NOT use markdown symbols. Use clear, simple language.";

/**
 * General chat with AI
 */
export const chatWithAI = async (
  prompt: string, 
  systemInstruction: string, 
  history: { role: 'user' | 'model', parts: { text: string }[] }[] = [],
  imageBuffer?: string | null,
  imageMimeType?: string | null
) => {
  try {
    const ai = getAI();
    const currentParts: any[] = [{ text: prompt }];
    if (imageBuffer && imageMimeType) {
      currentParts.unshift({ inlineData: { data: imageBuffer, mimeType: imageMimeType } });
    }
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...history.map(h => ({ role: h.role, parts: h.parts })),
        { role: 'user', parts: currentParts }
      ],
      config: { systemInstruction: `${systemInstruction} ${BASE_SYSTEM_INSTRUCTION}`, temperature: 0.7 }
    });
    return cleanText(response.text || "");
  } catch (err: any) {
    throw new Error(err.message || "Failed to connect to AI service.");
  }
};

/**
 * Generate educational images
 */
export const generateEducationalImage = async (prompt: string): Promise<string | null> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: `Create a clear, high-quality educational diagram or illustration for: ${prompt}.` }
        ]
      },
      config: {
        imageConfig: { aspectRatio: "1:1" }
      }
    });

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (err: any) {
    throw new Error(err.message || "Image generation failed.");
  }
};

/**
 * Specialized homework solver
 */
export const solveHomework = async (subject: string, prompt: string, imageBuffer?: string | null, imageMimeType?: string | null) => {
  try {
    const ai = getAI();
    const currentParts: any[] = [{ text: `Subject: ${subject}\nQuestion: ${prompt}` }];
    if (imageBuffer && imageMimeType) {
      currentParts.unshift({ inlineData: { data: imageBuffer, mimeType: imageMimeType } });
    }
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ role: 'user', parts: currentParts }],
      config: { 
        systemInstruction: `You are an expert ${subject} tutor. Solve clearly. ${BASE_SYSTEM_INSTRUCTION}`
      }
    });
    return cleanText(response.text || "");
  } catch (err: any) {
    throw new Error(err.message || "Solver failed.");
  }
};

/**
 * Summarize student notes
 */
export const summarizeNotes = async (content: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Summarize this:\n\n${content}`,
      config: { systemInstruction: BASE_SYSTEM_INSTRUCTION }
    });
    return cleanText(response.text || "");
  } catch (err: any) {
    throw new Error(err.message || "Summarization failed.");
  }
};

/**
 * Clear a student's doubt
 */
export const clearDoubt = async (concept: string, mode: 'simple' | 'analogy' | 'deep') => {
  try {
    const ai = getAI();
    const instructions = {
      simple: "Explain for a 5-year-old child.",
      analogy: "Use a relatable real-world analogy.",
      deep: "Provide a detailed technical explanation."
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explain: ${concept}`,
      config: { 
        systemInstruction: `${instructions[mode]} ${BASE_SYSTEM_INSTRUCTION}`
      }
    });
    return cleanText(response.text || "");
  } catch (err: any) {
    throw new Error(err.message || "Doubt clearing failed.");
  }
};

/**
 * Empathetic diary feedback
 */
export const getDiarySupport = async (text: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Diary feedback for: "${text}"`,
      config: { systemInstruction: "Be kind and supportive AI buddy." }
    });
    return cleanText(response.text || "");
  } catch (err: any) {
    throw new Error(err.message || "Diary support failed.");
  }
};

/**
 * Grounded chat using specific sources
 */
export const notebookGroundedChat = async (prompt: string, sources: string[]) => {
  try {
    const ai = getAI();
    const context = sources.join("\n\n---\n\n");
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Context from student notes:\n${context}\n\nQuestion: ${prompt}`,
      config: { 
        systemInstruction: "You are a specialized notebook assistant. Answer the user's question ONLY using the provided context. If the answer is not in the context, say you don't know based on the current notes." 
      }
    });
    return cleanText(response.text || "");
  } catch (err: any) {
    throw new Error(err.message || "Notebook chat failed.");
  }
};

/**
 * Generate intelligent content from sources
 */
export const generateNotebookIntel = async (type: 'faq' | 'guide' | 'briefing', sources: string[]) => {
  try {
    const ai = getAI();
    const context = sources.join("\n\n---\n\n");
    const prompts = {
      faq: "Generate a list of Frequently Asked Questions (FAQs) with answers based on these notes.",
      guide: "Create a comprehensive study guide covering all key topics mentioned in these notes.",
      briefing: "Provide a high-level executive briefing or summary of these study materials."
    };
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Sources:\n${context}\n\nTask: ${prompts[type]}`,
      config: { systemInstruction: BASE_SYSTEM_INSTRUCTION }
    });
    return cleanText(response.text || "");
  } catch (err: any) {
    throw new Error(err.message || "Intel generation failed.");
  }
};

/**
 * Generate a structured educational book from sources
 */
export const generateEdubook = async (sources: string[]) => {
  try {
    const ai = getAI();
    const context = sources.join("\n\n---\n\n");
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Sources:\n${context}\n\nTask: Write a structured "Edubook" (educational book) based on these sources. Include chapters, summaries, and key takeaways.`,
      config: { 
        systemInstruction: "You are a professional textbook author. Organize the provided notes into a logical, easy-to-read educational book." 
      }
    });
    return cleanText(response.text || "");
  } catch (err: any) {
    throw new Error(err.message || "Edubook generation failed.");
  }
};

/**
 * Placeholder for podcast generation (exported to fix import error)
 */
export const generatePodcastAudio = async (sources: string[]) => {
  try {
    const ai = getAI();
    const context = sources.join("\n\n---\n\n");
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Sources:\n${context}\n\nTask: Write a conversational podcast script between two hosts discussing these notes.`,
      config: { systemInstruction: "You are a podcast script writer." }
    });
    return cleanText(response.text || "");
  } catch (err: any) {
    throw new Error(err.message || "Podcast generation failed.");
  }
};
