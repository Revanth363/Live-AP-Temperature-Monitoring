import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { fetchDistrictStats, fetchScraperInfo } from "../api/weatherApi";

const DistrictView = () => {
  const svgRef        = useRef();
  const containerRef  = useRef();
  const [districtStats, setDistrictStats] = useState([]);
  const [selected, setSelected]           = useState(null);
  const [tooltip, setTooltip]             = useState({ visible: false, x: 0, y: 0 });
  const [loading, setLoading]             = useState(true);
  const [geoProps, setGeoProps]           = useState(null);

  const loadStats = async () => {
    try {
      const res = await fetchDistrictStats();
      setDistrictStats(res.data.stats);
    } catch (err) {
      console.error("Failed to fetch district stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  // Auto-refresh when scraper runs
  useEffect(() => {
    const checkAndRefresh = async () => {
      try {
        const res = await fetchScraperInfo();
        if (res.data.lastRun) {
          const lastRun = new Date(res.data.lastRun);
          const timeSinceLastRun = (Date.now() - lastRun.getTime()) / 1000;
          if (timeSinceLastRun < 30) {
            loadStats();
          }
        }
      } catch (err) {
        console.log("Scraper check failed");
      }
    };

    checkAndRefresh();
    const interval = setInterval(checkAndRefresh, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!districtStats.length) return;

    const drawMap = () => {
      const container = containerRef.current;
      if (!container) return;
      const width  = container.clientWidth;
      const height = Math.max(340, Math.min(520, width * 0.75));

      d3.select(svgRef.current).selectAll("*").remove();

      const svg = d3.select(svgRef.current)
        .attr("width", width)
        .attr("height", height);

      const temps      = districtStats.map(d => d.avgTemp);
      const minT       = d3.min(temps);
      const maxT       = d3.max(temps);
      const colorScale = d3.scaleLinear()
        .domain([minT, (minT + maxT) / 2, maxT])
        .range(["#2166ac", "#fee090", "#d73027"]);

      const statsMap = {};
      districtStats.forEach(d => {
        statsMap[d.district.trim().toLowerCase()] = d;
      });

      d3.json("/ap_districts.geojson").then(geoData => {
        console.log("GeoJSON props:", geoData.features[0].properties);
        setGeoProps(JSON.stringify(geoData.features[0].properties, null, 2));

        const projection = d3.geoMercator().fitSize([width, height], geoData);
        const path       = d3.geoPath().projection(projection);

        const getDistrictName = (props) =>
          props.NEW_DIST || props.dtname || props.DISTRICT || props.district || props.NAME_2 || "";

        svg.selectAll("path")
          .data(geoData.features)
          .enter()
          .append("path")
          .attr("d", path)
          .attr("stroke", "#fff")
          .attr("stroke-width", 1.2)
          .attr("fill", feature => {
            const name  = getDistrictName(feature.properties).trim().toLowerCase();
            const match = findMatch(name, statsMap);
            return match ? colorScale(match.avgTemp) : "#ccc";
          })
          .attr("cursor", "pointer")
          .on("mousemove", (event, feature) => {
            const name  = getDistrictName(feature.properties).trim().toLowerCase();
            const match = findMatch(name, statsMap);
            const rect  = containerRef.current.getBoundingClientRect();
            setTooltip({
              visible: true,
              x:       event.clientX - rect.left + 12,
              y:       event.clientY - rect.top  - 10,
              data:    match,
              geoName: getDistrictName(feature.properties)
            });
          })
          .on("mouseleave", () => setTooltip({ visible: false }))
          .on("click", (event, feature) => {
            const name  = getDistrictName(feature.properties).trim().toLowerCase();
            const match = findMatch(name, statsMap);
            setSelected(match || null);
          });

        if (width > 400) {
          svg.selectAll("text")
            .data(geoData.features)
            .enter()
            .append("text")
            .attr("transform", feature => {
              const [x, y] = path.centroid(feature);
              return `translate(${x},${y})`;
            })
            .attr("text-anchor", "middle")
            .attr("font-size", width > 600 ? "7px" : "5.5px")
            .attr("font-family", "monospace")
            .attr("fill", "#111")
            .attr("pointer-events", "none")
            .text(feature =>
              getDistrictName(feature.properties)
                .replace(/\s*[Dd]istrict\s*/g, "")
                .trim()
            );
        }
      });
    };

    drawMap();

    const observer = new ResizeObserver(drawMap);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();

  }, [districtStats]);

  const temps           = districtStats.map(d => d.avgTemp);
  const minT            = temps.length ? Math.min(...temps) : 20;
  const maxT            = temps.length ? Math.max(...temps) : 45;
  const hottestDistrict = districtStats[0];
  const coldestDistrict = districtStats[districtStats.length - 1];
  const widestRange     = [...districtStats].sort((a, b) => (b.maxTemp - b.minTemp) - (a.maxTemp - a.minTemp))[0];
  const mostStations    = [...districtStats].sort((a, b) => b.stationCount - a.stationCount)[0];

  return (
    <div style={{ padding: "12px 16px", fontFamily: "sans-serif" }}>
      <style>{`
        .dv-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
        .dv-card  { background: white; border: 1px solid #d0d0c8; padding: 8px 12px; }
        .dv-card-label { font-size: 9px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
        .dv-card-value { font-size: 13px; font-weight: 600; font-family: 'Courier New', monospace; margin-top: 3px; }
        .dv-card-sub   { font-size: 10px; color: #888; margin-top: 2px; }
        .dv-layout { display: grid; grid-template-columns: 1fr 260px; gap: 14px; align-items: start; }
        .dv-map-box { background: white; border: 1px solid #d0d0c8; position: relative; }
        .dv-panel { display: flex; flex-direction: column; gap: 10px; }
        .dv-box-header { background: #0D6CAC; padding: 6px 12px; font-size: 11px; color: white; border-bottom: 2px solid #e8a020; font-family: 'Courier New', monospace; letter-spacing: 0.3px; }
        .dv-detail-row { display: flex; justify-content: space-between; padding: 5px 0; }
        .dv-detail-label { font-size: 11px; color: #555; }
        .dv-detail-value { font-size: 12px; font-family: 'Courier New', monospace; font-weight: 600; }
        .dv-rank-table { width: 100%; border-collapse: collapse; font-size: 10px; }
        .dv-rank-table th { padding: 5px 8px; text-align: left; border-bottom: 1px solid #d0d0c8; color: #555; position: sticky; top: 0; background: #f4f4f0; font-family: 'Courier New', monospace; }
        .dv-rank-table td { padding: 4px 8px; border-bottom: 1px solid #f0f0eb; }
        .num { font-family: 'Courier New', monospace; font-weight: 600; }
        .legend-label { font-size: 9px; color: #555; font-family: 'Courier New', monospace; }
        @media (max-width: 900px) { .dv-layout { grid-template-columns: 1fr; } }
        @media (max-width: 600px) { .dv-cards { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 380px) { .dv-cards { grid-template-columns: 1fr; } }
      `}</style>

      {/* Stat cards */}
      {districtStats.length > 0 && (
        <div className="dv-cards">
          {[
            { label: "Hottest District", value: hottestDistrict?.district, sub: `Avg ${hottestDistrict?.avgTemp}°C`,                                    color: "#c0392b" },
            { label: "Coldest District", value: coldestDistrict?.district, sub: `Avg ${coldestDistrict?.avgTemp}°C`,                                    color: "#2166ac" },
            { label: "Widest Range",     value: widestRange?.district,     sub: `${(widestRange?.maxTemp - widestRange?.minTemp).toFixed(1)}°C range`,  color: "#8e44ad" },
            { label: "Most Stations",    value: mostStations?.district,    sub: `${mostStations?.stationCount} stations`,                               color: "#0D6CAC" },
          ].map((s, i) => (
            <div key={i} className="dv-card">
              <div className="dv-card-label">{s.label}</div>
              <div className="dv-card-value" style={{ color: s.color }}>{s.value}</div>
              <div className="dv-card-sub">{s.sub}</div>
            </div>
          ))}
        </div>
      )}

      <div className="dv-layout">

        {/* Map */}
        <div className="dv-map-box" ref={containerRef}>
          <div className="dv-box-header">DISTRICT TEMPERATURE HEATMAP — ANDHRA PRADESH</div>

          {loading && (
            <div style={{ padding: 40, textAlign: "center", fontSize: 12, color: "#888" }}>Loading map data...</div>
          )}

          <div style={{ position: "relative" }}>
            <svg ref={svgRef} style={{ display: "block", width: "100%" }} />

            {tooltip.visible && (
              <div style={{
                position: "absolute", left: tooltip.x, top: tooltip.y,
                background: "#0D6CAC", color: "white", padding: "6px 10px",
                fontSize: 10, pointerEvents: "none", border: "1px solid #e8a020",
                whiteSpace: "nowrap", zIndex: 10, fontFamily: "'Courier New', monospace"
              }}>
                <div style={{ fontWeight: 700, marginBottom: 3, fontSize: 11 }}>{tooltip.geoName}</div>
                {tooltip.data ? (
                  <>
                    <div>Avg: <span style={{ color: "#e8a020" }}>{tooltip.data.avgTemp}°C</span></div>
                    <div>Max: <span style={{ color: "#ff6b6b" }}>{tooltip.data.maxTemp}°C</span></div>
                    <div>Min: <span style={{ color: "#74c0fc" }}>{tooltip.data.minTemp}°C</span></div>
                    <div>Stations: <span style={{ color: "#a8c4e0" }}>{tooltip.data.stationCount}</span></div>
                  </>
                ) : <div style={{ color: "#aaa" }}>No data available</div>}
              </div>
            )}
          </div>

          {/* Legend */}
          <div style={{ padding: "8px 12px", borderTop: "1px solid #e8e8e2", display: "flex", alignItems: "center", gap: 8 }}>
            <span className="legend-label">{minT.toFixed(1)}°C</span>
            <div style={{ flex: 1, height: 10, background: "linear-gradient(to right, #2166ac, #fee090, #d73027)", border: "1px solid #ddd" }} />
            <span className="legend-label">{maxT.toFixed(1)}°C</span>
            <span style={{ fontSize: 9, color: "#888", marginLeft: 4 }}>Avg Temp</span>
          </div>
        </div>

        {/* Right panel */}
        <div className="dv-panel">

          {selected ? (
            <div style={{ background: "white", border: "1px solid #d0d0c8" }}>
              <div className="dv-box-header" style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{selected.district}</span>
                <span style={{ cursor: "pointer", color: "#aaa" }} onClick={() => setSelected(null)}>×</span>
              </div>
              <div style={{ padding: "10px 12px" }}>
                {[
                  { label: "Avg Temperature", value: `${selected.avgTemp}°C`,                                    color: "#e8a020" },
                  { label: "Max Temperature", value: `${selected.maxTemp}°C`,                                    color: "#c0392b" },
                  { label: "Min Temperature", value: `${selected.minTemp}°C`,                                    color: "#2166ac" },
                  { label: "Stations",        value: selected.stationCount,                                      color: "#0D6CAC" },
                  { label: "Temp Range",      value: `${(selected.maxTemp - selected.minTemp).toFixed(1)}°C`,    color: "#8e44ad" },
                ].map((r, i, arr) => (
                  <div key={i} className="dv-detail-row" style={{ borderBottom: i < arr.length - 1 ? "1px solid #f0f0eb" : "none" }}>
                    <span className="dv-detail-label">{r.label}</span>
                    <span className="dv-detail-value" style={{ color: r.color }}>{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ background: "white", border: "1px solid #d0d0c8", padding: 16, textAlign: "center", fontSize: 11, color: "#888" }}>
              Click any district on the map to see details
            </div>
          )}

          {/* Ranking table */}
          <div style={{ background: "white", border: "1px solid #d0d0c8" }}>
            <div className="dv-box-header">ALL DISTRICTS — AVG TEMP RANKING</div>
            <div style={{ maxHeight: 340, overflowY: "auto" }}>
              <table className="dv-rank-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>District</th>
                    <th style={{ textAlign: "right" }}>Avg°C</th>
                    <th style={{ textAlign: "right" }}>Max°C</th>
                  </tr>
                </thead>
                <tbody>
                  {districtStats.map((d, i) => (
                    <tr key={d.district}
                      onClick={() => setSelected(d)}
                      style={{ cursor: "pointer", background: selected?.district === d.district ? "#f0f4f8" : i % 2 === 0 ? "white" : "#fafaf7" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f0f4f8"}
                      onMouseLeave={e => e.currentTarget.style.background = selected?.district === d.district ? "#f0f4f8" : i % 2 === 0 ? "white" : "#fafaf7"}
                    >
                      <td style={{ color: "#999" }}>{i + 1}</td>
                      <td style={{ fontWeight: 500 }}>{d.district}</td>
                      <td className="num" style={{ color: tempColor(d.avgTemp), textAlign: "right" }}>{d.avgTemp}</td>
                      <td className="num" style={{ color: "#c0392b", textAlign: "right" }}>{d.maxTemp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

      
    </div>
  );
};

const findMatch = (geoName, statsMap) => {
  if (!geoName) return null;
  const g = geoName.trim().toLowerCase();
  
  // Manual mapping for name mismatches
  const nameMap = {
    "ysr kadapa": "y.s.r",
    "sri sathya sai": "sri sathyasai",
    "dr. b.r. ambedkar konaseema": "kakinada",
    "ntr": "vijayawada",
    "palnadu": "guntur",
  };
  
  const mapped = nameMap[g] || g;
  if (statsMap[mapped]) return statsMap[mapped];
  
  if (statsMap[g]) return statsMap[g];
  for (const key of Object.keys(statsMap)) {
    if (g.includes(key) || key.includes(g)) return statsMap[key];
    const gWords = g.split(" ");
    const kWords = key.split(" ");
    if (gWords.some(w => w.length > 4 && kWords.some(k => k.includes(w) || w.includes(k)))) return statsMap[key];
  }
  return null;
};

const tempColor = (temp) => {
  if (temp >= 40) return "#c0392b";
  if (temp >= 35) return "#e67e22";
  if (temp >= 30) return "#d4ac0d";
  return "#27ae60";
};

export default DistrictView;