"use client";

import React from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerBody,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalBody,
  ModalFooter,
} from "@/components/ui/modal";
import { Toggle } from "@/components/ui/toggle";
import { ErrorPage } from "@/components/ui/error-page";
import { CinematicError } from "@/components/ui/cinematic-error";
import { PreviewContainer, DEFAULT_COLORS } from "../preview-engine/PreviewContainer";

export const ToastPreview: React.FC = () => {
  const { toast } = useToast();
  
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [previewVariant, setPreviewVariant] = React.useState<any>("elevated");
  const [previewShape, setPreviewShape] = React.useState<any>("default");
  const [previewSize, setPreviewSize] = React.useState<any>("default");
  const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");
  const [position, setPosition] = React.useState<"top-right" | "top-left" | "bottom-right" | "bottom-left" | "top" | "bottom">("bottom-right");

  const extraControls = (
    <div className="flex flex-col gap-4 w-full mt-4 border-t border-border/50 pt-6">
      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Position</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["top-left", "top", "top-right", "bottom-left", "bottom", "bottom-right"] as const).map(s => (
            <button key={s} onClick={() => setPosition(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", position === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s.replace("-", " ")}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["default", "square", "rounded", "sharp"] as const).map(s => (
            <button key={s} onClick={() => setPreviewShape(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewShape === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Text & Icon Size</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["default", "sm", "md", "lg", "xl"] as const).map(s => (
            <button key={s} onClick={() => setPreviewSize(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewSize === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing / Padding</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["default", "2x", "4x", "6x", "8x"] as const).map(s => (
            <button key={s} onClick={() => setPreviewSpacing(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg uppercase transition-all duration-300 whitespace-nowrap", previewSpacing === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <PreviewContainer
      title="Toast"
      description="A native toast notification component for Future UI."
      variants={["solid", "outline", "ghost", "glass", "elevated", "soft"]}
      activeVariant={previewVariant}
      onVariantChange={setPreviewVariant}
      isVirtualScreen={true} colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor}
      extraControls={extraControls}
    >
      <div className="flex flex-col gap-4 items-center justify-center min-h-75 p-4">
        <div className="flex flex-wrap gap-4 w-full justify-center items-center">
          <Button
            variant="outline"
            onClick={() => {
              toast({
                title: "Toast Notification",
                description: "This is a native toast rendered correctly.",
                position,
                variant: previewVariant,
                color: previewColor,
                shape: previewShape,
                size: previewSize,
                spacing: previewSpacing
              });
            }}
          >
            Show Default Toast
          </Button>

          <Button
            variant="solid"
            onClick={() => {
              toast({
                variant: previewVariant,
                color: "destructive",
                title: "Destructive Action",
                description: "Something went terribly wrong!",
                position,
                shape: previewShape,
                size: previewSize,
                spacing: previewSpacing
              });
            }}
          >
            Show Destructive
          </Button>
        </div>
      </div>
    </PreviewContainer>
  );
};

export const ModalPreview: React.FC = () => {
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
  const [open, setOpen] = React.useState(false);
  const [variant, setVariant] = React.useState<"default" | "floating" | "glass" | "elevated" | "minimal" | "spotlight">("default");
  const [size, setSize] = React.useState<"xs" | "sm" | "md" | "lg" | "xl" | "full-width" | "full-screen">("md");
  const [position, setPosition] = React.useState<"center" | "top-center" | "bottom-sheet" | "left-side" | "right-side">("center");

  return (
    <PreviewContainer
      title="Modal"
      description="A premium modal interface with diverse variants and positions."
      variants={["default", "floating", "glass", "elevated", "minimal", "spotlight"]}
      activeVariant={variant}
      onVariantChange={setVariant}
      extraControls={
        <>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Size</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["xs", "sm", "md", "lg", "xl", "full-width", "full-screen"] as const).map(s => (
                <button key={s} onClick={() => setSize(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", size === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Position</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["center", "top-center", "bottom-sheet", "left-side", "right-side"] as const).map(p => (
                <button key={p} onClick={() => setPosition(p)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", position === p ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{p.replace("-", " ")}</button>
              ))}
            </div>
          </div>
        </>
      } colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor}
    >
      <div className="flex-1 flex flex-col items-center justify-center w-full min-h-100 md:min-h-125 h-full p-4">
        <div className="flex items-center justify-center w-full h-64 relative">
          <Button onClick={() => setOpen(true)} className="rounded-full px-8">Open Modal</Button>
        </div>

        <Modal open={open} onOpenChange={setOpen} variant={variant} size={size} position={position} color={previewColor}>
          <ModalContent>
            <ModalHeader>
              <ModalTitle>Premium Modal Interface</ModalTitle>
              <ModalDescription>Configure variants, sizes, and positions effortlessly.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <div className="space-y-4 py-2">
                <div className="w-full h-32 rounded-xl bg-muted/50 animate-pulse border border-border/50" />
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-5/6 animate-pulse" />
                  <div className="h-4 bg-muted rounded w-4/6 animate-pulse" />
                  <div className="h-4 bg-muted rounded w-full animate-pulse" />
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="outline" onClick={() => setOpen(false)} color={previewColor}>Cancel</Button>
              <Button onClick={() => setOpen(false)} color={previewColor} variant={previewVariant}>Confirm</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </div>
    </PreviewContainer>
  );
};

export const DrawerPreview: React.FC = () => {
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [placement, setPlacement] = React.useState<"left" | "right" | "top" | "bottom">("right");
  const [variant, setVariant] = React.useState<"default" | "compact" | "glass" | "elevated" | "floating">("default");
  const [size, setSize] = React.useState<"default" | "sm" | "md" | "lg" | "xl" | "full">("default");
  const [spacing, setSpacing] = React.useState<"default" | "2x" | "4x" | "6x" | "8x">("default");

  const pillClass = (active: boolean, uppercase = false) =>
    cn(
      "px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer",
      uppercase ? "uppercase" : "capitalize",
      active
        ? "bg-background text-foreground ring-1 ring-border"
        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
    );

  const extraControls = (
    <div className="flex flex-col gap-5 w-full">
      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Placement</span>
        <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
          {(["left", "right", "top", "bottom"] as const).map((p) => (
            <button key={p} type="button" onClick={() => setPlacement(p)} className={pillClass(placement === p)}>
              {p}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Size</span>
        <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
          {(["default", "sm", "md", "lg", "xl", "full"] as const).map((s) => (
            <button key={s} type="button" onClick={() => setSize(s)} className={pillClass(size === s)}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
        <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
          {(["default", "2x", "4x", "6x", "8x"] as const).map((s) => (
            <button key={s} type="button" onClick={() => setSpacing(s)} className={pillClass(spacing === s, true)}>
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <PreviewContainer
      title="Drawer"
      description="A smooth, accessible drawer with placement options and multiple surface styles."
      variantLabel="Style Variant"
      variants={["default", "compact", "glass", "elevated", "floating"]}
      activeVariant={variant}
      onVariantChange={setVariant}
      extraControls={extraControls}
      colors={DEFAULT_COLORS}
      activeColor={previewColor}
      onColorChange={setPreviewColor}
    >
      <div className="flex items-center justify-center w-full py-10">
        <Drawer placement={placement} variant={variant} color={previewColor} size={size} spacing={spacing}>
          <DrawerTrigger asChild>
            <Button className="px-6" color={previewColor} variant="solid">
              Open Drawer
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerClose />
            <DrawerHeader className="pr-12 border-b border-border/60">
              <DrawerTitle>Workspace Preferences</DrawerTitle>
              <DrawerDescription>Configure layout, spacing, and theme defaults.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <div className="space-y-3 pt-4">
                <div className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/25 px-4 py-3">
                  <span className="text-sm font-medium text-foreground">Placement</span>
                  <span className="font-mono text-xs capitalize text-muted-foreground">{placement}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/25 px-4 py-3">
                  <span className="text-sm font-medium text-foreground">Style</span>
                  <span className="font-mono text-xs capitalize text-muted-foreground">{variant}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/25 px-4 py-3">
                  <span className="text-sm font-medium text-foreground">Size · Spacing</span>
                  <span className="font-mono text-xs text-muted-foreground">{size} · {spacing}</span>
                </div>
              </div>
            </DrawerBody>
            <DrawerFooter className="border-t border-border/60 sm:flex-row sm:justify-end">
              <DrawerClose asChild>
                <Button variant="outline" color={previewColor}>Cancel</Button>
              </DrawerClose>
              <DrawerClose asChild>
                <Button color={previewColor} variant="solid">Save Changes</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    </PreviewContainer>
  );
};

export const TogglePreview: React.FC = () => {
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
  const [previewShape, setPreviewShape] = React.useState<any>("default");
  const [previewSize, setPreviewSize] = React.useState<any>("default");
  const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");

  const extraControls = (
    <div className="flex flex-col gap-4 w-full mt-4 border-t border-border/50 pt-6">
      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["default", "square", "rounded", "sharp"] as const).map(s => (
            <button key={s} onClick={() => setPreviewShape(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewShape === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Size</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["default", "sm", "md", "lg", "xl"] as const).map(s => (
            <button key={s} onClick={() => setPreviewSize(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewSize === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing / Padding</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["default", "2x", "4x", "6x", "8x"] as const).map(s => (
            <button key={s} onClick={() => setPreviewSpacing(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg uppercase transition-all duration-300 whitespace-nowrap", previewSpacing === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <PreviewContainer 
      title="Toggle" 
      description="A flexible, premium toggle component with smooth physics-based animations." 
      colors={DEFAULT_COLORS} 
      activeColor={previewColor} 
      onColorChange={setPreviewColor} 
      variants={["solid", "outline", "ghost", "glass", "elevated", "soft"]} 
      activeVariant={previewVariant} 
      onVariantChange={setPreviewVariant}
      extraControls={extraControls}
    >
      <div className="flex flex-col items-center justify-center w-full min-h-[300px] p-12 space-y-12">
        <div className="flex flex-col sm:flex-row items-center gap-12">
          <div className="flex flex-col items-center gap-4">
            <span className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Unchecked</span>
            <Toggle 
              variant={previewVariant} 
              color={previewColor} 
              shape={previewShape} 
              size={previewSize} 
              spacing={previewSpacing} 
              checked={false} 
            />
          </div>
          
          <div className="flex flex-col items-center gap-4">
            <span className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Checked</span>
            <Toggle 
              variant={previewVariant} 
              color={previewColor} 
              shape={previewShape} 
              size={previewSize} 
              spacing={previewSpacing} 
              defaultChecked 
            />
          </div>

          <div className="flex flex-col items-center gap-4">
            <span className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Disabled</span>
            <Toggle 
              variant={previewVariant} 
              color={previewColor} 
              shape={previewShape} 
              size={previewSize} 
              spacing={previewSpacing} 
              disabled 
              defaultChecked 
            />
          </div>
        </div>

        <div className="w-full max-w-sm h-px bg-border/40" />

        <div className="flex flex-col items-center gap-4">
            <span className="text-xs uppercase tracking-widest font-bold text-muted-foreground">With Labels</span>
            <Toggle 
              variant={previewVariant} 
              color={previewColor} 
              shape={previewShape} 
              size={previewSize} 
              spacing={previewSpacing} 
              label="Airplane Mode"
              description="Disable all wireless connections."
            />
        </div>
      </div>
    </PreviewContainer>
  );
};

export const ErrorPagePreview: React.FC = () => {
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
  const [previewTheme, setPreviewTheme] = React.useState<any>("default");
  const [previewSize, setPreviewSize] = React.useState<any>("md");

  const extraControls = (
    <div className="flex flex-col gap-4 w-full mt-4 border-t border-border/50 pt-6">
      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Theme</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["default", "modern", "clean", "futuristic", "brutal", "halftone"] as const).map(t => (
            <button key={t} onClick={() => setPreviewTheme(t)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewTheme === t ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{t}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Size</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["sm", "md", "lg", "xl", "full"] as const).map(s => (
            <button key={s} onClick={() => setPreviewSize(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewSize === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <PreviewContainer 
      title="Error Page" 
      description="A dynamic and highly customizable error component." 
      contentClassName="p-0 bg-transparent border-0 shadow-none min-h-[500px]" 
      colors={DEFAULT_COLORS} 
      activeColor={previewColor} 
      onColorChange={setPreviewColor} 
      variants={["solid", "outline", "ghost", "link"]} 
      activeVariant={previewVariant} 
      onVariantChange={setPreviewVariant}
      extraControls={extraControls}
    >
      <div className="w-full h-full absolute inset-0 overflow-hidden rounded-xl border border-border">
        <ErrorPage 
          errorCode="404" 
          errorText="ERROR" 
          color={previewColor}
          variant={previewVariant}
          theme={previewTheme}
          size={previewSize}
        />
      </div>
    </PreviewContainer>
  );
};

export const CinematicErrorPreview: React.FC = () => {
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
    const [previewTheme, setPreviewTheme] = React.useState<any>("modern");
    const [previewShape, setPreviewShape] = React.useState<any>("default");
    const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");

    const extraControls = (
      <div className="flex flex-col gap-4 w-full mt-4 border-t border-border/50 pt-6">
        <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
          <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Theme</span>
          <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
            {(["default", "modern", "clean", "futuristic", "brutal", "halftone", "simple"] as const).map(t => (
              <button key={t} onClick={() => setPreviewTheme(t)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewTheme === t ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{t}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
          <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
          <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
            {(["default", "square", "rounded", "sharp"] as const).map(s => (
              <button key={s} onClick={() => setPreviewShape(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewShape === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
          <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
          <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
            {(["default", "2x", "4x", "6x", "8x"] as const).map(s => (
              <button key={s} onClick={() => setPreviewSpacing(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg uppercase transition-all duration-300 whitespace-nowrap", previewSpacing === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
            ))}
          </div>
        </div>
      </div>
    );

  return (
    <PreviewContainer
      title="Cinematic Error"
      description="A dramatic and immersive error page."
      contentClassName="p-0 bg-transparent border-0 shadow-none min-h-[500px]" colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor} variants={["solid", "outline", "ghost", "link"]} activeVariant={previewVariant} onVariantChange={setPreviewVariant} extraControls={extraControls}
    >
      <div className="w-full h-full absolute inset-0 overflow-hidden rounded-xl border border-border">
        <CinematicError 
          color={previewColor}
          variant={previewVariant}
          theme={previewTheme}
          shape={previewShape}
          spacing={previewSpacing}
        />
      </div>
    </PreviewContainer>
  );
};
