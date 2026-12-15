import React from "react";
import { Settings, X } from "lucide-react";
import SettingsPrivacyPanel from "./SettingsPrivacyPanel";

export default function SettingsPrivacyModal({
  open,
  onClose,
  services,
  prefs,
  micMuted,
  onToggleMicMute,
  onUpdatePref,
  onConfigSaved,
  onRefreshServices,
  onWipeAllData,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-teal-500/30 bg-[#0b1628] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-teal-300" />
            <h2 className="text-base font-semibold text-white">
              Service Connections &amp; Privacy Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <SettingsPrivacyPanel
          services={services}
          prefs={prefs}
          micMuted={micMuted}
          onToggleMicMute={onToggleMicMute}
          onUpdatePref={onUpdatePref}
          onConfigSaved={onConfigSaved}
          onRefreshServices={onRefreshServices}
          onWipeAllData={onWipeAllData}
        />
      </div>
    </div>
  );
}
