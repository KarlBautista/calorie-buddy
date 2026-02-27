import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Flame,
  Utensils,
  Plus,
  BarChart3,
  ArrowRight,
  Beef,
  Wheat,
  Droplets,
} from "lucide-react";
import { useAuthStore } from "../stores/authStore";
import { getMealsByDate, getWeeklySummary } from "../services/api";

// ── Daily goals (later can come from user profile) ──
const DEFAULT_GOALS = { calories: 2000, protein: 150, carbs: 250, fat: 65 };

// Helper: get today's date as YYYY-MM-DD (local timezone)
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ════════════════════════════════════════════════════════
// ── Main Dashboard ──
// ════════════════════════════════════════════════════════

export default function DashboardPage() {
  const { user } = useAuthStore();

  // Use the user's personal calorie goal if available, otherwise fall back to defaults
  const DAILY_GOALS = {
    ...DEFAULT_GOALS,
    calories: user?.daily_calorie_goal ?? DEFAULT_GOALS.calories,
  };

  // ── Data Fetching ──
  const { data: meals = [] } = useQuery({
    queryKey: ["meals", "today"],
    queryFn: () => getMealsByDate(todayStr()).then((r) => r.data),
  });

  const { data: weekly } = useQuery({
    queryKey: ["analytics", "weekly-summary"],
    queryFn: () => getWeeklySummary().then((r) => r.data),
  });

  // ── Computed values ──
  const todayTotals = meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + (m.protein || 0),
      carbs: acc.carbs + (m.carbs || 0),
      fat: acc.fat + (m.fat || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const calPct = Math.min(
    Math.round((todayTotals.calories / DAILY_GOALS.calories) * 100),
    100
  );

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      {/* ── Greeting ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-slate-800">
          {greeting()}, {user?.full_name || user?.email || "there"}!
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Here's your nutrition overview for today
        </p>
      </motion.div>

      {/* ══════════════════════════════════════════ */}
      {/* ── Section 1: Calorie Ring + Macros ──   */}
      {/* ══════════════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
      >
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex flex-col lg:flex-row lg:items-center gap-8">
            {/* Big calorie circle */}
            <div className="flex flex-col items-center gap-3">
              <div className="relative w-40 h-40">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth="10"
                  />
                  <motion.circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke={todayTotals.calories > DAILY_GOALS.calories ? "#ef4444" : "#10b981"}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 52}
                    initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
                    animate={{
                      strokeDashoffset:
                        2 * Math.PI * 52 * (1 - calPct / 100),
                    }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-slate-800">
                    {Math.round(todayTotals.calories)}
                  </span>
                  <span className="text-xs text-slate-400">
                    / {DAILY_GOALS.calories} kcal
                  </span>
                </div>
              </div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                Calories Today
              </p>
            </div>

            {/* Macro bars */}
            <div className="flex-1 space-y-4">
              {[
                {
                  label: "Protein",
                  value: todayTotals.protein,
                  max: DAILY_GOALS.protein,
                  color: "bg-blue-500",
                  track: "bg-blue-100",
                  text: "text-blue-600",
                  icon: Beef,
                },
                {
                  label: "Carbs",
                  value: todayTotals.carbs,
                  max: DAILY_GOALS.carbs,
                  color: "bg-amber-500",
                  track: "bg-amber-100",
                  text: "text-amber-600",
                  icon: Wheat,
                },
                {
                  label: "Fat",
                  value: todayTotals.fat,
                  max: DAILY_GOALS.fat,
                  color: "bg-red-500",
                  track: "bg-red-100",
                  text: "text-red-600",
                  icon: Droplets,
                },
              ].map((macro) => (
                <div key={macro.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <macro.icon size={14} className={macro.text} />
                      <span className="text-sm font-medium text-slate-600">
                        {macro.label}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-slate-700">
                      {Math.round(macro.value)}
                      <span className="font-normal text-slate-400">
                        {" "}/ {macro.max}g
                      </span>
                    </span>
                  </div>
                  <div className={`h-2.5 rounded-full ${macro.track}`}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.min((macro.value / macro.max) * 100, 100)}%`,
                      }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className={`h-full rounded-full ${
                        macro.value > macro.max ? "bg-red-500" : macro.color
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* ══════════════════════════════════ */}
      {/* ── Section 2: Quick Stats ──     */}
      {/* ══════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-1">
              <Utensils size={14} className="text-emerald-500" />
              <p className="text-xs font-medium text-slate-400">Meals Today</p>
            </div>
            <p className="text-2xl font-bold text-slate-800">{meals.length}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-1">
              <Flame size={14} className="text-blue-500" />
              <p className="text-xs font-medium text-slate-400">Weekly Avg</p>
            </div>
            <p className="text-2xl font-bold text-slate-800">
              {weekly?.avg_daily_calories?.toLocaleString() ?? "—"}
              <span className="text-xs font-normal text-slate-400 ml-1">kcal</span>
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-1">
              <Flame size={14} className="text-purple-500" />
              <p className="text-xs font-medium text-slate-400">This Week</p>
            </div>
            <p className="text-2xl font-bold text-slate-800">
              {weekly?.total_calories?.toLocaleString() ?? "—"}
              <span className="text-xs font-normal text-slate-400 ml-1">kcal</span>
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-1">
              <Utensils size={14} className="text-amber-500" />
              <p className="text-xs font-medium text-slate-400">Days Active</p>
            </div>
            <p className="text-2xl font-bold text-slate-800">
              {weekly?.days_logged ?? 0}
              <span className="text-xs font-normal text-slate-400 ml-1">/ 7</span>
            </p>
          </div>
        </div>
      </motion.section>

      {/* ═════════════════════════════════════ */}
      {/* ── Section 3: Recent Meals Preview ──*/}
      {/* ═════════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-800">Recent Meals</h2>
          <Link
            to="/meals"
            className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1 transition-colors"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {meals.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200">
            <Utensils size={36} className="mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500 font-medium">No meals logged yet</p>
            <Link
              to="/meals"
              className="inline-flex items-center gap-2 mt-3 text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              <Plus size={14} /> Add your first meal
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {meals.slice(0, 3).map((meal) => (
              <div
                key={meal.id}
                className="bg-white rounded-xl border border-slate-100 p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center">
                    <Utensils size={16} className="text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {meal.name}
                    </p>
                    <div className="flex gap-2 mt-0.5 text-xs text-slate-400">
                      {meal.protein != null && <span>{meal.protein}g P</span>}
                      {meal.carbs != null && <span>{meal.carbs}g C</span>}
                      {meal.fat != null && <span>{meal.fat}g F</span>}
                    </div>
                  </div>
                </div>
                <span className="text-sm font-bold text-emerald-600">
                  {meal.calories} kcal
                </span>
              </div>
            ))}
            {meals.length > 3 && (
              <Link
                to="/meals"
                className="block text-center text-sm text-slate-400 hover:text-emerald-600 py-2 transition-colors"
              >
                +{meals.length - 3} more meal{meals.length - 3 !== 1 ? "s" : ""}
              </Link>
            )}
          </div>
        )}
      </motion.section>

      {/* ═══════════════════════════════════════ */}
      {/* ── Section 4: Quick Actions ──        */}
      {/* ═══════════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/meals"
            className="group bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-sm hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-100">Log a meal</p>
                <p className="text-lg font-bold mt-1">Track your food</p>
              </div>
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center group-hover:bg-white/30 transition-colors">
                <Plus size={24} />
              </div>
            </div>
          </Link>
          <Link
            to="/analytics"
            className="group bg-gradient-to-br from-violet-500 to-violet-600 rounded-2xl p-6 text-white shadow-sm hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-violet-100">View insights</p>
                <p className="text-lg font-bold mt-1">Your analytics</p>
              </div>
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center group-hover:bg-white/30 transition-colors">
                <BarChart3 size={24} />
              </div>
            </div>
          </Link>
        </div>
      </motion.section>
    </div>
  );
}
