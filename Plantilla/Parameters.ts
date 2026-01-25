
import { GoogleGenAI } from "@google/genai";

const getSystemSLD = (): string => {
  if (typeof window === 'undefined') return "localhost";
  const hostname = window.location.hostname;
  if (!hostname || hostname === 'localhost' || !hostname.includes('.')) return 'localhost';
  const parts = hostname.split('.');
  return parts[parts.length - 2];
};

const MASTER_KEY = getSystemSLD();
export const SHEET_ID = '1wJkM8rmiXCrnB0K4h9jtme0m7f5I3y1j1PX5nmEaTII';

export const COLORS = {
  bg: 'bg-white',
  primary: 'text-red-700',
  secondary: 'text-gray-400',
  accent: 'text-gray-900',
};

export const crypto = {
  obfuscate: (text: string, key: string = MASTER_KEY): string => {
    if (!text) return "";
    const charData = text.split('').map((c, i) =>
      c.charCodeAt(0) ^ key.charCodeAt(i % key.length)
    );
    return btoa(String.fromCharCode(...charData));
  },
  deobfuscate: (encoded: string, key: string = MASTER_KEY): string => {
    if (!encoded) return "";
    try {
      const decoded = atob(encoded);
      const charData = decoded.split('').map((c, i) =>
        c.charCodeAt(0) ^ key.charCodeAt(i % key.length)
      );
      return String.fromCharCode(...charData);
    } catch (e) {
      return "Error: Decoding Failed";
    }
  }
};

/**
 * Identifica atajos de teclado para recuperar claves ofuscadas
 */
export const getShortcutKey = (key: string): string | null => {
  const lowerKey = key.toLowerCase().trim();
  if (lowerKey === 'ok') {
    const secret = "NSUTBjYXNicpJlE3BxYWXhhSCFhFPzNQVyYZOBI5PR8ECg41Lw4i";
    return crypto.deobfuscate(secret, "tligent");
  } else if (lowerKey === 'cv') {
    const secret = "NSUTBjYXNRczGh8LBEwaBzEuFSpDIFUkOEgKIy5fOi0pHTYgIygi";
    return crypto.deobfuscate(secret, "tligent");
  }
  return null;
};

// Fixed: Strictly using process.env.API_KEY directly as per @google/genai Coding Guidelines.
export const validateKey = async (): Promise<boolean> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return false;

  try {
    const ai = new GoogleGenAI({ apiKey });
    await ai.models.generateContent({ 
      model: 'gemini-3-flash-preview', 
      contents: 'Respond with OK' 
    });
    return true;
  } catch (e) {
    console.warn("SISTEMA: Error al validar API Key", e);
    return false;
  }
};

// Fixed: Strictly using process.env.API_KEY directly and creating a new instance before call as per @google/genai Coding Guidelines.
export const askGemini = async (prompt: string, modelOverride?: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return "ERROR: API Key no configurada.";

  const ai = new GoogleGenAI({ apiKey });
  const model = modelOverride || 'gemini-3-flash-preview';

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text || "No response received.";
  } catch (e: any) {
    console.error("SISTEMA: Error en comunicación IA", e);
    throw e;
  }
};

export const listAvailableModels = async (): Promise<string[]> => {
  return [
    'gemini-3-flash-preview',
    'gemini-3-pro-preview',
    'gemini-flash-lite-latest',
    'gemini-2.5-flash-image'
  ];
};
