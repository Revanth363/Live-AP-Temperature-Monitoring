require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");
const { startScraperScheduler } = require("./services/scraper");

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  startScraperScheduler();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});