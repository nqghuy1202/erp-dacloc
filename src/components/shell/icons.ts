import {
  BellRing, Box, Bug, Building2, CalendarClock, CircleCheckBig, Clock, Cog, Fish, FlaskConical, Gauge, Home, KeyRound, type LucideIcon, Network, Package, QrCode, Route, Ruler,
  Scale, ShieldCheck, Smartphone, SprayCan, Sprout, Stamp, Truck, Users, Warehouse, Waves, Wrench,
} from "lucide-react";

const ICONS = {
  home: Home, fish: Fish, flask: FlaskConical, box: Box, cog: Cog, phone: Smartphone, qr: QrCode, check: CircleCheckBig,
  building: Building2, waves: Waves, warehouse: Warehouse, clock: Clock, network: Network, users: Users, key: KeyRound, stamp: Stamp,
  sprout: Sprout, gauge: Gauge, bellRing: BellRing, calendar: CalendarClock, route: Route, package: Package, truck: Truck, scale: Scale, ruler: Ruler,
  bug: Bug, shield: ShieldCheck, spray: SprayCan, wrench: Wrench,
};
export type NavIcon = keyof typeof ICONS;
export const NAV_ICONS: Record<string, LucideIcon> = ICONS;
