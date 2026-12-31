/**
 * @registry-slug data-table
 * @registry-name Advanced Data Table
 * @registry-description Search, filter and sort records, resize columns, select across pages and export CSV.
 * @registry-category ui
 * @registry-type components:ui
 * @registry-type-label Data Display
 * @registry-dependency @tanstack/react-table@^8.21.3 lucide-react
 * @registry-detail Select rows across pages. Bulk actions and CSV export respect the current filters and visible columns.
 * @registry-usage Pass stable data and column definitions, with a unique string ID for each row.
 * @registry-usage Set filter to a column ID, label and list of options. Use the equalsString filter function for exact matches.
 * @registry-code-next "use client"; import { DataTable } from "@/components/ui/data-table"; const rows = [{ id: "1", name: "Ada" }, { id: "2", name: "Maya" }]; const columns = [{ accessorKey: "name", header: "Name" }]; export default function Example() { return <DataTable data={rows} columns={columns} getRowId={row => row.id} />; }
 * @registry-is-new
 */
"use client";

import * as React from "react";
import {
  flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel,
  getSortedRowModel, useReactTable, type ColumnDef, type Table,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown, ChevronDown, ChevronLeft, ChevronRight, Columns3, Download, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

const accents = {
  default: "text-foreground", blue: "text-blue-700 dark:text-blue-300",
  emerald: "text-emerald-700 dark:text-emerald-300", rose: "text-rose-700 dark:text-rose-300",
  amber: "text-amber-700 dark:text-amber-300", violet: "text-violet-700 dark:text-violet-300",
  indigo: "text-indigo-700 dark:text-indigo-300", sky: "text-sky-700 dark:text-sky-300",
  slate: "text-slate-700 dark:text-slate-300", orange: "text-orange-700 dark:text-orange-300",
};

const themes = {
  default: "", modern: "bg-gradient-to-br from-background to-muted/30 backdrop-blur-xl",
  clean: "bg-transparent border-foreground/10", futuristic: "bg-background/80 border-primary/30 backdrop-blur-xl",
  brutal: "border-2 border-foreground", halftone: "[&_thead]:bg-[radial-gradient(var(--border)_0.7px,transparent_0.7px)] [&_thead]:bg-size-[5px_5px]",
};

export interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  getRowId: (record: T) => string;
  label?: string;
  filter?: { columnId: string; label: string; options: string[] };
  renderBulkActions?: (records: T[], clear: () => void) => React.ReactNode;
  loading?: boolean;
  pageSize?: number;
  variant?: "solid" | "outline" | "ghost" | "link";
  theme?: keyof typeof themes;
  shape?: "default" | "square" | "sharp" | "rounded";
  spacing?: "compact" | "default" | "relaxed";
  color?: keyof typeof accents;
  /** Right-align numeric columns and their sort controls. */
  numericColumns?: readonly string[];
  className?: string;
}

function csvField(value: unknown) {
  const raw = String(value ?? "");
  const safe = typeof value === "string" && /^(?:[\t\r\n]|\s*[=+@-])/.test(raw) ? "'" + raw : raw;
  return '"' + safe.replaceAll('"', '""') + '"';
}

