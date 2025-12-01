import { useEffect, useState } from "react";
import axios from "axios";
import { Pencil, ChevronRight } from "lucide-react";

/* ----- API BASE ----- */
function normalizeBase(raw){
  const FALLBACK = "https://localhost:7197";
  if(!raw) return FALLBACK;
  const s = String(raw).trim();
  if(/^:\\d+$/.test(s)) return `${window.location.protocol}//${window.location.hostname}${s}`;
  if(/^\/\//.test(s)) return `${window.location.protocol}${s}`;
  if(/^[\w.-]+:\\d+$/.test(s)){
    const port = Number(s.split(":").pop());
    const scheme = port === 443 || port === 7197 ? "https" : "http";
    return `${scheme}://${s}`;
  }
  return s;
}
const API_BASE = normalizeBase(import.meta.env.VITE_API_BASE || import.meta.env.VITE_API);

/* ----- helpers ----- */
const pad = (n)=>String(n).padStart(2,"0");
const secsToHms = (s)=>{const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),c=Math.floor(s%60);return `${pad(h)}:${pad(m)}:${pad(c)}`};
const hmsToSecs = (hms)=>{const p=String(hms).split(":").map(x=>parseInt(x||"0",10));while(p.length<3)p.unshift(0);const[h,m,s]=p;return (isNaN(h)?0:h)*3600+(isNaN(m)?0:m)*60+(isNaN(s)?0:s)};
const sanitize = (dto)=>({
  id: dto.id ?? null,
  title: dto.title ?? "",
  description: dto.description ?? null,
  durationSeconds: Number(dto.durationSeconds)||0,
  isPublished: !!dto.isPublished,
  authorName: dto.authorName ?? null,
  questions: (dto.questions??[]).map(q=>({ id:q.id ?? null, text:q.text ?? "", order:Number(q.order)||0 }))
});

/* ----- API ----- */
const api = {
  list: async ()=> (await axios.get(`${API_BASE}/api/admin/polls`, { params:{ page:1, pageSize:20 } })).data,
  get: async (id)=> (await axios.get(`${API_BASE}/api/admin/polls/${id}`)).data,
  upsert: async (dto)=> (await axios.post(`${API_BASE}/api/admin/polls`, sanitize(dto))).data,
};

