import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Shield,
  Search,
  Users,
  Key,
  ShieldCheck,
} from "lucide-react";
import { permissionApi } from "../../api/permission";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import RoleDialog from "./RoleDialog.jsx";

export default function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await permissionApi.listRoles({ limit: 100, search });
      setRoles(res.data.items);
      setTotal(res.data.total);
    } catch (e) {
      toast.error(e.message || "Failed to load roles");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (role) => {
    setEditing(role);
    setDialogOpen(true);
  };

  const onSaved = () => {
    setDialogOpen(false);
    load();
  };

  const onDelete = async (role) => {
    if (role.name === "SUPER_ADMIN") return;
    if (role.adminCount > 0) {
      toast.error(
        `Cannot delete: ${role.adminCount} admin(s) assigned to this role`
      );
      return;
    }
    if (!window.confirm(`Delete role "${role.name}"?`)) return;
    setBusyId(role.id);
    try {
      await permissionApi.deleteRole(role.id);
      toast.success("Role deleted");
      load();
    } catch (e) {
      toast.error(e.message || "Delete failed");
    } finally {
      setBusyId(null);
    }
  };

  const totalAdmins = roles.reduce((n, r) => n + (r.adminCount || 0), 0);
  const totalAssignedPerms = roles.reduce(
    (n, r) => n + (r.permissions?.length || 0),
    0
  );

  return (
    <div>
      <PageHeader
        title="Roles"
        subtitle="Assign permissions to roles, then roles to admin staff."
        actions={
          <button
            onClick={openCreate}
            className="admin-active flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800"
          >
            <Plus className="h-4 w-4" /> New Role
          </button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
        <StatCard
          label="Total Roles"
          value={total}
          icon={Shield}
          tone="blue"
        />
        <StatCard
          label="Admins Assigned"
          value={totalAdmins}
          icon={Users}
          tone="emerald"
        />
        <StatCard
          label="Permissions in Use"
          value={totalAssignedPerms}
          icon={Key}
          tone="amber"
        />
      </div>

      {/* Filter */}
      <div className="admin-card rounded-2xl p-3 mb-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles…"
            className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Body */}
      {loading ? (
        <div className="admin-card rounded-2xl flex h-44 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        </div>
      ) : roles.length === 0 ? (
        <div className="admin-card rounded-2xl py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <Shield className="h-6 w-6" />
          </div>
          <div className="mt-3 text-sm font-semibold text-slate-800">
            No roles yet
          </div>
          <div className="text-xs text-slate-500">
            Click <span className="font-medium">New Role</span> to create one.
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map((r) => {
            const isSuper = r.name === "SUPER_ADMIN";
            return (
              <div key={r.id} className="admin-card rounded-2xl p-5 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    {isSuper ? (
                      <ShieldCheck className="h-5 w-5" />
                    ) : (
                      <Shield className="h-5 w-5" />
                    )}
                  </div>
                  {isSuper && (
                    <span className="inline-flex items-center rounded-md border border-amber-400 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-600">
                      System
                    </span>
                  )}
                </div>

                <div className="text-base font-semibold text-slate-800 truncate">
                  {r.name}
                </div>
                <div className="mt-0.5 text-xs text-slate-500 line-clamp-2 min-h-[2.5em]">
                  {r.description || "No description"}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Stat
                    label="Admins"
                    value={r.adminCount}
                    icon={Users}
                  />
                  <Stat
                    label="Permissions"
                    value={isSuper ? "All" : r.permissions.length}
                    icon={Key}
                    tone={isSuper ? "amber" : undefined}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/60">
                  <span className="text-[11px] text-slate-400 font-mono truncate">
                    ID #{r.id}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      title={isSuper ? "System role — read only" : "Edit"}
                      disabled={isSuper}
                      onClick={() => openEdit(r)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white/60 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      title={isSuper ? "Cannot delete system role" : "Delete"}
                      disabled={isSuper || busyId === r.id}
                      onClick={() => onDelete(r)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      {busyId === r.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {dialogOpen && (
        <RoleDialog
          role={editing}
          onClose={() => setDialogOpen(false)}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone }) {
  const toneMap = {
    blue: "bg-blue-100 text-blue-600",
    emerald: "bg-emerald-100 text-emerald-600",
    amber: "bg-amber-100 text-amber-600",
  };
  return (
    <div className="admin-card rounded-2xl p-4 flex items-center gap-3">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl ${toneMap[tone]}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          {label}
        </div>
        <div className="text-xl font-semibold text-slate-800">{value}</div>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon, tone }) {
  return (
    <div className="rounded-lg bg-white/60 p-2 ring-1 ring-white">
      <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <div
        className={`text-sm font-semibold ${
          tone === "amber" ? "text-amber-600" : "text-slate-800"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
