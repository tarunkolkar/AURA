import React, { useState } from "react";
import {
  RefreshCw,
  Trash2,
  ShieldCheck,
  Server,
  Sparkles,
  Gauge,
  Mic,
} from "lucide-react";
import { loadEndpointsConfig, saveEndpointsConfig } from "../config/apiConfig";
import { GRAPHICS_QUALITY_PRESETS } from "../styles/tokens";

export default function SettingsPrivacyPanel({
  services,
  prefs,
  micMuted,
  onToggleMicMute,
  onUpdatePref,
  onConfigSaved,
  onRefreshServices,
  onWipeAllData,
}) {
  const [form, setForm] = useState(loadEndpointsConfig);
  const [wipedNotice, setWipedNotice] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    const saved = saveEndpointsConfig(form);
    onConfigSaved(saved);
  };

  const rows = [
    {
      label: "Unified Core (8000)",
      available: services?.unified?.available,
      detail: services?.unified?.available ? "Unified Online" : "Offline",
    },
    {
      label: "Desktop Agent (8001 / 8000)",
      available: services?.desktop?.available,
      detail: services?.desktop?.mode || "offline",
    },
    {
      label: "AI Engine (8002 / 8000)",
      available: services?.ai?.available,
      detail: services?.ai?.available
        ? `${services.ai.mode} • ${services.ai.geminiConfigured ? "Gemini Active" : "Offline Fallback Mode"}`
        : "offline",
    },
    {
      label: "Healthcare & SafeBridge (8003 / 8000)",
      available: services?.healthcare?.available,
      detail: services?.healthcare?.mode || "offline",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Live Service Connections */}
      <div className="aura-glass rounded-3xl border border-teal-500/20 p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-teal-200">
            <Server className="h-4 w-4" /> Live Service Health
          </span>
          <button
            type="button"
            onClick={() => onRefreshServices()}
            className="inline-flex items-center gap-1 text-teal-300 hover:underline"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Re-probe
          </button>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {rows.map((r) => (
            <div
              key={r.label}
              className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs"
            >
              <span className="font-medium text-slate-200">{r.label}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  r.available
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {r.available ? `Online (${r.detail})` : "Offline"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Avatar, Graphics Quality, Motion & Mic Controls */}
      <div className="aura-glass rounded-3xl border border-slate-800 p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-teal-200">
          <Gauge className="h-4 w-4" /> Companion Display, Performance &amp; Accessibility
        </div>

        <div className="grid gap-3 sm:grid-cols-2 text-xs">
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div>
              <div className="font-semibold text-white inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-teal-300" /> Interactive Avatar
              </div>
              <div className="text-[11px] text-slate-400">
                Toggle visual companion on Sanctuary stage
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdatePref?.({ avatarEnabled: !prefs?.avatarEnabled })}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                prefs?.avatarEnabled !== false
                  ? "bg-teal-500 text-slate-950"
                  : "border border-slate-700 bg-slate-800 text-slate-300"
              }`}
            >
              {prefs?.avatarEnabled !== false ? "Enabled" : "Hidden"}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div>
              <div className="font-semibold text-white">Reduced Motion</div>
              <div className="text-[11px] text-slate-400">
                Minimizes parallax &amp; kinetic transitions
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdatePref?.({ reducedMotion: !prefs?.reducedMotion })}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                prefs?.reducedMotion
                  ? "bg-teal-500 text-slate-950"
                  : "border border-slate-700 bg-slate-800 text-slate-300"
              }`}
            >
              {prefs?.reducedMotion ? "Reduced" : "Standard"}
            </button>
          </div>

          <div>
            <label className="text-slate-400">Graphics Quality / 2D Mode</label>
            <select
              aria-label="Graphics Quality"
              value={prefs?.graphicsQuality || "auto"}
              onChange={(e) => onUpdatePref?.({ graphicsQuality: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-white"
            >
              {Object.values(GRAPHICS_QUALITY_PRESETS).map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div>
              <div className="font-semibold text-white inline-flex items-center gap-1.5">
                <Mic className="h-3.5 w-3.5 text-teal-300" /> Microphone State
              </div>
              <div className="text-[11px] text-slate-400">
                Browser mic activates only when clicked
              </div>
            </div>
            {onToggleMicMute ? (
              <button
                type="button"
                onClick={onToggleMicMute}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 font-medium text-slate-200 hover:border-teal-400/40"
              >
                {micMuted ? "Unmute" : "Mute Mic"}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Configurable Endpoint URLs */}
      <form onSubmit={handleSave} className="aura-glass space-y-3 rounded-3xl border border-slate-800 p-5 text-xs">
        <div className="font-semibold text-teal-200">Configurable API Base URLs</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-slate-400">Routing Mode</label>
            <select
              value={form.routingMode}
              onChange={(e) => setForm({ ...form, routingMode: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            >
              <option value="auto">Auto-Detect (Recommended)</option>
              <option value="unified">Unified Server (8000)</option>
              <option value="standalone">Standalone Services (8001–8003)</option>
            </select>
          </div>
          <div>
            <label className="text-slate-400">Unified Server URL</label>
            <input
              type="text"
              value={form.unifiedUrl}
              onChange={(e) => setForm({ ...form, unifiedUrl: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            />
          </div>
          <div>
            <label className="text-slate-400">Desktop Agent URL (8001)</label>
            <input
              type="text"
              value={form.desktopUrl}
              onChange={(e) => setForm({ ...form, desktopUrl: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            />
          </div>
          <div>
            <label className="text-slate-400">AI Engine URL (8002)</label>
            <input
              type="text"
              value={form.aiUrl}
              onChange={(e) => setForm({ ...form, aiUrl: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-slate-400">Healthcare &amp; SafeBridge URL (8003)</label>
            <input
              type="text"
              value={form.healthcareUrl}
              onChange={(e) => setForm({ ...form, healthcareUrl: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            />
          </div>
        </div>
        <button
          type="submit"
          className="rounded-xl bg-teal-500 px-4 py-2 font-semibold text-slate-950 hover:bg-teal-400"
        >
          Save &amp; Re-Check Services
        </button>
      </form>

      {/* Honest Privacy & Local vs Backend Distinction */}
      <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-5 text-xs space-y-2.5">
        <div className="flex items-center gap-2 font-semibold text-rose-200">
          <ShieldCheck className="h-4 w-4" /> Privacy &amp; Local Data Controls
        </div>
        <p className="text-slate-300">
          <strong>Local Browser Data vs. Backend Storage:</strong> Clicking wipe below removes
          conversations, local aliases, and session IDs from this browser’s <code>localStorage</code>{" "}
          immediately. Data already persisted in local FastAPI/SQLite backend services (appointments,
          SafeBridge check-ins, or AI memory) or optional external Gemini calls when configured stays
          subject to your host backend configuration.
        </p>
        <p className="text-[11px] text-slate-400">
          AURA is a non-diagnostic wellness companion and healthcare coordination tool — never a
          substitute for licensed clinical care. Immediate human support: Tele-MANAS{" "}
          <strong>14416</strong> • Emergency <strong>112</strong>.
        </p>
        <div className="pt-1 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onWipeAllData();
              setWipedNotice(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 font-semibold text-white hover:bg-rose-500"
          >
            <Trash2 className="h-3.5 w-3.5" /> Wipe All Local Session Data
          </button>
          {wipedNotice ? (
            <span className="text-emerald-300">Local session data wiped cleanly.</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
