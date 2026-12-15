import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getSpeechCapabilities,
  isLikelySelfEcho,
  speakText,
  startSpeechRecognition,
  stopSpeaking,
  stopSpeechRecognition,
} from "../services/speechService";
import { resolveAvatarVisualState } from "../components/avatar/avatarStates";

/**
 * Shared multimodal conversation + speech + avatar state controller used across
 * Home / Sanctuary, Conversations, Care, SafeBridge, Desktop, and Handoff.
 */
export function useConversationController({
  api,
  services,
  activeSession,
  onAppendMessage,
  onSetLanguage,
  onOpenEscalation,
  onPlanSelected,
  experienceMode = "standard",
  isEscalationOpen = false,
}) {
  const [inputText, setInputText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [orbState, setOrbState] = useState("idle"); // idle | listening | thinking | speaking | escalation
  const [gestureOverride, setGestureOverride] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [micMuted, setMicMuted] = useState(false);
  const [voiceSessionActive, setVoiceSessionActive] = useState(false);
  const [speechNotice, setSpeechNotice] = useState("");
  const [nextContext, setNextContext] = useState(null);
  const [breakBanner, setBreakBanner] = useState(null);
  const [aiInsights, setAiInsights] = useState({
    discStyle: "S",
    baceBarriers: [],
    detectedIntents: [],
    emotionalConcerns: [],
    practicalStressors: [],
    personalizedActivity: null,
    clarificationNeeded: false,
    fallbackReason: null,
    latencyMs: null,
    screening: null,
    desktopTask: null,
    geminiUsed: false,
  });

  const recognitionRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const typingTimerRef = useRef(null);
  const gestureTimerRef = useRef(null);
  const speechPulseTimerRef = useRef(null);
  const speechEnergyRef = useRef(0);

  const voiceSessionRef = useRef(voiceSessionActive);
  const micMutedRef = useRef(micMuted);
  const autoSpeakRef = useRef(autoSpeak);
  const orbStateRef = useRef(orbState);
  const currentLangRef = useRef(activeSession?.language || "en");

  const speechCaps = useMemo(() => getSpeechCapabilities(), []);
  const currentLang = activeSession?.language || "en";
  const langCaps = speechCaps.voicesByLang[currentLang] || {};

  useEffect(() => {
    voiceSessionRef.current = voiceSessionActive;
  }, [voiceSessionActive]);
  useEffect(() => {
    micMutedRef.current = micMuted;
  }, [micMuted]);
  useEffect(() => {
    autoSpeakRef.current = autoSpeak;
  }, [autoSpeak]);
  useEffect(() => {
    orbStateRef.current = orbState;
  }, [orbState]);
  useEffect(() => {
    currentLangRef.current = currentLang;
  }, [currentLang]);

  const triggerAvatarGesture = useCallback((gesture, durationMs = 2400) => {
    if (gestureTimerRef.current) {
      clearTimeout(gestureTimerRef.current);
      gestureTimerRef.current = null;
    }
    setGestureOverride(gesture);
    if (durationMs > 0) {
      gestureTimerRef.current = setTimeout(() => {
        setGestureOverride((prev) => (prev === gesture ? null : prev));
      }, durationMs);
    }
  }, []);

  const handleInputChange = useCallback((nextValue) => {
    setInputText(nextValue);
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    if (nextValue.trim().length > 0) {
      setIsTyping(true);
      typingTimerRef.current = setTimeout(() => setIsTyping(false), 1600);
    } else {
      setIsTyping(false);
    }
  }, []);

  const clearScheduledResume = useCallback(() => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  const stopListening = useCallback(
    (abort = true) => {
      clearScheduledResume();
      if (recognitionRef.current) {
        stopSpeechRecognition(recognitionRef.current, { abort });
        recognitionRef.current = null;
      }
      setInterimText("");
    },
    [clearScheduledResume]
  );

  useEffect(() => {
    return () => {
      clearScheduledResume();
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      if (gestureTimerRef.current) clearTimeout(gestureTimerRef.current);
      if (speechPulseTimerRef.current) clearTimeout(speechPulseTimerRef.current);
      stopSpeechRecognition(recognitionRef.current, { abort: true });
      stopSpeaking();
    };
  }, [clearScheduledResume]);

  // Sync SafeBridge context, Desktop session timer, and AI session metadata.
  useEffect(() => {
    let cancelled = false;
    async function loadSessionContext() {
      if (services?.healthcare?.available && activeSession?.sessionId) {
        try {
          const nxt = await api.getNextSafeBridgeActivity({
            sessionId: activeSession.sessionId,
            isSessionResume: true,
          });
          if (!cancelled) setNextContext(nxt);
        } catch {
          if (!cancelled) setNextContext(null);
        }
      }
      if (services?.desktop?.available) {
        try {
          const sess = await api.getDesktopSessionTimer();
          if (
            !cancelled &&
            (sess.break_recommended ||
              sess.conversation_paused ||
              sess.state === "awaiting_patient_response")
          ) {
            setBreakBanner(sess);
          } else if (!cancelled) {
            setBreakBanner(null);
          }
        } catch {
          // optional desktop timer
        }
      }
      if (services?.ai?.available && activeSession?.sessionId) {
        try {
          const snap = await api.getAiSession(activeSession.sessionId);
          if (!cancelled && snap) {
            setAiInsights((prev) => ({
              ...prev,
              discStyle: snap.disc_style || prev.discStyle,
              baceBarriers: snap.bace_barriers || [],
              emotionalConcerns: snap.emotional_concerns || [],
              practicalStressors: snap.practical_stressors || [],
              screening: snap.screening || null,
            }));
          }
        } catch {
          // new session not yet created on backend
        }
      }
    }
    loadSessionContext();
    return () => {
      cancelled = true;
    };
  }, [
    api,
    services?.healthcare?.available,
    services?.desktop?.available,
    services?.ai?.available,
    activeSession?.sessionId,
  ]);

  const submitMessageRef = useRef(null);

  const beginListening = useCallback(() => {
    if (micMutedRef.current) {
      setSpeechNotice("Microphone is muted. Unmute to continue voice conversation.");
      return;
    }
    if (orbStateRef.current === "speaking" || orbStateRef.current === "thinking") {
      return;
    }
    stopListening(true);
    stopSpeaking();
    setSpeechNotice("");
    setInterimText("");
    setOrbState("listening");

    const rec = startSpeechRecognition({
      languageCode: currentLangRef.current,
      onTranscript: ({ finalText, interimText: interim }) => {
        if (interim) {
          if (isLikelySelfEcho(interim)) {
            setInterimText("");
          } else {
            setInterimText(interim);
          }
        }
        if (finalText) {
          if (isLikelySelfEcho(finalText)) {
            setInterimText("");
            setSpeechNotice("Filtered AURA speaker echo — waiting for your voice.");
            return;
          }
          setInterimText("");
          stopListening(true);
          submitMessageRef.current?.(finalText, { fromVoice: true });
        }
      },
      onError: (msg, code) => {
        recognitionRef.current = null;
        if (code === "not-allowed" || code === "service-not-allowed") {
          setVoiceSessionActive(false);
        }
        setSpeechNotice(msg);
        setOrbState((prev) => (prev === "listening" ? "idle" : prev));
      },
      onEnd: () => {
        recognitionRef.current = null;
        setOrbState((prev) => (prev === "listening" ? "idle" : prev));
      },
    });

    if (!rec) {
      setVoiceSessionActive(false);
      setOrbState("idle");
    } else {
      recognitionRef.current = rec;
    }
  }, [stopListening]);

  const scheduleListeningResume = useCallback(() => {
    clearScheduledResume();
    if (!voiceSessionRef.current || micMutedRef.current || orbStateRef.current === "escalation") {
      return;
    }
    resumeTimerRef.current = setTimeout(() => {
      if (voiceSessionRef.current && !micMutedRef.current && orbStateRef.current === "idle") {
        beginListening();
      }
    }, 450);
  }, [beginListening, clearScheduledResume]);

  const speakResponse = useCallback(
    (text, langOverride = null, { haltAutoResume = false } = {}) => {
      if (!autoSpeakRef.current || !text) {
        if (!haltAutoResume) {
          setOrbState("idle");
          scheduleListeningResume();
        }
        return;
      }
      stopListening(true);
      const targetLang = langOverride || currentLangRef.current;
      speakText(text, targetLang, {
        onStart: () => setOrbState("speaking"),
        onBoundary: () => {
          speechEnergyRef.current = 0.95;
          if (speechPulseTimerRef.current) clearTimeout(speechPulseTimerRef.current);
          speechPulseTimerRef.current = setTimeout(() => {
            speechEnergyRef.current = 0.25;
          }, 140);
        },
        onEnd: () => {
          speechEnergyRef.current = 0;
          setOrbState((prev) => (prev === "escalation" ? "escalation" : "idle"));
          if (!haltAutoResume) {
            scheduleListeningResume();
          }
        },
      });
    },
    [scheduleListeningResume, stopListening]
  );

  const applyAiResponse = useCallback(
    (aiRes) => {
      const reply = aiRes.reply_text || JSON.stringify(aiRes);
      const spokenText = aiRes.voice_text || reply;
      const respLang = aiRes.language || currentLangRef.current;
      if (respLang && respLang !== currentLangRef.current) {
        onSetLanguage(respLang);
      }

      setAiInsights({
        discStyle: aiRes.disc_style || "S",
        baceBarriers: aiRes.bace_barriers || [],
        detectedIntents: aiRes.detected_intents || [],
        emotionalConcerns: aiRes.emotional_concerns || [],
        practicalStressors: aiRes.practical_stressors || [],
        personalizedActivity: aiRes.personalized_activity || null,
        clarificationNeeded: Boolean(aiRes.clarification_needed),
        fallbackReason: aiRes.fallback_reason || null,
        latencyMs: aiRes.latency_ms ?? null,
        screening: aiRes.screening || null,
        desktopTask: aiRes.desktop_task || null,
        geminiUsed: Boolean(aiRes.gemini_used),
      });

      if (aiRes.session_timer) {
        setBreakBanner(aiRes.session_timer);
      }
      if (aiRes.healthcare_data?.safebridge_plan_id) {
        onPlanSelected?.(aiRes.healthcare_data.safebridge_plan_id);
      }
      if (aiRes.healthcare_data?.next_activity) {
        setNextContext(aiRes.healthcare_data);
      }
      if (aiRes.intent === "desktop_task_completed") {
        triggerAvatarGesture("task_completed", 2600);
      }

      const downloadUrl =
        aiRes.intent === "clinical_handoff_pdf" && aiRes.healthcare_data?.download_url
          ? api.getHandoffPdfUrl(aiRes.healthcare_data.download_url)
          : null;

      onAppendMessage({
        role: "assistant",
        text: reply,
        language: respLang,
        source: "ai_engine",
        meta: {
          intent: aiRes.intent,
          detectedIntents: aiRes.detected_intents || [],
          risk_level: aiRes.risk_level,
          disc_style: aiRes.disc_style,
          clarificationNeeded: Boolean(aiRes.clarification_needed),
          personalizedActivity: aiRes.personalized_activity || null,
          providers: Array.isArray(aiRes.healthcare_data?.providers)
            ? aiRes.healthcare_data.providers.slice(0, 3)
            : null,
          downloadUrl,
          pdfFilename: aiRes.healthcare_data?.pdf_filename || null,
        },
      });

      const isCrisisOrUrgent =
        aiRes.risk_level === "crisis" ||
        aiRes.risk_level === "urgent" ||
        Boolean(aiRes.safebridge?.escalated);

      if (isCrisisOrUrgent) {
        setVoiceSessionActive(false);
        setOrbState("escalation");
        onOpenEscalation(
          [],
          "Immediate confidential human support (Tele-MANAS 14416 / Emergency 112). Nonessential desktop tasks were paused for your safety."
        );
        speakResponse(spokenText, respLang, { haltAutoResume: true });
        return;
      }

      speakResponse(spokenText, respLang);
    },
    [
      api,
      onAppendMessage,
      onOpenEscalation,
      onPlanSelected,
      onSetLanguage,
      speakResponse,
      triggerAvatarGesture,
    ]
  );

  const submitMessage = useCallback(
    async (rawText, { fromVoice = false } = {}) => {
      const trimmed = String(rawText || "").trim();
      if (!trimmed) return;

      clearScheduledResume();
      stopListening(true);
      stopSpeaking();
      setInputText("");
      setIsTyping(false);
      setInterimText("");
      setSpeechNotice("");

      onAppendMessage({
        role: "user",
        text: trimmed,
        language: currentLangRef.current,
        source: fromVoice ? "voice" : "user",
      });
      setOrbState("thinking");

      if (services?.ai?.available) {
        try {
          const aiRes = await api.sendAiMessage({
            sessionId: activeSession.sessionId,
            userText: trimmed,
            language: currentLangRef.current,
            context: {
              safebridge_next: nextContext?.next_activity || null,
              input_mode: fromVoice ? "voice" : "text",
            },
          });
          applyAiResponse(aiRes);
          return;
        } catch (err) {
          onAppendMessage({
            role: "system",
            text: `AI Engine request error: ${err.message}`,
            language: currentLangRef.current,
            source: "service_error",
          });
          setOrbState("idle");
          return;
        }
      }

      let triage = null;
      if (services?.healthcare?.available) {
        try {
          triage = await api.assessSafeBridge({
            sessionId: activeSession.sessionId,
            text: trimmed,
            riskScore: 0.0,
            language: currentLangRef.current,
          });
          if (triage.escalate) {
            setVoiceSessionActive(false);
            setOrbState("escalation");
            onAppendMessage({
              role: "assistant",
              text: triage.guidance,
              language: currentLangRef.current,
              source: "safebridge_triage",
              escalation: triage,
            });
            onOpenEscalation(triage.helpline_resources, triage.guidance);
            speakResponse(triage.guidance, currentLangRef.current, { haltAutoResume: true });
            return;
          }
        } catch {
          // handled below
        }
      }

      const offlineNotice = triage
        ? `SafeBridge check recorded (severity: ${triage.severity}). ${triage.guidance} Note: AI Engine (port 8002) is currently offline, so live AI conversational generation is unavailable.`
        : "AI Engine (port 8002) is currently offline. Live SafeBridge triage, care discovery, check-ins, and handoff tools remain available in the navigation panel.";
      onAppendMessage({
        role: "system",
        text: offlineNotice,
        language: currentLangRef.current,
        source: "offline_notice",
      });
      setOrbState("idle");
    },
    [
      activeSession?.sessionId,
      api,
      applyAiResponse,
      clearScheduledResume,
      nextContext?.next_activity,
      onAppendMessage,
      onOpenEscalation,
      services?.ai?.available,
      services?.healthcare?.available,
      speakResponse,
      stopListening,
    ]
  );

  useEffect(() => {
    submitMessageRef.current = submitMessage;
  }, [submitMessage]);

  const handleToggleListen = useCallback(() => {
    if (orbState === "speaking") {
      stopSpeaking();
      setOrbState("idle");
      if (!micMuted && speechCaps.recognitionSupported) {
        setVoiceSessionActive(true);
        beginListening();
      }
      return;
    }

    if (orbState === "listening") {
      setVoiceSessionActive(false);
      stopListening(true);
      setOrbState("idle");
      return;
    }

    if (micMuted) {
      setMicMuted(false);
      micMutedRef.current = false;
    }
    setVoiceSessionActive(true);
    voiceSessionRef.current = true;
    beginListening();
  }, [beginListening, micMuted, orbState, speechCaps.recognitionSupported, stopListening]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !micMuted;
    setMicMuted(nextMuted);
    micMutedRef.current = nextMuted;
    if (nextMuted) {
      stopListening(true);
      setSpeechNotice("Microphone muted. Voice output continues unless muted separately.");
      if (orbState === "listening") setOrbState("idle");
    } else {
      setSpeechNotice("");
      if (voiceSessionRef.current && orbState !== "speaking" && orbState !== "thinking") {
        beginListening();
      }
    }
  }, [beginListening, micMuted, orbState, stopListening]);

  const handleCancelOrInterrupt = useCallback(() => {
    setVoiceSessionActive(false);
    voiceSessionRef.current = false;
    clearScheduledResume();
    stopListening(true);
    stopSpeaking();
    speechEnergyRef.current = 0;
    setOrbState("idle");
    setSpeechNotice("Voice session paused cleanly.");
  }, [clearScheduledResume, stopListening]);

  const handleStartScreening = useCallback(
    async (instrument) => {
      if (!services?.ai?.available) return;
      setOrbState("thinking");
      try {
        const res = await api.startScreening({
          sessionId: activeSession.sessionId,
          instrument,
          language: currentLang,
        });
        applyAiResponse(res);
      } catch (err) {
        setSpeechNotice(err.message);
        setOrbState("idle");
      }
    },
    [activeSession?.sessionId, api, applyAiResponse, currentLang, services?.ai?.available]
  );

  const handleAnswerScreening = useCallback(
    async (answerPhrase) => {
      if (!services?.ai?.available) return;
      onAppendMessage({
        role: "user",
        text: answerPhrase,
        language: currentLang,
        source: "screening_reply",
      });
      setOrbState("thinking");
      try {
        const res = await api.answerScreening({
          sessionId: activeSession.sessionId,
          answer: answerPhrase,
          language: currentLang,
        });
        applyAiResponse(res);
      } catch (err) {
        setSpeechNotice(err.message);
        setOrbState("idle");
      }
    },
    [activeSession?.sessionId, api, applyAiResponse, currentLang, onAppendMessage, services?.ai?.available]
  );

  const avatarVisualState = resolveAvatarVisualState({
    baseState: orbState,
    gestureOverride,
    experienceMode,
    isTyping,
    isScreeningActive: Boolean(aiInsights.screening?.active),
    isEscalationOpen,
  });

  return {
    inputText,
    setInputText: handleInputChange,
    interimText,
    orbState,
    avatarVisualState,
    gestureOverride,
    triggerAvatarGesture,
    speechEnergyRef,
    autoSpeak,
    setAutoSpeak,
    micMuted,
    voiceSessionActive,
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
  };
}
