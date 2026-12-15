import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Menu, Settings, ShieldAlert } from "lucide-react";
import { createAuraApi, discoverServices } from "./services/apiClient";
import { useAuraSession } from "./hooks/useAuraSession";
import { usePreferences } from "./hooks/usePreferences";
import { useConversationController } from "./hooks/useConversationController";
import { EXPERIENCE_MODES } from "./styles/tokens";
import Sidebar from "./components/Sidebar";
import HomeSanctuaryView from "./components/HomeSanctuaryView";
import ConversationsView from "./components/ConversationsView";
import CareAndBookingPanel from "./components/CareAndBookingPanel";
import SafeBridgePanel from "./components/SafeBridgePanel";
import DesktopActionsPanel from "./components/DesktopActionsPanel";
import HandoffPanel from "./components/HandoffPanel";
import SettingsPrivacyPanel from "./components/SettingsPrivacyPanel";
import SettingsPrivacyModal from "./components/SettingsPrivacyModal";
import EscalationModal from "./components/EscalationModal";
import StudyPlannerCloak from "./components/StudyPlannerCloak";

export default function App() {
  const {
    sessions,
    activeSession,
    setActiveSessionId,
    createNewSession,
    appendMessage,
    setLanguage,
    updateSessionMeta,
    deleteSession,
    wipeAllLocalData,
  } = useAuraSession();

  const { prefs, updatePref } = usePreferences();

  const [activeTab, setActiveTab] = useState("home");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cloaked, setCloaked] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activePlanId, setActivePlanId] = useState(null);
  const [escalation, setEscalation] = useState({ open: false, resources: [], reason: "" });
  const [services, setServices] = useState({
    unified: { available: false },
    desktop: { available: false, mode: "checking" },
    ai: { available: false, mode: "checking", geminiConfigured: false },
    healthcare: { available: false, mode: "checking" },
  });

  const refreshServices = useCallback(async (customCfg = null) => {
    const discovered = await discoverServices(customCfg);
    setServices(discovered);
    return discovered;
  }, []);

  useEffect(() => {
    refreshServices();
  }, [refreshServices]);

  // Global panic shortcut: Ctrl + Shift + H toggles Quick-Cloak Study Planner
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "h") {
        e.preventDefault();
        setCloaked((c) => !c);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const api = useMemo(() => createAuraApi(services), [services]);

  const openEscalation = useCallback(async (resources = [], reason = "") => {
    let finalResources = resources;
    if ((!finalResources || finalResources.length === 0) && services?.healthcare?.available) {
      try {
        const res = await api.getEscalationResources();
        finalResources = res.resources || [];
      } catch {
        // Fallback constants inside EscalationModal handle offline gracefully
      }
    }
    setEscalation({ open: true, resources: finalResources, reason });
  }, [api, services?.healthcare?.available]);

  const controller = useConversationController({
    api,
    services,
    activeSession,
    onAppendMessage: appendMessage,
    onSetLanguage: setLanguage,
    onOpenEscalation: openEscalation,
    onPlanSelected: setActivePlanId,
    experienceMode: prefs.experienceMode,
    isEscalationOpen: escalation.open,
  });

  const onlineCount = [
    services.desktop?.available,
    services.ai?.available,
    services.healthcare?.available,
  ].filter(Boolean).length;

  const modeCfg = EXPERIENCE_MODES[prefs.experienceMode] || EXPERIENCE_MODES.standard;

  if (cloaked) {
    return <StudyPlannerCloak onExitCloak={() => setCloaked(false)} />;
  }

  return (
    <div
      className={`relative min-h-screen flex transition-colors duration-300 ${modeCfg.bgClass} ${
        prefs.experienceMode === "night" ? "aura-night-dim" : ""
      } ${prefs.reducedMotion ? "aura-reduced-motion" : ""} text-slate-100`}
    >
      {/* Subtle Ambient Backdrop Glow (Zero harsh neon or heavy particles) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
        style={{
          background:
            prefs.experienceMode === "night"
              ? "radial-gradient(circle at 22% 15%, rgba(251, 191, 36, 0.06), transparent 46%)"
              : prefs.experienceMode === "focus"
                ? "radial-gradient(circle at 22% 15%, rgba(56, 189, 248, 0.09), transparent 46%), radial-gradient(circle at 80% 78%, rgba(129, 140, 248, 0.07), transparent 45%)"
                : "radial-gradient(circle at 20% 12%, rgba(45, 212, 191, 0.11), transparent 44%), radial-gradient(circle at 82% 82%, rgba(196, 181, 253, 0.07), transparent 42%)",
        }}
      />

      {/* Collapsible Animated Sidebar (7 destinations + mobile drawer) */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onlineCount={onlineCount}
        sessionId={activeSession?.sessionId}
        onQuickCloak={() => setCloaked(true)}
        onOpenEscalation={openEscalation}
      />

      {/* Main Fluid Workspace */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Sleek Top Status Utility Bar */}
        <header className="sticky top-0 z-20 border-b border-teal-500/15 bg-[#060d18]/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex rounded-xl border border-slate-800 bg-slate-900/70 p-2 text-slate-200 hover:border-teal-400/40 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="truncate text-xs text-slate-300">
                <span className="font-semibold text-white">AURA</span>
                <span className="hidden sm:inline text-slate-400">
                  {" "}
                  • Adaptive Understanding &amp; Responsive Assistant
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden md:inline-flex items-center rounded-full border border-teal-500/20 bg-slate-900/60 px-2.5 py-1 text-[11px] text-teal-200">
                {modeCfg.label}
              </span>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Open settings and privacy controls"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-200 hover:border-teal-400/40"
              >
                <Settings className="h-3.5 w-3.5 text-teal-300" />
                <span>{onlineCount}/3 Online</span>
              </button>
            </div>
          </div>
        </header>

        {/* Active Workspace Canvas */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6">
          <motion.div
            key={activeTab}
            initial={prefs.reducedMotion ? false : { opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
          >
              {activeTab === "home" ? (
                <HomeSanctuaryView
                  services={services}
                  activeSession={activeSession}
                  prefs={prefs}
                  onUpdatePref={updatePref}
                  onSetLanguage={setLanguage}
                  onNewSession={createNewSession}
                  onNavigateTab={setActiveTab}
                  controller={controller}
                />
              ) : null}

              {activeTab === "conversations" ? (
                <ConversationsView
                  services={services}
                  sessions={sessions}
                  activeSession={activeSession}
                  prefs={prefs}
                  onSelectSession={setActiveSessionId}
                  onNewSession={createNewSession}
                  onDeleteSession={deleteSession}
                  onSetLanguage={setLanguage}
                  onUpdateAlias={(alias) => updateSessionMeta({ patientAlias: alias })}
                  onOpenEscalation={openEscalation}
                  onNavigateTab={setActiveTab}
                  controller={controller}
                />
              ) : null}

              {activeTab === "care" ? (
                <CareAndBookingPanel
                  api={api}
                  services={services}
                  sessionId={activeSession?.sessionId}
                  patientAlias={activeSession?.patientAlias}
                  language={activeSession?.language || "en"}
                  prefs={prefs}
                  onUpdatePref={updatePref}
                  onOpenEscalation={openEscalation}
                  onAppointmentCreated={(appt) => {
                    if (appt?.safebridge_plan_id) {
                      setActivePlanId(appt.safebridge_plan_id);
                    }
                  }}
                  onOpenSafeBridge={() => setActiveTab("safebridge")}
                  onAvatarGesture={controller.triggerAvatarGesture}
                />
              ) : null}

              {activeTab === "safebridge" ? (
                <SafeBridgePanel
                  api={api}
                  services={services}
                  sessionId={activeSession?.sessionId}
                  patientAlias={activeSession?.patientAlias}
                  language={activeSession?.language || "en"}
                  activePlanId={activePlanId}
                  prefs={prefs}
                  onPlanSelected={setActivePlanId}
                  onOpenEscalation={openEscalation}
                  onAvatarGesture={controller.triggerAvatarGesture}
                />
              ) : null}

              {activeTab === "desktop" ? (
                <DesktopActionsPanel
                  api={api}
                  services={services}
                  sessionId={activeSession?.sessionId}
                  prefs={prefs}
                  onAvatarGesture={controller.triggerAvatarGesture}
                />
              ) : null}

              {activeTab === "handoff" ? (
                <HandoffPanel
                  api={api}
                  services={services}
                  sessionId={activeSession?.sessionId}
                  patientAlias={activeSession?.patientAlias}
                  onAvatarGesture={controller.triggerAvatarGesture}
                />
              ) : null}

              {activeTab === "settings" ? (
                <SettingsPrivacyPanel
                  services={services}
                  prefs={prefs}
                  micMuted={controller.micMuted}
                  onToggleMicMute={controller.handleToggleMute}
                  onUpdatePref={updatePref}
                  onConfigSaved={(cfg) => refreshServices(cfg)}
                  onRefreshServices={() => refreshServices()}
                  onWipeAllData={() => {
                    setActivePlanId(null);
                    wipeAllLocalData();
                  }}
                />
              ) : null}
          </motion.div>
        </main>

        {/* Discreet Safety Footer */}
        <footer className="border-t border-slate-800/60 px-6 py-2.5 text-[11px] text-slate-400">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span>
              AURA 2.0 • Non-diagnostic support &amp; care coordination platform • Private local
              browser session
            </span>
            <span className="inline-flex items-center gap-1 text-rose-200/90">
              <ShieldAlert className="h-3 w-3" /> Tele-MANAS: 14416 • Emergency: 112
            </span>
          </div>
        </footer>
      </div>

      <EscalationModal
        open={escalation.open}
        resources={escalation.resources}
        reason={escalation.reason}
        onClose={() => setEscalation({ open: false, resources: [], reason: "" })}
      />

      <SettingsPrivacyModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        services={services}
        prefs={prefs}
        micMuted={controller.micMuted}
        onToggleMicMute={controller.handleToggleMute}
        onUpdatePref={updatePref}
        onConfigSaved={(cfg) => refreshServices(cfg)}
        onRefreshServices={() => refreshServices()}
        onWipeAllData={() => {
          setActivePlanId(null);
          wipeAllLocalData();
        }}
      />
    </div>
  );
}
