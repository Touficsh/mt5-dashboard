export default function InstructionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          HOW TO USE THE BROKER P/L DASHBOARD
        </h1>
        <p className="text-slate-500 mt-1">
          Follow these steps to populate the dashboard with your MT5 data.
        </p>
      </div>

      {/* P/L Logic Explanation */}
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-5">
        <h2 className="text-sm font-bold text-amber-900 uppercase tracking-wide mb-3">
          P/L Logic — Read First
        </h2>
        <div className="space-y-3 text-sm text-amber-800">
          <div>
            <p className="font-semibold">CLIENT DEALS (Client Deals page):</p>
            <ul className="ml-4 mt-1 space-y-0.5 text-xs">
              <li>&bull; This is data from your MT5 Manager Deals History &mdash; these are YOUR CLIENTS&apos; trades.</li>
              <li>&bull; When a client LOSES, you (the broker) GAIN &mdash; the dashboard INVERTS this P/L automatically.</li>
              <li>&bull; Formula: Broker Gain from Clients = -1 &times; (Client Profit + Commission + Swap)</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold">COVERAGE ACCOUNT 17006 (Coverage History page):</p>
            <ul className="ml-4 mt-1 space-y-0.5 text-xs">
              <li>&bull; This is the hedge/LP account. Its P/L is DIRECT &mdash; coverage loss = your loss.</li>
              <li>&bull; Upload the full Trade History Report &mdash; both Positions and Open Positions are extracted automatically.</li>
              <li>&bull; Formula: Coverage Net P/L = Coverage Profit + Commission + Swap (as-is)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="grid gap-5">
        <StepCard
          step={1}
          title="CLIENT DEALS (MT5 Manager Deals History)"
          color="blue"
          details={[
            "Go to MT5 Manager → Trades/Deals → Select date range → Right-click → Export to HTML.",
            "Open in browser → copy all data rows (from Deal column) → upload into 'Client Deals' page.",
            "Column order must match exactly: Deal, Order, Position, Time, Type, Entry, Symbol, Volume, Price, S/L, T/P, Reason, Commission, Swap, Profit, Currency",
          ]}
        />

        <StepCard
          step={2}
          title="COVERAGE 17006 — Trade History Report"
          color="teal"
          details={[
            "From your LP/external MT5: Export the Trade History Report for account 17006 → Open in browser.",
            "Upload the full report into the 'Coverage History' page.",
            "The system will automatically extract BOTH closed positions (history) AND open positions from the same file.",
            "History columns: Time(Open), Position, Symbol, Type, Volume, Price(Open), S/L, T/P, Time(Close), Price(Close), Commission, Swap, Profit",
            "Open Pos columns: Time(Open), Position, Symbol, Type, Volume, Open Price, S/L, T/P, Market Price, Swap, Floating P/L, Comment",
          ]}
        />

        <StepCard
          step={3}
          title="MANAGE SYMBOLS"
          color="amber"
          details={[
            "Go to 'Symbol Tracker'. XAUUSD, NQ100.H6, UT100-20 are pre-loaded.",
            "To add a symbol: click 'Add Symbol', enter its exact MT5 name, set Active = YES.",
            "To hide a symbol: toggle the Active switch to OFF.",
            "To remove a symbol: click the trash icon.",
          ]}
        />

        <StepCard
          step={4}
          title="VIEW DASHBOARD"
          color="green"
          details={[
            "Go to 'P/L Dashboard'. The dashboard shows per symbol:",
            "• CLIENT side: Total Deals, Volume, Gross P/L, Commission, Swap, Broker P/L from Clients",
            "• COVERAGE side: Trades, Profit, Commission, Coverage Net P/L",
            "• NET BROKER P/L = Broker P/L from Clients + Coverage Net P/L",
            "• OPEN POSITIONS section shows floating P/L on coverage account per symbol",
          ]}
        />
      </div>
    </div>
  );
}

function StepCard({
  step,
  title,
  details,
  color = "blue",
}: {
  step: number;
  title: string;
  details: string[];
  color?: "blue" | "teal" | "amber" | "green";
}) {
  const colorMap = {
    blue: "bg-blue-600",
    teal: "bg-teal-600",
    amber: "bg-amber-600",
    green: "bg-green-600",
  };
  const bgColor = colorMap[color];

  return (
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden shadow-sm">
      <div className={`${bgColor} px-5 py-3 flex items-center gap-3`}>
        <span className="flex items-center justify-center h-7 w-7 rounded-full bg-white text-slate-800 text-sm font-bold">
          {step}
        </span>
        <h3 className="text-white font-semibold text-sm">{title}</h3>
      </div>
      <div className="p-5">
        <ul className="space-y-1.5">
          {details.map((detail, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
              <span className="text-slate-400 mt-0.5 shrink-0">&#8226;</span>
              {detail}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
