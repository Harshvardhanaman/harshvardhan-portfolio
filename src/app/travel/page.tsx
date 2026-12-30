import { SubPageShell } from "@/components/SubPageShell";
import { MediaTreeGallery } from "@/components/MediaTreeGallery";

export default function TravelPage() {
  return (
    <SubPageShell
      activeRoute="/travel"
      dossierCode="File 03 · Expeditions"
      title="Travel Archive"
      subtitle="Every travel photograph hangs from its own branch in its exact original proportions—tall, square, or wide—scaling automatically past 20, 50, or 100+ photos with zero blank slots."
    >
      <MediaTreeGallery
        folder="travel"
        heading="Travel Tree"
        emptyTitle="No Travel Photos Yet"
        emptyHint="Upload your travel photos into the travel folder inside /upload and they will hang across this canopy automatically."
      />
    </SubPageShell>
  );
}
