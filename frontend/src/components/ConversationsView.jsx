import React from "react";
import {
  Plus,
  Trash2,
  MessageSquare,
  Globe,
  ClipboardList,
  ShieldAlert,
} from "lucide-react";
import AvatarStage from "./avatar/AvatarStage";
import ConversationMessageList from "./ConversationMessageList";
import MultimodalComposer from "./MultimodalComposer";
import { SUPPORTED_LANGUAGES } from "../config/apiConfig";

const DISC_LABELS = {
  D: "Direct & Brief (D)",
  I: "Warm & Conversational (I)",
  S: "Calm & Unhurried (S)",
  C: "Clear & Structured (C)",
};

export default function ConversationsView({
  services,
  sessions,
  activeSession,
  prefs,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onSetLanguage,
  onUpdateAlias,
  onOpenEscalation,
  onNavigateTab,
  controller,
}) {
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
    langCaps,
    submitMessage,
    handleToggleListen,
    handleToggleMute,
    handleCancelOrInterrupt,
    handleStartScreening,
    handleAnswerScreening,
    speakResponse,
  } = controller;

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Left Rail: Anonymous Sessions, Languages & Adaptive Profile */}
      <aside className="space-y-4 lg:col-span-4">
        <div className="aura-glass rounded-2xl border border-teal-500/20 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-teal-100">Anonymous Sessions</h2>
            <button
              type="button"
              onClick={() => onNewSession()}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-500/20 px-2.5 py-1 text-xs font-medium text-teal-200 hover:bg-teal-500/30"
            >
              <Plus className="h-3.5 w-3.5" /> New
            </button>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            No registration required. Stored locally only.
          </p>

          <div className="mt-3">
            <label className="block text-[11px] text-slate-400">Optional Local Alias</label>
            <input
              type="text"
              value={activeSession?.patientAlias || ""}
              onChange={(e) => onUpdateAlias(e.target.value)}
              placeholder="e.g., Meera (Local Session)"
              className="mt-1 w-full rounded-lg border border-slate-700/80 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-100 focus:border-teal-400 focus:outline-none"
            />
          </div>

          <div className="mt-3 max-h-44 space-y-1.5 overflow-y-auto pr-1">
            {sessions.map((s) => {
              const active = s.sessionId === activeSession?.sessionId;
              return (
                <div
                  key={s.sessionId}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition ${
                    active
                      ? "border-teal-400/50 bg-teal-500/15 text-teal-100"
                      : "border-slate-800 bg-slate-900/40 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSession(s.sessionId)}
                    className="flex flex-1 items-center gap-2 text-left min-w-0"
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                    <div className="min-w-0">
                      <div className="truncate font-medium">{s.label}</div>
                      <div className="truncate font-mono text-[10px] text-slate-400">
                        {s.sessionId}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(s.sessionId)}
                    aria-label={`Delete ${s.label}`}
                    className="ml-2 rounded p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Language Controls */}
        <div className="aura-glass rounded-2xl border border-teal-500/20 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-teal-100">
            <Globe className="h-4 w-4 text-teal-300" />
            Voice &amp; Text Language
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const selected = currentLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onSetLanguage(lang.code)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                    selected
                      ? "border-teal-400 bg-teal-500/20 text-teal-100"
                      : "border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <div className="font-semibold">{lang.nativeLabel}</div>
                  <div className="text-[10px] text-slate-400">{lang.label}</div>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-[11px] text-slate-400">
            Browser voice:{" "}
            {speechCaps.recognitionSupported ? "Speech input ready" : "Text fallback ready"} •{" "}
            {speechCaps.synthesisSupported
              ? langCaps.ttsVoiceAvailable
                ? `TTS voice (${langCaps.voiceName})`
                : "TTS fallback voice (browser-dependent)"
              : "TTS unsupported"}
          </p>
        </div>

        {/* Adaptive Tone & BACE Barriers */}
        <div className="aura-glass rounded-2xl border border-teal-500/20 p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-semibold text-teal-100">
              <ClipboardList className="h-4 w-4 text-teal-300" />
              Adaptive Check-In &amp; Style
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
          <p className="mt-1.5 text-[11px] text-slate-300">
            Pace:{" "}
            <strong className="text-teal-200">
              {DISC_LABELS[aiInsights.discStyle] || aiInsights.discStyle}
            </strong>
          </p>
          {aiInsights.baceBarriers?.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {aiInsights.baceBarriers.map((b) => (
                <span
                  key={b}
                  className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] text-cyan-200"
                >
                  {b.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-[11px] text-slate-400">
              No diagnostic labels — AURA gently adapts pacing and care suggestions.
            </p>
          )}
          {services?.ai?.available ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleStartScreening("phq9")}
                className="rounded-lg border border-teal-500/35 bg-teal-500/15 px-2.5 py-1 text-[11px] font-medium text-teal-100 hover:bg-teal-500/25"
              >
                PHQ-9 Check-In
              </button>
              <button
                type="button"
                onClick={() => handleStartScreening("gad7")}
                className="rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-100 hover:bg-cyan-500/25"
              >
                GAD-7 Check-In
              </button>
            </div>
          ) : null}
        </div>
      </aside>

      {/* Main Conversation Stream + Compact Avatar Companion */}
      <section className="flex flex-col justify-between gap-4 aura-glass rounded-3xl border border-teal-500/20 p-4 sm:p-6 lg:col-span-8">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
            <div>
              <h2 className="text-base font-semibold text-white">Multimodal Conversations</h2>
              <p className="text-xs text-slate-400">
                Session ID: <span className="font-mono text-teal-300">{activeSession?.sessionId}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenEscalation([], "Immediate support requested from Conversations.")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/25"
            >
              <ShieldAlert className="h-3.5 w-3.5" /> Support 14416
            </button>
          </div>

          <div className="my-3">
            <AvatarStage
              avatarState={avatarVisualState}
              experienceMode={prefs.experienceMode}
              graphicsQuality={prefs.graphicsQuality}
              avatarEnabled={prefs.avatarEnabled}
              reducedMotion={prefs.reducedMotion}
              speechEnergyRef={speechEnergyRef}
              compact
            />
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
            onReplayMessage={(txt, lang) => speakResponse(txt, lang, { haltAutoResume: true })}
            maxHeightClass="max-h-[340px]"
          />
        </div>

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
            if (autoSpeak) handleCancelOrInterrupt();
            setAutoSpeak((v) => !v);
          }}
          onSelectLanguage={onSetLanguage}
        />
      </section>
    </div>
  );
}
