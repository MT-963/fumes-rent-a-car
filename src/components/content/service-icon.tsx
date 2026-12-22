import {
  Baby, CalendarDays, CalendarRange, Car, Clock, Gauge, Headset, Hotel, KeyRound, Languages, MapPin, MessageCircle, Plane, Route, Shield, ShieldCheck, Sparkles, Users, Wallet, Wrench, type LucideIcon,
} from "lucide-react";
import type { SERVICE_ICONS } from "@/lib/content/collections";

const icons: Record<(typeof SERVICE_ICONS)[number], LucideIcon> = {
  plane: Plane, hotel: Hotel, "shield-check": ShieldCheck, shield: Shield, gauge: Gauge, headset: Headset, languages: Languages, wrench: Wrench, "calendar-days": CalendarDays, "calendar-range": CalendarRange,
  car: Car, "map-pin": MapPin, key: KeyRound, baby: Baby, sparkles: Sparkles, wallet: Wallet, clock: Clock, route: Route, users: Users, "message-circle": MessageCircle,
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name as keyof typeof icons] ?? ShieldCheck;
  return <Icon className={className} aria-hidden />;
}
