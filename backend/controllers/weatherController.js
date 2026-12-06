const Station = require("../models/Station");
const { ensureFreshData } = require("../services/scraper");

// GET /api/weather/all — all stations (no history, fast)
// GET /api/weather/all — top 12 hottest stations
const getAllStations = async (req, res) => {
  await ensureFreshData();
  const stations = await Station.find({}, { history: 0 })
    .sort({ temperature: -1 })
    .limit(12);
  res.json({ count: stations.length, stations });
};

// GET /api/weather/hot?limit=10 — hottest stations
const getHottestStations = async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const stations = await Station.find({}, { history: 0 })
    .sort({ temperature: -1 })
    .limit(limit);
  res.json({ stations });
};

// GET /api/weather/cold?limit=12 — coldest stations
const getColdestStations = async (req, res) => {
  const limit = parseInt(req.query.limit) || 12;
  const stations = await Station.find({}, { history: 0 })
    .sort({ temperature: 1 })
    .limit(limit);
  res.json({ stations });
};

// GET /api/weather/district/:name — all stations in a district
const getByDistrict = async (req, res) => {
  const stations = await Station.find(
    { district: new RegExp(req.params.name, "i") },
    { history: 0 }
  );
  res.json({ count: stations.length, stations });
};

// GET /api/weather/station/:id — single station with full history
const getStationById = async (req, res) => {
  const station = await Station.findOne({ station_id: req.params.id });
  if (!station) return res.status(404).json({ message: "Station not found" });
  res.json({ station });
};

// GET /api/weather/districts — unique district list
const getDistricts = async (req, res) => {
  const districts = await Station.distinct("district");
  res.json({ count: districts.length, districts: districts.sort() });
};

// GET /api/weather/search?q=hyderabad — search by location/mandal/district
const searchStations = async (req, res) => {
  const q = req.query.q;
  if (!q) return res.status(400).json({ message: "Query required" });

  const regex = new RegExp(q, "i");
  const stations = await Station.find({
    $or: [{ location: regex }, { mandal: regex }, { district: regex }]
  }, { history: 0 });

  res.json({ count: stations.length, stations });
};

const getTotalCount = async (req, res) => {
  const count = await Station.countDocuments();
  res.json({ count });
};

const getScraperInfo = async (req, res) => {
  try {
    const mongoose = require("mongoose");
    const db = mongoose.connection;
    const meta = db.collection("meta");
    const info = await meta.findOne({ "_id": "scraper_info" });
    
    res.json({ 
      lastRun: info?.last_run || null,
      nextRun: info?.last_run ? new Date(new Date(info.last_run).getTime() + 10 * 60000) : null
    });
  } catch (err) {
    console.error("Scraper info error:", err);
    res.status(500).json({ error: "Failed to fetch scraper info" });
  }
};

const getDistrictStats = async (req, res) => {
  const stats = await Station.aggregate([
    {
      $group: {
        _id: "$district",
        avgTemp: { $avg: "$temperature" },
        maxTemp: { $max: "$temperature" },
        minTemp: { $min: "$temperature" },
        uniqueStations: { $addToSet: "$station_id" },
        stationCount: { $sum: 1 }
      }
    },
    {
      $project: {
        district: "$_id",
        avgTemp: { $round: ["$avgTemp", 2] },
        maxTemp: 1,
        minTemp: 1,
        stationCount: { $size: "$uniqueStations" },
        _id: 0
      }
    },
    { $sort: { avgTemp: -1 } }
  ]);
  res.json({ count: stats.length, stats });
};


module.exports = {
  getAllStations,
  getHottestStations,
  getColdestStations,
  getByDistrict,
  getStationById,
  getDistricts,
  searchStations,
  getTotalCount,
  getDistrictStats,
  getScraperInfo
};