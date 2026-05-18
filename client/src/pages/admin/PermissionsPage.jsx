import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Search,
  Loader2,
  Key,
  ShieldAlert,
  ChevronDown,
} from "lucide-react";
import { permissionApi } from "../../api/permission";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";

export default function PermissionsPage() {
  const [grouped, setGrouped] = useState({});
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [openModules, setOpenModules] = useState({});

  useEffect(() => {
    let mounted = true;
    permissionApi
      .listPermissions()
      .then((res) => {
        if (!mounted) return;
        setGrouped(res.data.grouped);
        setTotal(res.data.total);
        const init = {};
        Object.keys(res.data.grouped).forEach((m) => (init[m] = true));
        setOpenModules(init);
      })
      .catch((e) => toast.error(e.message || "Failed to load permissions"))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const term = search.trim().toLowerCase();

  const filtered = Object.entries(grouped).reduce((acc, [module, perms]) => {
    const matches = perms.filter(
      (p) =>
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.label.toLowerCase().includes(term) ||
        module.toLowerCase().includes(term)
    );
    if (matches.length) acc[module] = matches;
    return acc;
  }, {});

  const toggle = (m) =>
    setOpenModules((prev) => ({ ...prev, [m]: !prev[m] }));

  return (
    <div>
      <PageHeader
        title="Permissions"
        subtitle={
          <>
            {total} canonical permissions, seeded from{" "}
            <code className="rounded-md bg-white/60 px-1.5 py-0.5 text-[11px] font-mono text-slate-600 ring-1 ring-white">
              permissionConstants.js
            </code>{" "}
            · Read-only
          </>
        }
      />

      <div className="admin-card rounded-2xl p-3 mb-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search permissions, modules, or codes…"
            className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {loading ? (
        <div className="admin-card rounded-2xl flex h-44 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        </div>
      ) : Object.keys(filtered).length === 0 ? (
        <div className="admin-card rounded-2xl py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="mt-3 text-sm font-semibold text-slate-800">
            No permissions match
          </div>
          <div className="text-xs text-slate-500">
            Try a different search term.
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(filtered).map(([module, perms]) => {
            const open = openModules[module] !== false;
            return (
              <div key={module} className="admin-card rounded-2xl overflow-hidden">
                <button
                  onClick={() => toggle(module)}
                  className="flex w-full items-center justify-between px-4 sm:px-6 py-4 hover:bg-white/40 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                      <Key className="h-4 w-4" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-slate-800">
                        {module}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {perms.length} permission{perms.length === 1 ? "" : "s"}
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${
                      open ? "" : "-rotate-90"
                    }`}
                  />
                </button>

                {open && (
                  <div className="border-t border-white/60">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                      {perms.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-start gap-2.5 px-4 sm:px-6 py-3 border-b border-white/40 last:border-b-0 md:[&:nth-last-child(-n+3)]:border-b-0 md:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r md:border-white/40 hover:bg-white/40 transition"
                        >
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/60 text-blue-500 ring-1 ring-white">
                            <Key className="h-3 w-3" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm text-slate-800 font-medium">
                              {p.label}
                            </div>
                            <code className="text-[10px] text-slate-500 font-mono break-all">
                              {p.name}
                            </code>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
