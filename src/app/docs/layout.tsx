import React, { Suspense } from "react";
import { DocsSidebar } from "@/components/layout/DocsSidebar";
import { GlobalBreadcrumb } from "@/components/internal/global-breadcrumb";

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex-1 bg-background text-foreground flex flex-col font-body-md overflow-clip relative">
      {/* Main Layout Area — Locked to global 1400px container spine */}
      <div className="flex-1 mx-auto w-full max-w-[1400px] flex items-start px-4 sm:px-6 lg:px-8">
        {/* Persistent Left Sidebar */}
        <Suspense fallback={<div className="w-64 shrink-0 hidden lg:block border-r border-border/40" />}>
          <DocsSidebar />
        </Suspense>

        {/* Dynamic Content Area */}
        <main className="flex-1 min-w-0 w-full lg:pl-8 pt-8 md:pt-12 pb-8">
          <GlobalBreadcrumb />
          {children}
        </main>
      </div>
 </div>
 );
}
