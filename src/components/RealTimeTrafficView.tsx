import React, { useState, useEffect, useMemo, useCallback } from "react";
import { ArrowLeft, RefreshCw, Ship, Search, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import Header from "./Header";
import {
  TrafficResponse,
  DirectionStats,
  calculateTrafficStats,
  isDaytimeOnly,
  fetchIstanbulTrafficData,
} from "../services/kegmService";

interface RealTimeTrafficViewProps {
  onBack: () => void;
}

type SortColumn = "planlama" | "boy";
type SortDirection = "asc" | "desc";

const planlamaCollator = new Intl.Collator("tr-TR", { numeric: true, sensitivity: "base" });

const FILTER_SECTIONS = [
  { id: "Kuzey-Güney_Planlı", title: "Kuzey - Güney Planlı Geçişler (Karadeniz ➡️ Marmara)", direction: "Kuzey" },
  { id: "Kuzey-Güney_Hazır", title: "Kuzey - Güney Geçişe Hazır", direction: "Kuzey" },
  { id: "Güney-Kuzey_Planlı", title: "Güney - Kuzey Planlı Geçişler (Marmara ➡️ Karadeniz)", direction: "Güney" },
  { id: "Güney-Kuzey_Hazır", title: "Güney - Kuzey Geçişe Hazır", direction: "Güney" },
] as const;

export const RealTimeTrafficView: React.FC<RealTimeTrafficViewProps> = ({ onBack }) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [trafficData, setTrafficData] = useState<TrafficResponse | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Accordion open states (first item open by default)
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    "Kuzey-Güney_Planlı": true,
    "Kuzey-Güney_Hazır": false,
    "Güney-Kuzey_Planlı": true,
    "Güney-Kuzey_Hazır": false,
  });

  // Sort states per table
  const [sortState, setSortState] = useState<Record<string, { column: SortColumn; direction: SortDirection }>>({
    "Kuzey-Güney_Planlı": { column: "boy", direction: "desc" },
    "Kuzey-Güney_Hazır": { column: "boy", direction: "desc" },
    "Güney-Kuzey_Planlı": { column: "boy", direction: "desc" },
    "Güney-Kuzey_Hazır": { column: "boy", direction: "desc" },
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchIstanbulTrafficData();
      setTrafficData(data);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "KEGM verileri alınırken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleAccordion = (id: string) => {
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSort = (tableId: string, col: SortColumn) => {
    setSortState((prev) => {
      const current = prev[tableId] || { column: "boy", direction: "desc" };
      if (current.column === col) {
        return { ...prev, [tableId]: { column: col, direction: current.direction === "asc" ? "desc" : "asc" } };
      }
      return { ...prev, [tableId]: { column: col, direction: "asc" } };
    });
  };

  const stats = useMemo(() => {
    if (!trafficData?.detailedData) return null;
    return calculateTrafficStats(trafficData.detailedData);
  }, [trafficData]);

  const renderStatsCard = (
    title: string,
    directionStats: { planli: DirectionStats; hazir: DirectionStats },
    bgGradient: string,
  ) => (
    <div className={`bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden ${bgGradient}`}>
      <div className="bg-slate-800 text-white px-4 py-2.5 font-bold text-sm flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Ship className="w-4 h-4 text-sky-400" />
          {title}
        </span>
      </div>
      <div className="p-4 space-y-3 text-xs">
        <div>
          <div className="font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <span>🏁</span> Planlı Geçişler:
          </div>
          <div className="flex flex-wrap gap-1.5 ps-2">
            <span className="bg-sky-100 text-sky-900 font-semibold px-2 py-0.5 rounded-full border border-sky-200">
              🇹🇷 Toplam: {directionStats.planli.total}
            </span>
            <span className="bg-emerald-100 text-emerald-900 font-semibold px-2 py-0.5 rounded-full border border-emerald-200">
              🇲🇹 Kılavuzlu: {directionStats.planli.kilavuzlu}
            </span>
            <span className="bg-rose-100 text-rose-900 font-semibold px-2 py-0.5 rounded-full border border-rose-200">
              🏴‍☠️ Kılavuzsuz: {directionStats.planli.kilavuzsuz}
            </span>
            <span className="bg-amber-100 text-amber-900 font-semibold px-2 py-0.5 rounded-full border border-amber-200">
              🌅 Gündüzcü: {directionStats.planli.gunduzcu}
            </span>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-2.5">
          <div className="font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <span>⚓</span> Geçişe Hazır:
          </div>
          <div className="flex flex-wrap gap-1.5 ps-2">
            <span className="bg-sky-100 text-sky-900 font-semibold px-2 py-0.5 rounded-full border border-sky-200">
              ⚓️ Toplam: {directionStats.hazir.total}
            </span>
            <span className="bg-emerald-100 text-emerald-900 font-semibold px-2 py-0.5 rounded-full border border-emerald-200">
              🇲🇹 Kılavuzlu: {directionStats.hazir.kilavuzlu}
            </span>
            <span className="bg-rose-100 text-rose-900 font-semibold px-2 py-0.5 rounded-full border border-rose-200">
              🏴‍☠️ Kılavuzsuz: {directionStats.hazir.kilavuzsuz}
            </span>
            <span className="bg-amber-100 text-amber-900 font-semibold px-2 py-0.5 rounded-full border border-amber-200">
              🌅 Gündüzcü: {directionStats.hazir.gunduzcu}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-800 pb-12">
      <Header
        title="İstanbul Boğazı Trafik Bilgilendirme Ekranı"
        showHomeButton={true}
        onHomeClick={onBack}
      />

      {/* Action Toolbar */}
      <div className="max-w-6xl w-full mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-slate-200">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700 transition cursor-pointer self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4" />
          Ana Ekrana Dön
        </button>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Gemi ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50 shrink-0"
            title="Verileri Yenile"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Yenile</span>
          </button>
        </div>
      </div>

      <main className="max-w-6xl w-full mx-auto px-4 py-6 flex-1">
        {/* Update timestamp */}
        {trafficData?.lastUpdate && (
          <div className="flex items-center justify-end text-xs text-slate-500 mb-4 font-mono">
            <span>
              Son Güncelleme: <span className="font-semibold text-slate-700">{trafficData.lastUpdate}</span>
            </span>
          </div>
        )}

        {/* Loading Spinner */}
        {loading && !trafficData && (
          <div className="py-20 text-center">
            <RefreshCw className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-3" />
            <p className="text-slate-600 font-semibold text-sm">KEGM İstanbul gemi verileri yükleniyor...</p>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 mb-6 text-rose-800 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-sm">Veri Yükleme Hatası</h4>
              <p className="text-xs mt-1">{error}</p>
              <button
                onClick={loadData}
                className="mt-2 text-xs font-semibold bg-rose-600 text-white px-3 py-1 rounded hover:bg-rose-700"
              >
                Yeniden Dene
              </button>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {renderStatsCard("Kuzey - Güney Trafiği (Karadeniz ➡️ Marmara)", stats.kuzey, "border-t-4 border-t-sky-500")}
            {renderStatsCard("Güney - Kuzey Trafiği (Marmara ➡️ Karadeniz)", stats.guney, "border-t-4 border-t-emerald-500")}
          </div>
        )}

        {/* Tables Accordion */}
        {trafficData?.detailedData && (
          <div className="space-y-4">
            {FILTER_SECTIONS.map((section) => {
              const rawShips = trafficData.detailedData[section.id as keyof typeof trafficData.detailedData] || [];

              // Filter by search term
              const filteredShips = rawShips.filter((s) =>
                searchTerm ? s.gemiAdi.toLowerCase().includes(searchTerm.toLowerCase()) || s.gemiTipi.toLowerCase().includes(searchTerm.toLowerCase()) : true
              );

              // Sort
              const sort = sortState[section.id] || { column: "boy", direction: "desc" };
              const sortedShips = [...filteredShips].sort((a, b) => {
                if (sort.column === "boy") {
                  return sort.direction === "asc" ? a.boy - b.boy : b.boy - a.boy;
                }
                const cmp = planlamaCollator.compare(a.planlama, b.planlama);
                return sort.direction === "asc" ? cmp : -cmp;
              });

              const isOpen = openAccordions[section.id];
              const planlamaSortAttr = sort.column === "planlama" ? (sort.direction === "asc" ? "ascending" : "descending") : undefined;
              const boySortAttr = sort.column === "boy" ? (sort.direction === "asc" ? "ascending" : "descending") : undefined;

              return (
                <div key={section.id} className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
                  <button
                    onClick={() => toggleAccordion(section.id)}
                    className="w-full px-5 py-3.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between font-bold text-sm text-slate-800 transition cursor-pointer border-b border-slate-200"
                  >
                    <span className="flex items-center gap-2">
                      <Ship className="w-4 h-4 text-blue-600" />
                      <span>{section.title}</span>
                      <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-0.5 rounded-full ml-2">
                        {sortedShips.length} Gemi
                      </span>
                    </span>
                    {isOpen ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
                  </button>

                  {isOpen && (
                    <div
                      tabIndex={0}
                      role="region"
                      aria-label={section.title}
                      className="overflow-x-auto"
                    >
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-slate-800 text-white font-semibold uppercase tracking-wider">
                          <tr>
                            <th scope="col" aria-sort={planlamaSortAttr} className="p-0">
                              <button
                                type="button"
                                onClick={() => handleSort(section.id, "planlama")}
                                aria-description="Sıralanabilir"
                                className="w-full py-3 px-4 flex items-center gap-1 hover:bg-slate-700 cursor-pointer select-none uppercase tracking-wider font-semibold text-left"
                              >
                                <span>Planlama</span>
                                {sort.column === "planlama" && (
                                  <span aria-hidden="true">{sort.direction === "asc" ? "🔼" : "🔽"}</span>
                                )}
                              </button>
                            </th>
                            <th scope="col" className="py-3 px-4">Gemi Adı</th>
                            <th scope="col" aria-sort={boySortAttr} className="p-0 text-right">
                              <button
                                type="button"
                                onClick={() => handleSort(section.id, "boy")}
                                aria-description="Sıralanabilir"
                                className="w-full py-3 px-4 flex items-center justify-end gap-1 hover:bg-slate-700 cursor-pointer select-none uppercase tracking-wider font-semibold"
                              >
                                <span>Boy (m)</span>
                                {sort.column === "boy" && (
                                  <span aria-hidden="true">{sort.direction === "asc" ? "🔼" : "🔽"}</span>
                                )}
                              </button>
                            </th>
                            <th scope="col" className="py-3 px-4">Gemi Tipi</th>
                            <th scope="col" className="py-3 px-4 text-center">Kılavuz</th>
                            <th scope="col" className="py-3 px-4 text-center">Römorkör</th>
                            <th scope="col" className="py-3 px-4">SP2</th>
                            <th scope="col" className="py-3 px-4">SP1</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {sortedShips.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-6 text-center text-slate-500 italic">
                                Kayıt bulunamadı.
                              </td>
                            </tr>
                          ) : (
                            sortedShips.map((ship, idx) => {
                              const isDaytime = isDaytimeOnly(ship);
                              return (
                                <tr
                                  key={idx}
                                  className={`hover:bg-slate-50 transition-colors ${
                                    isDaytime ? "bg-amber-50/70 hover:bg-amber-100/70" : ""
                                  }`}
                                >
                                  <td className="py-2.5 px-4 font-mono font-medium text-slate-700">
                                    {ship.planlama || "-"}
                                  </td>
                                  <td className="py-2.5 px-4 font-bold text-slate-900 flex items-center gap-1.5">
                                    {ship.gemiAdi}
                                    {isDaytime && (
                                      <span className="text-[10px] bg-amber-200 text-amber-900 font-bold px-1.5 py-0.2 rounded" title="Gündüz Geçiş Kısıtlaması">
                                        🌅 Gündüzcü
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-800">
                                    {ship.boy ? ship.boy.toFixed(2) : "-"}
                                  </td>
                                  <td className="py-2.5 px-4 text-slate-600 font-medium">{ship.gemiTipi || "-"}</td>
                                  <td className="py-2.5 px-4 text-center">
                                    {ship.kilavuz ? (
                                      <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                                        ✅ Evet
                                      </span>
                                    ) : (
                                      <span className="bg-rose-100 text-rose-800 text-[11px] font-bold px-2 py-0.5 rounded-full border border-rose-300">
                                        ❌ Hayır
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-4 text-center">
                                    {ship.romorkor ? (
                                      <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                                        ✅ Evet
                                      </span>
                                    ) : (
                                      <span className="bg-slate-100 text-slate-600 text-[11px] font-medium px-2 py-0.5 rounded-full">
                                        Hayır
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-4 text-slate-500 font-mono text-[11px]">{ship.sp2 || "-"}</td>
                                  <td className="py-2.5 px-4 text-slate-500 font-mono text-[11px]">{ship.sp1 || "-"}</td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default RealTimeTrafficView;
