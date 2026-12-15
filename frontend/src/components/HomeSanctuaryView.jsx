import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Briefcase,
  Building2,
  ListChecks,
  Wind,
  MoonStar,
  Globe,
  MessageSquarePlus,
  ClipboardList,
} from "lucide-react";
import AvatarStage from "./avatar/AvatarStage";
import ConversationMessageList from "./ConversationMessageList";
import MultimodalComposer from "./MultimodalComposer";
import { SUPPORTED_LANGUAGES } from "../config/apiConfig";
import { EXPERIENCE_MODES } from "../styles/tokens";

export default function HomeSanctuaryView({
  services,
  activeSession,
  prefs,
  onUpdatePref,
  onSetLanguage,
  onNewSession,
  onNavigateTab,
  controller,
}) {
  const composerInputRef = useRef(null);
  const [breathingCycleLabel, setBreathingCycleLabel] = useState("4s inhale • 4s hold • 6s exhale");

  const {
    inputText,
    setInputText,
    interimText,
    orbState,
    avatarVisualState,
    speechEnergyRef,
    autoSpeak,
    setAutoSpeak,
    micMuted,
    speechNotice,
    nextContext,
    breakBanner,
    aiInsights,
    speechCaps,
    currentLang,
    submitMessage,
    handleToggleListen,
    handleToggleMute,
    handleCancelOrInterrupt,
    handleStartScreening,
    handleAnswerScreening,
    speakResponse,
    triggerAvatarGesture,
  } = controller;

  const isGuided = avatarVisualState === "guided_breathing";

  const quickActions = [
    {
      id: "talk",
      label: "Talk with AURA",
      icon: MessageSquarePlus,
      onClick: () => {
        triggerAvatarGesture("nodding", 1400);
        composerInputRef.current?.focus();
      },
    },
    {
      id: "work",
      label: "Help me manage my work",
      icon: Briefcase,
      onClick: () => {
        if (services?.ai?.available) {
          submitMessage("Help me manage my study work calmly step by step.");
        } else {
          onNavigateTab("desktop");
        }
      },
    },
    {
      id: "care",
      label: "Find professional care",
      icon: Building2,
      onClick: () => {
        triggerAvatarGesture("nodding", 1200);
        onNavigateTab("care");
      },
    },
    {
      id: "assignments",
      label: "Organize my assignments",
      icon: ListChecks,
      onClick: () => onNavigateTab("desktop"),
    },
    {
      id: "calm_workspace",
      label: "Calm my workspace",
      icon: Sparkles,
      onClick: () => onNavigateTab("desktop"),
    },
    {
      id: "relax",
      label: "Relax and unwind",
      icon: Wind,
      onClick: () => {
        onUpdatePref({ experienceMode: "calm" });
        triggerAvatarGesture("guided_breathing", 14000);
        setBreathingCycleLabel("Inhale slowly for 4s • Hold 4s • Exhale 6s");
      },
    },
  ];

  const modeMeta = EXPERIENCE_MODES[prefs.experienceMode] || EXPERIENCE_MODES.standard;

  return (
    <div className="space-y-5">
      {/* Mode Switcher & Sanctuary Intro Bar */}
      <motion.div
        initial={prefs.reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-500/20 bg-[#0b1628]/80 px-4 py-3 backdrop-blur-xl"
      >
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">AURA Sanctuary</h1>
          <p className="text-xs text-slate-300">
            No registration required. Stored locally only. •{" "}
            <span className="text-teal-300">{modeMeta.label}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Experience modes">
          {Object.values(EXPERIENCE_MODES).map((m) => {
            const active = prefs.experienceMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onUpdatePref({ experienceMode: m.id })}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border border-teal-400/50 bg-teal-500/20 text-teal-100"
                    : "border border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Main Split Sanctuary Stage: 3D Humanoid Companion (Left) + Multimodal Dialogue (Right) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Interactive 3D Companion Column */}
        <section className="space-y-4 lg:col-span-5">
          <AvatarStage
            avatarState={avatarVisualState}
            experienceMode={prefs.experienceMode}
            graphicsQuality={prefs.graphicsQuality}
            avatarEnabled={prefs.avatarEnabled}
            reducedMotion={prefs.reducedMotion}
            speechEnergyRef={speechEnergyRef}
          />

          {/* Guided Breathing / Experience Mode Helper */}
          {(prefs.experienceMode === "calm" || isGuided) && (
            <div className="rounded-2xl border border-teal-400/30 bg-teal-950/30 p-3.5 text-xs text-teal-100">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Wind className="h-4 w-4 text-teal-300" /> Guided Calm Breathing
                </span>
                <button
                  type="button"
                  onClick={() =>
                    triggerAvatarGesture(isGuided ? "calm_resting" : "guided_breathing", 14000)
                  }
                  className="rounded-lg bg-teal-500/20 px-2.5 py-1 text-[11px] font-medium text-teal-100 hover:bg-teal-500/30"
                >
                  {isGuided ? "Rest Posture" : "Start Breathing Cue"}
                </button>
              </div>
              <p className="mt-1 text-slate-300">{breathingCycleLabel}</p>
            </div>
          )}

          {prefs.experienceMode === "night" && (
            <div className="rounded-2xl border border-amber-400/25 bg-amber-950/20 p-3.5 text-xs text-amber-100">
              <div className="flex items-center gap-1.5 font-semibold">
                <MoonStar className="h-4 w-4 text-amber-300" /> Night Wind-Down Active
              </div>
              <p className="mt-1 text-slate-300">
                Dimmed visual warmth with gentle cadence. Desktop brightness adjustments still ask
                your consent in Desktop Companion.
              </p>
            </div>
          )}

          {/* Compact Language + Adaptive Status Card */}
          <div className="aura-glass rounded-2xl border border-teal-500/15 p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-teal-100">
                <Globe className="h-3.5 w-3.5 text-teal-300" /> Voice &amp; Text Language
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  services?.ai?.geminiConfigured
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "bg-slate-800 text-slate-300"
                }`}
              >
                {services?.ai?.available
                  ? services.ai.geminiConfigured
                    ? "Gemini Live"
                    : "Offline Fallback Mode"
                  : "AI Offline"}
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const selected = currentLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onSetLanguage(lang.code)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] transition ${
                      selected
                        ? "border-teal-400 bg-teal-500/20 font-semibold text-teal-100"
                        : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {lang.nativeLabel}
                  </button>
                );
              })}
            </div>

            {(aiInsights.emotionalConcerns?.length > 0 ||
              aiInsights.practicalStressors?.length > 0 ||
              aiInsights.personalizedActivity) && (
              <div className="mt-3 space-y-1.5 border-t border-slate-800/80 pt-2.5">
                <div className="flex flex-wrap gap-1">
                  {aiInsights.emotionalConcerns.map((c) => (
                    <span
                      key={`home_em_${c}`}
                      className="rounded-full border border-teal-500/30 bg-teal-500/10 px-2 py-0.5 text-[10px] text-teal-200"
                    >
                      {c.replace(/_/g, " ")}
                    </span>
                  ))}
                  {aiInsights.practicalStressors.map((s) => (
                    <span
                      key={`home_st_${s}`}
                      className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] text-indigo-200"
                    >
                      {s.replace(/_/g, " ")}
                    </span>
                  ))}
                </div>
                {aiInsights.personalizedActivity ? (
                  <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/25 p-2 text-[11px] text-emerald-100">
                    <strong className="text-emerald-200">Personalized Step:</strong>{" "}
                    {aiInsights.personalizedActivity}
                  </div>
                ) : null}
              </div>
            )}

            {services?.ai?.available ? (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStartScreening("phq9")}
                  className="inline-flex items-center gap-1 rounded-lg border border-teal-500/35 bg-teal-500/15 px-2.5 py-1 text-[11px] font-medium text-teal-100 hover:bg-teal-500/25"
                >
                  <ClipboardList className="h-3 w-3" /> PHQ-9 Check-In
                </button>
                <button
                  type="button"
                  onClick={() => handleStartScreening("gad7")}
                  className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-100 hover:bg-cyan-500/25"
                >
                  <ClipboardList className="h-3 w-3" /> GAD-7 Check-In
                </button>
              </div>
            ) : null}
          </div>
        </section>

        {/* Contextual Quick Actions + Conversation Workspace Column */}
        <section className="flex flex-col justify-between gap-4 lg:col-span-7">
          <div className="aura-glass flex flex-1 flex-col justify-between rounded-3xl border border-teal-500/20 p-4 sm:p-5">
            <div>
              {/* Contextual Quick Actions Grid (hidden in minimal calm focus if desired, always accessible) */}
              <div className="mb-4">
                <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-400">
                  <span>Contextual Quick Actions</span>
                  <button
                    type="button"
                    onClick={() => onNewSession()}
                    className="text-teal-300 hover:underline"
                  >
                    + New Private Session
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {quickActions.map((qa) => {
                    const Icon = qa.icon;
                    return (
                      <button
                        key={qa.id}
                        type="button"
                        onClick={qa.onClick}
                        className="flex items-center gap-2 rounded-xl border border-slate-800/90 bg-slate-900/65 px-3 py-2 text-left text-xs font-medium text-slate-200 transition hover:border-teal-400/40 hover:bg-slate-800/80"
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                        <span className="truncate">{qa.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <ConversationMessageList
                messages={activeSession?.messages || []}
                currentLang={currentLang}
                aiInsights={aiInsights}
                breakBanner={breakBanner}
                nextContext={nextContext}
                reducedMotion={prefs.reducedMotion}
                onNavigateTab={onNavigateTab}
                onSubmitMessage={(txt) => submitMessage(txt, { fromVoice: false })}
                onAnswerScreening={handleAnswerScreening}
                onReplayMessage={(txt, lang) =>
                  speakResponse(txt, lang, { haltAutoResume: true })
                }
                maxHeightClass="max-h-[300px]"
              />
            </div>

            <div className="mt-4">
              <MultimodalComposer
                inputText={inputText}
                onChangeText={setInputText}
                onSubmit={submitMessage}
                interimText={interimText}
                orbState={orbState}
                speechCaps={speechCaps}
                micMuted={micMuted}
                autoSpeak={autoSpeak}
                currentLang={currentLang}
                speechNotice={speechNotice}
                onToggleListen={handleToggleListen}
                onToggleMute={handleToggleMute}
                onCancelOrInterrupt={handleCancelOrInterrupt}
                onToggleAutoSpeak={() => {
                  if (autoSpeak) {
                    handleCancelOrInterrupt();
                  }
                  setAutoSpeak((v) => !v);
                }}
                onSelectLanguage={onSetLanguage}
                inputRef={composerInputRef}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
