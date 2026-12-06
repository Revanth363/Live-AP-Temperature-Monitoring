import { useState } from "react";
import { useWeather } from "./hooks/useWeather";
import { formatCountdown } from "./utils/formatters";
import Dashboard from "./pages/Dashboard";
import DistrictView from "./pages/DistrictView";

function App() {
  const [page, setPage] = useState("temperature");
  const { stations, loading, countdown, loadStations, search, lastScraperRun } = useWeather();

  return (
    <div style={{ minHeight: "100vh", background: "#f4f4f0", fontFamily: "'Inter', sans-serif", fontWeight: "bold" }}>
      <style>{`@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }`}</style>

      {/* Header */}
      <div style={{ background: "#0D6CAC", borderBottom: "3px solid #e8a020", padding: "10px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img src="/ap.png" alt="AP Logo" style={{ width: 45, height: 45, objectFit: "contain", transform: "scale(1.5)", flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 15, fontWeight: 500, color: "white", letterSpacing: "0.3px" }}> Live AP Temperature Monitoring</div>
            <div style={{ fontSize: 11, color: "white", marginTop: 1 }}>Andhra Pradesh Weather Stations </div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#0A5089", border: "1px solid #1b7ac9", padding: "3px 8px", borderRadius: 2, fontSize: 10, color: "white" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#4caf50", display: "inline-block", animation: "blink 1.2s infinite" }} />
            LIVE DATA
          </div>
          <div style={{ fontSize: 10, color: "white", marginTop: 4 }}>
            Last fetched: {lastScraperRun
              ? new Date(lastScraperRun).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" })
              : "--"} &nbsp;|&nbsp; Next refresh: {formatCountdown(countdown)}
          </div>
        </div>
      </div>

      {/* Nav */}
      <div style={{ background: "#0A5089", borderBottom: "1px solid #094272", padding: "0 20px", display: "flex", overflowX: "auto" }}>
        {[
          { key: "temperature", label: "Temperature" },
          { key: "district",    label: "District View" },
        ].map(item => (
          <div key={item.key} onClick={() => setPage(item.key)} style={{
            padding: "8px 16px", fontSize: 11, cursor: "pointer", whiteSpace: "nowrap",
            color: page === item.key ? "#e8a020" : "white",
            borderBottom: page === item.key ? "2px solid #e8a020" : "2px solid transparent"
          }}>{item.label}</div>
        ))}
      </div>

      {/* Pages */}
      {page === "temperature" && (
        <Dashboard
          stations={stations}
          loading={loading}
          countdown={countdown}
          loadStations={loadStations}
          search={search}
        />
      )}
      {page === "district" && <DistrictView />}
    </div>
  );
}

export default App;