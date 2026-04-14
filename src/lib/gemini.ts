import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface LearningPath {
  title: string;
  description: string;
  steps: {
    title: string;
    description: string;
    duration: string;
  }[];
}

export async function generateLearningPath(goal: string): Promise<LearningPath> {
  const prompt = `Génère un plan de formation professionnel détaillé pour l'objectif suivant : "${goal}". 
  Le format de réponse doit être un objet JSON valide avec les champs suivants :
  {
    "title": "Titre du parcours",
    "description": "Description globale",
    "steps": [
      {
        "title": "Nom de l'étape",
        "description": "Ce qu'on y apprend",
        "duration": "Durée estimée (ex: 2 semaines)"
      }
    ]
  }
  Réponds uniquement en JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    return JSON.parse(text) as LearningPath;
  } catch (error) {
    console.error("Error generating learning path:", error);
    throw error;
  }
}

export async function searchGoogle(query: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
      } as any,
    });
    return response.text || "Désolé, je n'ai pas pu trouver d'informations.";
  } catch (error) {
    console.error("Error searching Google:", error);
    throw error;
  }
}
