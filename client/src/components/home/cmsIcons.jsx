import {
  Award,
  Scale,
  Truck,
  ShieldCheck,
  Tag,
  UserPlus,
  LayoutGrid,
  MessageCircle,
  Gem,
  Crown,
  Clock,
  BadgeCheck,
  Calendar,
  Store,
  ScanLine,
  Hammer,
  Coins,
  Mountain,
  Lock,
  MapPin,
  Hand,
  Sparkles,
  Train,
  Car,
  Coffee,
  Phone,
  Mail,
} from "lucide-react";

/** CMS icon names (see ICON_OPTIONS in content/homeContent.js) → lucide icons. */
export const CMS_ICONS = {
  award: Award,
  scale: Scale,
  truck: Truck,
  shield: ShieldCheck,
  tag: Tag,
  "user-plus": UserPlus,
  "layout-grid": LayoutGrid,
  message: MessageCircle,
  gem: Gem,
  crown: Crown,
  clock: Clock,
  "badge-check": BadgeCheck,
  calendar: Calendar,
  store: Store,
  scan: ScanLine,
  hammer: Hammer,
  coins: Coins,
  mountain: Mountain,
  lock: Lock,
  "map-pin": MapPin,
  hand: Hand,
  sparkles: Sparkles,
  train: Train,
  car: Car,
  coffee: Coffee,
  phone: Phone,
  mail: Mail,
};

export const cmsIcon = (name) => CMS_ICONS[name] || Award;

/** Render a CMS icon by name. */
export function CmsIcon({ name, ...props }) {
  const Icon = cmsIcon(name);
  return <Icon {...props} />;
}
