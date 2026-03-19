"use client";

import { useStore } from "@/lib/store";
import { parseFileContent, parseCoverageHistory } from "@/lib/parsers";
import { FileUpload } from "@/components/file-upload";
import { DataTable, type Column } from "@/components/data-table";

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
  const { coverageHistory, setCoverageHistory, clearCoverageHistory } =
    useStore();

  const handleParse = (text: string) => {
    const rows = parseFileContent(text);
    const trades = parseCoverageHistory(rows);
    setCoverageHistory(trades);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          COVERAGE ACCOUNT 17006
        </h1>
        <div className="mt-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-2">
          <p className="text-sm text-amber-800">
            Trade History Report &mdash; Paste &quot;Positions&quot; section
            below.{" "}
            <span className="font-semibold">
              Coverage LOSS = Broker LOSS here.
            </span>
          </p>
        </div>
      </div>

      <FileUpload
        onParse={handleParse}
        onClear={clearCoverageHistory}
        label="Upload Coverage History (CSV / HTML)"
      />

      <DataTable
        columns={COLUMNS}
        rows={coverageHistory as unknown as Record<string, unknown>[]}
        title="Coverage — Closed Positions"
        headerBg="bg-slate-800"
      />
    </div>
  );
}
