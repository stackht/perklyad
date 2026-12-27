import { useId } from "react";

const shapes = {
  compass: [
    "M50 5a45 45 0 1 0 .01 0M50 13a37 37 0 1 0 .01 0",
    "M74 22 59 59 26 78 41 41Z",
    "M74 22 59 59 41 41Z",
  ],
  shield: [
    "M50 5Q70 16 90 17V44Q90 77 50 96Q10 77 10 44V17Q30 16 50 5Z",
    "M24 47 33 38 46 51 69 27 78 36 46 69Z",
  ],
  ticket: [
    "M5 22H95V40A10 10 0 0 0 95 60V78H5V60A10 10 0 0 0 5 40Z",
    "M22 64 48 30 54 35 28 69ZM26 33a6 6 0 1 0 .1 0M50 55a6 6 0 1 0 .1 0",
    "M68 26H71V34H68ZM68 39H71V47H68ZM68 52H71V60H68ZM68 65H71V73H68Z",
  ],
  horn: [
    "M9 32H35L78 10V79L35 58H9Q1 46 9 32Z",
    "M15 59H32L43 86Q37 95 26 90ZM70 14 80 8V81L70 76Z",
    "M86 32Q106 45 86 58Z",
  ],
  key: [
    "M8 32A25 25 0 1 1 50 50L90 76V93H74V85H64V77H54L38 63Q6 64 8 32ZM22 28A9 9 0 1 0 40 28A9 9 0 1 0 22 28",
    "M46 54 84 80 80 84 42 58Z",
  ],
  gift: [
    "M12 40H88V90H12ZM6 23H94V39H6Z",
    "M43 22H57V90H43ZM50 22Q8 26 21 6Q35 -6 50 22Q65 -6 79 6Q92 26 50 22Z",
  ],
  wallet: [
    "M8 23 76 5 80 26H92V83H8Z",
    "M69 41H96V65H69A12 12 0 0 1 69 41Z",
    "M68 49a4 4 0 1 0 .1 0",
  ],
  chart: ["M9 58H30V89H9ZM40 35H61V89H40Z", "M71 9H92V89H71Z"],
  heart: [
    "M50 90 12 52C-16 18 29 -6 50 23C71 -6 116 18 88 52Z",
    "M16 37Q17 15 38 22Q24 24 22 40Z",
  ],
  sliders: [
    "M8 20H92V29H8ZM8 46H92V55H8ZM8 72H92V81H8Z",
    "M30 13a11 11 0 1 0 .01 0M70 39a11 11 0 1 0 .01 0M40 65a11 11 0 1 0 .01 0",
  ],
  people: [
    "M28 13a17 17 0 1 0 .1 0M2 86Q2 52 28 52Q54 52 54 86Z",
    "M71 19a14 14 0 1 0 .1 0M52 60Q88 35 97 86H62Z",
  ],
  store: [
    "M12 38H88V88H12ZM40 60H60V88H40Z",
    "M4 38 15 12H85L96 38Q80 56 65 38Q50 56 35 38Q20 56 4 38Z",
  ],
  plus: ["M37 7H63V37H93V63H63V93H37V63H7V37H37Z", "M42 12H58V17H42Z"],
};
const routes: Record<string, keyof typeof shapes> = {
  dashboard: "compass",
  offers: "ticket",
  brands: "heart",
  preferences: "sliders",
  wallet: "wallet",
  users: "people",
  campaigns: "horn",
  new: "plus",
  analytics: "chart",
  advertisers: "store",
};
export default function Sculpture({ name }: { name: string }) {
  const id = "form" + useId().replace(/:/g, "");
  const model = routes[name.split("/").pop()!] ?? (name as keyof typeof shapes);
  const paths = shapes[model] ?? shapes.compass;
  return (
    <div className="sculpture" aria-hidden="true" data-form={model}>
      <div className="sculpture-body">
        {model === "ticket" && (
          <>
            <i />
            <i />
          </>
        )}
        {model === "horn" && (
          <>
            <i />
            <i />
            <i />
          </>
        )}
        {model === "shield" && <i />}
        {Array.from({ length: 12 }, (_, i) => (
          <svg
            key={i}
            viewBox="0 0 100 100"
            style={{ transform: "translateZ(" + (i - 6) * 1.35 + "px)" }}
          >
            {i === 0 && (
              <defs>
                <path id={id} d={paths[0]} fillRule="evenodd" />
                {["#9b82ff", "#ff8d73", "#e9dcff"].map((color, n) => (
                  <linearGradient key={n} id={id + n} x2="80%" y2="100%">
                    <stop stopColor="#fff" />
                    <stop offset=".23" stopColor={color} />
                    <stop
                      offset=".63"
                      stopColor={n === 1 ? "#e24847" : "#5834ce"}
                    />
                    <stop offset="1" stopColor={color} />
                  </linearGradient>
                ))}
              </defs>
            )}
            {i < 11 ? (
              <use
                href={"#" + id}
                fill={i === 10 ? "#dacaff" : i % 3 ? "#392580" : "#7051cf"}
              />
            ) : (
              paths.map((d, n) => (
                <path
                  key={d}
                  d={d}
                  fillRule="evenodd"
                  fill={"url(#" + id + n + ")"}
                  stroke="#fff"
                  strokeOpacity=".52"
                  strokeWidth=".75"
                />
              ))
            )}
          </svg>
        ))}
      </div>
    </div>
  );
}
