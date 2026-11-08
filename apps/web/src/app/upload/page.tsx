import Link from "next/link";
import Dropzone from "@/components/Dropzone";
import {
  ArrowLeftIcon,
  CheckIcon,
  FileSpreadsheetIcon,
  ImageIcon,
  LayersIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

const FORMATS = [
  { icon: LayersIcon, label: "PDF", detail: "Text or scanned" },
  { icon: ImageIcon, label: "Images", detail: "JPG, PNG, TIFF" },
  { icon: FileSpreadsheetIcon, label: "Spreadsheets", detail: "XLSX, XLS, CSV" },
];

const CHECKS = [
  "Fields are extracted into a structured record.",
  "Arithmetic and missing-value checks run automatically.",
  "Duplicate invoice numbers are flagged.",
  "You can correct any field and re-run validation.",
];

export default function UploadPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="max-w-2xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeftIcon className="size-4" />
          Back to overview
        </Link>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Upload documents
        </h1>
        <p className="mt-3 text-base leading-7 text-slate-600">
          Add one or more files. Processing runs in the background, and this page
          updates as each document moves from queued to complete.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="self-start rounded-3xl border border-slate-200 bg-white/85 p-5 shadow-sm sm:p-7">
          <Dropzone />
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Supported formats</h2>
            <ul className="mt-4 space-y-3">
              {FORMATS.map(({ icon: Icon, label, detail }) => (
                <li key={label} className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{label}</p>
                    <p className="text-xs text-slate-500">{detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="size-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-indigo-950">What happens next</h2>
            </div>
            <ul className="mt-4 space-y-2.5">
              {CHECKS.map((check) => (
                <li key={check} className="flex gap-2 text-sm leading-6 text-indigo-900/80">
                  <CheckIcon className="mt-1 size-3.5 shrink-0 text-indigo-600" />
                  {check}
                </li>
              ))}
            </ul>
          </section>

          <p className="px-1 text-xs leading-5 text-slate-500">
            Large scanned PDFs can take longer because OCR runs page by page.
            You can leave this page and open the document later from search.
          </p>
        </aside>
      </div>
    </main>
  );
}
