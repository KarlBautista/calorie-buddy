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
    emerald: "bg-emerald-50",
    blue: "bg-blue-50",
    amber: "bg-amber-50",
    red: "bg-red-50",
    purple: "bg-purple-50",
    slate: "bg-slate-50",
  };
  const iconColorMap: Record<string, string> = {
    emerald: "text-emerald-500",
    blue: "text-blue-500",
    amber: "text-amber-500",
    red: "text-red-500",
    purple: "text-purple-500",
    slate: "text-slate-500",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-4 shadow-sm border border-slate-100"
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 ${bgMap[color]} rounded-lg flex items-center justify-center`}
        >
          <Icon size={16} className={iconColorMap[color]} />
        </div>
        <div>
          <p className="text-xs text-slate-400 font-medium">{label}</p>
          <p className="text-lg font-bold text-slate-800">
            {value}
            {unit && (
              <span className="text-xs font-normal text-slate-400 ml-1">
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
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3">
      <p className="text-xs text-slate-400 mb-1">{label}</p>
      <p className="text-sm font-bold text-emerald-600">
        {payload[0].value.toLocaleString()} kcal
      </p>
      {payload[0].payload.meal_count !== undefined && (
        <p className="text-xs text-slate-400">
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
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      {/* ── Header ── */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Analytics</h1>
        <p className="text-sm text-slate-400 mt-1">
          Your nutrition insights at a glance
        </p>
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
          <Calendar size={16} className="text-slate-400" />
          <h2 className="text-base font-bold text-slate-800">This Week</h2>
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
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  Calorie Trend
                </h3>
                <p className="text-xs text-slate-400">Last 7 days</p>
              </div>
              <div className="p-2 bg-emerald-50 rounded-lg">
                <TrendingUp size={16} className="text-emerald-500" />
              </div>
            </div>
            <div className="h-64">
              {trendChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#f1f5f9"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#94a3b8" }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#94a3b8" }}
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
                        stroke: "#fff",
                        strokeWidth: 2,
                      }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-300">
                  <p className="text-sm">No data yet — log some meals!</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Macro Breakdown Donut Chart ── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  Macro Split
                </h3>
                <p className="text-xs text-slate-400">Today</p>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg">
                <Target size={16} className="text-blue-500" />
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
                        <span className="text-slate-600">{m.name}</span>
                      </div>
                      <span className="text-slate-800 font-semibold">
                        {m.grams}g{" "}
                        <span className="text-slate-400 font-normal">
                          ({m.value.toFixed(0)}%)
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-44 flex items-center justify-center text-slate-300">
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
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-800">Top Meals</h3>
              <p className="text-xs text-slate-400">
                Most logged this week
              </p>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg">
              <BarChart3 size={16} className="text-purple-500" />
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
                    stroke="#f1f5f9"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#94a3b8" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#64748b" }}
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
            <div className="h-64 flex items-center justify-center text-slate-300">
              <p className="text-sm">No meals logged this week</p>
            </div>
          )}
        </div>
      </motion.section>
    </div>
  );
}
