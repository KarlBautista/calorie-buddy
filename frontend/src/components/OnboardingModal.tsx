import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  User,
  Ruler,
  Activity,
  Target,
  ChevronRight,
  ChevronLeft,
  Check,
  Sparkles,
  Monitor,
  Footprints,
  PersonStanding,
  Dumbbell,
  Zap,
} from "lucide-react";
import { completeOnboarding } from "../services/api";
import { useAuthStore } from "../stores/authStore";
import toast from "react-hot-toast";

// ── Activity level metadata ──
const ACTIVITY_LEVELS = [
  {
    value: "sedentary",
    label: "Sedentary",
    desc: "Little or no exercise",
    multiplier: 1.2,
    Icon: Monitor,
  },
  {
    value: "lightly_active",
    label: "Lightly Active",
    desc: "Light exercise 1–3 days/week",
    multiplier: 1.375,
    Icon: Footprints,
  },
  {
    value: "moderately_active",
    label: "Moderately Active",
    desc: "Moderate exercise 3–5 days/week",
    multiplier: 1.55,
    Icon: PersonStanding,
  },
  {
    value: "very_active",
    label: "Very Active",
    desc: "Hard exercise 6–7 days/week",
    multiplier: 1.725,
    Icon: Dumbbell,
  },
  {
    value: "extra_active",
    label: "Extra Active",
    desc: "Very hard exercise & physical job",
    multiplier: 1.9,
    Icon: Zap,
  },
];

// ── Mifflin-St Jeor BMR calculation ──
function calculateTDEE(
  age: number,
  gender: string,
  height_cm: number,
  weight_kg: number,
  activityMultiplier: number
): number {
  let bmr: number;
  if (gender === "female") {
    bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age - 161;
  } else {
    bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age + 5;
  }
  return Math.round(bmr * activityMultiplier);
}

interface Props {
  onClose: () => void;
}

const TOTAL_STEPS = 5;

