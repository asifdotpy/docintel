"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { getJob, uploadDocuments } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import {
  ArrowRightIcon,
  CheckIcon,
  DocumentIcon,
  UploadIcon,
  XIcon,
} from "@/components/Icons";

type UploadResult = { document_ids: string[]; job_ids: string[] };

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Dropzone() {
  const [files, setFiles] = useState<File[]>([]);
  const [batch, setBatch] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [jobStatuses, setJobStatuses] = useState<Record<string, string>>({});
  const [jobErrors, setJobErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onDrop = useCallback((accepted: File[]) => {
    setFiles((prev) => [...prev, ...accepted]);
    setError("");
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  useEffect(() => {
    if (!result) return;
    let cancelled = false;

    async function poll() {
      const entries = await Promise.all(
        result!.job_ids.map(async (jobId, index) => {
          const documentId = result!.document_ids[index];
          try {
            const job = await getJob(jobId);
            return { documentId, status: job.status, error: job.error };
          } catch {
            return {
              documentId,
              status: "unreachable",
              error: "Could not read job status.",
            };
          }
        }),
      );
      if (cancelled) return;

      setJobStatuses(
        Object.fromEntries(entries.map((entry) => [entry.documentId, entry.status])),
      );
      setJobErrors(
        Object.fromEntries(
          entries
            .filter((entry) => entry.error)
            .map((entry) => [entry.documentId, entry.error!]),
        ),
      );

      const active = entries.some(
        (entry) => entry.status === "queued" || entry.status === "running",
      );
      if (active) {
        timerRef.current = setTimeout(poll, 1500);
      }
    }

    poll();
    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [result]);

  async function handleUpload() {
    if (files.length === 0) return;
    setIsUploading(true);
    setError("");
    setJobStatuses({});
    setJobErrors({});
    setBatch(files);
    try {
      const res = await uploadDocuments(files);
      setResult(res);
      setFiles([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  }

  function clearFiles() {
    setFiles([]);
    setError("");
  }

  return (
    <div>
      <div
        {...getRootProps()}
        className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
          isDragActive
            ? "border-indigo-500 bg-indigo-50"
            : "border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/40"
        }`}
      >
        <input {...getInputProps()} />
        <span
          className={`grid size-14 place-items-center rounded-2xl transition ${
            isDragActive
              ? "bg-indigo-600 text-white"
              : "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200 group-hover:ring-indigo-200"
          }`}
        >
          <UploadIcon className="size-6" />
        </span>
        <p className="mt-4 text-base font-semibold text-slate-900">
          {isDragActive ? "Drop files here" : "Drag and drop files"}
        </p>
        <p className="mt-1 text-sm text-slate-600">
          or <span className="font-semibold text-indigo-600">browse your device</span>
        </p>
        <p className="mt-4 text-xs text-slate-500">
          PDF, JPG, PNG, TIFF, XLSX, XLS, CSV · multiple files supported
        </p>
      </div>

      {files.length > 0 && (
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-800">
              {files.length} {files.length === 1 ? "file" : "files"} selected
            </p>
            <button
              type="button"
              onClick={clearFiles}
              className="text-xs font-medium text-slate-500 hover:text-rose-600"
            >
              Clear all
            </button>
          </div>
          <ul className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`} className="flex items-center gap-3 px-3 py-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                  <DocumentIcon className="size-4" />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
                  {file.name}
                </span>
                <span className="shrink-0 text-xs text-slate-500">{formatBytes(file.size)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}
                  className="grid size-7 shrink-0 place-items-center rounded-md text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <XIcon className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={handleUpload}
          disabled={files.length === 0 || isUploading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUploading ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Uploading…
            </>
          ) : (
            <>
              <UploadIcon className="size-4" />
              Upload {files.length > 0 ? `${files.length} ${files.length === 1 ? "file" : "files"}` : "files"}
            </>
          )}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {result && (
        <section className="mt-8 border-t border-slate-200 pt-6" aria-live="polite">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Processing status</h2>
            <span className="text-xs text-slate-500">
              {result.document_ids.length} document
              {result.document_ids.length === 1 ? "" : "s"}
            </span>
          </div>
          <ul className="mt-4 space-y-3">
            {result.document_ids.map((id, index) => {
              const status = jobStatuses[id] ?? "queued";
              const finished = status !== "queued" && status !== "running";
              return (
                <li
                  key={id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                        <DocumentIcon className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {batch[index]?.name ?? id}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {finished
                            ? status === "complete"
                              ? "Extraction finished"
                              : "Processing stopped"
                            : "Waiting for the worker…"}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={status} />
                  </div>

                  {jobErrors[id] && (
                    <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                      {jobErrors[id]}
                    </p>
                  )}

                  {finished && status !== "unreachable" && (
                    <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                      <Link
                        href={`/documents/${id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
                      >
                        {status === "complete" ? (
                          <>
                            <CheckIcon className="size-3.5" />
                            Open extracted data
                          </>
                        ) : (
                          "Open document"
                        )}
                        <ArrowRightIcon className="size-3.5" />
                      </Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
