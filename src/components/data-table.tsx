"use client";

export interface Column {
  key: string;
  label: string;
  format?: "number" | "currency" | "percent" | "volume" | "price";
}

interface DataTableProps {
  columns: Column[];
  rows: Record<string, unknown>[];
  title?: string;
  headerBg?: string;
  totalRow?: Record<string, unknown>;
}

function formatValue(value: unknown, format?: Column["format"]): string {
  if (value === null || value === undefined || value === "") return "—";

  if (format === "currency") {
    const num = Number(value);
    if (isNaN(num)) return String(value);
    if (num < 0) return `(${Math.abs(num).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`;
    return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  if (format === "number") {
    const num = Number(value);
    if (isNaN(num)) return String(value);
    return num.toLocaleString("en-US");
  }

  if (format === "percent") {
    const num = Number(value);
    if (isNaN(num)) return String(value);
    return `${num.toFixed(1)}%`;
  }

  if (format === "volume") {
    const num = Number(value);
    if (isNaN(num)) return String(value);
    return num.toFixed(2);
  }

  if (format === "price") {
    const num = Number(value);
    if (isNaN(num)) return String(value);
    return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 5 });
  }

  return String(value);
}

function getCurrencyColor(value: unknown): string {
  const num = Number(value);
  if (isNaN(num) || num === 0) return "text-slate-700";
  return num > 0 ? "text-green-700 font-semibold" : "text-red-700 font-semibold";
}

export function DataTable({ columns, rows, title, headerBg = "bg-slate-800", totalRow }: DataTableProps) {
  return (
    <div className="rounded-lg border border-slate-200 overflow-hidden shadow-sm">
      {title && (
        <div className={`${headerBg} px-4 py-3`}>
          <h3 className="text-sm font-bold text-white uppercase tracking-wide">{title}</h3>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider whitespace-nowrap"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-slate-400">
                  No data available. Upload a file to populate this table.
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  {columns.map((col) => {
                    const isCurrency = col.format === "currency";
                    return (
                      <td
                        key={col.key}
                        className={`px-3 py-2 whitespace-nowrap ${
                          isCurrency ? getCurrencyColor(row[col.key]) : "text-slate-700"
                        }`}
                      >
                        {formatValue(row[col.key], col.format)}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
            {totalRow && (
              <tr className="bg-slate-800 font-bold">
                {columns.map((col) => {
                  const isCurrency = col.format === "currency";
                  const num = Number(totalRow[col.key]);
                  const color = isCurrency && !isNaN(num) && num !== 0
                    ? num > 0 ? "text-green-300" : "text-red-300"
                    : "text-white";
                  return (
                    <td key={col.key} className={`px-3 py-2.5 whitespace-nowrap ${color}`}>
                      {formatValue(totalRow[col.key], col.format)}
                    </td>
                  );
                })}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
