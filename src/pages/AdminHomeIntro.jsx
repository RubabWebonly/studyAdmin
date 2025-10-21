import { useEffect, useRef, useState } from "react";
import { Plus, Save, Trash2, ChevronLeft, ChevronRight, Upload, Trash, User, Globe2 } from "lucide-react";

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
const ORIGIN = RAW0.replace(/\/api\/?$/i, "");

const authHeader = () => {
  const t = localStorage.getItem("token");
  return t ? { Authorization: `Bearer ${t}` } : {};
};

async function apiJson(url, init) {
  const r = await fetch(url, init);
  let data = null;
  try { data = await r.json(); } catch {}
  if (!r.ok) {
    const msg = data?.message || data?.error || r.statusText || "Xəta";
    throw new Error(`${msg} (${r.status})`);
  }
  return data?.data ?? data;
}

// Intro
const introBase = `${API}/admin/home-intros`;
const listIntros = () => apiJson(introBase, { headers: { ...authHeader() } });
const createIntro = (p) =>
  apiJson(introBase, { method: "POST", headers: { "Content-Type": "application/json", ...authHeader() }, body: JSON.stringify(p) });
const updateIntro = (id, p) =>
  apiJson(`${introBase}/${id}`, { method: "PUT", headers: { "Content-Type": "application/json", ...authHeader() }, body: JSON.stringify(p) });
async function deleteIntro(id) {
  const r = await fetch(`${introBase}/${id}`, { method: "DELETE", headers: { ...authHeader() } });
  if (!r.ok) throw new Error("Silinmədi");
}

// Gallery
const galleryBase = `${API}/admin/home-galleries`;
const listGalleries = () => apiJson(galleryBase, { headers: { ...authHeader() } });
const createGallery = (p) =>
  apiJson(galleryBase, { method: "POST", headers: { "Content-Type": "application/json", ...authHeader() }, body: JSON.stringify(p) });
const updateGallery = (id, p) =>
  apiJson(`${galleryBase}/${id}`, { method: "PUT", headers: { "Content-Type": "application/json", ...authHeader() }, body: JSON.stringify(p) });

async function uploadGalleryImages(galleryId, files) {
  const out = [];
  for (const f of files) {
    const fd = new FormData();
    fd.append("file", f);
    const r = await fetch(`${galleryBase}/${galleryId}/images/upload`, { method: "POST", headers: { ...authHeader() }, body: fd });
    const d = await r.json().catch(() => null);
    if (!r.ok) {
      const msg = d?.message || d?.error || r.statusText || "Yükləmə xətası";
      throw new Error(`${msg} (${r.status})`);
    }
    out.push(d?.data ?? d);
  }
  return out;
}
async function deleteGalleryImage(imageId) {
  const r = await fetch(`${galleryBase}/images/${imageId}`, { method: "DELETE", headers: { ...authHeader() } });
  if (!r.ok) throw new Error("Şəkil silinmədi");
}

const SUPPORTED_LANGS = ["az", "en", "ru", "tr"];
const makeLang = (lang) => ({ lang, heading: "", subheading: "", text: "" });
const makeIntro = (i) => ({ id: null, orderIndex: i, langs: SUPPORTED_LANGS.map(makeLang) });
const makeGallery = (i) => ({ id: null, orderIndex: i, langs: SUPPORTED_LANGS.map((l) => ({ lang: l, heading: "", subheading: "" })), images: [] });

const Input = (p) => (
  <input
    {...p}
    className={[
      "h-12 w-full rounded-xl bg-white",                 
      "border border-[#5AA3FF] px-3 outline-none",       
      "focus:ring-2 focus:ring-[#5AA3FF]/30",
      "text-[14px]",
      p.className || ""
    ].join(" ")}
  />
);
const Textarea = (p) => (
  <textarea
    {...p}
    className={[
      "min-h-[120px] w-full rounded-xl bg-white",        
      "border border-[#5AA3FF] px-3 py-2 outline-none",  
      "focus:ring-2 focus:ring-[#5AA3FF]/30",
      "text-[14px]",
      p.className || ""
    ].join(" ")}
  />
);

