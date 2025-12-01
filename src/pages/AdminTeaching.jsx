// src/pages/AdminTeaching.jsx
import { useEffect, useState } from "react";
import { Plus, Search, Globe2, Loader2, X } from "lucide-react";
import arrow from "../assets/RightArrowBlue.png";
import editIcon from "../assets/EditIcon.png";
import axios from "axios";
import PotentialTest from "./PotentialTest";
import AdminTeachTurkish from "./AdminTeachTurkish";
import AdminTeachEnglish from "./AdminTeachEnglish";

/* ---------- UI helpers ---------- */
function IconBtn({ title, onClick, children }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="relative inline-flex items-center justify-center rounded-full border hover:shadow"
      style={{
        width: 36,
        height: 36,
        background: "#FFFFFFE6",
        borderColor: "rgba(38,66,153,0.2)",
        color: "#264299",
      }}
    >
      {children}
    </button>
  );
}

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
          fontFamily: '"MadaniArabic-SemiBold", system-ui',
          fontWeight: 400,
          fontSize: 16.2,
          lineHeight: "120%",
          letterSpacing: "0.05em",
          color: "#FFFFFF",
          WebkitTextStroke: "0.85px #264299",
          textShadow:
            "-0.5px 0 #264299, 0.5px 0 #264299, 0 -0.5px #264299, 0 0.5px #264299",
        }}
      >
        {value}
      </span>
    </span>
  );
}

function Tab({ label, active, onClick }) {
  return (
    <button onClick={onClick} className="group focus:outline-none">
      <div
        style={{
          width: 250,
          height: 49,
          borderBottomLeftRadius: 8,
          borderBottomRightRadius: 8,
          background:
            "linear-gradient(271.71deg, rgba(253,200,0,0.25) 33.02%, rgba(255,255,255,0.25) 98.54%), #FFFFFF",
          boxShadow: "0px 0px 2px 0px #00000026",
          color: "#264299",
          fontWeight: active ? 700 : 600,
        }}
        className="flex items-center p-4 justify-between text-[13px] tracking-wide"
      >
        {label}
        <img src={arrow} alt="" />
      </div>
    </button>
  );
}

/* ---------- Constants ---------- */
const ITEMS = [
  { label: "SAT" },
  { label: "KOMPÜTER KURSU" },
  { label: "YÖS" },
  { label: "TÜRK DİLİ" },
  { label: "İNGİLİS DİLİ" },
  { label: "DİM HAZIRLIĞI" },
  { label: "OLİMPİYADA HAZIRLIĞI" },
  { label: "POTENSİAL TEST" },
];
const SUPPORTED_LANGS = ["az", "en", "ru", "tr"];

/* ---------- Lang picker for card view ---------- */
function pickLangForView(item, currentLang) {
  const want = (currentLang || "").toLowerCase();
  if (item.lang && String(item.lang).toLowerCase() === want) {
    return { lang: item.lang, title: item.title, description: item.description };
  }
  const arr = Array.isArray(item.langs) ? item.langs : [];
  const found = arr.find((l) => (l.lang || "").toLowerCase() === want);
  if (found) return found;
  if (item.lang)
    return { lang: item.lang, title: item.title, description: item.description };
  return arr[0] || null;
}

