import { Outlet } from "react-router-dom";
import { createContext, useContext, useEffect, useState } from "react";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";

const SidebarCtx = createContext(null);
export const useSidebar = () => useContext(SidebarCtx);

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <SidebarCtx.Provider value={{ mobileOpen, setMobileOpen }}>
      <div className="relative flex h-screen overflow-hidden admin-bg poppins">
        {/* Gold ambient decorations — soft & diffuse, no hard seams */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
          {/* Top-left amber glow (anchors brand sidebar) */}
          <div className="absolute -top-56 -left-56 h-[44rem] w-[44rem] rounded-full bg-amber-300/14 blur-3xl" />
          {/* Mid-left soft halo behind nav */}
          <div className="absolute top-1/2 -left-40 -translate-y-1/2 h-[32rem] w-[32rem] rounded-full bg-amber-200/10 blur-3xl" />
          {/* Center transition halo so there's no visible seam */}
          <div className="absolute top-1/4 left-1/3 h-[36rem] w-[36rem] rounded-full bg-amber-100/8 blur-3xl" />
          {/* Bottom-right warmth */}
          <div className="absolute -bottom-40 -right-32 h-[32rem] w-[32rem] rounded-full bg-yellow-400/8 blur-3xl" />

          {/* Decorative gold concentric arcs (right side) */}
          <svg
            className="absolute -right-56 top-1/2 -translate-y-1/2 opacity-[0.07]"
            width="780"
            height="780"
            viewBox="0 0 600 600"
            fill="none"
          >
            <defs>
              <radialGradient id="layoutGold" cx="50%" cy="50%" r="50%">
                <stop offset="40%" stopColor="#d4a017" stopOpacity="0" />
                <stop offset="100%" stopColor="#d4a017" stopOpacity="1" />
              </radialGradient>
            </defs>
            <circle cx="300" cy="300" r="290" stroke="url(#layoutGold)" strokeWidth="1.3" />
            <circle cx="300" cy="300" r="230" stroke="url(#layoutGold)" strokeWidth="1.1" />
            <circle cx="300" cy="300" r="170" stroke="url(#layoutGold)" strokeWidth="0.9" />
            <circle cx="300" cy="300" r="110" stroke="url(#layoutGold)" strokeWidth="0.7" />
          </svg>
        </div>

        {/* Foreground content */}
        <div className="relative z-10 flex w-full h-full overflow-hidden">
          <Sidebar />
          <div className="flex flex-1 flex-col overflow-hidden min-w-0">
            <Topbar />
            <main className="flex-1 overflow-y-auto px-4 sm:px-6 pb-8 pt-2 no-scrollbar">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </SidebarCtx.Provider>
  );
}