function NumberBadge({ value = "01" }) {
  return (
    <span
      className="inline-flex items-center justify-center select-none"
      style={{
        width: 37,
        height: 37,
        borderRadius: 8,
        background: "#FFFFFF",
        boxShadow: "1px 1px 2px 0px #26429930",
      }}
    >
      <span
        style={{
          fontFamily: '"MadaniArabic-SemiBold", system-ui, -apple-system, Segoe UI, sans-serif',
          fontWeight: 400,
          fontSize: 16.2,
          lineHeight: "120%",
          letterSpacing: "0.05em",
          color: "#FFFFFF",
          WebkitTextStroke: "0.85px #264299",
          textShadow: "-0.5px 0 #264299, 0.5px 0 #264299, 0 -0.5px #264299, 0 0.5px #264299"
        }}
      >
        {value}
      </span>
    </span>
  );
}

function FieldLabel({ children }) {
  return (
    <div
      className="mb-2"
      style={{
        color: "#025191",
        fontFamily: '"MadaniArabic-Medium", system-ui, -apple-system, Segoe UI, sans-serif',
        fontWeight: 400,
        fontSize: 16,              
        lineHeight: "120%",
        letterSpacing: 0
      }}
    >
      {children}
    </div>
  );
}

export default function AdminHomeIntro() {
  const [intros, setIntros] = useState([]);
  const [loadingIntro, setLoadingIntro] = useState(true);

  const [galleries, setGalleries] = useState([]);
  const [loadingGal, setLoadingGal] = useState(true);

  const [currentLang, setCurrentLang] = useState("az");
  const [langOpen, setLangOpen] = useState(false);          
  const [selectedIntro, setSelectedIntro] = useState(0);
  const [pageIntro, setPageIntro] = useState(0);
  const pageSize = 3;
  const [selectedGal, setSelectedGal] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      setLoadingIntro(true);
      setErr("");
      try {
        const items = await listIntros();
        const n = (items || [])
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((x, i) => ({
            ...x,
            orderIndex: i,
            langs: SUPPORTED_LANGS.map((lng) => {
              const m = (x.langs || []).find((a) => a.lang === lng);
              return { lang: lng, heading: m?.heading || "", subheading: m?.subheading || "", text: m?.text || "" };
            }),
          }));
        setIntros(n.length ? n : [makeIntro(0)]);
      } catch (e) {
        setErr(String(e.message || e));
        setIntros([makeIntro(0)]);
      } finally {
        setLoadingIntro(false);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      setLoadingGal(true);
      setErr("");
      try {
        const items = await listGalleries();
        const n = (items || [])
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((x, i) => ({
            ...x,
            orderIndex: i,
            langs: SUPPORTED_LANGS.map((lng) => {
              const m = (x.langs || []).find((a) => a.lang === lng);
              return { lang: lng, heading: m?.heading || "", subheading: m?.subheading || "" };
            }),
            images: x.images || [],
          }));
        setGalleries(n.length ? n : [makeGallery(0)]);
      } catch (e) {
        setErr(String(e.message || e));
        setGalleries([makeGallery(0)]);
      } finally {
        setLoadingGal(false);
      }
    })();
  }, []);

  useEffect(() => setPageIntro(0), [currentLang]);

  const pageCountIntro = Math.max(1, Math.ceil(intros.length / pageSize));
  const pageStartIntro = pageIntro * pageSize;
  const visibleIntros = intros.slice(pageStartIntro, pageStartIntro + pageSize);

  const currentIntro = intros[selectedIntro] ?? makeIntro(selectedIntro);
  const introLang = currentIntro.langs.find((l) => l.lang === currentLang) || makeLang(currentLang);

  const currentGallery = galleries[selectedGal] ?? makeGallery(selectedGal);
  const galLang = currentGallery.langs.find((l) => l.lang === currentLang) || { lang: currentLang, heading: "", subheading: "" };

  function updateIntroField(field, value) {
    setIntros((prev) => {
      const arr = [...prev];
      const item = { ...arr[selectedIntro], langs: [...(arr[selectedIntro]?.langs || [])] };
      const idx = item.langs.findIndex((l) => l.lang === currentLang);
      if (idx >= 0) item.langs[idx] = { ...item.langs[idx], [field]: value };
      else item.langs.push({ ...makeLang(currentLang), [field]: value });
      arr[selectedIntro] = item;
      return arr;
    });
  }
  function updateGalField(field, value) {
    setGalleries((prev) => {
      const arr = [...prev];
      const item = { ...arr[selectedGal], langs: [...(arr[selectedGal]?.langs || [])] };
      const idx = item.langs.findIndex((l) => l.lang === currentLang);
      if (idx >= 0) item.langs[idx] = { ...item.langs[idx], [field]: value };
      else item.langs.push({ lang: currentLang, [field]: value });
      arr[selectedGal] = item;
      return arr;
    });
  }

  function addIntro() {
    const copy = [...intros, makeIntro(intros.length)];
    setIntros(copy);
    const i = copy.length - 1;
    setSelectedIntro(i);
    setPageIntro(Math.floor(i / pageSize));
  }
  async function saveIntro() {
    setErr("");
    try {
      const payload = { id: currentIntro.id ?? undefined, orderIndex: currentIntro.orderIndex, langs: currentIntro.langs };
      const saved = currentIntro.id ? await updateIntro(currentIntro.id, payload) : await createIntro(payload);
      setIntros((prev) => {
        const arr = [...prev];
        arr[selectedIntro] = {
          ...saved,
          langs: SUPPORTED_LANGS.map((lng) => {
            const m = (saved.langs || []).find((a) => a.lang === lng);
            return { lang: lng, heading: m?.heading || "", subheading: m?.subheading || "", text: m?.text || "" };
          }),
        };
        return arr;
      });
    } catch (e) {
      setErr(`Intro saxlanmadı: ${String(e.message || e)}`);
    }
  }
  async function removeIntro() {
    setErr("");
    try {
      if (currentIntro.id) await deleteIntro(currentIntro.id);
      const copy = intros.filter((_, i) => i !== selectedIntro).map((x, i) => ({ ...x, orderIndex: i }));
      setIntros(copy.length ? copy : [makeIntro(0)]);
      setSelectedIntro(0);
      setPageIntro(0);
    } catch (e) {
      setErr(`Intro silinmədi: ${String(e.message || e)}`);
    }
  }
  function addGallery() {
    const copy = [...galleries, makeGallery(galleries.length)];
    setGalleries(copy);
    setSelectedGal(copy.length - 1);
  }
  async function saveGallery() {
    setErr("");
    try {
      const payload = { id: currentGallery.id ?? undefined, orderIndex: currentGallery.orderIndex, langs: currentGallery.langs };
      const saved = currentGallery.id ? await updateGallery(currentGallery.id, payload) : await createGallery(payload);
      setGalleries((prev) => {
        const arr = [...prev];
        arr[selectedGal] = {
          ...saved,
          langs: SUPPORTED_LANGS.map((lng) => {
            const m = (saved.langs || []).find((a) => a.lang === lng);
            return { lang: lng, heading: m?.heading || "", subheading: m?.subheading || "" };
          }),
          images: saved.images || [],
        };
        return arr;
      });
    } catch (e) {
      setErr(`Gallery saxlanmadı: ${String(e.message || e)}`);
    }
  }

  const fileInputRef = useRef(null);
  const openFile = () => fileInputRef.current?.click();

  async function handleFiles(fileList) {
    if (!fileList?.length) return;
    setErr("");
    try {
      let galleryId = currentGallery.id;
      if (!galleryId) {
        const created = await createGallery({ orderIndex: currentGallery.orderIndex, langs: currentGallery.langs });
        galleryId = created.id;
        setGalleries((prev) => {
          const arr = [...prev];
          arr[selectedGal] = { ...created, images: created.images || [] };
          return arr;
        });
      }
      const uploaded = await uploadGalleryImages(galleryId, Array.from(fileList));
      setGalleries((prev) => {
        const arr = [...prev];
        arr[selectedGal] = { ...arr[selectedGal], images: [...(arr[selectedGal]?.images || []), ...uploaded] };
        return arr;
      });
    } catch (e) {
      setErr(`Şəkil yüklənmədi: ${String(e.message || e)}`);
    }
  }
  function onDrop(e) {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  }
  async function removeImage(imgId) {
    setErr("");
    try {
      await deleteGalleryImage(imgId);
      setGalleries((prev) => {
        const arr = [...prev];
        arr[selectedGal] = { ...arr[selectedGal], images: (arr[selectedGal].images || []).filter((x) => (x.id ?? x.imageId) !== imgId) };
        return arr;
      });
    } catch (e) {
      setErr(`Şəkil silinmədi: ${String(e.message || e)}`);
    }
  }

  const sectionGradient = {
    background:
      "linear-gradient(293.63deg, rgba(255, 255, 255, 0.6) 29.14%, rgba(197, 219, 254, 0.6) 177.99%)",
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1
          className="text-[28px] md:text-[32px] font-semibold"
          style={{ color: "#264299", fontFamily: '"MadaniArabic-SemiBold", system-ui, -apple-system, Segoe UI, sans-serif' }}
        >
          Ana səhifə
        </h1>

        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLangOpen(v => !v)}
            className="w-9 h-9 grid place-items-center rounded-full bg-white/90 shadow border hover:bg-white"
            title="Dil"
            style={{ borderColor: "#26429933" }}
          >
            <Globe2 size={18} className="text-[#264299]" />
          </button>

          {langOpen && (
            <div
              className="absolute right-0 top-11 z-10 bg-white rounded-lg shadow border p-1"
              style={{ borderColor: "#26429933" }}
            >
              {SUPPORTED_LANGS.map(l => (
                <button
                  key={l}
                  onClick={() => { setCurrentLang(l); setLangOpen(false); }}
                  className={`px-3 py-1 rounded text-sm w-full text-left hover:bg-black/5 ${l===currentLang ? "font-semibold" : ""}`}
                  style={{ color: "#264299" }}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          )}

          <button className="w-9 h-9 grid place-items-center rounded-full bg-white/90 shadow border hover:bg-white" title="İstifadəçi" style={{ borderColor: "#26429933" }}>
            <User size={18} className="text-[#264299]" />
          </button>
        </div>
      </div>

      <section className="rounded-3xl border border-white/40 p-5 md:p-6" style={sectionGradient}>
        <div className="flex items-center justify-between mb-5">
          <NumberBadge value="01" />
          <button
            onClick={addIntro}
            className="inline-flex items-center gap-2 rounded-xl border border-[#264299] text-[#264299] bg-white/80 hover:bg-[#264299]/10 px-3 h-10 text-sm transition"
            title="Yeni intro"
          >
            <Plus className="w-4 h-4" /> Yeni
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div>
            <FieldLabel>Heading</FieldLabel>
            <Input value={introLang.heading ?? ""} onChange={(e) => updateIntroField("heading", e.target.value)} />

            <div className="mt-5">
              <FieldLabel>Subheading</FieldLabel>
              <Input value={introLang.subheading ?? ""} onChange={(e) => updateIntroField("subheading", e.target.value)} />
            </div>
          </div>

        <div>
            <FieldLabel>Text</FieldLabel>
            <Textarea value={introLang.text ?? ""} onChange={(e) => updateIntroField("text", e.target.value)} />
          </div>
        </div>

        <div className="flex items-center gap-3 mb-2">
          <button onClick={saveIntro} className="inline-flex items-center gap-2 rounded-xl border border-[#264299] text-[#264299] bg-white/80 hover:bg-[#264299]/10 px-3 h-10 text-sm transition" title="Yadda saxla">
            <Save className="w-4 h-4" /> Yadda saxla
          </button>
          <button onClick={removeIntro} className="inline-flex items-center gap-2 rounded-xl border border-[#264299] text-[#264299] bg-white/80 hover:bg-[#264299]/10 px-3 h-10 text-sm transition" title="Sil">
            <Trash2 className="w-4 h-4" /> Sil
          </button>
        </div>
        {err && <div className="text-sm text-red-600 mb-4">{err}</div>}

        <div className="flex items-center justify-between mb-3 mt-2">
          <h3 className="font-medium text-black/70">İntrolar</h3>
          <div className="flex items-center gap-2">
            <button onClick={() => setPageIntro((p) => Math.max(0, p - 1))} className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white hover:bg-black/5 px-3 h-10 text-sm">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm">{pageIntro + 1} / {pageCountIntro}</span>
            <button onClick={() => setPageIntro((p) => Math.min(pageCountIntro - 1, p + 1))} className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white hover:bg-black/5 px-3 h-10 text-sm">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleIntros.map((x, i) => {
            const gi = intros.indexOf(x);
            const l = x.langs.find((a) => a.lang === currentLang) || x.langs[0] || {};
            const active = gi === selectedIntro;
            return (
              <button
                key={x.id ?? `new-${gi}`}
                onClick={() => setSelectedIntro(gi >= 0 ? gi : i)}
                className={`text-left p-4 rounded-2xl border ${active ? "border-sky-400 ring-2 ring-sky-200" : "border-black/10 hover:border-black/20"} bg-white`}
              >
                <div className="text-xs mb-1 text-black/50">#{(gi >= 0 ? gi : i) + 1} • {x.id ? `ID ${x.id}` : "(yeni)"}</div>
                <div className="font-semibold mb-1 line-clamp-1">{l.heading || "(Heading)"}</div>
                <div className="text-sm text-black/60 line-clamp-2">{l.subheading || "(Subheading)"}</div>
              </button>
            );
          })}
        </div>

        {loadingIntro && <div className="mt-6 text-sm text-black/50">Yüklənir...</div>}
      </section>

      <section className="rounded-3xl border border-white/40 p-5 md:p-6" style={sectionGradient}>
        <div className="flex items-center justify-between mb-5">
          <NumberBadge value="02" />
          <button onClick={saveGallery} className="inline-flex items-center gap-2 rounded-xl border border-[#264299] text-[#264299] bg-white/80 hover:bg-[#264299]/10 px-3 h-10 text-sm transition" title="Yadda saxla">
            <Save className="w-4 h-4" /> Yadda saxla
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div>
            <FieldLabel>Heading</FieldLabel>
            <Input value={galLang.heading ?? ""} onChange={(e) => updateGalField("heading", e.target.value)} />
          </div>
          <div>
            <FieldLabel>Subheading</FieldLabel>
            <Input value={galLang.subheading ?? ""} onChange={(e) => updateGalField("subheading", e.target.value)} />
          </div>
        </div>
        {err && <div className="text-sm text-red-600">{err}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
          <div className="aspect-[1/1] rounded-2xl border-2 border-dashed border-sky-300/60 bg-white/60 grid place-items-center p-4">
            <div className="text-center select-none">
              <Upload className="w-6 h-6 mx-auto mb-2" />
              <button onClick={openFile} className="text-sky-700 font-medium underline">Click to upload</button>
              <div className="text-xs text-black/50">or drag and drop</div>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" multiple onChange={(e) => handleFiles(e.target.files)} />
          </div>

          {(currentGallery.images || []).map((img) => {
            const url = typeof img === "string" ? img : (img.url || img.imageUrl || img.path || img.filePath || img.fullPath || "");
            const abs = /^https?:\/\//i.test(url) ? url : `${ORIGIN}${String(url).startsWith("/") ? url : `/${url}`}`;
            return (
              <div key={img.id ?? abs} className="relative aspect-[1/1] rounded-2xl overflow-hidden bg-white">
                <img src={abs} alt="" className="w-full h-full object-cover" />
                <button onClick={() => removeImage(img.id ?? img.imageId)} className="absolute top-2 right-2 bg-white/80 hover:bg-white rounded-full p-2 shadow">
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {loadingGal && <div className="mt-6 text-sm text-black/50">Yüklənir...</div>}
      </section>
    </div>
  );
}
