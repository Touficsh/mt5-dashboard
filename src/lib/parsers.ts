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

/**
 * Parse a full MT5 Trade History Report (HTML) which contains both:
 * - "Positions" section → Coverage History (closed trades)
 * - "Open Positions" section → Coverage Open Positions
 *
 * The HTML report has two separate tables with headers.
 * We detect sections by looking for "Positions" and "Open Positions" text markers,
 * or by detecting the different column structures (13 cols for history, 12 for open).
 */
export function parseCoverageReport(text: string): {
  history: CoverageHistoryTrade[];
  openPositions: CoverageOpenPosition[];
} {
  const trimmed = text.trim();

  // If it's HTML, parse the tables separately
  if (trimmed.startsWith("<") || trimmed.includes("<table") || trimmed.includes("<html")) {
    return parseCoverageReportHTML(trimmed);
  }

  // For CSV/TSV, try to split by section headers
  return parseCoverageReportCSV(trimmed);
}

function parseCoverageReportHTML(html: string): {
  history: CoverageHistoryTrade[];
  openPositions: CoverageOpenPosition[];
} {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const tables = doc.querySelectorAll("table");

  let history: CoverageHistoryTrade[] = [];
  let openPositions: CoverageOpenPosition[] = [];

  if (tables.length === 0) {
    // Single table or no tables - try parsing all rows
    const allRows = parseHTMLTable(html);
    return splitCoverageRows(allRows);
  }

  // Multiple tables - inspect each one
  for (let t = 0; t < tables.length; t++) {
    const table = tables[t];
    const rows: string[][] = [];
    table.querySelectorAll("tr").forEach((tr) => {
      const cells: string[] = [];
      tr.querySelectorAll("td, th").forEach((td) => {
        cells.push((td as HTMLElement).textContent?.trim() || "");
      });
      if (cells.length > 0) rows.push(cells);
    });

    if (rows.length < 2) continue;

    // Check the preceding text/header for section identification
    const prevElement = table.previousElementSibling;
    const prevText = prevElement?.textContent?.toLowerCase() || "";

    // Also check the header row to determine table type
    const headerRow = rows[0].map((c) => c.toLowerCase());
    const hasTimeClose = headerRow.some((c) => c.includes("time") && c.includes("close")) ||
      headerRow.some((c) => c.includes("close"));
    const hasPriceClose = headerRow.some((c) => c.includes("price") && c.includes("close"));
    const hasMarketPrice = headerRow.some((c) => c.includes("market"));
    const hasFloating = headerRow.some((c) => c.includes("floating"));

    if (prevText.includes("open position") || hasMarketPrice || hasFloating) {
      // This is the Open Positions table
      openPositions = parseCoverageOpenPositions(rows);
    } else if (prevText.includes("position") || hasTimeClose || hasPriceClose || rows[0].length >= 13) {
      // This is the Positions (closed trades) table
      history = parseCoverageHistory(rows);
    } else {
      // Fallback: use column count heuristic
      // Closed positions have 13 columns, open positions have ~12
      const dataRow = rows.length > 1 ? rows[1] : rows[0];
      if (dataRow.length >= 13) {
        history = parseCoverageHistory(rows);
      } else {
        openPositions = parseCoverageOpenPositions(rows);
      }
    }
  }

  return { history, openPositions };
}

function parseCoverageReportCSV(text: string): {
  history: CoverageHistoryTrade[];
  openPositions: CoverageOpenPosition[];
} {
  const lines = text.split("\n");
  let positionsStart = -1;
  let openPosStart = -1;

  // Look for section markers in the CSV
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase().trim();
    if (line.includes("open position") && openPosStart === -1) {
      openPosStart = i;
    } else if (line.includes("position") && !line.includes("open") && positionsStart === -1) {
      positionsStart = i;
    }
  }

  // If we found section markers, split the data
  if (positionsStart >= 0 && openPosStart >= 0) {
    const historyText = lines.slice(positionsStart, openPosStart).join("\n");
    const openText = lines.slice(openPosStart).join("\n");

    const historyRows = parseCSVOrTSV(historyText);
    const openRows = parseCSVOrTSV(openText);

    return {
      history: parseCoverageHistory(historyRows),
      openPositions: parseCoverageOpenPositions(openRows),
    };
  }

  // Fallback: parse all rows and try to split by column structure
  const allRows = parseCSVOrTSV(text);
  return splitCoverageRows(allRows);
}

/**
 * Split a flat list of rows into history and open positions sections
 * by detecting the two different header rows or column count changes.
 */
function splitCoverageRows(rows: string[][]): {
  history: CoverageHistoryTrade[];
  openPositions: CoverageOpenPosition[];
} {
  let history: CoverageHistoryTrade[] = [];
  let openPositions: CoverageOpenPosition[] = [];

  // Look for two header rows (both start with "Time" or similar)
  const headerIndices: number[] = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i].map((c) => c.toLowerCase().trim());
    if (row.some((c) => c.includes("time") && c.includes("open")) ||
        (row[0]?.toLowerCase().includes("time") && row.length >= 6)) {
      headerIndices.push(i);
    }
  }

  if (headerIndices.length >= 2) {
    // First header = Positions (closed), second header = Open Positions
    const historyRows = rows.slice(headerIndices[0], headerIndices[1]);
    const openRows = rows.slice(headerIndices[1]);
    history = parseCoverageHistory(historyRows);
    openPositions = parseCoverageOpenPositions(openRows);
  } else {
    // Can't split - treat as history only
    history = parseCoverageHistory(rows);
  }

  return { history, openPositions };
}
