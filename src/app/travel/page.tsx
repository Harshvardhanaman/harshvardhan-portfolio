import { PhotoGallery } from "@/components/PhotoGallery";
import { SubPageShell } from "@/components/SubPageShell";

export default function TravelPage() {
  return (
    <SubPageShell
      activeRoute="/travel"
      eyebrow="Places & Moments"
      subtitle="Frames collected across different cities and landscapes, displayed cleanly in their original proportions."
      title="Travel"
    >
      <PhotoGallery
        folder="travel"
        heading="Travel Frames"
        fallbackAlt="Travel photograph"
        emptyTitle="New Journeys Arriving Soon"
        emptyHint="Travel photographs will appear here shortly."
      />
    </SubPageShell>
  );
}
