import React, { useState, useEffect } from "react";
import MainScreen from "./components/MainScreen";
import RealTimeTrafficView from "./components/RealTimeTrafficView";
import PilotQueueView from "./components/PilotQueueView";

type CurrentView = "main" | "traffic" | "pilot-queue";

const App: React.FC = () => {
  const [view, setView] = useState<CurrentView>(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash === "traffic" || hash === "pilot-queue") return hash;
    return "main";
  });

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === "traffic" || hash === "pilot-queue") {
        setView(hash);
      } else {
        setView("main");
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigateTo = (newView: CurrentView) => {
    setView(newView);
    window.location.hash = newView === "main" ? "" : newView;
  };

  if (view === "traffic") {
    return <RealTimeTrafficView onBack={() => navigateTo("main")} />;
  }

  if (view === "pilot-queue") {
    return <PilotQueueView onBack={() => navigateTo("main")} />;
  }

  return (
    <MainScreen
      onNavigateTraffic={() => navigateTo("traffic")}
      onNavigatePilotQueue={() => navigateTo("pilot-queue")}
    />
  );
};

export default React.memo(App);