function downloadCsv<T>(table: Table<T>) {
  const columns = table.getVisibleLeafColumns();
  const selected = table.getFilteredSelectedRowModel().rowsById;
  const onlySelected = Object.keys(selected).length > 0;
  const lines = [columns.map(c => csvField(typeof c.columnDef.header === "string" ? c.columnDef.header : c.id)).join(",")];
  for (const row of table.getSortedRowModel().rows) {
    if (!onlySelected || row.getIsSelected()) {
      lines.push(columns.map(c => csvField(row.getValue(c.id))).join(","));
    }
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF", lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  link.download = "records.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

const control = "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border/80 bg-background px-3 text-[13px] leading-5 font-medium tracking-[-0.01em] whitespace-nowrap transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35 disabled:cursor-not-allowed";

export function DataTable<T>({
  data, columns, getRowId, filter, label = "Records", pageSize = 5, loading = false,
  variant = "outline", theme = "default", shape = "default", color = "default",
  spacing = "default", numericColumns = [], className, renderBulkActions,
}: DataTableProps<T>) {
  const [showColumns, setShowColumns] = React.useState(false);
  const [search, setSearch] = React.useState("");
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data, columns, getRowId, state: { globalFilter: search }, onGlobalFilterChange: setSearch,
    initialState: { pagination: { pageSize, pageIndex: 0 } },
    defaultColumn: { minSize: 90, maxSize: 800 }, columnResizeMode: "onChange",
    getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(), getPaginationRowModel: getPaginationRowModel(),
  });
  const { pageIndex, pageSize: size } = table.getState().pagination;
  const visible = table.getVisibleLeafColumns();
  const rows = table.getRowModel().rows;
  const count = table.getFilteredRowModel().rows.length;
  const selected = table.getFilteredSelectedRowModel().rows;
  const facet = filter && table.getColumn(filter.columnId);
  const accent = accents[color];
  const clear = () => table.resetRowSelection();
  const resetFilters = () => { setSearch(""); table.resetColumnFilters(); };

  return (
    <div aria-busy={loading} className={cn(
      "w-full min-w-0 rounded-2xl border border-border/80 bg-card font-sans text-sm leading-5 tracking-[-0.01em] text-foreground antialiased [&_svg]:block [&_svg]:shrink-0 [&_svg]:stroke-[1.75] [&_input[type=checkbox]]:block [&_input[type=checkbox]]:size-4 [&_input[type=checkbox]]:cursor-pointer [&_input[type=checkbox]]:accent-current [&_button:enabled]:cursor-pointer",
      variant === "solid" && "bg-muted/40", variant === "ghost" && "border-transparent bg-transparent",
      variant === "link" && "border-transparent bg-transparent [&_th_button]:underline [&_th_button]:underline-offset-4",
      themes[theme], shape === "square" && "rounded-none [&_button]:rounded-none",
      shape === "sharp" && "rounded-sm [&_button]:rounded-sm", shape === "rounded" && "rounded-2xl [&_button]:rounded-full",
      className,
    )}>
      <div className="flex flex-wrap items-center gap-2 p-4 sm:px-5">
        <label className="flex h-9 min-w-0 basis-full items-center gap-2.5 rounded-lg border border-border/80 bg-muted/25 px-3 sm:mr-auto sm:basis-52 sm:grow sm:max-w-xs focus-within:ring-2 focus-within:ring-ring">
          <Search size={16} className="shrink-0 text-muted-foreground" />
          <input type="search" aria-label={"Search " + label} placeholder={"Search " + label.toLowerCase() + "…"}
            value={search} onChange={e => setSearch(e.target.value)} className="w-full min-w-0 bg-transparent text-[13px] leading-5 outline-none placeholder:text-muted-foreground" />
        </label>
        {filter && facet && <label className="relative inline-flex">
          <select aria-label={filter.label} className={cn(control, "cursor-pointer appearance-none pr-9")} value={String(facet.getFilterValue() ?? "")}
          onChange={e => facet.setFilterValue(e.target.value || undefined)}>
          <option value="">{filter.label}</option>
          {filter.options.map(value => <option key={value}>{value}</option>)}
        </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        </label>}
        <button type="button" className={cn(control, showColumns && "bg-muted")} aria-expanded={showColumns}
          onClick={() => setShowColumns(!showColumns)}><Columns3 size={16} /> Columns</button>
        <button type="button" className={cn(control, "border-transparent bg-foreground text-background hover:bg-foreground/85")} disabled={!count || loading} onClick={() => downloadCsv(table)}>
          <Download size={16} />{selected.length ? "Export selected" : "Export CSV"}
        </button>
      </div>
      {showColumns && <div className="flex flex-wrap gap-4 border-t border-border/70 px-4 py-3 text-[13px] sm:px-5">
        {table.getAllLeafColumns().map(c => (
          <label key={c.id} className="flex items-center gap-2">
            <input type="checkbox" checked={c.getIsVisible()} disabled={!c.getCanHide() || (visible.length === 1 && c.getIsVisible())}
              onChange={c.getToggleVisibilityHandler()} className={accent} />
            {typeof c.columnDef.header === "string" ? c.columnDef.header : c.id}
          </label>
        ))}
      </div>}
      {!loading && selected.length > 0 && <div className="flex flex-wrap items-center gap-3 border-t border-border/70 bg-muted/30 px-4 py-3 text-[13px] sm:px-5">
        <span className={cn("mr-auto font-medium", accent)}>{selected.length} selected</span>
        {renderBulkActions?.(selected.map(r => r.original), clear)}
        <button type="button" onClick={clear} aria-label="Clear selection" className="p-1"><X size={16} /></button>
      </div>}
      <div className="overflow-x-auto">
        <table aria-label={label} className="w-full table-fixed text-left" style={{ minWidth: table.getTotalSize() + 44 }}>
          <thead className={cn("border-y border-border/70 bg-muted/35 text-xs leading-4 tracking-[0.01em]", color === "default" ? "text-muted-foreground" : accent)}>
            {table.getHeaderGroups().map((group, i) => (
              <tr key={group.id}>
                <th className="w-11 pl-5 align-middle">{i === 0 && <input type="checkbox" aria-label="Select page" disabled={loading || !rows.length}
                  ref={el => { if (el) el.indeterminate = table.getIsSomePageRowsSelected(); }}
                  checked={table.getIsAllPageRowsSelected()} onChange={table.getToggleAllPageRowsSelectedHandler()} />}</th>
                {group.headers.map(h => {
                  const c = h.column;
                  const sort = c.getIsSorted();
                  const Icon = sort === "asc" ? ArrowUp : sort === "desc" ? ArrowDown : ChevronsUpDown;
                  const title = flexRender(c.columnDef.header, h.getContext());
                  return <th key={h.id} colSpan={h.colSpan} style={{ width: h.getSize() }} className={cn("group relative h-11 px-3 align-middle font-medium last:pr-5", numericColumns.includes(c.id) && "text-right", sort && "text-foreground")}
                    aria-sort={sort === "asc" ? "ascending" : sort === "desc" ? "descending" : undefined}>
                    {!h.isPlaceholder && (c.getCanSort() ? <button type="button" onClick={c.getToggleSortingHandler()} className={cn("flex h-10 max-w-full items-center gap-1.5 transition-colors hover:text-foreground", numericColumns.includes(c.id) && "ml-auto flex-row-reverse")}>
                      <span className="truncate">{title}</span><Icon size={14} className={cn("transition-opacity", !sort && "opacity-55 group-hover:opacity-100")} />
                    </button> : title)}
                    {!c.columns.length && c.getCanResize() && <span role="separator" aria-orientation="vertical" tabIndex={0}
                      aria-label={"Resize " + c.id} aria-valuenow={c.getSize()} aria-valuemin={c.columnDef.minSize} aria-valuemax={c.columnDef.maxSize}
                      onMouseDown={h.getResizeHandler()} onTouchStart={h.getResizeHandler()} onDoubleClick={() => c.resetSize()}
                      onKeyDown={e => {
                        if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
                        e.preventDefault();
                        const width = c.getSize() + (e.key === "ArrowLeft" ? -10 : 10);
                        table.setColumnSizing(old => ({ ...old, [c.id]: Math.max(c.columnDef.minSize ?? 0, Math.min(c.columnDef.maxSize ?? Infinity, width)) }));
                      }}
                      className="absolute inset-y-0 right-0 flex w-2 cursor-col-resize touch-none select-none items-center justify-center after:h-4 after:w-px after:bg-transparent group-hover:after:bg-border hover:after:bg-current" />}
                  </th>;
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border/60">
            {loading ? <tr><td colSpan={visible.length + 1} className="h-44 text-center text-muted-foreground">Loading…</td></tr>
              : !rows.length ? <tr><td colSpan={visible.length + 1} className="h-44 text-center">
                {data.length ? <>No matches. <button type="button" className="underline" onClick={resetFilters}>Clear filters</button></> : "No records yet"}
              </td></tr> : rows.map(row => (
                <tr key={row.id} className={cn("transition-colors hover:bg-muted/35", row.getIsSelected() && "bg-muted/60 hover:bg-muted/70")}>
                  <td className="pl-5 align-middle"><input type="checkbox" className={accent} aria-label={"Select row " + row.id}
                    checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} /></td>
                  {row.getVisibleCells().map(cell => <td key={cell.id} className={cn("truncate px-3 align-middle last:pr-5", numericColumns.includes(cell.column.id) && "text-right tabular-nums", spacing === "compact" ? "py-1.5" : spacing === "relaxed" ? "py-5" : "py-3.5")}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>)}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-border/70 px-4 py-3 text-[13px] sm:px-5 tabular-nums">
        <span aria-live="polite" className="mr-auto text-muted-foreground">{loading ? "Loading…" : count ? (pageIndex * size + 1) + "–" + (pageIndex * size + rows.length) + " of " + count : "0 results"}</span>
        <label className="relative inline-flex">
          <select className={cn(control, "h-8 cursor-pointer appearance-none pr-8 text-xs")} aria-label="Rows per page" value={size} onChange={e => table.setPageSize(Number(e.target.value))}>
          {[...new Set([pageSize, 10, 25, 50])].sort((a,b) => a-b).map(n => <option value={n} key={n}>{n} / page</option>)}
        </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        </label>
        <button type="button" aria-label="Previous page" className={cn(control, "size-8 p-0")} disabled={loading || !table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeft size={16} /></button>
        <button type="button" aria-label="Next page" className={cn(control, "size-8 p-0")} disabled={loading || !table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRight size={16} /></button>
      </div>
    </div>
  );
}
