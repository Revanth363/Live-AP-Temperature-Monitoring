import { useEffect, useState } from "react";
import { fetchTotalCount, fetchTopStations, fetchDistricts } from "../api/weatherApi";

const StatsBar = () => {
  const [totalCount, setTotalCount] = useState("--");
  const [hottest, setHottest] = useState(null);
  const [coldest, setColdest] = useState(null);
  const [districtCount, setDistrictCount] = useState("--");

  useEffect(() => {
    fetchTotalCount()
      .then(res => setTotalCount(res.data.count))
      .catch(() => setTotalCount("--"));

    fetchTopStations("hottest")
      .then(res => setHottest(res.data.stations?.[0] || null))
      .catch(() => setHottest(null));

    fetchTopStations("coolest")
      .then(res => setColdest(res.data.stations?.[0] || null))
      .catch(() => setColdest(null));

    fetchDistricts()
      .then(res => setDistrictCount(res.data.districts?.length || "--"))
      .catch(() => setDistrictCount("--"));
  }, []);

  const stats = [
    { label: "Total Stations", value: totalCount,                                  sub: "Active & reporting" },
    { label: "Highest Temp",   value: hottest ? `${hottest.temperature}°C` : "--", sub: hottest ? `${hottest.location}, ${hottest.district}` : "--", color: "#c0392b" },
    { label: "Lowest Temp",    value: coldest ? `${coldest.temperature}°C` : "--", sub: coldest ? `${coldest.location}, ${coldest.district}` : "--", color: "#27ae60" },
    { label: "Districts",      value: districtCount,                               sub: "Across Andhra Pradesh" },
  ];

  return (
    <>
      <style>{`
        .stats-bar { background: white; border-bottom: 1px solid #d0d0c8; display: grid; grid-template-columns: repeat(4, 1fr); }
        .stat-item { padding: 8px 14px; border-right: 1px solid #e8e8e2; }
        .stat-item:last-child { border-right: none; }
        .stat-label { font-size: 9px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
        .stat-value { font-size: 20px; font-weight: 500; font-family: monospace; margin-top: 2px; }
        .stat-sub { font-size: 10px; color: #888; margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        @media (max-width: 600px) {
          .stats-bar { grid-template-columns: repeat(2, 1fr); }
          .stat-item:nth-child(2) { border-right: none; }
          .stat-item:nth-child(1),
          .stat-item:nth-child(2) { border-bottom: 1px solid #e8e8e2; }
          .stat-value { font-size: 16px; }
          .stat-sub { font-size: 9px; }
        }
      `}</style>
      <div className="stats-bar">
        {stats.map((s, i) => (
          <div key={i} className="stat-item">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color || "#0D6CAC" }}>{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>
    </>
  );
};

export default StatsBar;