import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string;
const genAI = new GoogleGenerativeAI(API_KEY);

// Current supported models — tries in order on quota/rate errors
const GEMINI_MODELS = ["gemini-2.0-flash", "gemini-2.0-flash-lite"];

export interface FoodFromImage {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  estimated_weight_grams: number;
}

const PROMPT = `Analyze this food image. Identify the food item(s) and estimate the nutritional information per 100g serving.

Return ONLY a valid JSON array (no markdown fences, no explanation) with this structure:
[
  {
    "name": "Food name",
    "calories": <number, kcal per 100g>,
    "protein": <number, grams per 100g>,
    "carbs": <number, grams per 100g>,
    "fat": <number, grams per 100g>,
    "estimated_weight_grams": <number, estimated total weight visible in the image>
  }
]

Rules:
- If multiple distinct food items are visible, include each as a separate object.
- Use common food names (e.g. "White Rice" not "Oryza sativa").
- Be as accurate as possible with nutritional values — use standard USDA-like data.
- Estimate the total visible portion weight in grams for estimated_weight_grams.
- Round all numbers to integers.
- Return ONLY the JSON array, nothing else.`;

/**
 * Convert a File object to a base64 data part for Gemini.
 */
function fileToGenerativePart(
  base64: string,
  mimeType: string
): { inlineData: { data: string; mimeType: string } } {
  return {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
}

/**
 * Read a File as base64 string (without the data:... prefix).
 */
function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the "data:image/...;base64," prefix
      const base64 = result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Analyze a food image and return identified foods with nutrition data.
 */
export async function analyzeFoodImage(
  file: File
): Promise<FoodFromImage[]> {
  if (!API_KEY) {
    throw new Error(
      "Gemini API key not configured. Add VITE_GEMINI_API_KEY to your .env file."
    );
  }

  const base64 = await readFileAsBase64(file);
  const imagePart = fileToGenerativePart(base64, file.type);

  // Try models in order — fall back on 429/quota errors
  const modelNames = GEMINI_MODELS;

  for (const modelName of modelNames) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent([PROMPT, imagePart]);
      const response = result.response;
      const text = response.text();

      // Parse the JSON response — strip any markdown fences if present
      const cleaned = text
        .replace(/```json\s*/gi, "")
        .replace(/```\s*/g, "")
        .trim();

      const foods: FoodFromImage[] = JSON.parse(cleaned);

      // Validate and sanitize
      return foods.map((f) => ({
        name: String(f.name || "Unknown Food"),
        calories: Math.round(Number(f.calories) || 0),
        protein: Math.round(Number(f.protein) || 0),
        carbs: Math.round(Number(f.carbs) || 0),
        fat: Math.round(Number(f.fat) || 0),
        estimated_weight_grams: Math.round(
          Number(f.estimated_weight_grams) || 100
        ),
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      // If quota/rate-limit, try next model
      if (message.includes("429") || message.includes("quota") || message.includes("resource")) {
        console.warn(`Gemini (${modelName}) quota exceeded, trying next model...`);
        continue;
      }
      // Any other error — rethrow immediately
      console.error(`Gemini (${modelName}) error:`, message);
      throw new Error("Could not analyze the food image. Please try again.");
    }
  }

  // All models exhausted
  throw new Error(
    "Gemini API quota exceeded. You've hit the free tier daily/monthly limit. " +
    "Please wait until your quota resets, or enable billing in Google AI Studio."
  );
}
