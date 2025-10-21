// src/pages/AdminStudyTurkey.jsx
import { useEffect, useState, useMemo } from "react";
import {
  Plus, Pencil, Trash2, Loader2, Globe2, ChevronRight, ChevronLeft, ChevronDown, ChevronUp,
  Save, X as XIcon
} from "lucide-react";
import TrFlag from "../assets/Tr.png";

/* ================= THEME (Europe üslubu) ================= */
const BLUE = "#025191";
const TITLE_BG = "#EBF1FC";
const GLASS = "linear-gradient(293.63deg, rgba(255,255,255,0.6) 29.14%, rgba(197,219,254,0.6) 177.99%)";
const CARD_BORDER = "#C5DBFE";

/* ================= API BASE (etibarlı normalizasiya) ================= */
function normalizeBase(raw) {
  const FALLBACK = "https://localhost:7197";
  if (!raw) return FALLBACK;
  const s = String(raw).trim();
  if (/^:\d+$/.test(s)) return `${window.location.protocol}//${window.location.hostname}${s}`;
  if(/^\/\//.test(s)) return `${window.location.protocol}${s}`;
  if(/^[\w.-]+:\d+$/.test(s)){
    const port = Number(s.split(":").pop());
    const scheme = port === 443 || port === 7197 ? "https" : "http";
    return `${scheme}://${s}`;
  }
  return s;
}
const RAW = normalizeBase(import.meta.env.VITE_API_BASE || import.meta.env.VITE_API_BASE_URL);
const API = /\/api\/?$/i.test(RAW) ? RAW.replace(/\/?$/, "") : `${RAW.replace(/\/$/, "")}/api`;
const BASE = API.replace(/\/?$/, "");

/* =================== kiçik HTTP helper =================== */
async function http(path, opt = {}) {
  const url = `${BASE}${path.startsWith("/") ? path : `/${path}`}`;
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(opt.headers || {}),
  };
  const res = await fetch(url, { ...opt, headers });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error("API ERROR ->", { url, status: res.status, text });
    throw new Error(text || `HTTP ${res.status}`);
  }
  if (res.status === 204) return null;
  const ct = res.headers.get("content-type") || "";
  return ct.includes("application/json") ? res.json() : res.text();
}

/* =================== Dil köməkçiləri =================== */
const ALL_LANGS = ["az", "en", "ru", "tr"];
const LANG_LABEL = { az: "AZ", en: "EN", ru: "RU", tr: "TR" };
const LANGS = ["az", "en", "ru", "tr"];
const blankI18n = () => ({ az: "", en: "", ru: "", tr: "" });
const normLang = (x) => String(x || "").toLowerCase().slice(0, 2);

/* ============ Helpers & mappers ============ */
const blogGroupToNumber = (g) => ({ G1: 1, G2: 2, G3: 3, G4: 4 }[g] ?? 1);

const readLang4 = (o) => ({
  az: o?.Az ?? o?.az ?? "",
  en: o?.En ?? o?.en ?? "",
  ru: o?.Ru ?? o?.ru ?? "",
  tr: o?.Tr ?? o?.tr ?? "",
});

const readLangsArray = (arr = [], mapFields = ["Heading"]) => {
  const out = Object.fromEntries(mapFields.map((f) => [f.toLowerCase(), blankI18n()]));
  for (const item of arr) {
    const l = normLang(item?.Lang ?? item?.lang);
    if (!ALL_LANGS.includes(l)) continue;
    for (const f of mapFields) {
      const k = f.toLowerCase();
      out[k][l] = item?.[f] ?? item?.[f.toLowerCase()] ?? "";
    }
  }
  return out;
};

/* ------------------ DTO qurucuları (Langs[] obyektləri) ------------------ */
const toIntroDto = (intro) => ({
  Langs: LANGS.map((l) => ({
    Lang: l,
    Heading: intro.heading[l] ?? "",
    Subheading: intro.subheading[l] ?? "",
  })),
});

const toSectionDto = (section) => ({
  Langs: LANGS.map((l) => ({
    Lang: l,
    Heading: section.heading[l] ?? "",
    Subheading: section.subheading[l] ?? "",
    Text: section.text[l] ?? "",
  })),
});

const toBlogInnerDto = (item, group, blogs) => ({
  id: 0,
  group: 1,
  orderIndex: (blogs[group]?.length || 0),
  langs: LANGS.map((l) => ({
    lang: l,
    heading: item.title[l] ?? "",
    subheading: item.body[l] ?? "",
  })),
});

