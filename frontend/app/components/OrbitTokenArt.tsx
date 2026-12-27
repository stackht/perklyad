export default function OrbitTokenArt() {
  return (
    <div className="orbit-tilt">
      <div className="orbit-path">
        {[0, 120, 240].map((angle) => (
          <i key={angle} style={{ animationDelay: -angle / 20 + "s" }} />
        ))}
      </div>
      <div className="orbit-spin">
        {Array.from({ length: 13 }, (_, i) => (
          <i
            key={i}
            style={{ transform: "translateZ(" + (i - 6) * 0.01 + "em)" }}
          />
        ))}
        <b>P</b>
        <b>P</b>
      </div>
    </div>
  );
}
