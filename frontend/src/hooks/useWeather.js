import { useState, useEffect, useCallback } from "react";
import { fetchTopStations, searchStations, fetchScraperInfo } from "../api/weatherApi";

export const useWeather = () => {
  const [stations, setStations]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [countdown, setCountdown]   = useState(600);
  const [lastScraperRun, setLastScraperRun] = useState(null);

  const loadStations = useCallback(async (mode = "hottest") => {
    try {
      setLoading(true);
      const res = await fetchTopStations(mode);
      setStations(res.data.stations);
    } catch (err) {
      setError("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, []);

  const search = useCallback(async (q) => {
    if (!q.trim()) return loadStations();
    try {
      setLoading(true);
      const res = await searchStations(q);
      setStations(res.data.stations);
    } catch (err) {
      setError("Search failed");
    } finally {
      setLoading(false);
    }
  }, [loadStations]);

  // Check scraper info every 30 seconds
  useEffect(() => {
    const checkScraper = async () => {
      try {
        const res = await fetchScraperInfo();
        if (res.data.lastRun) {
          const lastRun = new Date(res.data.lastRun);
          setLastScraperRun(lastRun);
          
          // Auto-refresh if new scrape detected
          const timeSinceLastRun = (Date.now() - lastRun.getTime()) / 1000;
          if (timeSinceLastRun < 30) { // If scraper ran less than 30 seconds ago
            loadStations();
          }
        }
      } catch (err) {
        console.log("Scraper info check failed");
      }
    };

    checkScraper();
    const interval = setInterval(checkScraper, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [loadStations]);

  // Update countdown based on lastScraperRun
  useEffect(() => {
    const tick = setInterval(() => {
      if (lastScraperRun) {
        const nextRun = new Date(lastScraperRun.getTime() + 10 * 60000);
        const secsUntilNext = Math.max(0, Math.floor((nextRun - Date.now()) / 1000));
        setCountdown(secsUntilNext);
      } else {
        setCountdown(c => (c <= 1 ? 600 : c - 1));
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [lastScraperRun]);

  useEffect(() => {
    loadStations();
  }, [loadStations]);

  return { stations, loading, error, countdown, loadStations, search, lastScraperRun };
};