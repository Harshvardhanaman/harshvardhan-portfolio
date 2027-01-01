import { PhotoGallery } from "@/components/PhotoGallery";
import { SubPageShell } from "@/components/SubPageShell";

export default function CampusPage() {
  return (
    <SubPageShell
      activeRoute="/campus"
      eyebrow="IIT Patna"
      subtitle="Photographs from campus arranged in a balanced editorial spread — keeping every frame in its natural shape."
      title="Campus Life"
    >
      <div className="space-y-16">
        <PhotoGallery
          folder="campus"
          heading="Campus Frames"
          fallbackAlt="IIT Patna campus photograph"
          emptyTitle="New Frames Arriving Soon"
          emptyHint="Campus photographs will appear here shortly."
        />

        <PhotoGallery
          folder="broll"
          heading="Motion Clips"
          fallbackAlt="Campus motion clip"
          hideWhenEmpty
        />
      </div>
    </SubPageShell>
  );
}
