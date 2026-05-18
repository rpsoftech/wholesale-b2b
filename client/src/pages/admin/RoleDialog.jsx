import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Check, Search, Shield } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../components/ui/dialog";
import { permissionApi } from "../../api/permission";

export default function RoleDialog({ role, onClose, onSaved }) {
  const isEdit = Boolean(role);
  const [name, setName] = useState(role?.name || "");
  const [description, setDescription] = useState(role?.description || "");
  const [allPerms, setAllPerms] = useState({});
  const [selected, setSelected] = useState(
    new Set((role?.permissions || []).map((p) => p.id))
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    permissionApi
      .listPermissions()
      .then((res) => setAllPerms(res.data.grouped))
      .catch((e) => toast.error(e.message || "Failed to load permissions"))
      .finally(() => setLoading(false));
  }, []);

  const toggle = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleModule = (perms, allSelected) => {
    setSelected((prev) => {
      const next = new Set(prev);
      perms.forEach((p) => {
        if (allSelected) next.delete(p.id);
        else next.add(p.id);
      });
      return next;
    });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Name is required");
    if (!/^[A-Z][A-Z0-9_]*$/.test(name)) {
      return toast.error("Name must be UPPER_SNAKE_CASE");
    }
    setSaving(true);
    try {
      const permissionIds = Array.from(selected);
      if (isEdit) {
        await permissionApi.updateRole(role.id, { name, description });
        await permissionApi.setRolePermissions(role.id, permissionIds);
        toast.success("Role updated");
      } else {
        await permissionApi.createRole({ name, description, permissionIds });
        toast.success("Role created");
      }
      onSaved();
    } catch (err) {
      if (err.errors) {
        err.errors.forEach((e2) => toast.error(`${e2.path}: ${e2.message}`));
      } else {
        toast.error(err.message || "Save failed");
      }
    } finally {
      setSaving(false);
    }
  };

  const term = filter.trim().toLowerCase();
  const filteredGroups = Object.entries(allPerms).reduce(
    (acc, [m, perms]) => {
      const matches = perms.filter(
        (p) =>
          !term ||
          p.name.toLowerCase().includes(term) ||
          p.label.toLowerCase().includes(term) ||
          m.toLowerCase().includes(term)
      );
      if (matches.length) acc[m] = matches;
      return acc;
    },
    {}
  );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="admin-card !bg-transparent !rounded-2xl border-0 !p-0 !max-w-3xl sm:!max-w-3xl !w-[calc(100vw-2rem)] max-h-[88vh] overflow-hidden poppins">
        <form onSubmit={onSubmit} className="flex h-full max-h-[88vh] flex-col">
          {/* Header */}
          <div className="px-5 sm:px-6 py-5 border-b border-white/60">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="!text-base !font-semibold !text-slate-800 !leading-tight">
                  {isEdit ? `Edit role: ${role.name}` : "Create new role"}
                </DialogTitle>
                <DialogDescription className="!text-xs !text-slate-500 !font-normal mt-0.5">
                  UPPER_SNAKE_CASE name. Pick the permissions this role grants.
                </DialogDescription>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5 no-scrollbar">
            {/* Name / Description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value.toUpperCase())}
                  placeholder="SALES_MANAGER"
                  disabled={saving}
                  autoFocus
                  className="admin-glass mt-1.5 w-full rounded-xl px-4 py-2.5 text-sm font-mono text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Description
                </label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Manages day-to-day enquiries"
                  disabled={saving}
                  className="admin-glass mt-1.5 w-full rounded-xl px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Permissions selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Permissions
                </label>
                <span className="rounded-md bg-blue-500 px-2 py-0.5 text-[11px] font-semibold text-white">
                  {selected.size} selected
                </span>
              </div>

              <div className="relative mb-3">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter permissions…"
                  className="admin-glass w-full rounded-xl py-2 pl-11 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {loading ? (
                <div className="flex h-32 items-center justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                </div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(filteredGroups).map(([module, perms]) => {
                    const selectedCount = perms.filter((p) =>
                      selected.has(p.id)
                    ).length;
                    const allSelected = selectedCount === perms.length;
                    return (
                      <div
                        key={module}
                        className="rounded-xl bg-white/40 ring-1 ring-white/60 overflow-hidden"
                      >
                        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/60">
                          <div className="flex items-center gap-2.5">
                            <span className="text-sm font-semibold text-slate-800">
                              {module}
                            </span>
                            <span className="text-[10px] text-slate-500">
                              {selectedCount}/{perms.length}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleModule(perms, allSelected)}
                            className="text-[11px] font-medium text-blue-600 hover:underline"
                          >
                            {allSelected ? "Clear all" : "Select all"}
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 p-2">
                          {perms.map((p) => {
                            const on = selected.has(p.id);
                            return (
                              <button
                                type="button"
                                key={p.id}
                                onClick={() => toggle(p.id)}
                                className={`flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                                  on
                                    ? "admin-active"
                                    : "hover:bg-white/60"
                                }`}
                              >
                                <span
                                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded transition ${
                                    on
                                      ? "bg-blue-500 text-white"
                                      : "bg-white/80 ring-1 ring-slate-300"
                                  }`}
                                >
                                  {on && <Check className="h-3 w-3" strokeWidth={3} />}
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-xs font-medium text-slate-800">
                                    {p.label}
                                  </span>
                                  <code className="block text-[10px] text-slate-500 font-mono break-all">
                                    {p.name}
                                  </code>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                  {Object.keys(filteredGroups).length === 0 && !loading && (
                    <div className="rounded-xl bg-white/40 p-6 text-center text-sm text-slate-500 ring-1 ring-white/60">
                      No permissions match.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 px-5 sm:px-6 py-4 border-t border-white/60">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="admin-glass rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || loading}
              className="flex items-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isEdit ? (
                "Save changes"
              ) : (
                "Create role"
              )}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
