import React from "react";
import AuthorSignature from "./AuthorSignature";

interface MainScreenProps {
  onNavigateTraffic: () => void;
  onNavigatePilotQueue: () => void;
  defaultView: "traffic" | "pilot-queue" | null;
  onClearDefaultView: () => void;
}

export const MainScreen: React.FC<MainScreenProps> = ({
  onNavigateTraffic,
  onNavigatePilotQueue,
  defaultView,
  onClearDefaultView,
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

        {defaultView && (
          <div className="w-full max-w-[22rem] mt-2 px-3.5 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-center justify-between gap-2">
            <span>
              Açılış ekranı:{" "}
              <strong>
                {defaultView === "traffic" ? "Anlık Gemi Sayıları" : "Pilotlu Gemi Sıralaması"}
              </strong>
            </span>
            <button
              type="button"
              onClick={onClearDefaultView}
              className="text-xs font-semibold text-amber-900 underline hover:text-amber-700 cursor-pointer shrink-0"
            >
              Kaldır
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default React.memo(MainScreen);
