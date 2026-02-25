import axios from "axios";

const USDA_BASE = "https://api.nal.usda.gov/fdc/v1";
const API_KEY = import.meta.env.VITE_USDA_API_KEY as string;

// Nutrient IDs in the USDA database
const NUTRIENT_IDS = {
  ENERGY: 1008,   // kcal
  PROTEIN: 1003,  // g
  CARBS: 1005,    // g (total carbohydrate)
  FAT: 1004,      // g (total lipid)
};

export interface FoodSuggestion {
  fdcId: number;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  brandOwner?: string;
}

export interface FoodSearchResult {
  foods: FoodSuggestion[];
  totalHits: number;
  currentPage: number;
  totalPages: number;
}

interface USDAFoodNutrient {
  nutrientId: number;
  nutrientName: string;
  value: number;
  unitName: string;
}

interface USDAFood {
  fdcId: number;
  description: string;
  foodNutrients: USDAFoodNutrient[];
  brandOwner?: string;
  dataType?: string;
}

interface USDASearchResponse {
  foods: USDAFood[];
  totalHits: number;
  currentPage: number;
  totalPages: number;
}

function extractNutrient(nutrients: USDAFoodNutrient[], id: number): number {
  const n = nutrients.find((n) => n.nutrientId === id);
  return n ? Math.round(n.value) : 0;
}

export async function searchFoods(
  query: string,
  page: number = 1
): Promise<FoodSearchResult> {
  if (!query.trim() || query.trim().length < 2)
    return { foods: [], totalHits: 0, currentPage: 1, totalPages: 0 };

  const { data } = await axios.get<USDASearchResponse>(
    `${USDA_BASE}/foods/search`,
    {
      params: {
        api_key: API_KEY,
        query: query.trim(),
        pageSize: 15,
        pageNumber: page,
      },
    }
  );

  const foods = data.foods.map((food) => ({
    fdcId: food.fdcId,
    name: food.description,
    calories: extractNutrient(food.foodNutrients, NUTRIENT_IDS.ENERGY),
    protein: extractNutrient(food.foodNutrients, NUTRIENT_IDS.PROTEIN),
    carbs: extractNutrient(food.foodNutrients, NUTRIENT_IDS.CARBS),
    fat: extractNutrient(food.foodNutrients, NUTRIENT_IDS.FAT),
    brandOwner: food.brandOwner,
  }));

  return {
    foods,
    totalHits: data.totalHits,
    currentPage: page,
    totalPages: Math.ceil(data.totalHits / 15),
  };
}
