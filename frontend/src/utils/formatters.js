export const formatTime = (date) => {
  if (!date) return "--";
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit", second: "2-digit"
  });
};

export const formatCountdown = (seconds) => {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
};

export const getTempColor = (temp) => {
  if (temp >= 40) return "#c0392b";
  if (temp >= 35) return "#e67e22";
  if (temp >= 30) return "#d4ac0d";
  return "#27ae60";
};