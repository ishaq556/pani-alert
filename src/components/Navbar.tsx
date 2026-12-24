"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Droplets,
  LayoutDashboard,
  FileText,
  PhoneCall,
  PlusCircle,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import SyncStatusBadge from "@/components/SyncStatusBadge";

const navLinks = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/helplines", label: "Helplines", icon: PhoneCall },
];

export default function Navbar() {
  const pathname = usePathname();
  const { openReportModal } = useApp();

  const handleReportClick = () => {
    openReportModal();
  };

  return (
    <header className="hidden md:block sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary border border-primary/15 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <Droplets className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-tight text-foreground">
              Paani Alert
            </span>
            <span className="text-[11px] font-medium text-foreground-muted tracking-wide mt-0.5">
              Karachi
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 rounded-xl bg-surface-muted/80 p-1 border border-border/70"
        >
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/" ? pathname === "/" : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white text-primary shadow-xs"
                    : "text-foreground-muted hover:text-foreground hover:bg-white/60"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <SyncStatusBadge />
          <button
            id="navbar-report-issue-btn"
            type="button"
            onClick={handleReportClick}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>Report Issue</span>
          </button>
        </div>
      </div>
    </header>
  );
}
