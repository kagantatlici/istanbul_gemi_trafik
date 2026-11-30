import React, { useState, useEffect, useMemo, useCallback, useId } from "react";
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
  const baseId = useId();
  const searchInputId = `${baseId}-search`;

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [trafficData, setTrafficData] = useState<TrafficResponse | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortAnnouncement, setSortAnnouncement] = useState<string>("");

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

  const handleSort = (tableId: string, sectionTitle: string, col: SortColumn, rowCount: number) => {
    const current = sortState[tableId] || { column: "boy", direction: "desc" };
    const nextDirection: SortDirection =
      current.column === col ? (current.direction === "asc" ? "desc" : "asc") : "asc";

    setSortState((prev) => ({
      ...prev,
      [tableId]: { column: col, direction: nextDirection },
    }));

    const colLabel = col === "boy" ? "Boy (m)" : "Planlama";
    const dirLabel = nextDirection === "asc" ? "artan" : "azalan";
    setSortAnnouncement(`${sectionTitle}, ${colLabel} sütununa göre ${dirLabel} sıralandı, ${rowCount} gemi.`);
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
      <h2 className="bg-slate-800 text-white px-4 py-2.5 font-bold text-sm flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Ship className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
          {title}
        </span>
      </h2>
      <div className="p-4 space-y-3 text-xs">
        <div>
          <div className="font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <span aria-hidden="true">🏁</span> Planlı Geçişler:
          </div>
          <div className="flex flex-wrap gap-1.5 ps-2">
            <span className="bg-sky-100 text-sky-900 font-semibold px-2 py-0.5 rounded-full border border-sky-200">
              <span aria-hidden="true">🇹🇷 </span>Toplam: {directionStats.planli.total}
            </span>
            <span className="bg-emerald-100 text-emerald-900 font-semibold px-2 py-0.5 rounded-full border border-emerald-200">
              <span aria-hidden="true">🇲🇹 </span>Kılavuzlu: {directionStats.planli.kilavuzlu}
            </span>
            <span className="bg-rose-100 text-rose-900 font-semibold px-2 py-0.5 rounded-full border border-rose-200">
              <span aria-hidden="true">🏴‍☠️ </span>Kılavuzsuz: {directionStats.planli.kilavuzsuz}
            </span>
            <span className="bg-amber-100 text-amber-900 font-semibold px-2 py-0.5 rounded-full border border-amber-200">
              <span aria-hidden="true">🌅 </span>Gündüzcü: {directionStats.planli.gunduzcu}
            </span>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-2.5">
          <div className="font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <span aria-hidden="true">⚓</span> Geçişe Hazır:
          </div>
          <div className="flex flex-wrap gap-1.5 ps-2">
            <span className="bg-sky-100 text-sky-900 font-semibold px-2 py-0.5 rounded-full border border-sky-200">
              <span aria-hidden="true">⚓️ </span>Toplam: {directionStats.hazir.total}
            </span>
            <span className="bg-emerald-100 text-emerald-900 font-semibold px-2 py-0.5 rounded-full border border-emerald-200">
              <span aria-hidden="true">🇲🇹 </span>Kılavuzlu: {directionStats.hazir.kilavuzlu}
            </span>
            <span className="bg-rose-100 text-rose-900 font-semibold px-2 py-0.5 rounded-full border border-rose-200">
              <span aria-hidden="true">🏴‍☠️ </span>Kılavuzsuz: {directionStats.hazir.kilavuzsuz}
            </span>
            <span className="bg-amber-100 text-amber-900 font-semibold px-2 py-0.5 rounded-full border border-amber-200">
              <span aria-hidden="true">🌅 </span>Gündüzcü: {directionStats.hazir.gunduzcu}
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
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 min-h-9 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700 transition cursor-pointer self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Ana Ekrana Dön
        </button>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <div className="relative flex-1 sm:w-64">
            <label htmlFor={searchInputId} className="visually-hidden">
              Gemi adı veya tipine göre ara
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
            <input
              id={searchInputId}
              type="search"
              placeholder="Gemi ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 min-h-9 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            aria-busy={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 min-h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50 shrink-0"
            title="Verileri Yenile"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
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
          <div className="py-20 text-center" role="status">
            <RefreshCw className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-3" aria-hidden="true" />
            <p className="text-slate-600 font-semibold text-sm">KEGM İstanbul gemi verileri yükleniyor...</p>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div role="alert" className="bg-rose-50 border border-rose-200 rounded-xl p-4 mb-6 text-rose-800 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-bold text-sm">Veri Yükleme Hatası</h2>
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
              const panelId = `${baseId}-panel-${section.id}`;
              const captionId = `${baseId}-caption-${section.id}`;
              const planlamaSortAttr = sort.column === "planlama" ? (sort.direction === "asc" ? "ascending" : "descending") : undefined;
              const boySortAttr = sort.column === "boy" ? (sort.direction === "asc" ? "ascending" : "descending") : undefined;

              return (
                <div key={section.id} className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
                  <h2>
                    <button
                      type="button"
                      onClick={() => toggleAccordion(section.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="w-full px-5 py-3.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between font-bold text-sm text-slate-800 transition cursor-pointer border-b border-slate-200 text-left"
                    >
                      <span className="flex items-center gap-2 flex-wrap">
                        <Ship className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                        <span>{section.title}</span>
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-0.5 rounded-full ml-1">
                          {sortedShips.length} Gemi
                        </span>
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  </h2>

                  {isOpen && (
                    <div id={panelId} className="table-container">
                      <div className="mobile-sort-bar items-center justify-between gap-2 px-4 py-2 bg-slate-100 border-b border-slate-200 text-xs">
                        <span className="font-semibold text-slate-600">Sıralama:</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSort(section.id, section.title, "planlama", sortedShips.length)}
                            aria-pressed={sort.column === "planlama"}
                            className={`px-2.5 py-1.5 min-h-7 rounded border font-semibold cursor-pointer transition ${
                              sort.column === "planlama"
                                ? "bg-slate-800 text-white border-slate-800"
                                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            Planlama
                            {sort.column === "planlama" && (
                              <span aria-hidden="true"> {sort.direction === "asc" ? "🔼" : "🔽"}</span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSort(section.id, section.title, "boy", sortedShips.length)}
                            aria-pressed={sort.column === "boy"}
                            className={`px-2.5 py-1.5 min-h-7 rounded border font-semibold cursor-pointer transition ${
                              sort.column === "boy"
                                ? "bg-slate-800 text-white border-slate-800"
                                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            Boy (m)
                            {sort.column === "boy" && (
                              <span aria-hidden="true"> {sort.direction === "asc" ? "🔼" : "🔽"}</span>
                            )}
                          </button>
                        </div>
                      </div>

                      <div
                        tabIndex={0}
                        role="region"
                        aria-labelledby={captionId}
                        className="table-wrapper"
                      >
                        <table className="responsive-table traffic-table w-full text-left text-xs">
                          <caption id={captionId} className="visually-hidden">
                            {section.title}
                          </caption>
                          <thead className="bg-slate-800 text-white font-semibold uppercase tracking-wider">
                            <tr>
                              <th scope="col" aria-sort={planlamaSortAttr} className="p-0">
                                <button
                                  type="button"
                                  onClick={() => handleSort(section.id, section.title, "planlama", sortedShips.length)}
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
                                  onClick={() => handleSort(section.id, section.title, "boy", sortedShips.length)}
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
                          <tbody>
                            {sortedShips.length === 0 ? (
                              <tr className="empty-row">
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
                                      isDaytime ? "is-daytime bg-amber-50/70 hover:bg-amber-100/70" : ""
                                    }`}
                                  >
                                    <td className="py-2.5 px-4 font-mono font-medium text-slate-700">
                                      {ship.planlama || "-"}
                                    </td>
                                    <th scope="row" className="py-2.5 px-4 font-bold text-slate-900 text-left">
                                      <span className="inline-flex items-center flex-wrap gap-1.5 justify-end sm:justify-start">
                                        <span>{ship.gemiAdi}</span>
                                        {isDaytime && (
                                          <span
                                            className="text-[0.7rem] bg-amber-200 text-amber-900 font-bold px-1.5 py-0.5 rounded"
                                            title="Gündüz Geçiş Kısıtlaması"
                                          >
                                            <span aria-hidden="true">🌅 </span>Gündüzcü
                                          </span>
                                        )}
                                      </span>
                                    </th>
                                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-800">
                                      {ship.boy ? ship.boy.toFixed(2) : "-"}
                                    </td>
                                    <td className="py-2.5 px-4 text-slate-600 font-medium">{ship.gemiTipi || "-"}</td>
                                    <td className="py-2.5 px-4 text-center">
                                      {ship.kilavuz ? (
                                        <span className="bg-emerald-100 text-emerald-800 text-[0.75rem] font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                                          <span aria-hidden="true">✅ </span>Evet
                                        </span>
                                      ) : (
                                        <span className="bg-rose-100 text-rose-800 text-[0.75rem] font-bold px-2 py-0.5 rounded-full border border-rose-300">
                                          <span aria-hidden="true">❌ </span>Hayır
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-2.5 px-4 text-center">
                                      {ship.romorkor ? (
                                        <span className="bg-emerald-100 text-emerald-800 text-[0.75rem] font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                                          <span aria-hidden="true">✅ </span>Evet
                                        </span>
                                      ) : (
                                        <span className="bg-slate-100 text-slate-600 text-[0.75rem] font-medium px-2 py-0.5 rounded-full">
                                          Hayır
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-2.5 px-4 text-slate-500 font-mono text-[0.75rem]">{ship.sp2 || "-"}</td>
                                    <td className="py-2.5 px-4 text-slate-500 font-mono text-[0.75rem]">{ship.sp1 || "-"}</td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
          {sortAnnouncement}
        </div>
      </main>
    </div>
  );
};

export default RealTimeTrafficView;
