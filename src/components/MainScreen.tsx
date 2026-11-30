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
    <div className="min-h-screen bg-[#f9fafb]">
      <header className="bg-[#1f2937] text-white pt-9 px-4 pb-4 relative">
        <div className="absolute top-2 right-3.5">
          <AuthorSignature className="text-slate-300" />
        </div>
        <h1 className="text-lg font-semibold text-center">
          İstanbul Boğazı Trafik Bilgilendirme Ekranı
        </h1>
      </header>

      <main className="p-4 flex flex-col gap-4 items-center mt-10">
        <button
          type="button"
          onClick={onNavigateTraffic}
          className="w-full max-w-[22rem] min-h-12 bg-[#059669] hover:bg-[#047857] text-white p-4 rounded-lg border-0 flex items-center justify-center gap-2 text-base font-semibold cursor-pointer shadow transition-colors"
        >
          <span aria-hidden="true">🚢 📊</span>
          <span>ANLIK GEMİ SAYILARI</span>
        </button>

        <button
          type="button"
          onClick={onNavigatePilotQueue}
          className="w-full max-w-[22rem] min-h-12 bg-[#2563eb] hover:bg-[#1d4ed8] text-white p-4 rounded-lg border-0 flex items-center justify-center gap-2 text-base font-semibold cursor-pointer shadow transition-colors"
        >
          <span aria-hidden="true">🇵🇱</span>
          <span>Pilotlu Gemi Sıralaması</span>
        </button>
      </main>
    </div>
  );
};

export default React.memo(MainScreen);
