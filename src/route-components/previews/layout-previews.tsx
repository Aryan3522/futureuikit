"use client";

import { PreviewChoice } from "@/route-components/preview-engine/PreviewChoice";

import { usePreviewStyles } from "@/route-components/preview-engine/preview-styles";

import { NoirHero3DDemo } from "@/components/internal/pro-demos/pro-3d-demos";

import React from "react";
import { Footer } from "@/components/ui/footer";
import { PremiumUploadButton } from "@/components/ui/premium-upload-button";
import { CarouselSlider } from "@/components/ui/carousel-slider";

import { PrimaryButton } from "@/components/ui/primary-button";
import { GlowyButton } from "@/components/ui/glowy-button";
import { ClayMorphButton } from "@/components/ui/clay-morph-button";
import { MinimalButton } from "@/components/ui/minimal-button";
import { SkeuomorphicButton } from "@/components/ui/SkeuomorphicButton";
import { PreviewContainer, DEFAULT_COLORS } from "../preview-engine/PreviewContainer";
import { Check, Send, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export const FooterPreview: React.FC = () => {
    const previewStyles = usePreviewStyles();
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewVariant, setPreviewVariant] = React.useState<any>("default");
    const [previewTheme, setPreviewTheme] = React.useState<any>("default");
    const [previewShape, setPreviewShape] = React.useState<any>("default");
    const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");

    return (
      <PreviewContainer 
        title="Footer" 
        description="A modern, interactive multi-column footer component with CLI copy snippet, categorized navigation, and back-to-top control." 
        isVirtualScreen={true}
        align="start" 
        colors={DEFAULT_COLORS} 
        activeColor={previewColor} 
        onColorChange={setPreviewColor}
        variants={["default", "solid", "outline", "ghost"]}
        activeVariant={previewVariant}
        onVariantChange={setPreviewVariant}
        extraControls={
          <>
            <PreviewChoice label="Theme" values={["default", "modern", "clean", "futuristic", "brutal", "halftone"] as const} active={previewTheme} onChange={setPreviewTheme} />

            <PreviewChoice label="Shape" values={["default", "square", "rounded", "sharp"] as const} active={previewShape} onChange={setPreviewShape} />

            <PreviewChoice label="Spacing" values={["default", "2x", "4x", "6x", "8x"] as const} active={previewSpacing} onChange={setPreviewSpacing} />
          </>
        }
      >
        <div className="w-full flex items-end min-h-100 mt-auto">
          <Footer
            color={previewColor}
            variant={previewVariant}
            theme={previewTheme}
            shape={previewShape}
            spacing={previewSpacing} {...previewStyles("color", "theme", "spacing")}
          />
        </div>
      </PreviewContainer>
    );
  };

export const PremiumUploadButtonPreview: React.FC = () => {
    const previewStyles = usePreviewStyles();
    const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [variant, setVariant] = React.useState<"clean" | "modern" | "minimal" | "enterprise" | "windows" | "futuristic" | "apple" | "ai">("modern");
  const [shape, setShape] = React.useState<any>("default");
  const [spacing, setSpacing] = React.useState<any>("default");

  const extraControls = (
    <div className="flex flex-col gap-4 w-full">
      <PreviewChoice label="Shape" values={["default", "square", "rounded", "sharp"] as const} active={shape} onChange={setShape} />
      <PreviewChoice label="Spacing" values={["default", "2x", "4x", "6x", "8x"] as const} active={spacing} onChange={setSpacing} />
    </div>
  );

  return (
    <PreviewContainer 
      title="Premium Upload Button" 
      description="A premium, highly interactive file upload button with various design variants." 
      isVirtualScreen={true}
      variants={["clean", "modern", "minimal", "enterprise", "windows", "futuristic", "apple", "ai"]}
      activeVariant={variant}
      onVariantChange={setVariant} 
      colors={DEFAULT_COLORS} 
      activeColor={previewColor} 
      onColorChange={setPreviewColor}
      extraControls={extraControls}
    >
      <div className="w-full flex items-center justify-center min-h-100">
        <PremiumUploadButton variant={variant} color={previewColor} shape={shape} spacing={spacing} {...previewStyles("color", "spacing")} />
      </div>
    </PreviewContainer>
  );
};

