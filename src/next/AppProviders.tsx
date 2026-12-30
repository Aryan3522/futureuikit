"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { Toaster } from "@/components/internal/toaster";
import { SiteToaster } from "@/components/internal/site-toaster";
import { SiteContextMenu } from "@/components/internal/site-context-menu";
import { OverlayScrollbar } from "@/components/internal/overlay-scrollbar";

export default function AppProviders({ children }: { children: React.ReactNode }) {
 useEffect(() => {
 const handleKeyDown = (e: KeyboardEvent) => {
 if (e.ctrlKey && (e.key ==='+'|| e.key ==='-'|| e.key ==='0')) {
 e.preventDefault();
 }
 };

 const handleWheel = (e: WheelEvent) => {
 if (e.ctrlKey) {
 e.preventDefault();
 }
 };

 window.addEventListener('keydown', handleKeyDown);
 window.addEventListener('wheel', handleWheel, { passive: false });

 return () => {
 window.removeEventListener('keydown', handleKeyDown);
 window.removeEventListener('wheel', handleWheel);
 };
 }, []);

 return (
   <MotionConfig reducedMotion="user">
     <ThemeProvider>
       {children}
       <Toaster />
       <SiteToaster />
       <SiteContextMenu />
       <OverlayScrollbar />
     </ThemeProvider>
   </MotionConfig>
 );
}
