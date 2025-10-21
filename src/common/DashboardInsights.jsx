// src/components/DashboardInsights.jsx
import { useEffect, useState } from "react";
import PopularServicesCard from "./PopularServicesCard";

const WRAP_W = 1052;

const BLUE_TEXT = "#264299";
const BLUE = "#98B9F4";
const RED = "#EC5D5C";
const YELLOW = "#FFD949";

function useDonut(values) {
  const total = Math.max(1, values.reduce((s, v) => s + v, 0));
  const circumference = 2 * Math.PI * 60; // r=60
  let offset = 0;
  return values.map((v) => {
    const len = (v / total) * circumference;
    const seg = { dash: `${len} ${circumference - len}`, offset };
    offset -= len;
    return seg;
  });
}

export default function DashboardInsights() {
  const [countries, setCountries] = useState([
    { label: "Azərbaycan", value: 55, color: BLUE },
    { label: "Türkiyə", value: 30, color: RED },
    { label: "Gürcüstan", value: 15, color: YELLOW },
  ]);
  const [countryRange, setCountryRange] = useState("illik");

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`/api/dashboard/country-stats?range=${countryRange}`);
        if (r.ok) setCountries(await r.json());
      } catch {}
    })();
  }, [countryRange]);

  const donutSegs = useDonut(countries.map((c) => c.value));

  return (
    <>
      <style>{`
        /* Desktop (>=1024px): yan-yana — dəyişməz */
        @media (min-width:1024px){
          .ins-wrap   { width:${WRAP_W}px; display:flex; gap:9px; }
          .country    { width:466px; height:309px; }     /* sabit ölçü yalnız desktopda */
          .donut-row  { display:flex; align-items:center; gap:24px; height:260px; }
          .donut-svg  { transform:none; }
        }

        /* Planşet (768–1023.98px): alt-alta, tam en */
        @media (min-width:768px) and (max-width:1023.98px){
          .ins-wrap   { width:100% !important; padding:0 12px; display:grid; grid-template-columns:1fr; gap:12px; }
          .left-card, .country { width:100% !important; }
          .country    { height:auto !important; }        /* hündürlük problemi bitdi */
          .donut-row  { display:flex; align-items:center; gap:18px; height:auto; }
          .donut-svg  { transform:scale(.9); transform-origin:center; }
          .legend-name{ font-size:13.5px; }
          .legend-value{ font-size:12.5px; }
        }

        /* Telefon (<768px): alt-alta; legend overflow fix */
        @media (max-width:767.98px){
          .ins-wrap   { width:100% !important; padding:0 12px; display:grid; grid-template-columns:1fr; gap:10px; }
          .left-card, .country { width:100% !important; }
          .country    { height:auto !important; }
          .donut-row  { display:flex; flex-direction:column; align-items:center; gap:12px; height:auto; }

          /* Donut biraz kiçik */
          .donut-svg  { transform:scale(.8); transform-origin:center; }

          /* Legend: daşmanı blokla, ellipsis */
          .legend-list { width:100%; }
          .legend-item { display:flex; align-items:center; justify-content:space-between; gap:8px; }
          .legend-left { display:flex; align-items:center; gap:8px; min-width:0; flex:1 1 auto; }
          .legend-name {
            color:${BLUE_TEXT};
            font-size:13px;
            white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0;
          }
          .legend-value { color:#9AA9D6; font-size:12px; flex:0 0 auto; margin-left:6px; }
        }

        /* Çox kiçik telefonlar (<360px): bir az daha kiçilt */
        @media (max-width:359.98px){
          .donut-svg   { transform:scale(.76); }
          .legend-name { font-size:12px; }
          .legend-value{ font-size:11.5px; }
        }
      `}</style>

      <div className="ins-wrap mx-auto" style={{ width: WRAP_W, gap: 9 }}>
        {/* SOL: Populyar xidmətlər */}
        <div className="left-card">
          <PopularServicesCard />
        </div>

        {/* SAĞ: Ölkə statistikası */}
        <div
          className="country bg-white rounded-[16px] shadow-sm border"
          style={{ borderColor: "rgba(38,66,153,0.10)" }}  /* <-- height/width desktop CSS-dədir */
        >
          <div className="flex items-center justify-between px-5 pt-4">
            <h3 className="text-[16px] font-semibold" style={{ color: BLUE_TEXT }}>
              Ölkə statistikası
            </h3>
            <select
              value={countryRange}
              onChange={(e) => setCountryRange(e.target.value)}
              className="text-sm rounded-md border px-2 py-1"
              style={{ borderColor: "rgba(38,66,153,.2)", color: BLUE_TEXT }}
            >
              <option value="heftelik">Həftəlik</option>
              <option value="aylıq">Aylıq</option>
              <option value="illik">İllik</option>
            </select>
          </div>

          <div className="donut-row px-5 pb-4 pt-2">
            {/* Donut */}
            <svg className="donut-svg" width="200" height="200" viewBox="0 0 200 200" aria-hidden>
              <g transform="translate(100,100)">
                <circle r="60" fill="none" stroke="#EEF3FF" strokeWidth="24" />
                {donutSegs.map((seg, i) => (
                  <circle
                    key={i}
                    r="60"
                    fill="none"
                    stroke={[BLUE, RED, YELLOW][i % 3]}
                    strokeWidth="24"
                    strokeDasharray={seg.dash}
                    strokeDashoffset={seg.offset}
                    transform="rotate(-90)"
                    strokeLinecap="butt"
                  />
                ))}
                <circle r="34" fill="#fff" />
              </g>
            </svg>

            {/* Legend (mobil overflow-safe) */}
            <div className="flex-1 w-full">
              <ul className="legend-list space-y-3">
                {countries.map((c) => (
                  <li key={c.label} className="legend-item">
                    <div className="legend-left">
                      <span className="inline-block w-3 h-3 rounded-full" style={{ background: c.color }} />
                      <span className="legend-name">{c.label}</span>
                    </div>
                    <span className="legend-value">{c.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
