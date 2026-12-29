"use client";

import { PublicPremiumPreview } from "@/components/internal/public-premium-preview";

import React, { useState } from "react";
import { Calendar } from "@/components/ui/calendar";

import { Select, SelectTrigger, SelectContent, SelectSearch, SelectList, SelectGroup, SelectItem } from "@/components/ui/select";
import { FileUpload, UploadDropzone, FileState } from "@/components/ui/file-upload";

import { OtpInput } from "@/components/ui/otp-input";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import { Check as CheckIcon, AlertCircle as AlertCircleIcon, Layers } from "lucide-react";
import { PreviewContainer, DEFAULT_COLORS } from "../preview-engine/PreviewContainer";
import { useTheme } from "@/contexts/ThemeContext";

export const PremiumOtpInputPreview: React.FC = () => {
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
  const { theme } = useTheme();
  const [length, setLength] = useState<number>(6);
  const [spacing, setSpacing] = useState<"default" | "2x" | "4x" | "6x" | "8x">("default");

  return (
    <PreviewContainer
      title="Premium OTP Input"
      description="A highly polished, production-ready OTP Verification Input Component with premium micro-interactions."
      variants={["4-digit", "6-digit", "8-digit"]}
      activeVariant={`${length}-digit`}
      onVariantChange={(v) => setLength(parseInt(v))}
      extraControls={
        <div className="flex flex-col gap-6 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["default", "2x", "4x", "6x", "8x"] as const).map((s) => (
                <button 
                  key={s} 
                  onClick={() => setSpacing(s)} 
                  className={cn(
                    "px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", 
                    spacing === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      } colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor}
    >
      <div className={cn(
        "flex flex-col items-center justify-center w-full h-full p-8 md:p-12 transition-colors duration-500 rounded-3xl",
        theme === "dark" ? "bg-zinc-950" : "bg-zinc-50"
      )}>
        <div className="w-full max-w-2xl flex flex-col items-center gap-12">
          <div className="text-center space-y-4">
            <Badge variant="outline" className={cn("mb-2 px-3 py-1 animate-pulse", previewColor === "default" ? "text-foreground border-border" : `text-${previewColor}-500 border-${previewColor}-500/20`)}>
              Security Protocol Alpha
            </Badge>
            <h3 className={cn(
              "text-3xl md:text-4xl font-display font-black tracking-tight",
              theme === "dark" ? "text-white" : "text-zinc-900"
            )}>
              Verify Your Identity
            </h3>
            <p className={cn(
              "text-sm md:text-base max-w-md mx-auto leading-relaxed",
              theme === "dark" ? "text-zinc-500" : "text-zinc-600"
            )}>
              We&apos;ve sent a <span className={cn("font-bold", previewColor === "default" ? "text-foreground" : `text-${previewColor}-500`)}>{length}-digit</span> verification code to your registered device.
            </p>
          </div>
          
          <div className="w-full flex justify-center py-4">
            <OtpInput 
              key={`${length}-${theme}-${spacing}-${previewColor}`}
              length={length} 
              theme={theme}
              spacing={spacing}
              color={previewColor}
              onVerify={async (code) => {
                await new Promise(resolve => setTimeout(resolve, 2000));
                return code === "1234" || code === "123456" || code === "12345678" || code === "1234567890";
              }} 

            />
          </div>

          <div className="flex flex-col items-center gap-4">
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold opacity-40">
              Didn&apos;t receive the code?
            </p>
            <button className={cn("text-xs font-black uppercase tracking-tighter transition-colors underline underline-offset-8", previewColor === "default" ? "text-foreground decoration-border hover:text-muted-foreground" : `text-${previewColor}-500 decoration-${previewColor}-500/30 hover:text-${previewColor}-400`)}>
              Resend Verification Code
            </button>
          </div>
        </div>
      </div>
    </PreviewContainer>
  );
};

export const CalendarPreview: React.FC = () => {
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
    const [previewTheme, setPreviewTheme] = React.useState<any>("default");
    const [previewShape, setPreviewShape] = React.useState<any>("default");
    const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");
    const [previewShadow, setPreviewShadow] = React.useState<any>("default");
    const [previewAllowFuture, setPreviewAllowFuture] = React.useState(false);
    const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <PreviewContainer
      title="Calendar"
      description="A modern, fully responsive calendar component for date selection supporting multiple themes and layouts." 
      colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor} 
      variants={["solid", "outline", "ghost", "link"]} activeVariant={previewVariant} onVariantChange={setPreviewVariant}
      extraControls={
        <>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Theme</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["default", "modern", "clean", "futuristic", "brutal", "halftone"] as const).map(s => (
                <button key={s} onClick={() => setPreviewTheme(s)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap ${previewTheme === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["default", "square", "rounded", "sharp"] as const).map(s => (
                <button key={s} onClick={() => setPreviewShape(s)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap ${previewShape === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["default", "2x", "4x", "6x", "8x"] as const).map(s => (
                <button key={s} onClick={() => setPreviewSpacing(s)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap ${previewSpacing === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shadow</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["default", "none", "xxs", "xs", "sm", "md", "lg", "xl", "xxl"] as const).map(s => (
                <button key={s} onClick={() => setPreviewShadow(s)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap ${previewShadow === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Future Dates</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              <button onClick={() => setPreviewAllowFuture(!previewAllowFuture)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap ${previewAllowFuture ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}>
                {previewAllowFuture ? "Allowed" : "Blocked"}
              </button>
            </div>
          </div>
        </>
      }
    >
      <div className="w-full flex items-center justify-center p-4 md:p-12 min-h-125">
        <Calendar
          value={date}
          onChange={setDate}
          color={previewColor} variant={previewVariant} theme={previewTheme} shape={previewShape} spacing={previewSpacing} shadow={previewShadow} allowFutureDates={previewAllowFuture}
        />
      </div>
    </PreviewContainer>
  );
};

export const CalculatorPreview: React.FC = () => <PublicPremiumPreview slug="calculator" />;

export const DynamicFormPreview: React.FC = () => <PublicPremiumPreview slug="dynamic-form" />;

export const SelectPreview: React.FC = () => {
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
    const [previewShape, setPreviewShape] = React.useState<any>("default");
    const [previewSize, setPreviewSize] = React.useState<any>("default");
    const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");
  const [value, setValue] = useState<string | string[]>("");
  const [multiValue, setMultiValue] = useState<string | string[]>(["apple"]);

  return (
    <PreviewContainer
      title="Advanced Select"
      description="Feature-rich select components with virtualization, multi-select, and search." colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor} variants={["solid", "outline", "ghost", "link"]} activeVariant={previewVariant} onVariantChange={setPreviewVariant}
      extraControls={
        <>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["default", "square", "rounded", "sharp"] as const).map(s => (
                <button key={s} onClick={() => setPreviewShape(s)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap ${previewShape === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Size</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["default", "sm", "md", "lg", "xl"] as const).map(s => (
                <button key={s} onClick={() => setPreviewSize(s)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap ${previewSize === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["default", "2x", "4x", "6x", "8x"] as const).map(s => (
                <button key={s} onClick={() => setPreviewSpacing(s)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap ${previewSpacing === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}>{s}</button>
              ))}
            </div>
          </div>
        </>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl m-auto">
        <div className="space-y-4">
          <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground px-1">Single Selection</h4>
          <Select value={value as string} onValueChange={setValue} color={previewColor} variant={previewVariant} shape={previewShape} size={previewSize} spacing={previewSpacing}>
            <SelectTrigger placeholder="Pick a fruit..." />
            <SelectContent>
              <SelectSearch placeholder="Search fruits..." />
              <SelectList>
                <SelectGroup>
                  <SelectItem value="apple">Apple</SelectItem>
                  <SelectItem value="banana">Banana</SelectItem>
                  <SelectItem value="blueberry">Blueberry</SelectItem>
                  <SelectItem value="cherry">Cherry</SelectItem>
                </SelectGroup>
              </SelectList>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground px-1">Multi-Select + Search</h4>
          <Select multiSelect value={multiValue} onValueChange={setMultiValue} color={previewColor} variant={previewVariant} shape={previewShape} size={previewSize} spacing={previewSpacing}>
            <SelectTrigger placeholder="Choose multiple..." />
            <SelectContent>
              <SelectSearch placeholder="Filter options..." />
              <SelectList>
                <SelectItem value="apple">Apple</SelectItem>
                <SelectItem value="banana">Banana</SelectItem>
                <SelectItem value="orange">Orange</SelectItem>
                <SelectItem value="strawberry">Strawberry</SelectItem>
                <SelectItem value="watermelon">Watermelon</SelectItem>
              </SelectList>
            </SelectContent>
          </Select>
        </div>
      </div>
    </PreviewContainer>
  );
};

export const FileUploadPreview: React.FC = () => {
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
  const [files, setFiles] = useState<FileState[]>([]);

  return (
    <PreviewContainer
      title="File Upload"
      description="Premium drag-and-drop file upload with progress tracking and previews." colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor} variants={["solid", "outline", "ghost", "link"]} activeVariant={previewVariant} onVariantChange={setPreviewVariant}
    >
      <div className="w-full max-w-2xl m-auto space-y-8">
        <FileUpload
          maxFiles={5}
          maxSize={10 * 1024 * 1024}
          onFilesChange={setFiles} color={previewColor} variant={previewVariant}
        >
          <UploadDropzone />
          <div className="mt-8 space-y-4">
            {files.map((fileState) => (
              <div key={fileState.id} className="p-4 border rounded-xl bg-card space-y-2">
                <div className="flex items-center justify-between">
                  <div className="shrink-0 h-10 w-10 bg-muted rounded-lg flex items-center justify-center">
                    <Layers className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 px-4 min-w-0">
                    <p className="text-sm font-medium truncate">{fileState.file.name}</p>
                    <p className="text-xs text-muted-foreground">{(fileState.file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  {fileState.status === "uploading" && <div className="text-xs animate-pulse text-primary">Uploading...</div>}
                  {fileState.status === "error" && <AlertCircleIcon className="w-5 h-5 text-destructive" />}
                  {fileState.status === "success" && <CheckIcon className="w-5 h-5 text-emerald-500" />}
                </div>
              </div>
            ))}
          </div>
        </FileUpload>
      </div>
    </PreviewContainer>
  );
};

export const FormBuilderPreview: React.FC = () => <PublicPremiumPreview slug="form-builder" />;

export const OTPVerificationPreview: React.FC = () => <PublicPremiumPreview slug="otp-verification" />;

export const FilterBuilderPreview: React.FC = () => <PublicPremiumPreview slug="filter-builder" />;
