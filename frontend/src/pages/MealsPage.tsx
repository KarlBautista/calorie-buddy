import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  Plus,
  Pencil,
  Trash2,
  Flame,
  Beef,
  Wheat,
  Droplets,
  X,
  Utensils,
  Search,
  Camera,
  Upload,
  ImageIcon,
  CheckCircle2,
} from "lucide-react";
import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  getMeals,
  getMealsByDate,
  createMeal,
  deleteMeal,
  updateMeal,
} from "../services/api";
import { searchFoods, type FoodSuggestion } from "../services/usda";
import { analyzeImageViaBackend, type AnalyzeTaskResult as FoodFromImage } from "../services/api";
import type { MealResponse, MealPayload } from "../services/api";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

// ════════════════════════════════════════════════════════
// ── Meal Card ──
// ════════════════════════════════════════════════════════

function MealCard({
  meal,
  onEdit,
  onDelete,
}: {
  meal: MealResponse;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const time = new Date(meal.created_at).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -16 }}
      className="group relative"
      style={{
        backgroundColor: "#1a2d1f",
        border: "1px solid rgba(16,185,129,0.1)",
        borderRadius: "14px",
        borderLeft: "3px solid #10b981",
        transition: "box-shadow 0.15s",
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.3)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = "none"; }}
    >
      <div className="flex items-center justify-between px-4 py-3.5">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: "#1f3827" }}
          >
            <Utensils size={15} style={{ color: "#059669" }} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: "#f0efe9" }}>{meal.name}</p>
            <div className="flex items-center gap-2.5 mt-0.5 flex-wrap">
              <span className="text-[0.68rem]" style={{ color: "#4d7a5a" }}>{time}</span>
              {meal.serving_size != null && (
                <span className="text-[0.68rem] font-medium" style={{ color: "#6b8f74" }}>{meal.serving_size}g</span>
              )}
              {meal.protein != null && (
                <span className="flex items-center gap-0.5 text-[0.68rem]" style={{ color: "#3b82f6" }}>
                  <Beef size={10} /> {meal.protein}g P
                </span>
              )}
              {meal.carbs != null && (
                <span className="flex items-center gap-0.5 text-[0.68rem]" style={{ color: "#f59e0b" }}>
                  <Wheat size={10} /> {meal.carbs}g C
                </span>
              )}
              {meal.fat != null && (
                <span className="flex items-center gap-0.5 text-[0.68rem]" style={{ color: "#f97316" }}>
                  <Droplets size={10} /> {meal.fat}g F
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-3">
          <span
            className="text-sm font-bold tabular-nums"
            style={{ color: "#059669" }}
          >
            {meal.calories} kcal
          </span>
          <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={onEdit}
              className="p-1.5 rounded-lg transition-colors cursor-pointer"
              style={{ color: "#6b8f74" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(16,185,129,0.1)"; (e.currentTarget as HTMLButtonElement).style.color = "#34d399"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "#6b8f74"; }}
            >
              <Pencil size={13} />
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 rounded-lg transition-colors cursor-pointer"
              style={{ color: "#6b8f74" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(239,68,68,0.15)"; (e.currentTarget as HTMLButtonElement).style.color = "#ef4444"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "#6b8f74"; }}
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ════════════════════════════════════════════════════════
// ── Serving Units ──
// ════════════════════════════════════════════════════════

const SERVING_UNITS: { label: string; name: string; toGrams: number }[] = [
  { label: "g", name: "grams", toGrams: 1 },
  { label: "oz", name: "ounces", toGrams: 28.35 },
  { label: "cup", name: "cup", toGrams: 240 },
  { label: "tbsp", name: "tablespoon", toGrams: 15 },
  { label: "tsp", name: "teaspoon", toGrams: 5 },
  { label: "lb", name: "pound", toGrams: 453.59 },
];

type ServingUnit = (typeof SERVING_UNITS)[number];

// ════════════════════════════════════════════════════════
// ── Meal Modal with USDA Food Search ──
// ════════════════════════════════════════════════════════

function MealModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  initial,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: MealPayload) => void;
  isLoading: boolean;
  initial?: MealResponse | null;
}) {
  const [form, setForm] = useState<MealPayload>({
    name: initial?.name || "",
    calories: initial?.calories || 0,
    serving_size: initial?.serving_size ?? 100,
    protein: initial?.protein ?? undefined,
    carbs: initial?.carbs ?? undefined,
    fat: initial?.fat ?? undefined,
  });

  // ── USDA autocomplete state ──
  const [searchQuery, setSearchQuery] = useState(initial?.name || "");
  const [suggestions, setSuggestions] = useState<FoodSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searching, setSearching] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [totalHits, setTotalHits] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastQuery, setLastQuery] = useState("");
  // Base values per 100g from USDA (used for recalculation)
  const [basePer100g, setBasePer100g] = useState<FoodSuggestion | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<ServingUnit>(SERVING_UNITS[0]); // grams default
  const [servingAmount, setServingAmount] = useState(initial?.serving_size ?? 100);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Photo analysis state ──
  const [inputMode, setInputMode] = useState<"search" | "photo">("search");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [detectedFoods, setDetectedFoods] = useState<FoodFromImage[]>([]);
  const [dragOver, setDragOver] = useState(false);

  // ── Debounced search ──
  const doSearch = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      setTotalHits(0);
      setCurrentPage(1);
      return;
    }
    setSearching(true);
    try {
      const result = await searchFoods(q, 1);
      setSuggestions(result.foods);
      setTotalHits(result.totalHits);
      setCurrentPage(1);
      setLastQuery(q);
      setShowDropdown(result.foods.length > 0);
      setActiveIdx(-1);
    } catch (err) {
      console.error("USDA search error:", err);
      setSuggestions([]);
    } finally {
      setSearching(false);
    }
  }, []);

  // ── Load more results ──
  const loadMore = useCallback(async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    try {
      const nextPage = currentPage + 1;
      const result = await searchFoods(lastQuery, nextPage);
      setSuggestions((prev) => [...prev, ...result.foods]);
      setCurrentPage(nextPage);
      setTotalHits(result.totalHits);
    } catch (err) {
      console.error("USDA load more error:", err);
    } finally {
      setLoadingMore(false);
    }
  }, [currentPage, lastQuery, loadingMore]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setForm({ ...form, name: value });
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(value), 400);
  };

  // ── Select a suggestion ──
  const selectFood = (food: FoodSuggestion) => {
    setBasePer100g(food);
    const grams = servingAmount * selectedUnit.toGrams;
    const ratio = grams / 100;
    setForm({
      name: food.name,
      calories: Math.round(food.calories * ratio),
      serving_size: grams,
      protein: food.protein ? Math.round(food.protein * ratio) : undefined,
      carbs: food.carbs ? Math.round(food.carbs * ratio) : undefined,
      fat: food.fat ? Math.round(food.fat * ratio) : undefined,
    });
    setSearchQuery(food.name);
    setShowDropdown(false);
    setSuggestions([]);
  };

  // ── Recalculate when serving size or unit changes ──
  const recalculate = (amount: number, unit: ServingUnit) => {
    const grams = amount * unit.toGrams;
    if (basePer100g && grams > 0) {
      const ratio = grams / 100;
      setForm({
        ...form,
        serving_size: Math.round(grams),
        calories: Math.round(basePer100g.calories * ratio),
        protein: basePer100g.protein
          ? Math.round(basePer100g.protein * ratio)
          : undefined,
        carbs: basePer100g.carbs
          ? Math.round(basePer100g.carbs * ratio)
          : undefined,
        fat: basePer100g.fat
          ? Math.round(basePer100g.fat * ratio)
          : undefined,
      });
    } else {
      setForm({ ...form, serving_size: Math.round(grams) });
    }
  };

  const handleServingSizeChange = (amount: number) => {
    setServingAmount(amount);
    recalculate(amount, selectedUnit);
  };

  const handleUnitChange = (unitLabel: string) => {
    const unit = SERVING_UNITS.find((u) => u.label === unitLabel) || SERVING_UNITS[0];
    setSelectedUnit(unit);
    recalculate(servingAmount, unit);
  };

  // ── Keyboard navigation ──
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => (i < suggestions.length - 1 ? i + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => (i > 0 ? i - 1 : suggestions.length - 1));
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      selectFood(suggestions[activeIdx]);
    } else if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  // ── Close dropdown on outside click ──
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Cleanup debounce ──
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // ── Photo analysis ──
  const handlePhotoSelect = async (file: File) => {
    // Guard: don't re-trigger while already analyzing
    if (analyzing) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be under 10MB");
      return;
    }

    // Show preview
    const url = URL.createObjectURL(file);
    setPhotoPreview(url);
    setDetectedFoods([]);
    setAnalyzing(true);

    try {
      const foods = await analyzeImageViaBackend(file);
      setDetectedFoods(foods);
      if (foods.length === 1) {
        // Auto-select if only one food detected
        selectDetectedFood(foods[0]);
      }
      toast.success(`Detected ${foods.length} food item(s)!`);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to analyze image";
      toast.error(message);
    } finally {
      setAnalyzing(false);
    }
  };

  const selectDetectedFood = (food: FoodFromImage) => {
    const grams = food.estimated_weight_grams || 100;
    const ratio = grams / 100;
    setBasePer100g({
      fdcId: 0,
      name: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
    });
    setForm({
      name: food.name,
      calories: Math.round(food.calories * ratio),
      serving_size: grams,
      protein: Math.round(food.protein * ratio),
      carbs: Math.round(food.carbs * ratio),
      fat: Math.round(food.fat * ratio),
    });
    setSearchQuery(food.name);
    setServingAmount(grams);
    setSelectedUnit(SERVING_UNITS[0]); // grams
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handlePhotoSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  // ── Cleanup preview URL ──
  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || form.calories == null) {
      toast.error("Name and calories are required");
      return;
    }
    onSubmit(form);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div
          className="absolute inset-0 bg-black/70"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="relative rounded-2xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto"
          style={{ backgroundColor: "#1a2d1f", border: "1px solid rgba(16,185,129,0.15)" }}
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold" style={{ color: "#f0efe9" }}>
              {initial ? "Edit Meal" : "Add Meal"}
            </h2>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg transition-colors cursor-pointer"
              style={{ color: "#6b8f74" }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = "rgba(16,185,129,0.1)")}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <X size={18} />
            </button>
          </div>

          {/* ── Input Mode Tabs ── */}
          {!initial && (
            <div className="flex gap-1 p-1 rounded-xl mb-4" style={{ backgroundColor: "#111f15" }}>
              <button
                type="button"
                onClick={() => setInputMode("search")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all cursor-pointer`}
                style={inputMode === "search"
                  ? { backgroundColor: "#1f3827", color: "#34d399" }
                  : { color: "#6b8f74" }
                }
              >
                <Search size={14} />
                Search
              </button>
              <button
                type="button"
                onClick={() => setInputMode("photo")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all cursor-pointer`}
                style={inputMode === "photo"
                  ? { backgroundColor: "#1f3827", color: "#34d399" }
                  : { color: "#6b8f74" }
                }
              >
                <Camera size={14} />
                Photo
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* ── Photo Upload Mode ── */}
            {inputMode === "photo" && !initial && (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handlePhotoSelect(file);
                  }}
                />

                {!photoPreview ? (
                  <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all`}
                    style={dragOver
                      ? { borderColor: "rgba(52,211,153,0.6)", backgroundColor: "rgba(16,185,129,0.1)" }
                      : { borderColor: "rgba(16,185,129,0.2)", backgroundColor: "#152318" }
                    }
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ backgroundColor: "#1f3827" }}>
                        <Upload size={24} style={{ color: "#34d399" }} />
                      </div>
                      <div>
                        <p className="text-sm font-medium" style={{ color: "#c8d8cb" }}>
                          Upload a photo of your meal
                        </p>
                        <p className="text-xs mt-1" style={{ color: "#4d7a5a" }}>
                          Drag &amp; drop or click to browse · Max 10MB
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs" style={{ backgroundColor: "#111f15", color: "#6b8f74" }}>
                          <ImageIcon size={12} />
                          JPG, PNG, WEBP
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs" style={{ backgroundColor: "#111f15", color: "#6b8f74" }}>
                          <Camera size={12} />
                          Take Photo
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Preview */}
                    <div className="relative rounded-xl overflow-hidden" style={{ border: "1px solid rgba(16,185,129,0.15)" }}>
                      <img
                        src={photoPreview}
                        alt="Food"
                        className="w-full h-48 object-cover"
                      />
                      {analyzing && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
                            <p className="text-sm text-white font-medium">
                              Analyzing with Gemini AI...
                            </p>
                          </div>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoPreview(null);
                          setDetectedFoods([]);
                        }}
                        className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-black/70 rounded-lg text-white transition-colors cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    </div>

                    {/* Detected Foods */}
                    {detectedFoods.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-medium" style={{ color: "#6b8f74" }}>
                          Detected {detectedFoods.length} food item(s) — tap to select:
                        </p>
                        {detectedFoods.map((food, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => selectDetectedFood(food)}
                            className={`w-full text-left px-4 py-3 rounded-xl transition-all cursor-pointer`}
                            style={form.name === food.name
                              ? { border: "1px solid rgba(52,211,153,0.5)", backgroundColor: "rgba(16,185,129,0.12)" }
                              : { border: "1px solid rgba(16,185,129,0.1)", backgroundColor: "#152318" }
                            }
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-semibold" style={{ color: "#f0efe9" }}>
                                    {food.name}
                                  </p>
                                  {form.name === food.name && (
                                    <CheckCircle2
                                      size={14}
                                      className="text-emerald-400"
                                    />
                                  )}
                                </div>
                                <div className="flex gap-3 mt-1 text-xs" style={{ color: "#6b8f74" }}>
                                  <span>~{food.estimated_weight_grams}g</span>
                                  <span className="flex items-center gap-0.5">
                                    <Beef size={10} className="text-blue-400" />{" "}
                                    {food.protein}g
                                  </span>
                                  <span className="flex items-center gap-0.5">
                                    <Wheat size={10} className="text-amber-400" />{" "}
                                    {food.carbs}g
                                  </span>
                                  <span className="flex items-center gap-0.5">
                                    <Droplets size={10} className="text-red-400" />{" "}
                                    {food.fat}g
                                  </span>
                                </div>
                              </div>
                              <span className="text-sm font-bold" style={{ color: "#34d399" }}>
                                {food.calories} kcal
                              </span>
                            </div>
                          </button>
                        ))}
                        <p className="text-xs text-center" style={{ color: "#4d7a5a" }}>
                          Values per 100g · Estimated by Gemini AI
                        </p>
                      </div>
                    )}

                    {/* Retake button */}
                    {!analyzing && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer"
                        style={{ color: "#34d399" }}
                      >
                        Try another photo
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ── Food Search with Autocomplete ── */}
            {(inputMode === "search" || !!initial) && (
            <div className="relative" ref={dropdownRef}>
              <label className="block text-sm font-medium mb-1" style={{ color: "#c8d8cb" }}>
                Search Food
              </label>
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: "#4d7a5a" }}
                />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Type to search foods (e.g. chicken breast)..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onFocus={() => {
                    if (suggestions.length > 0) setShowDropdown(true);
                  }}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm focus:outline-none transition-all"
                  style={{ border: "1px solid rgba(16,185,129,0.15)", backgroundColor: "#152318", color: "#f0efe9" }}
                  placeholder-style={{ color: "#4d7a5a" }}
                />
                {searching && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>

              {/* ── Suggestions Dropdown ── */}
              {showDropdown && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 rounded-xl shadow-lg z-60 max-h-80 overflow-y-auto" style={{ backgroundColor: "#1a2d1f", border: "1px solid rgba(16,185,129,0.15)" }}>
                  <div className="sticky top-0 px-4 py-2 flex items-center justify-between" style={{ backgroundColor: "rgba(26,45,31,0.95)", borderBottom: "1px solid rgba(16,185,129,0.08)" }}>
                    <span className="text-xs font-medium" style={{ color: "#6b8f74" }}>
                      {totalHits.toLocaleString()} results found
                    </span>
                    <span className="text-xs" style={{ color: "#4d7a5a" }}>
                      Showing {suggestions.length}
                    </span>
                  </div>
                  {suggestions.map((food, idx) => (
                    <button
                      key={`${food.fdcId}-${idx}`}
                      type="button"
                      onClick={() => selectFood(food)}
                      className={`w-full text-left px-4 py-3 flex items-center justify-between transition-colors cursor-pointer`}
                      style={{
                        backgroundColor: idx === activeIdx ? "rgba(16,185,129,0.12)" : "transparent",
                        borderTop: idx !== 0 ? "1px solid rgba(16,185,129,0.06)" : "none",
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate" style={{ color: "#f0efe9" }}>
                          {food.name}
                        </p>
                        <div className="flex gap-3 mt-0.5 text-xs" style={{ color: "#6b8f74" }}>
                          <span className="flex items-center gap-0.5">
                            <Beef size={10} className="text-blue-400" />{" "}
                            {food.protein}g
                          </span>
                          <span className="flex items-center gap-0.5">
                            <Wheat size={10} className="text-amber-400" />{" "}
                            {food.carbs}g
                          </span>
                          <span className="flex items-center gap-0.5">
                            <Droplets size={10} className="text-red-400" />{" "}
                            {food.fat}g
                          </span>
                          {food.brandOwner && (
                            <span className="truncate max-w-25" style={{ color: "#4d7a5a" }}>
                              {food.brandOwner}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-sm font-bold ml-3 whitespace-nowrap" style={{ color: "#34d399" }}>
                        {food.calories} kcal
                      </span>
                    </button>
                  ))}
                  {suggestions.length < totalHits && (
                    <button
                      type="button"
                      onClick={loadMore}
                      disabled={loadingMore}
                      className="w-full py-3 text-sm font-medium transition-colors cursor-pointer flex items-center justify-center gap-2"
                      style={{ color: "#34d399", borderTop: "1px solid rgba(16,185,129,0.08)" }}
                    >
                      {loadingMore ? (
                        <>
                          <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "rgba(52,211,153,0.3)", borderTopColor: "#34d399" }} />
                          Loading...
                        </>
                      ) : (
                        <>
                          Load More ({totalHits - suggestions.length} remaining)
                        </>
                      )}
                    </button>
                  )}
                  <div className="px-4 py-2 text-xs" style={{ color: "#4d7a5a", borderTop: "1px solid rgba(16,185,129,0.06)" }}>
                    Data from USDA FoodData Central · per 100g
                  </div>
                </div>
              )}
            </div>
            )}

            {/* ── Serving Size with Unit ── */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "#c8d8cb" }}>
                Serving Size
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  placeholder="100"
                  value={servingAmount || ""}
                  onChange={(e) =>
                    handleServingSizeChange(Number(e.target.value))
                  }
                  className="flex-1 px-3 py-2.5 rounded-xl text-sm focus:outline-none transition-all"
                  style={{ border: "1px solid rgba(16,185,129,0.15)", backgroundColor: "#152318", color: "#f0efe9" }}
                />
                <select
                  value={selectedUnit.label}
                  onChange={(e) => handleUnitChange(e.target.value)}
                  className="px-3 py-2.5 rounded-xl text-sm focus:outline-none transition-all cursor-pointer"
                  style={{ border: "1px solid rgba(16,185,129,0.15)", backgroundColor: "#152318", color: "#f0efe9" }}
                >
                  {SERVING_UNITS.map((u) => (
                    <option key={u.label} value={u.label}>
                      {u.label} ({u.name})
                    </option>
                  ))}
                </select>
              </div>
              {basePer100g && (
                <p className="text-xs mt-1" style={{ color: "#4d7a5a" }}>
                  Base: {basePer100g.calories} kcal per 100g
                  {selectedUnit.label !== "g" && (
                    <span>
                      {" "}· {servingAmount} {selectedUnit.label} ≈{" "}
                      {Math.round(servingAmount * selectedUnit.toGrams)}g
                    </span>
                  )}
                </p>
              )}
            </div>

            <Input
              label="Calories (kcal)"
              type="number"
              placeholder="0"
              icon={<Flame size={16} />}
              value={form.calories || ""}
              onChange={(e) =>
                setForm({ ...form, calories: Number(e.target.value) })
              }
            />
            <div className="grid grid-cols-3 gap-3">
              <Input
                label="Protein (g)"
                type="number"
                placeholder="0"
                value={form.protein ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    protein: Number(e.target.value) || undefined,
                  })
                }
              />
              <Input
                label="Carbs (g)"
                type="number"
                placeholder="0"
                value={form.carbs ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    carbs: Number(e.target.value) || undefined,
                  })
                }
              />
              <Input
                label="Fat (g)"
                type="number"
                placeholder="0"
                value={form.fat ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    fat: Number(e.target.value) || undefined,
                  })
                }
              />
            </div>
            <div className="pt-2">
              <Button
                type="submit"
                size="lg"
                isLoading={isLoading}
                className="w-full"
              >
                {initial ? "Update Meal" : "Add Meal"}
              </Button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ════════════════════════════════════════════════════════
// ── Main Meals Page ──
// ════════════════════════════════════════════════════════

export default function MealsPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<MealResponse | null>(null);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"today" | "history">("today");

  // Helper: today's date as YYYY-MM-DD (local timezone)
  const todayStr = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();

  // ── Data Fetching — today's meals ──
  const { data: todayMeals = [], isLoading: loadingToday } = useQuery({
    queryKey: ["meals", "today"],
    queryFn: () => getMealsByDate(todayStr).then((r) => r.data),
  });

  // ── Data Fetching — all meals (only fetch when History tab is active) ──
  const { data: allMeals = [], isLoading: loadingAll } = useQuery({
    queryKey: ["meals", "all"],
    queryFn: () => getMeals().then((r) => r.data),
    enabled: tab === "history",
  });

  // Active meals depends on selected tab
  const meals = tab === "today" ? todayMeals : allMeals;
  const isLoading = tab === "today" ? loadingToday : loadingAll;

  // ── Mutations ──
  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["meals"] });
    queryClient.invalidateQueries({ queryKey: ["analytics"] });
  };

  const createMutation = useMutation({
    mutationFn: createMeal,
    onSuccess: () => {
      invalidateAll();
      setModalOpen(false);
      toast.success("Meal added!");
    },
    onError: () => toast.error("Failed to add meal"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<MealPayload> }) =>
      updateMeal(id, data),
    onSuccess: () => {
      invalidateAll();
      setEditingMeal(null);
      setModalOpen(false);
      toast.success("Meal updated!");
    },
    onError: () => toast.error("Failed to update meal"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMeal,
    onSuccess: () => {
      invalidateAll();
      toast.success("Meal deleted");
    },
    onError: () => toast.error("Failed to delete meal"),
  });

  // ── Filter by search ──
  const filtered = useMemo(() => {
    if (!search.trim()) return meals;
    const q = search.toLowerCase();
    return meals.filter((m) => m.name.toLowerCase().includes(q));
  }, [meals, search]);

  // ── Group by date (for History tab) ──
  const groupedByDate = useMemo(() => {
    if (tab !== "history") return {};
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach((meal) => {
      const dateKey = new Date(meal.created_at).toLocaleDateString("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(meal);
    });
    return groups;
  }, [filtered, tab]);

  // ── Summary (always based on today's meals) ──
  const totals = todayMeals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + (m.protein || 0),
      carbs: acc.carbs + (m.carbs || 0),
      fat: acc.fat + (m.fat || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return (
    <div className="max-w-4xl mx-auto px-5 lg:px-8 py-8 space-y-6">
      {/* ── Header with decorative accent ── */}
      <div className="relative overflow-hidden rounded-2xl px-6 py-6"
        style={{
          background: "linear-gradient(135deg, #059669 0%, #047857 55%, #065f46 100%)",
          border: "1px solid rgba(16,185,129,0.25)",
        }}
      >
        <div className="absolute inset-0 bg-dots opacity-30 pointer-events-none" />
        <div
          className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)" }}
        />
        <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-[1.85rem] leading-tight text-white">My Meals</h1>
            <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.6)" }}>
              {tab === "today"
                ? `${todayMeals.length} meal${todayMeals.length !== 1 ? "s" : ""} logged today`
                : `${allMeals.length} total meal${allMeals.length !== 1 ? "s" : ""}`}
            </p>
          </div>
          <Button
            icon={<Plus size={15} />}
            onClick={() => {
              setEditingMeal(null);
              setModalOpen(true);
            }}
          >
            Add Meal
          </Button>
        </div>
      </div>

      {/* ── Today / History Tabs ── */}
      <div
        className="flex gap-1 rounded-xl p-1 w-fit"
        style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
      >
        {(["today", "history"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer"
            style={tab === t
              ? { backgroundColor: "#1a2d1f", color: "#f0efe9", boxShadow: "0 1px 3px rgba(0,0,0,0.3)" }
              : { color: "rgba(255,255,255,0.5)" }
            }
          >
            {t === "today" ? "Today" : "History"}
          </button>
        ))}
      </div>

      {/* ── Quick Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Calories", value: totals.calories, unit: "kcal", dot: "#10b981", bg: "#1f3827", glow: "card-glow-emerald" },
          { label: "Protein", value: totals.protein, unit: "g", dot: "#3b82f6", bg: "#1a233a", glow: "card-glow-blue" },
          { label: "Carbs", value: totals.carbs, unit: "g", dot: "#f59e0b", bg: "#2a2010", glow: "card-glow-amber" },
          { label: "Fat", value: totals.fat, unit: "g", dot: "#f97316", bg: "#2a1a10", glow: "card-glow-amber" },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl p-4 ${stat.glow}`}
            style={{ backgroundColor: "#1a2d1f" }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: stat.dot }} />
              <p className="text-[0.7rem] font-bold uppercase tracking-wider" style={{ color: "#6b8f74" }}>{stat.label}</p>
            </div>
            <p className="text-xl font-black" style={{ color: "#f0efe9" }}>
              {Math.round(stat.value)}
              <span className="text-xs font-normal ml-1" style={{ color: "#a8a29e" }}>
                {stat.unit}
              </span>
            </p>
          </div>
        ))}
      </div>

      {/* Shimmer divider */}
      <div className="shimmer-divider" />

      {/* ── Search ── */}
      <div className="relative">
        <Search
          size={15}
          className="absolute left-3.5 top-1/2 -translate-y-1/2"
          style={{color: "#6b8f74"}}
        />
        <input
          type="text"
          placeholder="Search meals..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all"
          style={{
            backgroundColor: "#1a2d1f",
            border: "1px solid rgba(16,185,129,0.1)",
            color: "#f0efe9",
          }}
        />
      </div>

      {/* ── Meal List ── */}
      {isLoading ? (
        <div className="text-center py-16" style={{ color: "#6b8f74" }}>
          <div className="animate-spin inline-block w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full mb-3" />
          <p className="text-sm">Loading meals...</p>
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16 rounded-2xl"
          style={{ border: "1.5px dashed #2d4a35", backgroundColor: "rgba(26,45,31,0.5)" }}
        >
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
            style={{ backgroundColor: "#1f3827" }}
          >
            <Utensils size={20} style={{ color: "#6b8f74" }} />
          </div>
          <p className="text-sm font-medium" style={{ color: "#a0c4a8" }}>
            {search
              ? "No meals match your search"
              : tab === "today"
              ? "No meals logged today"
              : "No meals logged yet"}
          </p>
          <p className="text-xs mt-1" style={{ color: "#6b8f74" }}>
            {search
              ? "Try a different search term"
              : 'Tap "Add Meal" to start tracking'}
          </p>
        </motion.div>
      ) : tab === "history" ? (
        /* ── History: grouped by date ── */
        <div className="space-y-6">
          {Object.entries(groupedByDate).map(([dateLabel, dateMeals]) => {
            const dayTotal = dateMeals.reduce((s, m) => s + m.calories, 0);
            return (
              <div key={dateLabel}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#a8a29e" }}>{dateLabel}</h3>
                  <span className="text-xs font-medium" style={{ color: "#a8a29e" }}>
                    {Math.round(dayTotal)} kcal
                  </span>
                </div>
                <div className="space-y-2">
                  <AnimatePresence>
                    {dateMeals.map((meal) => (
                      <MealCard
                        key={meal.id}
                        meal={meal}
                        onEdit={() => {
                          setEditingMeal(meal);
                          setModalOpen(true);
                        }}
                        onDelete={() => {
                          if (confirm("Delete this meal?"))
                            deleteMutation.mutate(meal.id);
                        }}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ── Today: flat list ── */
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                onEdit={() => {
                  setEditingMeal(meal);
                  setModalOpen(true);
                }}
                onDelete={() => {
                  if (confirm("Delete this meal?"))
                    deleteMutation.mutate(meal.id);
                }}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* ── Meal Modal ── */}
      <MealModal
        key={editingMeal?.id ?? "new"}
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingMeal(null);
        }}
        initial={editingMeal}
        isLoading={createMutation.isPending || updateMutation.isPending}
        onSubmit={(data) => {
          if (editingMeal) {
            updateMutation.mutate({ id: editingMeal.id, data });
          } else {
            createMutation.mutate(data);
          }
        }}
      />
    </div>
  );
}
