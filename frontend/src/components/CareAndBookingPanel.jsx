import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Building2,
  CalendarCheck,
  Filter,
  Search,
  SlidersHorizontal,
  AlertTriangle,
  IndianRupee,
  Clock,
  ShieldAlert,
  MapPin,
  Languages,
  CheckCircle2,
  ArrowRight,
  HeartHandshake,
  Landmark,
  GraduationCap,
  Stethoscope,
} from "lucide-react";
import CareLoungeBanner from "./care/CareLoungeBanner";

const CATEGORY_CARDS = [
  {
    key: "government_hospital",
    label: "Government",
    title: "Government Hospitals",
    subtitle: "Free or nominal fee OPDs & crisis stabilization",
    icon: Landmark,
  },
  {
    key: "private_hospital",
    label: "Private",
    title: "Private Specialists",
    subtitle: "Transparent fee clinics with shorter wait windows",
    icon: Stethoscope,
  },
  {
    key: "medical_college",
    label: "Medical College",
    title: "Medical Colleges",
    subtitle: "Academic psychiatry & structured therapy departments",
    icon: GraduationCap,
  },
  {
    key: "ngo",
    label: "NGO",
    title: "NGO & Community Support",
    subtitle: "Free helpline-linked counseling & community centers",
    icon: HeartHandshake,
  },
];

const CATEGORY_BADGES = {
  government_hospital: "Government",
  medical_college: "Medical College",
  ngo: "NGO",
  private_hospital: "Private",
};

