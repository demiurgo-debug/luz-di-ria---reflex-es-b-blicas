import { GoogleGenAI, Type } from "@google/genai";
import { ReflectionData, TimeOfDay } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_TEXT = 'gemini-2.5-flash';
const MODEL_IMAGE = 'imagen-4.0-generate-001';

/**
 * Generates the text part of the devotional using structured JSON output.
 */
export const generateDevotionalText = async (
  timeOfDay: TimeOfDay,
  topic?: string
): Promise<ReflectionData> => {
  const isMorning = timeOfDay === TimeOfDay.MORNING;
  const defaultTopic = isMorning ? "gratidão e propósito para o dia" : "paz, descanso e confiança em Deus";
  const actualTopic = topic || defaultTopic;

  const prompt = `
    Atue como um teólogo bíblico sábio e encorajador. Escreva uma breve reflexão de ${isMorning ? 'Bom Dia' : 'Boa Noite'}.
    Foco: Otimismo, teologia bíblica sólida, e encorajamento.
    Tema específico: ${actualTopic}.
    
    Estrutura necessária:
    1. Um título curto e inspirador.
    2. Um versículo chave (Texto e Referência).
    3. Uma reflexão teológica curta (max 60 palavras).
    4. Uma aplicação prática de uma frase para hoje/esta noite.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_TEXT,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            verse: { type: Type.STRING },
            reference: { type: Type.STRING },
            devotional: { type: Type.STRING },
            practicalApplication: { type: Type.STRING },
          },
          required: ["title", "verse", "reference", "devotional", "practicalApplication"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No text generated");
    return JSON.parse(text) as ReflectionData;
  } catch (error) {
    console.error("Error generating text:", error);
    throw error;
  }
};

/**
 * Generates a photorealistic background image using Imagen.
 */
export const generateDevotionalImage = async (
  timeOfDay: TimeOfDay,
  topic?: string
): Promise<string> => {
  const isMorning = timeOfDay === TimeOfDay.MORNING;
  
  // Prompt engineering for aesthetics
  const lighting = isMorning 
    ? "golden hour, soft sunrise light, warm hues of orange and pink, morning dew" 
    : "moonlight, starry sky, deep blue and purple hues, calm atmosphere, soft bioluminescence";
  
  const subject = topic 
    ? `abstract nature landscape representing ${topic}` 
    : (isMorning ? "peaceful mountain sunrise over a lake" : "quiet forest path under the stars");

  const prompt = `
    A breathtaking, photorealistic, cinematic vertical image. 
    Subject: ${subject}.
    Atmosphere: ${lighting}.
    Style: High definition, 8k, spiritual, serene, minimalist composition suitable for text overlay.
    No text in the image itself.
  `;

  try {
    const response = await ai.models.generateImages({
      model: MODEL_IMAGE,
      prompt: prompt,
      config: {
        numberOfImages: 1,
        aspectRatio: '3:4', // Vertical for mobile/stories
        outputMimeType: 'image/jpeg',
      },
    });

    const base64 = response.generatedImages?.[0]?.image?.imageBytes;
    if (!base64) throw new Error("No image generated");
    return `data:image/jpeg;base64,${base64}`;
  } catch (error) {
    console.error("Error generating image:", error);
    // Fallback or re-throw based on handling needs. 
    // For this demo, we re-throw to show error state.
    throw error;
  }
};