export default function OnboardingModal({ onClose }: Props) {
  const { user, updateUser } = useAuthStore();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // ── Form state ──
  const [form, setForm] = useState({
    age: "",
    gender: "" as "male" | "female" | "other" | "",
    height_cm: "",
    weight_kg: "",
    activity_level: "" as
      | "sedentary"
      | "lightly_active"
      | "moderately_active"
      | "very_active"
      | "extra_active"
      | "",
    daily_calorie_goal: "",
    useCustomCalories: false,
  });

  const selectedActivity = ACTIVITY_LEVELS.find(
    (a) => a.value === form.activity_level
  );

  const suggestedCalories =
    form.age && form.gender && form.height_cm && form.weight_kg && selectedActivity
      ? calculateTDEE(
          Number(form.age),
          form.gender,
          Number(form.height_cm),
          Number(form.weight_kg),
          selectedActivity.multiplier
        )
      : null;

  const handleNext = () => {
    if (step === 4 && suggestedCalories && !form.useCustomCalories) {
      setForm((f) => ({ ...f, daily_calorie_goal: String(suggestedCalories) }));
    }
    setStep((s) => s + 1);
  };

  const handleBack = () => setStep((s) => s - 1);

  const canProceed = () => {
    if (step === 1) return true;
    if (step === 2) return !!form.age && !!form.gender && Number(form.age) > 0;
    if (step === 3)
      return (
        !!form.height_cm &&
        !!form.weight_kg &&
        Number(form.height_cm) > 0 &&
        Number(form.weight_kg) > 0
      );
    if (step === 4) return !!form.activity_level;
    if (step === 5) return !!form.daily_calorie_goal && Number(form.daily_calorie_goal) > 0;
    return false;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { data } = await completeOnboarding({
        age: Number(form.age),
        gender: form.gender as "male" | "female" | "other",
        height_cm: Number(form.height_cm),
        weight_kg: Number(form.weight_kg),
        activity_level: form.activity_level as
          | "sedentary"
          | "lightly_active"
          | "moderately_active"
          | "very_active"
          | "extra_active",
        daily_calorie_goal: Number(form.daily_calorie_goal),
      });
      updateUser(data);
      toast.success("Profile set up! Let's reach your goals.");
      onClose();
    } catch {
      toast.error("Could not save your profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const slideVariants = {
    enter: { opacity: 0, x: 40 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -40 },
  };

  const STEPS_META = [
    { Icon: Sparkles, label: "Welcome" },
    { Icon: User, label: "About You" },
    { Icon: Ruler, label: "Body" },
    { Icon: Activity, label: "Activity" },
    { Icon: Target, label: "Goal" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop — dark overlay, no blur */}
      <motion.div
        className="absolute inset-0 bg-black/50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />

      {/* Modal */}
      <motion.div
        className="relative w-full max-w-lg mx-4 bg-white rounded-3xl shadow-2xl overflow-hidden"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.5 }}
      >
        {/* Progress bar */}
        <div className="h-1.5 bg-slate-100">
          <motion.div
            className="h-full bg-emerald-500 rounded-full"
            animate={{ width: `${((step - 1) / (TOTAL_STEPS - 1)) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <div className="p-8">
          {/* Step indicators */}
          <div className="flex items-center justify-between mb-8">
            {STEPS_META.map((s, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                    i + 1 < step
                      ? "bg-emerald-500 text-white"
                      : i + 1 === step
                      ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {i + 1 < step ? <Check size={16} /> : <s.Icon size={16} />}
                </div>
                <span
                  className={`text-[10px] font-medium hidden sm:block ${
                    i + 1 === step ? "text-slate-700" : "text-slate-400"
                  }`}
                >
                  {s.label}
                </span>
              </div>
            ))}
          </div>

          {/* Step Content */}
          <div className="min-h-75 flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="flex-1"
              >
                {/* ── Step 1: Welcome ── */}
                {step === 1 && (
                  <div className="text-center py-4">
                    <motion.div
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ delay: 0.3, duration: 0.8, repeat: 1 }}
                      className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6"
                    >
                      <Sparkles size={36} className="text-emerald-500" />
                    </motion.div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-3">
                      Welcome,{" "}
                      <span className="text-emerald-600">
                        {user?.full_name?.split(" ")[0] || "there"}!
                      </span>
                    </h2>
                    <p className="text-slate-500 leading-relaxed max-w-sm mx-auto">
                      Let's build your personal calorie profile. It only takes{" "}
                      <strong>2 minutes</strong> and we'll calculate the perfect
                      daily goal for you.
                    </p>
                    <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                      {[
                        { Icon: Target, text: "Personal goal" },
                        { Icon: Activity, text: "Track progress" },
                        { Icon: Flame, text: "Hit targets" },
                      ].map((item) => (
                        <div
                          key={item.text}
                          className="bg-emerald-50 rounded-2xl p-3 flex flex-col items-center gap-2"
                        >
                          <item.Icon size={20} className="text-emerald-500" />
                          <p className="text-xs font-medium text-slate-600">
                            {item.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Step 2: Basic Info ── */}
                {step === 2 && (
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 mb-1">
                      Tell us about you
                    </h2>
                    <p className="text-slate-400 text-sm mb-6">
                      This helps us calculate your calorie needs accurately.
                    </p>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Age
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={120}
                          placeholder="e.g. 25"
                          value={form.age}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, age: e.target.value }))
                          }
                          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-transparent transition"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Biological Sex
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { value: "male", label: "Male" },
                            { value: "female", label: "Female" },
                            { value: "other", label: "Other" },
                          ].map((g) => (
                            <button
                              key={g.value}
                              onClick={() =>
                                setForm((f) => ({
                                  ...f,
                                  gender: g.value as "male" | "female" | "other",
                                }))
                              }
                              className={`py-3 rounded-xl border-2 font-medium text-sm transition-all ${
                                form.gender === g.value
                                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                                  : "border-slate-200 text-slate-500 hover:border-slate-300"
                              }`}
                            >
                              {g.label}
                            </button>
                          ))}
                        </div>
                        <p className="text-xs text-slate-400 mt-2">
                          Used only for BMR calculation
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── Step 3: Body Measurements ── */}
                {step === 3 && (
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 mb-1">
                      Body measurements
                    </h2>
                    <p className="text-slate-400 text-sm mb-6">
                      Used to estimate your basal metabolic rate.
                    </p>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Height (cm)
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min={50}
                            max={300}
                            placeholder="e.g. 170"
                            value={form.height_cm}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                height_cm: e.target.value,
                              }))
                            }
                            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-transparent transition"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
                            cm
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Weight (kg)
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min={20}
                            max={500}
                            step={0.1}
                            placeholder="e.g. 70"
                            value={form.weight_kg}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                weight_kg: e.target.value,
                              }))
                            }
                            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-transparent transition"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
                            kg
                          </span>
                        </div>
                      </div>

                      {form.height_cm && form.weight_kg && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-emerald-50 rounded-xl p-3 text-center border border-emerald-100"
                        >
                          <p className="text-xs text-emerald-700 font-medium">
                            BMI:{" "}
                            <strong>
                              {(
                                Number(form.weight_kg) /
                                (Number(form.height_cm) / 100) ** 2
                              ).toFixed(1)}
                            </strong>
                          </p>
                        </motion.div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── Step 4: Activity Level ── */}
                {step === 4 && (
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 mb-1">
                      Activity level
                    </h2>
                    <p className="text-slate-400 text-sm mb-4">
                      How active are you on a typical week?
                    </p>

                    <div className="space-y-2">
                      {ACTIVITY_LEVELS.map((level) => (
                        <button
                          key={level.value}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              activity_level: level.value as typeof f.activity_level,
                            }))
                          }
                          className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                            form.activity_level === level.value
                              ? "border-emerald-500 bg-emerald-50"
                              : "border-slate-100 hover:border-slate-200 bg-slate-50"
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                              form.activity_level === level.value
                                ? "bg-emerald-500 text-white"
                                : "bg-white text-slate-400"
                            }`}
                          >
                            <level.Icon size={18} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`font-semibold text-sm ${
                                form.activity_level === level.value
                                  ? "text-emerald-700"
                                  : "text-slate-700"
                              }`}
                            >
                              {level.label}
                            </p>
                            <p className="text-xs text-slate-400 truncate">
                              {level.desc}
                            </p>
                          </div>
                          {form.activity_level === level.value && (
                            <Check size={16} className="text-emerald-500 shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Step 5: Calorie Goal ── */}
                {step === 5 && (
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 mb-1">
                      Your daily calorie goal
                    </h2>
                    <p className="text-slate-400 text-sm mb-5">
                      We calculated a suggestion based on your profile. You can
                      adjust it.
                    </p>

                    {suggestedCalories && (
                      <motion.button
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => {
                          setForm((f) => ({
                            ...f,
                            daily_calorie_goal: String(suggestedCalories),
                            useCustomCalories: false,
                          }));
                        }}
                        className={`w-full mb-4 p-4 rounded-2xl border-2 text-left transition-all ${
                          !form.useCustomCalories
                            ? "border-emerald-500 bg-emerald-50"
                            : "border-slate-200 bg-slate-50 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-medium text-slate-500 mb-0.5">
                              Recommended for you
                            </p>
                            <p className="text-3xl font-bold text-slate-800">
                              {suggestedCalories.toLocaleString()}
                              <span className="text-base font-normal text-slate-400 ml-1">
                                kcal/day
                              </span>
                            </p>
                          </div>
                          {!form.useCustomCalories && (
                            <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
                              <Check size={14} className="text-white" />
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          Mifflin-St Jeor + {selectedActivity?.label} activity
                        </p>
                      </motion.button>
                    )}

                    <div>
                      <button
                        onClick={() =>
                          setForm((f) => ({ ...f, useCustomCalories: true }))
                        }
                        className={`w-full text-sm font-medium mb-2 py-2 rounded-xl transition-colors ${
                          form.useCustomCalories
                            ? "text-emerald-600"
                            : "text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        {form.useCustomCalories
                          ? "Custom goal"
                          : "Set a custom goal instead"}
                      </button>
                      {form.useCustomCalories && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                        >
                          <div className="relative">
                            <input
                              type="number"
                              min={800}
                              max={10000}
                              placeholder="e.g. 1800"
                              value={form.useCustomCalories ? form.daily_calorie_goal : ""}
                              onChange={(e) =>
                                setForm((f) => ({
                                  ...f,
                                  daily_calorie_goal: e.target.value,
                                }))
                              }
                              className="w-full border-2 border-emerald-300 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-300 transition"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
                              kcal
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ── Navigation ── */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
            <button
              onClick={handleBack}
              disabled={step === 1}
              className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-all disabled:opacity-0 disabled:pointer-events-none"
            >
              <ChevronLeft size={16} />
              Back
            </button>

            {step < TOTAL_STEPS ? (
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-semibold shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continue
                <ChevronRight size={16} />
              </button>
            ) : (
              <motion.button
                onClick={handleSubmit}
                disabled={!canProceed() || loading}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Saving...
                  </span>
                ) : (
                  <>
                    <Flame size={16} />
                    Start Tracking
                  </>
                )}
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}


