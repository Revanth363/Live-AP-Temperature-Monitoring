import { useState } from "react";

const SearchBar = ({ onSearch, onClear }) => {
  const [query, setQuery] = useState("");

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.trim().length >= 2) onSearch(val.trim());
    if (val === "") onClear();
  };

  return (
    <>
      <style>{`
        .search-wrap { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex: 1; }
        .search-box { display: flex; align-items: center; gap: 6px; background: white; border: 1px solid #bbb; padding: 4px 8px; border-radius: 2px; min-width: 200px; flex: 1; max-width: 320px; }
        .search-box input { border: none; outline: none; font-size: 11px; color: #333; background: transparent; width: 100%; }
        .search-hint { font-size: 10px; color: #999; }
        @media (max-width: 500px) { .search-hint { display: none; } .search-box { max-width: 100%; } }
      `}</style>
      <div className="search-wrap">
        <span style={{ fontSize: 11, color: "#555", whiteSpace: "nowrap" }}>Search:</span>
        <div className="search-box">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            value={query}
            onChange={handleChange}
            placeholder="District, mandal or location..."
          />
          {query && (
            <span onClick={() => { setQuery(""); onClear(); }} style={{ cursor: "pointer", color: "#888", fontSize: 14, lineHeight: 1 }}>×</span>
          )}
        </div>
        
      </div>
    </>
  );
};

export default SearchBar;