/* Documents DTO (Group/OrderIndex body-də) */
const toDocInnerDto = (item, group, orderIndex, id = null) => ({
  Id: id,
  Group: ({ D1: 1, "01": 1, D2: 2, "02": 2 }[(group || "").toUpperCase()] ?? 1),
  OrderIndex: Number.isFinite(orderIndex) ? orderIndex : 1,
  Langs: LANGS.map((l) => ({
    Lang: l,
    Title: item.title[l] ?? "",
    Description: item.body[l] ?? "",
  })),
});

/* Serverdən gələn payload oxuyucular */
function readSectionPayload(p) {
  if (!p) return { heading: blankI18n(), subheading: blankI18n(), text: blankI18n() };
  if (Array.isArray(p.Langs || p.langs)) {
    const { heading, subheading, text } = readLangsArray(p.Langs || p.langs, ["Heading", "Subheading", "Text"]);
    return { heading, subheading, text };
  }
  const L = p.Lang || p.lang;
  if (L) {
    return {
      heading: readLang4(L.Heading || L.heading || {}),
      subheading: readLang4(L.Subheading || L.subheading || {}),
      text: readLang4(L.Text || L.text || {}),
    };
  }
  return {
    heading: { az: p.HeadingAz ?? "", en: p.HeadingEn ?? "", ru: p.HeadingRu ?? "", tr: p.HeadingTr ?? "" },
    subheading: { az: p.SubheadingAz ?? "", en: p.SubheadingEn ?? "", ru: p.SubheadingRu ?? "", tr: p.SubheadingTr ?? "" },
    text: { az: p.TextAz ?? "", en: p.TextEn ?? "", ru: p.TextRu ?? "", tr: p.TextTr ?? "" },
  };
}

const readIntroPayload = (p) => {
  if (!p) return { heading: blankI18n(), subheading: blankI18n() };
  if (Array.isArray(p.Langs || p.langs)) {
    const { heading, subheading } = readLangsArray(p.Langs || p.langs, ["Heading", "Subheading"]);
    return { heading, subheading };
  }
  if (p.Heading || p.Subheading) {
    return { heading: readLang4(p.Heading || {}), subheading: readLang4(p.Subheading || {}) };
  }
  return {
    heading: { az: p.HeadingAz ?? "", en: p.HeadingEn ?? "", ru: p.HeadingRu ?? "", tr: p.HeadingTr ?? "" },
    subheading: { az: p.SubheadingAz ?? "", en: p.SubheadingEn ?? "", ru: p.SubheadingRu ?? "", tr: p.SubheadingTr ?? "" },
  };
};

/* readCardLike: id, orderIndex, title/body */
const readCardLike = (x) => {
  const pick = (obj, names) => {
    for (const n of names) {
      const v = obj?.[n] ?? obj?.[n.toLowerCase()];
      if (v != null) return v;
    }
    return undefined;
  };
  if (Array.isArray(x?.Langs || x?.langs)) {
    const arr = x.Langs || x.langs;
    const title = blankI18n();
    const body  = blankI18n();
    for (const it of arr) {
      const l = normLang(it?.Lang ?? it?.lang);
      if (!ALL_LANGS.includes(l)) continue;
      const t = pick(it, ["Title", "Heading"]);
      const b = pick(it, ["Body", "Subheading", "Description", "Text"]);
      if (t != null) title[l] = t ?? "";
      if (b != null) body[l]  = b ?? "";
    }
    return {
      id: x.Id ?? x.id,
      orderIndex: x.OrderIndex ?? x.orderIndex ?? null,
      title, body
    };
  }
  const L = x?.Lang || x?.lang;
  if (L) {
    return {
      id: x.Id ?? x.id,
      orderIndex: x.OrderIndex ?? x.orderIndex ?? null,
      title: readLang4(L.Title || L.title || L.Heading || L.heading || {}),
      body:  readLang4(L.Body  || L.body  || L.Subheading || L.subheading || L.Description || L.description || L.Text || L.text || {}),
    };
  }
  return {
    id: x.Id ?? x.id,
    orderIndex: x.OrderIndex ?? x.orderIndex ?? null,
    title: {
      az: x.TitleAz ?? x.HeadingAz ?? "",
      en: x.TitleEn ?? x.HeadingEn ?? "",
      ru: x.TitleRu ?? x.HeadingRu ?? "",
      tr: x.TitleTr ?? x.HeadingTr ?? "",
    },
    body:  {
      az: x.BodyAz ?? x.SubheadingAz ?? x.DescriptionAz ?? x.TextAz ?? "",
      en: x.BodyEn ?? x.SubheadingEn ?? x.DescriptionEn ?? x.TextEn ?? "",
      ru: x.BodyRu ?? x.SubheadingRu ?? x.DescriptionRu ?? x.TextRu ?? "",
      tr: x.BodyTr ?? x.SubheadingTr ?? x.DescriptionTr ?? x.TextTr ?? "",
    },
  };
};

