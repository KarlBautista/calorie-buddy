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

// ── Auth ──
export const registerUser = (data: RegisterPayload) =>
  api.post<UserResponse>("/auth/register", data);

export const loginUser = (data: LoginPayload) =>
  api.post<AuthResponse>("/auth/login", data);

// ── Users ──
export const getCurrentUser = () => api.get<UserResponse>("/users/me");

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
