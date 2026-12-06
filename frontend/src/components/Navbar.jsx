const Navbar = () => (
  <nav style={{ background: "#0d2d45", borderBottom: "1px solid #1a4a6c", padding: "0 20px", display: "flex", gap: 0 }}>
    {["Temperature", "District View", "Trends"].map((item, i) => (
      <div key={item} style={{
        padding: "8px 16px", fontSize: 11, cursor: "pointer",
        color: i === 0 ? "#e8a020" : "#7a9cb8",
        borderBottom: i === 0 ? "2px solid #e8a020" : "2px solid transparent"
      }}>{item}</div>
    ))}
  </nav>
);

export default Navbar;