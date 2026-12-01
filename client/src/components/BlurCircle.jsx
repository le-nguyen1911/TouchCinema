const BlurCircle = ({ top, left, right, bottom, color = "purple" }) => {
  const colorClass =
    color === "blue"
      ? "bg-accent/25"
      : color === "gold"
      ? "bg-gold/20"
      : "bg-primary/30";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -z-10 size-64 aspect-square rounded-full blur-3xl ${colorClass}`}
      style={{ top, left, right, bottom }}
    />
  );
};

export default BlurCircle;
