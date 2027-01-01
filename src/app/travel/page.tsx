import { MediaTreeGallery } from "@/components/MediaTreeGallery";
import { SubPageShell } from "@/components/SubPageShell";

export default function TravelPage() {
  return (
    <SubPageShell activeRoute="/travel" eyebrow="Places & Moments" subtitle="Frames collected across different cities and landscapes, hanging naturally from a branching canopy." title="Travel">
      <MediaTreeGallery emptyHint="Travel photographs are being curated and will appear across this canopy shortly." emptyTitle="New Journeys Arriving Soon" folder="travel" heading="Travel Canopy"/>
    </SubPageShell>
  );
}
