"use client";

import { PreviewChoice } from "../preview-engine/PreviewChoice";
import { usePreviewStyles } from "@/route-components/preview-engine/preview-styles";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, type DataTableProps } from "@/components/ui/data-table";
import { PreviewContainer, DEFAULT_COLORS } from "../preview-engine/PreviewContainer";

const statusStyles = {
  Paid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Pending: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
  Refunded: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
};
type Order = { id: string; customer: string; product: string; amount: number; status: keyof typeof statusStyles };
const orders: Order[] = [
  ["Maya Shah", "Kanban", 1499, "Paid"],
  ["Noah Ellis", "AI Chat", 999, "Pending"],
  ["Aisha Khan", "Pro Bundle", 4999, "Paid"],
  ["Oliver Lee", "Form Builder", 1299, "Refunded"],
  ["Meera Rao", "AI Chat", 999, "Paid"],
  ["Daniel Kim", "Kanban", 1499, "Pending"],
  ["Sofia Ortiz", "Pro Bundle", 4999, "Paid"],
  ["Ava Chen", "Form Builder", 1299, "Paid"],
  ["Kabir Singh", "AI Chat", 999, "Refunded"],
  ["Ana Silva", "Kanban", 1499, "Pending"],
  ["Liam Park", "Form Builder", 1299, "Paid"],
  ["Zara Ali", "Pro Bundle", 4999, "Paid"],
].map(([customer, product, amount, status], index) => ({
  id: String(1084 - index), customer: String(customer), product: String(product),
  amount: Number(amount), status: status as Order["status"],
}));
const empty: Order[] = [];
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const avatars = ["bg-indigo-500/15", "bg-orange-500/15", "bg-teal-500/15", "bg-rose-500/15"];
const columns: ColumnDef<Order>[] = [
  { accessorKey: "customer", header: "Customer", size: 184, enableHiding: false,
    cell: ({ row: { original, index } }) => (
      <div className="flex items-center gap-3">
        <span aria-hidden className={"grid size-9 shrink-0 place-items-center rounded-full text-[11px] font-semibold leading-none tracking-wide ring-1 ring-inset ring-foreground/5 " + avatars[index % avatars.length]}>
          {original.customer.split(" ").map(part => part[0]).join("")}
        </span>
        <span className="truncate font-medium tracking-[-0.015em]">{original.customer}</span>
      </div>
    ) },
  { accessorKey: "id", header: "Order", size: 96,
    cell: ({ row }) => <span className="font-mono text-[13px] tracking-normal text-muted-foreground">#{row.id}</span> },
  { accessorKey: "product", header: "Product", size: 135, cell: ({ row }) => <span className="text-foreground/75">{row.original.product}</span> },
  { accessorKey: "status", header: "Status", size: 123, filterFn: "equalsString",
    cell: ({ row: { original: { status } } }) => (
      <span className={"inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 align-middle text-xs font-medium leading-none tracking-normal " + statusStyles[status]}>
        <span className="size-1.5 rounded-full bg-current" />{status}
      </span>
    ) },
  { accessorKey: "amount", header: "Amount", size: 114,
    cell: ({ row }) => <span className="font-semibold tracking-[-0.015em] tabular-nums">{currency.format(row.original.amount)}</span> },
];

export function DataTablePreview() {
  const previewStyles = usePreviewStyles();
  const [variant, setVariant] = React.useState<DataTableProps<Order>["variant"]>("outline");
  const [color, setColor] = React.useState<DataTableProps<Order>["color"]>("default");
  const [theme, setTheme] = React.useState<DataTableProps<Order>["theme"]>("default");
  const [state, setState] = React.useState("Orders");
  const [records, setRecords] = React.useState(orders);
  return (
    <PreviewContainer title="Advanced Data Table" variants={["outline", "solid", "ghost", "link"]}
      activeVariant={variant} onVariantChange={setVariant} colors={DEFAULT_COLORS}
      activeColor={color} onColorChange={setColor}
      extraControls={<>
        <PreviewChoice label="Theme" values={["default", "modern", "clean", "brutal", "futuristic", "halftone"] as const}
          active={theme} onChange={setTheme} />
        <PreviewChoice label="State" values={["Orders", "Loading", "Empty"]} active={state} onChange={setState} />
      </>}>
      <div className="w-full max-w-5xl">
        <div className="mb-5 flex items-center justify-between gap-3 px-1">
          <h3 className="text-xl font-semibold leading-7 tracking-[-0.035em]">Recent orders</h3>
          {records !== orders ? <button type="button" className="text-xs underline underline-offset-4" onClick={() => setRecords(orders)}>Reset sample orders</button>
            : <span className="text-xs font-medium tracking-wide text-muted-foreground">Sample data</span>}
        </div>
        <DataTable key={state} data={state === "Empty" ? empty : records} columns={columns} label="Orders" numericColumns={["amount"]}
          getRowId={order => order.id} loading={state === "Loading"} variant={variant} theme={theme} color={color}
          filter={{ columnId: "status", label: "All statuses", options: Object.keys(statusStyles) }}
          renderBulkActions={(selected, clear) => (
            <button type="button" className="rounded-md bg-foreground px-3 py-1.5 text-background" onClick={() => {
              const archived = new Set(selected.map(order => order.id));
              setRecords(current => current.filter(order => !archived.has(order.id)));
              clear();
            }}>Archive selected</button>
          )} {...previewStyles("color", "theme", "spacing")} />
      </div>
    </PreviewContainer>
  );
}
