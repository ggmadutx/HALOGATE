import "@testing-library/jest-dom";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Mock global window.fetch
global.fetch = vi.fn().mockImplementation((url: string) => {
  let data: any = {};
  
  if (url.includes("/api/user/preferences")) {
    data = {
      favorites: [],
      recent: [],
      welcomeBannerDismissed: false,
      quickStartTasks: {},
      expandedDomains: [],
    };
  } else if (url.includes("/api/mission-control/focus")) {
    data = {
      todayFocus: "Complete privacy framework setup",
      completed: false,
    };
  } else if (url.includes("/api/mission-control/health")) {
    data = {
      score: 85,
      status: "good",
    };
  } else if (url.includes("/api/mission-control/feature-stats")) {
    data = {
      totalLogins: 42,
      activeModules: 5,
    };
  } else {
    data = [];
  }
  
  return Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(JSON.stringify(data)),
  } as Response);
});

// Automatically cleanup DOM after each test
afterEach(() => {
  cleanup();
});

