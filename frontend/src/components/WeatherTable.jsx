import { getTempColor } from "../utils/formatters";

const rankStyle = (i) => {
  if (i === 0) return { background: "#b8860b", color: "white" };
  if (i === 1) return { background: "#888",    color: "white" };
  if (i === 2) return { background: "#a0522d", color: "white" };
  return { background: "#0D6CAC", color: "white" };
};

const WeatherTable = ({ stations, loading }) => {
  if (loading) return (
    <div style={{ padding: 32, textAlign: "center", fontSize: 12, color: "#888" }}>Loading station data...</div>
  );

  if (!stations.length) return (
    <div style={{ padding: 32, textAlign: "center", fontSize: 12, color: "#888" }}>No stations found.</div>
  );

  return (
    <>
      <style>{`
        .weather-table { width: 100%; border-collapse: collapse; font-size: 11px; background: white; border: 1px solid #d0d0c8; min-width: 600px; }
        .weather-table thead { background: #0D6CAC; }
        .weather-table th { padding: 7px 10px; text-align: left; font-size: 10px; font-weight: 500; color: white; letter-spacing: 0.3px; border-right: 1px solid #2a4a6c; white-space: nowrap; }
        .weather-table th:last-child { border-right: none; }
        .weather-table td { padding: 6px 10px; border-bottom: 1px solid #ebebE5; border-right: 1px solid #ebebE5; color: #333; }
        .weather-table td:last-child { border-right: none; }
        .weather-table tr:nth-child(even) td { background: #fafaf7; }
        .weather-table tr:hover td { background: #f0f4f8 !important; }
        .temp-val { font-family: monospace; font-weight: 600; font-size: 13px; }
        .updated-time { color: #888; font-size: 10px; white-space: nowrap; }
        @media (max-width: 700px) {
          .col-station { display: none; }
          .col-updated { display: none; }
        }
      `}</style>
      <div style={{ overflowX: "auto" }}>
        <table className="weather-table">
          <thead>
            <tr>
              <th style={{ width: 36 }}>#</th>
              <th className="col-station">Station ID</th>
              <th>District</th>
              <th>Mandal</th>
              <th>Location</th>
              <th>Temp (°C)</th>
              <th className="col-updated">Last Updated</th>
            </tr>
          </thead>
          <tbody>
            {stations.map((s, i) => (
              <tr key={s.station_id}>
                <td>
                  <span style={{ ...rankStyle(i), fontSize: 9, padding: "1px 5px", borderRadius: 1, display: "inline-block" }}>{i + 1}</span>
                </td>
                <td className="col-station" style={{ color: "#555" }}>{s.station_id}</td>
                <td>{s.district}</td>
                <td>{s.mandal}</td>
                <td style={{ fontWeight: 500 }}>{s.location}</td>
                <td>
                  <span className="temp-val" style={{ color: getTempColor(s.temperature) }}>{s.temperature}°C</span>
                </td>
                <td className="col-updated updated-time">{s.last_updated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default WeatherTable;