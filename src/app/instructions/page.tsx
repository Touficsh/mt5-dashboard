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
          P/L Logic — How It Works
        </h2>
        <div className="space-y-2 text-sm text-amber-800">
          <p>
            <span className="font-semibold">Client Deals (from MT5 Manager):</span>{" "}
            P/L is <span className="font-bold">INVERTED</span>. When the client
            loses money, the broker gains. Client Loss = Broker Gain.
          </p>
          <p>
            <span className="font-semibold">Coverage Account (17006):</span>{" "}
            P/L is <span className="font-bold">DIRECT</span>. Coverage losses are
            broker losses. Coverage Loss = Broker Loss.
          </p>
          <p>
            <span className="font-semibold">Net Broker P/L</span> = Broker P/L
            from Clients + Coverage Net P/L
          </p>
        </div>
      </div>

      {/* Steps */}
      <div className="grid gap-5">
        <StepCard
          step={1}
          title="Upload Client Deals"
          description="Export your client deals from MT5 Manager → Deals History. Save as CSV or copy/paste from the HTML export. Then go to the Client Deals page and upload the file."
          details={[
            "In MT5 Manager, go to Deals History",
            "Select the date range you want to analyze",
            "Export to CSV or copy the HTML table",
            "Navigate to Client Deals page in the sidebar",
            "Upload or paste the data",
          ]}
        />

        <StepCard
          step={2}
          title="Upload Coverage History"
          description="From your coverage account's Trade History Report, grab the Positions (closed trades) section. This is the coverage account's closed P/L."
          details={[
            "Open the Trade History Report for account 17006",
            "Find the Positions section (closed trades)",
            "Export or copy that section",
            "Navigate to Coverage History page",
            "Upload the file",
          ]}
        />

        <StepCard
          step={3}
          title="Upload Coverage Open Positions"
          description="From the same Trade History Report, grab the Open Positions section. This shows unrealized floating P/L on your coverage account."
          details={[
            "In the same Trade History Report",
            "Find the Open Positions section",
            "Export or copy that section",
            "Navigate to Coverage Open Pos page",
            "Upload the file",
          ]}
        />

        <StepCard
          step={4}
          title="Manage Symbols in Symbol Tracker"
          description="Add or edit the symbols you want to track. The dashboard will only show data for symbols listed here. Use exact MT5 symbol names (e.g., XAUUSD, NQ100.H6)."
          details={[
            "Go to Symbol Tracker page",
            "Default symbols: XAUUSD, NQ100.H6, UT100-20",
            "Add new symbols with their category and notes",
            "Toggle symbols active/inactive to include or exclude from the dashboard",
            "Symbol names must match MT5 exactly",
          ]}
        />

        <StepCard
          step={5}
          title="View the Dashboard"
          description="Once you have uploaded all three data sources and configured your symbols, navigate to the P/L Dashboard to see your Broker Net P/L broken down by symbol."
          details={[
            "Go to P/L Dashboard in the sidebar",
            "Closed Trades section shows broker net P/L per symbol",
            "Open Positions section shows current floating P/L on coverage",
            "A bar chart visualizes net P/L by symbol",
            "All values are in USD",
          ]}
        />
      </div>
    </div>
  );
}

function StepCard({
  step,
  title,
  description,
  details,
}: {
  step: number;
  title: string;
  description: string;
  details: string[];
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden shadow-sm">
      <div className="bg-blue-600 px-5 py-3 flex items-center gap-3">
        <span className="flex items-center justify-center h-7 w-7 rounded-full bg-white text-blue-600 text-sm font-bold">
          {step}
        </span>
        <h3 className="text-white font-semibold text-sm">{title}</h3>
      </div>
      <div className="p-5">
        <p className="text-sm text-slate-600 mb-3">{description}</p>
        <ul className="space-y-1.5">
          {details.map((detail, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-500">
              <span className="text-blue-400 mt-0.5 shrink-0">&#8226;</span>
              {detail}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
