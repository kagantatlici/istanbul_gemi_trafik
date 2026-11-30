import { fetchKegmCategory, formatKegmLastUpdate } from "../server/kegm.js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Content-Type": "application/json; charset=utf-8",
};

export default {
  async fetch(request: Request) {
    if (request.method !== "GET") {
      return Response.json(
        { error: "Yalnızca GET isteği desteklenir." },
        { status: 405, headers: { ...corsHeaders, Allow: "GET" } },
      );
    }

    try {
      const [kgPlanli, kgHazir, gkPlanli, gkHazir] = await Promise.all([
        fetchKegmCategory("NS", "YP"),
        fetchKegmCategory("NS", "YG"),
        fetchKegmCategory("SN", "YP"),
        fetchKegmCategory("SN", "YG"),
      ]);

      return Response.json(
        {
          lastUpdate: formatKegmLastUpdate(),
          detailedData: {
            "Kuzey-Güney_Planlı": kgPlanli,
            "Kuzey-Güney_Hazır": kgHazir,
            "Güney-Kuzey_Planlı": gkPlanli,
            "Güney-Kuzey_Hazır": gkHazir,
          },
        },
        { headers: corsHeaders },
      );
    } catch (error) {
      console.error("fetchAllShipData error:", error);
      return Response.json(
        {
          error:
            error instanceof Error ? error.message : "KEGM verileri alınamadı.",
        },
        { status: 502, headers: corsHeaders },
      );
    }
  },
};
