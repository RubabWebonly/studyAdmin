import { useEffect, useState } from "react";
import { User } from "lucide-react";
import { useTranslation } from "react-i18next"; 
import B1 from "../assets/B1.png";
import B2 from "../assets/B2.png";

const CARD = { w: 244, h: 156 };

const TITLE = { fontFamily: "MadaniArabic-Medium, system-ui", fontWeight: 400, fontSize: 18, lineHeight: "150%", letterSpacing: "-0.02em" };
const BIG   = { fontFamily: "MadaniArabic-Medium, system-ui", fontWeight: 400, fontSize: 42, lineHeight: "120%", letterSpacing: "-0.02em" };
const SMALL = { fontFamily: "MadaniArabic-Regular, system-ui", fontWeight: 400, fontSize: 16, lineHeight: "120%", letterSpacing: "-0.02em" };

function LangSwitch() {
  const { i18n } = useTranslation();
  const current = (i18n.language || "az").slice(0,2);
  const langs = [
    { code: "az", label: "AZ" },
    { code: "en", label: "EN" },
    { code: "ru", label: "RU" },
    { code: "tr", label: "TR" },
  ];
  return (
    <div
      className="flex items-center gap-1 rounded-full border bg-white px-1 py-1"
      style={{ borderColor: "rgba(38,66,153,0.2)" }}
    >
      {langs.map(({ code, label }) => {
        const active = current === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => i18n.changeLanguage(code)}
            className={`h-7 min-w-10 px-2 rounded-full text-[12px] font-semibold transition
                        ${active ? "shadow" : "hover:bg-slate-50"}`}
            style={{
              color: active ? "#fff" : "#264299",
              background: active ? "#264299" : "#ffffff"
            }}
            aria-pressed={active}
            title={label}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function IconBtn({ title, children }) {
  return (
    <button
      type="button"
      title={title}
      className="grid place-items-center rounded-full border bg-white hover:shadow transition"
      style={{ width: 36, height: 36, color: "#264299", borderColor: "rgba(38,66,153,0.2)" }}
    >
      {children}
    </button>
  );
}

function StatCard({ variant = "secondary", title, value, unit, footers }) {
  const isPrimary = variant === "primary";
  const color = isPrimary ? "#FFFFFF" : "#264299";
  const bgImg = isPrimary ? B1 : B2;

  return (
    <div
      className="relative rounded-[12px] overflow-hidden"
      style={{ width: CARD.w, height: CARD.h, backgroundImage: `url(${bgImg})`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div style={{ ...TITLE, color, position: "absolute", top: 7, left: 13 }}>{title}</div>
      <div style={{ position: "absolute", left: 13, top: 54, display: "flex", alignItems: "flex-end", gap: 10 }}>
        <span style={{ ...BIG, color }}>{value}</span>
        <span style={{ ...SMALL, color }}>{unit}</span>
      </div>
      <div className="flex gap-6" style={{ position: "absolute", bottom: 12, left: 11, ...SMALL, fontSize: 14, color }}>
        {footers?.map((f, i) => (
          <span key={i} className="whitespace-nowrap">
            <span style={{ color: "#FDC800", fontWeight: 500 }}>{f.value}</span> {f.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function DashboardTopRow() {
  const [data, setData] = useState({
    newApplicants: { value: 128, approved: 100, pending: 28 },
    studying: { value: 3000, oncampus: 2000, distance: 1000 },
    graduates: { value: 5000, masters: 2000, phd: 1000 },
    courses: { value: 25, offline: 2000, online: 1000 },
  });

  useEffect(() => {
  }, []);

  return (
    <>
      <style>{`
        /* Desktop (>=1024px): sənin ölçülərin olduğu kimi */
        @media (min-width:1024px){
          .dt-container{ width:1052px; }
          .dt-header{ display:flex; align-items:center; justify-content:space-between; margin-bottom:40px; }
          .dt-grid{ display:flex; justify-content:space-between; align-items:stretch; height:${CARD.h}px; }
          .dt-cell{ display:block; }
        }

 /* Tablet (768–1023.98px): 2×2 grid, kartlar mərkəzdə və aralı */
@media (min-width:768px) and (max-width:1023.98px){
  .dt-container{ width:100% !important; padding-left:86px; padding-right:16px; }
  .dt-header{ display:flex; align-items:center; justify-content:space-between; margin-bottom:28px; }

  /* 2 sabit sütun (244px), mərkəzlə və geniş boşluq */
  .dt-grid{
    display:grid;
    grid-template-columns: repeat(2, 244px);
    justify-content: center;     /* qalan boşluq sol/sağ bərabər paylansın */
    column-gap: 32px;            /* üfüqi ayırma */
    row-gap: 24px;               /* şaquli ayırma */
    align-items:start;
  }
  .dt-cell{ display:flex; justify-content:center; }
}

        /* Telefon (<640px): 1 sütun, dil seçimi başlığın altında */
        @media (max-width:639.98px){
          .dt-container{ width:100% !important; padding-left:14px; padding-right:14px; }
          .dt-header{ display:flex; flex-direction:column; align-items:flex-start; gap:10px; margin-bottom:20px; }
          .dt-grid{
            display:grid;
            grid-template-columns: 1fr;
            gap:12px;
            justify-items:center;   
          }
          .dt-actions{ order:2; } 
        }
      `}</style>

      <div className="dt-container mx-auto" style={{ width: 1052 }}>
        <div className="dt-header">
          <h1 style={{ color: "#264299", fontFamily: "MadaniArabic-Medium, system-ui", fontWeight: 600, fontSize: 32, lineHeight: "120%", letterSpacing: "-0.02em" }}>
            Xoş gəlmisiniz, Namiq Rzayev!
          </h1>
          <div className="dt-actions flex items-center gap-2">
            <LangSwitch />                             
            <IconBtn title="İstifadəçi"><User size={18} /></IconBtn>
          </div>
        </div>

        <div className="dt-grid">
          <div className="dt-cell">
            <StatCard
              variant="primary"
              title="Yeni müraciətlər"
              value={data.newApplicants.value}
              unit="/ Tələbə"
              footers={[
                { value: data.newApplicants.approved, label: "Təsdiq edilmiş" },
                { value: data.newApplicants.pending, label: "Təsdiq edilməmiş" },
              ]}
            />
          </div>

          <div className="dt-cell">
            <StatCard
              title="Oxuyan tələbə"
              value={data.studying.value}
              unit="Tələbə"
              footers={[
                { value: data.studying.oncampus, label: "Əyani" },
                { value: data.studying.distance, label: "Qiyabi" },
              ]}
            />
          </div>

          <div className="dt-cell">
            <StatCard
              title="Məzun sayı"
              value={data.graduates.value}
              unit="Tələbə"
              footers={[
                { value: data.graduates.masters, label: "Magistr" },
                { value: data.graduates.phd, label: "Doktorantura" },
              ]}
            />
          </div>

          <div className="dt-cell">
            <StatCard
              title="Aktiv Kurslar"
              value={data.courses.value}
              unit="/ Kurs"
              footers={[
                { value: data.courses.offline, label: "Offline" },
                { value: data.courses.online, label: "Online" },
              ]}
            />
          </div>
        </div>
      </div>
    </>
  );
}
