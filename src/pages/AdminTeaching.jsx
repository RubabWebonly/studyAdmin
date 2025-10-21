// src/pages/AdminTeaching.jsx
import { useEffect, useState } from "react";
import { Plus, Search, Globe2, Loader2, X } from "lucide-react";
import arrow from "../assets/RightArrowBlue.png";
import editIcon from "../assets/EditIcon.png";
import axios from "axios";
import AdminTeachTurkish from "./AdminTeachTurkish";
import AdminTeachEnglish from "./AdminTeachEnglish"; // <<< əlavə et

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

const AdminTeaching = () => {
  const [currentLang, setCurrentLang] = useState("az");
  const [q, setQ] = useState("");
  const [openSearch, setOpenSearch] = useState(false);
  const [openLang, setOpenLang] = useState(false);
  const [activeTab, setActiveTab] = useState(ITEMS[0].label);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [selectedLang, setSelectedLang] = useState("az");
  const [sec01, setSec01] = useState({ heading: "", subheading: "" });
  const [imageLoading, setImageLoading] = useState(false);

  // --- Blogları fetch et
  useEffect(() => {
    const fetchBlogs = async () => {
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
    fetchBlogs();
  }, []);

  // --- Blog əlavə et
  const handleModalSubmit = async () => {
    if (!newTitle.trim() || !newDescription.trim()) {
      alert("Zəhmət olmasa bütün xanaları doldurun!");
      return;
    }
    setLoading(true);
    try {
      const newBlog = {
        langs: [
          {
            lang: selectedLang,
            title: newTitle,
            description: newDescription,
          },
        ],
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

  // --- Şəkil upload funksiyası
  const handleImageUpload = async (blogId, file) => {
    const formData = new FormData();
    formData.append("BlogCardId", blogId);
    formData.append("File", file);

    setImageLoading(true);
    try {
      await axios.post("https://localhost:7197/api/BlogCardImage/add", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const updatedBlogs = blogs.map((b) =>
        b.id === blogId
          ? {
              ...b,
              images: [...(b.images || []), { imageUrl: `/uploads/blog/${file.name}` }],
            }
          : b
      );
      setBlogs(updatedBlogs);
    } catch (err) {
      console.error("Şəkil əlavə olunarkən xəta:", err);
    } finally {
      setImageLoading(false);
    }
  };

  const isTurkish = activeTab === "TÜRK DİLİ";
  const isEnglish = activeTab === "İNGİLİS DİLİ";

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      {/* Başlıq */}
      <div className="flex items-start justify-between pt-4">
        <h1 className="text-[32px] font-semibold text-[#264299]">
          Tədris
          {activeTab && (
            <span className="ml-2 text-[#264299]">
              {"> "}
              {activeTab}
            </span>
          )}
        </h1>
        <div className="flex flex-col items-end gap-2">
          <div className="relative flex items-center gap-2">
            <div className="relative">
              <IconBtn
                title="Axtarış"
                onClick={() => {
                  setOpenSearch((v) => !v);
                  setOpenLang(false);
                }}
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
                    onClick={() => setOpenSearch(false)}
                    className="h-9 px-3 rounded-lg text-white"
                    style={{ background: "#264299" }}
                  >
                    Axtar
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <IconBtn
                title="Dil"
                onClick={() => {
                  setOpenLang((v) => !v);
                  setOpenSearch(false);
                }}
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
                    onChange={(e) => {
                      setCurrentLang(e.target.value);
                      setOpenLang(false);
                    }}
                    className="bg-transparent outline-none text-[#264299] text-sm"
                    style={{ fontFamily: '"MadaniArabic-SemiBold", system-ui' }}
                  >
                    {SUPPORTED_LANGS.map((l) => (
                      <option key={l} value={l}>
                        {l.toUpperCase()}
                      </option>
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

      {/* CONTENT seçimi */}
      {isTurkish && <AdminTeachTurkish />}
      {isEnglish && <AdminTeachEnglish />}

      {!isTurkish && !isEnglish && (
        <>
          <div
            className="mt-4 rounded-[8px] p-4"
            style={{
              background:
                "linear-gradient(293.63deg, rgba(255,255,255,0.6) 29.14%, rgba(197,219,254,0.6) 177.99%)",
              width: 1055
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <NumberBadge value="01" />
              <span className="text-[18px] text-[#025191]">Heading</span>
            </div>
            <input
              value={sec01.heading}
              onChange={(e) =>
                setSec01({
                  ...sec01,
                  heading: e.target.value,
                })
              }
              className="h-11 w-full rounded-xl bg-white border border-[#C5DBFE] px-3 outline-none mb-3"
              placeholder="Təhsil səhayəti burada başlayır"
            />
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[18px] text-[#025191]">Subheading</span>
            </div>
            <input
              value={sec01.subheading}
              onChange={(e) =>
                setSec01({
                  ...sec01,
                  subheading: e.target.value,
                })
              }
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

          {/* Əlavə et düyməsi */}
          <div className="flex justify-end">
            <button
              onClick={() => setShowModal(true)}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-[#FFD600] hover:bg-[#ffcd00] text-[#264299] font-semibold rounded-full transition-all"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              Əlavə et
            </button>
          </div>

          {/* Blog Siyahısı */}
          <section className="w-full flex flex-col gap-6 p-6 bg-[#f5f8ff]">
            {loading ? (
              <p className="text-center text-[#264299]">Yüklənir...</p>
            ) : (activeTab === "" ||
                ["SAT", "YÖS", "OLİMPİYADA HAZIRLIĞI", "DİM HAZIRLIĞI"].includes(
                  activeTab
                )) ? (
              blogs
                .filter((item) => {
                  const lang = item.langs?.[0];
                  if (!lang?.title) return false;

                  if (!activeTab) return true;

                  if (
                    ["SAT", "YÖS", "OLİMPİYADA HAZIRLIĞI", "DİM HAZIRLIĞI"].includes(
                      activeTab
                    )
                  ) {
                    return lang.title
                      .toLowerCase()
                      .includes(activeTab.toLowerCase());
                  }

                  return false;
                })
                .map((item, index) => {
                  const lang = item.langs?.[0];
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
                        />
                      </div>

                      <div className="flex gap-4 flex-wrap md:flex-nowrap">
                        <div className="flex-1 flex flex-col gap-2">
                          <p className="font-semibold text-[15px] text-[#264299] bg-[#f5f8ff] p-3 rounded-md">
                            {lang?.title || "Başlıq yoxdur"}
                          </p>
                          <p className="text-[13px] text-[#264299]/80 leading-snug bg-[#f5f8ff] rounded-md p-3 pb-10">
                            {lang?.description || "Təsvir yoxdur"}
                          </p>
                          <span className="text-xs text-blue-500">
                            Dil: {lang?.lang?.toUpperCase()}
                          </span>
                        </div>

                        <div
                          className="w-[250px] h-[160px] flex flex-col items-center justify-center bg-[#f5f8ff] rounded-md overflow-hidden border border-[#C5DBFE] gap-1 cursor-pointer"
                          onClick={() =>
                            document
                              .getElementById(`file-input-${item.id}`)
                              ?.click()
                          }
                        >
                          {item.images && item.images.length > 0 ? (
                            <img
                              src={`https://localhost:7197${item.images[0].imageUrl}`}
                              alt="Blog şəkli"
                              className="w-[250px] h-[200px] object-cover"
                            />
                          ) : (
                            <span className="text-sm text-[#264299]/70">
                              Şəkil yoxdur
                            </span>
                          )}
                          <input
                            type="file"
                            id={`file-input-${item.id}`}
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(item.id, e.target.files[0])
                            }
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
            ) : (
              <div className="text-center text-[#264299] font-semibold text-lg">
                {activeTab}
              </div>
            )}
          </section>

          {/* Modal */}
          {showModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-xl w-[400px] shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-[#264299] font-semibold text-lg">
                    Yeni Blog Əlavə Et
                  </h2>
                  <button onClick={() => setShowModal(false)}>
                    <X className="w-5 h-5 text-[#264299]" />
                  </button>
                </div>

                <div className="flex flex-col gap-3 mb-4">
                  <label className="text-sm font-medium text-[#264299]">
                    Dil seç
                  </label>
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
                      if (newTitle.trim() && newDescription.trim())
                        handleModalSubmit();
                    }}
                    className="px-4 py-2 bg-[#264299] text-white rounded-md text-sm"
                  >
                    Təsdiqlə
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
