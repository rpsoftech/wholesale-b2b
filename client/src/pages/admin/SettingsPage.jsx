import { useEffect, useState } from "react";
import { Loader2, Save, MessageCircle, Globe, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import { siteSettingsApi } from "../../api/siteSettings";

const FIELDS = [
  {
    key: "whatsappAdminNumber",
    label: "WhatsApp number (admin)",
    placeholder: "919876543210",
    description:
      "Country code + number, digits only (e.g. 91 + 10 digits). All bulk enquiries open WhatsApp with this number.",
    icon: MessageCircle,
  },
  {
    key: "businessName",
    label: "Business name",
    placeholder: "RP Gold",
    description: "Shown in outgoing WhatsApp messages and headers.",
    icon: Globe,
  },
  {
    key: "supportEmail",
    label: "Support email",
    placeholder: "support@rpgold.com",
    description: "Visible to retailers on the storefront footer.",
    icon: Mail,
    type: "email",
  },
  {
    key: "supportPhone",
    label: "Support phone",
    placeholder: "+91 98765 43210",
    description: "Tel number for storefront / contact page.",
    icon: Phone,
  },
  {
    key: "adminBaseUrl",
    label: "Admin base URL",
    placeholder: "https://admin.rpgold.com",
    description:
      "Used to build deep links in WhatsApp messages. Leave blank in local dev.",
    icon: Globe,
    type: "url",
  },
];

export default function SettingsPage() {
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    siteSettingsApi
      .getAdmin()
      .then((data) => {
        if (!active) return;
        setForm({
          whatsappAdminNumber: data.whatsappAdminNumber || "",
          businessName: data.businessName || "",
          supportEmail: data.supportEmail || "",
          supportPhone: data.supportPhone || "",
          adminBaseUrl: data.adminBaseUrl || "",
        });
      })
      .catch((err) => toast.error(err?.message || "Could not load settings"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const setField = (key, value) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      // Send only filled fields — server treats undefined as untouched.
      // Empty strings become null to clear the value.
      const patch = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, v.trim() === "" ? null : v.trim()])
      );
      await siteSettingsApi.update(patch);
      toast.success("Settings saved");
    } catch (err) {
      toast.error(err?.message || "Could not save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Site Settings"
        subtitle="Configure WhatsApp routing, brand info and contact details."
        actions={
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="admin-cta inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save changes
          </button>
        }
      />

      <div className="admin-card rounded-xl">
        <div className="px-4 pt-5 pb-3 sm:px-6">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
            Bulk enquiry WhatsApp
          </h3>
        </div>
        <div className="space-y-5 px-4 pb-6 sm:px-6">
          {FIELDS.map((f) => (
            <Field
              key={f.key}
              field={f}
              value={form[f.key] || ""}
              onChange={(v) => setField(f.key, v)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function Field({ field, value, onChange }) {
  const Icon = field.icon;
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-ink">
        <Icon className="h-3.5 w-3.5 text-gold" />
        {field.label}
      </label>
      <input
        type={field.type || "text"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        className="admin-glass w-full rounded-xl px-4 py-3 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none transition focus:ring-2 focus:ring-gold/20"
      />
      {field.description && (
        <p className="mt-1.5 text-xs text-muted-ink">{field.description}</p>
      )}
    </div>
  );
}
