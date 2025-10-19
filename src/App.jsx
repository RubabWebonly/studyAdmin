// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import SideBar from "./common/SideBar";
import AdminHomeIntro from "./pages/AdminHomeIntro";
import AdminCompany from "./pages/AdminCompany";
import AdminStudyAbroad from "./pages/AdminStudyAbroad";
import AdminStudyTurkey from "./pages/AdminStudyTurkey";  // ⬅️ YENİ
import AdminTeaching from "./pages/AdminTeaching"


export default function App() {
  return (
    <div className="h-screen overflow-hidden bg-[#f3f6fb] text-[#0a0a0a]">
      <div className="grid grid-cols-[250px_1fr] h-full">
        <SideBar />
        <main className="h-full overflow-y-auto p-4 md:p-6 lg:p-8">
          <Routes>
            <Route path="/home" element={<AdminHomeIntro />} />
            <Route path="/dashboard" element={<div>Dashboard</div>} />
            <Route path="/company" element={<AdminCompany />} />
            <Route path="/abroad" element={<AdminStudyAbroad />} />
            <Route path="/abroad/turkey" element={<AdminStudyTurkey />} /> {/* ⬅️ YENİ */}
            <Route path="/teaching" element={<AdminTeaching/>} />
            <Route path="/faqs" element={<div>FAQS</div>} />
            <Route path="*" element={<Navigate to="/home" replace />} />

          </Routes>
        </main>
      </div>
    </div>
  );
}
