// src/pages/AdminStudyTurkey.jsx
import { useEffect, useState } from "react";
import {
  Plus, Pencil, Trash2, Loader2, Globe2, ChevronRight, ChevronDown,
  Save, X as XIcon
} from "lucide-react";
import TrFlag from "../assets/Tr.png";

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

/* ============ Helpers: enum map və payload oxuyucular ============ */
const blogGroupToStr = (g) => ({ G1: "G1", G2: "G2", G3: "G3", G4: "G4" }[g] ?? "G1");
const blogGroupToNumber = (g) => ({ G1: 1, G2: 2, G3: 3, G4: 4 }[g] ?? 1);
const docGroupToStr  = (g) => ({ D1: "D1", D2: "D2" }[g] ?? "D1");

const readLang4 = (o) => ({
  az: o?.Az ?? o?.az ?? "",
  en: o?.En ?? o?.en ?? "",
  ru: o?.Ru ?? o?.ru ?? "",
  tr: o?.Tr ?? o?.tr ?? "",
});

const readLangsArray = (arr = [], mapFields = ["Heading"]) => {
  // arr: [{ Lang:"az", Heading:"...", Subheading:"...", Text:"..." }]
  const out = Object.fromEntries(mapFields.map((f) => [f.toLowerCase(), blankI18n()]));
  for (const item of arr) {
    const l = normLang(item?.Lang ?? item?.lang);
    if (!ALL_LANGS.includes(l)) continue;
    for (const f of mapFields) {
      const k = f.toLowerCase();
      out[k][l] = item?.[f] ?? item?.[f.toLowerCase()] ?? "";
    }
  }
  return out; // { heading: {az..}, subheading: {..}, text:{..} }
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

/* IMPORTANT: Backend wrapper gözləyir, Group POST-da ayrıca, PUT-da isə yoxdur */


const toBlogInnerDto = (item, group, blogs) => ({
  id: 0,
  group: 1, // və ya əgər sənin "editBlog.group" stringdirsə, onu ədədi çevirmək lazımdır
  orderIndex: (blogs[group]?.length || 0),
  langs: LANGS.map((l) => ({
    lang: l,
    heading: item.title[l] ?? "",
    subheading: item.body[l] ?? "",
  })),
});




const toDocInnerDto = (item) => ({
  Langs: LANGS.map((l) => ({
    Lang: l,
    Title: item.title[l] ?? "",
    Description: item.body[l] ?? "",
  })),
});

/* Serverdən gələn payload-u təhlükəsiz oxu (flat, nested-obj və ya Langs[]) */
function readSectionPayload(p) {
  if (!p) return { heading: blankI18n(), subheading: blankI18n(), text: blankI18n() };

  // 1) Langs[] forması
  if (Array.isArray(p.Langs || p.langs)) {
    const { heading, subheading, text } = readLangsArray(p.Langs || p.langs, ["Heading", "Subheading", "Text"]);
    return { heading, subheading, text };
  }

  // 2) Nested obyekt: { Lang: { Heading:{Az..}, Subheading:{..}, Text:{..} } }
  const L = p.Lang || p.lang;
  if (L) {
    return {
      heading: readLang4(L.Heading || L.heading || {}),
      subheading: readLang4(L.Subheading || L.subheading || {}),
      text: readLang4(L.Text || L.text || {}),
    };
  }

  // 3) Flat geriyə uyğunluq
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

const readCardLike = (x) => {
  const pick = (obj, names) => {
    for (const n of names) {
      const v = obj?.[n] ?? obj?.[n.toLowerCase()];
      if (v != null) return v;
    }
    return undefined;
  };

  // Langs[] gəlirsə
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
    return { id: x.Id ?? x.id, title, body };
  }

  // Nested Lang obyekti
  const L = x?.Lang || x?.lang;
  if (L) {
    return {
      id: x.Id ?? x.id,
      title: readLang4(L.Title || L.title || L.Heading || L.heading || {}),
      body:  readLang4(L.Body  || L.body  || L.Subheading || L.subheading || L.Description || L.description || L.Text || L.text || {}),
    };
  }

  // Flat fallback
  return {
    id: x.Id ?? x.id,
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

/* =================== Kiçik UI helper-lər =================== */
const Input = ({ label, value, onChange, className = "", placeholder = "" }) => (
  <div className={`space-y-1 ${className}`}>
    <div className="text-[#15407B]/70 text-sm">{label}</div>
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-10 w-full rounded-xl bg-white border border-[#C5DBFE]/60 px-3 outline-none focus:ring-2 focus:ring-[#C5DBFE]/50"
    />
  </div>
);

const Textarea = ({ label, value, onChange, className = "", placeholder = "" }) => (
  <div className={`space-y-1 ${className}`}>
    <div className="text-[#15407B]/70 text-sm">{label}</div>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={4}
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

/* =================== Blogcard qutusu =================== */
function BlogCard({ item, lang, onEdit, onDelete }) {
  return (
    <div className="rounded-xl p-3 bg-[#EBF1FC] border border-white/0 hover:border-[#C5DBFE]/60 transition">
      <div className="flex items-start justify-between gap-3">
        <div className="font-medium text-[#15407B]">{item.title?.[lang] || "—"}</div>
        <div className="flex items-center gap-2">
          <button onClick={onEdit} className="h-8 w-8 grid place-items-center rounded-lg bg-white border border-[#C5DBFE]/60">
            <Pencil className="w-4 h-4 text-[#15407B]" />
          </button>
          <button onClick={onDelete} className="h-8 w-8 grid place-items-center rounded-lg bg-white border border-[#C5DBFE]/60">
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </div>
      <div className="mt-2 text-sm text-[#15407B]/80 whitespace-pre-line">
        {item.body?.[lang] || "—"}
      </div>
    </div>
  );
}

/* =================== Sənəd (akordeon) =================== */
function DocRow({ item, lang, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full text-left px-4 h-12 flex items-center justify-between"
        style={{
          background:
            "linear-gradient(0deg, #D9D9D9, #D9D9D9), linear-gradient(90deg, #C5DBFE 0%, #F1F3F7 100%)",
        }}
      >
        <div className="font-medium text-[#15407B]">{item.title?.[lang] || "—"}</div>
        <ChevronDown className={`w-4 h-4 text-[#15407B] transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="bg-white border border-t-0 border-[#C5DBFE] rounded-b-xl p-4">
          <div className="text-[#15407B]/80 whitespace-pre-line">
            {item.body?.[lang] || "—"}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button onClick={onEdit} className="h-9 px-3 rounded-lg bg-[#15407B] text-white">Düzəlt</button>
            <button onClick={onDelete} className="h-9 px-3 rounded-lg bg-red-500 text-white">Sil</button>
          </div>
        </div>
      )}
    </div>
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

/* =================================================================== */
/* ============================ MAIN PAGE ============================ */
/* =================================================================== */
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
  const [editDoc, setEditDoc] = useState({ open: false, group: "D1", id: null, data: { title: blankI18n(), body: blankI18n() } });
  const [savingDoc, setSavingDoc] = useState(false);

  /* ================== LOAD ================== */
  useEffect(() => {
    (async () => {
      // Intro (Langs[] / nested / flat)
      const introPayload = await http("/admin/study-tr/intro");
      setIntro(readIntroPayload(introPayload));

      // Sections
      const [p1, p2, p3] = await Promise.all([
        http("/admin/study-tr/sections/01"),
        http("/admin/study-tr/sections/02"),
        http("/admin/study-tr/sections/03"),
      ]);
      setS01(readSectionPayload(p1));
      setS02(readSectionPayload(p2));
      setS03(readSectionPayload(p3));

      // Blogcards
      await Promise.all(["G1", "G2", "G3", "G4"].map(async (g) => {
        const list = await http(`/admin/study-tr/blogcards?group=${g}`);
        setBlogs((prev) => ({ ...prev, [g]: list.map(readCardLike) }));
      }));

      // Documents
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

  /* Blog operations */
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
      await http(`/admin/study-tr/blogcards/${editBlog.id}`, {
        method: "PUT",
        body: JSON.stringify(dto),
      });
    } else {
      const r = await http(`/admin/study-tr/blogcards`, {
        method: "POST",
        body: JSON.stringify(dto),
      });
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

  /* Document operations */
  function openCreateDoc(group) {
    setEditDoc({ open: true, group, id: null, data: { title: blankI18n(), body: blankI18n() } });
  }
  function openEditDoc(group, item) {
    setEditDoc({ open: true, group, id: item.id, data: { title: { ...item.title }, body: { ...item.body } } });
  }
  /* -------------- DOC ops -------------- */
async function submitDoc() {
  try {
    setSavingDoc(true);
    const dto = toDocInnerDto(editDoc.data);

    if (editDoc.id) {
      // UPDATE -> yalnız body = dto
      await http(`/admin/study-tr/documents/${editDoc.id}`, {
        method: "PUT",
        body: JSON.stringify(dto),
      });
    } else {
      // CREATE -> group query + body = dto
      const group = docGroupToStr(editDoc.group);
      await http(`/admin/study-tr/documents?group=${encodeURIComponent(group)}`, {
        method: "POST",
        body: JSON.stringify(dto),
      });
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
    <div className="p-6 bg-[#F9FAFC] min-h-screen">
      <div className="text-[#15407B] text-xl font-semibold mb-4">Xaricdə təhsil &gt; Türkiyədə təhsil</div>

      {/* INTRO */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 items-start">
        <div
          className="rounded-xl p-4 border"
          style={{
            background:
              "linear-gradient(293.63deg, rgba(255, 255, 255, 0.6) 29.14%, rgba(197, 219, 254, 0.6) 177.99%)",
            borderColor: "#C5DBFE",
          }}
        >
          <div className="flex items-center justify-between gap-3 py-2">
            <LangTabs lang={lang} setLang={setLang} />
            <SaveBtn onClick={saveIntro} loading={savingIntro} />
          </div>
          <div className="grid grid-cols-1 gap-3">
            <Input
              label="Heading"
              value={intro.heading[lang]}
              onChange={(v) => setIntro((p) => ({ ...p, heading: { ...p.heading, [lang]: v } }))}
              placeholder="ATTESTATLA TƏHSİL ..."
            />
            <Input
              label="Subheading"
              value={intro.subheading[lang]}
              onChange={(v) => setIntro((p) => ({ ...p, subheading: { ...p.subheading, [lang]: v } }))}
              placeholder="Harada oxumaq istəsən, biz səninləyik"
            />
          </div>
        </div>

        {/* Flag */}
        <div className="rounded-xl border border[#C5DBFE] bg-white overflow-hidden grid place-items-center h-[220px]">
          <img src={TrFlag} alt="TR" className="w-full h-full object-cover" />
        </div>
      </div>

      {/* BLOGS G1 */}
      <GroupBlogs
        title="Blogcards · G1"
        group="G1"
        lang={lang}
        items={blogs.G1}
        onAdd={() => openCreateBlog("G1")}
        onEdit={(it) => openEditBlog("G1", it)}
        onDelete={(id) => deleteBlog("G1", id)}
      />

      {/* SECTION 01 + D1 */}
      <SectionBlock code="01" lang={lang} data={s01} setData={setS01} onSave={() => saveSection("01")} saving={savingS.s01} />
      <DocsBlock
        title="Sənədlər · D1"
        group="D1"
        lang={lang}
        items={docs.D1}
        onAdd={() => openCreateDoc("D1")}
        onEdit={(it) => openEditDoc("D1", it)}
        onDelete={(id) => deleteDoc("D1", id)}
      />

      {/* BLOGS G2 */}
      <GroupBlogs
        title="Blogcards · G2"
        group="G2"
        lang={lang}
        items={blogs.G2}
        onAdd={() => openCreateBlog("G2")}
        onEdit={(it) => openEditBlog("G2", it)}
        onDelete={(id) => deleteBlog("G2", id)}
      />

      {/* SECTION 02 */}
      <SectionBlock code="02" lang={lang} data={s02} setData={setS02} onSave={() => saveSection("02")} saving={savingS.s02} />

      {/* BLOGS G3 */}
      <GroupBlogs
        title="Blogcards · G3"
        group="G3"
        lang={lang}
        items={blogs.G3}
        onAdd={() => openCreateBlog("G3")}
        onEdit={(it) => openEditBlog("G3", it)}
        onDelete={(id) => deleteBlog("G3", id)}
      />

      {/* SECTION 03 */}
      <SectionBlock code="03" lang={lang} data={s03} setData={setS03} onSave={() => saveSection("03")} saving={savingS.s03} />

      {/* BLOGS G4 */}
      <GroupBlogs
        title="Blogcards · G4"
        group="G4"
        lang={lang}
        items={blogs.G4}
        onAdd={() => openCreateBlog("G4")}
        onEdit={(it) => openEditBlog("G4", it)}
        onDelete={(id) => deleteBlog("G4", id)}
      />

      {/* ===== Modals ===== */}
      <Modal
        open={editBlog.open}
        onClose={() => setEditBlog((m) => ({ ...m, open: false }))}
        title={editBlog.id ? "Blogcard — düzəliş" : "Blogcard — əlavə et"}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button onClick={() => setEditBlog((m) => ({ ...m, open: false }))} className="h-10 px-4 rounded-xl border border-[#C5DBFE] bg-white">Bağla</button>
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
            <button onClick={() => setEditDoc((m) => ({ ...m, open: false }))} className="h-10 px-4 rounded-xl border border-[#C5DBFE] bg-white">Bağla</button>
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

/* =================== Aux Blocks =================== */
function GroupBlogs({ title, group, lang, items, onAdd, onEdit, onDelete }) {
  return (
    <div className="mt-6">
      <div className="text-[#15407B] font-semibold mb-2">{title}</div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Add tile */}
        <button
          onClick={onAdd}
          className="rounded-xl border-2 border-dashed border-[#C5DBFE] bg-white min-h-[140px] grid place-items-center hover:bg-[#F5F7FF]"
        >
          <div className="text-[#15407B]/70 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Blogcard əlavə et
          </div>
        </button>
        {items.map((it) => (
          <BlogCard key={it.id} item={it} lang={lang} onEdit={() => onEdit(it)} onDelete={() => onDelete(it.id)} />
        ))}
      </div>
    </div>
  );
}

function SectionBlock({ code, lang, data, setData, onSave, saving }) {
  return (
    <div className="mt-6 rounded-xl p-4 border"
      style={{
        background:
          "linear-gradient(293.63deg, rgba(255, 255, 255, 0.6) 29.14%, rgba(197, 219, 254, 0.6) 177.99%)",
        borderColor: "#C5DBFE",
      }}
    >
      <div className="flex items-center justify-between">
        <div className="text-[#15407B] font-semibold">0{code} · Bölmə</div>
        <SaveBtn onClick={onSave} loading={saving} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-3 mt-3">
        <Input label="Heading" value={data.heading[lang]} onChange={(v) => setData((p) => ({ ...p, heading: { ...p.heading, [lang]: v } }))} />
        <Input label="Subheading" value={data.subheading[lang]} onChange={(v) => setData((p) => ({ ...p, subheading: { ...p.subheading, [lang]: v } }))} />
        <Textarea className="lg:col-span-2" label="Text" value={data.text[lang]} onChange={(v) => setData((p) => ({ ...p, text: { ...p.text, [lang]: v } }))} />
      </div>
    </div>
  );
}

function DocsBlock({ title, group, lang, items, onAdd, onEdit, onDelete }) {
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between mb-2">
        <div className="text-[#15407B] font-semibold">{title}</div>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-[#F5C400] text-[#15407B] hover:opacity-90"
        >
          Əlavə et <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="space-y-3">
        {items.map((it) => (
          <DocRow key={it.id} item={it} lang={lang} onEdit={() => onEdit(it)} onDelete={() => onDelete(it.id)} />
        ))}
      </div>
    </div>
  );
}
