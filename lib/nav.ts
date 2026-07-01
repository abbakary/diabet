import type { Role } from "./types"
import {
  LayoutDashboard,
  Stethoscope,
  Users,
  CalendarDays,
  FileBarChart,
  Settings,
  FileText,
  Pill,
  ClipboardList,
  Bot,
  UserCircle,
  UserCog,
  Activity,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
}

export const navByRole: Record<Role, NavItem[]> = {
  admin: [
    { label: "Dashboard",   href: "/admin",              icon: LayoutDashboard },
    { label: "Users",       href: "/admin/users",         icon: UserCog },
    { label: "Doctors",     href: "/admin/doctors",       icon: Stethoscope },
    { label: "Patients",    href: "/admin/patients",      icon: Users },
    { label: "Appointments",href: "/admin/appointments",  icon: CalendarDays },
    { label: "Reports",     href: "/admin/reports",       icon: FileBarChart },
    { label: "Settings",    href: "/admin/settings",      icon: Settings },
  ],
  doctor: [
    { label: "Dashboard", href: "/doctor", icon: LayoutDashboard },
    { label: "Patients", href: "/doctor/patients", icon: Users },
    { label: "Appointments", href: "/doctor/appointments", icon: CalendarDays },
    { label: "Medical Records", href: "/doctor/records", icon: FileText },
    { label: "Prescriptions", href: "/doctor/prescriptions", icon: Pill },
    { label: "AI Assistant", href: "/doctor/assistant", icon: Bot },
    { label: "My Account", href: "/doctor/account", icon: UserCircle },
  ],
  patient: [
    { label: "Dashboard", href: "/patient", icon: LayoutDashboard },
    { label: "My Appointments", href: "/patient/appointments", icon: CalendarDays },
    { label: "Vitals & Readings", href: "/patient/vitals", icon: Activity },
    { label: "My Records", href: "/patient/records", icon: ClipboardList },
    { label: "Prescriptions", href: "/patient/prescriptions", icon: Pill },
    { label: "AI Assistant", href: "/patient/assistant", icon: Bot },
    { label: "My Account", href: "/patient/account", icon: UserCircle },
  ],
}

export const roleHome: Record<Role, string> = {
  admin: "/admin",
  doctor: "/doctor",
  patient: "/patient",
}

export const roleTitle: Record<Role, string> = {
  admin: "Admin Dashboard",
  doctor: "Doctor Portal",
  patient: "Patient Portal",
}