/* =================================================================== */
const AdminTeaching = () => {
  const [currentLang, setCurrentLang] = useState("az");
  const [q, setQ] = useState("");
  const [openSearch, setOpenSearch] = useState(false);
  const [openLang, setOpenLang] = useState(false);
  const [activeTab, setActiveTab] = useState(ITEMS[0].label);

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);

  // Create modal
  const [showModal, setShowModal] = useState(false);
  const [selectedLang, setSelectedLang] = useState("az");
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  // Top heading/subheading (general)
  const [sec01, setSec01] = useState({ heading: "", subheading: "" });

  // Edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [editBlog, setEditBlog] = useState(null);
  const [editLang, setEditLang] = useState("az");
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Images
  const [imageLoading, setImageLoading] = useState(false);

  // Kompüter kursu — heading/subheading/text + prices
  const [sec01Copy, setSec01Copy] = useState({ heading: "", subheading: "" });
  const [sec01CopyText, setSec01CopyText] = useState("");
  const [coursePrice, setCoursePrice] = useState({ personal: "", group: "" });

  const isTest = activeTab === "POTENSİAL TEST";
  const isTurkish = activeTab === "TÜRK DİLİ";
  const isEnglish = activeTab === "İNGİLİS DİLİ";

  /* -------------------- Blogs loader -------------------- */
  const loadBlogs = async () => {
    setLoading(true);
    try {
      const res = await axios.get("https://localhost:7197/api/BlogCardStudy");
      const blogsData = res.data || [];
      const blogsWithImages = await Promise.all(
        blogsData.map(async (blog) => {
          try {
            const imgRes = await axios.get(
              `https://localhost:7197/api/BlogCardImage/blog-images/${blog.id}`
            );
            return { ...blog, images: imgRes.data || [] };
          } catch {
            return { ...blog, images: [] };
          }
        })
      );
      setBlogs(blogsWithImages);
    } catch (err) {
      console.error("Xəta:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  /* -------------------- Create blog -------------------- */
  const handleModalSubmit = async () => {
    if (!newTitle.trim() || !newDescription.trim()) {
      alert("Zəhmət olmasa bütün xanaları doldurun!");
      return;
    }
    setLoading(true);
    try {
      const newBlog = {
        langs: [{ lang: selectedLang, title: newTitle, description: newDescription }],
        imageUrl: "",
      };
      const response = await axios.post(
        "https://localhost:7197/api/BlogCardStudy",
        newBlog
      );
      setBlogs((prev) => [...prev, response.data]);
      setShowModal(false);
      setNewTitle("");
      setNewDescription("");
      setSelectedLang("az");
    } catch (error) {
      console.error("Xəta:", error);
      alert("Blog əlavə olunarkən xəta baş verdi ❌");
    } finally {
      setLoading(false);
    }
  };

  /* -------------------- Image upload -------------------- */
  const handleImageUpload = async (blogId, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append("BlogCardId", blogId);
    formData.append("File", file);

    setImageLoading(true);
    try {
      await axios.post("https://localhost:7197/api/BlogCardImage/add", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setBlogs((prev) =>
        prev.map((b) =>
          b.id === blogId
            ? {
                ...b,
                images: [...(b.images || []), { imageUrl: `/uploads/blog/${file.name}` }],
              }
            : b
        )
      );
    } catch (err) {
      console.error("Şəkil əlavə olunarkən xəta:", err);
    } finally {
      setImageLoading(false);
    }
  };

  /* -------------------- Edit blog (PUT) -------------------- */
  const openEditModal = (blog) => {
    const view =
      pickLangForView(blog, currentLang) || {
        title: "",
        description: "",
        lang: currentLang,
      };
    setEditBlog(blog);
    setEditLang((view.lang || currentLang).toLowerCase());
    setEditTitle(view.title || "");
    setEditDesc(view.description || "");
    setEditOpen(true);
  };

  const handleEditSave = async () => {
    if (!editBlog) return;
    if (!editTitle.trim() || !editDesc.trim()) {
      alert("Başlıq və təsvir boş ola bilməz.");
      return;
    }
    setSavingEdit(true);
    try {
      const blogId = editBlog.id ?? editBlog.Id;
      const langIdMap = new Map(
        (Array.isArray(editBlog.langs) ? editBlog.langs : []).map((l) => [
          String((l.lang || "").toLowerCase()),
          l.id ?? l.Id ?? 0,
        ])
      );

      let newLangs = [];
      if (Array.isArray(editBlog.langs) && editBlog.langs.length > 0) {
        newLangs = editBlog.langs
          .filter((l) => (l.lang || "").toLowerCase() !== editLang.toLowerCase())
          .map((l) => ({
            id: l.id ?? l.Id ?? 0,
            lang: l.lang,
            title: l.title,
            description: l.description,
          }));
      } else if (editBlog.lang && editBlog.title) {
        if ((editBlog.lang || "").toLowerCase() !== editLang.toLowerCase()) {
          newLangs.push({
            id: 0,
            lang: editBlog.lang,
            title: editBlog.title,
            description: editBlog.description,
          });
        }
      }

      newLangs.push({
        id: langIdMap.get(editLang.toLowerCase()) || 0,
        lang: editLang,
        title: editTitle,
        description: editDesc,
      });

      const payload = { id: blogId, langs: newLangs };
      await axios.put(`https://localhost:7197/api/BlogCardStudy/${blogId}`, payload, {
        headers: { "Content-Type": "application/json" },
      });

      setBlogs((prev) =>
        prev.map((b) => ((b.id ?? b.Id) === blogId ? { ...b, langs: newLangs } : b))
      );
      setEditOpen(false);
    } catch (e) {
      console.error("Edit save error:", e?.response?.data || e.message);
      alert("Yeniləmə zamanı xəta baş verdi ❌");
    } finally {
      setSavingEdit(false);
    }
  };

  /* -------------------- Kompüter kursu (StudyBlogHeadingCard) -------------------- */
  const fetchHeading = async () => {
    try {
      const res = await axios.get("https://localhost:7197/api/StudyBlogHeadingCard");
      const list = Array.isArray(res.data) ? res.data : [];
      const sameLang = list.filter(
        (x) => (x.lang ?? x.Lang ?? "").toLowerCase() === currentLang.toLowerCase()
      );
      const pool = sameLang.length ? sameLang : list;
      const sorted = [...pool].sort(
        (a, b) => (a.id ?? a.Id ?? 0) - (b.id ?? b.Id ?? 0)
      );
      const d = sorted[sorted.length - 1] || {};
      setSec01Copy({
        heading: d.heading ?? d.Heading ?? "",
        subheading: d.subheading ?? d.Subheading ?? "",
      });
      setSec01CopyText(d.text ?? d.Text ?? "");
    } catch (e) {
      console.error("Heading GET (all) xətası:", e);
    }
  };

  const postHeading = async () => {
    try {
      await axios.post("https://localhost:7197/api/StudyBlogHeadingCard", {
        heading: sec01Copy.heading,
        subheading: sec01Copy.subheading,
        text: sec01CopyText,
        lang: currentLang,
      });
      alert("Yadda saxlandı ✅");
    } catch (e) {
      console.error("Heading POST xətası:", e);
      alert("Yadda saxlanılarkən xəta baş verdi ❌");
    }
  };

  const deleteHeadingId1 = async () => {
    if (!confirm("Silinsin? Bu əməliyyat geri qaytarılmır.")) return;
    try {
      await axios.delete("https://localhost:7197/api/StudyBlogHeadingCard/1");
      setSec01Copy({ heading: "", subheading: "" });
      setSec01CopyText("");
      alert("Silindi ✅");
    } catch (e) {
      console.error("Heading DELETE (id=1) xətası:", e);
      alert("Silinərkən xəta baş verdi ❌");
    }
  };

  useEffect(() => {
    if (activeTab === "KOMPÜTER KURSU") {
      fetchHeading();
    }
  }, [activeTab, currentLang]);

  const load = () => {};

  /* -------------------- Render -------------------- */
  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <style>{`
        .field-card{ background:#F5F8FF; border:1px solid #C5DBFE; border-radius:12px; box-shadow:0 1px 2px rgba(38,66,153,.10); }
        .label-bracket{ position:relative; padding-left:16px; color:#025191; font-weight:600; }
        .label-bracket::before{ content:""; position:absolute; left:0; top:50%; width:12px; height:12px; border-left:2px solid #C5DBFE; border-top:2px solid #C5DBFE; border-radius:6px 0 0 0; transform:translateY(-50%); }
      `}</style>

      {/* Başlıq */}
      <div className="flex items-start justify-between pt-4">
        <h1 className="text-[32px] font-semibold text-[#264299]">
          Tədris
          {activeTab && <span className="ml-2 text-[#264299]">{"> "}{activeTab}</span>}
        </h1>

        <div className="flex flex-col items-end gap-2">
          <div className="relative flex items-center gap-2">
            {/* Axtarış */}
            <div className="relative">
              <IconBtn
                title="Axtarış"
                onClick={() => { setOpenSearch((v) => !v); setOpenLang(false); }}
              >
                <Search className="w-4 h-4" />
              </IconBtn>
              {openSearch && (
                <div
                  className="absolute right-0 mt-2 z-20 rounded-xl border shadow bg-white p-2 flex items-center gap-2"
                  style={{ borderColor: "rgba(38,66,153,0.2)" }}
                >
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Axtar..."
                    className="h-9 w-48 rounded-lg border px-3 outline-none"
                    style={{ borderColor: "rgba(38,66,153,0.25)" }}
                  />
                  <button
                    onClick={() => { setOpenSearch(false); load(); }}
                    className="h-9 px-3 rounded-lg text-white"
                    style={{ background: "#264299" }}
                  >
                    Axtar
                  </button>
                </div>
              )}
            </div>

            {/* Dil */}
            <div className="relative">
              <IconBtn
                title="Dil"
                onClick={() => { setOpenLang((v) => !v); setOpenSearch(false); }}
              >
                <Globe2 className="w-4 h-4" />
              </IconBtn>
              {openLang && (
                <div
                  className="absolute right-0 mt-2 z-20 rounded-xl border shadow bg-white p-2"
                  style={{ borderColor: "rgba(38,66,153,0.2)" }}
                >
                  <select
                    value={currentLang}
                    onChange={(e) => { setCurrentLang(e.target.value); setOpenLang(false); }}
                    className="bg-transparent outline-none text-[#264299] text-sm"
                    style={{ fontFamily: '"MadaniArabic-SemiBold", system-ui' }}
                  >
                    {SUPPORTED_LANGS.map((l) => (
                      <option key={l} value={l}>{l.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 gap-3 p-6">
        {ITEMS.map((item) => (
          <Tab
            key={item.label}
            label={item.label}
            active={activeTab === item.label}
            onClick={() =>
              setActiveTab((prev) => (prev === item.label ? "" : item.label))
            }
          />
        ))}
      </div>

      {/* -------- IMPORTANT: Turkish & English pages only -------- */}
      {isTurkish && <AdminTeachTurkish />}
      {isEnglish && <AdminTeachEnglish />}

      {/* -------- All other tabs / default content -------- */}
      {!isTurkish && !isEnglish && (
        <>
          {/* Heading/Subheading (üst form) */}
          <div
            className="mt-4 rounded-[8px] p-4"
            style={{
              background:
                "linear-gradient(293.63deg, rgba(255,255,255,0.6) 29.14%, rgba(197,219,254,0.6) 177.99%)",
              width: 1055,
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <NumberBadge value="01" />
              <span className="text-[18px] text-[#025191]">Heading</span>
            </div>
            <input
              value={sec01.heading}
              onChange={(e) => setSec01({ ...sec01, heading: e.target.value })}
              className="h-11 w-full rounded-xl bg-white border border-[#C5DBFE] px-3 outline-none mb-3"
              placeholder="Təhsil səhayəti burada başlayır"
            />
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[18px] text-[#025191]">Subheading</span>
            </div>
            <input
              value={sec01.subheading}
              onChange={(e) => setSec01({ ...sec01, subheading: e.target.value })}
              className="h-11 w-full rounded-xl bg-white border border-[#C5DBFE] px-3 outline-none"
              placeholder="Harada oxumaq istəsən, biz səninləyik"
            />
            <div className="mt-3">
              <button
                onClick={() => alert("Məlumat saxlanıldı ✅")}
                className="px-4 h-9 rounded-[14px] text-white bg-[#264299]"
              >
                Yadda saxla
              </button>
            </div>
          </div>

          {/* Əlavə et */}
          <div className="flex justify-end">
            <button
              onClick={() => setShowModal(true)}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-[#FFD600] hover:bg-[#ffcd00] text-[#264299] font-semibold rounded-full transition-all"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Əlavə et
            </button>
          </div>

          {/* POTENSİAL TEST */}
          {isTest && <PotentialTest />}

          {/* Blog siyahısı və KOMPÜTER KURSU xüsusi paneli */}
          <section className="w-full flex flex-col gap-6 p-6 bg-[#f5f8ff]">
            {loading ? (
              <p className="text-center text-[#264299]">Yüklənir...</p>
            ) : activeTab === "" ||
              ["SAT", "YÖS", "OLİMPİYADA HAZIRLIĞI", "DİM HAZIRLIĞI"].includes(activeTab) ? (
              blogs
                .filter((item) => {
                  const hasLang =
                    (item.lang &&
                      String(item.lang).toLowerCase() === currentLang.toLowerCase()) ||
                    (Array.isArray(item.langs) &&
                      item.langs.some(
                        (l) => (l.lang || "").toLowerCase() === currentLang.toLowerCase()
                      ));
                  if (!hasLang) return false;

                  if (activeTab) {
                    const view = pickLangForView(item, currentLang);
                    const t = (view?.title || "").toLowerCase();
                    if (
                      ["SAT", "YÖS", "OLİMPİYADA HAZIRLIĞI", "DİM HAZIRLIĞI"].includes(activeTab)
                    ) {
                      if (!t.includes(activeTab.toLowerCase())) return false;
                    }
                  }

                  if (q.trim()) {
                    const view = pickLangForView(item, currentLang) || {};
                    const hay = `${view.title || ""} ${view.description || ""}`.toLowerCase();
                    if (!hay.includes(q.toLowerCase())) return false;
                  }

                  return true;
                })
                .map((item, index) => {
                  const langView = pickLangForView(item, currentLang);
                  return (
                    <div
                      key={item.id || index}
                      className="w-full bg-white shadow-sm rounded-xl p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-[#264299] font-semibold text-[15px]">
                          Blogcard #{index + 1}
                        </p>
                        <img
                          src={editIcon}
                          alt="edit"
                          className="w-4 h-4 opacity-70 hover:opacity-100 cursor-pointer"
                          onClick={() => openEditModal(item)}
                        />
                      </div>

                      <div className="flex gap-4 flex-wrap md:flex-nowrap">
                        <div className="flex-1 flex flex-col gap-2">
                          <p className="font-semibold text-[15px] text-[#264299] bg-[#f5f8ff] p-3 rounded-md">
                            {langView?.title || "Başlıq yoxdur"}
                          </p>
                          <p className="text-[13px] text-[#264299]/80 leading-snug bg-[#f5f8ff] rounded-md p-3 pb-10">
                            {langView?.description || "Təsvir yoxdur"}
                          </p>
                          <span className="text-xs text-blue-500">
                            Dil: {(langView?.lang || currentLang).toUpperCase()}
                          </span>
                        </div>

                        <div
                          className="w-[250px] h-[160px] flex flex-col items-center justify-center bg-[#f5f8ff] rounded-md overflow-hidden border border-[#C5DBFE] gap-1 cursor-pointer"
                          onClick={() =>
                            document.getElementById(`file-input-${item.id}`)?.click()
                          }
                        >
                          {item.images && item.images.length > 0 ? (
                            <img
                              src={`https://localhost:7197${item.images[0].imageUrl}`}
                              alt="Blog şəkli"
                              className="w-[250px] h-[200px] object-cover"
                            />
                          ) : (
                            <span className="text-sm text-[#264299]/70">Şəkil yoxdur</span>
                          )}
                          <input
                            type="file"
                            id={`file-input-${item.id}`}
                            className="hidden"
                            onChange={(e) => handleImageUpload(item.id, e.target.files[0])}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
            ) : activeTab === "KOMPÜTER KURSU" ? (
              <>
                {/* Heading / Subheading / Text */}
                <div
                  className="mt-4 rounded-[8px] p-4 relative"
                  style={{
                    background:
                      "linear-gradient(293.63deg, rgba(255,255,255,0.6) 29.14%, rgba(197,219,254,0.6) 177.99%)",
                    width: 1055,
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="label-bracket text-[18px]">Heading</span>
                  </div>
                  <input
                    value={sec01Copy.heading}
                    onChange={(e) => setSec01Copy({ ...sec01Copy, heading: e.target.value })}
                    className="h-11 w-full rounded-xl bg-white border border-[#C5DBFE] px-3 outline-none mb-4"
                    placeholder="Kompüter Kursu"
                  />

                  <div className="flex items-center gap-2 mb-2">
                    <span className="label-bracket text-[18px]">Subheading</span>
                  </div>
                  <input
                    value={sec01Copy.subheading}
                    onChange={(e) =>
                      setSec01Copy({ ...sec01Copy, subheading: e.target.value })
                    }
                    className="h-11 w-full rounded-xl bg-white border border-[#C5DBFE] px-3 outline-none mb-4"
                    placeholder="Qlobal imkanların qapısını açan keyfiyyətli təhsil"
                  />

                  <div className="flex items-center gap-2 mb-2">
                    <span className="label-bracket text-[18px]">Text</span>
                  </div>
                  <textarea
                    value={sec01CopyText}
                    onChange={(e) => setSec01CopyText(e.target.value)}
                    className="w-full min-h-[120px] rounded-xl bg-white border border-[#C5DBFE] p-3 outline-none"
                    placeholder={`Təhsil dünyası daim inkişaf edir...
• Sıfırdan başlayanlar üçün ideal
• Praktiki yönümlü öyrədirik
• Peşəkar müəllimlər
• Qrup və fərdi imkanlar`}
                  />

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      onClick={async () => { await postHeading(); await fetchHeading(); }}
                      className="px-4 h-9 rounded-[14px] text-white"
                      style={{ background: "#264299" }}
                    >
                      Yadda saxla
                    </button>
                    <button
                      onClick={deleteHeadingId1}
                      className="px-4 h-9 rounded-[14px] text-[#264299] bg-white border border-[#C5DBFE]"
                    >
                      id=1 sil
                    </button>
                  </div>
                </div>

                {/* Prices */}
                <div
                  className="mt-6 rounded-[8px] p-4"
                  style={{
                    background:
                      "linear-gradient(293.63deg, rgba(255,255,255,0.6) 29.14%, rgba(197,219,254,0.6) 177.99%)",
                    width: 1055,
                  }}
                >
                  <div className="field-card p-4 mb-6">
                    <div className="label-bracket text-[18px] mb-2">Fərdi</div>
                    <input
                      value={coursePrice.personal}
                      onChange={(e) =>
                        setCoursePrice((s) => ({ ...s, personal: e.target.value }))
                      }
                      className="h-11 w-full rounded-xl bg-white border border-[#C5DBFE] px-3 outline-none"
                      placeholder="AZN 150/ ay"
                    />
                  </div>

                  <div className="field-card p-4">
                    <div className="label-bracket text-[18px] mb-2">Qrup</div>
                    <input
                      value={coursePrice.group}
                      onChange={(e) =>
                        setCoursePrice((s) => ({ ...s, group: e.target.value }))
                      }
                      className="h-11 w-full rounded-xl bg-white border border-[#C5DBFE] px-3 outline-none"
                      placeholder="AZN 100/ ay"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div />
            )}
          </section>

          {/* Yeni Blog Modal */}
          {showModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-xl w-[400px] shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-[#264299] font-semibold text-lg">Yeni Blog Əlavə Et</h2>
                  <button onClick={() => setShowModal(false)}>
                    <X className="w-5 h-5 text-[#264299]" />
                  </button>
                </div>

                <div className="flex flex-col gap-3 mb-4">
                  <label className="text-sm font-medium text-[#264299]">Dil seç</label>
                  <select
                    value={selectedLang}
                    onChange={(e) => setSelectedLang(e.target.value)}
                    className="border border-[#C5DBFE] rounded-md px-3 py-2 outline-none"
                  >
                    <option value="az">Azərbaycan</option>
                    <option value="en">English</option>
                    <option value="ru">Русский</option>
                    <option value="tr">Türkçe</option>
                  </select>

                  <input
                    type="text"
                    placeholder="Başlıq"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="border border-[#C5DBFE] rounded-md px-3 py-2 outline-none"
                  />
                  <textarea
                    placeholder="Təsvir"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="border border-[#C5DBFE] rounded-md px-3 py-2 outline-none resize-none h-[100px]"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-gray-200 rounded-md text-sm"
                  >
                    Ləğv et
                  </button>
                  <button
                    onClick={() => {
                      if (newTitle.trim() && newDescription.trim()) handleModalSubmit();
                    }}
                    className="px-4 py-2 bg-[#264299] text-white rounded-md text-sm"
                  >
                    Təsdiqlə
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* EDIT MODAL */}
          {editOpen && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-xl w-[460px] shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-[#264299] font-semibold text-lg">Blogu redaktə et</h2>
                  <button onClick={() => setEditOpen(false)}>
                    <X className="w-5 h-5 text-[#264299]" />
                  </button>
                </div>

                <div className="flex flex-col gap-3">
                  <label className="text-sm font-medium text-[#264299]">Dil</label>
                  <select
                    value={editLang}
                    onChange={(e) => setEditLang(e.target.value)}
                    className="border border-[#C5DBFE] rounded-md px-3 py-2 outline-none"
                  >
                    {SUPPORTED_LANGS.map((l) => (
                      <option key={l} value={l}>{l.toUpperCase()}</option>
                    ))}
                  </select>

                  <input
                    type="text"
                    placeholder="Başlıq"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="border border-[#C5DBFE] rounded-md px-3 py-2 outline-none"
                  />
                  <textarea
                    placeholder="Təsvir"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="border border-[#C5DBFE] rounded-md px-3 py-2 outline-none resize-none h-[120px]"
                  />
                </div>

                <div className="flex justify-end gap-2 mt-5">
                  <button
                    onClick={() => setEditOpen(false)}
                    className="px-4 py-2 bg-gray-200 rounded-md text-sm"
                  >
                    Ləğv et
                  </button>
                  <button
                    disabled={savingEdit}
                    onClick={handleEditSave}
                    className="px-4 py-2 bg-[#264299] text-white rounded-md text-sm disabled:opacity-60"
                  >
                    {savingEdit ? "Yadda saxlanılır..." : "Yadda saxla"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminTeaching;

