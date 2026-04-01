export interface TrackedSymbol {
  symbol: string;
  category: string;
  notes: string;
  active: boolean;
}

export interface ClientDeal {
  deal: string;
  order: string;
  position: string;
  time: string;
  type: string;
  entry: string;
  symbol: string;
  volume: number;
  price: number;
  sl: number;
  tp: number;
  reason: string;
  commission: number;
  fee: number;
  swap: number;
  profit: number;
  currency: string;
}

export interface CoverageHistoryTrade {
  timeOpen: string;
  position: string;
  symbol: string;
  type: string;
  volume: number;
  priceOpen: number;
  sl: number;
  tp: number;
  timeClose: string;
  priceClose: number;
  commission: number;
  swap: number;
  profit: number;
}

export interface CoverageOpenPosition {
  timeOpen: string;
  position: string;
  symbol: string;
  type: string;
  volume: number;
  openPrice: number;
  sl: number;
  tp: number;
  marketPrice: number;
  swap: number;
  floatingPL: number;
  comment: string;
}

export interface DashboardRow {
  symbol: string;
  category: string;
  // Client side
  clientDeals: number;
  clientVolume: number;
  clientGrossPL: number;
  clientCommission: number;
  clientSwap: number;
  brokerPLFromClients: number;
  // Coverage side
  coverageTrades: number;
  coverageProfit: number;
  coverageCommission: number;
  coverageNetPL: number;
  // Net
  netBrokerPL: number;
  winRateClients: number;
  avgBrokerPLPerDeal: number;
}

export interface OpenPositionRow {
  symbol: string;
  direction: string;
  volume: number;
  openPrice: number;
  marketPrice: number;
  floatingPL: number;
  swap: number;
  position: string;
  opened: string;
}
