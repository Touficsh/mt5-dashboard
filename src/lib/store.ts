"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  TrackedSymbol,
  ClientDeal,
  CoverageHistoryTrade,
  CoverageOpenPosition,
} from "./types";

interface AppState {
  // Symbol Tracker
  symbols: TrackedSymbol[];
  addSymbol: (symbol: TrackedSymbol) => void;
  updateSymbol: (index: number, symbol: TrackedSymbol) => void;
  removeSymbol: (index: number) => void;
  toggleSymbolActive: (index: number) => void;

  // Client Deals
  clientDeals: ClientDeal[];
  setClientDeals: (deals: ClientDeal[]) => void;
  clearClientDeals: () => void;

  // Coverage History
  coverageHistory: CoverageHistoryTrade[];
  setCoverageHistory: (trades: CoverageHistoryTrade[]) => void;
  clearCoverageHistory: () => void;

  // Coverage Open Positions
  coverageOpenPositions: CoverageOpenPosition[];
  setCoverageOpenPositions: (positions: CoverageOpenPosition[]) => void;
  clearCoverageOpenPositions: () => void;
}

const DEFAULT_SYMBOLS: TrackedSymbol[] = [
  { symbol: "XAUUSD", category: "Gold (XAU)", notes: "Spot Gold vs USD", active: true },
  { symbol: "NQ100.H6", category: "Nasdaq (NQ)", notes: "Nasdaq H6 rollover", active: true },
  { symbol: "UT100-20", category: "Nasdaq (UT)", notes: "Nasdaq CFD variant", active: true },
];

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      symbols: DEFAULT_SYMBOLS,
      addSymbol: (symbol) =>
        set((state) => ({ symbols: [...state.symbols, symbol] })),
      updateSymbol: (index, symbol) =>
        set((state) => ({
          symbols: state.symbols.map((s, i) => (i === index ? symbol : s)),
        })),
      removeSymbol: (index) =>
        set((state) => ({
          symbols: state.symbols.filter((_, i) => i !== index),
        })),
      toggleSymbolActive: (index) =>
        set((state) => ({
          symbols: state.symbols.map((s, i) =>
            i === index ? { ...s, active: !s.active } : s
          ),
        })),

      clientDeals: [],
      setClientDeals: (deals) => set({ clientDeals: deals }),
      clearClientDeals: () => set({ clientDeals: [] }),

      coverageHistory: [],
      setCoverageHistory: (trades) => set({ coverageHistory: trades }),
      clearCoverageHistory: () => set({ coverageHistory: [] }),

      coverageOpenPositions: [],
      setCoverageOpenPositions: (positions) =>
        set({ coverageOpenPositions: positions }),
      clearCoverageOpenPositions: () => set({ coverageOpenPositions: [] }),
    }),
    {
      name: "mt5-dashboard-storage",
    }
  )
);
