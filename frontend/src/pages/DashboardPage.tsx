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

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const remaining = DAILY_GOALS.calories - todayTotals.calories;

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-8 space-y-7">
      {/* ── Hero greeting header with decorative pattern ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-2xl px-7 py-7"
        style={{
          background: "linear-gradient(135deg, #059669 0%, #047857 55%, #065f46 100%)",
          border: "1px solid rgba(16,185,129,0.25)",
        }}
      >
        {/* Dot pattern */}
        <div
          className="absolute inset-0 bg-dots opacity-40 pointer-events-none"
          style={{ zIndex: 0 }}
        />
        {/* Decorative circle */}
        <div
          className="absolute -right-10 -top-10 w-48 h-48 rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)",
            zIndex: 0,
          }}
        />

        <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2" style={{ zIndex: 1 }}>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: "rgba(255,255,255,0.55)" }}>
              {today}
            </p>
            <h1 className="font-display text-[2rem] leading-tight text-white">
              {greeting()}, {(user?.full_name || user?.email || "there").split(" ")[0]}!
            </h1>
            <p className="text-sm mt-1.5" style={{ color: "rgba(255,255,255,0.6)" }}>
              Here's your nutrition overview for today
            </p>
          </div>
          <div
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl shrink-0"
            style={{
              background: remaining > 0 ? "rgba(255,255,255,0.18)" : "rgba(239,68,68,0.25)",
              border: remaining > 0 ? "1px solid rgba(255,255,255,0.2)" : "1px solid rgba(239,68,68,0.35)",
            }}
          >
            {remaining > 0 ? (
              <>
                <span className="text-lg font-black" style={{ color: "#fff" }}>{remaining.toLocaleString()}</span>
                <span className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.65)" }}>kcal left today</span>
              </>
            ) : (
              <span className="text-sm font-bold text-red-500">+{Math.abs(remaining)} kcal over goal</span>
            )}
          </div>
        </div>
      </motion.div>

      {/* ══════════════════════════════════════════ */}
      {/* ── Section 1: Calorie Ring + Macros ──   */}
      {/* ══════════════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
      >
        <div
          className="rounded-2xl p-6 lg:p-8"
          style={{ backgroundColor: "#0f1a14", border: "1px solid rgba(16,185,129,0.12)", boxShadow: "0 1px 8px rgba(0,0,0,0.3)" }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-12">
            {/* Big calorie circle */}
            <div className="flex flex-col items-center gap-2 shrink-0">
              <div className="relative w-44 h-44">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  {/* Outer decorative ring */}
                  <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="2" />
                  {/* Track */}
                  <circle cx="60" cy="60" r="48" fill="none" stroke="#1f3827" strokeWidth="9" />
                  {/* Progress */}
                  <motion.circle
                    cx="60" cy="60" r="48"
                    fill="none"
                    stroke={todayTotals.calories > DAILY_GOALS.calories ? "#ef4444" : "#10b981"}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 48}
                    initial={{ strokeDashoffset: 2 * Math.PI * 48 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 48 * (1 - calPct / 100) }}
                    transition={{ duration: 1.1, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
                  <span className="font-display text-[2rem] leading-none" style={{ color: "#f0efe9", letterSpacing: "-0.02em" }}>
                    {Math.round(todayTotals.calories).toLocaleString()}
                  </span>
                  <span className="text-[0.7rem] font-medium" style={{ color: "#6b8f74" }}>
                    of {DAILY_GOALS.calories.toLocaleString()} kcal
                  </span>
                  <span
                    className="text-[0.65rem] font-bold mt-1 px-2 py-0.5 rounded-full"
                    style={
                      todayTotals.calories > DAILY_GOALS.calories
                        ? { backgroundColor: "rgba(239,68,68,0.2)", color: "#fca5a5" }
                        : { backgroundColor: "rgba(16,185,129,0.2)", color: "#6ee7b7" }
                    }
                  >
                    {calPct}%
                  </span>
                </div>
              </div>
              <p className="text-xs font-medium uppercase tracking-widest" style={{ color: "#6b8f74" }}>
                Calories Today
              </p>
            </div>

            {/* Divider */}
            <div className="hidden lg:block w-px self-stretch" style={{ backgroundColor: "#1f3827" }} />

            {/* Macro bars */}
            <div className="flex-1 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#6b8f74" }}>Macronutrients</p>
              {[
                {
                  label: "Protein",
                  value: todayTotals.protein,
                  max: DAILY_GOALS.protein,
                  bar: "#3b82f6",
                  track: "#1f3015",
                  badge: "rgba(59,130,246,0.2)",
                  badgeText: "#93c5fd",
                  icon: Beef,
                },
                {
                  label: "Carbohydrates",
                  value: todayTotals.carbs,
                  max: DAILY_GOALS.carbs,
                  bar: "#f59e0b",
                  track: "#1f3015",
                  badge: "rgba(245,158,11,0.2)",
                  badgeText: "#fcd34d",
                  icon: Wheat,
                },
                {
                  label: "Fat",
                  value: todayTotals.fat,
                  max: DAILY_GOALS.fat,
                  bar: "#f97316",
                  track: "#1f3015",
                  badge: "rgba(249,115,22,0.2)",
                  badgeText: "#fdba74",
                  icon: Droplets,
                },
              ].map((macro) => {
                const pct = Math.min((macro.value / macro.max) * 100, 100);
                const isOver = macro.value > macro.max;
                return (
                  <div key={macro.label}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <macro.icon size={13} style={{ color: macro.bar }} />
                        <span className="text-sm font-medium" style={{ color: "#c8d8cb" }}>
                          {macro.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold" style={{ color: "#f0efe9" }}>
                          {Math.round(macro.value)}g
                        </span>
                        <span
                          className="text-[0.65rem] font-medium px-1.5 py-0.5 rounded-full"
                          style={{ backgroundColor: macro.badge, color: macro.badgeText }}
                        >
                          /{macro.max}g
                        </span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full" style={{ backgroundColor: macro.track }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.9, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: isOver ? "#ef4444" : macro.bar }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.section>

      {/* ══════════════════════════════════ */}
      {/* ── Section 2: Quick Stats ──     */}
      {/* ══════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: "Meals Today",
              value: meals.length,
              unit: "",
              icon: Utensils,
              accent: "#059669",
              bg: "#1f3827",
              glow: "card-glow-emerald",
            },
            {
              label: "Weekly Avg",
              value: weekly?.avg_daily_calories?.toLocaleString() ?? "—",
              unit: "kcal",
              icon: Flame,
              accent: "#3b82f6",
              bg: "#1a233a",
              glow: "card-glow-blue",
            },
            {
              label: "This Week",
              value: weekly?.total_calories?.toLocaleString() ?? "—",
              unit: "kcal",
              icon: Flame,
              accent: "#8b5cf6",
              bg: "#1e1a35",
              glow: "card-glow-violet",
            },
            {
              label: "Days Active",
              value: weekly?.days_logged ?? 0,
              unit: "/ 7",
              icon: Utensils,
              accent: "#f59e0b",
              bg: "#2a2010",
              glow: "card-glow-amber",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-xl p-4 ${stat.glow}`}
              style={{ backgroundColor: "#1a2d1f" }}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                style={{ backgroundColor: stat.bg }}
              >
                <stat.icon size={15} style={{ color: stat.accent }} />
              </div>
              <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: "#6b8f74" }}>{stat.label}</p>
              <p className="text-xl font-black" style={{ color: "#f0efe9" }}>
                {stat.value}
                {stat.unit && (
                  <span className="text-xs font-normal ml-1" style={{ color: "#6b8f74" }}>{stat.unit}</span>
                )}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* ═════════════════════════════════════ */}
      {/* ── Section 3: Recent Meals Preview ──*/}
      {/* ═════════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold" style={{ color: "#f0efe9" }}>Today's meals</h2>
          <Link
            to="/meals"
            className="flex items-center gap-1 text-sm font-medium transition-colors"
            style={{ color: "#059669" }}
          >
            View all <ArrowRight size={13} />
          </Link>
        </div>

        {meals.length === 0 ? (
          <div
            className="text-center py-14 rounded-2xl"
            style={{ border: "1.5px dashed rgba(16,185,129,0.25)", backgroundColor: "#0f1a14" }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
              style={{ backgroundColor: "#1f3827" }}
            >
              <Utensils size={20} style={{ color: "#a8a29e" }} />
            </div>
            <p className="font-medium text-sm mb-1" style={{ color: "#a0c4a8" }}>Nothing logged yet</p>
            <p className="text-xs mb-4" style={{ color: "#6b8f74" }}>Start tracking your meals for today</p>
            <Link
              to="/meals"
              className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-xl transition-all"
              style={{ backgroundColor: "#059669", color: "#fff" }}
            >
              <Plus size={14} /> Log a meal
            </Link>
          </div>
        ) : (
          <div
            className="rounded-2xl overflow-hidden"
            style={{ backgroundColor: "#1a2d1f", border: "1px solid rgba(16,185,129,0.1)" }}
          >
            {meals.slice(0, 4).map((meal, i) => (
              <div
                key={meal.id}
                className="flex items-center justify-between px-5 py-3.5 transition-colors"
                style={{
                  borderTop: i > 0 ? "1px solid rgba(255,255,255,0.04)" : undefined,
                }}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: "#1f3827" }}
                  >
                    <Utensils size={14} style={{ color: "#059669" }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: "#f0efe9" }}>{meal.name}</p>
                    <div className="flex gap-3 mt-0.5">
                      {meal.protein != null && (
                        <span className="text-[0.7rem]" style={{ color: "#3b82f6" }}>{meal.protein}g P</span>
                      )}
                      {meal.carbs != null && (
                        <span className="text-[0.7rem]" style={{ color: "#f59e0b" }}>{meal.carbs}g C</span>
                      )}
                      {meal.fat != null && (
                        <span className="text-[0.7rem]" style={{ color: "#f97316" }}>{meal.fat}g F</span>
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-sm font-bold tabular-nums" style={{ color: "#059669" }}>
                  {meal.calories} kcal
                </span>
              </div>
            ))}
            {meals.length > 4 && (
              <Link
                to="/meals"
                className="flex items-center justify-center gap-1 py-3 text-xs font-medium transition-colors"
                style={{ color: "#4d7a5a", borderTop: "1px solid rgba(255,255,255,0.04)" }}
              >
                +{meals.length - 4} more <ArrowRight size={11} />
              </Link>
            )}
          </div>
        )}
      </motion.section>

      {/* ═══════════════════════════════════════ */}
      {/* ── Section 4: Quick Actions ──        */}
      {/* ═══════════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/meals"
            className="group rounded-2xl p-6 flex items-center justify-between transition-all hover:scale-[1.01]"
            style={{
              background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
              boxShadow: "0 4px 14px rgba(5,150,105,0.3)",
            }}
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "rgba(255,255,255,0.65)" }}>
                Quick action
              </p>
              <p className="font-display text-[1.25rem] text-white leading-tight" style={{ letterSpacing: "-0.01em" }}>
                Log a meal
              </p>
            </div>
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110"
              style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
            >
              <Plus size={22} className="text-white" />
            </div>
          </Link>
          <Link
            to="/analytics"
            className="group rounded-2xl p-6 flex items-center justify-between transition-all hover:scale-[1.01]"
            style={{
              background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
              boxShadow: "0 4px 14px rgba(124,58,237,0.28)",
            }}
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "rgba(255,255,255,0.65)" }}>
                Weekly insights
              </p>
              <p className="font-display text-[1.25rem] text-white leading-tight" style={{ letterSpacing: "-0.01em" }}>
                Your analytics
              </p>
            </div>
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110"
              style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
            >
              <BarChart3 size={22} className="text-white" />
            </div>
          </Link>
        </div>
      </motion.section>
    </div>
  );
}
