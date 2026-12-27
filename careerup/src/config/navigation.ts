import { FileText, FolderOpen, LayoutDashboard, MessagesSquare, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const APP_NAV: NavItem[] = [
  { href: "/painel", label: "Painel", icon: LayoutDashboard },
  { href: "/cv", label: "Currículos", icon: FileText },
  { href: "/entrevistas", label: "Entrevistas", icon: MessagesSquare },
  { href: "/recursos", label: "Recursos", icon: FolderOpen },
];
