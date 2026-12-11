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
      {/* Main Layout Area */}
 <div className="flex-1 max-w-7xl w-full mx-auto flex items-start px-4 @md:px-6">
 {/* Persistent Left Sidebar */}
 <Suspense fallback={<div className="w-64 shrink-0 hidden lg:block border-r border-border/40"/>}>
 <DocsSidebar />
 </Suspense>

 {/* Dynamic Content Area */}
 <main className="flex-1 min-w-0 w-full lg:pl-8 pt-8 md:pt-12 pb-0">
 <GlobalBreadcrumb />
 {children}
 </main>
 </div>
 </div>
 );
}
