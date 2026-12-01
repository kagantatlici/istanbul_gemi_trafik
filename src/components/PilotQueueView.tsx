import React, { useState, useEffect, useCallback, useId } from "react";
import { ArrowLeft, RefreshCw, Anchor, AlertCircle, Info, Pin } from "lucide-react";
import Header from "./Header";
import { ShipData, PilotQueueResponse, fetchIstanbulPilotQueue } from "../services/kegmService";

interface PilotQueueViewProps {
  onBack: () => void;
  isDefaultView: boolean;
  onToggleDefaultView: () => void;
}

const MONTH_NAMES = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
];

function parsePlanParts(planText: string) {
  const s = String(planText || "").replace(/PLAN\.?\s*GEÇİŞ/i, "").trim();
  const m = s.match(/(\d{1,2})\.(\d{1,2})\.(\d{2,4})\s+(\d{2}):(\d{2})/);
  if (!m) return null;
  let year = parseInt(m[3], 10);
  if (year < 100) year += 2000;
  const monthIndex = Math.max(1, parseInt(m[2], 10)) - 1;
  return {
    text: s,
    day: parseInt(m[1], 10),
    monthIndex,
    monthName: MONTH_NAMES[monthIndex],
    year,
    hour: m[4],
    minute: m[5],
  };
}

function formatPlanTime(planText: string): string {
  const parts = parsePlanParts(planText);
  return parts ? `${parts.hour}:${parts.minute}` : (planText || "").replace(/PLAN\.?\s*GEÇİŞ/i, "").trim();
}

function formatPlanDayLabel(planText: string): string {
  const parts = parsePlanParts(planText);
  return parts ? `${parts.day} ${parts.monthName}` : "";
}

