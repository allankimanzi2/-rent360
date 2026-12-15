"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { logout } from "@/app/actions/auth";
import type { SessionUser } from "@/lib/auth/session";

import {
  Building2,
  LayoutDashboard,
  House,
  Users,
  FileText,
  Contact,
  Landmark,
  Wallet,
  Wrench,
  ChartColumn,
  Settings,
  Menu,
  X,
  ArrowUpRight,
  ChevronRight,
  LogOut,
  Receipt,
  ArrowLeftRight,
  History as HistoryIcon,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Properties",
    href: "/dashboard/properties",
    icon: Building2,
  },
  {
    label: "Rental units",
    href: "/dashboard/units",
    icon: House,
  },
  {
    label: "Tenants",
    href: "/dashboard/tenants",
    icon: Users,
  },
  {
    label: "Leases",
    href: "/dashboard/leases",
    icon: FileText,
  },
  {
    label: "Invoices",
    href: "/dashboard/invoices",
    icon: Receipt,
  },
  {
    label: "Agents",
    href: "/dashboard/agents",
    icon: Contact,
  },
  {
    label: "Banking",
    href: "/dashboard/banking",
    icon: Landmark,
  },
  {
    label: "Reconciliation",
    href: "/dashboard/reconciliation",
    icon: ArrowLeftRight,
  },
  {
    label: "Financial Audit",
    href: "/dashboard/financial-audit",
    icon: HistoryIcon,
  },
  {
    label: "Remittances",
    href: "/dashboard/remittances",
    icon: Receipt,
  },
  {
    label: "Expenses",
    href: "/dashboard/expenses",
    icon: Wallet,
  },
  {
    label: "Maintenance",
    href: "/dashboard/maintenance",
    icon: Wrench,
  },
  {
    label: "Reports",
    href: "/dashboard/reports",
    icon: ChartColumn,
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

function isActiveRoute(
  pathname: string,
  href: string
): boolean {
  if (href === "/dashboard") {
    return pathname === href;
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

export default function WorkspaceShell({
  children,
  user,
}: {
  children: ReactNode;
  user: SessionUser;
}) {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);

  const initials =
    user.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toUpperCase())
      .join("") || "R";

  const currentPage =
    navigation.find(item =>
      isActiveRoute(pathname, item.href)
    )?.label ?? "Overview";

  function sidebar() {
    return (
      <div className="flex min-h-full flex-col px-5 py-7">

        {/* Brand identity */}

        <Link
          href="/"
          className="mb-10 flex items-center gap-3 px-3"
        >
          <Building2
            size={27}
            className="text-[#c9edb4]"
          />

          <span className="text-2xl font-bold tracking-tighter text-white">
            rent360.
          </span>
        </Link>

        {/* Current workspace */}

        <div className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-4">

          <p className="text-[10px] uppercase tracking-widest text-white/50">
            Current workspace
          </p>

          <p className="mt-2 break-words text-sm font-semibold text-white">
            {user.workspace_name ?? "Workspace"}
          </p>

          <p className="mt-1 text-xs text-[#c9edb4]">
            Owner workspace
          </p>

        </div>

        {/* Main navigation */}

        <nav aria-label="Workspace navigation">

          <p className="mb-3 px-3 text-[10px] uppercase tracking-[0.2em] text-white/40">
            Portfolio
          </p>

          <div className="space-y-1">

            {navigation.map(item => {
              const Icon = item.icon;

              const active = isActiveRoute(
                pathname,
                item.href
              );

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
                    active
                      ? "bg-[#c9edb4] font-semibold text-[#101c18]"
                      : "text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
                >

                  < Icon
                    size={18}
                    className="shrink-0"
                  />

                  <span className="min-w-0 flex-1">
                    {item.label}
                  </span>

                  {active && (
                    <ChevronRight
                      size={14}
                      className="ml-auto shrink-0"
                    />
                  )}

                </Link>
              );
            })}

          </div>

        </nav>

        {/* Account and footer */}

        <div className="mt-auto pt-10">

          <div className="mb-5 rounded-xl border border-white/10 p-3">

            <div className="mb-4 flex items-center gap-3">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c9edb4] text-xs font-semibold text-[#101c18]">
                {initials}
              </div>

              <div className="min-w-0">

                <p className="truncate text-sm font-medium text-white">
                  {user.name}
                </p>

                <p className="mt-1 truncate text-xs text-white/45">
                  {user.email}
                </p>

              </div>

            </div>

            <form action={logout}>

              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-lg bg-white/5 px-3 py-3 text-xs text-white/70 transition-colors hover:bg-white/10 hover:text-[#c9edb4]"
              >

                <LogOut size={16} />

                Sign out

              </button>

            </form>

          </div>

          <Link
            href="/"
            className="flex items-center justify-between border-t border-white/10 px-3 pt-5 text-sm text-white/60 hover:text-[#c9edb4]"
          >

            Public website

            <ArrowUpRight size={15} />

          </Link>

          <p className="mt-5 px-3 text-[10px] tracking-wider text-white/35">
            RENT360 / DEVELOPMENT
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f3ec] text-[#101c18]">

      {/* Desktop sidebar */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[240px] overflow-y-auto bg-[#101c18] lg:block">

        {sidebar()}

      </aside>

      {/* Mobile navigation */}

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">

          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />

          <aside
            id="mobile-workspace-navigation"
            className="relative h-full w-[280px] overflow-y-auto bg-[#101c18]"
          >

            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-5 text-white"
            >

              <X size={20} />

            </button>

            {sidebar()}

          </aside>

        </div>
      )}

      {/* Main workspace */}

      <div className="min-w-0 lg:pl-[240px]">

        <header className="sticky top-0 z-30 flex min-h-[72px] items-center justify-between gap-4 border-b border-black/5 bg-[#f5f3ec]/95 px-5 backdrop-blur-md md:px-8">

          <div className="flex min-w-0 items-center gap-3">

            <button
              type="button"
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              aria-controls={
                mobileOpen
                  ? "mobile-workspace-navigation"
                  : undefined
              }
              onClick={() => setMobileOpen(true)}
              className="shrink-0 lg:hidden"
            >

              <Menu size={23} />

            </button>

            <div className="flex min-w-0 items-center gap-2 text-sm">

              <span className="hidden text-[#64716a] sm:inline">
                Workspace
              </span>

              <ChevronRight
                size={14}
                className="hidden shrink-0 text-black/30 sm:block"
              />

              <span className="truncate font-semibold">
                {currentPage}
              </span>

            </div>

          </div>

          {/* Header account information */}

          <div className="flex shrink-0 items-center gap-3">

            <span className="hidden rounded-full bg-[#e5eddf] px-3 py-2 text-xs font-medium text-[#36513e] sm:block">
              Demo environment
            </span>

            <Link
              href="/dashboard/settings"
              aria-label="Open account settings"
              title={user.name}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#101c18] text-xs font-semibold text-[#c9edb4] transition-colors hover:bg-[#36513e]"
            >

              {initials}

            </Link>

          </div>

        </header>

        {/* Page content */}

        <div className="mx-auto max-w-[1600px] p-5 md:p-8">

          {children}

        </div>

      </div>

    </div>
  );
}
