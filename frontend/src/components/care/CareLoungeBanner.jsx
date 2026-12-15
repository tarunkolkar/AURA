import React, { Component, Suspense, lazy, useEffect, useState } from "react";
import { Leaf, SunMedium, PhoneCall, Eye } from "lucide-react";

const CareLounge3D = lazy(() => import("./CareLounge3D"));

function canWebGL() {
  if (typeof document === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

class LoungeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function CareLoungeBanner({
  use3D = true,
  onToggle3D,
  reducedMotion = false,
  onOpenEscalation,
}) {
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    setWebgl(canWebGL());
  }, []);

  const fallback2D = (
    <div
      data-testid="care-lounge-2d"
      className="flex h-full w-full items-center justify-between bg-gradient-to-r from-[#eaf2ec] via-[#f8f6ef] to-[#e4efe7] px-6"
    >
      <div className="flex items-center gap-3 text-emerald-800/80">
        <Leaf className="h-6 w-6 text-emerald-700" />
        <span className="text-xs font-medium tracking-wide">
          Calm Natural Reception Lounge • Warm Daylight Environment
        </span>
      </div>
      <SunMedium className="h-7 w-7 text-amber-500/70" />
    </div>
  );

  return (
    <div className="relative overflow-hidden rounded-3xl border border-emerald-900/10 bg-[#faf8f4] shadow-sm">
      {/* Lightweight Optional 3D/2D Reception Header (never blocks booking controls) */}
      <div className="relative h-28 sm:h-32 w-full overflow-hidden border-b border-emerald-900/10 bg-[#eef4ef]">
        {use3D && webgl ? (
          <LoungeErrorBoundary fallback={fallback2D}>
            <Suspense fallback={fallback2D}>
              <CareLounge3D reducedMotion={reducedMotion} />
            </Suspense>
          </LoungeErrorBoundary>
        ) : (
          fallback2D
        )}
        <button
          type="button"
          onClick={() => onToggle3D?.(!use3D)}
          className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-900/15 bg-white/85 px-3 py-1 text-[11px] font-medium text-emerald-900 shadow-xs backdrop-blur hover:bg-white"
        >
          <Eye className="h-3.5 w-3.5 text-emerald-700" />
          {use3D && webgl ? "Simple 2D View" : "3D Reception Lounge"}
        </button>
      </div>

      {/* Healthcare Landing Intro */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-3 py-0.5 text-[11px] font-semibold text-emerald-900">
            <Leaf className="h-3.5 w-3.5 text-emerald-700" /> AURA Care Lounge
          </span>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Your journey to better care.
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Find professional support that fits your needs and budget.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onOpenEscalation?.(
              [],
              "24/7 confidential human support is available immediately (Tele-MANAS 14416 / Emergency 112)."
            )
          }
          className="inline-flex items-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100"
        >
          <PhoneCall className="h-4 w-4 text-rose-700" />
          Human Support (14416 / 112)
        </button>
      </div>
    </div>
  );
}
