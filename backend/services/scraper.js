const axios = require("axios");
const cheerio = require("cheerio");
const cron = require("node-cron");
const dns = require("dns");
const mongoose = require("mongoose");
const Station = require("../models/Station");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const URL = process.env.SCRAPE_URL;

async function scrapeAndSave() {
  if (!URL) {
    console.error("SCRAPE_URL is not set in .env");
    return;
  }
  try {
    const response = await axios.get(URL, { timeout: 10000 });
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

function startScraperScheduler() {
  console.log("Scraper scheduler started — scraping every 10 minutes");
  scrapeAndSave();
  cron.schedule("*/10 * * * *", () => {
    console.log(`[${new Date().toLocaleTimeString()}] Running scraper...`);
    scrapeAndSave();
  });
}

module.exports = { scrapeAndSave, startScraperScheduler };
