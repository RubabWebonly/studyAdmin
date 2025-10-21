// src/pages/AdminFaqs.jsx
import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Save, Globe2, User, Loader2 } from "lucide-react";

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
const GLASS = "linear-gradient(293.63deg, rgba(255, 255, 255, 0.6) 29.14%, rgba(197,219,254,0.6) 177.99%)";
const CARD_BORDER = "#C5DBFE";

/* ================= Utils ================= */
async function jfetch(url, { method = "GET", body, headers } = {}) {
  const res = await fetch(url, {
    method,
    headers: headers ?? (body ? { "Content-Type": "application/json" } : undefined),
    body: body ? JSON.stringify(body) : undefined,
  });

  const raw = await res.text(); // həm JSON, həm text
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

/* ================= API (FAQ) ================= */
const Api = {
  getPage:  () => jfetch(`${BASE}/api/faqs`),
  putIntro: (dto) => jfetch(`${BASE}/api/admin/faqs/intro`, { method: "PUT", body: dto }),
  upsertItem: (dto) =>
    jfetch(`${BASE}/api/admin/faqs/items${dto.id ? `/${dto.id}` : ""}`, {
      method: dto.id ? "PUT" : "POST",
      body: dto,
    }),
  deleteItem: (id) => jfetch(`${BASE}/api/admin/faqs/items/${id}`, { method: "DELETE" }),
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

/* ---- FAQ item ---- */
function FaqItem({ index, item, lang, onChange, onSave, onDelete }) {
  // IMPORTANT: question/answer
  const langObj = ensureLang(item.langs, lang, () => ({ question: "", answer: "" }));
  return (
    <div className="w-[1073px]">
      <div className="flex items-center">
        <NumberBadge value={index} />
        <div
          className="ml-3 h-[38px] w-[241px] rounded-tr-[8px] rounded-br-[8px] px-[11px] py-[2px] flex items-center overflow-hidden"
          style={{ background: "linear-gradient(90deg, #C5DBFE 0%, #F1F3F7 100%)" }}>
          <input
            value={langObj.question || ""}
            onChange={(e) => { langObj.question = e.target.value; onChange({ ...item }); }}
            placeholder="Sual (başlıq)"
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
          value={langObj.answer || ""}
          onChange={(v) => { langObj.answer = v; onChange({ ...item }); }}
          placeholder="Cavab mətni"
          className="border-0 bg-transparent h-[34px] px-0"
        />
      </div>
    </div>
  );
}

/* ================= Page ================= */
export default function AdminFaqs() {
  const [vm, setVm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState("az");
  const [langOpen, setLangOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const data = await Api.getPage();
    data.intro ||= { langs: [] };
    data.items ||= [];
    setVm(data);
  }

  useEffect(() => {
    (async () => {
      try { await refresh(); } finally { setLoading(false); }
    })();
  }, []);

  const introLang = useMemo(
    () => vm && ensureLang(vm.intro.langs, lang, () => ({ heading: "", subheading: "", text: "" })), [vm, lang]
  );

  if (loading) {
    return <div className="p-8 flex items-center gap-2 text-slate-600"><Loader2 className="animate-spin" /> Yüklənir…</div>;
  }
  if (!vm) return <div className="p-8">Məlumat yoxdur.</div>;

  async function saveIntro() { setSaving(true); try { await Api.putIntro({ langs: vm.intro.langs }); } finally { setSaving(false); } }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-[18px] font-semibold" style={{ color: BLUE }}>FAQs</div>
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
                        onClick={() => { setLang(l); setLangOpen(false); }} style={{ color: BLUE }}>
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
          <EditArea value={introLang.text} onChange={(v)=>{ introLang.text=v; setVm({ ...vm }); }} placeholder="Mətn" rows={5} />
        </div>
        <div className="flex justify-end mt-4">
          <button onClick={saveIntro} className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95" disabled={saving}>
            {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Yadda saxla
          </button>
        </div>
      </div>

      {/* Add button */}
      <div className="w-[1073px] flex justify-end">
        <button
          className="inline-flex items-center gap-2 px-4 h-9 rounded bg-[#FDC800] hover:brightness-95 mr-10"
          onClick={async () => {
            const nextSort = (vm.items?.length || 0) + 1;
            // IMPORTANT: question/answer
            const created = { id: null, sort: nextSort, langs: [{ lang, question: "", answer: "" }] };

            // optimistik əlavə
            setVm(v => ({ ...v, items: [ ...(v.items||[]), created ] }));

            // dərhal DB-yə yaz və id-ni gətir
            try {
              const res = await Api.upsertItem(created);
              const id = extractId(res);
              if (id) {
                setVm(v => {
                  const items = v.items.slice();
                  items[items.length - 1] = { ...created, id };
                  return { ...v, items };
                });
              } else {
                await refresh();
              }
            } catch {
              await refresh();
            }
          }}
        >
          Əlavə et <Plus size={16} />
        </button>
      </div>

      {/* Items list */}
      <div className="space-y-3">
        {vm.items.map((it, i) => (
          <FaqItem
            key={it.id ?? `faq-${i}`}
            index={String(i + 1).padStart(2, "0")}
            item={it}
            lang={lang}
            onChange={(updated) => {
              const list = vm.items.slice();
              list[i] = updated;
              setVm({ ...vm, items: list });
            }}
            onSave={async () => {
              const res = await Api.upsertItem(it);
              const id = extractId(res) ?? it.id;
              const list = vm.items.slice();
              list[i] = { ...it, id };
              setVm({ ...vm, items: list });
              await refresh(); // serverdən yenilə
            }}
            onDelete={async () => {
              if (it.id) await Api.deleteItem(it.id);
              setVm({ ...vm, items: vm.items.filter((_, idx) => idx !== i) });
              await refresh(); // yenilə
            }}
          />
        ))}
      </div>
    </div>
  );
}