/* =============== UI helpers =============== */
const clampTxt = (txt, n = 180) => (!txt ? "" : (txt.length > n ? txt.slice(0, n) + "…" : txt));

function CollapsibleText({ text, limit = 180 }) {
  const [open, setOpen] = useState(false);
  const showToggle = (text?.length || 0) > limit;
  return (
    <div className="space-y-1">
      <p className="text-[12.5px] leading-5" style={{ color: BLUE }}>
        {open ? text : clampTxt(text, limit)}
      </p>
      {showToggle && (
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          className="text-[12px] font-medium inline-flex items-center gap-1"
          style={{ color: BLUE }}
        >
          {open ? "Daha az" : "Daha çox"} {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      )}
    </div>
  );
}

/* ---- 01/02/03 BADGE (Europe dizaynı) ---- */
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
          color: "#FFFFFF",
          WebkitTextStroke: "0.85px #264299",
          textShadow: "-0.5px 0 #264299, 0.5px 0 #264299, 0 -0.5px #264299, 0 0.5px #264299",
        }}
      >
        {value}
      </span>
    </span>
  );
}

const Input = ({ label, value, onChange, className = "", placeholder = "" }) => (
  <div className={`space-y-1 ${className}`}>
    {label && <div className="text-[#15407B]/70 text-sm">{label}</div>}
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-10 w-full rounded-xl bg-white border border-[#C5DBFE]/60 px-3 outline-none focus:ring-2 focus:ring-[#C5DBFE]/50"
    />
  </div>
);

const Textarea = ({ label, value, onChange, className = "", placeholder = "", rows = 4 }) => (
  <div className={`space-y-1 ${className}`}>
    {label && <div className="text-[#15407B]/70 text-sm">{label}</div>}
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full rounded-xl bg-white border border-[#C5DBFE]/60 p-3 outline-none focus:ring-2 focus:ring-[#C5DBFE]/50"
    />
  </div>
);

function LangTabs({ lang, setLang }) {
  return (
    <div className="flex items-center gap-2">
      <Globe2 className="w-4 h-4 text-[#15407B]/70" />
      {ALL_LANGS.map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={`h-8 px-3 rounded-lg border transition ${
            lang === l
              ? "bg-[#15407B] text-white border-[#15407B]"
              : "bg-white text-[#15407B] border-[#C5DBFE]"
          }`}
        >
          {LANG_LABEL[l]}
        </button>
      ))}
    </div>
  );
}

function SaveBtn({ onClick, loading, children = "Yadda saxla" }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#15407B] text-white hover:opacity-90 disabled:opacity-60"
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
      <span>{children}</span>
    </button>
  );
}

/* =================== Modal =================== */
function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-black/30 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#C5DBFE] shadow-xl">
        <div className="flex items-center justify-between p-4 border-b border-[#C5DBFE]/60">
          <div className="font-semibold text-[#15407B]">{title}</div>
          <button onClick={onClose} className="h-8 w-8 grid place-items-center rounded-lg bg-[#F5F7FF]">
            <XIcon className="w-4 h-4 text-[#15407B]" />
          </button>
        </div>
        <div className="p-4">{children}</div>
        {footer && <div className="p-4 border-t border-[#C5DBFE]/60">{footer}</div>}
      </div>
    </div>
  );
}

/* =================== Blog vitrin kartı (read-only + actions) =================== */
function BlogViewCard({ it, lang, onEdit, onDelete }) {
  return (
    <div className="w-[344px] h-[290px]">
      <div className="h-full rounded-[8px] p-3 border flex flex-col gap-2"
           style={{ borderColor: CARD_BORDER, background: "white" }}>
        <div className="flex items-center justify-between">
          <div className="text-[12px] font-semibold" style={{ color: BLUE }}>
            {`Blogcard #${it.orderIndex ?? "-"}`}
          </div>
          <div className="flex items-center gap-2">
            <button className="p-1 rounded hover:bg-black/5" title="Düzəlt" onClick={onEdit}>
              <Pencil size={18} />
            </button>
            <button className="p-1 rounded hover:bg-black/5" title="Sil" onClick={onDelete}>
              <Trash2 size={18} className="text-red-500" />
            </button>
          </div>
        </div>

        {/* Başlıq sahəsi – 318×36, TITLE_BG */}
        <div className="rounded-[4px] mb-[12px] w-[318px] h-[36px] px-[13px] py-[6px]"
             style={{ background: TITLE_BG }}>
          <div className="w-full h-full text-[13px] truncate" style={{ color: BLUE }}>
            {it.title?.[lang] || "—"}
          </div>
        </div>

        {/* Mətn – collapsible */}
        <div className="rounded-[4px] w-[318px] flex-1 px-[2px]">
          <CollapsibleText text={it.body?.[lang] || ""} limit={180} />
        </div>
      </div>
    </div>
  );
}

