import api from "../lib/api";

export interface RegisterPayload {
  email: string;
  password: string;
  full_name?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface UserResponse {
  id: number;
  email: string;
  full_name: string | null;
  age: number | null;
  gender: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  activity_level: string | null;
  daily_calorie_goal: number | null;
  onboarding_completed: boolean;
}

export interface OnboardingPayload {
  age: number;
  gender: "male" | "female" | "other";
  height_cm: number;
  weight_kg: number;
  activity_level:
    | "sedentary"
    | "lightly_active"
    | "moderately_active"
    | "very_active"
    | "extra_active";
  daily_calorie_goal: number;
}

export interface MealPayload {
  name: string;
  calories: number;
  serving_size?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export interface MealResponse {
  id: number;
  name: string;
  calories: number;
  serving_size: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  user_id: number;
  created_at: string;
  updated_at: string | null;
}

// ── Analytics Types ──
export interface DailyCalories {
  date: string;
  total_calories: number;
  meal_count: number;
}

export interface DailyTrendResponse {
  data: DailyCalories[];
  days: number;
}

export interface MacroBreakdown {
  protein_grams: number;
  carbs_grams: number;
  fat_grams: number;
  protein_pct: number;
  carbs_pct: number;
  fat_pct: number;
  total_calories: number;
}

export interface WeeklySummary {
  total_calories: number;
  avg_daily_calories: number;
  total_protein: number;
  total_carbs: number;
  total_fat: number;
  total_meals: number;
  days_logged: number;
  highest_day_calories: number;
  lowest_day_calories: number;
}

export interface TopMeal {
  name: string;
  count: number;
  avg_calories: number;
}

export interface TopMealsResponse {
  data: TopMeal[];
  days: number;
}

export interface ProfileUpdatePayload {
  full_name?: string;
  age?: number;
  gender?: "male" | "female" | "other";
  height_cm?: number;
  weight_kg?: number;
  activity_level?: "sedentary" | "lightly_active" | "moderately_active" | "very_active" | "extra_active";
  daily_calorie_goal?: number;
}

// ── Auth ──
export const registerUser = (data: RegisterPayload) =>
  api.post<UserResponse>("/auth/register", data);

export const loginUser = (data: LoginPayload) =>
  api.post<AuthResponse>("/auth/login", data);

// ── Users ──
export const getCurrentUser = () => api.get<UserResponse>("/users/me");

export const updateProfile = (data: ProfileUpdatePayload) =>
  api.put<UserResponse>("/users/me", data);

export const completeOnboarding = (data: OnboardingPayload) =>
  api.put<UserResponse>("/users/me/onboarding", data);

// ── Meals ──
export const getMeals = () => api.get<MealResponse[]>("/meals/");

export const getMealsByDate = (date: string) =>
  api.get<MealResponse[]>(`/meals/?meal_date=${date}`);

export const createMeal = (data: MealPayload) =>
  api.post<MealResponse>("/meals/", data);

export const updateMeal = (id: number, data: Partial<MealPayload>) =>
  api.put<MealResponse>(`/meals/${id}`, data);

export const deleteMeal = (id: number) => api.delete(`/meals/${id}`);

// ── Analytics ──
export const getDailyTrend = (days = 7) =>
  api.get<DailyTrendResponse>(`/analytics/daily-trend?days=${days}`);

export const getMacroBreakdown = () =>
  api.get<MacroBreakdown>("/analytics/macro-breakdown");

export const getWeeklySummary = () =>
  api.get<WeeklySummary>("/analytics/weekly-summary");

export const getTopMeals = (days = 7) =>
  api.get<TopMealsResponse>(`/analytics/top-meals?days=${days}`);

// ── AI Image Analysis (backend Celery task) ──
export interface AnalyzeTaskResult {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  estimated_weight_grams: number;
}

/**
 * Upload a food image to the backend, then poll until the Celery task completes.
 * Returns the list of detected foods with nutrition data.
 */
export async function analyzeImageViaBackend(file: File): Promise<AnalyzeTaskResult[]> {
  // 1) Upload image — backend dispatches Celery task and returns task_id
  const form = new FormData();
  form.append("file", file);
  const { data: { task_id } } = await api.post<{ task_id: string }>("/meals/analyze", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  // 2) Poll until the task finishes (up to 60 seconds)
  const MAX_POLLS = 40;
  const INTERVAL_MS = 1500;
  for (let i = 0; i < MAX_POLLS; i++) {
    await new Promise((r) => setTimeout(r, INTERVAL_MS));
    const { data } = await api.get<{
      status: string;
      result?: AnalyzeTaskResult[];
      error?: string;
    }>(`/meals/analyze/${task_id}`);

    if (data.status === "SUCCESS") {
      return (data.result ?? []).map((f) => ({
        name: String(f.name || "Unknown Food"),
        calories: Math.round(Number(f.calories) || 0),
        protein: Math.round(Number(f.protein) || 0),
        carbs: Math.round(Number(f.carbs) || 0),
        fat: Math.round(Number(f.fat) || 0),
        estimated_weight_grams: Math.round(Number(f.estimated_weight_grams) || 100),
      }));
    }

    if (data.status === "FAILURE") {
      throw new Error(data.error ?? "Image analysis failed on the server.");
    }
    // PENDING / STARTED — keep polling
  }

  throw new Error("Image analysis timed out. Please try again.");
}
