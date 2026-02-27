import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  User,
  Ruler,
  Activity,
  Target,
  Save,
  Scale,
  Calendar,
  ChevronDown,
} from "lucide-react";
import { useAuthStore } from "../stores/authStore";
import { updateProfile } from "../services/api";

const ACTIVITY_LEVELS = [
  { value: "sedentary", label: "Sedentary", desc: "Little or no exercise" },
  { value: "lightly_active", label: "Lightly Active", desc: "1–3 days/week" },
  { value: "moderately_active", label: "Moderately Active", desc: "3–5 days/week" },
  { value: "very_active", label: "Very Active", desc: "6–7 days/week" },
  { value: "extra_active", label: "Extra Active", desc: "Physical job + hard exercise" },
];

function getBMICategory(bmi: number): { label: string; color: string } {
  if (bmi < 18.5) return { label: "Underweight", color: "text-blue-500" };
  if (bmi < 25) return { label: "Normal weight", color: "text-emerald-600" };
  if (bmi < 30) return { label: "Overweight", color: "text-amber-500" };
  return { label: "Obese", color: "text-red-500" };
}

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();

  const [form, setForm] = useState({
    full_name: user?.full_name ?? "",
    age: user?.age ? String(user.age) : "",
    gender: (user?.gender ?? "") as "male" | "female" | "other" | "",
    height_cm: user?.height_cm ? String(user.height_cm) : "",
    weight_kg: user?.weight_kg ? String(user.weight_kg) : "",
    activity_level: (user?.activity_level ?? "") as
      | "sedentary"
      | "lightly_active"
      | "moderately_active"
      | "very_active"
      | "extra_active"
      | "",
    daily_calorie_goal: user?.daily_calorie_goal ? String(user.daily_calorie_goal) : "",
  });

  const bmi =
    form.height_cm && form.weight_kg
      ? Number(form.weight_kg) / (Number(form.height_cm) / 100) ** 2
      : null;

  const bmiInfo = bmi ? getBMICategory(bmi) : null;

  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (res) => {
      updateUser(res.data);
      toast.success("Profile updated!");
    },
    onError: () => {
      toast.error("Could not save changes. Please try again.");
    },
  });

  const handleSave = () => {
    const payload: Record<string, unknown> = {};
    if (form.full_name.trim()) payload.full_name = form.full_name.trim();
    if (form.age) payload.age = Number(form.age);
    if (form.gender) payload.gender = form.gender;
    if (form.height_cm) payload.height_cm = Number(form.height_cm);
    if (form.weight_kg) payload.weight_kg = Number(form.weight_kg);
    if (form.activity_level) payload.activity_level = form.activity_level;
    if (form.daily_calorie_goal) payload.daily_calorie_goal = Number(form.daily_calorie_goal);
    mutation.mutate(payload as Parameters<typeof updateProfile>[0]);
  };

  const hasChanges =
    form.full_name !== (user?.full_name ?? "") ||
    form.age !== (user?.age ? String(user.age) : "") ||
    form.gender !== (user?.gender ?? "") ||
    form.height_cm !== (user?.height_cm ? String(user.height_cm) : "") ||
    form.weight_kg !== (user?.weight_kg ? String(user.weight_kg) : "") ||
    form.activity_level !== (user?.activity_level ?? "") ||
    form.daily_calorie_goal !== (user?.daily_calorie_goal ? String(user.daily_calorie_goal) : "");

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your personal information and goals
          </p>
        </div>
        <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center">
          <span className="text-2xl font-bold text-emerald-600">
            {(user?.full_name || user?.email || "U")[0].toUpperCase()}
          </span>
        </div>
      </motion.div>

      {/* ── Account Info ── */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
      >
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
          <User size={14} />
          Account
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Your name"
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-transparent transition text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={user?.email ?? ""}
              disabled
              className="w-full border border-slate-100 rounded-xl px-4 py-2.5 text-slate-400 bg-slate-50 text-sm cursor-not-allowed"
            />
            <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
          </div>
        </div>
      </motion.section>

      {/* ── Body Info ── */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
      >
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Ruler size={14} />
          Body Stats
        </h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center text-sm font-medium text-slate-700 mb-1.5 gap-1.5">
              <Calendar size={13} />
              Age
            </label>
            <input
              type="number"
              min={10}
              max={120}
              placeholder="e.g. 25"
              value={form.age}
              onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-transparent transition text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Biological Sex
            </label>
            <div className="relative">
              <select
                value={form.gender}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    gender: e.target.value as "male" | "female" | "other",
                  }))
                }
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-transparent transition text-sm appearance-none bg-white"
              >
                <option value="">Select...</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <ChevronDown
                size={14}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-slate-700 mb-1.5 gap-1.5">
              <Ruler size={13} />
              Height
            </label>
            <div className="relative">
              <input
                type="number"
                min={50}
                max={300}
                placeholder="e.g. 170"
                value={form.height_cm}
                onChange={(e) => setForm((f) => ({ ...f, height_cm: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-transparent transition text-sm"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">
                cm
              </span>
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-slate-700 mb-1.5 gap-1.5">
              <Scale size={13} />
              Weight
            </label>
            <div className="relative">
              <input
                type="number"
                min={20}
                max={500}
                step={0.1}
                placeholder="e.g. 70"
                value={form.weight_kg}
                onChange={(e) => setForm((f) => ({ ...f, weight_kg: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-transparent transition text-sm"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">
                kg
              </span>
            </div>
          </div>
        </div>

        {/* BMI Display */}
        {bmi && bmiInfo && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 bg-slate-50 rounded-xl p-3 flex items-center justify-between"
          >
            <span className="text-sm text-slate-500">BMI</span>
            <div className="text-right">
              <span className="text-lg font-bold text-slate-800">{bmi.toFixed(1)}</span>
              <span className={`ml-2 text-sm font-medium ${bmiInfo.color}`}>
                {bmiInfo.label}
              </span>
            </div>
          </motion.div>
        )}
      </motion.section>

      {/* ── Activity & Goal ── */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
      >
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Activity size={14} />
          Activity & Goals
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Activity Level
            </label>
            <div className="space-y-2">
              {ACTIVITY_LEVELS.map((level) => (
                <button
                  key={level.value}
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      activity_level: level.value as typeof f.activity_level,
                    }))
                  }
                  className={`w-full text-left flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all text-sm ${
                    form.activity_level === level.value
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-100 hover:border-slate-200 bg-slate-50"
                  }`}
                >
                  <div>
                    <span
                      className={`font-semibold ${
                        form.activity_level === level.value
                          ? "text-emerald-700"
                          : "text-slate-700"
                      }`}
                    >
                      {level.label}
                    </span>
                    <span className="ml-2 text-slate-400 text-xs">{level.desc}</span>
                  </div>
                  {form.activity_level === level.value && (
                    <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-slate-700 mb-1.5 gap-1.5">
              <Target size={13} />
              Daily Calorie Goal
            </label>
            <div className="relative">
              <input
                type="number"
                min={800}
                max={10000}
                placeholder="e.g. 2000"
                value={form.daily_calorie_goal}
                onChange={(e) =>
                  setForm((f) => ({ ...f, daily_calorie_goal: e.target.value }))
                }
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-transparent transition text-sm"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">
                kcal
              </span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ── Save Button ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="flex justify-end pb-6"
      >
        <button
          onClick={handleSave}
          disabled={!hasChanges || mutation.isPending}
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-semibold shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {mutation.isPending ? (
            <>
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={15} />
              Save Changes
            </>
          )}
        </button>
      </motion.div>
    </div>
  );
}