export default function AdminPollListAndDetail(){
  const [list,setList] = useState([]);
  const [loadingList,setLoadingList] = useState(true);
  const [sel,setSel] = useState(null); // seçilən poll {id,title,...}
  const [detail,setDetail] = useState(null); // UpsertPollDto
  const [loadingDetail,setLoadingDetail] = useState(false);
  const [saving,setSaving] = useState(false);

  // 1) Siyahını yüklə
  useEffect(()=>{
    (async()=>{
      try{
        const l = await api.list();
        setList(l);
        if(l?.length) setSel(l[0]);
      } finally { setLoadingList(false); }
    })();
  },[]);

  // 2) Seçiləni yüklə (suallarla)
  const fetchDetail = async(id)=>{
    setLoadingDetail(true);
    try{ setDetail(await api.get(id)); }
    finally{ setLoadingDetail(false); }
  };
  useEffect(()=>{ if(sel?.id) fetchDetail(sel.id); },[sel]);

  // 3) Saxla + yenilə (həmişə DB-dən geri oxu ki, sual dərhal görünsün)
  const save = async (dto)=>{
    setSaving(true);
    try{
      const id = await api.upsert(dto);
      await fetchDetail(dto.id || id);
    } finally { setSaving(false); }
  };

  // 4) Add question (bərpa olundu)
  const addQuestion = async ()=>{
    if(!detail) return;
    const next = structuredClone(detail);
    const maxOrder = Math.max(0, ...(next.questions??[]).map(q=>q.order||0));
    next.questions.push({ id:null, text:"", order:maxOrder+1 });
    await save(next);
  };

  // 5) Update fields
  const setDuration = async (hms)=>{ if(!detail) return; const next={...detail, durationSeconds:hmsToSecs(hms)}; setDetail(next); await save(next); };
  const setAuthor = async (v)=>{ if(!detail) return; const next={...detail, authorName:v}; setDetail(next); await save(next); };
  const updateQuestion = (q, patch)=>{
    if(!detail) return;
    const next = structuredClone(detail);
    const idx = next.questions.findIndex(x=>x.id===q.id);
    if(idx===-1) return;
    next.questions[idx] = { ...next.questions[idx], ...patch };
    setDetail(next);
    clearTimeout(updateQuestion._t);
    updateQuestion._t = setTimeout(()=> save(next), 350);
  };

  return (
    <div className="min-h-screen bg-[#F1F6FF] p-6">
      <div className="max-w-[1100px] mx-auto">
        {/* Yuxarı: seçim siyahısı */}
        <div className="mb-4 flex flex-wrap gap-2">
          {loadingList ? (
            <span className="text-[#264299]">Siyahı yüklənir…</span>
          ) : list.length===0 ? (
            <span className="text-[#264299]">Heç bir anket yoxdur</span>
          ) : (
            list.map(p => (
              <button key={p.id} onClick={()=>setSel(p)}
                className={`px-3 h-9 rounded-md border text-sm ${sel?.id===p.id?`bg-[#264299] text-white`:`bg-white text-[#264299]`} border-[rgba(38,66,153,.25)]`}
                title={`Sual sayı: ${p.questionCount}`}
              >{p.title}</button>
            ))
          )}
        </div>

        {/* Seçilən anketin detalları + suallar */}
        {loadingDetail ? (
          <div className="p-6 rounded-2xl bg-white/80 border border-[rgba(38,66,153,.14)]">Detallar yüklənir…</div>
        ) : detail ? (
          <div className="space-y-4">
            {/* Timer & Müəllif & Sual əlavə et */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3">
              <div className="h-[64px] rounded-2xl px-5 flex items-center justify-between text-white" style={{background:"linear-gradient(180deg,#5E84E8 0%, #4B6ED3 100%)"}}>
                <span className="font-medium tracking-wide">TİMER</span>
                <input value={secsToHms(detail.durationSeconds)} onChange={(e)=>setDuration(e.target.value)} className="w-[120px] h-9 rounded-md text-center text-[#0B1E4B] bg-white/90 border border-[rgba(38,66,153,.20)]"/>
              </div>
              <div className="h-[64px] rounded-2xl px-5 flex items-center justify-between text-white" style={{background:"linear-gradient(180deg,#5E84E8 0%, #4B6ED3 100%)"}}>
                <span className="font-medium tracking-wide">MÜƏLLİF</span>
                <input value={detail.authorName ?? ""} onChange={(e)=>setAuthor(e.target.value)} className="w-[160px] h-9 rounded-md text-[#0B1E4B] bg-white/90 border border-[rgba(38,66,153,.20)] px-3" placeholder="Example name"/>
              </div>
              <div className="flex items-stretch">
                <button onClick={addQuestion} className="ml-auto w-full md:w-auto h-[64px] px-5 rounded-2xl text-sm font-medium flex items-center gap-2 shadow-[0_10px_22px_rgba(253,200,0,.35)]" style={{background:"linear-gradient(180deg,#FFD84A 0%, #FDC800 100%)", color:"#0B1E4B"}}>Sual əlavə et <ChevronRight size={18}/></button>
              </div>
            </div>

            {/* Suallar */}
            <div className="space-y-4">
              {detail.questions?.sort((a,b)=>a.order-b.order).map((q, i)=> (
                <div key={q.id||i} className="relative rounded-2xl border border-[rgba(38,66,153,.14)] bg-gradient-to-b from-[#F3F8FF] to-white p-5">
                  <div className="absolute left-3 top-3 grid place-items-center w-8 h-8 rounded-md text-[12px]" style={{background:"#fff", color:"#8AA4E3", border:"1px solid rgba(38,66,153,.20)"}}>{String(i+1).padStart(2,'0')}</div>
                  <div className="ml-10">
                    <div className="text-[13px] text-[#6D87D0] mb-1">Sual</div>
                    <input value={q.text||""} onChange={(e)=>updateQuestion(q, { text:e.target.value })}
                      className="w-full h-[40px] rounded-lg bg-white/90 border border-[rgba(38,66,153,.20)] outline-none px-4 text-[14px] text-[#0B1E4B]" placeholder="Sual mətni"/>
                    <div className="mt-3">
                      <div className="text-[13px] text-[#6D87D0] mb-2">Variantlar</div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-block h-8 px-3 rounded-md text-[12px] grid place-items-center select-none bg-white border border-[rgba(38,66,153,.20)] text-[#264299]">Fərq etməz</span>
                        <span className="inline-block h-8 px-3 rounded-md text-[12px] grid place-items-center select-none bg-white border border-[rgba(38,66,153,.20)] text-[#264299]">Xoşum gəlir</span>
                        <span className="inline-block h-8 px-3 rounded-md text-[12px] grid place-items-center select-none bg-white border border-[rgba(38,66,153,.20)] text-[#264299]">Xoşum gəlmir</span>
                      </div>
                    </div>
                  </div>
                  <div className="absolute right-3 top-3 text-[#6D87D0]"><Pencil size={18}/></div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* status */}
        <span aria-live="polite" className="sr-only">{saving?"Yadda saxlanılır":loadingDetail?"Yüklənir":""}</span>
      </div>
    </div>
  );
}
