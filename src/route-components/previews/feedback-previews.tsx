"use client";

import { PreviewChoice } from "@/route-components/preview-engine/PreviewChoice";

import { usePreviewStyles } from "@/route-components/preview-engine/preview-styles";

import { CinematicErrorDemo } from "@/components/internal/pro-demos/pro-media-demos";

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

import { PreviewContainer, DEFAULT_COLORS } from "../preview-engine/PreviewContainer";

export const ToastPreview: React.FC = () => {
  const previewStyles = usePreviewStyles();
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

      <PreviewChoice label="Shape" values={["default", "square", "rounded", "sharp"] as const} active={previewShape} onChange={setPreviewShape} />

      <PreviewChoice label="Text & Icon Size" values={["default", "sm", "md", "lg", "xl"] as const} active={previewSize} onChange={setPreviewSize} />

      <PreviewChoice label="Spacing / Padding" values={["default", "2x", "4x", "6x", "8x"] as const} active={previewSpacing} onChange={setPreviewSpacing} />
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
      <div className="flex flex-col gap-4 items-center justify-center">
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
                spacing: previewSpacing,
                ...previewStyles("color", "size", "spacing"),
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
                spacing: previewSpacing,
                ...previewStyles("color", "size", "spacing"),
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
    const previewStyles = usePreviewStyles();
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
          <PreviewChoice label="Size" values={["xs", "sm", "md", "lg", "xl", "full-width", "full-screen"] as const} active={size} onChange={setSize} />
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
      <div className="flex-1 flex flex-col items-center justify-center w-full min-h-100 md:min-h-125 h-full">
        <div className="flex items-center justify-center w-full h-64 relative">
          <Button onClick={() => setOpen(true)} className="rounded-full px-8">Open Modal</Button>
        </div>

        <Modal open={open} onOpenChange={setOpen} variant={variant} size={size} position={position} color={previewColor} {...previewStyles("color", "size")}>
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
  const previewStyles = usePreviewStyles();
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
      <PreviewChoice label="Placement" values={["left", "right", "top", "bottom"] as const} active={placement} onChange={setPlacement} />
      <PreviewChoice label="Size" values={["default", "sm", "md", "lg", "xl", "full"] as const} active={size} onChange={setSize} />
      <PreviewChoice label="Spacing" values={["default", "2x", "4x", "6x", "8x"] as const} active={spacing} onChange={setSpacing} />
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
        <Drawer placement={placement} variant={variant} color={previewColor} size={size} spacing={spacing} {...previewStyles("color", "size", "spacing")}>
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
  const previewStyles = usePreviewStyles();
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
  const [previewShape, setPreviewShape] = React.useState<any>("default");
  const [previewSize, setPreviewSize] = React.useState<any>("default");
  const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");

  const extraControls = (
    <div className="flex flex-col gap-4 w-full mt-4 border-t border-border/50 pt-6">
      <PreviewChoice label="Shape" values={["default", "square", "rounded", "sharp"] as const} active={previewShape} onChange={setPreviewShape} />

      <PreviewChoice label="Size" values={["default", "sm", "md", "lg", "xl"] as const} active={previewSize} onChange={setPreviewSize} />

      <PreviewChoice label="Spacing / Padding" values={["default", "2x", "4x", "6x", "8x"] as const} active={previewSpacing} onChange={setPreviewSpacing} />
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
      <div className="flex flex-col items-center justify-center w-full space-y-12">
        <div className="flex flex-col sm:flex-row items-center gap-12">
          <div className="flex flex-col items-center gap-4">
            <span className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Unchecked</span>
            <Toggle 
              variant={previewVariant} 
              color={previewColor} 
              shape={previewShape} 
              size={previewSize} 
              spacing={previewSpacing} 
              checked={false} {...previewStyles("color", "size", "spacing")}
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
              defaultChecked {...previewStyles("color", "size", "spacing")}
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
              defaultChecked {...previewStyles("color", "size", "spacing")}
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
              description="Disable all wireless connections." {...previewStyles("color", "size", "spacing")}
            />
        </div>
      </div>
    </PreviewContainer>
  );
};

export const ErrorPagePreview: React.FC = () => {
  const previewStyles = usePreviewStyles();
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
  const [previewTheme, setPreviewTheme] = React.useState<any>("default");
  const [previewSize, setPreviewSize] = React.useState<any>("md");

  const extraControls = (
    <div className="flex flex-col gap-4 w-full mt-4 border-t border-border/50 pt-6">
      <PreviewChoice label="Theme" values={["default", "modern", "clean", "futuristic", "brutal", "halftone"] as const} active={previewTheme} onChange={setPreviewTheme} />

      <PreviewChoice label="Size" values={["sm", "md", "lg", "xl", "full"] as const} active={previewSize} onChange={setPreviewSize} />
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
          size={previewSize} {...previewStyles("color", "theme", "size")}
        />
      </div>
    </PreviewContainer>
  );
};

export const CinematicErrorPreview: React.FC = () => <CinematicErrorDemo />;