export default function CareAndBookingPanel({
  api,
  services,
  sessionId,
  patientAlias,
  language,
  prefs,
  onUpdatePref,
  onOpenEscalation,
  onAppointmentCreated,
  onOpenSafeBridge,
  onAvatarGesture,
}) {
  const [providers, setProviders] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [maxFee, setMaxFee] = useState("250");
  const [maxWait, setMaxWait] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [langFilter, setLangFilter] = useState("");
  const [modeFilter, setModeFilter] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [selectedProviderId, setSelectedProviderId] = useState(null);
  const [selectedModeMap, setSelectedModeMap] = useState({});
  const [selectedSlotMap, setSelectedSlotMap] = useState({});
  const [bookingResult, setBookingResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadCare = useCallback(async () => {
    if (!services?.healthcare?.available) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const [provRes, apptRes] = await Promise.all([
        api.getProviders({
          category,
          max_fee: maxFee === "" ? null : Number(maxFee),
          max_wait_days: maxWait === "" ? null : Number(maxWait),
          city: cityFilter.trim() || null,
          language: langFilter || null,
          mode: modeFilter || null,
          q: searchQuery.trim() || null,
        }),
        api.listAppointments(sessionId),
      ]);
      setProviders(provRes.providers || []);
      setAppointments(apptRes.appointments || []);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }, [
    api,
    services?.healthcare?.available,
    category,
    maxFee,
    maxWait,
    cityFilter,
    langFilter,
    modeFilter,
    searchQuery,
    sessionId,
  ]);

  useEffect(() => {
    loadCare();
  }, [loadCare]);

  const handleBookSimulated = async (provider) => {
    setLoading(true);
    setErrorMsg("");
    setSelectedProviderId(provider.provider_id);
    try {
      const preferredMode =
        selectedModeMap[provider.provider_id] ||
        (provider.consultation_modes?.includes("telehealth")
          ? "telehealth"
          : provider.consultation_modes?.[0] || "in_person");
      const preferredSlot =
        selectedSlotMap[provider.provider_id] || provider.available_slots?.[0] || null;
      const summaryNote = [
        symptoms || "Supportive consultation requested",
        preferredSlot ? `Preferred slot: ${preferredSlot}` : null,
      ]
        .filter(Boolean)
        .join(" • ");

      const appt = await api.createAppointment({
        session_id: sessionId,
        patient_id: patientAlias || "anonymous_local",
        provider_id: provider.provider_id,
        consultation_mode: preferredMode,
        budget_max_inr: maxFee === "" ? null : Number(maxFee),
        symptoms_summary: summaryNote,
        difficulty_trend: "stable",
        language,
      });
      setBookingResult(appt);
      onAvatarGesture?.("nodding", 2200);
      await loadCare();
      onAppointmentCreated?.(appt);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReportWorsening = async (appointmentId) => {
    setLoading(true);
    setErrorMsg("");
    onAvatarGesture?.("serious_attentive", 4000);
    try {
      const updated = await api.updateAppointment(appointmentId, {
        difficulty_trend: "worsening",
        budget_max_inr: maxFee === "" ? 250 : Number(maxFee),
      });
      setBookingResult(updated);
      await loadCare();
      if (updated.escalation_required) {
        onOpenEscalation(
          updated.helpline_resources,
          "Worsening difficulties reported — faster affordable alternatives and Tele-MANAS (14416) are ready below."
        );
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Real backend-derived 6-step Care Journey
  const hasAppointments = appointments.length > 0 || Boolean(bookingResult);
  const hasSafeBridge =
    Boolean(bookingResult?.safebridge_plan_id) ||
    appointments.some((a) => Boolean(a.safebridge_plan_id));

  const journeySteps = useMemo(
    () => [
      { id: "discover", label: "Care Discovery", done: providers.length > 0 || hasAppointments },
      {
        id: "select",
        label: "Provider Selection",
        done: Boolean(selectedProviderId) || hasAppointments,
      },
      { id: "book", label: "Appointment Booking", done: hasAppointments },
      { id: "safebridge", label: "SafeBridge Support", done: hasSafeBridge },
      { id: "consult", label: "Professional Consultation", done: false },
      { id: "followup", label: "Follow-up", done: false },
    ],
    [providers.length, selectedProviderId, hasAppointments, hasSafeBridge]
  );

  if (!services?.healthcare?.available) {
    return (
      <div className="aura-care-lounge rounded-3xl p-6 sm:p-8 space-y-5">
        <CareLoungeBanner
          use3D={prefs?.careLounge3D !== false}
          onToggle3D={(next) => onUpdatePref?.({ careLounge3D: next })}
          reducedMotion={prefs?.reducedMotion}
          onOpenEscalation={onOpenEscalation}
        />
        <div className="aura-care-card rounded-2xl border border-amber-300 bg-amber-50/90 p-5 text-slate-800">
          <div className="flex items-center gap-3 text-amber-900">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="text-base font-semibold">
              Healthcare &amp; SafeBridge Backend Offline (Port 8003)
            </h3>
          </div>
          <p className="mt-2 text-sm text-slate-700">
            Start Tarun’s Healthcare Backend (<code>127.0.0.1:8003</code> or unified{" "}
            <code>127.0.0.1:8000</code>) to search simulated providers, review appointment slots,
            and manage SafeBridge support. AURA never fabricates provider listings or bookings.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="aura-care-lounge rounded-3xl p-4 sm:p-7 space-y-6">
      {/* Welcoming Healthcare Lounge Header */}
      <CareLoungeBanner
        use3D={prefs?.careLounge3D !== false}
        onToggle3D={(next) => onUpdatePref?.({ careLounge3D: next })}
        reducedMotion={prefs?.reducedMotion}
        onOpenEscalation={onOpenEscalation}
      />

      {/* Simulated Prototype Notice */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-800/15 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-950">
        <span>
          <strong>SIMULATED PROTOTYPE DIRECTORY:</strong> Consultation fees, wait times, and slots
          are realistic demonstration placeholders — never real hospital bookings.
        </span>
      </div>

      {/* Patient Care Journey Visual Timeline */}
      <div className="aura-care-card rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between text-xs font-semibold text-emerald-900">
          <span>Your Patient Care Journey (Live Backend Status)</span>
          <span className="text-[11px] font-normal text-slate-500">
            Progress reflects real recorded session actions
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {journeySteps.map((step, idx) => (
            <div
              key={step.id}
              className={`rounded-xl border px-3 py-2.5 text-xs transition ${
                step.done
                  ? "border-emerald-600/35 bg-emerald-50 text-emerald-950"
                  : "border-slate-200 bg-slate-50/70 text-slate-500"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px]">0{idx + 1}</span>
                {step.done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                ) : (
                  <ArrowRight className="h-3 w-3 text-slate-400" />
                )}
              </div>
              <div className="mt-1 font-medium leading-snug">{step.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive 4 Healthcare Category Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORY_CARDS.map((card) => {
          const Icon = card.icon;
          const active = category === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setCategory(active ? "" : card.key)}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-emerald-700 bg-emerald-50 shadow-sm ring-1 ring-emerald-700/20"
                  : "border-emerald-900/10 bg-white/95 hover:border-emerald-600/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-semibold text-emerald-800">{card.label}</span>
              </div>
              <h3 className="mt-2.5 text-sm font-semibold text-slate-900">{card.title}</h3>
              <p className="mt-1 text-xs text-slate-600">{card.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Healthcare Search Bar & Expandable Filters */}
      <div className="aura-care-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clinics, cities, or support focus (e.g., Bengaluru, anxiety, sleep)..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setCategory("")}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
              category === ""
                ? "bg-emerald-800 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            All Providers
          </button>

          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-800/20 bg-emerald-50/80 px-3.5 py-2 text-xs font-medium text-emerald-950 hover:bg-emerald-100"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {filtersOpen ? "Hide Filters" : "Expand Filters"}
          </button>
        </div>

        {/* Always-accessible compact Budget & Wait filters + expandable full filter drawer */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700">
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-900">
            <Filter className="h-3.5 w-3.5" /> Quick Filters:
          </span>

          <label className="inline-flex items-center gap-1.5">
            <span className="text-slate-600">Max Budget:</span>
            <select
              aria-label="Max Budget"
              value={maxFee}
              onChange={(e) => setMaxFee(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
            >
              <option value="0">Free (₹0)</option>
              <option value="100">Up to ₹100</option>
              <option value="250">Up to ₹250</option>
              <option value="1000">Up to ₹1,000</option>
              <option value="">Any Budget</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-1.5">
            <span className="text-slate-600">Max Wait:</span>
            <select
              aria-label="Max Wait"
              value={maxWait}
              onChange={(e) => setMaxWait(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
            >
              <option value="">Any Wait</option>
              <option value="3">Within 3 days</option>
              <option value="10">Within 10 days</option>
              <option value="20">Within 20 days</option>
            </select>
          </label>
        </div>

        {filtersOpen && (
          <div className="grid gap-3 border-t border-slate-200/80 pt-3 sm:grid-cols-3 text-xs">
            <div>
              <label className="flex items-center gap-1 text-slate-600">
                <MapPin className="h-3.5 w-3.5" /> Location / City
              </label>
              <input
                type="text"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                placeholder="e.g., Bengaluru, Delhi, Pune"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
              />
            </div>

            <div>
              <label className="flex items-center gap-1 text-slate-600">
                <Languages className="h-3.5 w-3.5" /> Spoken Language
              </label>
              <select
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
              >
                <option value="">Any Language</option>
                <option value="en">English (en)</option>
                <option value="hi">Hindi (hi)</option>
                <option value="kn">Kannada (kn)</option>
                <option value="te">Telugu (te)</option>
                <option value="ta">Tamil (ta)</option>
              </select>
            </div>

            <div>
              <label className="text-slate-600">Consultation Mode</label>
              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
              >
                <option value="">Any Mode</option>
                <option value="telehealth">Online / Telehealth</option>
                <option value="in_person">In-Person Visit</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
          </div>
        )}

        <div>
          <input
            type="text"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Optional note for booking (e.g., trouble sleeping, overwhelm before exams)"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      {errorMsg ? (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900">
          {errorMsg}
        </div>
      ) : null}

      {/* Latest Confirmed Simulated Booking + SafeBridge Activation + Alternatives */}
      {bookingResult ? (
        <motion.div
          initial={prefs?.reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-emerald-600/30 bg-emerald-50/95 p-5 text-slate-900 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-950">
              <CalendarCheck className="h-5 w-5 text-emerald-700" />
              Simulated Booking {bookingResult.confirmation_code}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-200/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-950">
                SIMULATED • Wait {bookingResult.waiting_period_days} days
              </span>
              {bookingResult.safebridge_plan_id ? (
                <button
                  type="button"
                  onClick={() => onOpenSafeBridge?.()}
                  className="rounded-full bg-emerald-800 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                >
                  Open SafeBridge Plan →
                </button>
              ) : null}
            </div>
          </div>

          <p className="mt-1.5 text-xs text-slate-700">
            {bookingResult.provider?.name} • Scheduled {bookingResult.scheduled_date} (
            {bookingResult.consultation_mode}) • SafeBridge Plan{" "}
            <span className="font-mono font-semibold text-emerald-900">
              {bookingResult.safebridge_plan_id}
            </span>
          </p>

          {bookingResult.alternative_affordable_care?.length > 0 ? (
            <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <ShieldAlert className="h-4 w-4" />
                Earlier Affordable Care Alternatives (Reassessed for Worsening Difficulties)
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {bookingResult.alternative_affordable_care.map((alt) => (
                  <div
                    key={alt.provider_id}
                    className="rounded-lg border border-amber-200 bg-white p-2.5 text-xs"
                  >
                    <div className="font-semibold text-slate-900">{alt.name}</div>
                    <div className="mt-1 text-emerald-800">
                      ₹{alt.fee_inr} (Simulated) • {alt.next_available_days}d wait
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </motion.div>
      ) : null}

      {/* Upcoming Session Appointments */}
      {appointments.length > 0 ? (
        <div className="aura-care-card rounded-2xl p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Your Session Appointments (Simulated)
          </h3>
          <div className="mt-3 space-y-2">
            {appointments.map((a) => (
              <div
                key={a.appointment_id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#faf8f4] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-900">{a.provider?.name}</span>
                  <span className="ml-2 font-mono font-medium text-emerald-800">
                    {a.confirmation_code}
                  </span>
                  <div className="text-slate-600">
                    {a.scheduled_date} • {a.waiting_period_days}d wait • Trend:{" "}
                    {a.difficulty_trend}
                  </div>
                </div>
                {a.difficulty_trend !== "worsening" ? (
                  <button
                    type="button"
                    onClick={() => handleReportWorsening(a.appointment_id)}
                    className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 font-medium text-rose-800 hover:bg-rose-100"
                  >
                    Report Worsening Difficulties
                  </button>
                ) : (
                  <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-medium text-rose-900">
                    Reassessed • Tele-MANAS 14416 Ready
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Provider Discovery Grid (Strictly Backend Fields) */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {providers.map((p) => {
          const activeMode =
            selectedModeMap[p.provider_id] ||
            (p.consultation_modes?.includes("telehealth")
              ? "telehealth"
              : p.consultation_modes?.[0] || "in_person");
          const activeSlot = selectedSlotMap[p.provider_id] || p.available_slots?.[0] || "";

          return (
            <div
              key={p.provider_id}
              className="aura-care-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 transition hover:border-emerald-700/35"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-900">
                    {CATEGORY_BADGES[p.category] || p.category}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    Simulated
                  </span>
                </div>

                <h3 className="mt-2.5 flex items-start gap-2 text-sm font-semibold text-slate-900">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  {p.name}
                </h3>
                <p className="mt-1 text-xs text-slate-600">{p.address}</p>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-800">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <IndianRupee className="h-3.5 w-3.5 text-emerald-700" />
                    ₹{p.fee_inr} (Simulated)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-teal-700" />
                    {p.next_available_days}d wait
                  </span>
                </div>

                <p className="mt-2 text-[11px] text-slate-600">
                  Languages: {p.languages?.join(", ")}
                </p>

                {/* Consultation Mode & Available Slot Selector */}
                <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-slate-500">Mode:</span>
                    {(p.consultation_modes || []).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() =>
                          setSelectedModeMap((prev) => ({ ...prev, [p.provider_id]: mode }))
                        }
                        className={`rounded-md px-2 py-0.5 capitalize transition ${
                          activeMode === mode
                            ? "bg-emerald-800 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {mode.replace("_", " ")}
                      </button>
                    ))}
                  </div>

                  {p.available_slots?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-slate-500">Slots:</span>
                      {p.available_slots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() =>
                            setSelectedSlotMap((prev) => ({ ...prev, [p.provider_id]: slot }))
                          }
                          className={`rounded-md px-2 py-0.5 transition ${
                            activeSlot === slot
                              ? "border border-emerald-700 bg-emerald-50 font-medium text-emerald-950"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleBookSimulated(p)}
                className="mt-4 w-full rounded-xl bg-emerald-800 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                Book Simulated Appointment
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
