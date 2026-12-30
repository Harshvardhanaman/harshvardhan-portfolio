import { SubPageShell } from "@/components/SubPageShell";
import { MediaTreeGallery } from "@/components/MediaTreeGallery";

export default function CampusPage() {
  return (
    <SubPageShell
      activeRoute="/campus"
      dossierCode="File 02 · IIT Patna"
      title="Campus Life"
      subtitle="Every photo uploaded into the campus folder in /upload hangs like fruit from this living green tree—keeping each photo's exact natural shape and growing automatically as you add more."
    >
      <div className="space-y-20">
        <MediaTreeGallery
          folder="campus"
          heading="Campus Tree"
          emptyTitle="No Campus Photos Yet"
          emptyHint="Upload your IIT Patna photos into the campus folder inside /upload and this tree will sprout branches and hang them automatically."
        />

        <MediaTreeGallery
          folder="broll"
          heading="Motion Reels"
          hideWhenEmpty
        />
      </div>
    </SubPageShell>
  );
}
