// src/pages/AdminTeachTurkish.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Plus, Trash2, Save, Globe2, User, ChevronLeft, ChevronRight, Loader2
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

// Carousel ölçüləri
const CARD_W = 344;
const GAP = 10;
const VISIBLE = 3;

/* ================= Utils ================= */
async function jfetch(url, { method = "GET", body, headers } = {}) {
  const res = await fetch(url, {
    method,
    headers: headers ?? (body ? { "Content-Type": "application/json" } : undefined),
    body: body ? JSON.stringify(body) : undefined,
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

/* ================= API (Teach Turkish) ================= */
const Api = {
  getPage: () => jfetch(`${BASE}/api/teach/turkish`),
  putIntro:     (dto) => jfetch(`${BASE}/api/admin/teach-turkish/intro`,    { method: "PUT", body: dto }),
  putSection01: (dto) => jfetch(`${BASE}/api/admin/teach-turkish/section01`, { method: "PUT", body: dto }),
  upsertBlogCard: (dto) =>
    jfetch(`${BASE}/api/admin/teach-turkish/blog-cards${dto.id ? `/${dto.id}` : ""}`, {
      method: dto.id ? "PUT" : "POST", body: dto,
    }),
  deleteBlogCard: (id)  => jfetch(`${BASE}/api/admin/teach-turkish/blog-cards/${id}`, { method: "DELETE" }),
  upsertLevel: (dto) =>
    jfetch(`${BASE}/api/admin/teach-turkish/levels${dto.id ? `/${dto.id}` : ""}`, {
      method: dto.id ? "PUT" : "POST", body: dto,
    }),
  deleteLevel: (id) => jfetch(`${BASE}/api/admin/teach-turkish/levels/${id}`, { method: "DELETE" }),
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

/* ---- Number badge ---- */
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
        }}>
        {value}
      </span>
    </span>
  );
}

/* ---- Level item ---- */
function LevelItem({ index, item, lang, onChange, onSave, onDelete }) {
  const langObj = ensureLang(item.langs, lang, () => ({ title: "", text: "" }));
  return (
    <div className="w-[1073px]">
      <div className="flex items-center">
        <NumberBadge value={index} />
        <div
          className="ml-3 h-[38px] w-[300px] rounded-tr-[8px] rounded-br-[8px] px-[11px] py-[2px] flex items-center overflow-hidden"
          style={{ background: "linear-gradient(90deg, #C5DBFE 0%, #F1F3F7 100%)" }}>
          <input
            value={langObj.title || ""}
            onChange={(e) => { langObj.title = e.target.value; onChange({ ...item }); }}
            placeholder="Level başlığı (məs: A1 – Uğursuz)"
            className="w-full h-[34px] bg-transparent border-none outline-none rounded-none px-0 text-[14px]"
            style={{ color: BLUE }}
          />
        </div>
        <div className="ml-auto flex items-center gap-2 pr-2">
          <button onClick={onSave} className="px-2 py-1 rounded bg-white hover:bg-black/5 border"
                  style={{ borderColor: CARD_BORDER }} title="Yadda saxla">
            <Save size={16} />
          </button>
          {item.id ? (
            <button onClick={onDelete} className="px-2 py-1 rounded bg-white hover:bg-black/5 border"
                    style={{ borderColor: CARD_BORDER }} title="Sil">
              <Trash2 size={16} />
            </button>
          ) : null}
        </div>
      </div>
      <div className="mt-2 h-[59px] w-[1073px] rounded-[8px] border px-3 py-2"
           style={{ borderColor: CARD_BORDER, background: GLASS, color: BLUE }}>
        <EditField
          value={langObj.text}
          onChange={(v) => { langObj.text = v; onChange({ ...item }); }}
          placeholder="Level açıqlaması"
          className="border-0 bg-transparent h-[34px] px-0"
        />
      </div>
    </div>
  );
}

