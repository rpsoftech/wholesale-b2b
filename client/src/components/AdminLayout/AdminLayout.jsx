import { Outlet } from "react-router-dom";
import { createContext, Suspense, useContext, useEffect, useState } from "react";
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
        {/* Faint gold glow, top-right — the only ambient decoration */}
        <div className="pointer-events-none absolute -right-40 -top-40 z-0 h-[32rem] w-[32rem] rounded-full bg-gold-pale/40 blur-3xl" />

        {/* Foreground content */}
        <div className="relative z-10 flex w-full h-full overflow-hidden">
          <Sidebar />
          <div className="flex flex-1 flex-col overflow-hidden min-w-0">
            <Topbar />
            <main className="flex-1 overflow-y-auto px-4 pb-10 pt-4 sm:px-6 lg:px-8 no-scrollbar">
              {/* Page-level loading stays inside the content area so the
                  sidebar and topbar never disappear while a page loads. */}
              <Suspense fallback={<ContentLoader />}>
                <Outlet />
              </Suspense>
            </main>
          </div>
        </div>
      </div>
    </SidebarCtx.Provider>
  );
}

function ContentLoader() {
  return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-gold" />
    </div>
  );
}
