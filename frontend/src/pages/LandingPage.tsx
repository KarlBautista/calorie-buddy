import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Flame,
  TrendingUp,
  Utensils,
  BarChart3,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Leaf,
  Target,
  Apple,
  Salad,
} from "lucide-react";

// ─── Floating decoration blobs ───────────────────────────────────────────
function Blob({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`absolute rounded-full pointer-events-none select-none ${className}`}
      style={style}
    />
  );
}

// ─── Feature card ────────────────────────────────────────────────────────
function FeatureCard({
  icon: Icon,
  title,
  desc,
  color,
  delay,
}: {
  icon: React.ElementType;
  title: string;
  desc: string;
  color: "emerald" | "blue" | "amber" | "violet";
  delay: number;
}) {
  const bgMap = {
    emerald: "#1f3827",
    blue: "#1a233a",
    amber: "#2a2010",
    violet: "#1e1a35",
  };
  const colorMap = {
    emerald: "#059669",
    blue: "#3b82f6",
    amber: "#d97706",
    violet: "#7c3aed",
  };
  const glowMap = {
    emerald: "card-glow-emerald",
    blue: "card-glow-blue",
    amber: "card-glow-amber",
    violet: "card-glow-violet",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className={`rounded-2xl p-6 ${glowMap[color]} hover:scale-[1.02] transition-transform duration-200`}
      style={{ backgroundColor: "#0f1a14", border: "1px solid rgba(16,185,129,0.1)" }}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
        style={{ backgroundColor: bgMap[color] }}
      >
        <Icon size={20} style={{ color: colorMap[color] }} />
      </div>
      <h3 className="font-bold text-base mb-1.5" style={{ color: "#f0efe9" }}>
        {title}
      </h3>
      <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>
        {desc}
      </p>
    </motion.div>
  );
}

