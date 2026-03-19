import Papa from "papaparse";
import type {
  ClientDeal,
  CoverageHistoryTrade,
  CoverageOpenPosition,
} from "./types";

function num(val: string | undefined): number {
  if (!val) return 0;
  // Handle parentheses for negative numbers: (32.27) -> -32.27
  const cleaned = val.replace(/[^0-9.\-()]/g, "");
  if (cleaned.startsWith("(") && cleaned.endsWith(")")) {
    return -parseFloat(cleaned.slice(1, -1)) || 0;
  }
  return parseFloat(cleaned) || 0;
}

function str(val: string | undefined): string {
  return (val || "").trim();
}

// Parse HTML table exported from MT5 Manager
function parseHTMLTable(html: string): string[][] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const rows: string[][] = [];
  doc.querySelectorAll("tr").forEach((tr) => {
    const cells: string[] = [];
    tr.querySelectorAll("td, th").forEach((td) => {
      cells.push((td as HTMLElement).textContent?.trim() || "");
    });
    if (cells.length > 0) rows.push(cells);
  });
  return rows;
}

function parseCSVOrTSV(text: string): string[][] {
  // Detect delimiter
  const firstLine = text.split("\n")[0] || "";
  const delimiter = firstLine.includes("\t") ? "\t" : ",";
  const result = Papa.parse<string[]>(text.trim(), {
    delimiter,
    header: false,
    skipEmptyLines: true,
  });
  return result.data;
}

export function parseFileContent(text: string): string[][] {
  const trimmed = text.trim();
  if (trimmed.startsWith("<") || trimmed.includes("<table") || trimmed.includes("<html")) {
    return parseHTMLTable(trimmed);
  }
  return parseCSVOrTSV(trimmed);
}

export function parseClientDeals(rows: string[][]): ClientDeal[] {
  // Find header row - look for "Deal" column
  let headerIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const row = rows[i].map((c) => c.toLowerCase().trim());
    if (row.includes("deal") || row.includes("order")) {
      headerIdx = i;
      break;
    }
  }

  const dataRows = headerIdx >= 0 ? rows.slice(headerIdx + 1) : rows;

  return dataRows
    .filter((r) => r.length >= 10 && r[0]?.trim())
    .map((r) => ({
      deal: str(r[0]),
      order: str(r[1]),
      position: str(r[2]),
      time: str(r[3]),
      type: str(r[4]),
      entry: str(r[5]),
      symbol: str(r[6]),
      volume: num(r[7]),
      price: num(r[8]),
      sl: num(r[9]),
      tp: num(r[10]),
      reason: str(r[11]),
      commission: num(r[12]),
      swap: num(r[13]),
      profit: num(r[14]),
      currency: str(r[15]) || "USD",
    }));
}

export function parseCoverageHistory(rows: string[][]): CoverageHistoryTrade[] {
  let headerIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const row = rows[i].map((c) => c.toLowerCase().trim());
    if (row.some((c) => c.includes("time") || c.includes("open"))) {
      headerIdx = i;
      break;
    }
  }

  const dataRows = headerIdx >= 0 ? rows.slice(headerIdx + 1) : rows;

  return dataRows
    .filter((r) => r.length >= 8 && r[0]?.trim())
    .map((r) => ({
      timeOpen: str(r[0]),
      position: str(r[1]),
      symbol: str(r[2]),
      type: str(r[3]),
      volume: num(r[4]),
      priceOpen: num(r[5]),
      sl: num(r[6]),
      tp: num(r[7]),
      timeClose: str(r[8]),
      priceClose: num(r[9]),
      commission: num(r[10]),
      swap: num(r[11]),
      profit: num(r[12]),
    }));
}

export function parseCoverageOpenPositions(
  rows: string[][]
): CoverageOpenPosition[] {
  let headerIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const row = rows[i].map((c) => c.toLowerCase().trim());
    if (row.some((c) => c.includes("time") || c.includes("open"))) {
      headerIdx = i;
      break;
    }
  }

  const dataRows = headerIdx >= 0 ? rows.slice(headerIdx + 1) : rows;

  return dataRows
    .filter((r) => r.length >= 6 && r[0]?.trim())
    .map((r) => ({
      timeOpen: str(r[0]),
      position: str(r[1]),
      symbol: str(r[2]),
      type: str(r[3]),
      volume: num(r[4]),
      openPrice: num(r[5]),
      sl: num(r[6]),
      tp: num(r[7]),
      marketPrice: num(r[8]),
      swap: num(r[9]),
      floatingPL: num(r[10]),
      comment: str(r[11]),
    }));
}
