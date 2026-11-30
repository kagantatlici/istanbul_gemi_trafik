import { fetchKegmCategory } from "../server/kegm.js";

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
      const [kgPlanli, gkPlanli] = await Promise.all([
        fetchKegmCategory("NS", "YP"),
        fetchKegmCategory("SN", "YP"),
      ]);

      return Response.json(
        {
          lastUpdate: new Date().toISOString(),
          kuzeyden: kgPlanli,
          guneyden: gkPlanli,
        },
        { headers: corsHeaders },
      );
    } catch (error) {
      console.error("pilot queue error:", error);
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
