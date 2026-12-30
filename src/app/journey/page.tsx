import { SubPageShell } from "@/components/SubPageShell";
import { BladeStar } from "@/components/BatEmblems";
import { JOURNEY_CHAPTER_SLOTS } from "@/lib/siteData";

export default function JourneyPage() {
  return (
    <SubPageShell
      activeRoute="/journey"
      dossierCode="File 04 · Origin Dossier"
      title="Journey Timeline"
      subtitle="Ready to be populated with your exact verified dates, milestones, and stories—nothing is invented here. When we move into Phase 4, I will ask you for each date and detail."
    >
      <div className="border-t border-[var(--line-strong)]">
        {JOURNEY_CHAPTER_SLOTS.map((item) => (
          <div
            key={item.roman}
            data-cine="row"
            className="grid grid-cols-1 gap-4 border-b border-[var(--line)] py-9 md:grid-cols-12"
          >
            <div className="inline-flex items-center gap-2.5 font-display text-xl text-[var(--accent)] md:col-span-2">
              <BladeStar className="h-3.5 w-3.5" />
              <span>{item.roman}</span>
            </div>
            <h2 className="font-display text-2xl uppercase tracking-[0.04em] text-[var(--ink)] md:col-span-4">
              {item.phase}
            </h2>
            <p className="text-[15px] leading-relaxed text-[var(--ink-muted)] md:col-span-6">
              {item.prompt}
            </p>
          </div>
        ))}
      </div>
    </SubPageShell>
  );
}
