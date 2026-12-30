"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  Film,
  Image as ImageIcon,
  Lock,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";

type UploadStatus = "queued" | "signing" | "uploading" | "done" | "error";

interface UploadEntry {
  id: string;
  file: File;
  status: UploadStatus;
  key?: string;
  url?: string;
  error?: string;
}

interface StoredObject {
  fileId: string;
  key: string;
  url: string;
  previewUrl: string;
  size: number;
  width?: number | null;
  height?: number | null;
  lastModified: string;
  isVideo: boolean;
}

const FOLDERS = [
  { value: "portraits", label: "Portraits (Hero Cutout)", liveHref: "/" },
  { value: "campus", label: "IIT Patna Campus (Tree Gallery)", liveHref: "/campus" },
  { value: "travel", label: "Travel Archive (Tree Gallery)", liveHref: "/travel" },
  { value: "projects", label: "Project Visuals & Screenshots", liveHref: "/projects" },
  { value: "broll", label: "Short B-Roll Videos (MP4 / WebM)", liveHref: "/campus" },
] as const;

const SESSION_TOKEN_KEY = "hv-media-upload-token";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaUploadStudio() {
  const [token, setToken] = useState("");
  const [tokenSaved, setTokenSaved] = useState(false);
  const [folder, setFolder] = useState<string>("campus");
  const [uploads, setUploads] = useState<UploadEntry[]>([]);
  const [storedItems, setStoredItems] = useState<StoredObject[]>([]);
  const [listing, setListing] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [globalError, setGlobalError] = useState("");
  const [copiedKey, setCopiedKey] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const activeFolderMeta = FOLDERS.find((f) => f.value === folder) ?? FOLDERS[1];

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const saved = sessionStorage.getItem(SESSION_TOKEN_KEY);
        if (saved) {
          setToken(saved);
          setTokenSaved(true);
        }
      } catch {
        // Ignore storage errors in restricted modes.
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const saveToken = () => {
    const clean = token.trim();
    if (!clean) return;
    setToken(clean);
    setTokenSaved(true);
    setGlobalError("");
    try {
      sessionStorage.setItem(SESSION_TOKEN_KEY, clean);
    } catch {
      // Ignore storage errors.
    }
  };

  const clearToken = () => {
    setToken("");
    setTokenSaved(false);
    setStoredItems([]);
    setConfirmDeleteId(null);
    try {
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const copyText = async (value: string, id: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(id);
      window.setTimeout(() => setCopiedKey(""), 1600);
    } catch {
      // Clipboard fallback ignored.
    }
  };

  const loadLibraryList = useCallback(
    async (targetFolder: string) => {
      if (!token.trim()) return;
      setListing(true);
      setGlobalError("");
      setConfirmDeleteId(null);
      try {
        const res = await fetch("/api/media/list", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-admin-token": token.trim(),
          },
          body: JSON.stringify({ folder: targetFolder }),
        });
        const data = await res.json();
        if (!res.ok) {
          setGlobalError(data.error || "Could not list ImageKit library.");
          return;
        }
        setStoredItems(data.items || []);
      } catch {
        setGlobalError("Network error while listing ImageKit media library.");
      } finally {
        setListing(false);
      }
    },
    [token]
  );

  const handleDelete = async (fileId: string) => {
    if (!token.trim()) return;
    setDeletingId(fileId);
    setGlobalError("");
    try {
      const res = await fetch("/api/media/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": token.trim(),
        },
        body: JSON.stringify({ fileId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGlobalError(data.error || "Could not delete file from ImageKit.");
        return;
      }
      setStoredItems((prev) => prev.filter((item) => item.fileId !== fileId));
      setConfirmDeleteId(null);
    } catch {
      setGlobalError("Network error while deleting file.");
    } finally {
      setDeletingId(null);
    }
  };

  const uploadSingleFile = async (entry: UploadEntry, targetFolder: string) => {
    setUploads((prev) =>
      prev.map((u) => (u.id === entry.id ? { ...u, status: "signing", error: undefined } : u))
    );

    try {
      const signRes = await fetch("/api/media/presign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": token.trim(),
        },
        body: JSON.stringify({
          folder: targetFolder,
          filename: entry.file.name,
          contentType: entry.file.type || "application/octet-stream",
          sizeBytes: entry.file.size,
        }),
      });
      const signData = await signRes.json();
      if (!signRes.ok) {
        throw new Error(signData.error || "Failed to generate ImageKit upload signature.");
      }

      setUploads((prev) =>
        prev.map((u) => (u.id === entry.id ? { ...u, status: "uploading" } : u))
      );

      const formData = new FormData();
      formData.append("file", entry.file);
      formData.append("fileName", signData.fileName);
      formData.append("folder", signData.folder);
      formData.append("useUniqueFileName", "true");
      formData.append("publicKey", signData.publicKey);
      formData.append("token", signData.token);
      formData.append("expire", String(signData.expire));
      formData.append("signature", signData.signature);

      const uploadRes = await fetch(signData.uploadUrl, {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json().catch(() => ({}));
      if (!uploadRes.ok) {
        throw new Error(uploadData.message || `ImageKit upload failed (HTTP ${uploadRes.status}).`);
      }

      setUploads((prev) =>
        prev.map((u) =>
          u.id === entry.id
            ? {
                ...u,
                status: "done",
                key: uploadData.filePath,
                url: uploadData.url,
              }
            : u
        )
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed.";
      setUploads((prev) =>
        prev.map((u) => (u.id === entry.id ? { ...u, status: "error", error: message } : u))
      );
    }
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    if (!token.trim()) {
      setGlobalError("Enter your ADMIN_UPLOAD_SECRET first to unlock uploads.");
      return;
    }

    setGlobalError("");
    const entries: UploadEntry[] = Array.from(fileList).map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      status: "queued",
    }));

    setUploads((prev) => [...entries, ...prev]);

    for (const entry of entries) {
      await uploadSingleFile(entry, folder);
    }

    loadLibraryList(folder);
  };

  return (
    <div className="space-y-10">
      {/* Admin Upload Secret Gate */}
      <section className="armor-plate">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Lock className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="font-display text-2xl tracking-[0.06em] text-[var(--ink)]">
              Vault Access Key
            </h2>
          </div>
          {tokenSaved && (
            <button
              type="button"
              onClick={clearToken}
              className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)] hover:text-[var(--accent)]"
            >
              Lock &amp; Clear
            </button>
          )}
        </div>

        <p className="mt-2 text-[14px] text-[var(--ink-muted)]">
          Stored strictly in this browser tab&apos;s session memory. Phase 3 replaces this with
          your existing Harvish Google Owner Sign-In.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="password"
            value={token}
            onChange={(e) => {
              setToken(e.target.value);
              setTokenSaved(false);
            }}
            placeholder="Paste ADMIN_UPLOAD_SECRET from .env"
            className="flex-1 border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="button"
            onClick={saveToken}
            className="armor-btn-solid cursor-pointer justify-center"
          >
            {tokenSaved ? "Unlocked" : "Unlock Vault"}
          </button>
        </div>
      </section>

      {globalError && (
        <div className="flex items-start gap-3 border border-[var(--accent)]/60 bg-[var(--accent-soft)] px-5 py-4 text-[14px] text-[var(--ink)]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
          <span>{globalError}</span>
        </div>
      )}

      {/* Folder Picker + Direct ImageKit Drop Zone */}
      <section className="armor-plate space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="ik-folder-select"
              className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--ink-muted)]"
            >
              Target Folder in ImageKit
            </label>
            <select
              id="ik-folder-select"
              value={folder}
              onChange={(e) => {
                setFolder(e.target.value);
                if (tokenSaved) loadLibraryList(e.target.value);
              }}
              className="mt-2 w-full max-w-md border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-[14px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            >
              {FOLDERS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href={activeFolderMeta.liveHref} className="armor-btn-outline">
              <span>View Live Page</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent)]" />
            </Link>

            <button
              type="button"
              onClick={() => loadLibraryList(folder)}
              disabled={!tokenSaved || listing}
              className="armor-btn-outline cursor-pointer justify-center disabled:opacity-45"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${listing ? "animate-spin" : ""}`} />
              <span>Refresh Library</span>
            </button>
          </div>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center border border-dashed px-6 py-12 text-center transition-colors ${
            isDragging
              ? "border-[var(--accent)] bg-[var(--accent-soft)]"
              : "border-[var(--line-strong)] bg-[var(--bg-soft)] hover:border-[var(--accent)]"
          }`}
        >
          <UploadCloud className="h-8 w-8 text-[var(--accent)]" />
          <p className="font-display mt-3 text-2xl tracking-[0.06em] text-[var(--ink)]">
            Drop Photos or B-Roll Here
          </p>
          <p className="mt-1.5 text-[13.5px] text-[var(--ink-muted)]">
            Any aspect ratio works (9:16, 16:9, square, wide) · JPG, PNG, WebP, AVIF (up to 20 MB) ·
            MP4 / WebM (up to 50 MB)
          </p>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
            className="hidden"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>

        {/* Active Upload Queue */}
        {uploads.length > 0 && (
          <div className="space-y-2.5 border-t border-[var(--line)] pt-5">
            {uploads.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-[13.5px]"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--ink)]">{item.file.name}</p>
                  <p className="text-[12px] text-[var(--ink-muted)]">
                    {formatBytes(item.file.size)} ·{" "}
                    <span className="uppercase tracking-wider text-[var(--accent)]">
                      {item.status}
                    </span>
                    {item.error ? ` — ${item.error}` : ""}
                  </p>
                </div>

                {item.key && (
                  <button
                    type="button"
                    onClick={() => copyText(item.url || item.key || "", item.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--line)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {copiedKey === item.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Live ImageKit Library Browser (With Delete Controls) */}
      <section className="space-y-5">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
          <h2 className="font-display text-3xl tracking-[0.06em] text-[var(--ink)]">
            Stored in /{folder} ({storedItems.length})
          </h2>
        </div>

        {storedItems.length === 0 ? (
          <p className="text-[14.5px] text-[var(--ink-muted)]">
            Unlock with your secret and click <strong>Refresh Library</strong> to view or delete
            files in <span className="text-[var(--ink)]">/{folder}/</span>.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {storedItems.map((obj) => {
              const isConfirming = confirmDeleteId === obj.fileId;
              const isDeleting = deletingId === obj.fileId;
              return (
                <article key={obj.fileId} className="armor-plate flex flex-col justify-between gap-4">
                  <div>
                    <div className="relative flex min-h-[160px] w-full items-center justify-center overflow-hidden border border-[var(--line)] bg-[var(--bg)]">
                      {obj.previewUrl && !obj.isVideo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={obj.previewUrl}
                          alt={obj.key}
                          loading="lazy"
                          className="block max-h-[260px] h-auto w-full object-contain"
                        />
                      ) : obj.isVideo ? (
                        <Film className="h-8 w-8 text-[var(--accent)]" />
                      ) : (
                        <ImageIcon className="h-8 w-8 text-[var(--ink-faint)]" />
                      )}
                    </div>
                    <p className="mt-3 truncate text-[13px] font-medium text-[var(--ink)]">
                      {obj.key}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
                      {formatBytes(obj.size)}
                      {obj.width && obj.height ? ` · ${obj.width} × ${obj.height}` : ""}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => copyText(obj.key, `k-${obj.fileId}`)}
                        className="flex-1 cursor-pointer border border-[var(--line)] py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
                      >
                        {copiedKey === `k-${obj.fileId}` ? "Copied!" : "Copy Path"}
                      </button>
                      {obj.url && (
                        <button
                          type="button"
                          onClick={() => copyText(obj.url, `u-${obj.fileId}`)}
                          className="flex-1 cursor-pointer border border-[var(--line-strong)] py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#ffffff]"
                        >
                          {copiedKey === `u-${obj.fileId}` ? "Copied!" : "Copy URL"}
                        </button>
                      )}
                    </div>

                    {/* Two-click safe Delete control */}
                    {isConfirming ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDelete(obj.fileId)}
                          className="flex-1 cursor-pointer bg-[var(--accent)] py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#ffffff] disabled:opacity-50"
                        >
                          {isDeleting ? "Deleting..." : "Confirm Delete"}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="cursor-pointer border border-[var(--line)] px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(obj.fileId)}
                        className="flex w-full cursor-pointer items-center justify-center gap-1.5 border border-[var(--line)] py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete File</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
