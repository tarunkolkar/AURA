import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Coffee,
  MonitorCheck,
  Volume2,
  Download,
  Sparkles,
  Moon,
} from "lucide-react";

const SCREENING_ANSWERS = [
  { label: "Not at all (0)", value: "not at all" },
  { label: "Several days (1)", value: "several days" },
  { label: "More than half (2)", value: "more than half the days" },
  { label: "Nearly every day (3)", value: "nearly every day" },
];

export default function ConversationMessageList({
  messages = [],
  currentLang = "en",
  aiInsights,
  breakBanner,
  nextContext,
  reducedMotion = false,
  onNavigateTab,
  onSubmitMessage,
  onAnswerScreening,
  onReplayMessage,
  maxHeightClass = "max-h-[340px]",
}) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ behavior: reducedMotion ? "auto" : "smooth" });
  }, [messages.length, reducedMotion]);

  return (
    <div className="space-y-3">
      {/* Break Recommendation / Resume Banner */}
      {breakBanner &&
      (breakBanner.break_recommended ||
        breakBanner.conversation_paused ||
        breakBanner.state === "on_break" ||
        breakBanner.state === "awaiting_patient_response") ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-100">
          <span className="inline-flex items-center gap-2">
            <Coffee className="h-4 w-4 text-amber-300" />
            {breakBanner.voice_prompt ||
              "You have been focusing steadily — consider a calm 5-minute break."}
          </span>
          <div className="flex items-center gap-2">
            {breakBanner.awaiting_patient_response ? (
              <button
                type="button"
                onClick={() => onSubmitMessage("I'm back and ready to continue calmly")}
                className="rounded-lg bg-emerald-400/25 px-2.5 py-1 font-medium text-emerald-100 hover:bg-emerald-400/35"
              >
                Resume Session
              </button>
            ) : breakBanner.break_recommended ? (
              <button
                type="button"
                onClick={() => onSubmitMessage("Start a 5 minute break")}
                className="rounded-lg bg-amber-400/25 px-2.5 py-1 font-medium text-amber-100 hover:bg-amber-400/35"
              >
                Start 5m Break
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => onNavigateTab("desktop")}
              className="rounded-lg bg-slate-900/60 px-2.5 py-1 font-medium text-amber-100 hover:bg-slate-800"
            >
              Manage Break
            </button>
          </div>
        </div>
      ) : null}

      {/* SafeBridge Next Cue */}
      {nextContext?.next_activity ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-cyan-400/25 bg-cyan-950/30 px-3.5 py-2.5 text-xs text-cyan-100">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-cyan-300" />
            <span>{nextContext.conversation_prompt}</span>
            {nextContext.reminder_time ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px]">
                <Moon className="h-3 w-3" /> {nextContext.reminder_time}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("safebridge")}
            className="text-teal-300 underline hover:text-teal-200"
          >
            Open SafeBridge Plan
          </button>
        </div>
      ) : null}

      {/* Active PHQ-9 / GAD-7 Non-Diagnostic Self-Reflection */}
      {aiInsights?.screening?.active ? (
        <div className="rounded-2xl border border-teal-400/35 bg-teal-950/35 p-3.5 text-xs">
          <div className="flex items-center justify-between text-teal-200">
            <span className="font-semibold uppercase">
              {aiInsights.screening.instrument} Optional Self-Reflection (
              {aiInsights.screening.current_index + 1}/{aiInsights.screening.total_questions})
            </span>
            <span>Non-diagnostic • Speak or tap response</span>
          </div>
          <p className="mt-1.5 text-sm text-white">{aiInsights.screening.current_question}</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {SCREENING_ANSWERS.map((ans) => (
              <button
                key={ans.value}
                type="button"
                onClick={() => onAnswerScreening(ans.value)}
                className="rounded-lg border border-teal-400/40 bg-teal-500/15 px-2.5 py-1 text-[11px] font-medium text-teal-100 hover:bg-teal-500/30"
              >
                {ans.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Conversational Desktop Action Consent Request (Zero checkboxes) */}
      {aiInsights?.desktopTask &&
      ["proposed", "paused", "running"].includes(aiInsights.desktopTask.state) ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-400/35 bg-sky-950/35 px-3.5 py-2.5 text-xs text-sky-100">
          <div>
            <div className="flex items-center gap-1.5 font-semibold text-sky-200">
              <MonitorCheck className="h-4 w-4" />
              Desktop Consent Request ({aiInsights.desktopTask.state})
            </div>
            <p className="mt-0.5 text-slate-200">{aiInsights.desktopTask.human_summary}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onSubmitMessage("Yes, go ahead")}
              className="rounded-lg bg-teal-500 px-3 py-1 font-semibold text-slate-950 hover:bg-teal-400"
            >
              Yes, Go Ahead
            </button>
            <button
              type="button"
              onClick={() => onSubmitMessage("No, cancel that")}
              className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-1 text-slate-200 hover:bg-slate-800"
            >
              No / Cancel
            </button>
          </div>
        </div>
      ) : null}

      {/* Conversation History Stream */}
      <div
        className={`space-y-3 overflow-y-auto rounded-2xl border border-slate-800/80 bg-[#050b16]/75 p-4 min-h-[200px] ${maxHeightClass}`}
      >
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          const isSystem = msg.role === "system";
          return (
            <motion.div
              key={msg.id}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  isUser
                    ? "border border-teal-400/30 bg-teal-500/20 text-teal-50"
                    : isSystem
                      ? "border border-amber-400/25 bg-amber-500/10 text-xs text-amber-100"
                      : "border border-slate-700/70 bg-slate-800/80 text-slate-100"
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>
                {msg.meta?.clarificationNeeded ? (
                  <div className="mt-1.5 inline-block rounded-md border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                    Clarification Needed Before Action
                  </div>
                ) : null}
                {msg.meta?.providers?.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.meta.providers.map((prov) => (
                      <button
                        key={prov.provider_id}
                        type="button"
                        onClick={() => onNavigateTab("care")}
                        className="rounded-lg border border-teal-400/35 bg-teal-500/10 px-2.5 py-1 text-left text-[11px] text-teal-100 hover:bg-teal-500/20"
                      >
                        {prov.name} • ₹{prov.fee_inr} ({prov.next_available_days}d wait)
                      </button>
                    ))}
                  </div>
                ) : null}
                {msg.meta?.downloadUrl ? (
                  <a
                    href={msg.meta.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Clinical Handoff PDF ({msg.meta.pdfFilename || "1 page"})
                  </a>
                ) : null}
                {!isUser && !isSystem ? (
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                    <button
                      type="button"
                      onClick={() => onReplayMessage(msg.text, msg.language || currentLang)}
                      className="inline-flex items-center gap-1 text-teal-300 hover:underline"
                    >
                      <Volume2 className="h-3 w-3" /> Replay
                    </button>
                    <span>• {msg.source || "aura"}</span>
                    {msg.meta?.intent ? <span>• {msg.meta.intent}</span> : null}
                    {msg.meta?.detectedIntents?.length > 1 ? (
                      <span>• [{msg.meta.detectedIntents.join(", ")}]</span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </motion.div>
          );
        })}
        <div ref={endRef} />
      </div>
    </div>
  );
}
