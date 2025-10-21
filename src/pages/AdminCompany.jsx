// src/pages/AdminCompany.jsx
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Globe2, Loader2, Pencil, Trash2, ChevronRight } from "lucide-react";

/* ================= API ================= */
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
const listSections = (q, lang) =>
  apiJson(`${API}/admin/sections${q || lang ? `?${new URLSearchParams({ q: q || "", lang: lang || "" })}` : ""}`,
    { headers: { ...authHeader() } });
const createSection = (p) =>
  apiJson(`${API}/admin/sections`, { method: "POST", headers: { "Content-Type": "application/json", ...authHeader() }, body: JSON.stringify(p) });
const updateSection = (id, p) =>
  apiJson(`${API}/admin/sections/${id}`, { method: "PUT", headers: { "Content-Type": "application/json", ...authHeader() }, body: JSON.stringify(p) });
const deleteSection = (id) =>
  apiJson(`${API}/admin/sections/${id}`, { method: "DELETE", headers: { ...authHeader() } });

/* ================= UI helpers ================= */
const SUPPORTED_LANGS = ["az", "en", "ru", "tr"];

function NumberBadge({ value = "01" }) {
  return (
    <span
      className="inline-flex items-center justify-center select-none"
      style={{
        width: 59, height: 59, borderRadius: 72.37,
        background: "#FFFFFF", boxShadow: "1px 1px 2px 0px #26429930",
      }}
    >
      <span
        style={{
          fontFamily: '"MadaniArabic-SemiBold", system-ui',
          fontWeight: 400, fontSize: 18, lineHeight: "120%", letterSpacing: "0.05em",
          color: "#FFFFFF", WebkitTextStroke: "1.2px #264299",
          textShadow: "-0.6px 0 #264299, 0.6px 0 #264299, 0 -0.6px #264299, 0 0.6px #264299",
        }}
      >{value}</span>
    </span>
  );
}

/* Başlıq pill */
function TitlePill({ children }) {
  return (
    <div
      className="inline-flex items-center ac-titlepill"
      style={{
        width: 203,
        height: 38,
        padding: "2px 11px",
        borderRadius: 8,
        background:
          "linear-gradient(90deg, rgba(197,219,254,0.95) 0%, rgba(197,219,254,0.95) 65%, rgba(255,255,255,0.55) 100%)",
        fontFamily: '"MadaniArabic-Regular", system-ui',
        fontWeight: 400,
        fontSize: 16,
        lineHeight: "120%",
        color: "#0B2B4E",
      }}
    >
      {children}
    </div>
  );
}

function TextCard({ children }) {
  return (
    <div
      className="rounded-lg border"
      style={{
        borderColor: "#C5DBFE",
        background:
          "linear-gradient(293.63deg, rgba(255, 255, 255, 0.6) 29.14%, rgba(197, 219, 254, 0.6) 177.99%)",
      }}
    >
      <div className="p-4 w-full lg:max-w-[1055px]">{children}</div>
    </div>
  );
}

function IconBtn({ title, onClick, children }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="relative inline-flex items-center justify-center rounded-full border hover:shadow"
      style={{
        width: 36, height: 36,
        background: "#FFFFFFE6",
        borderColor: "rgba(38,66,153,0.2)",
        color: "#264299"
      }}
    >
      {children}
    </button>
  );
}

function AddButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-[18px] add-btn"
      style={{
        height: 40, padding: "6px 20px", background: "#FDC800",
        fontFamily: '"MadaniArabic-Regular", system-ui',
        fontWeight: 400, fontSize: 16, lineHeight: "120%",
      }}
    >
      Yeni hissə əlavə et
      <span
        className="inline-flex items-center justify-center rounded-full"
        style={{ width: 24, height: 24, background: "#264299" }}
      >
        <ChevronRight className="w-4 h-4 text-white" />
      </span>
    </button>
  );
}

/* ---- Mətnin qısaldılması ---- */
const TEXT_LIMIT = 220;
function clampText(s = "", limit = TEXT_LIMIT) {
  const x = String(s);
  if (x.length <= limit) return { text: x, truncated: false };
  return { text: x.slice(0, limit).trim() + "…", truncated: true };
}
const LABELS = {
  az: { more: "Daha çoxunu gör", less: "Daha az" },
  en: { more: "View more", less: "View less" },
  ru: { more: "Показать больше", less: "Скрыть" },
  tr: { more: "Daha fazlasını gör", less: "Daha az" },
};

