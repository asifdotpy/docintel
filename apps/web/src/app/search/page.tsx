"use client";

import Link from "next/link";
import { useState } from "react";
import { searchDocuments } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import {
  ArrowRightIcon,
  DocumentIcon,
  SearchIcon,
  SlidersIcon,
  SparklesIcon,
} from "@/components/Icons";

type Result = Awaited<ReturnType<typeof searchDocuments>>[number];
type Mode = "keyword" | "semantic" | "hybrid";

const MODES: { value: Mode; label: string; hint: string }[] = [
  { value: "keyword", label: "Keyword", hint: "Exact text" },
  { value: "semantic", label: "Semantic", hint: "Meaning" },
  { value: "hybrid", label: "Hybrid", hint: "Both" },
];

function field(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [mode, setMode] = useState<Mode>("keyword");
  const [supplier, setSupplier] = useState("");
  const [results, setResults] = useState<Result[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function run(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const params: Record<string, string> = { mode };
    if (q.trim()) params.q = q.trim();
    if (supplier.trim()) params.supplier = supplier.trim();
    try {
      const data = await searchDocuments(params);
      setResults(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700">
          <SparklesIcon className="size-3.5" />
          Search the archive
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Find any document
        </h1>
        <p className="mt-3 text-base leading-7 text-slate-600">
          Search extracted fields and filenames with exact terms, semantic meaning,
          or a hybrid of both.
        </p>
      </div>

      <form
        onSubmit={run}
        className="mt-8 rounded-3xl border border-slate-200 bg-white/85 p-5 shadow-sm sm:p-7"
      >
        <div className="grid gap-4 md:grid-cols-[1.4fr_0.8fr]">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Query
            </span>
            <span className="relative mt-1.5 block">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Invoice number, supplier, filename, or a description…"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </span>
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Supplier filter
            </span>
            <input
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              placeholder="Any supplier"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </label>
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <fieldset>
            <legend className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <SlidersIcon className="size-3.5" />
              Search mode
            </legend>
            <div className="mt-2 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              {MODES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setMode(option.value)}
                  aria-pressed={mode === option.value}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    mode === option.value
                      ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {option.label}
                  <span className="ml-1.5 hidden font-normal text-slate-400 sm:inline">
                    {option.hint}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Searching…
              </>
            ) : (
              <>
                <SearchIcon className="size-4" />
                Search
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <section className="mt-8" aria-live="polite">
        {results === null && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
              <SearchIcon className="size-5" />
            </span>
            <p className="mt-4 text-sm font-semibold text-slate-800">
              Start with a query or leave it blank to browse
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
              Keyword mode matches filenames and extracted text. Semantic mode
              finds documents by meaning. Hybrid combines both.
            </p>
          </div>
        )}

        {results !== null && results.length === 0 && !loading && (
          <div className="rounded-2xl border border-slate-200 bg-white/80 px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-800">No documents found</p>
            <p className="mt-1 text-sm text-slate-500">
              Try a different term or switch search mode.
            </p>
          </div>
        )}

        {results !== null && results.length > 0 && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                {results.length} result{results.length === 1 ? "" : "s"}
              </h2>
              <span className="text-xs text-slate-500">
                {MODES.find((option) => option.value === mode)?.label} search
              </span>
            </div>
            <ul className="mt-4 space-y-3">
              {results.map((result) => {
                const extraction = result.extraction ?? {};
                return (
                  <li key={result.id}>
                    <Link
                      href={`/documents/${result.id}`}
                      className="group block rounded-2xl border border-slate-200 bg-white/85 p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600">
                            <DocumentIcon className="size-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {result.filename}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {field(extraction.supplier_name)} ·{" "}
                              {field(extraction.invoice_date)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={result.status} />
                          <ArrowRightIcon className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                        </div>
                      </div>
                      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs sm:grid-cols-4">
                        {[
                          ["Invoice", field(extraction.invoice_number)],
                          ["Total", field(extraction.total)],
                          ["Currency", field(extraction.currency)],
                          [
                            "Score",
                            result.score === null ? "—" : result.score.toFixed(3),
                          ],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                              {label}
                            </dt>
                            <dd className="mt-0.5 truncate font-medium text-slate-700">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </main>
  );
}
