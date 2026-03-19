import type {
  TrackedSymbol,
  ClientDeal,
  CoverageHistoryTrade,
  CoverageOpenPosition,
  DashboardRow,
  OpenPositionRow,
} from "./types";

export function computeDashboard(
  symbols: TrackedSymbol[],
  clientDeals: ClientDeal[],
  coverageHistory: CoverageHistoryTrade[],
  coverageOpenPositions: CoverageOpenPosition[]
): { closedTrades: DashboardRow[]; openPositions: OpenPositionRow[]; totals: DashboardRow } {
  const activeSymbols = symbols.filter((s) => s.active);

  // Filter client deals to only "out" entries (closed trades)
  const closedClientDeals = clientDeals.filter(
    (d) => d.entry.toLowerCase() === "out"
  );

  const rows: DashboardRow[] = activeSymbols.map((sym) => {
    // Client side calculations
    const symbolClientDeals = closedClientDeals.filter(
      (d) => d.symbol === sym.symbol
    );
    const clientDealsCount = symbolClientDeals.length;
    const clientVolume = symbolClientDeals.reduce((sum, d) => sum + d.volume, 0);
    const clientGrossPL = symbolClientDeals.reduce(
      (sum, d) => sum + d.profit,
      0
    );
    const clientCommission = symbolClientDeals.reduce(
      (sum, d) => sum + d.commission,
      0
    );
    const clientSwap = symbolClientDeals.reduce((sum, d) => sum + d.swap, 0);

    // Broker P/L from Clients = INVERTED: -1 * (Client Profit + Commission + Swap)
    const brokerPLFromClients = -1 * (clientGrossPL + clientCommission + clientSwap);

    // Coverage side calculations
    const symbolCoverage = coverageHistory.filter(
      (t) => t.symbol === sym.symbol
    );
    const coverageTrades = symbolCoverage.length;
    const coverageProfit = symbolCoverage.reduce(
      (sum, t) => sum + t.profit,
      0
    );
    const coverageCommission = symbolCoverage.reduce(
      (sum, t) => sum + t.commission,
      0
    );
    // Coverage Net P/L = Coverage Profit + Commission + Swap (as-is, DIRECT)
    const coverageSwap = symbolCoverage.reduce((sum, t) => sum + t.swap, 0);
    const coverageNetPL = coverageProfit + coverageCommission + coverageSwap;

    // Net Broker P/L = Broker P/L from Clients + Coverage Net P/L
    const netBrokerPL = brokerPLFromClients + coverageNetPL;

    // Win rate (client deals where profit > 0 means client won, broker lost)
    // From broker perspective: deals where client lost = broker won
    const clientLosses = symbolClientDeals.filter((d) => d.profit < 0).length;
    const winRateClients =
      clientDealsCount > 0 ? (clientLosses / clientDealsCount) * 100 : 0;

    const avgBrokerPLPerDeal =
      clientDealsCount > 0 ? brokerPLFromClients / clientDealsCount : 0;

    return {
      symbol: sym.symbol,
      category: sym.category,
      clientDeals: clientDealsCount,
      clientVolume,
      clientGrossPL,
      clientCommission,
      clientSwap,
      brokerPLFromClients,
      coverageTrades,
      coverageProfit,
      coverageCommission,
      coverageNetPL,
      netBrokerPL,
      winRateClients,
      avgBrokerPLPerDeal,
    };
  });

  // Open positions mapped to active symbols
  const openPositions: OpenPositionRow[] = activeSymbols
    .map((sym) => {
      const pos = coverageOpenPositions.find((p) => p.symbol === sym.symbol);
      if (!pos || pos.volume === 0) {
        return {
          symbol: sym.symbol,
          direction: "No open position",
          volume: 0,
          openPrice: 0,
          marketPrice: 0,
          floatingPL: 0,
          swap: 0,
          position: "",
          opened: "",
        };
      }
      return {
        symbol: pos.symbol,
        direction: pos.type,
        volume: pos.volume,
        openPrice: pos.openPrice,
        marketPrice: pos.marketPrice,
        floatingPL: pos.floatingPL,
        swap: pos.swap,
        position: pos.position,
        opened: pos.timeOpen,
      };
    });

  // Totals
  const totals: DashboardRow = {
    symbol: "TOTAL",
    category: "",
    clientDeals: rows.reduce((s, r) => s + r.clientDeals, 0),
    clientVolume: rows.reduce((s, r) => s + r.clientVolume, 0),
    clientGrossPL: rows.reduce((s, r) => s + r.clientGrossPL, 0),
    clientCommission: rows.reduce((s, r) => s + r.clientCommission, 0),
    clientSwap: rows.reduce((s, r) => s + r.clientSwap, 0),
    brokerPLFromClients: rows.reduce((s, r) => s + r.brokerPLFromClients, 0),
    coverageTrades: rows.reduce((s, r) => s + r.coverageTrades, 0),
    coverageProfit: rows.reduce((s, r) => s + r.coverageProfit, 0),
    coverageCommission: rows.reduce((s, r) => s + r.coverageCommission, 0),
    coverageNetPL: rows.reduce((s, r) => s + r.coverageNetPL, 0),
    netBrokerPL: rows.reduce((s, r) => s + r.netBrokerPL, 0),
    winRateClients:
      rows.reduce((s, r) => s + r.clientDeals, 0) > 0
        ? rows.reduce((s, r) => s + r.winRateClients * r.clientDeals, 0) /
          rows.reduce((s, r) => s + r.clientDeals, 0)
        : 0,
    avgBrokerPLPerDeal: 0,
  };
  totals.avgBrokerPLPerDeal =
    totals.clientDeals > 0
      ? totals.brokerPLFromClients / totals.clientDeals
      : 0;

  return { closedTrades: rows, openPositions, totals };
}
