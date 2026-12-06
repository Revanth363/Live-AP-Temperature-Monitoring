import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export const fetchTopStations = (mode = "hottest") => API.get(mode === "coolest" ? "/weather/cold" : "/weather/all");
export const fetchDistricts   = () => API.get("/weather/districts");
export const searchStations   = (q)  => API.get(`/weather/search?q=${q}`);
export const fetchByDistrict  = (name) => API.get(`/weather/district/${name}`);
export const fetchStation     = (id)   => API.get(`/weather/station/${id}`);
export const fetchTotalCount = () => API.get("/weather/count");
export const fetchDistrictStats = () => API.get("/weather/district-stats");
export const fetchScraperInfo = () => API.get("/weather/scraper-info");