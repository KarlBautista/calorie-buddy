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
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
      {/* Floating background shapes */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-100 rounded-full opacity-40 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-teal-100 rounded-full opacity-30 blur-3xl" />
        <div className="absolute top-1/3 left-1/4 w-48 h-48 bg-green-100 rounded-full opacity-20 blur-2xl" />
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
          <div className="p-2.5 bg-emerald-500 rounded-xl shadow-lg shadow-emerald-200">
            <Salad className="text-white" size={24} />
          </div>
          <span className="text-2xl font-bold text-slate-800 tracking-tight">
            CalorieBuddy
          </span>
        </motion.div>

        {/* Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
            <p className="text-slate-500 text-sm mt-1">{subtitle}</p>
          </div>

          {children}

          <p className="text-center text-sm text-slate-500 mt-6">
            {footerText}{" "}
            <Link
              to={footerLink}
              className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors"
            >
              {footerLinkText}
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          Track your nutrition, reach your goals
        </p>
      </motion.div>
    </div>
  );
}
