"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { correctDocument, getDocument } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import {
  AlertIcon,
  ArrowLeftIcon,
  CheckIcon,
  DocumentIcon,
  RefreshIcon,
  SlidersIcon,
} from "@/components/Icons";

type DocumentData = Awaited<ReturnType<typeof getDocument>>;

const FIELDS = [
  { key: "invoice_number", label: "Invoice number", type: "text" },
  { key: "invoice_date", label: "Invoice date", type: "text" },
  { key: "supplier_name", label: "Supplier", type: "text" },
  { key: "customer_name", label: "Customer", type: "text" },
  { key: "subtotal", label: "Subtotal", type: "number" },
  { key: "tax", label: "Tax", type: "number" },
  { key: "total", label: "Total", type: "number" },
  { key: "currency", label: "Currency", type: "text" },
] as const;

function display(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function inputValue(value: unknown) {
  if (value === null || value === undefined) return "";
  return String(value);
}

function formatBytes(value: number | null | undefined) {
  if (!value) return null;
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${Math.round(value / 1024)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Inspector({ id }: { id: string }) {
  const [data, setData] = useState<DocumentData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await getDocument(id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load document.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  function startEditing() {
    if (!data) return;
    const extraction = data.extraction ?? {};
    setDraft(
      Object.fromEntries(FIELDS.map((field) => [field.key, inputValue(extraction[field.key])])),
    );
    setSaveError("");
    setSaved(false);
    setEditing(true);
  }

  async function save() {
    if (!data) return;
    const extraction = data.extraction ?? {};
    const fields: Record<string, unknown> = {};

    for (const field of FIELDS) {
      const original = inputValue(extraction[field.key]);
      const next = draft[field.key] ?? "";
      if (next === original) continue;

      if (next.trim() === "") {
        fields[field.key] = null;
      } else if (field.type === "number") {
        const parsed = Number(next);
        if (!Number.isFinite(parsed)) {
          setSaveError(`${field.label} must be a number.`);
          return;
        }
        fields[field.key] = parsed;
      } else {
        fields[field.key] = next.trim();
      }
    }

    if (Object.keys(fields).length === 0) {
      setEditing(false);
      return;
    }

    setSaving(true);
    setSaveError("");
    try {
      await correctDocument(id, fields);
      setEditing(false);
      setSaved(true);
      await load();
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Could not save corrections.");
    } finally {
      setSaving(false);
    }
  }

  if (loading && !data) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-2/3 rounded-lg bg-slate-200" />
        <div className="h-40 rounded-2xl bg-slate-200" />
        <div className="h-28 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <p className="text-sm font-semibold text-rose-800">Could not load document</p>
        <p className="mt-1 text-sm text-rose-700">{error}</p>
        <button
          type="button"
          onClick={load}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
        >
          <RefreshIcon className="size-4" />
          Try again
        </button>
      </div>
    );
  }

  if (!data) return null;

  const extraction = data.extraction ?? {};
  const detected = FIELDS.filter((field) => {
    const value = extraction[field.key];
    return value !== null && value !== undefined && value !== "";
  }).length;
  const issues = data.validation_errors.length;
  const size = formatBytes(data.document.size);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/search"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeftIcon className="size-4" />
          Back to search
        </Link>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <DocumentIcon className="size-5" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-semibold tracking-tight text-slate-950">
                {data.document.filename}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <StatusBadge status={data.document.status} />
                {data.document.content_type && <span>{data.document.content_type}</span>}
                {size && <span>· {size}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:border-slate-400 disabled:opacity-50"
            >
              <RefreshIcon className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              <SlidersIcon className="size-3.5" />
              Correct fields
            </button>
          </div>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckIcon className="size-4" />
          Corrections saved. Validation was re-run on the updated fields.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Fields detected", `${detected} / ${FIELDS.length}`],
          ["Validation issues", issues === 0 ? "None" : String(issues)],
          ["Document status", data.document.status.replaceAll("_", " ")],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              {label}
            </p>
            <p className="mt-1.5 text-lg font-semibold capitalize text-slate-900">{value}</p>
          </div>
        ))}
      </div>

      {editing && (
        <section className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Correct extracted fields</h2>
              <p className="mt-1 text-xs text-slate-500">
                Only changed fields are sent. Saving re-runs validation.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {FIELDS.map((field) => (
              <label key={field.key} className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {field.label}
                </span>
                <input
                  type={field.type === "number" ? "number" : "text"}
                  step={field.type === "number" ? "any" : undefined}
                  value={draft[field.key] ?? ""}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </label>
            ))}
          </div>

          {saveError && (
            <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {saveError}
            </p>
          )}

          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-400"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60"
            >
              {saving && (
                <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              Save corrections
            </button>
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white/85 p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Extracted fields</h2>
          <span className="text-xs text-slate-500">{detected} detected</span>
        </div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FIELDS.map((field) => {
            const value = extraction[field.key];
            const missing = value === null || value === undefined || value === "";
            return (
              <div
                key={field.key}
                className={`rounded-xl border p-3 ${
                  missing
                    ? "border-dashed border-slate-200 bg-slate-50/60"
                    : "border-slate-200 bg-white"
                }`}
              >
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {field.label}
                </dt>
                <dd
                  className={`mt-1 truncate text-sm font-medium ${
                    missing ? "text-slate-400" : "text-slate-800"
                  }`}
                  title={display(value)}
                >
                  {missing ? "Not detected" : display(value)}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/85 p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">Validation</h2>
          {issues === 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              <CheckIcon className="size-3" />
              No issues
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
              <AlertIcon className="size-3" />
              {issues} {issues === 1 ? "issue" : "issues"}
            </span>
          )}
        </div>

        {issues === 0 ? (
          <p className="mt-3 text-sm text-slate-600">
            All required checks passed for the current extraction.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {data.validation_errors.map((issue) => (
              <li
                key={issue.id}
                className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3"
              >
                <span className="w-fit rounded-md bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                  {issue.code}
                </span>
                <span className="text-sm text-amber-900">{issue.message}</span>
                {issue.field && (
                  <span className="text-xs text-amber-700 sm:ml-auto">{issue.field}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="group rounded-2xl border border-slate-200 bg-white/70 p-5">
        <summary className="flex items-center justify-between text-sm font-semibold text-slate-700">
          Raw extraction JSON
          <span className="text-xs font-normal text-slate-400 group-open:hidden">Show</span>
          <span className="hidden text-xs font-normal text-slate-400 group-open:inline">Hide</span>
        </summary>
        <pre className="mt-4 overflow-auto rounded-xl bg-slate-950 p-4 text-xs leading-6 text-slate-100">
          {JSON.stringify(data.extraction, null, 2)}
        </pre>
      </details>
    </div>
  );
}
