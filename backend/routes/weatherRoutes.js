const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/weatherController");

router.get("/all",              getAllStations);
router.get("/hot",              getHottestStations);
router.get("/cold",             getColdestStations);
router.get("/districts",        getDistricts);
router.get("/district-stats",  getDistrictStats);
router.get("/scraper-info",    getScraperInfo);
router.get("/count", getTotalCount);
router.get("/search",           searchStations);
router.get("/district/:name",   getByDistrict);
router.get("/station/:id",      getStationById);


module.exports = router;