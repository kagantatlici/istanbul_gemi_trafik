export type KegmDirection = "NS" | "SN";
export type KegmMovement = "YP" | "YG";

export interface KegmShipData {
  planlama: string;
  gemiAdi: string;
  boy: number;
  gemiTipi: string;
  kilavuz: boolean;
  romorkor: boolean;
  sp2: string;
  sp1: string;
}

const KEGM_TRAFFIC_URL =
  "https://www.kiyiemniyeti.gov.tr/gemi_trafik_bilgi_sistemleri";

function decodeHtml(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_match, code: string) =>
      String.fromCodePoint(Number(code)),
    )
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function parseKegmShips(html: string): KegmShipData[] {
  const tbodyMatch = html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
  if (!tbodyMatch) {
    throw new Error("KEGM yanıtında beklenen gemi tablosu bulunamadı.");
  }

  const trMatches = tbodyMatch[1].match(/<tr[^>]*>([\s\S]*?)<\/tr>/gi) ?? [];
  const ships: KegmShipData[] = [];

  for (const tr of trMatches) {
    const cells = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(
      (match) =>
        decodeHtml(
          match[1].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
        ),
    );

    if (cells.length < 7) continue;

    ships.push({
      planlama: cells[1] ?? "",
      gemiAdi: cells[2] ?? "",
      boy: Number.parseFloat((cells[3] ?? "").replace(",", ".")) || 0,
      gemiTipi: cells[4] ?? "",
      kilavuz: (cells[5] ?? "").toLocaleLowerCase("tr-TR").includes("evet"),
      romorkor: (cells[6] ?? "").toLocaleLowerCase("tr-TR").includes("evet"),
      sp2: cells[7] ?? "",
      sp1: cells[8] ?? "",
    });
  }

  if (trMatches.length > 0 && ships.length === 0) {
    throw new Error("KEGM gemi tablosunun sütun yapısı beklenen formatta değil.");
  }

  return ships;
}

export async function fetchKegmCategory(
  direction: KegmDirection,
  movement: KegmMovement,
): Promise<KegmShipData[]> {
  try {
    const params = new URLSearchParams({
      submitted: "1",
      Strait: "I",
      Direction: direction,
      Movement: movement,
    });

    const response = await fetch(KEGM_TRAFFIC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return parseKegmShips(await response.text());
  } catch (error: unknown) {
    throw new Error(
      `KEGM verisi alınamadı (${direction}/${movement}): ${getErrorMessage(error)}`,
    );
  }
}

export function formatKegmLastUpdate(date = new Date()): string {
  return date.toLocaleString("tr-TR", {
    timeZone: "Europe/Istanbul",
    dateStyle: "short",
    timeStyle: "medium",
  });
}
