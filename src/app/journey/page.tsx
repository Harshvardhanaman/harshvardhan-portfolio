import { Suspense } from "react";
import { SubPageShell } from "@/components/SubPageShell";
import { fetchCmsMilestones } from "@/lib/portfolioCms";
import { JOURNEY_PREVIEW_CHAPTERS } from "@/lib/siteData";

async function JourneyTimeline() {
  const cmsMilestones = await fetchCmsMilestones();

  if (cmsMilestones && cmsMilestones.length > 0) {
    return (
      <div className="plate overflow-hidden rounded-xl" data-cam="mid">
        {cmsMilestones.map((item, idx) => (
          <article
            key={item.id}
            className={`grid grid-cols-1 gap-4 p-6 sm:p-8 md:grid-cols-12 ${
              idx < cmsMilestones.length - 1 ? "border-b border-(--line)" : ""
            }`}
          >
            <div className="space-y-2 md:col-span-3">
              <span className="t-label block text-(--accent)">{item.roman}</span>
              <span className="t-label block text-(--ink-muted)">{item.date_label}</span>
            </div>
            <h2 className="t-heading text-(--ink) md:col-span-4">{item.phase}</h2>
            <p className="t-body text-(--ink-muted) md:col-span-5">{item.description}</p>
          </article>
        ))}
      </div>
    );
  }

  return (
    <div className="plate overflow-hidden rounded-xl" data-cam="mid">
      {JOURNEY_PREVIEW_CHAPTERS.map((item, idx) => (
        <article
          key={item.numeral}
          className={`grid grid-cols-1 gap-4 p-6 sm:p-8 md:grid-cols-12 ${
            idx < JOURNEY_PREVIEW_CHAPTERS.length - 1 ? "border-b border-(--line)" : ""
          }`}
        >
          <span className="t-label text-(--accent) md:col-span-2">{item.numeral}</span>
          <h2 className="t-heading text-(--ink) md:col-span-4">{item.phase}</h2>
          <p className="t-body text-(--ink-muted) md:col-span-6">{item.description}</p>
        </article>
      ))}
    </div>
  );
}

export default function JourneyPage() {
  return (
    <SubPageShell activeRoute="/journey" eyebrow="Timeline" subtitle="Key chapters across education, product engineering, and independent systems work." title="Journey">
      <Suspense
        fallback={
          <div className="t-label py-12 text-center text-(--ink-muted)">Loading timeline</div>
        }
      >
        <JourneyTimeline/>
      </Suspense>
    </SubPageShell>
  );
}
