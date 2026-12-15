import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "../App";
import AvatarStage from "../components/avatar/AvatarStage";
import { resolveAvatarVisualState, AVATAR_STATES } from "../components/avatar/avatarStates";

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  global.fetch = vi.fn().mockRejectedValue(new Error("offline"));
});

describe("AURA 2.0 3D Experience & Multimodal Enhancements", () => {
  it("resolves all canonical avatar animation states accurately from real app events", () => {
    expect(AVATAR_STATES).toContain("guided_breathing");
    expect(resolveAvatarVisualState({ baseState: "idle", isTyping: true })).toBe("typing");
    expect(resolveAvatarVisualState({ baseState: "listening", isTyping: true })).toBe("listening");
    expect(resolveAvatarVisualState({ baseState: "thinking" })).toBe("thinking");
    expect(resolveAvatarVisualState({ baseState: "speaking" })).toBe("speaking");
    expect(resolveAvatarVisualState({ gestureOverride: "nodding" })).toBe("nodding");
    expect(resolveAvatarVisualState({ gestureOverride: "guided_breathing" })).toBe("guided_breathing");
    expect(resolveAvatarVisualState({ gestureOverride: "task_completed" })).toBe("task_completed");
    expect(resolveAvatarVisualState({ experienceMode: "calm" })).toBe("calm_resting");
    expect(resolveAvatarVisualState({ experienceMode: "night" })).toBe("night_mode");
    expect(resolveAvatarVisualState({ isScreeningActive: true })).toBe("serious_attentive");
    expect(resolveAvatarVisualState({ isEscalationOpen: true })).toBe("serious_attentive");
  });

  it("renders 2D ceramic fallback cleanly when WebGL is unavailable and transitions avatar states", () => {
    const { rerender } = render(<AvatarStage avatarState="idle" />);
    const stage = screen.getByTestId("aura-avatar-stage");
    expect(stage.getAttribute("data-render-mode")).toBe("2d_fallback");
    expect(stage.getAttribute("data-avatar-state")).toBe("idle");
    expect(screen.getByTestId("aura-avatar-2d")).toBeInTheDocument();

    rerender(<AvatarStage avatarState="speaking" experienceMode="standard" />);
    expect(screen.getByTestId("aura-avatar-stage").getAttribute("data-avatar-state")).toBe("speaking");

    rerender(<AvatarStage avatarState="night_mode" experienceMode="night" />);
    expect(screen.getByTestId("aura-avatar-stage").getAttribute("data-avatar-state")).toBe("night_mode");
  });

  it("transitions avatar to typing state when typing in bottom composer and supports Calm, Focus, and Night modes", async () => {
    const { container } = render(<App />);

    // Typing triggers avatar 'typing' state
    const input = screen.getByPlaceholderText(/Share what feels heavy/i);
    fireEvent.change(input, { target: { value: "Organizing my exam week" } });
    expect(screen.getByTestId("aura-avatar-stage").getAttribute("data-avatar-state")).toBe("typing");

    // Switching Experience Modes updates avatar resting/ambient posture cleanly
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.click(screen.getByText("Calm Mode"));
    expect(screen.getByTestId("aura-avatar-stage").getAttribute("data-avatar-state")).toBe("calm_resting");

    fireEvent.click(screen.getByText("Night Mode"));
    expect(screen.getByTestId("aura-avatar-stage").getAttribute("data-avatar-state")).toBe("night_mode");
    expect(container.firstChild.className).toContain("aura-night-dim");

    fireEvent.click(screen.getByText("Focus Mode"));
    expect(screen.getByText(/Contextual Quick Actions/i)).toBeInTheDocument();
  });

  it("enables reduced motion mode and avatar toggle via Settings & Privacy", async () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByText("Settings & Privacy"));
    expect(screen.getByText(/Companion Display, Performance/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText("Standard"));
    expect(screen.getByText("Reduced")).toBeInTheDocument();
    expect(container.firstChild.className).toContain("aura-reduced-motion");

    // Disable Avatar cleanly
    fireEvent.click(screen.getByText("Enabled"));
    expect(screen.getByText("Hidden")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Home / Sanctuary"));
    expect(screen.getByTestId("aura-avatar-disabled")).toBeInTheDocument();
  });

  it("wires AURA Care search and expandable filters directly to backend provider parameters", async () => {
    const mockJson = (data, status = 200) =>
      Promise.resolve({
        ok: status >= 200 && status < 300,
        status,
        headers: { get: () => "application/json" },
        json: () => Promise.resolve(data),
      });

    global.fetch = vi.fn((url) => {
      if (url.startsWith("http://127.0.0.1:8003/health")) return mockJson({ status: "ok", service: "healthcare" });
      if (url.includes("/api/appointments")) return mockJson({ count: 0, appointments: [] });
      if (url.includes("/api/providers")) {
        return mockJson({
          count: 1,
          is_simulated: true,
          providers: [
            {
              provider_id: "prov_govt_nimhans",
              name: "NIMHANS Outpatient Psychiatry Clinic (Simulated)",
              category: "government_hospital",
              city: "Bengaluru",
              address: "Hosur Road (Simulated Entry)",
              fee_inr: 20,
              next_available_days: 10,
              available_slots: ["09:30 AM", "11:15 AM"],
              consultation_modes: ["in_person", "telehealth"],
              languages: ["en", "kn"],
              is_simulated: true,
            },
          ],
        });
      }
      return Promise.reject(new Error("offline"));
    });

    render(<App />);
    await waitFor(() => expect(screen.getByText("1/3 Online")).toBeInTheDocument());

    fireEvent.click(screen.getByText("Care & Booking"));
    await waitFor(() => expect(screen.getByText("Your journey to better care.")).toBeInTheDocument());
    expect(screen.getByTestId("care-lounge-2d")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Expand Filters"));
    const searchInput = screen.getByPlaceholderText(/Search clinics, cities/i);
    fireEvent.change(searchInput, { target: { value: "Bengaluru" } });

    await waitFor(() => {
      const providerCalls = global.fetch.mock.calls.filter(([u]) => u.includes("/api/providers"));
      expect(providerCalls.some(([u]) => u.includes("q=Bengaluru"))).toBe(true);
    });
  });

  it("handles navigation across Conversations workspace and retains session continuity", () => {
    render(<App />);
    fireEvent.click(screen.getByText("Conversations"));
    expect(screen.getByText("Multimodal Conversations")).toBeInTheDocument();
    expect(screen.getByText("Anonymous Sessions")).toBeInTheDocument();
  });
});
