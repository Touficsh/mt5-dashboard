"use client";

import { useStore } from "@/lib/store";
import { parseFileContent, parseClientDeals } from "@/lib/parsers";
import { FileUpload } from "@/components/file-upload";
import { DataTable, type Column } from "@/components/data-table";

const COLUMNS: Column[] = [
  { key: "deal", label: "Deal" },
  { key: "order", label: "Order" },
  { key: "position", label: "Position" },
  { key: "time", label: "Time" },
  { key: "type", label: "Type" },
  { key: "entry", label: "Entry" },
  { key: "symbol", label: "Symbol" },
  { key: "volume", label: "Volume", format: "volume" },
  { key: "price", label: "Price", format: "price" },
  { key: "sl", label: "S/L", format: "price" },
  { key: "tp", label: "T/P", format: "price" },
  { key: "reason", label: "Reason" },
  { key: "commission", label: "Commission", format: "currency" },
  { key: "fee", label: "Fee", format: "currency" },
  { key: "swap", label: "Swap", format: "currency" },
  { key: "profit", label: "Profit", format: "currency" },
  { key: "currency", label: "Currency" },
];

export default function DealsPage() {
  const { clientDeals, setClientDeals, clearClientDeals } = useStore();

  const handleParse = (text: string) => {
    const rows = parseFileContent(text);
    const deals = parseClientDeals(rows);
    setClientDeals(deals);
  };

  const totalProfit = clientDeals.reduce((s, d) => s + d.profit, 0);
  const totalCommission = clientDeals.reduce((s, d) => s + d.commission, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          CLIENT DEALS HISTORY
        </h1>
        <div className="mt-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-2">
          <p className="text-sm text-amber-800">
            Paste MT5 Manager &quot;Deals History&quot; export below.{" "}
            <span className="font-semibold">
              Client LOSS = Broker GAIN here.
            </span>
          </p>
        </div>
      </div>

      <FileUpload
        onParse={handleParse}
        onClear={clearClientDeals}
        label="Upload Client Deals (CSV / HTML)"
      />

      {clientDeals.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Total Deals" value={clientDeals.length.toString()} />
          <StatCard
            label="Total Profit"
            value={formatUSD(totalProfit)}
            color={totalProfit >= 0 ? "green" : "red"}
          />
          <StatCard
            label="Total Commission"
            value={formatUSD(totalCommission)}
            color={totalCommission >= 0 ? "green" : "red"}
          />
        </div>
      )}

      <DataTable
        columns={COLUMNS}
        rows={clientDeals as unknown as Record<string, unknown>[]}
        title="Client Deals"
        headerBg="bg-slate-800"
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: "green" | "red";
}) {
  const colorClass =
    color === "green"
      ? "text-green-700"
      : color === "red"
        ? "text-red-700"
        : "text-slate-900";
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
        {label}
      </p>
      <p className={`text-xl font-bold mt-1 ${colorClass}`}>{value}</p>
    </div>
  );
}

function formatUSD(n: number): string {
  if (n < 0)
    return `(${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`;
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
