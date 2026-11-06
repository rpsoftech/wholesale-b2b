/**
 * Admin console navigation — rendered by the Sidebar and searched by the
 * topbar's GlobalSearch ("Pages" group).
 */
import {
  LayoutDashboard,
  // Shield, Key — used by the hidden Access Control section
  Store,
  FolderTree,
  Package2,
  SlidersHorizontal,
  Package,
  MessageSquareText,
  Star,
  Images,
  IndianRupee,
  Database,
  FileText,
  Wallet,
  BarChart3,
  Settings,
  LayoutTemplate,
} from "lucide-react";

export const ADMIN_NAV = [
  {
    section: "Main",
    items: [
      { to: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    ],
  },
  {
    section: "Catalogue",
    items: [
      { to: "/admin/products", icon: Package, label: "Products" },
      { to: "/admin/categories", icon: FolderTree, label: "Categories" },
      { to: "/admin/collections", icon: Package2, label: "Collections" },
      { to: "/admin/masters", icon: SlidersHorizontal, label: "Masters" },
      { to: "/admin/media", icon: Images, label: "Media Gallery" },
    ],
  },
  {
    section: "Pricing & Inventory",
    items: [
      // { to: "/admin/rates", icon: IndianRupee, label: "Live Rates" },
      { to: "/admin/erp-sync", icon: Database, label: "ERP Sync" },
    ],
  },
  {
    section: "Storefront",
    items: [
      { to: "/admin/home-cms", icon: LayoutTemplate, label: "Home Page" },
      { to: "/admin/about-cms", icon: LayoutTemplate, label: "About Page" },
      { to: "/admin/contact-cms", icon: LayoutTemplate, label: "Contact Page" },
      { to: "/admin/privacy-cms", icon: FileText, label: "Privacy Policy" },
      { to: "/admin/terms-cms", icon: FileText, label: "Terms of Service" },
      { to: "/admin/refund-cms", icon: FileText, label: "Refund Policy" },
      { to: "/admin/shipping-cms", icon: FileText, label: "Shipping Policy" },
    ],
  },
  {
    section: "Sales Pipeline",
    items: [
      {
        to: "/admin/enquiries",
        icon: MessageSquareText,
        label: "Enquiries",
        // badge is injected dynamically — see SidebarContent
      },
      // { to: "/admin/quotations", icon: FileText, label: "Quotations" },
      {
        to: "/admin/retailers",
        icon: Store,
        label: "Retailers",
        // badge is injected dynamically — see SidebarContent
      },
      { to: "/admin/reviews", icon: Star, label: "Reviews" },
    ],
  },
  // Access Control — hidden for now
  // {
  //   section: "Access Control",
  //   items: [
  //     { to: "/admin/roles", icon: Shield, label: "Roles" },
  //     { to: "/admin/permissions", icon: Key, label: "Permissions" },
  //   ],
  // },
  // {
  //   section: "Finance",
  //   items: [{ to: "/admin/accounting", icon: Wallet, label: "Accounting" }],
  // },
  {
    section: "Insights",
    items: [{ to: "/admin/analytics", icon: BarChart3, label: "Analytics" }],
  },
  {
    section: "Configuration",
    items: [{ to: "/admin/settings", icon: Settings, label: "Settings" }],
  },
];