export const PilotQueueView: React.FC<PilotQueueViewProps> = ({
  onBack,
  isDefaultView,
  onToggleDefaultView,
}) => {
  const baseId = useId();

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [queueData, setQueueData] = useState<PilotQueueResponse | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchIstanbulPilotQueue();
      setQueueData(data);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Kılavuzlu gemi sıralaması yüklenirken hata oluştu.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const renderTable = (
    tableKey: string,
    title: string,
    ships: ShipData[],
    accentColor: string = "blue"
  ) => {
    let pilotCounter = 0;
    const firstDay = ships && ships.length > 0 ? formatPlanDayLabel(ships[0].planlama) : "";
    const captionId = `${baseId}-caption-${tableKey}`;

    return (
      <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden mb-6">
        <div className="bg-slate-800 text-white px-3 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between gap-3 border-b border-slate-700 flex-wrap">
          <div className="flex items-center gap-2">
            <Anchor
              className={`w-5 h-5 shrink-0 ${accentColor === "blue" ? "text-sky-400" : "text-emerald-400"}`}
              aria-hidden="true"
            />
            <h2 className="font-bold text-sm sm:text-base">
              {title} {firstDay && <span className="text-xs text-slate-300 font-normal">({firstDay})</span>}
            </h2>
          </div>
          <span className="text-xs bg-slate-700 text-slate-200 px-2.5 py-0.5 rounded-full font-semibold">
            {ships.filter((s) => s.kilavuz).length} Kılavuzlu / {ships.length} Toplam
          </span>
        </div>

        <div tabIndex={0} role="region" aria-labelledby={captionId} className="table-wrapper">
          <table className="responsive-table pilot-table w-full text-left text-xs">
            <caption id={captionId} className="visually-hidden">
              {title}
            </caption>
            <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th scope="col" className="py-2 px-2 sm:py-2.5 sm:px-3 text-center whitespace-nowrap sm:w-16">No</th>
                <th scope="col" className="py-2 px-2 sm:py-2.5 sm:px-4 whitespace-nowrap sm:w-24">Zaman</th>
                <th scope="col" className="py-2 px-2 sm:py-2.5 sm:px-4 whitespace-nowrap">Gemi Adı</th>
                <th scope="col" className="py-2 px-2 sm:py-2.5 sm:px-4 text-right whitespace-nowrap sm:w-20">
                  <span className="sm:hidden">Boy</span>
                  <span className="hidden sm:inline">Boy (m)</span>
                </th>
                <th scope="col" className="py-2 px-2 sm:py-2.5 sm:px-4 whitespace-nowrap">Gemi Tipi</th>
              </tr>
            </thead>
            <tbody>
              {(!ships || ships.length === 0) ? (
                <tr className="empty-row">
                  <td colSpan={5} className="py-8 text-center text-slate-500 italic">
                    Planlı gemi bulunamadı.
                  </td>
                </tr>
              ) : (
                ships.map((ship, index) => {
                  const isPilotlu = !!ship.kilavuz;
                  if (isPilotlu) pilotCounter++;

                  return (
                    <tr
                      key={index}
                      className={`hover:bg-slate-50 transition-colors ${
                        isPilotlu ? "is-pilot bg-blue-50/40 font-semibold text-slate-900" : "bg-white text-slate-600"
                      }`}
                    >
                      {/* No */}
                      <td className="py-2 px-2 sm:py-2.5 sm:px-3 text-center whitespace-nowrap align-middle">
                        {isPilotlu ? (
                          <span className="w-5 h-5 sm:w-6 sm:h-6 inline-flex items-center justify-center bg-blue-600 text-white rounded-full text-xs font-bold shadow-sm">
                            {pilotCounter}
                          </span>
                        ) : (
                          <span className="text-slate-400 font-bold text-sm">-</span>
                        )}
                      </td>

                      {/* Zaman */}
                      <td className="py-2 px-2 sm:py-2.5 sm:px-4 font-mono font-bold text-slate-800 whitespace-nowrap align-middle">
                        {formatPlanTime(ship.planlama)}
                      </td>

                      {/* Gemi Adı */}
                      <th scope="row" className="py-2 px-2 sm:py-2.5 sm:px-4 font-bold text-slate-900 text-left whitespace-nowrap align-middle">
                        {ship.gemiAdi}
                      </th>

                      {/* Boy */}
                      <td className="py-2 px-2 sm:py-2.5 sm:px-4 text-right font-mono font-medium text-slate-700 whitespace-nowrap align-middle">
                        {ship.boy ? Math.round(Number(ship.boy)) : "-"}
                      </td>

                      {/* Tip */}
                      <td className="py-2 px-2 sm:py-2.5 sm:px-4 text-slate-600 font-medium capitalize whitespace-nowrap align-middle">
                        {(ship.gemiTipi || "-").toLowerCase()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-800 pb-12">
      <Header
        title="İstanbul Boğazı Trafik Bilgilendirme Ekranı"
        showHomeButton={true}
        onHomeClick={onBack}
      />

      {/* Action Toolbar */}
      <div className="max-w-5xl w-full mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 min-h-9 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Ana Ekrana Dön
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDefaultView}
            aria-pressed={isDefaultView}
            className={`flex items-center gap-1.5 px-3 py-2 min-h-9 rounded-lg text-xs font-semibold border transition cursor-pointer shrink-0 ${
              isDefaultView
                ? "bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
            title={isDefaultView ? "Varsayılan açılış ekranını kaldır" : "Bu sayfayı varsayılan açılış ekranı yap"}
          >
            <Pin className={`w-3.5 h-3.5 ${isDefaultView ? "fill-amber-500 text-amber-700" : ""}`} aria-hidden="true" />
            <span>{isDefaultView ? "Açılış ekranı" : "Açılış ekranı yap"}</span>
          </button>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            aria-busy={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 min-h-9 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
            title="Listeyi Yenile"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>Yenile</span>
          </button>
        </div>
      </div>

      <main className="max-w-5xl w-full mx-auto px-2 sm:px-4 py-4 sm:py-6 flex-1">
        {/* Update timestamp */}
        <div className="flex items-center justify-end text-xs text-slate-500 mb-3">
          {queueData?.lastUpdate && (
            <span className="font-mono">
              Son Güncelleme: <span className="font-semibold text-slate-700">{new Date(queueData.lastUpdate).toLocaleString("tr-TR")}</span>
            </span>
          )}
        </div>

        {/* Informative Note */}
        <div className="bg-sky-50 border border-sky-200 text-sky-900 rounded-lg px-4 py-2.5 mb-5 text-xs flex items-center gap-2 shadow-sm">
          <Info className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
          <span>
            <strong>Not:</strong> Numaralandırılmış gemiler <strong>Kılavuzlu</strong>, <strong>"-"</strong> işareti olanlar <strong>Kılavuzsuz</strong> gemileri belirtmektedir.
          </span>
        </div>

        {/* Loading Spinner */}
        {loading && !queueData && (
          <div className="py-20 text-center" role="status">
            <RefreshCw className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-3" aria-hidden="true" />
            <p className="text-slate-600 font-semibold text-sm">İstanbul pilot sırası yükleniyor...</p>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div role="alert" className="bg-rose-50 border border-rose-200 rounded-xl p-4 mb-6 text-rose-800 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-bold text-sm">Liste Yüklenemedi</h2>
              <p className="text-xs mt-1">{error}</p>
              <button
                type="button"
                onClick={loadData}
                className="mt-2 text-xs font-semibold bg-rose-600 text-white px-3 py-1.5 rounded hover:bg-rose-700 cursor-pointer"
              >
                Yeniden Dene
              </button>
            </div>
          </div>
        )}

        {queueData && (
          <>
            {/* Kuzeyden (Karadeniz -> Marmara / Türkeli Girişi) */}
            {renderTable(
              "kuzeyden",
              "KUZEYDEN (Karadeniz ➡️ Marmara - Türkeli Girişi)",
              queueData.kuzeyden || [],
              "blue"
            )}

            {/* Güneyden (Marmara -> Karadeniz / Ahırkapı Girişi) */}
            {renderTable(
              "guneyden",
              "GÜNEYDEN (Marmara ➡️ Karadeniz - Ahırkapı Girişi)",
              queueData.guneyden || [],
              "emerald"
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default PilotQueueView;
