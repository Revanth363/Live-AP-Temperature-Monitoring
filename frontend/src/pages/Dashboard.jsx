import { useState } from "react";
import { useWeather } from "../hooks/useWeather";
import { formatCountdown } from "../utils/formatters";
import StatsBar from "../components/StatsBar";
import SearchBar from "../components/SearchBar";
import WeatherTable from "../components/WeatherTable";

const Dashboard = ({ countdown, loadStations: externalLoad, search: externalSearch, stations: externalStations, loading: externalLoading }) => {
  const internal = useWeather();

  const stations    = externalStations  ?? internal.stations;
  const loading     = externalLoading   ?? internal.loading;
  const countdown_  = countdown         ?? internal.countdown;
  const loadStations = externalLoad     ?? internal.loadStations;
  const search      = externalSearch    ?? internal.search;

  const [sortMode, setSortMode] = useState("hottest");
  const displayedStations = [...stations].sort((a, b) =>
    sortMode === "hottest" ? b.temperature - a.temperature : a.temperature - b.temperature
  );

  return (
    <div style={{ background: "#f4f4f0", fontFamily: "sans-serif" }}>
      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
        * { box-sizing: border-box; }
        .toolbar { background: #f9f9f6; border-bottom: 1px solid #d8d8d0; padding: 8px 16px; display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
        .table-wrap { padding: 12px 16px; overflow-x: auto; }
        .section-label { font-size: 11px; color: #555; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; border-left: 3px solid #e8a020; padding-left: 8px; }
        .footer { background: #0D6CAC; color: #7a9cb8; font-size: 10px; padding: 6px 16px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 4px; margin-top: 8px; }
      `}</style>

      <StatsBar stations={stations} />

      <div className="toolbar">
        <SearchBar onSearch={search} onClear={loadStations} />
      </div>

      <div className="table-wrap">
        <div
          className="section-label"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            borderLeft: `3px solid ${sortMode === "coolest" ? "#2e7d32" : "#e8a020"}`,
          }}
        >
          <span>
            {stations.length === 12
              ? (sortMode === "hottest" ? "Top 12 Hottest Stations" : "Top 12 Coolest Stations")
              : `${stations.length} Station(s) Found`} — {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}
          </span>
          <select
            value={sortMode}
            onChange={(e) => {
              const next = e.target.value;
              setSortMode(next);
              loadStations(next);
            }}
            style={{ fontSize: 11, padding: "2px 4px", border: "1px solid #ccc", background: "white", color: "#333", cursor: "pointer" }}
          >
            <option value="hottest">Hottest</option>
            <option value="coolest">Coldest</option>
          </select>
        </div>
        <WeatherTable stations={displayedStations} loading={loading} />
      </div>

      <div className="footer">
        <span>Data source: Andhra Pradesh Ground Stations</span>
        <span>Auto-refresh every 10 min | {stations.length} stations shown</span>
      </div>
    </div>
  );
};

export default Dashboard;