export const InfiniteSliderPreview: React.FC = () => {
    const previewStyles = usePreviewStyles();
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
    const [previewTheme, setPreviewTheme] = React.useState<any>("modern");
    const [previewShape, setPreviewShape] = React.useState<any>("default");
    const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");
    const [previewAnimation, setPreviewAnimation] = React.useState<any>("slide");

    const extraControls = (
      <div className="flex flex-col gap-4 w-full mt-4 border-t border-border/50 pt-6">
        <PreviewChoice label="Theme" values={["default", "modern", "clean", "futuristic", "brutal", "halftone"] as const} active={previewTheme} onChange={setPreviewTheme} />

        <PreviewChoice label="Animation" values={["translation", "jumping", "superposition", "fading", "carousel", "flip", "vertical", "slide", "scale"] as const} active={previewAnimation} onChange={setPreviewAnimation} />

        <PreviewChoice label="Shape" values={["default", "square", "rounded", "sharp"] as const} active={previewShape} onChange={setPreviewShape} />

        <PreviewChoice label="Spacing" values={["default", "2x", "4x", "6x", "8x"] as const} active={previewSpacing} onChange={setPreviewSpacing} />
      </div>
    );

  return (
    <PreviewContainer title="Carousel Slider" description="An expansive interactive image slider." contentClassName="p-0 border-none" colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor} variants={["solid", "outline", "ghost", "link"]} activeVariant={previewVariant} onVariantChange={setPreviewVariant} extraControls={extraControls}>
      <CarouselSlider
        slides={[
          {
            id: 1,
            tag: "EXPLORE",
            title: "EXOTIC ADVENTURE",
            location: "Bali, Indonesia",
            image:
              "https://images.unsplash.com/photo-1556206079-747a7a424d3d?ixlib=rb-4.0.3&q=80",
          },
          {
            id: 2,
            tag: "CITY",
            title: "URBAN EXPLORER",
            location: "Tokyo, Japan",
            image:
              "https://images.unsplash.com/photo-1571900670723-a317a66e3fb7?ixlib=rb-4.0.3&q=80",
          },
          {
            id: 3,
            tag: "NATURE",
            title: "MOUNTAIN RETREAT",
            location: "Swiss Alps",
            image:
              "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-4.0.3&q=80",
          },
        ]} 
        color={previewColor} 
        variant={previewVariant}
        theme={previewTheme}
        shape={previewShape}
        spacing={previewSpacing}
        animation={previewAnimation} {...previewStyles("color", "theme", "spacing")}
      />
    </PreviewContainer>
  );
};

export const NoirHero3DPreview: React.FC = () => <NoirHero3DDemo />;

