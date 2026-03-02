import { NavLink, useNavigate } from "react-router-dom";
import {
  Salad,
  LayoutDashboard,
  Utensils,
  BarChart3,
  LogOut,
  UserCircle,
} from "lucide-react";
import type { ReactNode } from "react";
import { useAuthStore } from "../../stores/authStore";
import toast from "react-hot-toast";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/meals", label: "Meals", icon: Utensils },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/profile", label: "Profile", icon: UserCircle },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate("/login");
    toast.success("Logged out");
  };

  const firstName = (user?.full_name || user?.email || "there").split(" ")[0];

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: "#0f1f14" }}>
      {/* Decorative ambient blobs */}
      <div
        className="fixed top-0 right-0 w-150 h-150 pointer-events-none"
        style={{
          background: "radial-gradient(circle at 70% 20%, rgba(16,185,129,0.12) 0%, transparent 60%)",
          zIndex: 0,
        }}
      />
      <div
        className="fixed bottom-0 left-0 w-125 h-125 pointer-events-none"
        style={{
          background: "radial-gradient(circle at 30% 80%, rgba(5,150,105,0.08) 0%, transparent 60%)",
          zIndex: 0,
        }}
      />
      {/* ── Top Navbar ── */}
      <nav
        className="sticky top-0 z-40"
        style={{
          backgroundColor: "rgba(13,26,18,0.92)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderBottom: "1px solid rgba(16,185,129,0.12)",
        }}
      >
        <div className="max-w-6xl mx-auto px-5 h-15 flex items-center justify-between">
          {/* Left: Logo + Nav Links */}
          <div className="flex items-center gap-10">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 flex items-center justify-center rounded-xl"
                style={{ background: "linear-gradient(135deg, #059669 0%, #047857 100%)" }}
              >
                <Salad className="text-white" size={16} />
              </div>
              <span
                className="font-display text-[1.15rem] leading-none"
                style={{ color: "#f0efe9", letterSpacing: "-0.02em" }}
              >
                CalorieBuddy
              </span>
            </div>

            {/* Desktop nav */}
            <div className="hidden sm:flex items-center gap-0.5">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-[0.8125rem] font-medium transition-all duration-150 ${
                      isActive
                        ? "text-emerald-400"
                        : "text-stone-400 hover:text-stone-200"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          className="absolute inset-0 rounded-lg"
                          style={{ backgroundColor: "rgba(16,185,129,0.15)" }}
                        />
                      )}
                      <Icon size={14} className="relative z-10" />
                      <span className="relative z-10">{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>

          {/* Right: Greeting + Avatar + Logout */}
          <div className="flex items-center gap-3">
            <span
              className="text-sm hidden sm:block"
              style={{ color: "#6b8f74" }}
            >
              Hey, <span className="font-semibold" style={{ color: "#f0efe9" }}>{firstName}</span>
            </span>

            {/* Avatar circle */}
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
              style={{
                background: "linear-gradient(135deg, #6ee7b7 0%, #059669 100%)",
                color: "#fff",
              }}
            >
              {(user?.full_name || user?.email || "U")[0].toUpperCase()}
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg transition-colors cursor-pointer"
              style={{ color: "#4d7a5a" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(16,185,129,0.12)";
                (e.currentTarget as HTMLButtonElement).style.color = "#34d399";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
                (e.currentTarget as HTMLButtonElement).style.color = "#4d7a5a";
              }}
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {/* Mobile bottom nav */}
        <div
          className="sm:hidden flex px-4 pb-2 pt-1 gap-1"
          style={{ borderTop: "1px solid rgba(16,185,129,0.1)" }}
        >
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center gap-1 py-1.5 rounded-xl text-[0.65rem] font-medium transition-all ${
                  isActive
                    ? "text-emerald-400"
                    : "text-stone-500 hover:text-stone-300"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className="w-8 h-7 flex items-center justify-center rounded-lg transition-all"
                    style={isActive ? { backgroundColor: "rgba(16,185,129,0.15)" } : {}}
                  >
                    <Icon size={14} />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* ── Main Content ── */}
      <main className="relative" style={{ zIndex: 1 }}>{children}</main>
    </div>
  );
}
