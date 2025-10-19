// src/pages/AdminStudyAbroad.jsx
import { useEffect, useMemo, useState } from "react";
import { Search, Globe2, Pencil, Plus, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
// FLAGS (src/assets-dən import)
import FlagTR from "../assets/Tr.png";
import FlagEU from "../assets/Kanada.png";
import FlagUA from "../assets/Uk.png";
import FlagRU from "../assets/Ru.png";
import FlagGE from "../assets/Gurc.png";
import { useNavigate } from "react-router-dom";  

/* ================= API helper ================= */
function normalizeBase(raw) {
  const FALLBACK = "https://localhost:7197";
  if (!raw) return FALLBACK;
  const s = String(raw).trim();
  if (/^:\d+$/.test(s)) return `${window.location.protocol}//${window.location.hostname}${s}`;
  if (/^\/\//.test(s)) return `${window.location.protocol}${s}`;
  if (/^[\w.-]+:\d+$/.test(s)) {
    const port = Number(s.split(":").pop());
    const scheme = port === 443 || port === 7197 ? "https" : "http";
    return `${scheme}://${s}`;
  }
  return s;
}
const RAW0 = normalizeBase(import.meta.env.VITE_API_BASE || "https://localhost:7197");
const API = /\/api\/?$/i.test(RAW0) ? RAW0.replace(/\/?$/, "") : `${RAW0.replace(/\/$/, "")}/api`;
const authHeader = () => {
  const t = localStorage.getItem("token");
  return t ? { Authorization: `Bearer ${t}` } : {};
};
async function apiJson(url, init) {
  const r = await fetch(url, init);
  let data = null; try { data = await r.json(); } catch {}
  if (!r.ok) throw new Error((data?.message || data?.error || r.statusText) + ` (${r.status})`);
  return data?.data ?? data;
}

/* endpoints */
const getSection01 = () => apiJson(`${API}/admin/studyabroad/sections/01`, { headers: { ...authHeader() }});
const getSection02 = () => apiJson(`${API}/admin/studyabroad/sections/02`, { headers: { ...authHeader() }});
const putSection01 = (payload) => apiJson(`${API}/admin/studyabroad/sections/01`, { method: "PUT", headers: { "Content-Type": "application/json", ...authHeader() }, body: JSON.stringify(payload) });
const putSection02 = (payload) => apiJson(`${API}/admin/studyabroad/sections/02`, { method: "PUT", headers: { "Content-Type": "application/json", ...authHeader() }, body: JSON.stringify(payload) });

const listBlogCards = (slot) => apiJson(`${API}/admin/studyabroad/blogcards?slot=${slot}`, { headers: { ...authHeader() }});
const createBlogCard = (p) => apiJson(`${API}/admin/studyabroad/blogcards`, { method: "POST", headers: { "Content-Type": "application/json", ...authHeader() }, body: JSON.stringify(p) });
const updateBlogCard = (id, p) => apiJson(`${API}/admin/studyabroad/blogcards/${id}`, { method: "PUT", headers: { "Content-Type": "application/json", ...authHeader() }, body: JSON.stringify(p) });
const deleteBlogCard = (id) => apiJson(`${API}/admin/studyabroad/blogcards/${id}`, { method: "DELETE", headers: { ...authHeader() }});

/* ================= constants & atoms ================= */
const SUPPORTED_LANGS = ["az", "en", "ru", "tr"];
const FLAG_ITEMS = [
  { code: "TR", label: "ATTESTATLA TƏHSİL", img: FlagTR, to: "/abroad/turkey" },
  { code: "EU", label: "AVROPADA TƏHSİL",   img: FlagEU, to: "/abroad/europe" }, // istəsən sonra açarsan
  { code: "UA", label: "UKRAYNADA TƏHSİL",  img: FlagUA, to: "/abroad/ukraine" },
  { code: "RU", label: "RUSİYADA TƏHSİL",   img: FlagRU, to: "/abroad/russia" },
  { code: "GE", label: "GÜRCÜSTANDA TƏHSİL",img: FlagGE, to: "/abroad/georgia" },
];

/* ================= small UI bits ================= */
function IconBtn({ title, onClick, children }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="inline-flex items-center justify-center rounded-full border hover:shadow"
      style={{ width: 32, height: 32, background: "#FFFFFFE6", borderColor: "rgba(38,66,153,0.2)", color: "#264299" }}
    >
      {children}
    </button>
  );
}

/* ---- 01/02 BADGE: 37x37 kvadrat, kölgə; rəqəm ağ fill + #264299 kontur ---- */
function NumberBadge({ value = "01" }) {
  return (
    <span
      className="inline-flex items-center justify-center select-none"
      style={{
        width: 37, height: 37, borderRadius: 8,
        background: "#FFFFFF", boxShadow: "1px 1px 2px 0px #26429930",
      }}
    >
      <span
        style={{
          fontFamily: '"MadaniArabic-SemiBold", system-ui, -apple-system, Segoe UI, sans-serif',
          fontWeight: 400, fontSize: 16.2, lineHeight: "120%", letterSpacing: "0.05em",
          color: "#FFFFFF", WebkitTextStroke: "0.85px #264299",
          textShadow: "-0.5px 0 #264299, 0.5px 0 #264299, 0 -0.5px #264299, 0 0.5px #264299",
        }}
      >
        {value}
      </span>
    </span>
  );
}

function FlagTab({ img, label, active, onClick }) {
  return (
    <button onClick={onClick} className="group focus:outline-none">
      {/* bayraq */}
      <div
        style={{
          width: 45, height: 32,
          borderTopLeftRadius: 8, borderTopRightRadius: 8,
          overflow: "hidden",
          boxShadow: "0px 0px 2px 0px #00000026",
        }}
      >
        <img src={img} alt="" className="w-full h-full object-cover" />
      </div>

      {/* label qutusu */}
      <div
        style={{
          width: 199, height: 49,
          borderBottomLeftRadius: 8, borderBottomRightRadius: 8,
          /* DÜZGÜN QAT SIRASI: əvvəl yarı-şəffaf sarı gradient, altında ağ */
          background:
            "linear-gradient(271.71deg, rgba(253,200,0,0.25) 33.02%, rgba(255,255,255,0.25) 98.54%), #FFFFFF",
          boxShadow: "0px 0px 2px 0px #00000026",
          color: "#264299", // yazı rəngi
          fontWeight: active ? 700 : 600,
        }}
        className="mt-1 flex items-center justify-center text-[13px] leading-none tracking-wide"
      >
        {label}
      </div>
    </button>
  );
}


/* ---- BLOG CARD ---- */
function BlogCard({ item, index, expanded, onToggleExpand, onEdit, onDelete }) {
  const L = item?.langs?.[0] || {};
  const heading = L.heading || "Başlıq";
  const body = L.subheading || "Açıqlama...";

  const showMoreLink = (body || "").length > 140;

  return (
    <div
      className="relative rounded-lg p-3"
      style={{ width: 344, height: 233, background: "#F9FAFC" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="text-[13px] font-semibold" style={{ color: "#264299" }}>
          Blogcard #{item?.orderIndex ?? index + 1}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => onEdit(item)} className="p-1 rounded-md hover:bg-white/60">
            <Pencil className="w-4 h-4 text-[#264299]" />
          </button>
          <button onClick={() => onDelete(item.id)} className="p-1 rounded-md hover:bg-white/60">
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>
      </div>

      {/* Title box */}
      <div
        className="h-9 rounded-md flex items-center px-3 mb-2 overflow-hidden whitespace-nowrap text-ellipsis"
        style={{ background: "#EBF1FC", border: "1px solid #C5DBFE" }}
      >
        <span className="text-sm font-medium" style={{ color: "#025191", fontFamily: '"MadaniArabic-Medium", system-ui' }}>
          {heading}
        </span>
      </div>

      {/* Body box */}
      <div
        className="rounded-md p-3 text-[13px]"
        style={{ background: "#EBF1FC", border: "1px solid #C5DBFE", color: "#0B2B4E" }}
      >
        <p
          style={
            expanded
              ? { maxHeight: 120, overflow: "auto", lineHeight: "22px" }
              : {
                  display: "-webkit-box",
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  lineHeight: "22px",
                }
          }
        >
          {body}
        </p>

        {showMoreLink && (
          <button
            onClick={onToggleExpand}
            className="mt-1 text-[12px] underline"
            style={{ color: "#264299" }}
          >
            {expanded ? "Daha az" : "Daha çox oxu"}
          </button>
        )}
      </div>
    </div>
  );
}

/* ============ Page ============ */
export default function AdminStudyAbroad() {

    const navigate = useNavigate();
  const [currentLang, setCurrentLang] = useState("az");
  const [activeFlag, setActiveFlag] = useState("TR");

  const [sec01, setSec01] = useState({ langs: [] });
  const [sec02, setSec02] = useState({ langs: [] });

  const [b01, setB01] = useState([]); // blogcards for slot 1
  const [b02, setB02] = useState([]); // blogcards for slot 2

  // blogcard modal
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [slotForModal, setSlotForModal] = useState(2);
  const [bcTitle, setBcTitle] = useState("");
  const [bcBody, setBcBody] = useState("");
  const [bcOrder, setBcOrder] = useState(1);

  const sectionBg =
    "linear-gradient(293.63deg, rgba(255,255,255,0.6) 29.14%, rgba(197,219,254,0.6) 177.99%)";

  /* load */
  async function loadAll() {
    const [s1, s2, l1, l2] = await Promise.all([
      getSection01(), getSection02(), listBlogCards(1), listBlogCards(2)
    ]);
    setSec01(s1); setSec02(s2); setB01(l1 || []); setB02(l2 || []);
  }
  useEffect(() => { loadAll(); }, []);

  /* helpers */
  function langVal(sec, key) {
    const m = (sec.langs || []).find(x => x.lang === currentLang);
    return m?.[key] || "";
  }
  function setLangVal(sectionKey, key, val) {
    const prev = sectionKey === 1 ? structuredClone(sec01) : structuredClone(sec02);
    const idx = (prev.langs || []).findIndex(x => x.lang === currentLang);
    if (idx === -1) prev.langs = [...(prev.langs || []), { lang: currentLang, heading: "", subheading: "" }];
    const i = idx === -1 ? prev.langs.length - 1 : idx;
    prev.langs[i][key] = val;
    (sectionKey === 1 ? setSec01 : setSec02)(prev);
  }
  async function saveSection(sectionKey) {
    const dto = { langs: (sectionKey === 1 ? sec01.langs : sec02.langs).filter(Boolean) };
    if (sectionKey === 1) await putSection01(dto); else await putSection02(dto);
    await loadAll();
  }

  function openAddBlogCard(slot) {
    setEditing(null);
    setSlotForModal(slot);
    setBcOrder((slot === 1 ? b01 : b02).length + 1);
    setBcTitle(""); setBcBody("");
    setShowModal(true);
  }
  function openEditBlogCard(item) {
    setEditing(item);
    setSlotForModal(item.slot);
    setBcOrder(item.orderIndex || 1);
    const L = item.langs?.find(x => x.lang === currentLang) || item.langs?.[0] || {};
    setBcTitle(L.heading || "");
    setBcBody(L.subheading || "");
    setShowModal(true);
  }
  async function saveBlogCard() {
    const payload = {
      id: editing?.id ?? null,
      orderIndex: Number(bcOrder) || 1,
      slot: slotForModal,
      langs: [{ lang: currentLang, heading: bcTitle.trim(), subheading: bcBody.trim() }]
    };
    if (editing) await updateBlogCard(editing.id, payload);
    else await createBlogCard(payload);
    setShowModal(false);
    setEditing(null);
    setBcTitle(""); setBcBody("");
    await loadAll();
  }
  async function removeBlogCard(id) {
    if (!confirm("Silinsin?")) return;
    await deleteBlogCard(id);
    await loadAll();
  }

  const blogList1 = useMemo(() => b01, [b01]);
  const blogList2 = useMemo(() => b02, [b02]);

  /* Blogcard viewer state */
  const PAGE_SIZE = 3;
  const [page, setPage] = useState(0);
  const [expandedMap, setExpandedMap] = useState({});
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil((b02 || []).length / PAGE_SIZE));
    if (page > totalPages - 1) setPage(totalPages - 1);
  }, [b02, page]);

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto px-4">
      {/* top bar */}
      <div className="flex items-start justify-between pt-4">
        <h1 className="text-[32px] font-semibold" style={{ color: "#264299", fontFamily: '"MadaniArabic-SemiBold", system-ui' }}>
          Xaricdə təhsil
        </h1>
        <div className="flex items-center gap-2">
          <IconBtn title="Axtarış"><Search className="w-4 h-4" /></IconBtn>
          <div className="flex items-center gap-1 rounded-lg bg-white/90 border border-[#264299]/20 px-2 h-8">
            <Globe2 className="w-4 h-4 text-[#264299]" />
            <select
              value={currentLang}
              onChange={(e) => setCurrentLang(e.target.value)}
              className="bg-transparent outline-none text-[#264299] text-xs"
              style={{ fontFamily: '"MadaniArabic-SemiBold", system-ui' }}
            >
              {SUPPORTED_LANGS.map(l => <option key={l} value={l}>{l.toUpperCase()}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Flag tabs */}
      <div className="flex flex-wrap gap-3">
        {FLAG_ITEMS.map(f => (
          <FlagTab key={f.code} img={f.img} label={f.label} active={activeFlag === f.code} onClick={() => navigate(f.to)} />
        ))}
      </div>

      {/* SECTION 01 */}
      <div className="mt-4 rounded-[8px] p-4" style={{ background: sectionBg, width: 1055 }}>
        <div className="flex items-center gap-2 mb-3">
          <NumberBadge value="01" />
          <span style={{ color: "#025191", fontFamily: '"MadaniArabic-Medium", system-ui' }} className="text-[18px]">Heading</span>
        </div>
        <input
          value={langVal(sec01, "heading")} onChange={(e) => setLangVal(1, "heading", e.target.value)}
          className="h-11 w-full rounded-xl bg-white border border-[#C5DBFE] px-3 outline-none mb-3"
          placeholder="Təhsil səhayəti burada başlayır"
        />
        <div className="flex items-center gap-2 mb-2">
          <span style={{ color: "#025191", fontFamily: '"MadaniArabic-Medium", system-ui' }} className="text-[18px]">Subheading</span>
        </div>
        <input
          value={langVal(sec01, "subheading")} onChange={(e) => setLangVal(1, "subheading", e.target.value)}
          className="h-11 w-full rounded-xl bg-white border border-[#C5DBFE] px-3 outline-none"
          placeholder="Harada oxumaq istəsən, biz səninləyik"
        />
        <div className="mt-3">
          <button onClick={() => saveSection(1)} className="px-4 h-9 rounded-[14px] text-white" style={{ background: "#264299" }}>Yadda saxla</button>
        </div>
      </div>

      {/* Divider line */}
      <div style={{ width: 1055, borderTop: "1px solid #26429959" }} />

      {/* SECTION 02 + blog add slot (yan-yana) */}
      <div className="grid grid-cols-[638px_399px] gap-4 items-stretch">
        {/* left form */}
        <div className="rounded-[8px] p-4" style={{ background: sectionBg, width: 638, height: 233 }}>
          <div className="flex items-center gap-2 mb-2">
            <NumberBadge value="02" />
            <span style={{ color: "#025191", fontFamily: '"MadaniArabic-Medium", system-ui' }} className="text-[18px]">Heading</span>
          </div>
          <input
            value={langVal(sec02, "heading")} onChange={(e) => setLangVal(2, "heading", e.target.value)}
            className="h-11 w-full rounded-xl bg-white border border-[#C5DBFE] px-3 outline-none mb-3"
            placeholder="Təhsil yolunuzun ən etibarlı bələdçisi"
          />
          <div className="flex items-center gap-2 mb-2">
            <span style={{ color: "#025191", fontFamily: '"MadaniArabic-Medium", system-ui' }} className="text-[18px]">Subheading</span>
          </div>
          <input
            value={langVal(sec02, "subheading")} onChange={(e) => setLangVal(2, "subheading", e.target.value)}
            className="h-11 w-full rounded-xl bg-white border border-[#C5DBFE] px-3 outline-none"
            placeholder="Hər addımda peşəkar məsləhət, dəqiq istiqamət."
          />
          <div className="mt-3">
            <button onClick={() => saveSection(2)} className="px-4 h-9 rounded-[14px] text-white" style={{ background: "#264299" }}>Yadda saxla</button>
          </div>
        </div>

        {/* right dashed placeholder */}
        <div
          className="rounded-[8px] flex items-center justify-center text-center cursor-pointer"
          onClick={() => openAddBlogCard(2)}
          style={{
            width: 399, height: 232, border: "1px dashed #264299",
            background: sectionBg, padding: "102px 30px"
          }}
        >
          <div className="space-y-1">
            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full" style={{ background: "#264299" }}>
              <Plus className="w-4 h-4 text-white" />
            </div>
            <div className="text-sm" style={{ color: "#0B2B4E", fontFamily: '"MadaniArabic-Medium", system-ui' }}>
              Blogcard<br />əlavə et
            </div>
          </div>
        </div>
      </div>

      {/* Blogcards grid + pager */}
      {(() => {
        const total = blogList2.length;
        const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        const start = page * PAGE_SIZE;
        const pageItems = blogList2.slice(start, start + PAGE_SIZE);

        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pageItems.map((it, i) => (
                <BlogCard
                  key={it.id}
                  item={it}
                  index={start + i}
                  expanded={!!expandedMap[it.id]}
                  onToggleExpand={() =>
                    setExpandedMap((m) => ({ ...m, [it.id]: !m[it.id] }))
                  }
                  onEdit={openEditBlogCard}
                  onDelete={removeBlogCard}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-2">
                <button
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="disabled:opacity-50 inline-flex items-center justify-center rounded-full"
                  style={{ width: 28, height: 28, background: "#FFFFFF", border: "1px solid #C5DBFE" }}
                >
                  <ChevronLeft className="w-4 h-4" style={{ color: "#264299" }} />
                </button>
                <div className="text-[12px]" style={{ color: "#264299" }}>
                  {page + 1} / {totalPages}
                </div>
                <button
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="disabled:opacity-50 inline-flex items-center justify-center rounded-full"
                  style={{ width: 28, height: 28, background: "#FFFFFF", border: "1px solid #C5DBFE" }}
                >
                  <ChevronRight className="w-4 h-4" style={{ color: "#264299" }} />
                </button>
              </div>
            )}
          </>
        );
      })()}

      {/* ============ Modal ============ */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl w-[520px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold" style={{ color: "#264299" }}>
                {editing ? "Blogcard yenilə" : "Blogcard əlavə et"}
              </div>
              <select value={currentLang} onChange={(e) => setCurrentLang(e.target.value)}
                      className="border rounded-md px-2 h-8 text-sm">
                {SUPPORTED_LANGS.map(l => <option key={l} value={l}>{l.toUpperCase()}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-[120px_1fr] items-center gap-3">
              <label className="text-sm" style={{ color: "#025191", fontFamily: '"MadaniArabic-Medium", system-ui' }}>Sıra</label>
              <input type="number" value={bcOrder} onChange={(e) => setBcOrder(e.target.value)} className="h-10 border rounded-md px-2" />
              <label className="text-sm" style={{ color: "#025191", fontFamily: '"MadaniArabic-Medium", system-ui' }}>Heading</label>
              <input value={bcTitle} onChange={(e) => setBcTitle(e.target.value)} className="h-10 border rounded-md px-2" />
              <label className="text-sm" style={{ color: "#025191", fontFamily: '"MadaniArabic-Medium", system-ui' }}>Subheading</label>
              <textarea value={bcBody} onChange={(e) => setBcBody(e.target.value)} className="min-h-[100px] border rounded-md px-2 py-2" />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button onClick={saveBlogCard} className="px-4 h-10 rounded-[14px] text-white" style={{ background: "#264299" }}>
                {editing ? "Yenilə" : "Əlavə et"}
              </button>
              <button onClick={() => setShowModal(false)} className="px-4 h-10 rounded-[14px] border" style={{ borderColor: "#C5DBFE" }}>
                Bağla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
