import { NavLink } from "react-router-dom";
import { LayoutGrid, Home, Building2, Globe2, School, HelpCircle } from "lucide-react";
import Logo from "../assets/Logo.png";
import FlightImg from "../assets/Flight.png";
import WorldImg from "../assets/World.png";

function Item({ to, icon: Icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          "relative flex items-center gap-3 h-10 pl-5 pr-3 rounded-xl text-white select-none",
          "hover:bg-white/10 transition-colors",
          isActive ? "bg-white/18" : "",
          "before:content-[''] before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2",
          "before:w-[3px] before:h-5 before:rounded-full before:bg-white",
          isActive ? "before:opacity-100" : "before:opacity-0 hover:before:opacity-100",
        ].join(" ")
      }
    >
      <Icon size={18} className="shrink-0" />
      <span className="text-[14px] font-medium">{label}</span>
    </NavLink>
  );
}

export default function SideBar() {
  return (
    <aside
      className="relative w-[250px] h-[calc(100vh-3rem)] rounded-[16px] rounded-tr-[64px] ml-5 mt-12"
      style={{ background: "linear-gradient(180deg, #9EC2FC 0%, #2E3D98 149.26%)" }}
    >
      {/* Logo */}
      <div className="absolute top-[-49px] left-[19px] z-20">
        <div
          className="w-[100px] h-[100px] rounded-full bg-[#264299] flex items-center justify-center"
          style={{ border: "2.25px solid rgba(255,255,255,0.6)" }}
        >
          <img src={Logo} alt="Logo" className="w-[64px] h-[64px] object-contain" draggable={false} />
        </div>
      </div>

      {/* Ayırıcı xətt */}
      <div className="absolute left-4 right-4 top-[118px] h-px z-10" style={{ background: "#FFFFFF5E" }} />

      {/* Başlıq + menyu */}
      <div
        className="pt-[140px] px-5 text-white"
        style={{ fontFamily: '"MadaniArabic-SemiBold", system-ui, -apple-system, Segoe UI, sans-serif' }}
      >
        <h1 className="text-[18px] leading-[1.15] font-semibold">
          Beynəlxalq Təhsil <br /> Mərkəzi
        </h1>

        <nav className="mt-6 space-y-3">
          <Item to="/dashboard" icon={LayoutGrid} label="Dashboard" />
          <Item to="/home" icon={Home} label="Ana səhifə" />
          <Item to="/company" icon={Building2} label="Şirkətimiz" />
          <Item to="/abroad" icon={Globe2} label="Xaricdə təhsil" />
          <Item to="/teaching" icon={School} label="Tədris" />
          <Item to="/faqs" icon={HelpCircle} label="FAQS" />
        </nav>
      </div>

      {/* Dekorlar */}
      <img src={WorldImg} alt="" className="pointer-events-none select-none absolute -bottom-[2px] left-0 w-full max-w-[250px]" />
      <img src={FlightImg} alt="" className="pointer-events-none select-none absolute bottom-[60px] left-6 w-[110px]" />
    </aside>
  );
}
