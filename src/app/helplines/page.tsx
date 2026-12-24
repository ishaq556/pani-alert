import type { Metadata } from "next";
import {
  PhoneCall,
  Droplets,
  Ambulance,
  CloudRain,
  Zap,
  HeartPulse,
  ShieldAlert,
  Wrench,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Helplines – Paani Alert",
  description:
    "Verified emergency water, drainage, electricity, and rescue helpline numbers for Karachi residents.",
};

interface Helpline {
  id: string;
  name: string;
  number: string;
  category: string;
  description: string;
  icon: typeof PhoneCall;
  iconWrapperClasses: string;
  badgeClasses: string;
}

const HELPLINES: Helpline[] = [
  {
    id: "kwsb",
    name: "KWSB Complaint / Water Tanker",
    number: "1339",
    category: "Water & Sewerage",
    description:
      "Karachi Water & Sewerage Board helpline for water supply complaints, pipeline leakages, sewerage issues, and official tanker requests.",
    icon: Droplets,
    iconWrapperClasses: "bg-primary-soft text-primary",
    badgeClasses: "bg-primary-soft text-primary border-primary/15",
  },
  {
    id: "rescue-1122",
    name: "Rescue 1122",
    number: "1122",
    category: "Emergency Rescue",
    description:
      "24/7 emergency rescue, ambulance, and disaster response during heavy rains, flooding, or road accidents across Sindh.",
    icon: Ambulance,
    iconWrapperClasses: "bg-status-leakage-bg text-status-leakage",
    badgeClasses:
      "bg-status-leakage-bg text-status-leakage border-status-leakage-border",
  },
  {
    id: "pdma",
    name: "PDMA Sindh",
    number: "1736",
    category: "Rain & Flood",
    description:
      "Provincial Disaster Management Authority control room for monsoon alerts, severe waterlogging, and relief coordination.",
    icon: CloudRain,
    iconWrapperClasses: "bg-status-waterlogging-bg text-status-waterlogging",
    badgeClasses:
      "bg-status-waterlogging-bg text-status-waterlogging border-status-waterlogging-border",
  },
  {
    id: "ke",
    name: "K-Electric Emergency",
    number: "118",
    category: "Power & Safety",
    description:
      "Report fallen wires, sparking poles, electrocution hazards during rain, or power faults affecting water pumping stations.",
    icon: Zap,
    iconWrapperClasses: "bg-status-shortage-bg text-status-shortage",
    badgeClasses:
      "bg-status-shortage-bg text-status-shortage border-status-shortage-border",
  },
  {
    id: "edhi",
    name: "Edhi Foundation",
    number: "115",
    category: "Ambulance",
    description:
      "Nationwide 24/7 ambulance service and emergency humanitarian assistance across all Karachi zones.",
    icon: HeartPulse,
    iconWrapperClasses: "bg-status-available-bg text-status-available",
    badgeClasses:
      "bg-status-available-bg text-status-available border-status-available-border",
  },
  {
    id: "chhipa",
    name: "Chhipa Welfare",
    number: "1020",
    category: "Ambulance",
    description:
      "Rapid emergency ambulance dispatch and public assistance across major Karachi neighborhoods and highways.",
    icon: ShieldAlert,
    iconWrapperClasses: "bg-surface-muted text-foreground",
    badgeClasses: "bg-surface-muted text-foreground-muted border-border",
  },
];

const SAFETY_TIPS = [
  {
    title: "Avoid Standing Water",
    description:
      "Stay clear of electric poles, broken cables, and submerged roads where open manholes may be hidden after rain.",
    icon: AlertTriangle,
    iconWrapperClasses: "bg-status-waterlogging-bg text-status-waterlogging",
  },
  {
    title: "Store Safe Backup Water",
    description:
      "Fill clean, covered drums before scheduled line hours end or heavy monsoon forecasts roll in.",
    icon: Droplets,
    iconWrapperClasses: "bg-primary-soft text-primary",
  },
  {
    title: "Report Leaks Early",
    description:
      "Log broken lines on Paani Alert right away so neighbors can verify and alert KWSB 1339 before pressure drops.",
    icon: Wrench,
    iconWrapperClasses: "bg-status-leakage-bg text-status-leakage",
  },
  {
    title: "Use Official Channels",
    description:
      "Prefer KWSB 1339 for tanker bookings and confirm active neighborhood schedules before paying private suppliers.",
    icon: ShieldCheck,
    iconWrapperClasses: "bg-status-available-bg text-status-available",
  },
];

export default function HelplinesPage() {
  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="flex flex-col gap-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Karachi Helplines &amp; Safety
        </h1>
        <p className="max-w-2xl text-sm text-foreground-muted">
          Quick tap-to-call numbers for water complaints, tanker requests, monsoon emergencies, and ambulance services.
        </p>
      </section>

      {/* Helpline Cards Grid */}
      <section
        aria-label="Emergency and water utility helplines"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {HELPLINES.map(
          ({
            id,
            name,
            number,
            category,
            description,
            icon: Icon,
            iconWrapperClasses,
            badgeClasses,
          }) => (
            <article
              key={id}
              id={`helpline-card-${id}`}
              className="flex flex-col justify-between rounded-2xl bg-surface border border-border p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-200 hover:shadow-md hover:border-slate-300/80"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconWrapperClasses}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>

                  <span
                    className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${badgeClasses}`}
                  >
                    {category}
                  </span>
                </div>

                <h2 className="mt-4 text-base font-semibold tracking-tight text-foreground">
                  {name}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground-muted">
                  {description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-border/80 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium uppercase tracking-wide text-foreground-muted">
                    Dial
                  </span>
                  <span className="text-xl font-bold tracking-tight text-foreground tabular-nums">
                    {number}
                  </span>
                </div>

                <a
                  id={`call-helpline-${id}`}
                  href={`tel:${number}`}
                  aria-label={`Call ${name} at ${number}`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs sm:text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2"
                >
                  <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
              </div>
            </article>
          )
        )}
      </section>

      {/* Monsoon & Water-Saving Tips */}
      <section aria-label="Monsoon and water-saving tips" className="space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Monsoon &amp; Water-Saving Tips
          </h2>
          <p className="mt-1 text-sm text-foreground-muted">
            Practical reminders to stay safe during Karachi rains and stretch household water reserves.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SAFETY_TIPS.map(
            ({ title, description, icon: Icon, iconWrapperClasses }) => (
              <article
                key={title}
                className="rounded-2xl bg-surface border border-border p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconWrapperClasses}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-sm font-semibold tracking-tight text-foreground">
                  {title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-foreground-muted">
                  {description}
                </p>
              </article>
            )
          )}
        </div>
      </section>
    </div>
  );
}
