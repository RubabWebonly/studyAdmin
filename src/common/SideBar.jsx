import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutGrid, Home, Building2, Globe2, School, HelpCircle, Menu
} from "lucide-react";
import Logo from "../assets/Logo.png";
import FlightImg from "../assets/Flight.png";
import WorldImg from "../assets/World.png";

function Item({ to, icon: Icon, label, compact = false, onNavigate }) {
  const base =
    "relative flex items-center gap-3 h-10 pl-5 pr-3 rounded-xl text-white select-none " +
    "hover:bg-white/10 transition-colors " +
    "before:content-[''] before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 " +
    "before:w-[3px] before:h-5 before:rounded-full before:bg-white";

  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) => [base, isActive ? "bg-white/18 before:opacity-100" : "before:opacity-0 hover:before:opacity-100"].join(" ")}
    >
      {compact ? (
        <span className="grid place-items-center w-9 h-9 rounded-xl bg-white/15 ring-1 ring-white/20 shadow-sm shrink-0">
          <Icon size={18} />
        </span>
      ) : (
        <Icon size={18} className="shrink-0" />
      )}
      <span className={`font-medium ${compact ? "text-[13.5px]" : "text-[14px]"}`}>{label}</span>
    </NavLink>
  );
}

function SidebarContent({ variant = "desktop", onNavigate }) {
  const isMobile = variant === "mobile";
  const isTablet = variant === "tablet";

  const compact = isMobile || isTablet;

  const titleCls = compact ? "text-[17px]" : "text-[18px]";
  const sepTopCls = isMobile ? "top-[108px]" : isTablet ? "top-[112px]" : "top-[118px]";
  const padTopCls = isMobile ? "pt-[128px]" : isTablet ? "pt-[132px]" : "pt-[140px]";

  const worldCls =
    isMobile
      ? "w-[88%] max-w-[280px] left-1/2 -translate-x-1/2" 
      : isTablet
      ? "w-full max-w-[230px] left-0"                    
      : "w-full max-w-[250px] left-0";                      

  const flightW = isMobile ? "w-[108px]" : isTablet ? "w-[118px]" : "w-[140px]";
  const flightBottom = isMobile ? "bottom-[34px]" : isTablet ? "bottom-[40px]" : "bottom-[50px]";

  const logoWrap = compact ? "w-[90px] h-[90px]" : "w-[100px] h-[100px]";
  const logoImg = compact ? "w-[56px] h-[56px]" : "w-[64px] h-[64px]";
  const logoPos = isMobile || isTablet ? "top-4 left-4" : "top-[-49px] left-[19px]"; 

  return (
    <div className="relative w-full h-full">
      <div className={`absolute ${logoPos} z-20`}>
        <div
          className={`${logoWrap} rounded-full bg-[#264299] flex items-center justify-center`}
          style={{ border: "2.25px solid rgba(255,255,255,0.6)" }}
        >
          <img src={Logo} alt="Logo" className={`${logoImg} object-contain`} draggable={false} />
        </div>
      </div>

      <div className={`absolute left-4 right-4 ${sepTopCls} h-px z-10`} style={{ background: "#FFFFFF5E" }} />

      <div
        className={`${padTopCls} px-5 text-white`}
        style={{ fontFamily: '"MadaniArabic-SemiBold", system-ui, -apple-system, Segoe UI, sans-serif' }}
      >
        <h1 className={`${titleCls} leading-[1.15] font-semibold`}>
          Beynəlxalq Təhsil <br /> Mərkəzi
        </h1>

        <nav className="mt-6 space-y-3 pb-24">
          <Item to="/dashboard" icon={LayoutGrid} label="Dashboard" compact={compact} onNavigate={onNavigate} />
          <Item to="/home" icon={Home} label="Ana səhifə" compact={compact} onNavigate={onNavigate} />
          <Item to="/company" icon={Building2} label="Şirkətimiz" compact={compact} onNavigate={onNavigate} />
          <Item to="/abroad" icon={Globe2} label="Xaricdə təhsil" compact={compact} onNavigate={onNavigate} />
          <Item to="/teaching" icon={School} label="Tədris" compact={compact} onNavigate={onNavigate} />
          <Item to="/faqs" icon={HelpCircle} label="FAQS" compact={compact} onNavigate={onNavigate} />
        </nav>
      </div>

      <img
        src={WorldImg}
        alt=""
        className={`pointer-events-none select-none absolute bottom-0 ${worldCls}`}
      />
      <img
        src={FlightImg}
        alt=""
        className={`pointer-events-none select-none absolute ${flightBottom} left-6 ${flightW}`}
      />
    </div>
  );
}

export default function SideBar() {
  const [open, setOpen] = useState(false); 
  const loc = useLocation();
  const burgerRef = useRef(null);

  useEffect(() => { setOpen(false); }, [loc.pathname]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    if (open) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      if (burgerRef.current) burgerRef.current.focus();
    };
  }, [open]);

  const gradient = { background: "linear-gradient(180deg, #9EC2FC 0%, #2E3D98 149.26%)" };

  return (
    <>
      <aside
        className="relative w-[250px] h-[calc(100vh-3rem)] rounded-[16px] rounded-tr-[64px] ml-5 mt-12 hidden lg:block"
        style={gradient}
      >
        <SidebarContent variant="desktop" />
      </aside>

      <aside
        className="relative h-[calc(100vh-3rem)] rounded-[16px] rounded-tr-[64px] mt-12 ml-4 hidden md:block lg:hidden overflow-hidden"
        style={gradient}
      >
        <div className="w-[220px] h-full">
          <SidebarContent variant="tablet" />
        </div>
      </aside>

      <button
        ref={burgerRef}
        type="button"
        aria-label="Menyu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="md:hidden fixed top-4 left-4 z-40 grid place-items-center w-11 h-11 rounded-xl bg-white/90 shadow"
        style={{ color: "#264299", WebkitTapHighlightColor: "transparent" }}
      >
        <Menu size={22} />
      </button>

      <button
        aria-hidden={!open}
        onClick={() => setOpen(false)}
        className={`md:hidden fixed inset-0 z-40 bg-black/40 transition-opacity ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      />

      <div
        role="dialog"
        aria-modal="true"
        className={`md:hidden fixed inset-y-0 left-0 z-50 transition-transform duration-300 will-change-transform ${open ? "translate-x-0" : "-translate-x-full"}`}
        onTouchStart={(e) => (e.currentTarget.dataset.x = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const start = Number(e.currentTarget.dataset.x || 0);
          const end = e.changedTouches[0].clientX;
          if (end - start > 50) setOpen(false); 
        }}
      >
        <aside
          className="relative h-[100dvh] w-[80vw] max-w-[290px] rounded-r-[16px] rounded-tr-[64px] shadow-xl overflow-hidden"
          style={{
            ...gradient,
            paddingTop: "env(safe-area-inset-top)",
            paddingBottom: "env(safe-area-inset-bottom)",
          }}
        >
          <div className="h-full overflow-y-auto" style={{ WebkitOverflowScrolling: "touch" }}>
            <SidebarContent variant="mobile" onNavigate={() => setOpen(false)} />
          </div>
        </aside>
      </div>
    </>
  );
}