/* =================== Doc item görüntüsü (read-only) =================== */
function DocItemView({ index, item, lang, onEdit, onDelete }) {
  return (
    <div className="w-[1073px]">
      <div className="flex items-center">
        <NumberBadge value={String(index).padStart(2, "0")} />
        <div
          className="ml-3 h-[38px] w-[241px] rounded-tr-[8px] rounded-br-[8px] px-[11px] py-[2px] flex items-center overflow-hidden"
          style={{ background: "linear-gradient(90deg, #C5DBFE 0%, #F1F3F7 100%)" }}
        >
          <div className="w-full h-[34px] text-[14px] truncate" style={{ color: BLUE }}>
            {item.title?.[lang] || "—"}
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2 pr-2">
          <button
            onClick={onEdit}
            className="px-2 py-1 rounded bg-white hover:bg-black/5 border"
            style={{ borderColor: CARD_BORDER }}
            title="Düzəlt"
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={onDelete}
            className="px-2 py-1 rounded bg-white hover:bg-black/5 border"
            style={{ borderColor: CARD_BORDER }}
            title="Sil"
          >
            <Trash2 size={16} className="text-red-500" />
          </button>
        </div>
      </div>

      <div
        className="mt-2 h-[59px] w-[1073px] rounded-[8px] border px-3 py-2"
        style={{ borderColor: CARD_BORDER, background: GLASS, color: BLUE }}
      >
        <div className="h-[34px] w-full text-[14px] overflow-hidden text-ellipsis">
          {item.body?.[lang] || "—"}
        </div>
      </div>
    </div>
  );
}

