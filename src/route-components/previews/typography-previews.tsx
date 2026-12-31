"use client";

import { usePreviewStyles } from "@/route-components/preview-engine/preview-styles";

import React from "react";
import {
  Heading,
  Text,
  Label,
  Code,
} from "@/components/ui/typography";
import { PreviewContainer } from "../preview-engine/PreviewContainer";

export const TextSystemPreview: React.FC = () => {
  const previewStyles = usePreviewStyles();
  return (
    <PreviewContainer title="Text System" description="A robust and fully responsive typography system." align="start">
      <div className="max-w-2xl w-full flex flex-col gap-8 select-text text-left">
        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-widest text-blue-500" {...previewStyles("color", "spacing")}>
            Semantic Headings
          </Label>
          <Heading variant="h1" {...previewStyles("color", "spacing")}>Heading 1</Heading>
          <Heading variant="h2" {...previewStyles("color", "spacing")}>Heading 2</Heading>
          <Heading variant="h3" {...previewStyles("color", "spacing")}>Heading 3</Heading>
        </div>
        <div className="space-y-4">
          <Label className="text-xs uppercase tracking-widest text-emerald-500" {...previewStyles("color", "spacing")}>
            Text Variants
          </Label>
          <Text variant="lead" {...previewStyles("color", "spacing")}>
            This is a lead paragraph with larger font and muted color.
          </Text>
          <Text {...previewStyles("color", "spacing")}>
            This is the default body text that users will read most of the time.
          </Text>
          <Text variant="large" {...previewStyles("color", "spacing")}>This is large text for emphasis.</Text>
          <Text variant="muted" {...previewStyles("color", "spacing")}>
            This is muted text for secondary information.
          </Text>
          <Text variant="blockquote" {...previewStyles("color", "spacing")}>
            &quot;This is a blockquote variant for citing sources or
            highlighting quotes.&quot;
          </Text>
        </div>
        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-widest text-orange-500" {...previewStyles("color", "spacing")}>
            Form Elements
          </Label>
          <div className="flex flex-col gap-2">
            <Label {...previewStyles("color", "spacing")}>Input Label</Label>
            <div className="flex items-center gap-2">
              <Code {...previewStyles("color", "spacing")}>npm install futureuikit</Code>
            </div>
          </div>
        </div>
      </div>
    </PreviewContainer>
  );
};
