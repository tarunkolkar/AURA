/**
 * Pure state-mapping helpers connecting application events (voice, typing,
 * screening, SafeBridge, Desktop approval, Night/Calm modes) to AURA's avatar.
 */

export const AVATAR_STATES = [
  "idle",
  "breathing",
  "blinking",
  "listening",
  "typing",
  "thinking",
  "speaking",
  "nodding",
  "guided_breathing",
  "task_completed",
  "calm_resting",
  "night_mode",
  "serious_attentive",
];

export function resolveAvatarVisualState({
  baseState = "idle",
  gestureOverride = null,
  experienceMode = "standard",
  isTyping = false,
  isScreeningActive = false,
  isEscalationOpen = false,
}) {
  if (isEscalationOpen || baseState === "escalation" || baseState === "serious_attentive") {
    return "serious_attentive";
  }
  if (isScreeningActive && baseState === "idle" && !gestureOverride) {
    return "serious_attentive";
  }
  if (baseState === "listening" || baseState === "thinking" || baseState === "speaking") {
    return baseState;
  }
  if (gestureOverride && AVATAR_STATES.includes(gestureOverride)) {
    return gestureOverride;
  }
  if (isTyping) {
    return "typing";
  }
  if (experienceMode === "night") {
    return "night_mode";
  }
  if (experienceMode === "calm") {
    return "calm_resting";
  }
  return baseState === "idle" ? "idle" : baseState;
}

export function getStateAccentHex(avatarState, experienceMode = "standard") {
  if (avatarState === "listening") return "#38bdf8";
  if (avatarState === "thinking" || avatarState === "typing") return "#c4b5fd";
  if (avatarState === "task_completed" || avatarState === "nodding") return "#34d399";
  if (avatarState === "serious_attentive") return "#f59e0b";
  if (avatarState === "night_mode" || experienceMode === "night") return "#fbbf24";
  return "#2dd4bf";
}
