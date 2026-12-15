/**
 * AURA 2.0 Design System Tokens
 * Balances midnight-navy Sanctuary depth, Experience Modes (Standard, Calm, Focus, Night),
 * and the warm sage/ivory AURA Care medical lounge workspace.
 */

export const EXPERIENCE_MODES = {
  standard: {
    id: "standard",
    label: "Sanctuary",
    description: "Balanced 3D companion space with gentle teal ambience",
    bgClass: "bg-[#060d18]",
    surfaceClass: "bg-[#0b1628]/80 backdrop-blur-xl border-teal-400/20",
    accentHex: "#2dd4bf",
    secondaryAccentHex: "#c4b5fd",
    avatarDefaultState: "idle",
  },
  calm: {
    id: "calm",
    label: "Calm Mode",
    description: "Soft lighting, reduced distractions, and guided 4-4-6 breathing",
    bgClass: "bg-[#07111e]",
    surfaceClass: "bg-[#0d1b2d]/75 backdrop-blur-xl border-teal-300/20",
    accentHex: "#5eead4",
    secondaryAccentHex: "#a5b4fc",
    avatarDefaultState: "calm_resting",
  },
  focus: {
    id: "focus",
    label: "Focus Mode",
    description: "Study planning, 15-minute chunking, focus timers, and quiet chrome",
    bgClass: "bg-[#080f1f]",
    surfaceClass: "bg-[#0e172a]/85 backdrop-blur-xl border-sky-400/25",
    accentHex: "#38bdf8",
    secondaryAccentHex: "#818cf8",
    avatarDefaultState: "idle",
  },
  night: {
    id: "night",
    label: "Night Mode",
    description: "Warm dimmed amber-slate palette, slower motion, and bedtime wind-down",
    bgClass: "bg-[#04070e]",
    surfaceClass: "bg-[#0a0f1c]/90 backdrop-blur-xl border-amber-300/20",
    accentHex: "#fbbf24",
    secondaryAccentHex: "#94a3b8",
    avatarDefaultState: "night_mode",
  },
};

export const AVATAR_INTERACTION_LABELS = {
  idle: { label: "Calm & Present", tone: "teal" },
  breathing: { label: "Natural Breathing", tone: "teal" },
  blinking: { label: "Present", tone: "teal" },
  listening: { label: "Listening Attentively", tone: "sky" },
  typing: { label: "Following Your Thought", tone: "lavender" },
  thinking: { label: "Reflecting Carefully", tone: "lavender" },
  speaking: { label: "Speaking With You", tone: "teal" },
  nodding: { label: "Acknowledging", tone: "emerald" },
  guided_breathing: { label: "Guided Breathing (4-4-6)", tone: "teal" },
  task_completed: { label: "Step Completed", tone: "emerald" },
  calm_resting: { label: "Calm Resting", tone: "teal" },
  night_mode: { label: "Gentle Night Rest", tone: "amber" },
  serious_attentive: { label: "Focused Care & Support", tone: "amber" },
};

export const GRAPHICS_QUALITY_PRESETS = {
  auto: { id: "auto", label: "Auto (Adaptive)", dpr: [1, 1.5], shadows: true, plants: true },
  high: { id: "high", label: "High Quality 3D", dpr: [1, 2], shadows: true, plants: true },
  low: { id: "low", label: "Low Graphics (Battery Saver)", dpr: [1, 1], shadows: false, plants: false },
  fallback2d: { id: "fallback2d", label: "2D Sanctuary Avatar", dpr: [1, 1], shadows: false, plants: false },
};
