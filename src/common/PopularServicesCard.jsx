import { useEffect, useMemo, useState } from "react";

const BLUE_TEXT = "#264299";
const LINE = "#4D62BD";          
const BAR_TOP = "#E7F0FF";
const BAR_BOTTOM = "#D9E8FF";

function catmullRom2bezier(points, smooth = 0.5) {
  if (points.length < 2) return "";
  const p = points.map(pt => ({ x: pt.x, y: pt.y }));
  let d = `M ${p[0].x},${p[0].y}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] || p2;

    const c1x = p1.x + (p2.x - p0.x) * smooth / 6;
    const c1y = p1.y + (p2.y - p0.y) * smooth / 6;
    const c2x = p2.x - (p3.x - p1.x) * smooth / 6;
    const c2y = p2.y - (p3.y - p1.y) * smooth / 6;

    d += ` C ${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
  }
  return d;
}

export default function PopularServicesCard() {
  const [range, setRange] = useState("Həftəlik");
  const [popular, setPopular] = useState([
    { label: "Xaricdə Təhsil", value: 78 },
    { label: "Dil Kursları", value: 60 },
    { label: "SAT", value: 45 },
    { label: "DİM", value: 35 },
  ]);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`/api/dashboard/popular-services?range=${encodeURIComponent(range)}`);
        if (r.ok) {
          const data = await r.json();
          if (Array.isArray(data) && data.length) setPopular(data);
        }
      } catch { /* fallback qalır */ }
    })();
  }, [range]);

  const CH_W = 370, CH_H = 160, PAD_X = 18, PAD_Y = 16;
  const colW = 28;
  const xSlots = [0, 1, 2, 3].map(i => PAD_X + i * ((CH_W - PAD_X * 2) / 3));
  const maxV = Math.max(1, ...popular.map(p => p.value));
  const barH = (v) => (v / maxV) * 110; 
  const points = xSlots.map((x, i) => ({
    x,
    y: 130 - barH(popular[i]?.value ?? 0)
  }));
  const pathD = useMemo(() => catmullRom2bezier(points, 0.9), [popular]);

  return (
    <div
      className="bg-white rounded-[16px] shadow-sm border overflow-hidden"
      style={{ width: 577, height: 309, borderColor: "rgba(38,66,153,0.10)" }}
    >
      <div className="flex items-center justify-between px-5 pt-4">
        <h3 className="text-[16px] font-semibold" style={{ color: BLUE_TEXT }}>
          Ən çox sevilən xidmət
        </h3>
        <select
          value={range}
          onChange={(e) => setRange(e.target.value)}
          className="text-sm rounded-md border px-2 py-1"
          style={{ borderColor: "rgba(38,66,153,.2)", color: BLUE_TEXT }}
        >
          <option>Həftəlik</option>
          <option>Aylıq</option>
          <option>İllik</option>
        </select>
      </div>

      <div className="px-5 pb-4 pt-2 h-[260px] flex gap-4">
        <div className="relative w-[390px] h-full grid place-items-center">
          <svg width={CH_W} height={CH_H}>
            <defs>
              <linearGradient id="barGrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={BAR_TOP} />
                <stop offset="100%" stopColor={BAR_BOTTOM} />
              </linearGradient>
            </defs>

            {popular.map((p, i) => {
              const h = barH(p.value);
              const x = xSlots[i] - colW / 2;
              return (
                <g key={p.label}>
                  <rect
                    x={x}
                    y={130 - h}
                    width={colW}
                    height={h}
                    rx="10"
                    fill="url(#barGrad)"
                  />
                  <text
                    x={xSlots[i]}
                    y={150}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#9AA9D6"
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}

            <path d={pathD} fill="none" stroke={LINE} strokeWidth="2.5" />

            {points.map((pt, i) => (
              <circle key={i} cx={pt.x} cy={pt.y} r={2.5} fill={LINE} />
            ))}
          </svg>
        </div>

        <div className="flex-1">
          <ol className="mt-1 space-y-3">
            {popular
              .slice()
              .sort((a, b) => b.value - a.value)
              .map((p, idx) => (
                <li key={p.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-7 text-right font-semibold" style={{ color: "#9AA9D6" }}>
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[14px] font-semibold" style={{ color: BLUE_TEXT }}>
                      {p.label}
                    </span>
                  </div>
                  <span className="text-[13px]" style={{ color: "#9AA9D6" }}>
                    {p.value}
                  </span>
                </li>
              ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
