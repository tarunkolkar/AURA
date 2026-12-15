import React, { Component, Suspense, lazy, useEffect, useState } from "react";
import Avatar2DFallback from "./Avatar2DFallback";
import { AVATAR_STATES } from "./avatarStates";
import { AVATAR_INTERACTION_LABELS } from "../../styles/tokens";

const AvatarCanvas3D = lazy(() => import("./AvatarCanvas3D"));

function detectWebGL() {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function AvatarStage({
  avatarState = "idle",
  experienceMode = "standard",
  graphicsQuality = "auto",
  avatarEnabled = true,
  reducedMotion = false,
  speechEnergyRef,
  compact = false,
}) {
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    setWebglReady(detectWebGL());
  }, []);

  const normalizedState = AVATAR_STATES.includes(avatarState) ? avatarState : "idle";
  const stateMeta = AVATAR_INTERACTION_LABELS[normalizedState] || AVATAR_INTERACTION_LABELS.idle;
  const use3D = avatarEnabled && webglReady && graphicsQuality !== "fallback2d";

  const fallbackEl = (
    <Avatar2DFallback
      avatarState={normalizedState}
      experienceMode={experienceMode}
      reducedMotion={reducedMotion}
      compact={compact}
    />
  );

  if (!avatarEnabled) {
    return (
      <div
        data-testid="aura-avatar-disabled"
        data-avatar-state={normalizedState}
        className="flex flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-[#071120]/70 p-4 text-center"
      >
        <div className="text-xs font-medium text-teal-200">AURA Companion (Avatar Hidden)</div>
        <div className="mt-1 text-[11px] text-slate-400">State: {stateMeta.label}</div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={`AURA Companion Avatar — ${stateMeta.label}`}
      data-testid="aura-avatar-stage"
      data-avatar-state={normalizedState}
      data-render-mode={use3D ? "3d" : "2d_fallback"}
      className={`relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-teal-400/20 bg-gradient-to-b from-[#0b1930]/85 via-[#071120]/90 to-[#060d18]/95 ${
        compact ? "h-32 w-full" : "h-[300px] sm:h-[340px] lg:h-[370px] w-full"
      }`}
    >
      <div className="flex h-full w-full items-center justify-center">
        {use3D ? (
          <WebGLErrorBoundary fallback={fallbackEl}>
            <Suspense fallback={fallbackEl}>
              <AvatarCanvas3D
                avatarState={normalizedState}
                experienceMode={experienceMode}
                graphicsQuality={graphicsQuality}
                reducedMotion={reducedMotion}
                speechEnergyRef={speechEnergyRef}
              />
            </Suspense>
          </WebGLErrorBoundary>
        ) : (
          fallbackEl
        )}
      </div>

      {/* Subtle Bottom Status Pill */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-teal-400/25 bg-[#060d18]/85 px-3.5 py-1 text-[11px] text-slate-200 shadow-lg backdrop-blur-md">
        <span
          className={`h-2 w-2 rounded-full ${
            normalizedState === "listening"
              ? "bg-sky-400"
              : normalizedState === "thinking" || normalizedState === "typing"
                ? "bg-violet-300"
                : normalizedState === "serious_attentive"
                  ? "bg-amber-400"
                  : normalizedState === "task_completed" || normalizedState === "nodding"
                    ? "bg-emerald-400"
                    : "bg-teal-400"
          }`}
        />
        <span className="font-medium whitespace-nowrap">{stateMeta.label}</span>
        {!compact ? (
          <span className="hidden sm:inline text-[10px] text-slate-400">
            • {use3D ? "3D Sanctuary" : "2D Adaptive"}
          </span>
        ) : null}
      </div>
    </div>
  );
}