export const PrimaryButtonPreview: React.FC = () => {
  const previewStyles = usePreviewStyles();
  const [variant, setVariant] = React.useState<any>("primary");
  const [shape, setShape] = React.useState<any>("default");
  const [spacing, setSpacing] = React.useState<any>("default");
  const [showStartIcon, setShowStartIcon] = React.useState(true);
  const [showEndIcon, setShowEndIcon] = React.useState(true);
  
  return (
    <PreviewContainer 
      title="Primary Button" 
      description="Semantic primary buttons with micro-interactions and full customizability." 
      variants={["primary", "secondary", "success", "danger", "warning", "info", "ghost", "outline", "link"]} 
      activeVariant={variant} 
      onVariantChange={setVariant}
      extraControls={
        <div className="flex flex-col gap-4 w-full">
          <PreviewChoice label="Shape" values={["default", "square", "rounded", "sharp"] as const} active={shape} onChange={setShape} />
          <PreviewChoice label="Spacing" values={["default", "2x", "4x", "6x", "8x"] as const} active={spacing} onChange={setSpacing} />
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Icons</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              <button onClick={() => setShowStartIcon(!showStartIcon)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", showStartIcon ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>Start Icon</button>
              <button onClick={() => setShowEndIcon(!showEndIcon)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", showEndIcon ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>End Icon</button>
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full flex items-center justify-center">
        <PrimaryButton 
          variant={variant} 
          shape={shape} 
          spacing={spacing} 
          startIcon={showStartIcon ? <Send size={16} /> : undefined} 
          endIcon={showEndIcon ? <Check size={16} /> : undefined} {...previewStyles("color", "spacing")}
        >
          {variant.charAt(0).toUpperCase() + variant.slice(1)} Button
        </PrimaryButton>
      </div>
    </PreviewContainer>
  );
};

export const GlowyButtonPreview: React.FC = () => {
  const previewStyles = usePreviewStyles();
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [shape, setShape] = React.useState<"default" | "square" | "rounded" | "sharp">("default");
  const [spacing, setSpacing] = React.useState<"default" | "2x" | "4x" | "6x" | "8x">("default");

  return (
    <PreviewContainer 
      title="Glowy Button" 
      description="Buttons with a highly aesthetic background glow effect on hover." 
      colors={DEFAULT_COLORS} 
      activeColor={previewColor} 
      onColorChange={setPreviewColor}
      extraControls={
        <>
          <PreviewChoice label="Shape" values={["default", "square", "rounded", "sharp"] as const} active={shape} onChange={setShape} />
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing / Size</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["default", "2x", "4x", "6x", "8x"] as const).map(sp => (
                <button key={sp} onClick={() => setSpacing(sp)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", spacing === sp ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{sp === "default" ? "default" : sp}</button>
              ))}
            </div>
          </div>
        </>
      }
    >
      <div className="w-full flex items-center justify-center">
        <GlowyButton color={previewColor} shape={shape} spacing={spacing} {...previewStyles("color", "spacing")}>Glowy Button</GlowyButton>
      </div>
    </PreviewContainer>
  );
};

export const SkeuomorphicButtonPreview: React.FC = () => {
  const previewStyles = usePreviewStyles();
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [activeVariant, setActiveVariant] = React.useState<string>("solid");
  const [previewShape, setPreviewShape] = React.useState<any>("default");
  const [previewSize, setPreviewSize] = React.useState<any>("default");
  const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");

  const extraControls = (
    <div className="flex flex-col gap-4 w-full mt-4 border-t border-border/50 pt-6">
      <PreviewChoice label="Shape" values={["default", "square", "rounded", "sharp"] as const} active={previewShape} onChange={setPreviewShape} />

      <PreviewChoice label="Size" values={["default", "sm", "md", "lg", "xl"] as const} active={previewSize} onChange={setPreviewSize} />

      <PreviewChoice label="Spacing" values={["default", "2x", "4x", "6x", "8x"] as const} active={previewSpacing} onChange={setPreviewSpacing} />
    </div>
  );

  return (
    <PreviewContainer
      title="Skeuomorphic Button"
      description="A premium skeuomorphic button with realistic depth and tactile interactions."
      variants={["solid", "outline", "ghost", "link", "glass", "elevated", "soft"]}
      activeVariant={activeVariant}
      onVariantChange={setActiveVariant}
      isVirtualScreen={true} colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor}
      extraControls={extraControls}
    >
      <div className="w-full flex items-center justify-center min-h-100">
        <div className="flex flex-col items-center justify-center gap-10 w-full max-w-4xl border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-12 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-center gap-8 w-full">
            <SkeuomorphicButton variant={activeVariant as any} color={previewColor} shape={previewShape} size={previewSize} spacing={previewSpacing} {...previewStyles("color", "size", "spacing")}>Skeuomorphic</SkeuomorphicButton>
            <SkeuomorphicButton variant={activeVariant as any} color={previewColor} shape={previewShape} size={previewSize} spacing={previewSpacing} icon={<Star />} {...previewStyles("color", "size", "spacing")}>Left Icon</SkeuomorphicButton>
            <SkeuomorphicButton variant={activeVariant as any} color={previewColor} shape={previewShape} size={previewSize} spacing={previewSpacing} icon={<Star />} iconPosition="right" {...previewStyles("color", "size", "spacing")}>Tail Icon</SkeuomorphicButton>
            <SkeuomorphicButton variant={activeVariant as any} color={previewColor} shape={previewShape} size={previewSize} spacing={previewSpacing} icon={<Star />} {...previewStyles("color", "size", "spacing")} />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-8 w-full">
            <SkeuomorphicButton variant={activeVariant as any} color={previewColor} shape={previewShape} size={previewSize} spacing={previewSpacing} loading {...previewStyles("color", "size", "spacing")}>Processing</SkeuomorphicButton>
            <SkeuomorphicButton variant={activeVariant as any} color={previewColor} shape={previewShape} size={previewSize} spacing={previewSpacing} disabled {...previewStyles("color", "size", "spacing")}>Disabled</SkeuomorphicButton>
          </div>
        </div>
      </div>
    </PreviewContainer>
  );
};

export const ClayMorphButtonPreview: React.FC = () => {
  const previewStyles = usePreviewStyles();
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [previewVariant, setPreviewVariant] = React.useState<any>("primary");
  const [previewShape, setPreviewShape] = React.useState<any>("default");
  const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");

  const extraControls = (
    <div className="flex flex-col gap-4 w-full mt-4 border-t border-border/50 pt-6">
      <PreviewChoice label="Shape" values={["default", "square", "rounded", "sharp", "cut-two", "cut-all"] as const} active={previewShape} onChange={setPreviewShape} />

      <PreviewChoice label="Spacing / Size" values={["default", "2x", "4x", "6x", "8x"] as const} active={previewSpacing} onChange={setPreviewSpacing} />
    </div>
  );

  return (
    <PreviewContainer
      title="Clay Morphism Button"
      description="A premium, modern Claymorphism button with soft 3D extrusion, layered highlights, and bubbly tactile interactions."
      variants={["primary", "ghost", "outline", "soft", "elevated", "gradient", "glass"]}
      activeVariant={previewVariant}
      onVariantChange={setPreviewVariant}
      isVirtualScreen={true} colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor}
      extraControls={extraControls}
    >
      <div className="w-full h-full flex items-center justify-center min-h-100">
        <div className="flex flex-col items-center justify-center gap-10 w-full h-full border-0 border-y border-zinc-200 dark:border-zinc-800 rounded-none p-6 md:p-12 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-center gap-8 w-full">
            <ClayMorphButton variant={previewVariant as any} color={previewColor} shape={previewShape} spacing={previewSpacing} {...previewStyles("color", "spacing")}>Clay Morphism</ClayMorphButton>
            <ClayMorphButton variant={previewVariant as any} color={previewColor} shape={previewShape} spacing={previewSpacing} icon={<Star />} {...previewStyles("color", "spacing")}>Left Icon</ClayMorphButton>
            <ClayMorphButton variant={previewVariant as any} color={previewColor} shape={previewShape} spacing={previewSpacing} icon={<Star />} iconPosition="right" {...previewStyles("color", "spacing")}>Tail Icon</ClayMorphButton>
            <ClayMorphButton variant={previewVariant as any} color={previewColor} shape={previewShape} spacing={previewSpacing} icon={<Star />} iconOnly {...previewStyles("color", "spacing")} />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-8 w-full">
            <ClayMorphButton variant={previewVariant as any} color={previewColor} shape={previewShape} spacing={previewSpacing} loading {...previewStyles("color", "spacing")}>Processing</ClayMorphButton>
            <ClayMorphButton variant={previewVariant as any} color={previewColor} shape={previewShape} spacing={previewSpacing} disabled {...previewStyles("color", "spacing")}>Disabled</ClayMorphButton>
          </div>
        </div>
      </div>
    </PreviewContainer>
  );
}
export const MinimalButtonPreview: React.FC = () => {
  const previewStyles = usePreviewStyles();
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
  const [previewTheme, setPreviewTheme] = React.useState<any>("default");
  const [previewShape, setPreviewShape] = React.useState<any>("default");
  const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");

  const extraControls = (
    <div className="flex flex-col gap-4 w-full mt-4 border-t border-border/50 pt-6">
      <PreviewChoice label="Theme" values={["default", "modern", "clean", "futuristic", "brutal", "halftone"] as const} active={previewTheme} onChange={setPreviewTheme} />

      <PreviewChoice label="Shape" values={["default", "square", "rounded", "sharp", "cut-tl-br", "cut-tr-bl", "cut-all"] as const} active={previewShape} onChange={setPreviewShape} />

      <PreviewChoice label="Spacing / Size" values={["default", "2x", "4x", "6x", "8x"] as const} active={previewSpacing} onChange={setPreviewSpacing} />
    </div>
  );

  return (
    <PreviewContainer
      title="Minimal Button"
      description="An ultra-clean, premium button inspired by modern trends. Focuses on typography, precise spacing, and subtle interactions."
      variants={["solid", "outline", "ghost", "soft", "link"]}
      activeVariant={previewVariant}
      onVariantChange={setPreviewVariant}
      isVirtualScreen={true} colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor}
      extraControls={extraControls}
    >
      <div className="w-full flex items-center justify-center min-h-100">
        <div className="flex flex-col items-center gap-10 w-full max-w-4xl border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-12 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-center gap-8 w-full">
            <MinimalButton variant={previewVariant as any} color={previewColor} shape={previewShape} spacing={previewSpacing} theme={previewTheme} {...previewStyles("color", "theme", "spacing")}>Minimal Button</MinimalButton>
            <MinimalButton variant={previewVariant as any} color={previewColor} shape={previewShape} spacing={previewSpacing} theme={previewTheme} icon={<Star />} {...previewStyles("color", "theme", "spacing")}>Left Icon</MinimalButton>
            <MinimalButton variant={previewVariant as any} color={previewColor} shape={previewShape} spacing={previewSpacing} theme={previewTheme} icon={<Star />} iconPosition="right" {...previewStyles("color", "theme", "spacing")}>Tail Icon</MinimalButton>
          </div>
          
          <div className="w-full max-w-2xl h-px bg-zinc-200 dark:bg-zinc-800 my-2" />

          <div className="flex flex-wrap items-center justify-center gap-8 w-full">
            <MinimalButton variant={previewVariant as any} color={previewColor} shape={previewShape} spacing={previewSpacing} theme={previewTheme} loading {...previewStyles("color", "theme", "spacing")}>Processing</MinimalButton>
            <MinimalButton variant={previewVariant as any} color={previewColor} shape={previewShape} spacing={previewSpacing} theme={previewTheme} disabled {...previewStyles("color", "theme", "spacing")}>Disabled State</MinimalButton>
          </div>
        </div>
      </div>
    </PreviewContainer>
  );
};
