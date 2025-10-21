// src/pages/AdminStudyGeorgia.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Plus, Trash2, Save, Globe2, User, ChevronDown, ChevronUp,
  Loader2, ChevronLeft, ChevronRight, Image as ImageIcon
} from "lucide-react";
import GeorgiaFlag from "../assets/Gurc.png";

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
const GLASS = "linear-gradient(293.63deg, rgba(255,255,255,0.6) 29.14%, rgba(197,219,254,0.6) 177.99%)";
const CARD_BORDER = "#C5DBFE";

/* ================= Utils ================= */
async function jfetch(url, { method = "GET", body, headers } = {}) {
  const isForm = body instanceof FormData;

  const res = await fetch(url, {
    method,
    headers: headers ?? (body && !isForm ? { "Content-Type": "application/json" } : undefined),
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  if (!res.ok) throw new Error(`${method} ${url} → ${res.status}`);

  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) return await res.json();
  return await res.text(); // upload üçün qaytarılan yol ("/Geo/...") burada gəlir
}

function ensureLang(arr, lang, factory) {
  let x = arr.find(a => a.lang === lang);
  if (!x) { x = { lang, ...factory() }; arr.push(x); }
  return x;
}
function clampTxt(txt, n = 180) { return !txt ? "" : (txt.length > n ? txt.slice(0, n) + "…" : txt); }
function CollapsibleText({ text, limit = 180 }) {
  const [open, setOpen] = useState(false);
  const show = (text?.length || 0) > limit;
  return (
    <div className="space-y-1">
      <p className="text-[12.5px] leading-5" style={{ color: BLUE }}>
        {open ? text : clampTxt(text, limit)}
      </p>
      {show && (
        <button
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

/* ================= API (GEORGIA) ================= */
const Api = {
  getPage:      () => jfetch(`${BASE}/api/study/georgia`),

  putIntro:     (dto) => jfetch(`${BASE}/api/admin/study-georgia/intro`,     { method: "PUT",  body: dto }),
  putSec01:     (dto) => jfetch(`${BASE}/api/admin/study-georgia/section01`,  { method: "PUT",  body: dto }),
  // Section02 yalnız text daşıyır
  putSec02:     (dto) => jfetch(`${BASE}/api/admin/study-georgia/section02`,  { method: "PUT",  body: dto }),

  // şəkilsiz blogcardlar (vitrin)
  upsertBlogCard: (dto) =>
    jfetch(`${BASE}/api/admin/study-georgia/blog-cards${dto.id ? `/${dto.id}` : ""}`, {
      method: dto.id ? "PUT" : "POST", body: dto,
    }),
  deleteBlogCard: (id) => jfetch(`${BASE}/api/admin/study-georgia/blog-cards/${id}`, { method: "DELETE" }),

  // şəkilli son blogcardlar
  upsertImageCard: (dto) =>
    jfetch(`${BASE}/api/admin/study-georgia/image-blog-cards${dto.id ? `/${dto.id}` : ""}`, {
      method: dto.id ? "PUT" : "POST", body: dto,
    }),
  deleteImageCard: (id) =>
    jfetch(`${BASE}/api/admin/study-georgia/image-blog-cards/${id}`, { method: "DELETE" }),
  uploadImage: (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return jfetch(`${BASE}/api/admin/study-georgia/image-blog-cards/upload`, {
      method: "POST",
      body: fd,
      headers: undefined, // FormData üçün header vermirik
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

/* ---- 01/02 badge ---- */
function NumberBadge({ value = "01" }) {
  return (
    <span className="inline-flex items-center justify-center select-none"
      style={{ width: 37, height: 37, borderRadius: 8, background: "#FFFFFF", boxShadow: "1px 1px 2px 0px #26429930" }}>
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

/* ================= Page ================= */
export default function AdminStudyGeorgia() {
  const [vm, setVm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState("az");
  const [langOpen, setLangOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // vitrinlər üçün offset-lər
  const [cardOffset, setCardOffset] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const data = await Api.getPage();
        data.intro ||= { langs: [] };
        data.section01 ||= { langs: [] };
        // section02 yalnız text saxlayır
        data.section02 ||= { langs: [] };
        data.blogCards ||= [];
        data.imageBlogCards ||= []; // son şəkilli blogcardlar
        setVm(data);
      } finally { setLoading(false); }
    })();
  }, []);

  // vitrin offset-lərini həddlə
  useEffect(() => {
    setCardOffset(o => Math.min(o, Math.max(0, (vm?.blogCards?.length || 0) - 2)));
  }, [vm?.blogCards?.length]);

  const introLang = useMemo(
    () => vm && ensureLang(vm.intro.langs, lang, () => ({ heading: "", subheading: "", text: "" })), [vm, lang]
  );
  const sec1Lang = useMemo(
    () => vm && ensureLang(vm.section01.langs, lang, () => ({ heading: "", subheading: "" })), [vm, lang]
  );
  const sec2Lang = useMemo(
    () => vm && ensureLang(vm.section02.langs, lang, () => ({ text: "" })), [vm, lang]
  );

  if (loading) {
    return <div className="p-8 flex items-center gap-2 text-slate-600"><Loader2 className="animate-spin" /> Yüklənir…</div>;
  }
  if (!vm) return <div className="p-8">Məlumat yoxdur.</div>;

  async function saveIntro() { setSaving(true); try { await Api.putIntro({ langs: vm.intro.langs }); } finally { setSaving(false); } }
  async function saveSec01() { setSaving(true); try { await Api.putSec01({ langs: vm.section01.langs }); } finally { setSaving(false); } }
  async function saveSec02() { setSaving(true); try { await Api.putSec02({ langs: vm.section02.langs }); } finally { setSaving(false); } }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-[18px] font-semibold" style={{ color: BLUE }}>
          Xaricdə təhsil <span className="opacity-60"> &gt; </span> Gürcüstanda təhsil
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

      {/* Intro + Flag */}
      <div className="grid w-[1055px] h-[368px] grid-cols-[638px_399px] gap-[18px] items-start">
        <div className="h-[368px] rounded-[8px] p-4 border flex flex-col gap-3"
             style={{ background: GLASS, borderColor: CARD_BORDER }}>
          <div className="space-y-2">
            <div className="text-sm font-medium" style={{ color: BLUE }}>Heading</div>
            <EditField value={introLang.heading} onChange={(v)=>{ introLang.heading=v; setVm({ ...vm }); }} placeholder="Başlıq" />
          </div>
          <div className="space-y-2">
            <div className="text-sm font-medium" style={{ color: BLUE }}>Subheading</div>
            <EditField value={introLang.subheading} onChange={(v)=>{ introLang.subheading=v; setVm({ ...vm }); }} placeholder="Alt başlıq" />
          </div>
          <div className="space-y-2 flex-1">
            <div className="text-sm font-medium" style={{ color: BLUE }}>Text</div>
            <EditArea value={introLang.text} onChange={(v)=>{ introLang.text=v; setVm({ ...vm }); }} placeholder="Mətn" rows={6} />
          </div>
          <div>
            <button onClick={saveIntro} className="inline-flex items-center mt-8 gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95">
              <Save size={16}/> Yadda saxla
            </button>
          </div>
        </div>
        <div className="w-[399px] h-[232px] rounded-[8px] border overflow-hidden"
             style={{ background: GLASS, borderColor: CARD_BORDER }}>
          <img src={GeorgiaFlag} alt="flag" className="w-full h-full object-contain" />
        </div>
      </div>

      {/* separator */}
      <div className="w-[1055px] h-0 border-t mt-20 mb-12" style={{ borderColor: '#26429959' }} />

      {/* 01 section – Heading + Subheading */}
      <div className="relative w-[1070px] rounded-[8px] p-4 border"
           style={{ background: GLASS, borderColor: CARD_BORDER }}>
        <div className="absolute -top-0 left-0"><NumberBadge value="01" /></div>
        <div className="grid grid-cols-[365px_1fr] gap-6 items-start mt-5">
          <div>
            <div className="text-sm font-semibold mb-2" style={{ color: '#025191BF' }}>Heading</div>
            <div className="mb-4">
              <EditField value={sec1Lang.heading} onChange={(v)=>{ sec1Lang.heading=v; setVm({ ...vm }); }} placeholder="Heading" />
            </div>
            <div className="text-sm font-semibold mb-2" style={{ color: '#025191BF' }}>Subheading</div>
            <EditField value={sec1Lang.subheading} onChange={(v)=>{ sec1Lang.subheading=v; setVm({ ...vm }); }} placeholder="Subheading" />
          </div>
          <div className="self-end flex justify-end">
            <button onClick={saveSec01} className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Yadda saxla
            </button>
          </div>
        </div>
      </div>

      {/* BlogCards – 2 kart görünür, oxlarla naviqasiya */}
      <div className="relative mt-2 w-[1053px] h-[290px]">
        <button
          type="button" onClick={() => setCardOffset(o => Math.max(0, o - 1))}
          disabled={cardOffset === 0}
          className="absolute left-[-36px] top-1/2 -translate-y-1/2 w-8 h-8 grid place-items-center rounded-full bg-white border disabled:opacity-40"
          style={{ borderColor: CARD_BORDER }} title="Geri">
          <ChevronLeft size={18} />
        </button>

        <div className="grid grid-cols-[344px_344px_344px] gap-[10px] w-[1053px] h-[290px]">
          {/* Əlavə et kafelisi */}
          <button
            type="button"
            onClick={() => {
              const nextSort = (vm.blogCards?.length || 0) + 1;
              const created = { id: null, sort: nextSort, langs: [{ lang, title: "", text: "" }] };
              setVm({ ...vm, blogCards: [created, ...(vm.blogCards || [])] });
              setCardOffset(0);
            }}
            className="w-[344px] h-[290px] rounded-[8px] grid place-items-center text-sm border border-dashed"
            style={{ paddingTop: 102, paddingRight: 30, paddingBottom: 102, paddingLeft: 30, borderColor: CARD_BORDER, color: BLUE }}
            title="Blogcard əlavə et"
          >
            Blogcard əlavə et <Plus className="mt-2" />
          </button>

          {vm.blogCards.slice(cardOffset, cardOffset + 2).map((c, idx) => {
            const globalIdx = cardOffset + idx;
            const langObj = ensureLang(c.langs, lang, () => ({ title: "", text: "" }));
            return (
              <div key={c.id ?? `new-${globalIdx}`} className="w-[344px] h-[290px]">
                <div className="h-full rounded-[8px] p-3 border flex flex-col gap-2"
                     style={{ borderColor: CARD_BORDER, background: "white" }}>
                  <div className="flex items-center justify-between">
                    <div className="text-[12px] font-semibold" style={{ color: BLUE }}>
                      {`Blogcard #${c.sort ?? "-"}`}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={async () => {
                          const id = await Api.upsertBlogCard(c);
                          const list = vm.blogCards.slice();
                          list[globalIdx] = { ...c, id };
                          setVm({ ...vm, blogCards: list });
                        }}
                        className="p-1 rounded hover:bg-black/5" title="Yadda saxla">
                        <Save size={18} />
                      </button>
                      {c.id ? (
                        <button
                          onClick={async () => {
                            await Api.deleteBlogCard(c.id);
                            setVm({ ...vm, blogCards: vm.blogCards.filter((_, i) => i !== globalIdx) });
                          }}
                          className="p-1 rounded hover:bg-black/5" title="Sil">
                          <Trash2 size={18} />
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <div className="rounded-[4px] mb-[12px] w-[318px] h-[36px] px-[13px] py-[6px]" style={{ background: TITLE_BG }}>
                    <input
                      value={langObj.title || ""}
                      onChange={(e) => { langObj.title = e.target.value; setVm({ ...vm }); }}
                      placeholder="Sual (Başlıq)" className="w-full h-full bg-transparent outline-none text-[13px]"
                      style={{ color: BLUE }}
                    />
                  </div>

                  <div className="rounded-[4px] w-[318px] h-[181px] px-[13px] py-[6px]" style={{ background: TITLE_BG }}>
                    <textarea
                      value={langObj.text || ""}
                      onChange={(e) => { langObj.text = e.target.value; setVm({ ...vm }); }}
                      placeholder="Cavab mətni" className="w-full h-full bg-transparent outline-none text-[13px] resize-none"
                      style={{ color: BLUE }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setCardOffset(o => Math.min(Math.max(0, (vm.blogCards?.length || 0) - 2), o + 1))}
          disabled={cardOffset + 2 >= (vm.blogCards?.length || 0)}
          className="absolute right-[-36px] top-1/2 -translate-y-1/2 w-8 h-8 grid place-items-center rounded-full bg-white border disabled:opacity-40"
          style={{ borderColor: CARD_BORDER }} title="İrəli">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* separator */}
      <div className="w-[1055px] h-0 border-t mt-12 mb-12" style={{ borderColor: '#26429959' }} />

      {/* 02 bölməsi – yalnız Text */}
      <div className="w-[1061px] rounded-[8px] p-4 border"
           style={{ background: GLASS, borderColor: CARD_BORDER }}>
        <div className="flex items-center gap-2 mb-2">
          <NumberBadge value="02" />
          <div className="text-sm font-semibold" style={{ color: BLUE }}>Text</div>
        </div>
        <EditArea
          value={sec2Lang.text}
          onChange={(v)=>{sec2Lang.text=v; setVm({...vm});}}
          placeholder="Mətn"
          rows={6}
          className="bg-white/60"
        />
        <div className="flex justify-end mt-3">
          <button onClick={saveSec02} className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95" disabled={saving}>
            {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Yadda saxla
          </button>
        </div>
      </div>

      {/* Şəkilli Blogcard-lar (əlavə et + siyahı) */}
      <div className="w-[1061px] mt-4">
        <div className="w-full flex justify-end mb-3">
          <button
            className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95 mr-10"
            onClick={() => {
              const sort = (vm.imageBlogCards?.length || 0) + 1;
              const created = { id: null, sort, imageUrl: "", langs: [{ lang, heading: "", subheading: "" }] };
              setVm({ ...vm, imageBlogCards: [created, ...(vm.imageBlogCards || [])] });
            }}
          >
            Əlavə et <Plus size={16} />
          </button>
        </div>

        {vm.imageBlogCards.map((c, idx) => {
          const langObj = ensureLang(c.langs, lang, () => ({ heading: "", subheading: "" }));
          const onSave = async () => {
            const id = await Api.upsertImageCard(c);
            const list = vm.imageBlogCards.slice();
            list[idx] = { ...c, id };
            setVm({ ...vm, imageBlogCards: list });
          };
          const onDelete = async () => {
            if (c.id) await Api.deleteImageCard(c.id);
            setVm({ ...vm, imageBlogCards: vm.imageBlogCards.filter((_, i) => i !== idx) });
          };
          return (
            <div key={c.id ?? `img-${idx}`}
                 className="rounded-[8px] border p-3 mb-4"
                 style={{ borderColor: CARD_BORDER, background: GLASS }}>
              <div className="flex items-center justify-between mb-2">
                <div className="text-[12px] font-semibold" style={{ color: BLUE }}>
                  {`Blogcard #${c.sort ?? "-"}`}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={onSave} className="px-2 py-1 rounded bg-white hover:bg-black/5 border" style={{ borderColor: CARD_BORDER }}>
                    <Save size={16} />
                  </button>
                  {c.id ? (
                    <button onClick={onDelete} className="px-2 py-1 rounded bg-white hover:bg-black/5 border" style={{ borderColor: CARD_BORDER }}>
                      <Trash2 size={16} />
                    </button>
                  ) : null}
                </div>
              </div>

              {/* içerik: solda mətinlər, sağda şəkil yükləmə/önbaxış */}
              <div className="grid grid-cols-[1fr_260px] gap-4">
                <div>
                  <div className="rounded-[6px] px-2 py-2 mb-3" style={{ background: TITLE_BG, color: BLUE }}>
                    <EditField value={langObj.heading} onChange={(v)=>{ langObj.heading=v; setVm({ ...vm }); }} placeholder="Heading" />
                  </div>
                  <EditArea value={langObj.subheading} onChange={(v)=>{ langObj.subheading=v; setVm({ ...vm }); }} placeholder="Subheading" rows={5} />
                </div>

                <div>
                  <div className="text-right text-[11px] mb-1" style={{ color: BLUE }}>aaa × bbb px</div>
                  <label className="block rounded-[8px] border border-dashed h-[160px] w-full cursor-pointer overflow-hidden"
                         style={{ borderColor: CARD_BORDER }}>
                    <input
                      type="file" accept="image/*" className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await Api.uploadImage(file); // backend url qaytarır
                        c.imageUrl = url;
                        setVm({ ...vm });
                      }}
                    />
                    {c.imageUrl ? (
                      <img src={BASE + c.imageUrl} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="h-full w-full grid place-items-center text-sm" style={{ color: BLUE }}>
                        <div className="flex flex-col items-center gap-2">
                          <ImageIcon size={22} />
                          <span>Click to upload<br/><small>və ya sürüşdürüb burax</small></span>
                        </div>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
