// src/pages/AdminTeachEnglish.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Plus, Trash2, Save, Globe2, User, Loader2, Image as ImageIcon
} from "lucide-react";

/* ================= API BASE ================= */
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
const BASE = normalizeBase(import.meta.env.VITE_API_BASE || import.meta.env.VITE_API);

/* ================= Consts ================= */
const BLUE = "#025191";
const TITLE_BG = "#EBF1FC";
const GLASS =
  "linear-gradient(293.63deg, rgba(255,255,255,0.6) 29.14%, rgba(197,219,254,0.6) 177.99%)";
const CARD_BORDER = "#C5DBFE";

/* ================= Utils ================= */
async function jfetch(url, { method = "GET", body, headers } = {}) {
  const res = await fetch(url, {
    method,
    headers: headers ?? (body && !(body instanceof FormData) ? { "Content-Type": "application/json" } : undefined),
    body: body
      ? (body instanceof FormData ? body : JSON.stringify(body))
      : undefined,
  });
  const raw = await res.text();
  if (!res.ok) throw new Error(`${method} ${url} → ${res.status} ${raw}`);
  try { return raw ? JSON.parse(raw) : null; } catch { return raw; }
}
function ensureLang(arr, lang, factory) {
  if (!Array.isArray(arr)) arr = [];
  let x = arr.find(a => a.lang === lang);
  if (!x) { x = { lang, ...factory() }; arr.push(x); }
  return x;
}
function extractId(result) {
  if (result == null) return null;
  if (typeof result === "number") return result;
  if (typeof result === "string") {
    const n = Number(result);
    return Number.isFinite(n) ? n : null;
  }
  if (typeof result === "object" && "id" in result) {
    const n = Number(result.id);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/* ================= API (Teach English) ================= */
const Api = {
  // Public VM
  getPage: () => jfetch(`${BASE}/api/teach/english`),

  // Intro & Section01
  putIntro: (dto) => jfetch(`${BASE}/api/admin/teach-english/intro`, { method: "PUT", body: dto }),
  putSection01: (dto) => jfetch(`${BASE}/api/admin/teach-english/section01`, { method: "PUT", body: dto }),

  // Image Blogcards
  upsertImageCard: (dto) =>
    jfetch(`${BASE}/api/admin/teach-english/image-blog-cards${dto.id ? `/${dto.id}` : ""}`, {
      method: dto.id ? "PUT" : "POST", body: dto,
    }),
  deleteImageCard: (id) =>
    jfetch(`${BASE}/api/admin/teach-english/image-blog-cards/${id}`, { method: "DELETE" }),

  // Upload (returns relative url string, e.g. "/English/eng_....jpg")
  uploadImage: (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return jfetch(`${BASE}/api/admin/teach-english/image-blog-cards/upload`, {
      method: "POST",
      body: fd,         // FormData => no JSON header
    });
  },
};

/* ================= Inputs ================= */
function EditField({ value, onChange, placeholder, className = "" }) {
  return (
    <input
      value={value || ""}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className={[
        "w-full h-[38px] rounded-[8px] border px-3 text-[13px] outline-none focus:ring-1 bg-white/60",
        className,
      ].join(" ")}
      style={{ borderColor: CARD_BORDER }}
    />
  );
}
function EditArea({ value, onChange, placeholder, rows = 5, className = "" }) {
  return (
    <textarea
      value={value || ""}
      onChange={e => onChange(e.target.value)}
      rows={rows}
      placeholder={placeholder}
      className={`w-full rounded-[8px] border p-3 text-[13px] outline-none focus:ring-1 bg-white/60 ${className}`}
      style={{ borderColor: CARD_BORDER }}
    />
  );
}
function NumberBadge({ value = "01" }) {
  return (
    <span className="inline-flex items-center justify-center select-none"
      style={{ width: 37, height: 37, borderRadius: 8, background: "#FFFFFF", boxShadow: "1px 1px 2px 0px #26429930" }}>
      <span
        style={{
          fontFamily: '"MadaniArabic-SemiBold", system-ui',
          fontWeight: 400, fontSize: 16.2, lineHeight: "120%", letterSpacing: "0.05em",
          color: "#FFFFFF", WebkitTextStroke: "0.85px #264299",
          textShadow: "-0.5px 0 #264299, 0.5px 0 #264299, 0 -0.5px #264299, 0 0.5px #264299",
        }}>
        {value}
      </span>
    </span>
  );
}

/* ---- Image BlogCard item ---- */
function EngImageCard({ idx, item, lang, onChange, onSave, onDelete, onUpload }) {
  const langObj = ensureLang(item.langs, lang, () => ({ heading: "", subheading: "" }));

  return (
    <div className="w-[1053px] rounded-[8px] border p-4 bg-white" style={{ borderColor: CARD_BORDER }}>
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <div className="text-xs text-[#264299]/70 font-semibold mb-2">{String(idx + 1).padStart(2, "0")}</div>

          <div className="rounded-[4px] mb-[10px] w-full h-[36px] px-[13px] py-[6px]" style={{ background: TITLE_BG }}>
            <input
              value={langObj.heading || ""}
              onChange={(e) => { langObj.heading = e.target.value; onChange({ ...item }); }}
              placeholder="Heading"
              className="w-full h-full bg-transparent outline-none text-[13px]"
              style={{ color: BLUE }}
            />
          </div>

          <div className="rounded-[4px] mb-[10px] w-full h-[36px] px-[13px] py-[6px]" style={{ background: TITLE_BG }}>
            <input
              value={langObj.subheading || ""}
              onChange={(e) => { langObj.subheading = e.target.value; onChange({ ...item }); }}
              placeholder="Subheading"
              className="w-full h-full bg-transparent outline-none text-[13px]"
              style={{ color: BLUE }}
            />
          </div>

          <div className="flex items-center gap-2">
            <button onClick={onSave} className="px-3 h-8 rounded bg-[#FDC800] hover:brightness-95 inline-flex items-center gap-2">
              <Save size={16} /> Yadda saxla
            </button>
            {item.id ? (
              <button onClick={onDelete} className="px-3 h-8 rounded bg-white border hover:bg-black/5 inline-flex items-center gap-2"
                      style={{ borderColor: CARD_BORDER }}>
                <Trash2 size={16} /> Sil
              </button>
            ) : null}
          </div>
        </div>

        {/* Image side */}
        <div className="w-[260px]">
          <div className="w-[260px] h-[160px] border rounded-md overflow-hidden grid place-items-center bg-[#f5f8ff]"
               style={{ borderColor: CARD_BORDER }}>
            {item.imageUrl
              ? <img src={`${BASE}${item.imageUrl}`} alt="image" className="w-full h-full object-cover" />
              : <div className="text-[#264299]/60 text-sm flex items-center gap-2"><ImageIcon size={16}/> Şəkil yoxdur</div>}
          </div>
          <label className="mt-2 inline-flex items-center justify-center w-full h-9 rounded-md bg-white border cursor-pointer text-sm hover:bg-black/5"
                 style={{ borderColor: CARD_BORDER }}>
            Şəkil seç
            <input type="file" className="hidden" accept="image/*"
                   onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); }} />
          </label>
        </div>
      </div>
    </div>
  );
}

