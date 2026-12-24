import Link from "next/link";
import { Droplets } from "lucide-react";
import SyncStatusBadge from "@/components/SyncStatusBadge";

export default function MobileHeader() {
  return (
    <header className="md:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-border">
      <div className="px-4 h-14 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary border border-primary/15">
            <Droplets className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-bold tracking-tight text-foreground">
              Paani Alert
            </span>
            <span className="text-[10px] font-medium text-foreground-muted tracking-wide mt-0.5">
              Karachi
            </span>
          </span>
        </Link>

        <SyncStatusBadge compact />
      </div>
    </header>
  );
}
