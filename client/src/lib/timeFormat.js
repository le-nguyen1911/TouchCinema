const timeFormat = (minutes) => {
  const num = Number(minutes);
  if (!Number.isFinite(num) || num <= 0) return "0h 0m";
  const hours = Math.floor(num / 60);
  const minutesRemainder = num % 60;
  return `${hours}h ${minutesRemainder}m`;
};

export default timeFormat;