/* ================= Page ================= */
export default function AdminCompany() {
  const [currentLang, setCurrentLang] = useState("az");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [items, setItems] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [orderIndex, setOrderIndex] = useState("");

  const [draft, setDraft] = useState(
    Object.fromEntries(SUPPORTED_LANGS.map((l) => [l, { heading: "", text: "" }]))
  );
  const currentDraft = draft[currentLang];

  const [openSearch, setOpenSearch] = useState(false);
  const [openLang, setOpenLang] = useState(false);

  const [expanded, setExpanded] = useState({});
  const toggleExpand = (id) =>
    setExpanded((p) => ({ ...p, [id]: !p[id] }));

  async function load() {
    setLoading(true); setErr("");
    try {
      const data = await listSections(q, currentLang);
      setItems((data || []).sort((a, b) => a.orderIndex - b.orderIndex));
    } catch (e) { setErr(String(e.message || e)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [currentLang]);

  function updateDraft(part) {
    setDraft((prev) => ({ ...prev, [currentLang]: { ...prev[currentLang], ...part } }));
  }
  function openCreate() {
    setEditingId(null); setOrderIndex("");
    setDraft(Object.fromEntries(SUPPORTED_LANGS.map((l) => [l, { heading: "", text: "" }])));
    setShowForm(true);
  }
  function openEdit(item) {
    setEditingId(item.id); setOrderIndex(item.orderIndex ?? "");
    const map = Object.fromEntries(SUPPORTED_LANGS.map((l) => {
      const m = (item.langs || []).find((x) => x.lang === l);
      return [l, { heading: m?.heading || "", text: m?.text || "" }];
    }));
    setDraft(map); setShowForm(true);
  }
  async function onSubmit() {
    setSaving(true); setErr("");
    try {
      const oi = String(orderIndex).trim() !== "" ? Number(orderIndex) : (items?.length || 0) + 1;
      const payload = {
        orderIndex: oi,
        langs: SUPPORTED_LANGS.map((l) => ({
          lang: l,
          heading: (draft[l]?.heading || "").trim(),
          text: (draft[l]?.text || "").trim(),
        })),
      };
      if (editingId) await updateSection(editingId, payload);
      else await createSection(payload);
      setShowForm(false);
      await load();
    } catch (e) { setErr(String(e.message || e)); }
    finally { setSaving(false); }
  }
  async function onDelete(id) {
    if (!confirm("Silinsin?")) return;
    try { await deleteSection(id); await load(); }
    catch (e) { alert(String(e.message || e)); }
  }

  const filtered = useMemo(() => items, [items]);
  const sectionBg = {
    background:
      "linear-gradient(293.63deg, rgba(255, 255, 255, 0.6) 29.14%, rgba(197, 219, 254, 0.6) 177.99%)",
  };

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto px-4 ac-wrap">
      {/* ==== Responsive CSS (yalnız ölçülər) ==== */}
      <style>{`
        /* Tablet (<=1024) */
        @media (max-width:1023.98px){
          .ac-top{flex-direction:column; gap:12px;}
          .ac-right{align-self:stretch; flex-direction:row; justify-content:space-between; align-items:center;}
          .add-btn{height:38px; padding:6px 16px;}
          .ac-titlepill{width:auto !important; max-width:100%; white-space:normal; word-break:break-word;}
          .ac-head{flex-direction:column; align-items:flex-start; gap:10px;}
          .ac-ops button{height:38px;}
          .ac-nb{transform:scale(.85); transform-origin:left top;}
          .ac-searchpop,.ac-langpop{width:min(92vw,360px);}
        }
        /* Phone (<=640): badge gizlə, mətnə tam en ver */
        @media (max-width:639.98px){
          .ac-title{font-size:26px !important;}
          .ac-right{gap:10px;}
          .add-btn{width:100%;}
          .ac-ops{width:100%; gap:8px;}
          .ac-ops button{flex:1 1 0;}
          .ac-wrap{padding-left:12px; padding-right:12px;}
          .ac-row{gap:8px !important;}
          .ac-nb{display:none !important;} /* <-- badge off on phones */
        }
      `}</style>

      {/* Top bar */}
      <div className="flex items-start justify-between pt-4 ac-top">
        <h1 className="ac-title text-[32px] font-semibold" style={{ color: "#264299", fontFamily: '"MadaniArabic-SemiBold", system-ui' }}>
          Şirkətimiz
        </h1>

        <div className="ac-right flex flex-col items-end gap-2">
          <div className="relative flex items-center gap-2">
            <div className="relative">
              <IconBtn title="Axtarış" onClick={() => { setOpenSearch(v => !v); setOpenLang(false); }}>
                <Search className="w-4 h-4" />
              </IconBtn>
              {openSearch && (
                <div className="ac-searchpop absolute right-0 mt-2 z-20 rounded-xl border shadow bg-white p-2 flex items-center gap-2" style={{ borderColor: "rgba(38,66,153,0.2)" }}>
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Axtar..." className="h-9 w-48 rounded-lg border px-3 outline-none" style={{ borderColor: "rgba(38,66,153,0.25)" }} />
                  <button onClick={() => { setOpenSearch(false); load(); }} className="h-9 px-3 rounded-lg text-white" style={{ background: "#264299" }}>Axtar</button>
                </div>
              )}
            </div>

            <div className="relative">
              <IconBtn title="Dil" onClick={() => { setOpenLang(v => !v); setOpenSearch(false); }}>
                <Globe2 className="w-4 h-4" />
              </IconBtn>
              {openLang && (
                <div className="ac-langpop absolute right-0 mt-2 z-20 rounded-xl border shadow bg-white p-2" style={{ borderColor: "rgba(38,66,153,0.2)" }}>
                  <select value={currentLang} onChange={(e) => { setCurrentLang(e.target.value); setOpenLang(false); }} className="bg-transparent outline-none text-[#264299] text-sm" style={{ fontFamily: '"MadaniArabic-SemiBold", system-ui' }}>
                    {SUPPORTED_LANGS.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}
                  </select>
                </div>
              )}
            </div>
          </div>

          <AddButton onClick={openCreate} />
        </div>
      </div>

      {/* Add / Edit form */}
      {showForm && (
        <div className="rounded-2xl p-5" style={sectionBg}>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <TitlePill>{editingId ? "Hissəni yenilə" : "Yeni hissə əlavə et"}</TitlePill>

            <div className="ml-auto flex items-center gap-1 rounded-lg bg-white border border-[#C5DBFE] h-9 px-2">
              <Globe2 className="w-4 h-4 text-[#264299]" />
              <select value={currentLang} onChange={(e) => setCurrentLang(e.target.value)} className="bg-transparent outline-none text-sm">
                {SUPPORTED_LANGS.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-sm mb-1" style={{ color: "#025191", fontFamily: '"MadaniArabic-Medium", system-ui' }}>Nömrə</label>
                <input type="number" value={orderIndex} onChange={(e) => setOrderIndex(e.target.value)}
                       className="h-11 w-full rounded-xl bg-white border border-[#5AA3FF] px-3 outline-none"/>
              </div>
              <div>
                <label className="block text-sm mb-1" style={{ color: "#025191", fontFamily: '"MadaniArabic-Medium", system-ui' }}>Hissənin başlığı</label>
                <input value={currentDraft.heading} onChange={(e) => updateDraft({ heading: e.target.value })}
                       className="h-11 w-full rounded-xl bg-white border border-[#5AA3FF] px-3 outline-none"/>
              </div>
            </div>

            <div>
              <label className="block text-sm mb-1" style={{ color: "#025191", fontFamily: '"MadaniArabic-Medium", system-ui' }}>Yazı</label>
              <textarea value={currentDraft.text} onChange={(e) => updateDraft({ text: e.target.value })}
                        className="min-h-[120px] w-full rounded-xl bg-white border border-[#5AA3FF] px-3 py-2 outline-none"/>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <button onClick={onSubmit} disabled={saving}
                    className="inline-flex items-center gap-2 rounded-[18px] text-white px-5 h-10 disabled:opacity-70"
                    style={{ background: "#264299" }}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {editingId ? "Yenilə" : "Əlavə et"}
            </button>
            <button onClick={() => setShowForm(false)} className="h-10 px-4 rounded-[18px] border border-[#C5DBFE] bg-white">Bağla</button>
          </div>
        </div>
      )}

      {err && <div className="text-red-600 text-sm">{err}</div>}

      {/* List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-sm text-black/60">Yüklənir...</div>
        ) : filtered.length === 0 ? (
          <div className="text-sm text-black/60">Məlumat yoxdur.</div>
        ) : (
          filtered.map((s, i) => {
            const l = (s.langs || []).find((x) => x.lang === currentLang) || s.langs?.[0] || {};
            const num = String(s.orderIndex ?? i + 1).padStart(2, "0");
            const T = LABELS[currentLang] || LABELS.az;

            return (
              <div key={s.id} className="rounded-2xl p-5 ac-item" style={sectionBg}>
                {/* Yuxarı: başlıq + əməliyyatlar */}
                <div className="flex items-center justify-between ac-head">
                  <TitlePill>{l.heading || "—"}</TitlePill>
                  <div className="ac-ops flex items-center gap-2">
                    <button onClick={() => openEdit(s)}
                            className="h-9 px-3 rounded-[12px] inline-flex items-center gap-2 text-white"
                            style={{ background: "#264299" }}>
                      <Pencil className="w-4 h-4" /><span className="hidden sm:inline">Düzəliş et</span>
                    </button>
                    <button onClick={() => onDelete(s.id)}
                            className="h-9 px-3 rounded-[12px] inline-flex items-center gap-2 border"
                            style={{ borderColor: "#C5DBFE", background: "#FFFFFF" }}>
                      <Trash2 className="w-4 h-4 text-red-600" /><span className="hidden sm:inline">Sil</span>
                    </button>
                  </div>
                </div>

                {/* Aşağı: nömrə + mətn */}
                <div className="mt-2">
                  <TextCard>
                    <div className="ac-row flex items-center gap-3 md:gap-4">
                      <div className="ac-nb"><NumberBadge value={num} /></div>
                      <div className="flex-1">
                        {(() => {
                          const full = l.text || "";
                          const isOpen = !!expanded[s.id];
                          const c = clampText(full, TEXT_LIMIT);
                          const shown = isOpen ? full : c.text;
                          const hasToggle = c.truncated;
                          return (
                            <>
                              <p className="text-[14px] leading-6 text-black/80">{shown}</p>
                              {hasToggle && (
                                <button
                                  type="button"
                                  onClick={() => toggleExpand(s.id)}
                                  className="mt-1 text-sm font-medium underline-offset-2 hover:underline"
                                  style={{ color: "#264299" }}
                                >
                                  {isOpen ? T.less : T.more}
                                </button>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </TextCard>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
