export const runtime = "nodejs";

export async function extractTextFromPdf(buffer: ArrayBuffer): Promise<string> {
  // pdf-parse requires Node.js runtime
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParse = require("pdf-parse");
  const data = await pdfParse(Buffer.from(buffer));
  return data.text;
}
