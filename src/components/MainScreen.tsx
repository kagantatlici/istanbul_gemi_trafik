import React from "react";
import AuthorSignature from "./AuthorSignature";

interface MainScreenProps {
  onNavigateTraffic: () => void;
  onNavigatePilotQueue: () => void;
}

export const MainScreen: React.FC<MainScreenProps> = ({
  onNavigateTraffic,
  onNavigatePilotQueue,
}) => {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <div>
        {/* Header */}
        <header
          style={{
            backgroundColor: "#1f2937",
            color: "white",
            padding: "34px 16px 16px",
            position: "relative",
          }}
        >
          <div style={{ position: "absolute", top: "8px", right: "14px" }}>
            <AuthorSignature className="text-slate-300" />
          </div>
          <h1 style={{ fontSize: "18px", fontWeight: "600", textAlign: "center" }}>
            İstanbul Boğazı Trafik Bilgilendirme Ekranı
          </h1>
        </header>

        {/* Main Buttons */}
        <main
          style={{
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            alignItems: "center",
            marginTop: "40px",
          }}
        >
          {/* Button 1: Anlık Gemi Sayıları */}
          <button
            onClick={onNavigateTraffic}
            style={{
              width: "100%",
              maxWidth: "350px",
              backgroundColor: "#059669",
              color: "white",
              padding: "16px",
              borderRadius: "8px",
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              boxShadow:
                "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
              transition: "all 0.2s ease",
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#047857")}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#059669")}
          >
            🚢 📊 ANLIK GEMİ SAYILARI
          </button>

          {/* Button 2: Pilotlu Gemi Sıralaması */}
          <button
            onClick={onNavigatePilotQueue}
            style={{
              width: "100%",
              maxWidth: "350px",
              backgroundColor: "#2563eb",
              color: "white",
              padding: "16px",
              borderRadius: "8px",
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              boxShadow:
                "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
              transition: "all 0.2s ease",
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#1d4ed8")}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#2563eb")}
          >
            🇵🇱 Pilotlu Gemi Sıralaması
          </button>
        </main>
      </div>
    </div>
  );
};

export default React.memo(MainScreen);
