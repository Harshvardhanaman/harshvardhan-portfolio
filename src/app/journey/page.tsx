import { Suspense } from "react";
import { SubPageShell } from "@/components/SubPageShell";
import { BladeStar } from "@/components/BatEmblems";
import { fetchCmsMilestones } from "@/lib/portfolioCms";
import { JOURNEY_CHAPTER_SLOTS } from "@/lib/siteData";

async function JourneyTimeline() {
  const cmsMilestones = await fetchCmsMilestones();

  if (cmsMilestones && cmsMilestones.length > 0) {
    return (
      <div className="border-t border-[var(--line-strong)]">
        {cmsMilestones.map((item) => (
          <article
            key={item.id}
            className="grid grid-cols-1 gap-4 border-b border-[var(--line)] py-9 md:grid-cols-12"
          >
            <div className="inline-flex items-center gap-2.5 font-display text-2xl text-[var(--accent)] md:col-span-2">
              <BladeStar className="h-3.5 w-3.5"/>
              <span>{item.roman}</span>
            </div>
            <div className="md:col-span-4">
              <h2 className="font-display text-3xl uppercase tracking-[0.04em] text-[var(--ink)]">
                {item.phase}
              </h2>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
                {item.date_label}
              </p>
            </div>
            <p className="text-[15px] leading-relaxed text-[var(--ink-muted)] md:col-span-6">
              {item.description}
            </p>
          </article>
        ))}
      </div>
    );
  }

  return (
    <div className="border-t border-[var(--line-strong)]">
      {JOURNEY_CHAPTER_SLOTS.map((item) => (
        <div
          key={item.roman}
          data-cine="row"
          className="grid grid-cols-1 gap-4 border-b border-[var(--line)] py-9 md:grid-cols-12"
        >
          <div className="inline-flex items-center gap-2.5 font-display text-2xl text-[var(--accent)] md:col-span-2">
            <BladeStar className="h-3.5 w-3.5"/>
            <span>{item.roman}</span>
          </div>
          <h2 className="font-display text-3xl uppercase tracking-[0.04em] text-[var(--ink)] md:col-span-4">
            {item.phase}
          </h2>
          <p className="text-[15px] leading-relaxed text-[var(--ink-muted)] md:col-span-6">
            {item.prompt}
          </p>
        </div>
      ))}
    </div>
  );
}

function JourneySkeleton() {
  return (
    <div className="py-12 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)]">
      Loading Timeline...
    </div>
  );
}

export default function JourneyPage() {
  return (
    <SubPageShell activeRoute="/journey" dossierCode="File 04 · Origin Dossier" subtitle="Chronological milestones pulled live from your Harvish Admin Center—no invented dates. Add your verified chapters anytime inside /admin/portfolio?tab=milestones." title="Journey Timeline">
      <Suspense fallback={<JourneySkeleton/>}>
        <JourneyTimeline/>
      </Suspense>
    </SubPageShell>
  );
}
