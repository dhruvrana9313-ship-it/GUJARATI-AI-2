/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { TranslationResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function translateToGujarati(text: string): Promise<TranslationResult> {
  if (!text || text.trim().length === 0) {
    throw new Error("Input text is empty");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Translate the following text to Gujarati. If it's already in Gujarati, keep it as is. Detect the source language name in English.

Text to translate:
"${text}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          translatedText: {
            type: Type.STRING,
            description: "The translated text in Gujarati script.",
          },
          sourceLanguage: {
            type: Type.STRING,
            description: "The common name of the source language (e.g., 'English', 'French', 'Hindi').",
          },
        },
        required: ["translatedText", "sourceLanguage"],
      },
    },
  });

  const resultStr = response.text;
  if (!resultStr) {
    throw new Error("Failed to get response from Gemini");
  }

  return JSON.parse(resultStr) as TranslationResult;
}
