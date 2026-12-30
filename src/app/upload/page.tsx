import { SubPageShell } from "@/components/SubPageShell";
import { MediaUploadStudio } from "@/components/MediaUploadStudio";

export default function UploadPage() {
  return (
    <SubPageShell
      activeRoute="/upload"
      dossierCode="Phase 02 · ImageKit Vault"
      title="Media Upload Studio"
      subtitle="Upload optimized WebP photos and short muted B-roll clips straight from your browser to ImageKit (no card required). Protected by your ADMIN_UPLOAD_SECRET until Phase 3 wires the full Neon-backed Admin Center."
    >
      <MediaUploadStudio />
    </SubPageShell>
  );
}
