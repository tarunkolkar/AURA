import React from "react";
import {
  Send,
  Mic,
  MicOff,
  Square,
  Volume2,
  VolumeX,
  Globe,
  AlertCircle,
} from "lucide-react";
import { SUPPORTED_LANGUAGES } from "../config/apiConfig";

/**
 * Persistent bottom multimodal composer:
 * Text input + optional microphone button + Send + Stop voice + Voice reply toggle + Language select.
 * Replaces the old oversized center microphone button.
 */
export default function MultimodalComposer({
  inputText,
  onChangeText,
  onSubmit,
  interimText,
  orbState,
  speechCaps,
  micMuted,
  autoSpeak,
  currentLang,
  speechNotice,
  onToggleListen,
  onToggleMute,
  onCancelOrInterrupt,
  onToggleAutoSpeak,
  onSelectLanguage,
  inputRef,
}) {
  const isListening = orbState === "listening";
  const isSpeaking = orbState === "speaking";
  const isThinking = orbState === "thinking";

  return (
    <div className="rounded-2xl border border-teal-500/20 bg-[#081325]/92 p-3 shadow-xl backdrop-blur-xl">
      {(isListening || interimText || isThinking || speechNotice) && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-400/25 bg-sky-950/35 px-3 py-1.5 text-xs text-sky-100">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-sky-300" />
            <span className="truncate">
              {interimText
                ? `Hearing: "${interimText}"`
                : speechNotice
                  ? speechNotice
                  : isListening
                    ? "Listening... speak naturally or type anytime."
                    : "AURA is reflecting carefully..."}
            </span>
          </div>
          {isListening && (
            <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-medium text-sky-200">
              Mic Live
            </span>
          )}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(inputText, { fromVoice: false });
        }}
        className="space-y-2"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleListen}
            aria-label={isListening ? "Stop voice input" : "Start voice input"}
            title={
              speechCaps.recognitionSupported
                ? isListening
                  ? "Stop microphone"
                  : "Speak to AURA"
                : "Speech recognition unavailable in this browser"
            }
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
              isListening
                ? "border-sky-400 bg-sky-500/25 text-sky-100 shadow-sm shadow-sky-500/30"
                : "border-slate-700 bg-slate-900/90 text-teal-200 hover:border-teal-400/50"
            }`}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>

          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder="Share what feels heavy, organize tasks, or speak with AURA..."
            className="h-10 min-w-0 flex-1 rounded-xl border border-slate-700/80 bg-slate-900/85 px-3.5 text-sm text-white placeholder-slate-400 focus:border-teal-400 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isThinking}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-teal-500 px-4 text-xs font-semibold text-slate-950 transition hover:bg-teal-400 disabled:opacity-45"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Send</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                micMuted
                  ? "border-amber-400/50 bg-amber-500/15 text-amber-100"
                  : "border-slate-700 bg-slate-900/80 text-slate-300 hover:border-teal-400/40"
              }`}
            >
              {micMuted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5 text-teal-300" />}
              <span>{micMuted ? "Mic Muted" : "Mute Mic"}</span>
            </button>

            {(isSpeaking || isListening) && (
              <button
                type="button"
                onClick={onCancelOrInterrupt}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-medium text-rose-100 hover:bg-rose-500/25"
              >
                <Square className="h-3 w-3" />
                <span>{isSpeaking ? "Interrupt" : "Stop Voice"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleAutoSpeak}
              aria-label={autoSpeak ? "Mute voice reply" : "Enable voice reply"}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-[11px] text-slate-300 hover:border-teal-400/40"
            >
              {autoSpeak ? (
                <Volume2 className="h-3.5 w-3.5 text-teal-300" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>{autoSpeak ? "Voice Reply On" : "Voice Reply Muted"}</span>
            </button>
          </div>

          <label className="sr-only" htmlFor="composer-lang-select">
            Language
          </label>
          <div className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-[11px] text-slate-200">
            <Globe className="h-3 w-3 text-teal-300" />
            <select
              id="composer-lang-select"
              value={currentLang}
              onChange={(e) => onSelectLanguage(e.target.value)}
              className="bg-transparent text-[11px] text-slate-100 focus:outline-none"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-slate-900 text-slate-100">
                  {l.code.toUpperCase()} • {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>
    </div>
  );
}
