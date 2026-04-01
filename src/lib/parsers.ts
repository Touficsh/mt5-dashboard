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

/**
 * Strip null bytes and BOM from UTF-16LE encoded text.
 * MT5 Manager exports HTML files in UTF-16LE which inserts \0 between every ASCII char.
 */
function stripNullBytes(text: string): string {
  return text.replace(/\0/g, "").replace(/^\uFEFF/, "").replace(/^[\uFFFD\uFFFE]+/, "");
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
  // Always strip null bytes first (handles UTF-16LE from MT5 Manager)
  const cleaned = stripNullBytes(text).trim();
  if (cleaned.startsWith("<") || cleaned.includes("<table") || cleaned.includes("<html")) {
    return parseHTMLTable(cleaned);
  }
  return parseCSVOrTSV(cleaned);
}

/**
 * Dynamically find column indices from a header row.
 * Returns a map of normalized column name -> index.
 */
function findColumnMap(headerRow: string[]): Record<string, number> {
  const map: Record<string, number> = {};
  headerRow.forEach((cell, i) => {
    const norm = cell.toLowerCase().replace(/[^a-z0-9]/g, "");
    map[norm] = i;
  });
  return map;
}

/**
 * Parse Client Deals using dynamic header detection.
 * The MT5 Manager "Deals History" export has 22 columns:
 * Deal, ID, Order, Position, Login, Name, Time, Type, Entry, Symbol,
 * Volume, Price, S/L, T/P, Reason, Commission, Fee, Swap, Profit, Dealer, Currency, Comment
 *
 * We only need: Deal, Order, Position, Time, Type, Entry, Symbol, Volume, Price,
 * S/L, T/P, Reason, Commission, Fee, Swap, Profit, Currency
 */
export function parseClientDeals(rows: string[][]): ClientDeal[] {
  // Find header row by looking for "Deal" column
  let headerIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const row = rows[i].map((c) => c.toLowerCase().trim());
    if (row.includes("deal")) {
      headerIdx = i;
      break;
    }
  }

  if (headerIdx < 0) {
    // No header found - try old fixed-index fallback
    return rows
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
        fee: num(r[13]),
        swap: num(r[14]),
        profit: num(r[15]),
        currency: str(r[16]) || "USD",
      }));
  }

  const colMap = findColumnMap(rows[headerIdx]);
  const dataRows = rows.slice(headerIdx + 1);

  // Helper to get column index by possible names
  const col = (...names: string[]): number => {
    for (const n of names) {
      const norm = n.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (colMap[norm] !== undefined) return colMap[norm];
    }
    return -1;
  };

  const iDeal = col("deal");
  const iOrder = col("order");
  const iPosition = col("position");
  const iTime = col("time");
  const iType = col("type");
  const iEntry = col("entry");
  const iSymbol = col("symbol");
  const iVolume = col("volume");
  const iPrice = col("price");
  const iSL = col("sl", "s/l", "s / l");
  const iTP = col("tp", "t/p", "t / p");
  const iReason = col("reason");
  const iCommission = col("commission");
  const iFee = col("fee");
  const iSwap = col("swap");
  const iProfit = col("profit");
  const iCurrency = col("currency");

  const get = (r: string[], idx: number): string => (idx >= 0 && idx < r.length ? r[idx] : "");

  return dataRows
    .filter((r) => {
      // Skip empty rows and summary/total rows
      if (r.length < 5) return false;
      const firstCell = (r[0] || "").trim();
      if (!firstCell) return false;
      // Skip summary rows that start with text like "Total" or "Summary"
      if (/^(total|summary)/i.test(firstCell)) return false;
      // Must have a numeric deal ID
      if (iDeal >= 0 && !/^\d+$/.test(firstCell)) return false;
      return true;
    })
    .map((r) => ({
      deal: str(get(r, iDeal)),
      order: str(get(r, iOrder)),
      position: str(get(r, iPosition)),
      time: str(get(r, iTime)),
      type: str(get(r, iType)),
      entry: str(get(r, iEntry)),
      symbol: str(get(r, iSymbol)),
      volume: num(get(r, iVolume)),
      price: num(get(r, iPrice)),
      sl: num(get(r, iSL)),
      tp: num(get(r, iTP)),
      reason: str(get(r, iReason)),
      commission: num(get(r, iCommission)),
      fee: num(get(r, iFee)),
      swap: num(get(r, iSwap)),
      profit: num(get(r, iProfit)),
      currency: str(get(r, iCurrency)) || "USD",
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
 */
export function parseCoverageReport(text: string): {
  history: CoverageHistoryTrade[];
  openPositions: CoverageOpenPosition[];
} {
  // Always strip null bytes first
  const trimmed = stripNullBytes(text).trim();

  if (trimmed.startsWith("<") || trimmed.includes("<table") || trimmed.includes("<html")) {
    return parseCoverageReportHTML(trimmed);
  }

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
    const allRows = parseHTMLTable(html);
    return splitCoverageRows(allRows);
  }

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

    const prevElement = table.previousElementSibling;
    const prevText = prevElement?.textContent?.toLowerCase() || "";
    const headerRow = rows[0].map((c) => c.toLowerCase());
    const hasMarketPrice = headerRow.some((c) => c.includes("market"));
    const hasFloating = headerRow.some((c) => c.includes("floating"));
    const hasTimeClose = headerRow.some((c) => c.includes("time") && c.includes("close")) ||
      headerRow.some((c) => c.includes("close"));
    const hasPriceClose = headerRow.some((c) => c.includes("price") && c.includes("close"));

    if (prevText.includes("open position") || hasMarketPrice || hasFloating) {
      openPositions = parseCoverageOpenPositions(rows);
    } else if (prevText.includes("position") || hasTimeClose || hasPriceClose || rows[0].length >= 13) {
      history = parseCoverageHistory(rows);
    } else {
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

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase().trim();
    if (line.includes("open position") && openPosStart === -1) {
      openPosStart = i;
    } else if (line.includes("position") && !line.includes("open") && positionsStart === -1) {
      positionsStart = i;
    }
  }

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

  const allRows = parseCSVOrTSV(text);
  return splitCoverageRows(allRows);
}

function splitCoverageRows(rows: string[][]): {
  history: CoverageHistoryTrade[];
  openPositions: CoverageOpenPosition[];
} {
  let history: CoverageHistoryTrade[] = [];
  let openPositions: CoverageOpenPosition[] = [];

  const headerIndices: number[] = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i].map((c) => c.toLowerCase().trim());
    if (row.some((c) => c.includes("time") && c.includes("open")) ||
        (row[0]?.toLowerCase().includes("time") && row.length >= 6)) {
      headerIndices.push(i);
    }
  }

  if (headerIndices.length >= 2) {
    const historyRows = rows.slice(headerIndices[0], headerIndices[1]);
    const openRows = rows.slice(headerIndices[1]);
    history = parseCoverageHistory(historyRows);
    openPositions = parseCoverageOpenPositions(openRows);
  } else {
    history = parseCoverageHistory(rows);
  }

  return { history, openPositions };
}
