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
  const defaultTopic = isMorning ? "gratidão, propósito e a fidelidade de Deus" : "paz, descanso e a soberania de Deus";
  const actualTopic = topic || defaultTopic;

  const prompt = `
    Atue como um teólogo bíblico sábio e encorajador. Escreva uma breve reflexão de ${isMorning ? 'Bom Dia' : 'Boa Noite'}.
    
    Diretrizes Teológicas:
    1. Foco: Otimismo realista e esperança cristã.
    2. Método: Interprete o versículo respeitando seu contexto original (exegese básica) e traga para o dia de hoje.
    3. Evite autoajuda vazia; foque na suficiência de Deus e nas Escrituras.
    
    Tema específico: ${actualTopic}.
    
    Estrutura necessária (JSON):
    1. Um título curto e inspirador.
    2. Um versículo chave (Texto e Referência).
    3. Uma reflexão curta (max 60 palavras) que explique o texto e encoraje.
    4. Uma aplicação prática de uma frase curta para aplicar hoje/esta noite.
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
    ? "golden hour, radiant sunrise, soft warm beams of light, morning dew on nature" 
    : "majestic moonlight, deep starry sky, calm deep blues and purples, bioluminescent touches, peaceful night";
  
  const subject = topic 
    ? `abstract minimalist nature landscape representing ${topic}` 
    : (isMorning ? "peaceful mountain peak at sunrise" : "quiet calm lake under a starry sky");

  const prompt = `
    A breathtaking, photorealistic, cinematic vertical background image. 
    Subject: ${subject}.
    Atmosphere: ${lighting}, spiritual, hopeful, ethereal.
    Style: High definition, 8k, minimalist composition with open negative space suitable for text overlay.
    No text, no words, no letters in the image itself.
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
    throw error;
  }
};