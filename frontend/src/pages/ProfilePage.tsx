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
  if (bmi < 18.5) return { label: "Underweight", color: "text-blue-400" };
  if (bmi < 25) return { label: "Normal weight", color: "text-emerald-400" };
  if (bmi < 30) return { label: "Overweight", color: "text-amber-400" };
  return { label: "Obese", color: "text-red-400" };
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
    <div className="max-w-2xl mx-auto px-5 lg:px-8 py-8 space-y-6">
      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-2xl px-6 py-6"
        style={{
          background: "linear-gradient(135deg, #059669 0%, #047857 55%, #065f46 100%)",
          border: "1px solid rgba(16,185,129,0.25)",
        }}
      >
        <div className="absolute inset-0 bg-dots opacity-30 pointer-events-none" />
        <div
          className="absolute -right-8 -top-8 w-40 h-40 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(16,185,129,0.14) 0%, transparent 70%)" }}
        />
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="font-display text-[1.85rem] leading-tight text-white">
              My Profile
            </h1>
            <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.6)" }}>
              Manage your information and goals
            </p>
          </div>
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black shrink-0"
            style={{ background: "linear-gradient(135deg, #6ee7b7 0%, #059669 100%)", color: "#fff" }}
          >
            {(user?.full_name || user?.email || "U")[0].toUpperCase()}
          </div>
        </div>
      </motion.div>

      {/* ── Account Info ── */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="rounded-2xl p-6"
        style={{ backgroundColor: "#1a2d1f", border: "1px solid rgba(16,185,129,0.1)" }}
      >
        <h2 className="text-[0.65rem] font-bold uppercase tracking-widest mb-5 flex items-center gap-2" style={{ color: "#6b8f74" }}>
          <User size={12} />
          Account
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#c8d8cb" }}>
              Full Name
            </label>
            <input
              type="text"
              placeholder="Your name"
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none transition"
              style={{ border: "1px solid rgba(16,185,129,0.15)", color: "#f0efe9", backgroundColor: "#152318" }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#c8d8cb" }}>
              Email
            </label>
            <input
              type="email"
              value={user?.email ?? ""}
              disabled
              className="w-full rounded-xl px-4 py-2.5 text-sm cursor-not-allowed"
              style={{ border: "1px solid rgba(16,185,129,0.07)", color: "#4d7a5a", backgroundColor: "#111f15" }}
            />
            <p className="text-xs mt-1" style={{ color: "#4d7a5a" }}>Email cannot be changed</p>
          </div>
        </div>
      </motion.section>

      {/* ── Body Info ── */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="rounded-2xl p-6"
        style={{ backgroundColor: "#1a2d1f", border: "1px solid rgba(16,185,129,0.1)" }}
      >
        <h2 className="text-[0.65rem] font-bold uppercase tracking-widest mb-5 flex items-center gap-2" style={{ color: "#6b8f74" }}>
          <Ruler size={12} />
          Body Stats
        </h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center text-sm font-medium mb-1.5 gap-1.5" style={{ color: "#c8d8cb" }}>
              <Calendar size={12} style={{ color: "#6b8f74" }} />
              Age
            </label>
            <input
              type="number"
              min={10}
              max={120}
              placeholder="e.g. 25"
              value={form.age}
              onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
              className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none transition"
              style={{ border: "1px solid rgba(16,185,129,0.15)", color: "#f0efe9", backgroundColor: "#152318" }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#c8d8cb" }}>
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
                className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none transition appearance-none cursor-pointer"
                style={{ border: "1px solid rgba(16,185,129,0.15)", color: form.gender ? "#f0efe9" : "#4d7a5a", backgroundColor: "#152318" }}
              >
                <option value="">Select...</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "#6b8f74" }} />
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium mb-1.5 gap-1.5" style={{ color: "#c8d8cb" }}>
              <Ruler size={12} style={{ color: "#6b8f74" }} />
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
                className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none transition"
                style={{ border: "1px solid rgba(16,185,129,0.15)", color: "#f0efe9", backgroundColor: "#152318" }}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium" style={{ color: "#6b8f74" }}>cm</span>
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium mb-1.5 gap-1.5" style={{ color: "#c8d8cb" }}>
              <Scale size={12} style={{ color: "#6b8f74" }} />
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
                className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none transition"
                style={{ border: "1px solid rgba(16,185,129,0.15)", color: "#f0efe9", backgroundColor: "#152318" }}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium" style={{ color: "#6b8f74" }}>kg</span>
            </div>
          </div>
        </div>

        {/* BMI Display */}
        {bmi && bmiInfo && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-xl p-3.5 flex items-center justify-between"
            style={{ backgroundColor: "#111f15", border: "1px solid rgba(16,185,129,0.08)" }}
          >
            <span className="text-sm font-medium" style={{ color: "#a0c4a8" }}>Body Mass Index</span>
            <div className="text-right">
              <span className="text-lg font-bold" style={{ color: "#f0efe9" }}>{bmi.toFixed(1)}</span>
              <span className={`ml-2 text-sm font-medium ${bmiInfo.color}`}>{bmiInfo.label}</span>
            </div>
          </motion.div>
        )}
      </motion.section>

      {/* ── Activity & Goal ── */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="rounded-2xl p-6"
        style={{ backgroundColor: "#1a2d1f", border: "1px solid rgba(16,185,129,0.1)" }}
      >
        <h2 className="text-[0.65rem] font-bold uppercase tracking-widest mb-5 flex items-center gap-2" style={{ color: "#6b8f74" }}>
          <Activity size={12} />
          Activity & Goals
        </h2>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2.5" style={{ color: "#c8d8cb" }}>
              Activity Level
            </label>
            <div className="space-y-1.5">
              {ACTIVITY_LEVELS.map((level) => {
                const active = form.activity_level === level.value;
                return (
                  <button
                    key={level.value}
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        activity_level: level.value as typeof f.activity_level,
                      }))
                    }
                    className="w-full text-left flex items-center justify-between px-4 py-3 rounded-xl transition-all text-sm cursor-pointer"
                    style={active
                      ? { border: "1.5px solid rgba(16,185,129,0.5)", backgroundColor: "rgba(16,185,129,0.12)" }
                      : { border: "1px solid rgba(16,185,129,0.07)", backgroundColor: "#111f15" }
                    }
                  >
                    <div>
                      <span className="font-semibold" style={{ color: active ? "#34d399" : "#c8d8cb" }}>
                        {level.label}
                      </span>
                      <span className="ml-2 text-xs" style={{ color: "#6b8f74" }}>{level.desc}</span>
                    </div>
                    {active && (
                      <div
                        className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: "#10b981" }}
                      >
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium mb-1.5 gap-1.5" style={{ color: "#c8d8cb" }}>
              <Target size={12} style={{ color: "#6b8f74" }} />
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
                className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none transition"
                style={{ border: "1px solid rgba(16,185,129,0.15)", color: "#f0efe9", backgroundColor: "#152318" }}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium" style={{ color: "#6b8f74" }}>kcal</span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ── Save Button ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="flex justify-end pb-6"
      >
        <button
          onClick={handleSave}
          disabled={!hasChanges || mutation.isPending}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
            color: "#fff",
            boxShadow: hasChanges ? "0 4px 12px rgba(5,150,105,0.3)" : "none",
          }}
        >
          {mutation.isPending ? (
            <>
              <span className="w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor: "rgba(255,255,255,0.3)", borderTopColor: "#fff" }} />
              Saving...
            </>
          ) : (
            <>
              <Save size={14} />
              Save Changes
            </>
          )}
        </button>
      </motion.div>
    </div>
  );
}
