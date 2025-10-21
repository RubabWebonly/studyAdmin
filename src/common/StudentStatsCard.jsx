import { useEffect, useMemo, useRef, useState } from "react";

const WRAP_W = 1058;
const WRAP_H = 309;

const BLUE_TEXT = "#264299";
const LINE = "#4D62BD";
const AREA_TOP = "rgba(77,98,189,.18)";
const AREA_BOTTOM = "rgba(77,98,189,0)";
const YELLOW = "#FFD949";

const MONTHS = [
  "Yanvar","Fevral","Mart","Aprel","May","İyun","İyul","Avqust",
  "Sentyabr","Oktyabr","Noyabr","Dekabr"
];

function catmullRom2bezier(points, smooth = 0.9) {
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

export default function StudentStatsCard() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [values, setValues] = useState([1200, 1480, 1300, 1250, 1710, 2389, 2280, 2510, 2650, 2200, 1750, 1890]);
  const [hover, setHover] = useState(5); 
  const svgRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`/api/dashboard/student-stats?year=${year}`);
        if (r.ok) {
          const data = await r.json();
          const arr = Array.isArray(data?.values) ? data.values
                    : Array.isArray(data) ? data
                    : null;
          if (arr && arr.length === 12) setValues(arr);
        }
      } catch {}
    })();
  }, [year]);

  const PAD_X = 28, PAD_Y = 18;
  const CH_H = 180;
  const BASE_Y = PAD_Y + CH_H;
  const step = (WRAP_W - 2 * PAD_X - 20) / 11;

  const maxV = Math.max(...values, 1);
  const top = Math.ceil(maxV * 1.15); 
  const toY = (v) => BASE_Y - (v / top) * CH_H;

  const points = useMemo(
    () => values.map((v, i) => ({ x: PAD_X + i * step, y: toY(v) })),
    [values]
  );

  const lineD = useMemo(() => catmullRom2bezier(points, 0.9), [points]);
  const areaD = useMemo(() => {
    if (!points.length) return "";
    const last = points[points.length - 1];
    const first = points[0];
    return `${lineD} L ${last.x},${BASE_Y} L ${first.x},${BASE_Y} Z`;
  }, [points, lineD]);

  const SVG_H = BASE_Y + 32;

  function handleMove(e) {
    const box = svgRef.current.getBoundingClientRect();
    const x = e.clientX - box.left;
    const idx = Math.round((x - PAD_X) / step);
    if (idx >= 0 && idx <= 11) setHover(idx);
  }

  return (
    <div
      className="bg-white rounded-[16px] shadow-sm border mx-auto"
      style={{ width: WRAP_W, height: WRAP_H, borderColor: "rgba(38,66,153,0.10)" }}
    >
      <div className="flex items-center justify-between px-5 pt-4">
        <h3 className="text-[16px] font-semibold" style={{ color: BLUE_TEXT }}>
          Tələbə Statistikası
        </h3>

        <div className="flex items-center gap-2">
          <input
            type="number"
            min="1990"
            max="2100"
            step="1"
            value={year}
            onChange={(e) => setYear(Number(e.target.value || year))}
            className="w-[84px] text-sm rounded-md border px-2 py-1"
            style={{ borderColor: "rgba(38,66,153,.2)", color: BLUE_TEXT }}
          />
        </div>
      </div>

      <div className="relative px-5 pt-2 pb-6">
        <svg
          ref={svgRef}
          width={WRAP_W}
          height={SVG_H}
          onMouseMove={handleMove}
          onMouseLeave={() => setHover(null)}
          style={{ cursor: "crosshair" }}
        >
          <defs>
            <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={AREA_TOP} />
              <stop offset="100%" stopColor={AREA_BOTTOM} />
            </linearGradient>
          </defs>

          <path d={areaD} fill="url(#areaGrad)" />
          <path d={lineD} fill="none" stroke={LINE} strokeWidth="3" />

          {hover != null && points[hover] && (
            <>
              <line
                x1={points[hover].x}
                x2={points[hover].x}
                y1={points[hover].y}
                y2={BASE_Y}
                stroke={YELLOW}
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              <circle cx={points[hover].x} cy={points[hover].y} r="4.5" fill={LINE} />
              <circle cx={points[hover].x} cy={points[hover].y} r="7" fill="#fff" opacity=".2" />
            </>
          )}

          {MONTHS.map((m, i) => (
            <text
              key={m}
              x={PAD_X + i * step}
              y={BASE_Y + 18}                 
              textAnchor="middle"
              fontSize="11"
              fontWeight={hover === i ? 700 : 500}
              fill={hover === i ? BLUE_TEXT : "#9AA9D6"}
            >
              {m}
            </text>
          ))}
        </svg>

        {hover != null && points[hover] && (
          <div
            className="absolute px-3 py-2 rounded-xl shadow bg-white"
            style={{
              left: points[hover].x - 40,
              top: points[hover].y - 56,
              border: "1px solid rgba(38,66,153,.12)"
            }}
          >
            <div className="text-[20px] leading-none font-semibold" style={{ color: BLUE_TEXT }}>
              {values[hover].toLocaleString("az-Latn-AZ")}
              <span className="text-[12px] font-medium ml-1" style={{ color: "#9AA9D6" }}>
                tələbə
              </span>
            </div>
            <div className="text-[12px] mt-1 font-medium" style={{ color: BLUE_TEXT }}>
              {MONTHS[hover]}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
