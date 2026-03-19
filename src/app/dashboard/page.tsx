"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { computeDashboard } from "@/lib/dashboard-calc";
import { DataTable, type Column } from "@/components/data-table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from "recharts";

const CLOSED_COLUMNS: Column[] = [
  { key: "symbol", label: "Symbol" },
  { key: "category", label: "Category" },
  { key: "clientDeals", label: "Client Deals", format: "number" },
  { key: "clientVolume", label: "Client Vol (Lots)", format: "volume" },
  { key: "clientGrossPL", label: "Client Gross P/L (USD)", format: "currency" },
  { key: "clientCommission", label: "Client Comm (USD)", format: "currency" },
  { key: "clientSwap", label: "Client Swap (USD)", format: "currency" },
  { key: "brokerPLFromClients", label: "Broker P/L from Clients", format: "currency" },
  { key: "coverageTrades", label: "Coverage Trades", format: "number" },
  { key: "coverageProfit", label: "Coverage Profit", format: "currency" },
  { key: "coverageCommission", label: "Coverage Comm", format: "currency" },
  { key: "coverageNetPL", label: "Coverage Net P/L", format: "currency" },
  { key: "netBrokerPL", label: "NET BROKER P/L (USD)", format: "currency" },
  { key: "winRateClients", label: "Win Rate Clients", format: "percent" },
  { key: "avgBrokerPLPerDeal", label: "Avg Broker P/L/Deal", format: "currency" },
];

const OPEN_COLUMNS: Column[] = [
  { key: "symbol", label: "Symbol" },
  { key: "direction", label: "Direction" },
  { key: "volume", label: "Volume (Lots)", format: "volume" },
  { key: "openPrice", label: "Open Price", format: "price" },
  { key: "marketPrice", label: "Market Price", format: "price" },
  { key: "floatingPL", label: "Floating P/L (USD)", format: "currency" },
  { key: "swap", label: "Swap (USD)", format: "currency" },
  { key: "position", label: "Position #" },
  { key: "opened", label: "Opened" },
];

export default function DashboardPage() {
  const { symbols, clientDeals, coverageHistory, coverageOpenPositions } =
    useStore();

  const { closedTrades, openPositions, totals } = useMemo(
    () =>
      computeDashboard(
        symbols,
        clientDeals,
        coverageHistory,
        coverageOpenPositions
      ),
    [symbols, clientDeals, coverageHistory, coverageOpenPositions]
  );

  const chartData = closedTrades.map((row) => ({
    symbol: row.symbol,
    "Broker P/L from Clients": row.brokerPLFromClients,
    "Coverage Net P/L": row.coverageNetPL,
    "Net Broker P/L": row.netBrokerPL,
  }));

  const hasData =
    clientDeals.length > 0 ||
    coverageHistory.length > 0 ||
    coverageOpenPositions.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          BROKER P/L DASHBOARD — GOLD & NASDAQ
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Coverage Account 17006 &middot; Last refreshed:{" "}
          {new Date().toLocaleString()}
        </p>
      </div>

      {/* P/L Logic Banner */}
      <div className="rounded-md border border-yellow-300 bg-yellow-50 px-4 py-3">
        <p className="text-sm text-yellow-800">
          <span className="font-semibold">P/L Logic:</span> Client Deals →{" "}
          <span className="font-bold">INVERTED</span> (Client Loss = Broker
          Gain) | Coverage 17006 →{" "}
          <span className="font-bold">DIRECT</span> (Coverage Loss = Broker
          Loss)
        </p>
      </div>

      {!hasData && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
          <p className="text-slate-400 text-sm">
            No data loaded. Upload Client Deals, Coverage History, and Coverage
            Open Positions to populate the dashboard.
          </p>
        </div>
      )}

      {/* Closed Trades Table */}
      <DataTable
        columns={CLOSED_COLUMNS}
        rows={closedTrades as unknown as Record<string, unknown>[]}
        title="CLOSED TRADES — BROKER NET P/L BY SYMBOL"
        headerBg="bg-slate-800"
        totalRow={totals as unknown as Record<string, unknown>}
      />

      {/* Bar Chart */}
      {closedTrades.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4">
            Net Broker P/L by Symbol
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="symbol" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${v.toLocaleString()}`} />
              <Tooltip
                formatter={(value) => {
                  const num = Number(value);
                  return [`$${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`];
                }}
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "none",
                  borderRadius: "8px",
                  color: "#f8fafc",
                  fontSize: "12px",
                }}
                labelStyle={{ color: "#94a3b8" }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="Broker P/L from Clients" stackId="a" fill="#3b82f6" />
              <Bar dataKey="Coverage Net P/L" stackId="a" fill="#f59e0b" />
              <Bar dataKey="Net Broker P/L">
                {chartData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={entry["Net Broker P/L"] >= 0 ? "#22c55e" : "#ef4444"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Open Positions Table */}
      <DataTable
        columns={OPEN_COLUMNS}
        rows={openPositions as unknown as Record<string, unknown>[]}
        title="OPEN POSITIONS — Coverage Account 17006"
        headerBg="bg-blue-800"
      />
    </div>
  );
}