// ─── Step badge ──────────────────────────────────────────────────────────
function Step({
  num,
  title,
  desc,
  delay,
}: {
  num: string;
  title: string;
  desc: string;
  delay: number;
}) {
  return (
    <motion.div
      className="flex gap-5 items-start"
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-black text-sm"
        style={{
          background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
          color: "#fff",
          boxShadow: "0 4px 12px rgba(5,150,105,0.35)",
        }}
      >
        {num}
      </div>
      <div>
        <p className="font-bold text-sm mb-0.5" style={{ color: "#f0efe9" }}>
          {title}
        </p>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          {desc}
        </p>
      </div>
    </motion.div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ── Main Landing Page ────────────────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════════
export default function LandingPage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 400], [0, 80]);
  const heroBlobY = useTransform(scrollY, [0, 400], [0, -40]);

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{ backgroundColor: "#0f1f14", fontFamily: "'Nunito', sans-serif" }}
    >
      {/* ── NAVBAR ── */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-6 lg:px-12 h-16"
        style={{
          backgroundColor: "rgba(10,24,15,0.92)",
          backdropFilter: "blur(14px)",
          borderBottom: "1px solid rgba(16,185,129,0.1)",
        }}
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #059669 0%, #047857 100%)" }}
          >
            <Salad size={16} color="#fff" />
          </div>
          <span className="font-display text-lg" style={{ color: "#f0efe9" }}>
            CalorieBuddy
          </span>
        </div>

        {/* Nav links (desktop) */}
        <nav className="hidden md:flex items-center gap-7">
          {["Features", "How it works", "Pricing"].map((l) => (
            <a
              key={l}
              href={`#${l.toLowerCase().replace(/ /g, "-")}`}
              className="text-sm font-semibold transition-colors"
              style={{ color: "rgba(255,255,255,0.5)" }}
              onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#059669")}
              onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "rgba(255,255,255,0.5)")}
            >
              {l}
            </a>
          ))}
        </nav>

        {/* CTA buttons */}
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="hidden sm:block text-sm font-bold px-4 py-2 rounded-xl transition-colors"
            style={{ color: "#059669" }}
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="text-sm font-bold px-5 py-2 rounded-xl text-white transition-all hover:scale-[1.03]"
            style={{
              background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
              boxShadow: "0 4px 14px rgba(5,150,105,0.28)",
            }}
          >
            Get started
          </Link>
        </div>
      </header>

      {/* ── HERO ── */}
      <section
        ref={heroRef}
        className="relative overflow-hidden flex flex-col items-center text-center pt-24 pb-28 px-6"
      >
        {/* Blobs */}
        <motion.div style={{ y: heroBlobY }} className="absolute inset-0 pointer-events-none">
          <Blob
            style={{
              width: 520,
              height: 520,
              top: -120,
              right: -120,
              background: "radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)",
            }}
          />
          <Blob
            style={{
              width: 400,
              height: 400,
              bottom: -80,
              left: -100,
              background: "radial-gradient(circle, rgba(124,58,237,0.09) 0%, transparent 70%)",
            }}
          />
        </motion.div>

        {/* Dot pattern */}
        <div className="absolute inset-0 bg-dots opacity-40 pointer-events-none" />

        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative flex items-center gap-2 px-4 py-2 rounded-full mb-7"
          style={{
            background: "rgba(16,185,129,0.1)",
            border: "1px solid rgba(16,185,129,0.2)",
          }}
        >
          <Sparkles size={13} style={{ color: "#059669" }} />
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "#059669" }}>
            Track smarter, live better
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          style={{ y: heroY }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="relative font-display text-[2.8rem] sm:text-[3.6rem] lg:text-[4.2rem] leading-[1.08] max-w-3xl mb-6"
        >
          <span className="text-gradient-emerald">Calories tracked,</span>
          <br />
          <span style={{ color: "#f0efe9" }}>goals reached.</span>
        </motion.h1>

        {/* Sub */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="relative text-base sm:text-lg max-w-xl mb-10 leading-relaxed"
          style={{ color: "rgba(255,255,255,0.5)" }}
        >
          CalorieBuddy makes it effortless to log meals, track macros, and stay on top
          of your daily nutrition — no complexity, just clarity.
        </motion.p>

        {/* CTA row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.38 }}
          className="relative flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            to="/register"
            className="flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white font-bold text-sm transition-all hover:scale-[1.03]"
            style={{
              background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
              boxShadow: "0 6px 20px rgba(5,150,105,0.32)",
            }}
          >
            Start for free
            <ChevronRight size={16} />
          </Link>
          <Link
            to="/login"
            className="flex items-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-sm transition-all hover:scale-[1.01]"
            style={{
              backgroundColor: "rgba(26,45,31,0.7)",
              border: "1px solid rgba(16,185,129,0.15)",
              color: "#f0efe9",
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            }}
          >
            I already have an account
          </Link>
        </motion.div>

        {/* Trust line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="relative mt-10 flex items-center gap-2"
        >
          <CheckCircle2 size={14} style={{ color: "#10b981" }} />
          <span className="text-xs font-semibold" style={{ color: "#a8a29e" }}>
            Free forever · No credit card required
          </span>
        </motion.div>

        {/* Hero mock card */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="relative mt-16 w-full max-w-lg"
        >
          <div
            className="rounded-3xl p-6 card-glow-emerald"
            style={{
              backgroundColor: "rgba(26,45,31,0.9)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(16,185,129,0.15)",
            }}
          >
            {/* Mock top bar */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#a8a29e" }}>
                  Today
                </p>
                <p className="font-black text-2xl text-gradient-emerald">1,840 kcal</p>
              </div>
              <div
                className="w-14 h-14 rounded-2xl flex flex-col items-center justify-center"
                style={{ background: "rgba(16,185,129,0.15)", borderRadius: "12px", padding: "0.5rem" }}
              >
                <Flame size={22} style={{ color: "#059669" }} />
                <span className="text-[0.55rem] font-black uppercase tracking-wide mt-0.5" style={{ color: "#059669" }}>
                  on track
                </span>
              </div>
            </div>
            {/* Macro bar */}
            <div className="space-y-2 mb-5">
              {[
                { label: "Protein", pct: 72, color: "#3b82f6" },
                { label: "Carbs", pct: 58, color: "#f59e0b" },
                { label: "Fat", pct: 45, color: "#ef4444" },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold" style={{ color: "#f0efe9" }}>{m.label}</span>
                    <span style={{ color: "#a8a29e" }}>{m.pct}%</span>
                  </div>
                    <div className="h-1.5 rounded-full" style={{ backgroundColor: "#1f3827" }}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${m.pct}%`, backgroundColor: m.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
            {/* Mock meals */}
            <div className="space-y-2">
              {[
                { name: "Greek yogurt bowl", kcal: 320, tag: "Breakfast" },
                { name: "Grilled chicken salad", kcal: 490, tag: "Lunch" },
                { name: "Banana & almond butter", kcal: 210, tag: "Snack" },
              ].map((m) => (
                <div
                  key={m.name}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5"
                  style={{
                    backgroundColor: "#152318",
                    borderLeft: "3px solid #10b981",
                  }}
                >
                  <div>
                    <p className="text-xs font-bold" style={{ color: "#f0efe9" }}>{m.name}</p>
                    <p className="text-[0.65rem]" style={{ color: "#a8a29e" }}>{m.tag}</p>
                  </div>
                  <span className="text-xs font-black" style={{ color: "#059669" }}>
                    {m.kcal}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── FEATURES ── */}
      <section
        id="features"
        className="relative py-24 px-6 lg:px-12"
      >
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#10b981" }}>
              Everything you need
            </p>
            <h2 className="font-display text-3xl sm:text-4xl" style={{ color: "#f0efe9" }}>
              Built for real people,{" "}
              <span className="text-gradient-emerald">real goals</span>
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <FeatureCard
              icon={Utensils}
              title="Easy meal logging"
              desc="Add meals in seconds. Search by name or create your own custom entries."
              color="emerald"
              delay={0}
            />
            <FeatureCard
              icon={BarChart3}
              title="Macro tracking"
              desc="Protein, carbs, and fat all broken down so you always know what you're eating."
              color="blue"
              delay={0.1}
            />
            <FeatureCard
              icon={TrendingUp}
              title="Weekly analytics"
              desc="See 7-day calorie trends, top meals, and macro distribution at a glance."
              color="amber"
              delay={0.2}
            />
            <FeatureCard
              icon={Target}
              title="Personal goals"
              desc="Set your daily calorie target and track how close you are every single day."
              color="violet"
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section
        id="how-it-works"
        className="relative py-24 px-6 lg:px-12"
        style={{ backgroundColor: "rgba(16,185,129,0.04)" }}
      >
        <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-16 items-center">
          {/* Left text */}
          <div className="flex-1 max-w-lg">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#10b981" }}>
                Simple as 1-2-3
              </p>
              <h2 className="font-display text-3xl sm:text-4xl mb-4" style={{ color: "#f0efe9" }}>
                Get started in{" "}
                <span className="text-gradient-emerald">minutes</span>
              </h2>
              <p className="text-sm leading-relaxed mb-10" style={{ color: "rgba(255,255,255,0.5)" }}>
                No complicated setup. Just sign up, tell us a little about yourself,
                and start tracking.
              </p>
            </motion.div>

            <div className="space-y-6">
              <Step
                num="1"
                title="Create your free account"
                desc="Sign up with email — no credit card, no commitment."
                delay={0}
              />
              <Step
                num="2"
                title="Set your daily calorie goal"
                desc="Tell us your age, weight, height and activity level. We'll help you find the right number."
                delay={0.1}
              />
              <Step
                num="3"
                title="Log meals & watch your progress"
                desc="Add what you eat and check your analytics every day."
                delay={0.2}
              />
            </div>
          </div>

          {/* Right visual */}
          <motion.div
            className="flex-1 w-full max-w-sm"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div
              className="rounded-3xl p-6 card-glow-emerald"
              style={{ backgroundColor: "rgba(26,45,31,0.9)", border: "1px solid rgba(16,185,129,0.12)" }}
            >
              <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#a8a29e" }}>
                Daily summary
              </p>
              {/* Circular ring mock */}
              <div className="flex justify-center mb-6">
                <div className="relative w-32 h-32">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#1f3827" strokeWidth="8" />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="url(#ring-grad)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 40 * 0.74} ${2 * Math.PI * 40 * 0.26}`}
                    />
                    <defs>
                      <linearGradient id="ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#059669" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-black text-xl text-gradient-emerald">74%</span>
                    <span className="text-[0.6rem] font-bold" style={{ color: "#a8a29e" }}>of goal</span>
                  </div>
                </div>
              </div>
              {/* Stat row */}
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { label: "Eaten", val: "1,480", color: "#059669" },
                  { label: "Burned", val: "360", color: "#3b82f6" },
                  { label: "Left", val: "520", color: "#f59e0b" },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl p-2.5" style={{ backgroundColor: "#152318" }}>
                    <p className="font-black text-sm" style={{ color: s.color }}>{s.val}</p>
                    <p className="text-[0.6rem] font-bold uppercase tracking-wide" style={{ color: "#a8a29e" }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="py-24 px-6 lg:px-12">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#10b981" }}>
              Pricing
            </p>
            <h2 className="font-display text-3xl sm:text-4xl mb-3" style={{ color: "#f0efe9" }}>
              Always{" "}
              <span className="text-gradient-emerald">completely free</span>
            </h2>
            <p className="text-sm mb-10" style={{ color: "rgba(255,255,255,0.5)" }}>
              No subscriptions, no hidden fees. CalorieBuddy is 100% free to use.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl p-8 card-glow-emerald relative overflow-hidden"
            style={{ backgroundColor: "rgba(26,45,31,0.9)", border: "1px solid rgba(16,185,129,0.15)" }}
          >
            <div className="absolute inset-0 bg-dots opacity-20 pointer-events-none" />
            <div
              className="absolute -right-8 -top-8 w-40 h-40 rounded-full pointer-events-none"
              style={{ background: "radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)" }}
            />
            <div className="relative">
              <div
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6"
                style={{ background: "rgba(16,185,129,0.1)", color: "#059669", border: "1px solid rgba(16,185,129,0.2)" }}
              >
                <Leaf size={12} />
                Free forever
              </div>
              <p className="font-black text-5xl mb-1" style={{ color: "#f0efe9" }}>
                $0 <span className="text-base font-normal" style={{ color: "rgba(255,255,255,0.4)" }}>/month</span>
              </p>
              <p className="text-sm mb-8" style={{ color: "rgba(255,255,255,0.5)" }}>Everything included, for everyone.</p>
              <div className="grid sm:grid-cols-2 gap-3 text-left mb-8">
                {[
                  "Unlimited meal logging",
                  "Macro tracking (P/C/F)",
                  "7-day analytics & charts",
                  "Calorie goal setting",
                  "Weekly summary",
                  "BMI & body stats",
                ].map((f) => (
                  <div key={f} className="flex items-center gap-2.5">
                    <CheckCircle2 size={15} style={{ color: "#10b981" }} className="shrink-0" />
                    <span className="text-sm font-semibold" style={{ color: "#f0efe9" }}>{f}</span>
                  </div>
                ))}
              </div>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl text-white font-bold text-sm transition-all hover:scale-[1.02]"
                style={{
                  background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                  boxShadow: "0 6px 20px rgba(5,150,105,0.3)",
                }}
              >
                Get started for free
                <ChevronRight size={16} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-24 px-6 lg:px-12">
        <motion.div
          className="relative max-w-3xl mx-auto rounded-3xl overflow-hidden px-8 py-14 text-center"
          style={{
            background: "linear-gradient(135deg, #059669 0%, #047857 60%, #065f46 100%)",
            boxShadow: "0 20px 60px rgba(5,150,105,0.4)",
          }}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="absolute inset-0 bg-dots opacity-10 pointer-events-none" />
          <Blob
            style={{
              width: 320,
              height: 320,
              top: -80,
              right: -80,
              background: "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)",
            }}
          />
          <div className="relative">
            <Apple size={36} className="mx-auto mb-4" color="rgba(255,255,255,0.8)" />
            <h2 className="font-display text-3xl sm:text-4xl text-white mb-3">
              Your best you starts today
            </h2>
            <p className="text-sm text-white/70 mb-8 max-w-md mx-auto">
              Join CalorieBuddy and start understanding your nutrition in minutes.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl font-bold text-sm transition-all hover:scale-[1.03]"
              style={{
                backgroundColor: "#fff",
                color: "#059669",
                boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
              }}
            >
              Create my free account
              <ChevronRight size={16} />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <footer
        className="py-8 px-6 lg:px-12 text-center"
        style={{ borderTop: "1px solid rgba(16,185,129,0.1)" }}
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #059669 0%, #047857 100%)" }}
          >
            <Salad size={12} color="#fff" />
          </div>
          <span className="font-display text-sm" style={{ color: "#f0efe9" }}>
            CalorieBuddy
          </span>
        </div>
        <p className="text-xs" style={{ color: "#a8a29e" }}>
          © {new Date().getFullYear()} CalorieBuddy. Made with care.
        </p>
      </footer>
    </div>
  );
}
