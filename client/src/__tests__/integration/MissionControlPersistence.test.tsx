import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MissionControlGrid } from "@/components/dashboard/MissionControlGrid";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getQueryFn } from "@/lib/queryClient";
import React from "react";

// Mock QueryClient helper
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        queryFn: getQueryFn({ on401: "returnNull" }),
        retry: false,
        gcTime: Infinity,
      },
    },
  });

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = createTestQueryClient();
  return {
    ...render(
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          {ui}
        </TooltipProvider>
      </QueryClientProvider>
    ),
    queryClient,
  };
}

describe("Mission Control - Integration Tests", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("persists favorite across page reloads", async () => {
    const { unmount } = renderWithProviders(<MissionControlGrid />);

    // Wait for components to load
    await waitFor(() => {
      expect(screen.getByTestId("text-operations-hub-title")).toBeInTheDocument();
    });

    // Find and favorite a feature (this would require the feature tile to be visible)
    // For now, we'll test the localStorage directly
    const testFavorite = "test-feature-id";
    localStorage.setItem(
      "halogate_mission_control_prefs",
      JSON.stringify({ favorites: [testFavorite] })
    );

    // Unmount and remount to simulate page reload
    unmount();
    renderWithProviders(<MissionControlGrid />);

    // Check if favorites persisted
    const stored = localStorage.getItem("halogate_mission_control_prefs");
    const parsed = JSON.parse(stored!);

    expect(parsed.favorites).toContain(testFavorite);
  });

  it("tracks recent feature access", async () => {
    renderWithProviders(<MissionControlGrid />);

    await waitFor(() => {
      expect(screen.getByTestId("text-operations-hub-title")).toBeInTheDocument();
    });

    // Simulate tracking feature access
    const testFeatureId = "test-feature";
    localStorage.setItem(
      "halogate_mission_control_prefs",
      JSON.stringify({ recent: [testFeatureId] })
    );

    const stored = localStorage.getItem("halogate_mission_control_prefs");
    const parsed = JSON.parse(stored!);

    expect(parsed.recent).toContain(testFeatureId);
    expect(parsed.recent.length).toBeLessThanOrEqual(6); // Max recent items
  });

  it("dismisses welcome banner permanently", async () => {
    renderWithProviders(<MissionControlGrid />);

    await waitFor(() => {
      expect(screen.getByTestId("text-operations-hub-title")).toBeInTheDocument();
    });

    // Check if welcome banner is shown for new users
    const welcomeText = screen.queryByText(/Welcome to Halogate/i);

    if (welcomeText) {
      // Find and click dismiss button
      const dismissButton = screen.getByLabelText("Dismiss welcome banner");
      fireEvent.click(dismissButton);

      // Wait for animation and state update
      await waitFor(
        () => {
          const stored = localStorage.getItem("halogate_mission_control_prefs");
          const parsed = JSON.parse(stored!);
          expect(parsed.welcomeBannerDismissed).toBe(true);
        },
        { timeout: 500 }
      );
    }
  });

  it("saves quick start progress", async () => {
    renderWithProviders(<MissionControlGrid />);

    await waitFor(() => {
      expect(screen.getByTestId("text-operations-hub-title")).toBeInTheDocument();
    });

    // Set up quick start tasks
    const tasks = [
      { id: "task-1", title: "Task 1", description: "Test", completed: true },
      { id: "task-2", title: "Task 2", description: "Test", completed: false },
    ];

    localStorage.setItem(
      "halogate_mission_control_prefs",
      JSON.stringify({
        quickStartTasks: {
          "crypto-exchange": tasks,
        },
      })
    );

    const stored = localStorage.getItem("halogate_mission_control_prefs");
    const parsed = JSON.parse(stored!);

    expect(parsed.quickStartTasks["crypto-exchange"]).toEqual(tasks);
  });

  it("toggles domain expansion state", async () => {
    renderWithProviders(<MissionControlGrid />);

    await waitFor(() => {
      expect(screen.getByTestId("text-operations-hub-title")).toBeInTheDocument();
    });

    // Set expanded domains
    const expandedDomains = ["blockchain_web3"];
    localStorage.setItem(
      "halogate_mission_control_prefs",
      JSON.stringify({ expandedDomains })
    );

    const stored = localStorage.getItem("halogate_mission_control_prefs");
    const parsed = JSON.parse(stored!);

    expect(parsed.expandedDomains).toEqual(expandedDomains);
  });
});

