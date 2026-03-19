"use client";

import { useStore } from "@/lib/store";
import { parseFileContent, parseCoverageReport, parseCoverageHistory } from "@/lib/parsers";
import { FileUpload } from "@/components/file-upload";
import { DataTable, type Column } from "@/components/data-table";
import { Upload, CheckCircle2 } from "lucide-react";

const COLUMNS: Column[] = [
  { key: "timeOpen", label: "Time (Open)" },
  { key: "position", label: "Position" },
  { key: "symbol", label: "Symbol" },
  { key: "type", label: "Type" },
  { key: "volume", label: "Volume", format: "volume" },
  { key: "priceOpen", label: "Price (Open)", format: "price" },
  { key: "sl", label: "S/L", format: "price" },
  { key: "tp", label: "T/P", format: "price" },
  { key: "timeClose", label: "Time (Close)" },
  { key: "priceClose", label: "Price (Close)", format: "price" },
  { key: "commission", label: "Commission", format: "currency" },
  { key: "swap", label: "Swap", format: "currency" },
  { key: "profit", label: "Profit", format: "currency" },
];

export default function CoverageHistoryPage() {
  const {
    coverageHistory,
    setCoverageHistory,
    clearCoverageHistory,
    coverageOpenPositions,
    setCoverageOpenPositions,
    clearCoverageOpenPositions,
  } = useStore();

  const handleFullReportParse = (text: string) => {
    const result = parseCoverageReport(text);
    if (result.history.length > 0) {
      setCoverageHistory(result.history);
    }
    if (result.openPositions.length > 0) {
      setCoverageOpenPositions(result.openPositions);
    }
    // If no open positions were found but history was, that's fine
    // If neither was found, try parsing as history-only as fallback
    if (result.history.length === 0 && result.openPositions.length === 0) {
      const rows = parseFileContent(text);
      const trades = parseCoverageHistory(rows);
      setCoverageHistory(trades);
    }
  };

  const handleClear = () => {
    clearCoverageHistory();
    clearCoverageOpenPositions();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          COVERAGE ACCOUNT 17006
        </h1>
        <div className="mt-2 rounded-md border border-blue-300 bg-blue-50 px-4 py-3">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Upload the full Trade History Report</span> for account 17006.
            The system will automatically extract both{" "}
            <span className="font-bold">Closed Positions</span> (history) and{" "}
            <span className="font-bold">Open Positions</span> from the same file.
          </p>
          <p className="text-xs text-blue-600 mt-1">
            Coverage LOSS = Broker LOSS &mdash; P/L is DIRECT (as-is).
          </p>
        </div>
      </div>

      <FileUpload
        onParse={handleFullReportParse}
        onClear={handleClear}
        label="Upload Trade History Report (CSV / HTML) — Covers both History & Open Positions"
      />

      {/* Status indicators */}
      {(coverageHistory.length > 0 || coverageOpenPositions.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${
            coverageHistory.length > 0
              ? "border-green-200 bg-green-50"
              : "border-slate-200 bg-slate-50"
          }`}>
            {coverageHistory.length > 0 ? (
              <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
            ) : (
              <Upload className="h-5 w-5 text-slate-400 shrink-0" />
            )}
            <div>
              <p className={`text-sm font-medium ${
                coverageHistory.length > 0 ? "text-green-800" : "text-slate-500"
              }`}>
                Closed Positions (History)
              </p>
              <p className="text-xs text-slate-500">
                {coverageHistory.length > 0
                  ? `${coverageHistory.length} trades loaded`
                  : "No data yet"}
              </p>
            </div>
          </div>
          <div className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${
            coverageOpenPositions.length > 0
              ? "border-green-200 bg-green-50"
              : "border-slate-200 bg-slate-50"
          }`}>
            {coverageOpenPositions.length > 0 ? (
              <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
            ) : (
              <Upload className="h-5 w-5 text-slate-400 shrink-0" />
            )}
            <div>
              <p className={`text-sm font-medium ${
                coverageOpenPositions.length > 0 ? "text-green-800" : "text-slate-500"
              }`}>
                Open Positions
              </p>
              <p className="text-xs text-slate-500">
                {coverageOpenPositions.length > 0
                  ? `${coverageOpenPositions.length} positions loaded`
                  : "No data yet"}
              </p>
            </div>
          </div>
        </div>
      )}

      <DataTable
        columns={COLUMNS}
        rows={coverageHistory as unknown as Record<string, unknown>[]}
        title="Coverage — Closed Positions (History)"
        headerBg="bg-slate-800"
      />
    </div>
  );
}
