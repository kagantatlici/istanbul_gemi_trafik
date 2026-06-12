import React, { useCallback } from "react";

const MainScreen: React.FC = () => {
  const openExternalLink = useCallback((url: string) => {
    window.open(url, "_blank");
  }, []);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <header style={{ backgroundColor: "#1f2937", color: "white", padding: "16px" }}>
        <h1 style={{ fontSize: "18px", fontWeight: "600", textAlign: "center" }}>İstanbul Boğazı 3. Vardiya Bilgilendirme Ekranı</h1>
      </header>
      <main style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "16px", alignItems: "center", marginTop: "40px" }}>
        <button 
          onClick={() => openExternalLink("https://gemi-trafik-2025.vercel.app/")} 
          style={{ width: "100%", maxWidth: "350px", backgroundColor: "#059669", color: "white", padding: "16px", borderRadius: "8px", border: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", fontSize: "16px", fontWeight: "600", cursor: "pointer", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)" }}
        >
          🚢 📊 ANLIK GEMİ SAYILARI
        </button>
        <button 
          onClick={() => openExternalLink("https://pilot-sira.vercel.app/")} 
          style={{ width: "100%", maxWidth: "350px", backgroundColor: "#2563eb", color: "white", padding: "16px", borderRadius: "8px", border: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", fontSize: "16px", fontWeight: "600", cursor: "pointer", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)" }}
        >
          🇵🇱 Pilotlu Gemi Sıralaması
        </button>
      </main>
    </div>
  );
};

export default MainScreen;
