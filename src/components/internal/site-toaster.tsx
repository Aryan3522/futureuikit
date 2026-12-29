"use client";

import React from "react";
import { Toaster as Sonner } from "sonner";
import {
  CircleCheck,
  Info,
  LoaderCircle,
  OctagonX,
  TriangleAlert,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

export function SiteToaster() {
  const { theme } = useTheme();

  return (
    <Sonner
      theme={theme}
      position="bottom-right"
      richColors
      closeButton
      visibleToasts={4}
      gap={10}
      offset={20}
      mobileOffset={16}
      duration={4200}
      style={{ zIndex: 2147483000 }}
      icons={{
        success: <CircleCheck className="h-4 w-4 shrink-0" />,
        info: <Info className="h-4 w-4 shrink-0" />,
        warning: <TriangleAlert className="h-4 w-4 shrink-0" />,
        error: <OctagonX className="h-4 w-4 shrink-0" />,
        loading: <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" />,
      }}
      toastOptions={{
        style: {
          boxShadow: "none",
          borderRadius: "12px",
          fontFamily: "var(--font-sans, inherit)",
        },
        classNames: {
          toast: "fui-sonner-toast",
          title: "fui-sonner-title",
          description: "fui-sonner-description",
          closeButton: "fui-sonner-close",
        },
      }}
    />
  );
}