/* ================= Page ================= */
export default function AdminTeachEnglish() {
  const [vm, setVm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState("az");
  const [langOpen, setLangOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const data = await Api.getPage();
    data.intro ||= { langs: [] };
    data.section01 ||= { langs: [] };
    data.imageBlogCards ||= [];
    setVm(data);
  }

  useEffect(() => { (async () => { try { await refresh(); } finally { setLoading(false); } })(); }, []);

  const introLang = useMemo(
    () => vm && ensureLang(vm.intro.langs, lang, () => ({ heading: "", subheading: "", text: "" })), [vm, lang]
  );
  const s1Lang = useMemo(
    () => vm && ensureLang(vm.section01.langs, lang, () => ({ heading: "", subheading: "", text: "" })), [vm, lang]
  );

  if (loading) {
    return <div className="p-8 flex items-center gap-2 text-slate-600"><Loader2 className="animate-spin" /> Yüklənir…</div>;
  }
  if (!vm) return <div className="p-8">Məlumat yoxdur.</div>;

  async function saveIntro()     { setSaving(true); try { await Api.putIntro({ langs: vm.intro.langs }); }     finally { setSaving(false); } }
  async function saveSection01() { setSaving(true); try { await Api.putSection01({ langs: vm.section01.langs }); } finally { setSaving(false); } }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-[18px] font-semibold" style={{ color: BLUE }}>
          Tədris <span className="opacity-60"> &gt; </span> İngilis dili
        </div>
        <div className="flex items-center gap-3 relative">
          <button type="button" onClick={() => setLangOpen(v => !v)}
                  className="w-9 h-9 grid place-items-center rounded-full bg-white shadow border"
                  style={{ borderColor: CARD_BORDER }} title="Dil">
            <Globe2 size={18} />
          </button>
          {langOpen && (
            <div className="absolute right-12 top-0 bg-white border rounded shadow p-1 z-10"
                 style={{ borderColor: CARD_BORDER }}>
              {["az","en","ru","tr"].map(l => (
                <button key={l}
                        className={`px-3 py-1 rounded text-sm w-full text-left hover:bg-black/5 ${l===lang ? "font-semibold" : ""}`}
                        onClick={() => { setLang(l); setLangOpen(false); }}
                        style={{ color: BLUE }}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          )}
          <div className="w-9 h-9 grid place-items-center rounded-full bg-white shadow border" style={{ borderColor: CARD_BORDER }}>
            <User size={18} />
          </div>
        </div>
      </div>

      {/* Intro */}
      <div className="w-[1065px] rounded-[8px] p-4 border" style={{ background: GLASS, borderColor: CARD_BORDER }}>
        <div className="space-y-2">
          <div className="text-sm font-medium" style={{ color: BLUE }}>Heading</div>
          <EditField value={introLang.heading} onChange={(v)=>{ introLang.heading=v; setVm({ ...vm }); }} placeholder="Başlıq" />
        </div>
        <div className="space-y-2 mt-3">
          <div className="text-sm font-medium" style={{ color: BLUE }}>Subheading</div>
          <EditField value={introLang.subheading} onChange={(v)=>{ introLang.subheading=v; setVm({ ...vm }); }} placeholder="Alt başlıq" />
        </div>
        <div className="space-y-2 mt-3">
          <div className="text-sm font-medium" style={{ color: BLUE }}>Text</div>
          <EditArea value={introLang.text} onChange={(v)=>{ introLang.text=v; setVm({ ...vm }); }} placeholder="Mətn" rows={6} />
        </div>
        <div className="flex justify-end mt-4">
          <button onClick={saveIntro} className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95" disabled={saving}>
            {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Yadda saxla
          </button>
        </div>
      </div>

      {/* 01 section */}
      <div className="relative w-[1070px] rounded-[8px] p-4 border" style={{ background: GLASS, borderColor: CARD_BORDER }}>
        <div className="absolute -top-0 left-0"><NumberBadge value="01" /></div>
        <div className="grid grid-cols-[365px_1fr] gap-6 items-start mt-5">
          <div>
            <div className="text-sm font-semibold mb-2" style={{ color: '#025191BF' }}>Heading</div>
            <div className="mb-4">
              <EditField value={s1Lang.heading} onChange={(v)=>{ s1Lang.heading=v; setVm({ ...vm }); }} placeholder="Heading" />
            </div>
            <div className="text-sm font-semibold mb-2" style={{ color: '#025191BF' }}>Subheading</div>
            <div className="mb-4">
              <EditField value={s1Lang.subheading} onChange={(v)=>{ s1Lang.subheading=v; setVm({ ...vm }); }} placeholder="Subheading" />
            </div>
            <div className="text-sm font-semibold mb-2" style={{ color: '#025191BF' }}>Text</div>
            <EditArea value={s1Lang.text} onChange={(v)=>{ s1Lang.text=v; setVm({ ...vm }); }} placeholder="Mətn" rows={6} />
          </div>
          <div className="self-end flex justify-end">
            <button onClick={saveSection01} className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Yadda saxla
            </button>
          </div>
        </div>
      </div>

      {/* Image BlogCards */}
      <div className="w-[1070px] flex justify-end">
        <button
          className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95 mr-10"
          onClick={() => {
            const nextSort = (vm.imageBlogCards?.length || 0) + 1;
            const created = { id: null, sort: nextSort, imageUrl: "", langs: [{ lang, heading: "", subheading: "" }] };
            setVm({ ...vm, imageBlogCards: [ ...(vm.imageBlogCards || []), created ] });
          }}>
          Əlavə et <Plus size={16} />
        </button>
      </div>

      <div className="space-y-3">
        {vm.imageBlogCards.map((it, i) => (
          <EngImageCard
            key={it.id ?? `img-${i}`}
            idx={i}
            item={it}
            lang={lang}
            onChange={(updated) => {
              const list = vm.imageBlogCards.slice();
              list[i] = updated;
              setVm({ ...vm, imageBlogCards: list });
            }}
            onUpload={async (file) => {
              try {
                const url = await Api.uploadImage(file);   // returns "/English/....jpg"
                const list = vm.imageBlogCards.slice();
                list[i] = { ...it, imageUrl: typeof url === "string" ? url : String(url) };
                setVm({ ...vm, imageBlogCards: list });
              } catch (e) {
                alert("Şəkil yüklənmədi.");
              }
            }}
            onSave={async () => {
              const res = await Api.upsertImageCard(it);
              const id = extractId(res) ?? it.id;
              const list = vm.imageBlogCards.slice();
              list[i] = { ...it, id };
              setVm({ ...vm, imageBlogCards: list });
              await refresh();
            }}
            onDelete={async () => {
              if (it.id) await Api.deleteImageCard(it.id);
              setVm({ ...vm, imageBlogCards: vm.imageBlogCards.filter((_, idx) => idx !== i) });
            }}
          />
        ))}
      </div>
    </div>
  );
}
