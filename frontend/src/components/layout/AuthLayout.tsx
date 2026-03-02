import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Salad } from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  footerText: string;
  footerLink: string;
  footerLinkText: string;
}

export default function AuthLayout({
  children,
  title,
  subtitle,
  footerText,
  footerLink,
  footerLinkText,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: "#0f1f14" }}>
      {/* Floating background shapes */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full blur-3xl" style={{ backgroundColor: "rgba(16,185,129,0.12)" }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full blur-3xl" style={{ backgroundColor: "rgba(5,150,105,0.08)" }} />
        <div className="absolute top-1/3 left-1/4 w-48 h-48 rounded-full blur-2xl" style={{ backgroundColor: "rgba(16,185,129,0.06)" }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative w-full max-w-md"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
          className="flex items-center justify-center gap-2 mb-8"
        >
          <div className="p-2.5 rounded-xl" style={{ background: "linear-gradient(135deg, #059669 0%, #047857 100%)", boxShadow: "0 4px 12px rgba(5,150,105,0.4)" }}>
            <Salad className="text-white" size={24} />
          </div>
          <span className="text-2xl font-bold tracking-tight" style={{ color: "#f0efe9" }}>
            CalorieBuddy
          </span>
        </motion.div>

        {/* Card */}
        <div className="backdrop-blur-sm rounded-2xl p-8" style={{ backgroundColor: "rgba(26,45,31,0.85)", border: "1px solid rgba(16,185,129,0.12)", boxShadow: "0 8px 40px rgba(0,0,0,0.4)" }}>
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold" style={{ color: "#f0efe9" }}>{title}</h1>
            <p className="text-sm mt-1" style={{ color: "#6b8f74" }}>{subtitle}</p>
          </div>

          {children}

          <p className="text-center text-sm mt-6" style={{ color: "#6b8f74" }}>
            {footerText}{" "}
            <Link
              to={footerLink}
              className="font-semibold transition-colors"
              style={{ color: "#34d399" }}
            >
              {footerLinkText}
            </Link>
          </p>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: "#4d7a5a" }}>
          Track your nutrition, reach your goals
        </p>
      </motion.div>
    </div>
  );
}
