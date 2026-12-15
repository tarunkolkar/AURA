import React from "react";
import { motion } from "framer-motion";
import { getStateAccentHex } from "./avatarStates";

/**
 * Lightweight animated 2D ceramic humanoid companion fallback.
 * Used cleanly when WebGL is unavailable, in headless/jsdom tests, or when
 * the user toggles Low Graphics / 2D Sanctuary Avatar.
 */
export default function Avatar2DFallback({
  avatarState = "idle",
  experienceMode = "standard",
  reducedMotion = false,
  compact = false,
}) {
  const accent = getStateAccentHex(avatarState, experienceMode);
  const isListening = avatarState === "listening";
  const isSpeaking = avatarState === "speaking";
  const isNight = avatarState === "night_mode" || experienceMode === "night";
  const isGuided = avatarState === "guided_breathing";

  const headAnimate = reducedMotion
    ? {}
    : avatarState === "nodding" || avatarState === "task_completed"
      ? { y: [0, 4, 0, 3, 0] }
      : avatarState === "typing"
        ? { rotate: -2, y: 3 }
        : avatarState === "thinking"
          ? { rotate: 2, y: -2 }
          : avatarState === "listening"
            ? { y: -2, scale: 1.02 }
            : { y: [0, -3, 0] };

  return (
    <div
      data-testid="aura-avatar-2d"
      data-avatar-state={avatarState}
      className={`relative flex items-center justify-center ${
        compact ? "h-24 w-24" : "h-56 w-56 sm:h-64 sm:w-64"
      }`}
    >
      {/* Ambient Sanctuary Halo */}
      <motion.div
        aria-hidden="true"
        animate={
          reducedMotion
            ? {}
            : isGuided
              ? { scale: [0.95, 1.18, 1.18, 0.95], opacity: [0.35, 0.7, 0.7, 0.35] }
              : { scale: [1, 1.07, 1], opacity: [0.3, 0.55, 0.3] }
        }
        transition={{
          duration: isGuided ? 14 : isSpeaking ? 1.4 : 4.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-3 rounded-full blur-2xl"
        style={{ background: `radial-gradient(circle, ${accent}44 0%, transparent 72%)` }}
      />

      <motion.svg
        viewBox="0 0 220 240"
        className="relative z-10 h-full w-full drop-shadow-xl"
        animate={headAnimate}
        transition={{
          duration: avatarState === "nodding" ? 0.9 : 5.2,
          repeat: avatarState === "nodding" ? 1 : Infinity,
          ease: "easeInOut",
        }}
      >
        <defs>
          <linearGradient id="auraCeramicGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#dbe6f2" />
          </linearGradient>
          <linearGradient id="auraVisorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f1d32" />
            <stop offset="100%" stopColor="#050b16" />
          </linearGradient>
        </defs>

        {/* Sculpted Ceramic Shoulders & Torso */}
        <path
          d="M42 222 C44 176, 72 162, 110 162 C148 162, 176 176, 178 222 Z"
          fill="url(#auraCeramicGrad)"
          stroke="#cbd5e1"
          strokeWidth="1.5"
        />

        {/* Sternum Breath Core */}
        <motion.circle
          cx="110"
          cy="192"
          r="11"
          fill="none"
          stroke={accent}
          strokeWidth="2.5"
          animate={
            reducedMotion
              ? {}
              : { r: isGuided ? [9, 14, 14, 9] : [10, 12, 10], opacity: [0.7, 1, 0.7] }
          }
          transition={{ duration: isGuided ? 14 : 4.5, repeat: Infinity }}
        />
        <circle cx="110" cy="192" r="4" fill={accent} />

        {/* Articulated Neck */}
        <rect x="94" y="138" width="32" height="28" rx="10" fill="#1e293b" />

        {/* Acoustic Ear Halos */}
        <circle cx="52" cy="88" r="11" fill="#1e293b" stroke={accent} strokeWidth={isListening ? "3" : "2"} />
        <circle cx="168" cy="88" r="11" fill="#1e293b" stroke={accent} strokeWidth={isListening ? "3" : "2"} />

        {/* Rounded Ceramic Head */}
        <rect x="58" y="34" width="104" height="112" rx="50" fill="url(#auraCeramicGrad)" />

        {/* Obsidian Visor Faceplate */}
        <rect x="70" y="54" width="80" height="68" rx="32" fill="url(#auraVisorGrad)" />

        {/* Expressive Eyes */}
        <ellipse cx="92" cy="82" rx="7.5" ry={isNight ? "3.5" : "7.5"} fill={accent} />
        <ellipse cx="128" cy="82" rx="7.5" ry={isNight ? "3.5" : "7.5"} fill={accent} />
        <circle cx="94" cy="80" r="2.2" fill="#f8fafc" opacity={isNight ? 0.4 : 0.85} />
        <circle cx="130" cy="80" r="2.2" fill="#f8fafc" opacity={isNight ? 0.4 : 0.85} />

        {/* Mouth Voice Light Bar */}
        <motion.rect
          x="95"
          y="104"
          width="30"
          height="5"
          rx="2.5"
          fill={accent}
          animate={
            reducedMotion
              ? {}
              : isSpeaking
                ? { scaleY: [1, 2.2, 0.8, 1.9, 1], opacity: [0.8, 1, 0.85, 1, 0.8] }
                : { scaleY: 1, opacity: 0.85 }
          }
          transition={{ duration: 0.55, repeat: isSpeaking ? Infinity : 0 }}
        />
      </motion.svg>
    </div>
  );
}
