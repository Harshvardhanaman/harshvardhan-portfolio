import { MediaTreeGallery } from "@/components/MediaTreeGallery";
import { SubPageShell } from "@/components/SubPageShell";

export default function CampusPage() {
  return (
    <SubPageShell activeRoute="/campus" eyebrow="IIT Patna" subtitle="Photographs from campus gathered along a living green canopy — keeping every frame in its natural shape." title="Campus Life">
      <div className="space-y-16">
        <MediaTreeGallery emptyHint="Campus photographs are being curated and will appear across this canopy shortly." emptyTitle="New Frames Arriving Soon" folder="campus" heading="Campus Canopy"/>

        <MediaTreeGallery folder="broll" heading="Motion Clips" hideWhenEmpty/>
      </div>
    </SubPageShell>
  );
}
