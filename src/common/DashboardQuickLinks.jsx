import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import RightArrow from "../assets/RightArrowBlue.png";

const WRAP_WIDTH = 1052;
const TILE_W = 250;
const TILE_H = 49;
const COLS = 4;
const COL_GAP = (WRAP_WIDTH - COLS * TILE_W) / (COLS - 1); 
const TAB_WRAP_WIDTH = TILE_W * 2 + COL_GAP;              

const TILE_STYLE = {
  width: TILE_W,
  height: TILE_H,
  borderTopLeftRadius: 0,
  borderTopRightRadius: 0,
  borderBottomRightRadius: 8,
  borderBottomLeftRadius: 8,
  backgroundColor: "#FFFFFF",
  backgroundImage:
    "linear-gradient(271.71deg, rgba(253,200,0,0.25) 33.02%, rgba(255,255,255,0.25) 98.54%)",
  boxShadow: "0px 0px 2px 0px #00000026",
};

const LABEL_STYLE = {
  color: "#264299",
  fontWeight: 600,
  fontSize: 13,
  letterSpacing: "0.02em",
};

export default function DashboardQuickLinks({
  items = [
    { label: "SAT", to: "/teach/sat" },
    { label: "KOMPÜTER KURSU", to: "/teach/it" },
    { label: "YÖS", to: "/teach/yos" },
    { label: "TÜRK DİLİ", to: "/teach/turkish" },
    { label: "İNGİLİS DİLİ", to: "/teach/english" },
    { label: "DİM HAZIRLIĞI", to: "/teach/dim" },
    { label: "OLİMPİYADA HAZIRLIĞI", to: "/teach/olympiad" },
    { label: "POTENSİAL TEST", to: "/teach/potential" },
  ],
  className = "",
}) {
  const navigate = useNavigate();
  const eight = useMemo(() => items.slice(0, 8), [items]); 

  return (
    <>
      <style>{`
        /* Desktop (>=1024px): 4 sütun — dəyişməz */
        @media (min-width:1024px){
          .ql-wrap{
            width:${WRAP_WIDTH}px;
            display:grid;
            grid-template-columns: repeat(${COLS}, ${TILE_W}px);
            column-gap:${COL_GAP}px;
            row-gap:12px;
            justify-content:center;
          }
          .ql-tile{ width:${TILE_W}px !important; height:${TILE_H}px !important; }
        }

        /* Tablet/Planşet (768–1023.98px): 2 sütun, mərkəzdə */
        @media (min-width:768px) and (max-width:1023.98px){
          .ql-wrap{
            width:${TAB_WRAP_WIDTH}px;
            margin-left:auto; margin-right:auto;
            display:grid;
            grid-template-columns: repeat(2, ${TILE_W}px);
            column-gap:${COL_GAP}px;
            row-gap:12px;
            justify-content:center;
          }
          .ql-tile{ width:${TILE_W}px !important; height:${TILE_H}px !important; }
        }

        /* Telefon (<768px): 1 sütun, tam eni istifadə et */
        @media (max-width:767.98px){
          .ql-wrap{
            width:100%;
            padding-left:12px; padding-right:12px;
            display:grid;
            grid-template-columns: 1fr;
            row-gap:10px;
          }
          .ql-tile{ width:100% !important; height:${TILE_H}px !important; }
          .ql-label{ white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        }
      `}</style>

      <div className={`ql-wrap mx-auto ${className}`}>
        {eight.map((it) => (
          <button
            key={it.label}
            type="button"
            onClick={() => navigate(it.to)}
            className="ql-tile group focus:outline-none active:scale-[.995]"
            style={TILE_STYLE}
            title={it.label}
          >
            <div className="h-full w-full px-4 flex items-center justify-between">
              <span className="ql-label" style={LABEL_STYLE}>{it.label}</span>
              <img
                src={RightArrow}
                alt=""
                className="w-[12px] h-[12px] shrink-0 transition-transform group-hover:translate-x-1"
              />
            </div>
          </button>
        ))}
      </div>
    </>
  );
}
