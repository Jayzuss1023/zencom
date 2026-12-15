"use client";

import { X } from "lucide-react";
import { Button } from "../../../components/ui/button";

type RosterMember = { name: string; avatarUrl?: string; online: boolean };

type Props = {
  title: string;
  logoUrl: string | null;
  roster?: { anyOnline: boolean; members: RosterMember[] };
};

export function WidgetHeader({ title, logoUrl, roster }: Props) {
  console.log(roster);
  return (
    <header
      className="relative overflow-hidden px-5 pb-5 pt-5"
      style={{ background: "var(--wc-theme)", color: "var(--wc-title)" }}
    >
      {/* Soft depth: a faint top-light sheen + grain-free radial glow that reads
        on top of whatever theme color the workspace has chosen. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-white/8 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-16 size-44 rounded-full bg-white/[0.07] blur-2xl"
      />

      <button
        aria-label="Close chat"
        // onClick={onClose}
        className="absolute right-3.5 top-3.5 z-10 flex size-7 items-center justify-center rounded-full opacity-80 transition hover:bg-white/15 hover:opacity-100"
        style={{ color: "var(--wc-title)" }}
      >
        <X className="size-4" />
      </button>

      <div className="relative flex items-center gap-3">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoUrl}
            alt=""
            className="size-9 rounded-xl bg-white/20 object-contain ring-1 ring-white/25"
          />
        ) : null}
        <h1 className="text-[1.35rem] font-semibold leading-tight tracking-tight">
          {title} Title
        </h1>
      </div>

      {/* {members.length > 0 ? (
        <div className="relative mt-3.5 flex items-center gap-2.5">
          <div className="flex -space-x-2.5">
            {members.slice(0, 5).map((m, i) => (
              <Avatar key={`${m.name}-${i}`} member={m} />
            ))}
          </div>
          <StatusLine anyOnline={anyOnline} status={status} />
        </div>
      ) : (
        <div className="relative mt-2.5">
          <StatusLine anyOnline={anyOnline} status={status} />
        </div>
      )} */}
    </header>
  );
}
