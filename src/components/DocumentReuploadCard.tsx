"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, ExternalLink, AlertCircle } from "lucide-react";
import { StatusStamp } from "./StatusStamp";
import { Spinner } from "./Spinner";
import { DOCUMENT_STATUS_META, formatBytes } from "@/lib/format";
import { DocumentStatus } from "@prisma/client";

interface DocItem {
  id: string;
  label: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  status: DocumentStatus;
  reviewerNote: string | null;
}

export function ClientDocumentsSection({
  applicationId,
  documents,
  readOnly = false,
}: {
  applicationId: string;
  documents: DocItem[];
  readOnly?: boolean;
}) {
  const router = useRouter();
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [newLabel, setNewLabel] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (readOnly && documents.length === 0) {
    return null;
  }

  async function uploadFile(file: File, replaceDocumentId?: string) {
    setError(null);
    setUploadingId(replaceDocumentId || "new");
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (replaceDocumentId) {
        fd.append("replaceDocumentId", replaceDocumentId);
      } else {
        fd.append("label", newLabel.trim() || "Additional Supporting Document");
      }

      const res = await fetch(`/api/applications/${applicationId}/documents`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }
      setNewLabel("");
      router.refresh();
    } catch {
      setError("Network error uploading document.");
    } finally {
      setUploadingId(null);
    }
  }

  return (
    <div className="bg-surface border border-stone-line rounded-[8px] overflow-hidden">
      <div className="px-6 py-4 bg-paper-deep/65 border-b border-stone-line flex items-center justify-between gap-4">
        <h2 className="font-serif text-[22px] tracking-[-0.015em] text-navy">
          Submitted Documentation
        </h2>
        <span className="font-mono text-[12px] text-ink-muted tabular-nums">
          {documents.length} file{documents.length === 1 ? "" : "s"}
        </span>
      </div>

      {error && (
        <div className="mx-6 mt-4 flex items-start gap-2 p-3 rounded-[4px] border border-burgundy/40 bg-burgundy-soft text-burgundy text-[13.5px]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {documents.length === 0 ? (
        <div className="p-6 text-[14px] text-ink-muted">
          No supporting files have been uploaded to this dossier yet. Use the
          uploader below to add your passport photo or identification records.
        </div>
      ) : (
        <ul className="divide-y divide-stone-subtle">
          {documents.map((doc) => {
            const meta = DOCUMENT_STATUS_META[doc.status];
            const needsReupload = doc.status === DocumentStatus.REUPLOAD_REQUIRED;
            return (
              <li key={doc.id} className="p-5 sm:px-6 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-medium text-[15px] text-navy">
                        {doc.label}
                      </span>
                      <StatusStamp label={meta.stamp} tone={meta.tone} />
                    </div>
                    <p className="text-[12.5px] font-mono text-ink-muted truncate">
                      {doc.fileName} · {formatBytes(doc.sizeBytes)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <a
                      href={`/api/documents/${doc.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium border border-stone-line text-navy rounded-[6px] hover:border-navy transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View</span>
                    </a>

                    {!readOnly && (
                      <>
                        <label
                          htmlFor={`reup-${doc.id}`}
                          className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-[6px] cursor-pointer transition-colors ${
                            needsReupload
                              ? "bg-burgundy text-paper hover:bg-burgundy/90"
                              : "border border-stone-line text-navy hover:border-brass hover:bg-brass-soft/50"
                          }`}
                        >
                          {uploadingId === doc.id ? (
                            <Spinner className="w-3.5 h-3.5" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {uploadingId === doc.id
                              ? "Uploading document..."
                              : needsReupload
                              ? "Upload Replacement"
                              : "Replace"}
                          </span>
                        </label>
                        <input
                          id={`reup-${doc.id}`}
                          type="file"
                          accept=".pdf,image/jpeg,image/png,image/webp"
                          disabled={uploadingId !== null}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) uploadFile(f, doc.id);
                          }}
                          className="sr-only"
                        />
                      </>
                    )}
                  </div>
                </div>

                {doc.reviewerNote && (
                  <p className="text-[13.5px] text-burgundy bg-burgundy-soft border border-burgundy/25 rounded-[4px] px-3.5 py-2">
                    <strong>Officer note:</strong> {doc.reviewerNote}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Add Additional Document (only while application is still in review) */}
      {!readOnly && (
        <div className="p-5 sm:px-6 bg-paper border-t border-stone-line flex flex-col sm:flex-row sm:items-center gap-3">
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Document title (e.g., Birth Certificate, Invitation Letter)"
            className="flex-1 min-h-[42px] px-3.5 py-2 bg-surface border border-stone-line rounded-[6px] text-[14px] text-navy"
          />
          <label
            htmlFor="add-extra-doc"
            className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 bg-navy text-paper text-[13.5px] font-medium rounded-[6px] hover:bg-navy-hover cursor-pointer transition-colors shrink-0"
          >
            {uploadingId === "new" ? (
              <Spinner />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>
              {uploadingId === "new" ? "Uploading document..." : "Add Document"}
            </span>
          </label>
          <input
            id="add-extra-doc"
            type="file"
            accept=".pdf,image/jpeg,image/png,image/webp"
            disabled={uploadingId !== null}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadFile(f);
            }}
            className="sr-only"
          />
        </div>
      )}
    </div>
  );
}
