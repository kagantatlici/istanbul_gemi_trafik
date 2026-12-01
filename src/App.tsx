import React, { useState, useEffect } from "react";
import MainScreen from "./components/MainScreen";
import RealTimeTrafficView from "./components/RealTimeTrafficView";
import PilotQueueView from "./components/PilotQueueView";

type CurrentView = "main" | "traffic" | "pilot-queue";
type DefaultView = "traffic" | "pilot-queue";

const STORAGE_KEY = "istanbul_default_view";

const VIEW_PATHS: Record<CurrentView, string> = {
  main: "/",
  traffic: "/trafik",
  "pilot-queue": "/pilot-sira",
};

const VIEW_TITLES: Record<CurrentView, { title: string; appTitle: string }> = {
  main: { title: "İstanbul Boğazı Trafik", appTitle: "İstanbul Boğazı" },
  traffic: { title: "İstanbul Anlık Trafik", appTitle: "İstanbul Trafik" },
  "pilot-queue": { title: "İstanbul Pilot Sırası", appTitle: "İstanbul Pilot" },
};

function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

function parseViewFromLocation(
  pathname: string,
  hash: string
): { view: CurrentView; fromLegacyHash: boolean } {
  const path = normalizePath(pathname);
  if (path === "/trafik") {
    return { view: "traffic", fromLegacyHash: false };
  }
  if (path === "/pilot-sira") {
    return { view: "pilot-queue", fromLegacyHash: false };
  }

  const normalizedHash = hash.replace(/^#/, "");
  if (normalizedHash === "traffic" || normalizedHash === "trafik") {
    return { view: "traffic", fromLegacyHash: true };
  }
  if (normalizedHash === "pilot-queue" || normalizedHash === "pilot-sira") {
    return { view: "pilot-queue", fromLegacyHash: true };
  }

  return { view: "main", fromLegacyHash: false };
}

function readDefaultView(): DefaultView | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "trafik") return "traffic";
    if (saved === "pilot-sira") return "pilot-queue";
  } catch {
    // Ignore storage access errors in restricted browser contexts.
  }
  return null;
}

function writeDefaultView(value: DefaultView | null): void {
  try {
    if (value === null) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, value === "traffic" ? "trafik" : "pilot-sira");
    }
  } catch {
    // Ignore storage access errors in restricted browser contexts.
  }
}

function resolveInitialView(): CurrentView {
  const parsed = parseViewFromLocation(window.location.pathname, window.location.hash);
  if (parsed.view !== "main") {
    return parsed.view;
  }
  return readDefaultView() ?? "main";
}

const App: React.FC = () => {
  const [defaultView, setDefaultView] = useState<DefaultView | null>(() => readDefaultView());
  const [view, setView] = useState<CurrentView>(() => resolveInitialView());

  useEffect(() => {
    const initialTarget = VIEW_PATHS[resolveInitialView()];
    if (normalizePath(window.location.pathname) !== initialTarget || window.location.hash) {
      window.history.replaceState(null, "", initialTarget);
    }
  }, []);

  useEffect(() => {
    const handleLocationChange = () => {
      const parsed = parseViewFromLocation(window.location.pathname, window.location.hash);
      if (parsed.fromLegacyHash) {
        window.history.replaceState(null, "", VIEW_PATHS[parsed.view]);
      }
      setView(parsed.view);
    };

    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);
    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
    };
  }, []);

  useEffect(() => {
    const { title, appTitle } = VIEW_TITLES[view];
    document.title = title;
    document
      .querySelector('meta[name="apple-mobile-web-app-title"]')
      ?.setAttribute("content", appTitle);
  }, [view]);

  const navigateTo = (newView: CurrentView) => {
    const targetPath = VIEW_PATHS[newView];
    if (normalizePath(window.location.pathname) !== targetPath || window.location.hash) {
      window.history.pushState(null, "", targetPath);
    }
    setView(newView);
  };

  const handleToggleDefaultView = (target: DefaultView) => {
    const next: DefaultView | null = defaultView === target ? null : target;
    writeDefaultView(next);
    setDefaultView(next);
  };

  const handleClearDefaultView = () => {
    writeDefaultView(null);
    setDefaultView(null);
  };

  if (view === "traffic") {
    return (
      <RealTimeTrafficView
        onBack={() => navigateTo("main")}
        isDefaultView={defaultView === "traffic"}
        onToggleDefaultView={() => handleToggleDefaultView("traffic")}
      />
    );
  }

  if (view === "pilot-queue") {
    return (
      <PilotQueueView
        onBack={() => navigateTo("main")}
        isDefaultView={defaultView === "pilot-queue"}
        onToggleDefaultView={() => handleToggleDefaultView("pilot-queue")}
      />
    );
  }

  return (
    <MainScreen
      onNavigateTraffic={() => navigateTo("traffic")}
      onNavigatePilotQueue={() => navigateTo("pilot-queue")}
      defaultView={defaultView}
      onClearDefaultView={handleClearDefaultView}
    />
  );
};

export default React.memo(App);
