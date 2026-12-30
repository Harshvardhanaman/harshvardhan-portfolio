import { SubPageShell } from "@/components/SubPageShell";
import { BladeStar } from "@/components/BatEmblems";

export default function BlogPage() {
  return (
    <SubPageShell
      activeRoute="/blog"
      dossierCode="File 05 · Dispatches"
      title="Journal & Essays"
      subtitle="Zero fake posts. You noted you will add your blog topics later—Phase 3 connects a clean browser editor inside your private Admin Center, with one-click indexing into Harvish RAG."
    >
      <div data-cine="plate" className="armor-plate py-14 text-center">
        <div className="mx-auto mb-4 flex justify-center text-[var(--accent)]">
          <BladeStar className="h-6 w-6" />
        </div>
        <h2 className="font-display text-2xl uppercase tracking-[0.05em] text-[var(--ink)]">
          Ready for First Dispatch
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-[var(--ink-muted)]">
          When Phase 3 ships, you will be able to write drafts, upload cover photos to Cloudflare
          R2, publish SEO-indexed essays, and sync them straight into Harvish&apos;s memory.
        </p>
      </div>
    </SubPageShell>
  );
}