/* ================= Page ================= */
export default function AdminTeachTurkish() {
  const [vm, setVm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState("az");
  const [langOpen, setLangOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // blog vitrin naviqasiyası
  const [cardOffset, setCardOffset] = useState(0);

  async function refresh() {
    const data = await Api.getPage();
    data.intro ||= { langs: [] };
    data.section01 ||= { langs: [] };
    data.blogCards ||= [];
    data.levels ||= [];
    setVm(data);
    setCardOffset(o => Math.min(o, Math.max(0, (data.blogCards.length + 1) - VISIBLE)));
  }

  useEffect(() => {
    (async () => { try { await refresh(); } finally { setLoading(false); } })();
  }, []);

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

  const maxOffset = Math.max(0, (vm.blogCards.length + 1) - VISIBLE);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-[18px] font-semibold" style={{ color: BLUE }}>
          Tədris <span className="opacity-60"> &gt; </span> Türk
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
      <div className="w-[1065px] rounded-[8px] p-4 border"
           style={{ background: GLASS, borderColor: CARD_BORDER }}>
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
      <div className="relative w-[1070px] rounded-[8px] p-4 border"
           style={{ background: GLASS, borderColor: CARD_BORDER }}>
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

      {/* BlogCards – oxlar indi görünür (viewport ayrıca div-də overflow-hidden) */}
      <div className="relative mt-2 w-[1053px] h-[290px]">
        {/* sol ox */}
        <button
          type="button"
          onClick={() => setCardOffset(o => Math.max(0, o - 1))}
          disabled={cardOffset === 0}
          className="absolute left-[-36px] top-1/2 -translate-y-1/2 w-8 h-8 grid place-items-center rounded-full bg-white border disabled:opacity-40"
          style={{ borderColor: CARD_BORDER }} title="Geri">
          <ChevronLeft size={18} />
        </button>

        {/* viewport */}
        <div className="absolute inset-0 overflow-hidden">
          {/* track */}
          <div
            className="h-full flex"
            style={{
              gap: `${GAP}px`,
              transform: `translateX(-${cardOffset * (CARD_W + GAP)}px)`,
              transition: "transform 200ms ease",
              willChange: "transform",
            }}
          >
            {/* Əlavə et kartı */}
            <button
              type="button"
              onClick={() => {
                const nextSort = (vm.blogCards?.length || 0) + 1;
                const created = { id: null, sort: nextSort, langs: [{ lang, title: "", text: "" }] };
                setVm({ ...vm, blogCards: [created, ...(vm.blogCards || [])] });
                setCardOffset(0);
              }}
              className="shrink-0 rounded-[8px] grid place-items-center text-sm border border-dashed"
              style={{ width: CARD_W, height: 290, borderColor: CARD_BORDER, color: BLUE }}
              title="Blogcard əlavə et">
              Blogcard əlavə et <Plus className="mt-2" />
            </button>

            {/* kartlar */}
            {vm.blogCards.map((c, blogIdx) => {
              const langObj = ensureLang(c.langs, lang, () => ({ title: "", text: "" }));
              return (
                <div key={c.id ?? `new-${blogIdx}`} className="shrink-0" style={{ width: CARD_W, height: 290 }}>
                  <div className="h-full rounded-[8px] p-3 border flex flex-col gap-2"
                       style={{ borderColor: CARD_BORDER, background: "white" }}>
                    <div className="flex items-center justify-between">
                      <div className="text-[12px] font-semibold" style={{ color: BLUE }}>
                        {`Blogcard #${c.sort ?? "-"}`}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={async () => {
                            const res = await Api.upsertBlogCard(c);
                            const id = extractId(res) ?? c.id;
                            const list = vm.blogCards.slice();
                            list[blogIdx] = { ...c, id };
                            setVm({ ...vm, blogCards: list });
                          }}
                          className="p-1 rounded hover:bg-black/5" title="Yadda saxla">
                          <Save size={18} />
                        </button>
                        {c.id ? (
                          <button
                            onClick={async () => {
                              await Api.deleteBlogCard(c.id);
                              const list = vm.blogCards.filter((_, i) => i !== blogIdx);
                              setVm(v => ({ ...v, blogCards: list }));
                              const newMax = Math.max(0, (list.length + 1) - VISIBLE);
                              setCardOffset(o => Math.min(o, newMax));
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
                        placeholder="Başlıq" className="w-full h-full bg-transparent outline-none text-[13px]"
                        style={{ color: BLUE }}
                      />
                    </div>

                    <div className="rounded-[4px] w-[318px] h-[181px] px-[13px] py-[6px]" style={{ background: TITLE_BG }}>
                      <textarea
                        value={langObj.text || ""}
                        onChange={(e) => { langObj.text = e.target.value; setVm({ ...vm }); }}
                        placeholder="Mətn" className="w-full h-full bg-transparent outline-none text-[13px] resize-none"
                        style={{ color: BLUE }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* sağ ox */}
        <button
          type="button"
          onClick={() => setCardOffset(o => Math.min(maxOffset, o + 1))}
          disabled={cardOffset >= maxOffset}
          className="absolute right-[-36px] top-1/2 -translate-y-1/2 w-8 h-8 grid place-items-center rounded-full bg-white border disabled:opacity-40"
          style={{ borderColor: CARD_BORDER }} title="İrəli">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Levels */}
      <div className="w-[1073px] flex justify-end">
        <button
          className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95 mr-10"
          onClick={async () => {
            const nextSort = (vm.levels?.length || 0) + 1;
            const created = { id: null, sort: nextSort, langs: [{ lang, title: "", text: "" }] };
            setVm({ ...vm, levels: [ ...(vm.levels||[]), created ] });
            try {
              const res = await Api.upsertLevel(created);
              const id = extractId(res);
              if (id) {
                setVm(v => {
                  const list = v.levels.slice();
                  list[list.length - 1] = { ...created, id };
                  return { ...v, levels: list };
                });
              }
            } catch {}
          }}>
          Əlavə et <Plus size={16} />
        </button>
      </div>

      <div className="space-y-3">
        {vm.levels.map((it, i) => (
          <LevelItem
            key={it.id ?? `lvl-${i}`}
            index={String(i + 1).padStart(2, "0")}
            item={it}
            lang={lang}
            onChange={(updated) => {
              const list = vm.levels.slice();
              list[i] = updated;
              setVm({ ...vm, levels: list });
            }}
            onSave={async () => {
              const res = await Api.upsertLevel(it);
              const id = extractId(res) ?? it.id;
              const list = vm.levels.slice();
              list[i] = { ...it, id };
              setVm({ ...vm, levels: list });
              await refresh();
            }}
            onDelete={async () => {
              if (it.id) await Api.deleteLevel(it.id);
              setVm({ ...vm, levels: vm.levels.filter((_, idx) => idx !== i) });
              await refresh();
            }}
          />
        ))}
      </div>
    </div>
  );
}
