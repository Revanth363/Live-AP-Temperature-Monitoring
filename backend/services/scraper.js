const axios = require("axios");
const cheerio = require("cheerio");
const dns = require("dns");
const mongoose = require("mongoose");
const Station = require("../models/Station");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const URL = process.env.SCRAPE_URL;
const ONE_HOUR_MS = 1 * 60 * 60 * 1000;
let inFlightScrape = null;

async function scrapeAndSave() {
  if (!URL) {
    console.error("SCRAPE_URL is not set in .env");
    return;
  }

  const targetUrl = process.env.SCRAPER_API_KEY
    ? `http://api.scraperapi.com?api_key=${process.env.SCRAPER_API_KEY}&url=${encodeURIComponent(URL)}&country_code=in`
    : URL;

  try {
    const response = await axios.get(targetUrl, { timeout: 30000 });
    console.log(`Scraper Status Code: ${response.status}`);

    const $ = cheerio.load(response.data);
    const rows = $("tr");
    const now = new Date();
    const stations = [];
    let failed = 0;

    rows.each((_, row) => {
      const cols = $(row).find("td");
      if (cols.length >= 7) {
        try {
          const station_id = $(cols[1]).text().trim();
          const district = $(cols[2]).text().trim();
          const mandal = $(cols[3]).text().trim();
          const location = $(cols[4]).text().trim();
          const temperature = parseFloat($(cols[5]).text().trim());
          const last_updated = $(cols[6]).text().trim();

          if (Number.isNaN(temperature)) {
            failed += 1;
            return;
          }

          stations.push({
            station_id,
            district,
            mandal,
            location,
            temperature,
            last_updated,
            updated_at: now,
            history: [{ temperature, timestamp: now }],
          });
        } catch (err) {
          console.error("Row error:", err.message);
          failed += 1;
        }
      }
    });

    await Station.deleteMany({});
    if (stations.length > 0) {
      await Station.insertMany(stations, { ordered: false });
    }

    console.log(`Done — Saved: ${stations.length} | Failed: ${failed}`);

    await mongoose.connection.db
      .collection("meta")
      .updateOne(
        { _id: "scraper_info" },
        { $set: { last_run: new Date() } },
        { upsert: true }
      );
  } catch (err) {
    console.error("Scrape failed:", err.message);
  }
}

async function ensureFreshData() {
  const info = await mongoose.connection.db
    .collection("meta")
    .findOne({ _id: "scraper_info" });

  const isStale =
    !info?.last_run || Date.now() - new Date(info.last_run).getTime() > ONE_HOUR_MS;

  if (!isStale) return;

  if (!inFlightScrape) {
    inFlightScrape = scrapeAndSave().finally(() => {
      inFlightScrape = null;
    });
  }
  await inFlightScrape;
}

module.exports = { scrapeAndSave, ensureFreshData };
