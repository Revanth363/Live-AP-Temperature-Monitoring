const mongoose = require("mongoose");

const historySchema = new mongoose.Schema({
  temperature: Number,
  timestamp: Date
}, { _id: false });

const stationSchema = new mongoose.Schema({
  station_id:  { type: String, unique: true },
  district:    String,
  mandal:      String,
  location:    String,
  temperature: Number,
  last_updated: String,
  updated_at:  Date,
  history:     [historySchema]
});

module.exports = mongoose.model("Station", stationSchema, "stations");