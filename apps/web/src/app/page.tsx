import Link from "next/link";
import {
  ArrowRightIcon,
  CheckIcon,
  FileSpreadsheetIcon,
  ImageIcon,
  LayersIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UploadIcon,
} from "@/components/Icons";

const FEATURES = [
  {
    icon: LayersIcon,
    title: "Every format in one place",
    body: "Digital PDFs, scanned images, TIFF, spreadsheets, and CSV files go through the same pipeline.",
    detail: "PDF · JPG · PNG · TIFF · XLSX · XLS · CSV",
  },
  {
    icon: ShieldCheckIcon,
    title: "Validation that catches mistakes",
    body: "Missing fields, invalid numbers, totals that do not add up, and duplicate invoices are flagged automatically.",
    detail: "Missing values · arithmetic · duplicates",
  },
  {
    icon: SearchIcon,
    title: "Search that understands meaning",
    body: "Find documents by exact terms, meaning, or a blend of both, then inspect and correct the extracted data.",
    detail: "Keyword · semantic · hybrid",
  },
];

const STEPS = [
  { title: "Upload", body: "Drop a batch of documents or select files." },
  { title: "Extract", body: "Text, OCR, and invoice fields are processed in the background." },
  { title: "Review", body: "Check validation warnings and correct any field." },
  { title: "Find", body: "Search the archive by content, supplier, or meaning." },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-5 sm:px-8">
      <section className="grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700">
            <SparklesIcon className="size-3.5" />
            AI-powered document workspace
          </span>
          <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl sm:leading-[1.08]">
            Turn documents into{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              structured, searchable data
            </span>
            .
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
            Upload invoices and business documents. DocIntel extracts the fields,
            checks them for problems, and makes the whole archive searchable —
            with a human review step when it matters.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-500"
            >
              <UploadIcon className="size-4" />
              Upload documents
            </Link>
            <Link
              href="/search"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-400 hover:text-slate-900"
            >
              <SearchIcon className="size-4" />
              Search archive
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
            {["No setup for reviewers", "Corrections re-run validation", "Works with scanned files"].map(
              (item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <CheckIcon className="size-4 text-emerald-600" />
                  {item}
                </li>
              ),
            )}
          </ul>
        </div>

        <div className="relative">
          <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-indigo-200/40 via-violet-200/30 to-cyan-200/40 blur-2xl" />
          <div className="relative rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-xl shadow-slate-900/5 backdrop-blur">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-600">
                  <FileSpreadsheetIcon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">invoice-2041.pdf</p>
                  <p className="text-xs text-slate-500">Example extraction</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                <span className="size-1.5 rounded-full bg-amber-500" />
                Needs review
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
              {[
                ["Supplier", "Northwind Supplies"],
                ["Invoice date", "2026-11-04"],
                ["Invoice number", "INV-2041"],
                ["Total", "$1,190.00"],
                ["Subtotal", "$1,180.00"],
                ["Tax", "$104.00"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    {label}
                  </dt>
                  <dd className="mt-1 truncate text-sm font-medium text-slate-800">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2.5">
              <p className="text-xs font-medium text-amber-800">
                Total does not match subtotal + tax
              </p>
              <span className="text-xs font-semibold text-amber-700">Review</span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10" aria-labelledby="features-heading">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
            Capabilities
          </p>
          <h2 id="features-heading" className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            A complete document workflow, not just an upload box
          </h2>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body, detail }) => (
            <article
              key={title}
              className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
              <p className="mt-4 font-mono text-[11px] text-slate-400">{detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="py-10" aria-labelledby="workflow-heading">
        <div className="rounded-3xl border border-slate-200 bg-white/70 p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
                How it works
              </p>
              <h2 id="workflow-heading" className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                From upload to answer in four steps
              </h2>
            </div>
            <Link
              href="/upload"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500"
            >
              Start with a document
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative rounded-2xl border border-slate-200 bg-white p-5">
                <span className="grid size-8 place-items-center rounded-lg bg-slate-900 text-xs font-semibold text-white">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 text-sm font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-14">
        <div className="overflow-hidden rounded-3xl bg-slate-900 px-6 py-10 text-white shadow-xl shadow-slate-900/10 sm:px-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Ready to process a document?</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
                Upload a PDF, image, spreadsheet, or CSV. The worker will extract the
                fields and flag anything that needs your attention.
              </p>
            </div>
            <Link
              href="/upload"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              <ImageIcon className="size-4" />
              Upload now
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
