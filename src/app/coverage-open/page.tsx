"use client";

import { useStore } from "@/lib/store";
import { parseCoverageReport, parseCoverageOpenPositions, parseFileContent } from "@/lib/parsers";
import { FileUpload } from "@/components/file-upload";
import { DataTable, type Column } from "@/components/data-table";
import { CheckCircle2, Info } from "lucide-react";

const COLUMNS: Column[] = [
  { key: "timeOpen", label: "Time (Open)" },
  { key: "position", label: "Position" },
  { key: "symbol", label: "Symbol" },
  { key: "type", label: "Type" },
  { key: "volume", label: "Volume", format: "volume" },
  { key: "openPrice", label: "Open Price", format: "price" },
  { key: "sl", label: "S/L", format: "price" },
  { key: "tp", label: "T/P", format: "price" },
  { key: "marketPrice", label: "Market Price", format: "price" },
  { key: "swap", label: "Swap", format: "currency" },
  { key: "floatingPL", label: "Floating P/L", format: "currency" },
  { key: "comment", label: "Comment" },
];

export default function CoverageOpenPage() {
  const {
    coverageOpenPositions,
    setCoverageOpenPositions,
    clearCoverageOpenPositions,
    setCoverageHistory,
  } = useStore();

  const handleParse = (text: string) => {
    // Try full report parse first (will also populate history)
    const result = parseCoverageReport(text);
    if (result.openPositions.length > 0) {
      setCoverageOpenPositions(result.openPositions);
      if (result.history.length > 0) {
        setCoverageHistory(result.history);
      }
      return;
    }
    // Fallback: parse as standalone open positions
    const rows = parseFileContent(text);
    const positions = parseCoverageOpenPositions(rows);
    setCoverageOpenPositions(positions);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          COVERAGE 17006 — Open Positions
        </h1>

        {coverageOpenPositions.length > 0 ? (
          <div className="mt-2 flex items-center gap-2 rounded-md border border-green-300 bg-green-50 px-4 py-2">
            <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
            <p className="text-sm text-green-800">
              <span className="font-semibold">{coverageOpenPositions.length} open position(s)</span> loaded.
              {" "}This data was loaded from the Trade History Report (uploaded on the Coverage History page, or upload below).
            </p>
          </div>
        ) : (
          <div className="mt-2 flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-2">
            <Info className="h-4 w-4 text-amber-600 shrink-0" />
            <p className="text-sm text-amber-800">
              Upload the Trade History Report on the{" "}
              <span className="font-semibold">Coverage History</span> page to auto-populate
              both closed and open positions, or upload here.
            </p>
          </div>
        )}
      </div>

      <FileUpload
        onParse={handleParse}
        onClear={clearCoverageOpenPositions}
        label="Upload Trade History Report or Open Positions data (CSV / HTML)"
      />

      <DataTable
        columns={COLUMNS}
        rows={coverageOpenPositions as unknown as Record<string, unknown>[]}
        title="Coverage — Open Positions"
        headerBg="bg-blue-800"
      />
    </div>
  );
}