/* =================== MAIN PAGE =================== */
export default function AdminStudyTurkey() {
  const [lang, setLang] = useState("az");

  /* ---------- Intro ---------- */
  const [intro, setIntro] = useState({ heading: blankI18n(), subheading: blankI18n() });
  const [savingIntro, setSavingIntro] = useState(false);

  /* ---------- Sections 01..03 ---------- */
  const [s01, setS01] = useState({ heading: blankI18n(), subheading: blankI18n(), text: blankI18n() });
  const [s02, setS02] = useState({ heading: blankI18n(), subheading: blankI18n(), text: blankI18n() });
  const [s03, setS03] = useState({ heading: blankI18n(), subheading: blankI18n(), text: blankI18n() });
  const [savingS, setSavingS] = useState({ s01: false, s02: false, s03: false });

  /* ---------- Blogcards G1..G4 ---------- */
  const [blogs, setBlogs] = useState({ G1: [], G2: [], G3: [], G4: [] });
  const [editBlog, setEditBlog] = useState({ open: false, group: "G1", id: null, data: { title: blankI18n(), body: blankI18n() } });
  const [savingBlog, setSavingBlog] = useState(false);

  /* ---------- Documents D1..D2 ---------- */
  const [docs, setDocs] = useState({ D1: [], D2: [] });
  const [editDoc, setEditDoc] = useState({ open: false, group: "D1", id: null, data: { title: blankI18n(), body: blankI18n() }, orderIndex: 1 });
  const [savingDoc, setSavingDoc] = useState(false);

  /* ---------- Carousel offsetləri (G1..G4) ---------- */
  const [offsets, setOffsets] = useState({ G1: 0, G2: 0, G3: 0, G4: 0 });

  /* ================== LOAD ================== */
  useEffect(() => {
    (async () => {
      const introPayload = await http("/admin/study-tr/intro");
      setIntro(readIntroPayload(introPayload));

      const [p1, p2, p3] = await Promise.all([
        http("/admin/study-tr/sections/01"),
        http("/admin/study-tr/sections/02"),
        http("/admin/study-tr/sections/03"),
      ]);
      setS01(readSectionPayload(p1));
      setS02(readSectionPayload(p2));
      setS03(readSectionPayload(p3));

      await Promise.all(["G1", "G2", "G3", "G4"].map(async (g) => {
        const list = await http(`/admin/study-tr/blogcards?group=${g}`);
        setBlogs((prev) => ({ ...prev, [g]: list.map(readCardLike) }));
      }));

      await Promise.all(["D1", "D2"].map(async (g) => {
        const list = await http(`/admin/study-tr/documents?group=${g}`);
        setDocs((prev) => ({ ...prev, [g]: list.map(readCardLike) }));
      }));
    })().catch((e) => console.error(e));
  }, []);

  /* ================== SAVE handlers ================== */
  async function saveIntro() {
    try {
      setSavingIntro(true);
      await http("/admin/study-tr/intro", {
        method: "PUT",
        body: JSON.stringify(toIntroDto(intro)),
      });
    } finally { setSavingIntro(false); }
  }

  async function saveSection(code) {
    try {
      setSavingS((s) => ({ ...s, [`s${code}`]: true }));
      const dto = code === "01" ? toSectionDto(s01) : code === "02" ? toSectionDto(s02) : toSectionDto(s03);
      await http(`/admin/study-tr/sections/${code}`, { method: "PUT", body: JSON.stringify(dto) });
    } finally { setSavingS((s) => ({ ...s, [`s${code}`]: false })); }
  }

  /* Blog operations (modal əsasında) */
  function openCreateBlog(group) {
    setEditBlog({ open: true, group, id: null, data: { title: blankI18n(), body: blankI18n() } });
  }
  function openEditBlog(group, item) {
    setEditBlog({ open: true, group, id: item.id, data: { title: { ...item.title }, body: { ...item.body } } });
  }
  async function submitBlog() {
    try {
      setSavingBlog(true);
      const dto = {
        ...toBlogInnerDto(editBlog.data, editBlog.group, blogs),
        group: blogGroupToNumber(editBlog.group),
      };
      if (editBlog.id) {
        await http(`/admin/study-tr/blogcards/${editBlog.id}`, { method: "PUT", body: JSON.stringify(dto) });
      } else {
        const r = await http(`/admin/study-tr/blogcards`, { method: "POST", body: JSON.stringify(dto) });
        editBlog.id = r?.id || r?.Id || null;
      }
      const fresh = await http(`/admin/study-tr/blogcards?group=${editBlog.group}`);
      setBlogs((prev) => ({ ...prev, [editBlog.group]: fresh.map(readCardLike) }));
      setEditBlog((e) => ({ ...e, open: false }));
    } finally {
      setSavingBlog(false);
    }
  }
  async function deleteBlog(group, id) {
    if (!confirm("Silmək istəyirsiniz?")) return;
    await http(`/admin/study-tr/blogcards/${id}`, { method: "DELETE" });
    setBlogs((prev) => ({ ...prev, [group]: prev[group].filter((x) => x.id !== id) }));
  }

  /* Document operations (modal əsasında, API dəyişmədən) */
  function openCreateDoc(group) {
    setEditDoc({
      open: true,
      group,
      id: null,
      data: { title: blankI18n(), body: blankI18n() },
      orderIndex: (docs[group]?.length ?? 0) + 1,
    });
  }
  function openEditDoc(group, item) {
    setEditDoc({
      open: true,
      group,
      id: item.id,
      data: { title: { ...item.title }, body: { ...item.body } },
      orderIndex: item.orderIndex ?? 1,
    });
  }
  async function submitDoc() {
    try {
      setSavingDoc(true);
      const orderIndex =
        editDoc.id != null ? (editDoc.orderIndex ?? 1) : (docs[editDoc.group]?.length ?? 0) + 1;
      const dto = toDocInnerDto(editDoc.data, editDoc.group, orderIndex, editDoc.id ?? null);
      if (editDoc.id) {
        await http(`/admin/study-tr/documents/${editDoc.id}`, { method: "PUT", body: JSON.stringify(dto) });
      } else {
        await http(`/admin/study-tr/documents`, { method: "POST", body: JSON.stringify(dto) });
      }
      const fresh = await http(`/admin/study-tr/documents?group=${editDoc.group}`);
      setDocs((prev) => ({ ...prev, [editDoc.group]: fresh.map(readCardLike) }));
      setEditDoc((e) => ({ ...e, open: false }));
    } finally {
      setSavingDoc(false);
    }
  }
  async function deleteDoc(group, id) {
    if (!confirm("Silmək istəyirsiniz?")) return;
    await http(`/admin/study-tr/documents/${id}`, { method: "DELETE" });
    setDocs((prev) => ({ ...prev, [group]: prev[group].filter((x) => x.id !== id) }));
  }

  /* =================== UI =================== */
  return (
    <div className="p-6 bg-[#F9FAFC] min-h-screen space-y-6">
      {/* Breadcrumb + LangTabs */}
      <div className="flex items-center justify-between">
        <div className="text-[18px] font-semibold" style={{ color: BLUE }}>
          Xaricdə təhsil <span className="opacity-60"> &gt; </span> Türkiyədə təhsil
        </div>
        <LangTabs lang={lang} setLang={setLang} />
      </div>

      {/* Intro + Flag (Europe layout) */}
      <div className="grid w-[1055px] h-[368px] grid-cols-[638px_399px] gap-[18px] items-start">
        {/* Sol panel */}
        <div className="h-[368px] rounded-[8px] p-4 border flex flex-col gap-3"
             style={{ background: GLASS, borderColor: CARD_BORDER }}>
          <div className="space-y-2">
            <div className="text-sm font-medium" style={{ color: BLUE }}>Heading</div>
            <Input
              label=""
              value={intro.heading[lang]}
              onChange={(v) => setIntro((p) => ({ ...p, heading: { ...p.heading, [lang]: v } }))}
              placeholder="Başlıq"
            />
          </div>
          <div className="space-y-2">
            <div className="text-sm font-medium" style={{ color: BLUE }}>Subheading</div>
            <Input
              label=""
              value={intro.subheading[lang]}
              onChange={(v) => setIntro((p) => ({ ...p, subheading: { ...p.subheading, [lang]: v } }))}
              placeholder="Alt başlıq"
            />
          </div>
          <div>
            <button
              onClick={saveIntro}
              className="inline-flex items-center mt-6 gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95"
              disabled={savingIntro}
            >
              {savingIntro ? <Loader2 className="animate-spin" size={16} /> : <Save size={16}/>} Yadda saxla
            </button>
          </div>
        </div>

        {/* Sağ: bayraq */}
        <div className="w-[399px] h-[232px] rounded-[8px] border overflow-hidden grid place-items-center"
             style={{ background: GLASS, borderColor: CARD_BORDER }}>
          <img src={TrFlag} alt="TR" className="w-full h-full object-contain" />
        </div>
      </div>

      {/* ===== BLOGS G1..G4 – Europe tip vitrin (2 kart görünür) ===== */}
      {["G1","G2","G3","G4"].map((groupKey) => {
        const list = blogs[groupKey] || [];
        const offset = offsets[groupKey] || 0;
        const maxOffset = Math.max(0, (list.length || 0) - 2);
        const pageItems = list.slice(offset, offset + 2);
        return (
          <div key={groupKey} className="space-y-2">
            <div className="text-[#15407B] font-semibold">{`Blogcards · ${groupKey}`}</div>

            <div className="relative w-[1053px] h-[290px]">
              {/* Sol ox */}
              <button
                type="button"
                onClick={() => setOffsets(o => ({ ...o, [groupKey]: Math.max(0, offset - 1) }))}
                disabled={offset === 0}
                className="absolute left-[-36px] top-1/2 -translate-y-1/2 w-8 h-8 grid place-items-center rounded-full bg-white border disabled:opacity-40"
                style={{ borderColor: CARD_BORDER }}
                title="Geri"
              >
                <ChevronLeft size={18} />
              </button>

              {/* 3-lük vitrin */}
              <div className="grid grid-cols-[344px_344px_344px] gap-[10px] w-[1053px] h-[290px]">
                {/* Əlavə et kafelisi */}
                <button
                  type="button"
                  onClick={() => openCreateBlog(groupKey)}
                  className="w-[344px] h-[290px] rounded-[8px] grid place-items-center text-sm border border-dashed"
                  style={{
                    paddingTop: 102, paddingRight: 30, paddingBottom: 102, paddingLeft: 30,
                    borderColor: CARD_BORDER, color: BLUE
                  }}
                  title="Blogcard əlavə et"
                >
                  Blogcard əlavə et
                  <Plus className="mt-2" />
                </button>

                {/* Görünən 2 kart */}
                {pageItems.map((it) => (
                  <BlogViewCard
                    key={it.id}
                    it={it}
                    lang={lang}
                    onEdit={() => openEditBlog(groupKey, it)}
                    onDelete={() => deleteBlog(groupKey, it.id)}
                  />
                ))}
              </div>

              {/* Sağ ox */}
              <button
                type="button"
                onClick={() => setOffsets(o => ({ ...o, [groupKey]: Math.min(maxOffset, offset + 1) }))}
                disabled={offset >= maxOffset}
                className="absolute right-[-36px] top-1/2 -translate-y-1/2 w-8 h-8 grid place-items-center rounded-full bg-white border disabled:opacity-40"
                style={{ borderColor: CARD_BORDER }}
                title="İrəli"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        );
      })}

      {/* Separator */}
      <div className="w-[1055px] h-0 border-t"
           style={{ borderColor: '#26429959' }} />

      {/* ===== SECTION 01 (Europe layout) + D1 ===== */}
      <div className="relative w-[1070px] rounded-[8px] p-4 border"
           style={{ background: GLASS, borderColor: CARD_BORDER }}>
        <div className="absolute -top-0 left-0">
          <NumberBadge value="01" />
        </div>

        <div className="grid grid-cols-[365px_1fr] gap-6 items-start h-full mt-5">
          {/* Sol: Heading/Subheading */}
          <div className="h-auto">
            <div className="text-sm font-semibold mb-2" style={{ color: '#025191BF' }}>Heading</div>
            <Input
              label=""
              value={s01.heading[lang]}
              onChange={(v)=>{ setS01((p)=>({ ...p, heading: { ...p.heading, [lang]: v } })); }}
              placeholder="Heading"
            />
            <div className="text-sm font-semibold mt-4 mb-2" style={{ color: '#025191BF' }}>Subheading</div>
            <Input
              label=""
              value={s01.subheading[lang]}
              onChange={(v)=>{ setS01((p)=>({ ...p, subheading: { ...p.subheading, [lang]: v } })); }}
              placeholder="Subheading"
            />
          </div>

          {/* Sağ: Text */}
          <div className="h-auto">
            <div className="text-sm font-semibold mb-2" style={{ color: '#025191BF' }}>Text</div>
            <Textarea
              label=""
              rows={6}
              value={s01.text[lang]}
              onChange={(v)=>{ setS01((p)=>({ ...p, text: { ...p.text, [lang]: v } })); }}
              placeholder="Text"
            />
          </div>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            onClick={() => saveSection("01")}
            className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95"
            disabled={savingS.s01}
          >
            {savingS.s01 ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Yadda saxla
          </button>
        </div>
      </div>

      {/* D1 sənədləri – Europe görünüşü, modal ilə edit */}
      <div className="space-y-3">
        <div className="w-[1073px] flex justify-end">
          <button
            className="inline-flex items-center mr-10 gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95"
            onClick={() => openCreateDoc("D1")}
          >
            Əlavə et <Plus size={16} />
          </button>
        </div>

        {(docs.D1 || []).map((it, idx) => (
          <DocItemView
            key={it.id}
            index={idx + 1}
            item={it}
            lang={lang}
            onEdit={() => openEditDoc("D1", it)}
            onDelete={() => deleteDoc("D1", it.id)}
          />
        ))}
      </div>

      {/* Separator */}
      <div className="w-[1055px] h-0 border-t"
           style={{ borderColor: '#26429959' }} />

      {/* ===== SECTION 02 (Europe layout) + D2 ===== */}
      <div className="w-[1061px] rounded-[8px] p-4 space-y-3 border"
           style={{ background: GLASS, borderColor: CARD_BORDER }}>
        <div className="flex items-center gap-2">
          <NumberBadge value="02" />
          <div className="text-sm font-semibold" style={{ color: BLUE }}>Heading</div>
        </div>
        <Input
          label=""
          value={s02.heading[lang]}
          onChange={(v)=>{ setS02((p)=>({ ...p, heading: { ...p.heading, [lang]: v } })); }}
          placeholder="Heading"
        />
        <div className="text-sm font-semibold" style={{ color: BLUE }}>Subheading</div>
        <Input
          label=""
          value={s02.subheading[lang]}
          onChange={(v)=>{ setS02((p)=>({ ...p, subheading: { ...p.subheading, [lang]: v } })); }}
          placeholder="Subheading"
        />
        <div className="flex justify-end">
          <button onClick={() => saveSection("02")}
                  className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95"
                  disabled={savingS.s02}>
            {savingS.s02 ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Yadda saxla
          </button>
        </div>
      </div>

      {/* D2 sənədləri – Europe görünüşü, modal ilə edit */}
      <div className="space-y-3">
        <div className="w-[1073px] flex justify-end">
          <button
            className="inline-flex items-center mr-10 gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95"
            onClick={() => openCreateDoc("D2")}
          >
            Əlavə et <Plus size={16} />
          </button>
        </div>

        {(docs.D2 || []).map((it, idx) => (
          <DocItemView
            key={it.id}
            index={idx + 1}
            item={it}
            lang={lang}
            onEdit={() => openEditDoc("D2", it)}
            onDelete={() => deleteDoc("D2", it.id)}
          />
        ))}
      </div>

      {/* Separator */}
      <div className="w-[1055px] h-0 border-t"
           style={{ borderColor: '#26429959' }} />

      {/* ===== SECTION 03 (Europe üslubunda) ===== */}
      <div className="relative w-[1070px] rounded-[8px] p-4 border"
           style={{ background: GLASS, borderColor: CARD_BORDER }}>
        <div className="absolute -top-0 left-0">
          <NumberBadge value="03" />
        </div>

        <div className="grid grid-cols-[365px_1fr] gap-6 items-start h-full mt-5">
          {/* Sol: Heading/Subheading */}
          <div className="h-auto">
            <div className="text-sm font-semibold mb-2" style={{ color: '#025191BF' }}>Heading</div>
            <Input
              label=""
              value={s03.heading[lang]}
              onChange={(v)=>{ setS03((p)=>({ ...p, heading: { ...p.heading, [lang]: v } })); }}
              placeholder="Heading"
            />
            <div className="text-sm font-semibold mt-4 mb-2" style={{ color: '#025191BF' }}>Subheading</div>
            <Input
              label=""
              value={s03.subheading[lang]}
              onChange={(v)=>{ setS03((p)=>({ ...p, subheading: { ...p.subheading, [lang]: v } })); }}
              placeholder="Subheading"
            />
          </div>

          {/* Sağ: Text */}
          <div className="h-auto">
            <div className="text-sm font-semibold mb-2" style={{ color: '#025191BF' }}>Text</div>
            <Textarea
              label=""
              rows={6}
              value={s03.text[lang]}
              onChange={(v)=>{ setS03((p)=>({ ...p, text: { ...p.text, [lang]: v } })); }}
              placeholder="Text"
            />
          </div>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            onClick={() => saveSection("03")}
            className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95"
            disabled={savingS.s03}
          >
            {savingS.s03 ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Yadda saxla
          </button>
        </div>
      </div>

      {/* ===== Modals (blog/doc) – API funksionallığı əvvəlki kimi ===== */}
      <Modal
        open={editBlog.open}
        onClose={() => setEditBlog((m) => ({ ...m, open: false }))}
        title={editBlog.id ? "Blogcard — düzəliş" : "Blogcard — əlavə et"}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button onClick={() => setEditBlog((m) => ({ ...m, open: false }))}
                    className="h-10 px-4 rounded-xl border border-[#C5DBFE] bg-white">Bağla</button>
            <SaveBtn onClick={submitBlog} loading={savingBlog}>Yadda saxla</SaveBtn>
          </div>
        }
      >
        <LangTabs lang={lang} setLang={setLang} />
        <div className="grid grid-cols-1 gap-3 mt-3">
          <Input label="Title" value={editBlog.data.title[lang]}
                 onChange={(v) => setEditBlog((m) => ({ ...m, data: { ...m.data, title: { ...m.data.title, [lang]: v } } }))} />
          <Textarea label="Body" value={editBlog.data.body[lang]}
                    onChange={(v) => setEditBlog((m) => ({ ...m, data: { ...m.data, body: { ...m.data.body, [lang]: v } } }))} />
        </div>
      </Modal>

      <Modal
        open={editDoc.open}
        onClose={() => setEditDoc((m) => ({ ...m, open: false }))}
        title={editDoc.id ? "Sənəd — düzəliş" : "Sənəd — əlavə et"}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button onClick={() => setEditDoc((m) => ({ ...m, open: false }))}
                    className="h-10 px-4 rounded-xl border border-[#C5DBFE] bg-white">Bağla</button>
            <SaveBtn onClick={submitDoc} loading={savingDoc}>Yadda saxla</SaveBtn>
          </div>
        }
      >
        <LangTabs lang={lang} setLang={setLang} />
        <div className="grid grid-cols-1 gap-3 mt-3">
          <Input label="Title" value={editDoc.data.title[lang]}
                 onChange={(v) => setEditDoc((m) => ({ ...m, data: { ...m.data, title: { ...m.data.title, [lang]: v } } }))} />
          <Textarea label="Body" value={editDoc.data.body[lang]}
                    onChange={(v) => setEditDoc((m) => ({ ...m, data: { ...m.data, body: { ...m.data.body, [lang]: v } } }))} />
        </div>
      </Modal>
    </div>
  );
}
