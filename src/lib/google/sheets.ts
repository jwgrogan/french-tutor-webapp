const SHEETS_API = "https://sheets.googleapis.com/v4";

export interface SheetValues {
  range: string;
  majorDimension: string;
  values: string[][];
}

export async function readSheetValues(
  accessToken: string,
  spreadsheetId: string,
  range: string = "A:Z",
): Promise<string[][]> {
  const res = await fetch(
    `${SHEETS_API}/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );

  if (!res.ok) {
    throw new Error(`Sheets API error: ${res.status} ${res.statusText}`);
  }

  const data: SheetValues = await res.json();
  return data.values || [];
}

export function parseVocabSheet(
  rows: string[][],
): Array<{ french: string; english: string; partOfSpeech?: string; gender?: string; example?: string }> {
  if (rows.length === 0) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const frenchIdx = headers.findIndex((h) => h.includes("french") || h.includes("fran"));
  const englishIdx = headers.findIndex((h) => h.includes("english") || h.includes("ang"));
  const posIdx = headers.findIndex((h) => h.includes("part") || h.includes("pos") || h.includes("type"));
  const genderIdx = headers.findIndex((h) => h.includes("gender") || h.includes("genre"));
  const exampleIdx = headers.findIndex((h) => h.includes("example") || h.includes("exemple"));

  if (frenchIdx === -1) return [];

  return rows.slice(1)
    .filter((row) => row[frenchIdx]?.trim())
    .map((row) => ({
      french: row[frenchIdx]?.trim() || "",
      english: englishIdx >= 0 ? row[englishIdx]?.trim() || "" : "",
      partOfSpeech: posIdx >= 0 ? row[posIdx]?.trim() : undefined,
      gender: genderIdx >= 0 ? row[genderIdx]?.trim() : undefined,
      example: exampleIdx >= 0 ? row[exampleIdx]?.trim() : undefined,
    }));
}
