import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Flame,
  Target,
  Utensils,
  Calendar,
  TrendingUp,
  TrendingDown,
  BarChart3,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import {
  getDailyTrend,
  getMacroBreakdown,
  getWeeklySummary,
  getTopMeals,
} from "../services/api";

// ── Chart colors ──
const MACRO_COLORS = {
  protein: "#3B82F6",
  carbs: "#F59E0B",
  fat: "#EF4444",
};

// ════════════════════════════════════════════════════════
// ── Reusable Components ──
// ════════════════════════════════════════════════════════

function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  unit?: string;
  icon: React.ElementType;
  color: string;
}) {
  const bgMap: Record<string, string> = {
    emerald: "#1f3827",
    blue: "#1a233a",
    amber: "#2a2010",
    red: "#2a1010",
    purple: "#1e1a35",
    slate: "#1a2422",
  };
  const iconColorMap: Record<string, string> = {
    emerald: "#059669",
    blue: "#3b82f6",
    amber: "#f59e0b",
    red: "#ef4444",
    purple: "#8b5cf6",
    slate: "#78716c",
  };
  const glowMap: Record<string, string> = {
    emerald: "card-glow-emerald",
    blue: "card-glow-blue",
    amber: "card-glow-amber",
    red: "card-glow-amber",
    purple: "card-glow-violet",
    slate: "",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl p-4 ${glowMap[color]}`}
      style={{ backgroundColor: "#1a2d1f" }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
          style={{ backgroundColor: bgMap[color] }}
        >
          <Icon size={16} style={{ color: iconColorMap[color] }} />
        </div>
        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-wide" style={{ color: "#6b8f74" }}>{label}</p>
          <p className="text-lg font-black" style={{ color: "#f0efe9" }}>
            {value}
            {unit && (
              <span className="text-xs font-normal ml-1" style={{ color: "#6b8f74" }}>
                {unit}
              </span>
            )}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function CaloriesTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a2d1f] border border-[rgba(16,185,129,0.15)] rounded-lg shadow-lg p-3">
      <p className="text-xs mb-1" style={{ color: "#6b8f74" }}>{label}</p>
      <p className="text-sm font-bold" style={{ color: "#34d399" }}>
        {payload[0].value.toLocaleString()} kcal
      </p>
      {payload[0].payload.meal_count !== undefined && (
        <p className="text-xs" style={{ color: "#6b8f74" }}>
          {payload[0].payload.meal_count} meals
        </p>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════
// ── Main Analytics Page ──
// ════════════════════════════════════════════════════════

export default function AnalyticsPage() {
  // ── Data Fetching ──
  const { data: dailyTrend } = useQuery({
    queryKey: ["analytics", "daily-trend"],
    queryFn: () => getDailyTrend(7).then((r) => r.data),
  });

  const { data: macros } = useQuery({
    queryKey: ["analytics", "macro-breakdown"],
    queryFn: () => getMacroBreakdown().then((r) => r.data),
  });

  const { data: weekly } = useQuery({
    queryKey: ["analytics", "weekly-summary"],
    queryFn: () => getWeeklySummary().then((r) => r.data),
  });

  const { data: topMeals } = useQuery({
    queryKey: ["analytics", "top-meals"],
    queryFn: () => getTopMeals(7).then((r) => r.data),
  });

  // ── Derived ──
  const macroChartData = macros
    ? [
        { name: "Protein", value: macros.protein_pct, grams: macros.protein_grams },
        { name: "Carbs", value: macros.carbs_pct, grams: macros.carbs_grams },
        { name: "Fat", value: macros.fat_pct, grams: macros.fat_grams },
      ]
    : [];

  const trendChartData =
    dailyTrend?.data.map((d) => ({
      ...d,
      label: new Date(d.date + "T00:00:00").toLocaleDateString("en-US", {
        weekday: "short",
      }),
    })) ?? [];

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-8 space-y-7">
      {/* ── Decorative header ── */}
      <div
        className="relative overflow-hidden rounded-2xl px-7 py-6"
        style={{
          background: "linear-gradient(135deg, #0a1a10 0%, #0d2015 55%, #071410 100%)",
          border: "1px solid rgba(16,185,129,0.18)",
        }}
      >
        <div className="absolute inset-0 bg-dots opacity-30 pointer-events-none" />
        <div
          className="absolute -right-10 -top-10 w-48 h-48 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)" }}
        />
        <div className="relative flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: "#6ee7b7" }}>
              Last 7 days
            </p>
            <h1 className="font-display text-[2rem] leading-tight text-gradient-emerald">
              Analytics
            </h1>
            <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.5)" }}>
              Your nutrition insights at a glance
            </p>
          </div>
          <div
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl shrink-0"
            style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.15)" }}
          >
            <BarChart3 size={16} style={{ color: "#059669" }} />
            <span className="text-sm font-bold" style={{ color: "#059669" }}>
              {weekly?.days_logged ?? 0}/7 days active
            </span>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════ */}
      {/* ── Section 1: Weekly Summary Cards ──      */}
      {/* ═══════════════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={14} style={{ color: "#6b8f74" }} />
          <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: "#6b8f74" }}>This Week</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <StatCard
            label="Total Calories"
            value={weekly?.total_calories?.toLocaleString() ?? "—"}
            unit="kcal"
            icon={Flame}
            color="emerald"
          />
          <StatCard
            label="Daily Average"
            value={weekly?.avg_daily_calories?.toLocaleString() ?? "—"}
            unit="kcal"
            icon={Target}
            color="blue"
          />
          <StatCard
            label="Meals Logged"
            value={weekly?.total_meals ?? "—"}
            icon={Utensils}
            color="purple"
          />
          <StatCard
            label="Days Active"
            value={`${weekly?.days_logged ?? 0} / 7`}
            icon={Calendar}
            color="amber"
          />
          <StatCard
            label="Highest Day"
            value={weekly?.highest_day_calories?.toLocaleString() ?? "—"}
            unit="kcal"
            icon={TrendingUp}
            color="red"
          />
          <StatCard
            label="Lowest Day"
            value={weekly?.lowest_day_calories?.toLocaleString() ?? "—"}
            unit="kcal"
            icon={TrendingDown}
            color="slate"
          />
        </div>
      </motion.section>

      {/* ═══════════════════════════════════════════════ */}
      {/* ── Section 2: Charts (Trend + Macro Split) ── */}
      {/* ═══════════════════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Calorie Trend Line Chart ── */}
          <div
            className="lg:col-span-2 rounded-2xl p-6 card-glow-emerald"
            style={{ backgroundColor: "#1a2d1f" }}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold" style={{ color: "#f0efe9" }}>
                  Calorie Trend
                </h3>
                <p className="text-xs" style={{ color: "#6b8f74" }}>Last 7 days</p>
              </div>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#1f3827" }}>
                <TrendingUp size={15} style={{ color: "#059669" }} />
              </div>
            </div>
            <div className="h-64">
              {trendChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#1f3827"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#6b8f74" }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#6b8f74" }}
                      width={50}
                    />
                    <Tooltip content={<CaloriesTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="total_calories"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      dot={{
                        r: 4,
                        fill: "#10b981",
                        stroke: "#0f1f14",
                        strokeWidth: 2,
                      }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center" style={{ color: "#4d7a5a" }}>
                  <p className="text-sm">No data yet — log some meals!</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Macro Breakdown Donut Chart ── */}
          <div
            className="rounded-2xl p-6 card-glow-blue"
            style={{ backgroundColor: "#1a2d1f" }}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold" style={{ color: "#f0efe9" }}>
                  Macro Split
                </h3>
                <p className="text-xs" style={{ color: "#6b8f74" }}>Today</p>
              </div>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#1a233a" }}>
                <Target size={15} style={{ color: "#3b82f6" }} />
              </div>
            </div>
            {macros && macros.total_calories > 0 ? (
              <>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={macroChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={72}
                        paddingAngle={3}
                        dataKey="value"
                        strokeWidth={0}
                      >
                        <Cell fill={MACRO_COLORS.protein} />
                        <Cell fill={MACRO_COLORS.carbs} />
                        <Cell fill={MACRO_COLORS.fat} />
                      </Pie>
                      <Tooltip
                        formatter={((val: any, name: any) => [
                          `${Number(val).toFixed(1)}%`,
                          name,
                        ]) as any}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              <div className="space-y-2 mt-2">
                  {macroChartData.map((m) => (
                    <div
                      key={m.name}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              MACRO_COLORS[
                                m.name.toLowerCase() as keyof typeof MACRO_COLORS
                              ],
                          }}
                        />
                        <span style={{ color: "#c8d8cb" }}>{m.name}</span>
                      </div>
                      <span className="font-bold" style={{ color: "#f0efe9" }}>
                        {m.grams}g{" "}
                        <span className="font-normal" style={{ color: "#6b8f74" }}>
                          ({m.value.toFixed(0)}%)
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-44 flex items-center justify-center" style={{ color: "#4d7a5a" }}>
                <p className="text-sm">No meals today</p>
              </div>
            )}
          </div>
        </div>
      </motion.section>

      {/* ═══════════════════════════════════════ */}
      {/* ── Section 3: Top Meals Bar Chart ──  */}
      {/* ═══════════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <div
          className="rounded-2xl p-6 card-glow-violet"
          style={{ backgroundColor: "#1a2d1f" }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold" style={{ color: "#f0efe9" }}>Top Meals</h3>
              <p className="text-xs" style={{ color: "#6b8f74" }}>
                Most logged this week
              </p>
            </div>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#1e1a35" }}>
              <BarChart3 size={15} style={{ color: "#8b5cf6" }} />
            </div>
          </div>
          {topMeals && topMeals.data.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topMeals.data}
                  layout="vertical"
                  margin={{ left: 0, right: 16 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1f3827"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#6b8f74" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#6b8f74" }}
                    width={100}
                  />
                  <Tooltip
                    formatter={((val: any) => [`${val}x`, "Times logged"]) as any}
                    labelFormatter={((name: any) => String(name)) as any}
                  />
                  <Bar
                    dataKey="count"
                    fill="#8b5cf6"
                    radius={[0, 6, 6, 0]}
                    barSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center" style={{ color: "#4d7a5a" }}>
              <p className="text-sm">No meals logged this week</p>
            </div>
          )}
        </div>
      </motion.section>
    </div>
  );
}
