"use client";

import Link from "next/link";
import { useRef, useState, type DragEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  CircleAlert,
  Download,
  FileSpreadsheet,
  FolderPlus,
  Globe,
  Link2,
  Loader2,
  PackageCheck,
  Plus,
  RotateCcw,
  Sparkles,
  Store,
  UploadCloud,
  X,
} from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import {
  MAX_IMPORT_ROWS,
  TEMPLATE_COLUMNS,
  parseCsv,
  prepareRow,
  rowsFromArrays,
  type PreparedRow,
} from "@/lib/import-utils";

type Stage = "idle" | "parsed" | "importing" | "done";

type ImportResult = {
  inserted: number;
  categoriesCreated: string[];
  skipped: { row: number; name: string; reason: string }[];
  total: number;
};

const ACCEPTED = [".csv", ".txt", ".xlsx", ".xls"];

async function parseFile(file: File): Promise<string[][]> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".csv") || lower.endsWith(".txt")) {
    return parseCsv(await file.text());
  }
  // Excel — load SheetJS on demand
  const XLSX = await import("xlsx");
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json<string[]>(sheet, {
    header: 1,
    raw: false,
    defval: "",
  });
}

export function ImportClient() {
  const [stage, setStage] = useState<Stage>("idle");
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<PreparedRow[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // URL Importer State
  const [urlInput, setUrlInput] = useState("");
  const [scraping, setScraping] = useState(false);
  const [scrapedData, setScrapedData] = useState<{
    name: string;
    description: string;
    price: string;
    image: string;
    category: string;
  } | null>(null);
  const [urlMessage, setUrlMessage] = useState<string | null>(null);

  async function handleScrapeUrl(e: React.FormEvent) {
    e.preventDefault();
    if (!urlInput.trim() || scraping) return;

    setScraping(true);
    setUrlMessage(null);
    try {
      const res = await fetch("/api/admin/scrape-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not fetch URL.");

      setScrapedData({
        name: data.title || "Imported Product",
        description: data.description || "High-quality supplier item.",
        price: String(data.price || 2999),
        image: data.image || "",
        category: "electronics",
      });
      setUrlMessage("Product information automatically extracted! Review and click Publish to Store.");
    } catch (err) {
      setUrlMessage(err instanceof Error ? err.message : "Scrape failed.");
    } finally {
      setScraping(false);
    }
  }

  async function handlePublishScrapedProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!scrapedData) return;

    setScraping(true);
    try {
      const singleRow = prepareRow(
        {
          name: scrapedData.name,
          price: scrapedData.price,
          image: scrapedData.image,
          description: scrapedData.description,
          category: scrapedData.category,
        },
        0
      );

      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: [singleRow] }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to list item.");

      setResult({
        inserted: data.inserted || 1,
        categoriesCreated: data.categoriesCreated || [],
        skipped: [],
        total: 1,
      });
      setScrapedData(null);
      setUrlInput("");
      setStage("done");
    } catch (err) {
      setUrlMessage(err instanceof Error ? err.message : "Publishing failed.");
    } finally {
      setScraping(false);
    }
  }

  const validRows = rows.filter((r) => r.errors.length === 0);
  const invalidRows = rows.filter((r) => r.errors.length > 0);
  const newCategories = [
    ...new Set(validRows.map((r) => r.categoryLabel)),
  ];

  async function handleFile(file: File) {
    setParseError(null);
    setImportError(null);
    setResult(null);

    if (!ACCEPTED.some((ext) => file.name.toLowerCase().endsWith(ext))) {
      setParseError("Unsupported file type — upload a .csv, .txt, .xlsx or .xls file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setParseError("File is too large — keep it under 5 MB.");
      return;
    }

    try {
      const grid = await parseFile(file);
      const raw = rowsFromArrays(grid);
      if (raw.length === 0) {
        setParseError(
          'No products found — make sure the first row has headers like "name", "price", "image".'
        );
        return;
      }
      if (raw.length > MAX_IMPORT_ROWS) {
        setParseError(`Too many rows — maximum ${MAX_IMPORT_ROWS} products per file.`);
        return;
      }
      setFileName(file.name);
      setRows(raw.map((r, i) => prepareRow(r, i)));
      setStage("parsed");
    } catch {
      setParseError("Could not read that file. Try the downloadable template below.");
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  }

  async function runImport() {
    setStage("importing");
    setImportError(null);
    try {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: validRows }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Import failed.");
      setResult(data as ImportResult);
      setStage("done");
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Import failed.");
      setStage("parsed");
    }
  }

  function reset() {
    setStage("idle");
    setRows([]);
    setFileName("");
    setResult(null);
    setParseError(null);
    setImportError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-8 md:py-14">
      {/* header */}
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-4 py-1.5 text-[12px] font-extrabold tracking-[0.16em] uppercase shadow-sm">
          <UploadCloud size={14} className="text-clay" />
          Owner tools
        </span>
        <h1 className="font-display mt-4 text-4xl font-semibold tracking-tight md:text-[3.4rem] md:leading-none">
          Bulk Import
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-[16px] text-ink-soft">
          Drop a CSV or Excel file — every product inside gets validated,
          priced, categorized and published to the shop automatically. New
          categories are created on the fly.
        </p>
      </div>

      {/* Smart Supplier Link Importer Card */}
      <div className="mt-8 rounded-[2rem] bg-paper p-6 shadow-soft border-2 border-clay/30 md:p-8">
        <div className="flex items-center gap-2.5 text-clay font-extrabold text-xs uppercase tracking-wider">
          <Sparkles size={16} /> Instant Supplier Link Importer (Markaz / AliExpress / Any URL)
        </div>
        <h2 className="font-display mt-2 text-2xl font-semibold">
          Paste Any Product URL To Auto-Fetch &amp; List
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          Paste a link from Markaz, AliExpress, or any supplier store. Our system will extract the title, price, and images for 1-click publishing.
        </p>

        <form onSubmit={handleScrapeUrl} className="mt-4 flex flex-wrap gap-2">
          <div className="flex h-13 flex-1 min-w-[280px] items-center gap-2 rounded-2xl border border-ink/15 bg-cream px-4 focus-within:border-clay">
            <Link2 size={18} className="text-ink-soft shrink-0" />
            <input
              type="url"
              required
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://markaz.app/product/... or https://aliexpress.com/item/..."
              className="h-full w-full bg-transparent text-[14px] font-semibold outline-none placeholder:text-ink-soft/50"
            />
          </div>
          <button
            type="submit"
            disabled={scraping || !urlInput.trim()}
            className="flex h-13 items-center gap-2 rounded-2xl bg-clay px-6 font-bold text-cream transition-colors hover:bg-clay-deep disabled:opacity-50"
          >
            {scraping ? <Loader2 size={18} className="animate-spin" /> : <Globe size={18} />}
            Auto-Fetch Details
          </button>
        </form>

        {urlMessage && (
          <p className="mt-3 text-xs font-bold text-clay-deep bg-cream p-3 rounded-xl border border-ink/8">
            {urlMessage}
          </p>
        )}

        {/* Scraped Product Preview & 1-Click Publishing Form */}
        {scrapedData && (
          <form
            onSubmit={handlePublishScrapedProduct}
            className="mt-5 rounded-2xl bg-cream-deep/60 p-5 border border-ink/10 space-y-4 text-left"
          >
            <div className="flex items-center justify-between border-b border-ink/8 pb-2">
              <span className="font-display font-semibold text-base text-ink">
                Extracted Product Preview
              </span>
              <span className="text-xs font-bold text-sage-deep bg-sage/20 px-3 py-1 rounded-full">
                Ready to Publish
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Product Title</label>
                <input
                  required
                  value={scrapedData.name}
                  onChange={(e) => setScrapedData((s) => s ? { ...s, name: e.target.value } : null)}
                  className="h-11 w-full rounded-xl border border-ink/10 bg-paper px-3 font-semibold text-sm outline-none focus:border-clay"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Price in PKR (Rs.)</label>
                <input
                  required
                  type="number"
                  value={scrapedData.price}
                  onChange={(e) => setScrapedData((s) => s ? { ...s, price: e.target.value } : null)}
                  className="h-11 w-full rounded-xl border border-ink/10 bg-paper px-3 font-semibold text-sm outline-none focus:border-clay"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Main Image URL</label>
                <input
                  required
                  value={scrapedData.image}
                  onChange={(e) => setScrapedData((s) => s ? { ...s, image: e.target.value } : null)}
                  className="h-11 w-full rounded-xl border border-ink/10 bg-paper px-3 font-semibold text-sm outline-none focus:border-clay"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Category Slug</label>
                <input
                  required
                  value={scrapedData.category}
                  onChange={(e) => setScrapedData((s) => s ? { ...s, category: e.target.value } : null)}
                  className="h-11 w-full rounded-xl border border-ink/10 bg-paper px-3 font-semibold text-sm outline-none focus:border-clay"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Description</label>
              <textarea
                rows={2}
                value={scrapedData.description}
                onChange={(e) => setScrapedData((s) => s ? { ...s, description: e.target.value } : null)}
                className="w-full resize-none rounded-xl border border-ink/10 bg-paper p-3 font-semibold text-sm outline-none focus:border-clay"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={scraping}
                className="h-12 flex-1 rounded-full bg-clay font-bold text-cream text-sm hover:bg-clay-deep transition-colors flex items-center justify-center gap-2"
              >
                {scraping ? <Loader2 size={16} className="animate-spin" /> : <PackageCheck size={18} />}
                Publish Extracted Product to Khoofa Shopping ⭐ Store
              </button>
              <button
                type="button"
                onClick={() => setScrapedData(null)}
                className="h-12 px-6 rounded-full border border-ink/15 font-bold text-sm hover:bg-paper"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* steps */}
      <div className="mx-auto mt-8 flex max-w-2xl items-center justify-center gap-2 text-[12.5px] font-extrabold">
        {["Upload file", "Preview & validate", "Publish"].map((s, i) => {
          const active =
            (i === 0 && stage === "idle") ||
            (i === 1 && (stage === "parsed" || stage === "importing")) ||
            (i === 2 && stage === "done");
          return (
            <div key={s} className="flex items-center gap-2">
              <span
                className={cn(
                  "flex h-7 min-w-7 items-center justify-center rounded-full px-2 transition-colors",
                  active ? "bg-clay text-cream" : "bg-cream-deep text-ink-soft"
                )}
              >
                {i + 1}
              </span>
              <span className={active ? "text-ink" : "text-ink-soft"}>{s}</span>
              {i < 2 && <span className="mx-1 h-px w-6 bg-ink/15 sm:w-10" />}
            </div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* ————— STAGE: idle / dropzone ————— */}
        {stage === "idle" && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <button
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              className={cn(
                "texture-grid mt-8 flex w-full flex-col items-center justify-center rounded-[2rem] border-[3px] border-dashed px-6 py-16 text-center transition-all duration-300 md:py-20",
                dragOver
                  ? "scale-[1.01] border-clay bg-rose/20"
                  : "border-ink/15 bg-paper hover:border-clay/50 hover:bg-cream-deep/50"
              )}
            >
              <motion.span
                animate={dragOver ? { scale: 1.15, rotate: -6 } : { scale: 1 }}
                className="flex h-20 w-20 items-center justify-center rounded-full bg-clay text-cream shadow-lift"
              >
                <FileSpreadsheet size={34} />
              </motion.span>
              <span className="font-display mt-5 text-2xl font-semibold md:text-3xl">
                {dragOver ? "Drop it right here!" : "Drag & drop your file here"}
              </span>
              <span className="mt-2 text-[15px] font-semibold text-ink-soft">
                or <span className="text-clay underline underline-offset-4">browse your computer</span>
              </span>
              <span className="mt-4 flex flex-wrap justify-center gap-2">
                {ACCEPTED.map((ext) => (
                  <span
                    key={ext}
                    className="rounded-full bg-cream-deep px-3 py-1 text-[12px] font-extrabold text-ink-soft"
                  >
                    {ext}
                  </span>
                ))}
              </span>
            </button>

            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED.join(",")}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFile(f);
              }}
            />

            {parseError && (
              <p className="mt-4 flex items-center gap-2 rounded-2xl bg-rose/30 px-5 py-3.5 text-[14px] font-bold text-clay-deep">
                <CircleAlert size={17} className="shrink-0" />
                {parseError}
              </p>
            )}

            {/* template + column guide */}
            <div className="mt-8 grid gap-4 md:grid-cols-[1fr_1.2fr]">
              <div className="rounded-[1.75rem] bg-paper p-6 shadow-soft">
                <h3 className="font-display flex items-center gap-2 text-xl font-semibold">
                  <Download size={18} className="text-sage-deep" />
                  Start from the template
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                  A ready-made spreadsheet with 4 example products and every
                  supported column. Edit it in Excel or Google Sheets, export as
                  CSV, then upload.
                </p>
                <a
                  href="/templates/products-template.csv"
                  download
                  className="mt-4 flex h-12 w-fit items-center gap-2 rounded-full bg-ink px-6 text-[14.5px] font-bold text-cream transition-colors hover:bg-clay"
                >
                  <Download size={16} />
                  Download template.csv
                </a>
              </div>

              <div className="rounded-[1.75rem] bg-paper p-6 shadow-soft">
                <h3 className="font-display text-xl font-semibold">
                  Supported columns
                </h3>
                <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                  {TEMPLATE_COLUMNS.map((c) => (
                    <li key={c.key} className="text-[13px] leading-snug">
                      <span className="font-mono font-extrabold text-clay-deep">
                        {c.key}
                      </span>
                      {c.required && (
                        <span className="ml-1 rounded bg-rose/40 px-1 py-0.5 text-[10px] font-extrabold text-clay-deep">
                          REQ
                        </span>
                      )}
                      <span className="block text-ink-soft">{c.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}

        {/* ————— STAGE: preview ————— */}
        {(stage === "parsed" || stage === "importing") && (
          <motion.div
            key="parsed"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="mt-8 rounded-[1.75rem] bg-paper p-6 shadow-soft md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage/20 text-sage-deep">
                    <FileSpreadsheet size={22} />
                  </span>
                  <div>
                    <p className="font-display text-xl font-semibold">{fileName}</p>
                    <p className="text-[13px] font-bold text-ink-soft">
                      {rows.length} products found ·{" "}
                      <span className="text-sage-deep">{validRows.length} valid</span>
                      {invalidRows.length > 0 && (
                        <span className="text-clay-deep">
                          {" "}
                          · {invalidRows.length} need fixing
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  onClick={reset}
                  className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-ink-soft underline-offset-4 hover:text-clay hover:underline"
                >
                  <X size={14} /> Choose another file
                </button>
              </div>

              {newCategories.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl bg-cream px-4 py-3">
                  <FolderPlus size={16} className="text-clay" />
                  <span className="text-[13px] font-extrabold">
                    Categories that will be live:
                  </span>
                  {newCategories.map((c) => (
                    <span
                      key={c}
                      className="rounded-full bg-ink px-3 py-1 text-[12px] font-bold text-cream"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}

              {/* preview table */}
              <div className="no-scrollbar mt-5 overflow-x-auto rounded-2xl border border-ink/8">
                <table className="w-full min-w-[760px] text-left text-[13.5px]">
                  <thead>
                    <tr className="bg-cream-deep text-[11px] tracking-wider text-ink-soft uppercase">
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 12).map((r) => (
                      <tr
                        key={r.rowNumber}
                        className="border-t border-ink/6 align-top"
                      >
                        <td className="px-4 py-3 font-bold text-ink-soft">
                          {r.rowNumber}
                        </td>
                        <td className="px-4 py-3">
                          <span className="line-clamp-1 font-bold">{r.name || "—"}</span>
                          <span className="line-clamp-1 text-[12px] text-ink-soft">
                            {r.tagline || r.description || "No description"}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold">{r.categoryLabel}</td>
                        <td className="px-4 py-3 font-extrabold">
                          {r.priceCents ? formatPrice(r.priceCents) : "—"}
                        </td>
                        <td className="px-4 py-3 font-semibold">{r.stock}</td>
                        <td className="px-4 py-3">
                          {r.errors.length === 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-sage/15 px-2.5 py-1 text-[11.5px] font-extrabold text-sage-deep">
                              <Check size={12} strokeWidth={3} /> Ready
                            </span>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 rounded-full bg-rose/40 px-2.5 py-1 text-[11.5px] font-extrabold text-clay-deep"
                              title={r.errors.join(" · ")}
                            >
                              <CircleAlert size={12} /> {r.errors[0]}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rows.length > 12 && (
                <p className="mt-2.5 text-center text-[12.5px] font-bold text-ink-soft">
                  …and {rows.length - 12} more rows (all will be imported)
                </p>
              )}

              {importError && (
                <p className="mt-4 flex items-center gap-2 rounded-2xl bg-rose/30 px-5 py-3.5 text-[14px] font-bold text-clay-deep">
                  <CircleAlert size={17} className="shrink-0" />
                  {importError}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={runImport}
                  disabled={validRows.length === 0 || stage === "importing"}
                  className="group flex h-14 items-center gap-2.5 rounded-full bg-clay px-8 text-[16px] font-bold text-cream shadow-soft transition-all duration-300 hover:bg-clay-deep hover:shadow-lift disabled:opacity-50"
                >
                  {stage === "importing" ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Publishing products…
                    </>
                  ) : (
                    <>
                      <PackageCheck size={18} />
                      Import {validRows.length} products
                      <ArrowRight
                        size={17}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>
                {invalidRows.length > 0 && (
                  <p className="text-[13px] font-bold text-ink-soft">
                    {invalidRows.length} invalid{" "}
                    {invalidRows.length === 1 ? "row" : "rows"} will be skipped
                    automatically.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ————— STAGE: done ————— */}
        {stage === "done" && result && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-8 rounded-[2rem] bg-paper p-8 text-center shadow-soft md:p-12"
          >
            <motion.div
              initial={{ scale: 0, rotate: -16 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.1 }}
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-sage text-cream shadow-lift"
            >
              <PackageCheck size={36} strokeWidth={2.5} />
            </motion.div>
            <h2 className="font-display mt-5 text-3xl font-semibold md:text-4xl">
              {result.inserted} products are live!
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[15px] text-ink-soft">
              They&apos;re published to the shop right now — searchable,
              filterable and ready for baskets.
            </p>

            <div className="mx-auto mt-6 grid max-w-md gap-2.5 text-left">
              <div className="flex items-center justify-between rounded-2xl bg-cream px-5 py-3.5">
                <span className="text-[14px] font-extrabold">Products imported</span>
                <span className="font-display text-2xl font-semibold text-sage-deep">
                  {result.inserted}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-cream px-5 py-3.5">
                <span className="text-[14px] font-extrabold">New categories created</span>
                <span className="font-display text-2xl font-semibold text-clay">
                  {result.categoriesCreated.length}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-cream px-5 py-3.5">
                <span className="text-[14px] font-extrabold">Rows skipped</span>
                <span className="font-display text-2xl font-semibold text-ink-soft">
                  {result.skipped.length}
                </span>
              </div>
            </div>

            {result.skipped.length > 0 && (
              <div className="mx-auto mt-4 max-w-md rounded-2xl bg-rose/20 p-4 text-left">
                <p className="text-[13px] font-extrabold text-clay-deep">
                  Skipped rows:
                </p>
                <ul className="mt-1.5 max-h-36 space-y-1 overflow-y-auto text-[12.5px] font-semibold text-ink-soft">
                  {result.skipped.map((s) => (
                    <li key={`${s.row}-${s.name}`}>
                      Row {s.row} — {s.name}: {s.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/shop"
                className="flex h-13 items-center gap-2 rounded-full bg-clay px-8 font-bold text-cream shadow-soft transition-all hover:bg-clay-deep hover:shadow-lift"
              >
                <Store size={17} />
                View the shop
              </Link>
              <button
                onClick={reset}
                className="flex h-13 items-center gap-2 rounded-full border-2 border-ink/12 px-8 font-bold transition-colors hover:border-ink"
              >
                <RotateCcw size={16} />
                Import another file
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
