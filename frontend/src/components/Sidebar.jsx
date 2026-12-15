import React from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  MessageSquare,
  Building2,
  HeartPulse,
  Monitor,
  FileText,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  EyeOff,
  PhoneCall,
  Lock,
  X,
} from "lucide-react";

export const NAV_ITEMS = [
  { id: "home", label: "Home / Sanctuary", icon: Sparkles },
  { id: "conversations", label: "Conversations", icon: MessageSquare },
  { id: "care", label: "Care & Booking", icon: Building2 },
  { id: "safebridge", label: "SafeBridge", icon: HeartPulse },
  { id: "desktop", label: "Desktop Companion", icon: Monitor },
  { id: "handoff", label: "Clinical Handoff", icon: FileText },
  { id: "settings", label: "Settings & Privacy", icon: Settings },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onlineCount,
  sessionId,
  onQuickCloak,
  onOpenEscalation,
}) {
  const navContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between p-3">
      <div>
        {/* Brand + Collapse Toggle */}
        <div className="flex items-center justify-between gap-2 px-1.5 py-2">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 text-slate-950 shadow-md shadow-teal-500/20">
              <Sparkles className="h-4 w-4" />
            </div>
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <div className="text-sm font-semibold tracking-tight text-white">AURA 2.0</div>
                <div className="truncate text-[10px] text-teal-200/75">3D Companion</div>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden lg:inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-800/80 hover:text-teal-200"
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* Private Session Status Pill */}
        {(!collapsed || isMobile) && (
          <div className="mt-2 rounded-xl border border-teal-500/20 bg-slate-900/60 px-3 py-2 text-[11px]">
            <div className="flex items-center justify-between text-teal-200">
              <span className="inline-flex items-center gap-1 font-medium">
                <Lock className="h-3 w-3" /> Private Local
              </span>
              <span className="text-[10px] text-slate-400">{onlineCount}/3 active</span>
            </div>
            <div className="mt-0.5 truncate font-mono text-[10px] text-slate-400">{sessionId}</div>
          </div>
        )}

        {/* Primary 7 Navigation Destinations */}
        <nav className="mt-4 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  if (isMobile) onCloseMobile();
                }}
                title={collapsed && !isMobile ? item.label : undefined}
                className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
                  active
                    ? "bg-teal-500/20 text-teal-100 border border-teal-400/40 shadow-sm"
                    : "border border-transparent text-slate-300 hover:bg-slate-800/65 hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-teal-300" : "text-slate-400"}`} />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Safety & Cloak Access */}
      <div className="space-y-2 border-t border-slate-800/80 pt-3">
        <button
          type="button"
          onClick={onQuickCloak}
          title="Quick-Cloak to Study Planner (Ctrl+Shift+H)"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-200 hover:border-teal-400/40"
        >
          <EyeOff className="h-3.5 w-3.5 shrink-0 text-teal-300" />
          {(!collapsed || isMobile) && <span>Quick Cloak</span>}
        </button>

        <button
          type="button"
          onClick={() =>
            onOpenEscalation([], "24/7 confidential human support is always available.")
          }
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-100 hover:bg-rose-500/25"
        >
          <PhoneCall className="h-3.5 w-3.5 shrink-0" />
          {(!collapsed || isMobile) && <span>14416 / 112</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Animated Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 248 }}
        transition={{ duration: 0.22, ease: "easeInOut" }}
        className="hidden lg:block shrink-0 border-r border-teal-500/15 bg-[#081222]/90 backdrop-blur-xl"
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </motion.aside>

      {/* Responsive Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 h-full w-64 border-r border-teal-500/20 bg-[#081222]"
          >
            {navContent(true)}
          </motion.aside>
        </div>
      ) : null}
    </>
  );
}
