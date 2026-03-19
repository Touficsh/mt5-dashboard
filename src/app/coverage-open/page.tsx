"use client";

import { useStore } from "@/lib/store";
import { parseFileContent, parseCoverageOpenPositions } from "@/lib/parsers";
import { FileUpload } from "@/components/file-upload";
import { DataTable, type Column } from "@/components/data-table";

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
  } = useStore();

  const handleParse = (text: string) => {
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
        <div className="mt-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-2">
          <p className="text-sm text-amber-800">
            Paste &quot;Open Positions&quot; section from Trade History Report.
          </p>
        </div>
      </div>

      <FileUpload
        onParse={handleParse}
        onClear={clearCoverageOpenPositions}
        label="Upload Coverage Open Positions (CSV / HTML)"
      />

      <DataTable
        columns={COLUMNS}
        rows={coverageOpenPositions as unknown as Record<string, unknown>[]}
        title="Coverage — Open Positions"
        headerBg="bg-slate-800"
      />
    </div>
  );
}
