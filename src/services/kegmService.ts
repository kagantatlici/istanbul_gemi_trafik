export interface ShipData {
  planlama: string;
  gemiAdi: string;
  boy: number;
  gemiTipi: string;
  kilavuz: boolean;
  romorkor: boolean;
  sp2: string;
  sp1: string;
}

export interface DetailedTrafficData {
  "Kuzey-Güney_Planlı": ShipData[];
  "Kuzey-Güney_Hazır": ShipData[];
  "Güney-Kuzey_Planlı": ShipData[];
  "Güney-Kuzey_Hazır": ShipData[];
}

export interface DirectionStats {
  total: number;
  kilavuzlu: number;
  kilavuzsuz: number;
  gunduzcu: number;
}

export interface TrafficStats {
  kuzey: {
    planli: DirectionStats;
    hazir: DirectionStats;
  };
  guney: {
    planli: DirectionStats;
    hazir: DirectionStats;
  };
}

export interface TrafficResponse {
  lastUpdate: string;
  detailedData: DetailedTrafficData;
}

export interface PilotQueueResponse {
  lastUpdate: string;
  kuzeyden: ShipData[];
  guneyden: ShipData[];
}

export function isDaytimeOnly(ship: ShipData): boolean {
  if (!ship) return false;
  const boy = Number(ship.boy) || 0;
  const tip = (ship.gemiTipi || "").toLocaleUpperCase("tr-TR");

  const isTug =
    tip.includes("TUG") ||
    tip.includes("RÖMORKÖR") ||
    tip.includes("ROMORKOR");
  const isLng = tip.includes("LNG") || tip.includes("LIQUEFIED NATURAL GAS");
  const isLpg = tip.includes("LPG") || tip.includes("LIQUEFIED PETROLEUM GAS");
  const isOilChemicalOrGasCarrier =
    tip.includes("TANKER") ||
    tip.includes("TANK") ||
    tip.includes("CHEMICAL") ||
    tip.includes("PETROL") ||
    tip.includes("OIL") ||
    tip.includes("GAS");

  // Normal bir römorkör geçişinde kılavuz/refakat bulunmaz. Bu işaretlerden
  // biri varsa satır, çeken römorkör adıyla kaydedilmiş yedekli geçiş kabul edilir.
  if (isTug && (ship.kilavuz || ship.romorkor)) return true;

  // İstanbul Boğazı gündüz kriterleri: LNG boydan bağımsız; LPG 150 m ve üzeri;
  // petrol, kimyasal veya gaz tankerleri 200 m ve üzeri; tüm gemiler 250 m ve üzeri.
  if (isLng) return true;
  if (isLpg && boy >= 150) return true;
  if (isOilChemicalOrGasCarrier && boy >= 200) return true;
  if (boy >= 250) return true;

  return false;
}

export function calculateTrafficStats(data: DetailedTrafficData): TrafficStats {
  const stats: TrafficStats = {
    kuzey: {
      planli: { total: 0, kilavuzlu: 0, kilavuzsuz: 0, gunduzcu: 0 },
      hazir: { total: 0, kilavuzlu: 0, kilavuzsuz: 0, gunduzcu: 0 }
    },
    guney: {
      planli: { total: 0, kilavuzlu: 0, kilavuzsuz: 0, gunduzcu: 0 },
      hazir: { total: 0, kilavuzlu: 0, kilavuzsuz: 0, gunduzcu: 0 }
    }
  };

  const processList = (list: ShipData[] | undefined, target: DirectionStats) => {
    if (!list || !Array.isArray(list)) return;
    target.total = list.length;
    list.forEach(ship => {
      if (ship.kilavuz) target.kilavuzlu++;
      else target.kilavuzsuz++;
      if (isDaytimeOnly(ship)) target.gunduzcu++;
    });
  };

  processList(data["Kuzey-Güney_Planlı"], stats.kuzey.planli);
  processList(data["Kuzey-Güney_Hazır"], stats.kuzey.hazir);
  processList(data["Güney-Kuzey_Planlı"], stats.guney.planli);
  processList(data["Güney-Kuzey_Hazır"], stats.guney.hazir);

  return stats;
}

function getApiErrorMessage(payload: unknown): string | null {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }
  return null;
}

async function fetchApiJson(path: string): Promise<unknown> {
  const response = await fetch(path, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.toLocaleLowerCase("en-US").includes("application/json")) {
    throw new Error(
      "API JSON yanıtı vermedi. Vercel API dağıtımını kontrol edin.",
    );
  }

  const payload: unknown = await response.json();
  if (!response.ok) {
    throw new Error(getApiErrorMessage(payload) ?? `API Hatası: ${response.status}`);
  }

  return payload;
}

function isShipList(value: unknown): value is ShipData[] {
  return Array.isArray(value);
}

function isTrafficResponse(value: unknown): value is TrafficResponse {
  if (typeof value !== "object" || value === null) return false;
  const response = value as Partial<TrafficResponse>;
  const data = response.detailedData;
  return Boolean(
    typeof response.lastUpdate === "string" &&
      data &&
      isShipList(data["Kuzey-Güney_Planlı"]) &&
      isShipList(data["Kuzey-Güney_Hazır"]) &&
      isShipList(data["Güney-Kuzey_Planlı"]) &&
      isShipList(data["Güney-Kuzey_Hazır"]),
  );
}

function isPilotQueueResponse(value: unknown): value is PilotQueueResponse {
  if (typeof value !== "object" || value === null) return false;
  const response = value as Partial<PilotQueueResponse>;
  return Boolean(
    typeof response.lastUpdate === "string" &&
      isShipList(response.kuzeyden) &&
      isShipList(response.guneyden),
  );
}

export async function fetchIstanbulTrafficData(): Promise<TrafficResponse> {
  const payload = await fetchApiJson("/api/fetchAllShipData");
  if (!isTrafficResponse(payload)) {
    throw new Error("API trafik verisi beklenen formatta değil.");
  }
  return payload;
}

export async function fetchIstanbulPilotQueue(): Promise<PilotQueueResponse> {
  const payload = await fetchApiJson("/api/list");
  if (!isPilotQueueResponse(payload)) {
    throw new Error("API pilot sırası verisi beklenen formatta değil.");
  }
  return payload;
}
