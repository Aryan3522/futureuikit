"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from "react";
import { useEditor, EditorContent as TiptapEditorContent, Editor, ReactRenderer } from "@tiptap/react";
import { BubbleMenu as TiptapBubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Image from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableCell } from "@tiptap/extension-table-cell";
import { TextAlign } from "@tiptap/extension-text-align";
import { Color } from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import { Highlight } from "@tiptap/extension-highlight";
import { Underline } from "@tiptap/extension-underline";
import { Extension } from "@tiptap/core";
import Suggestion from "@tiptap/suggestion";
import tippy, { type Instance as TippyInstance } from "tippy.js";
import {
  Bold,
  Italic,
  Strikethrough,
  Underline as UnderlineIcon,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  List,
  ListOrdered,
  Quote,
  Minus,
  Link as LinkIcon,
  Image as ImageIcon,
  Table as TableIcon,
  CheckSquare,
  MessageSquare,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Palette,
  Highlighter,
  Brush,
  Square,
} from "lucide-react";
import { PreviewContainer, DEFAULT_COLORS } from "@/route-components/preview-engine/PreviewContainer";
import {
  DEMO_SHAPES,
  DEMO_SPACINGS,
  useDemoPreset,
  type DemoColor,
  type DemoShape,
  type DemoSpacing,
} from "./demo-shell";
import { cn } from "@/lib/utils";

type RteVariant = "default" | "minimal" | "writing" | "enterprise" | "glass";

interface RteContextType {
  editor: Editor | null;
  variant: RteVariant;
  color: DemoColor;
  shape: DemoShape;
  spacing: DemoSpacing;
}

const RteContext = createContext<RteContextType | null>(null);

function useRte() {
  const ctx = useContext(RteContext);
  if (!ctx) throw new Error("useRte must be used within RichTextEditorDemo");
  return ctx;
}

const RTE_COLOR_MAP: Record<DemoColor, { ring: string; activeBg: string; activeText: string; proseClass: string }> = {
  default: { ring: "focus-within:ring-zinc-900/20 dark:focus-within:ring-zinc-100/20", activeBg: "bg-muted", activeText: "text-foreground", proseClass: "prose-a:text-zinc-900 dark:prose-a:text-zinc-100 prose-a:decoration-zinc-900/50 dark:prose-a:decoration-zinc-100/50" },
  blue: { ring: "focus-within:ring-blue-500/20", activeBg: "bg-blue-50 dark:bg-blue-900/20", activeText: "text-blue-600 dark:text-blue-400", proseClass: "prose-a:text-blue-600" },
  emerald: { ring: "focus-within:ring-emerald-500/20", activeBg: "bg-emerald-50 dark:bg-emerald-900/20", activeText: "text-emerald-600 dark:text-emerald-400", proseClass: "prose-a:text-emerald-600" },
  rose: { ring: "focus-within:ring-rose-500/20", activeBg: "bg-rose-50 dark:bg-rose-900/20", activeText: "text-rose-600 dark:text-rose-400", proseClass: "prose-a:text-rose-600" },
  amber: { ring: "focus-within:ring-amber-500/20", activeBg: "bg-amber-50 dark:bg-amber-900/20", activeText: "text-amber-600 dark:text-amber-400", proseClass: "prose-a:text-amber-600" },
  violet: { ring: "focus-within:ring-violet-500/20", activeBg: "bg-violet-50 dark:bg-violet-900/20", activeText: "text-violet-600 dark:text-violet-400", proseClass: "prose-a:text-violet-600" },
  indigo: { ring: "focus-within:ring-indigo-500/20", activeBg: "bg-indigo-50 dark:bg-indigo-900/20", activeText: "text-indigo-600 dark:text-indigo-400", proseClass: "prose-a:text-indigo-600" },
  sky: { ring: "focus-within:ring-sky-500/20", activeBg: "bg-sky-50 dark:bg-sky-900/20", activeText: "text-sky-600 dark:text-sky-400", proseClass: "prose-a:text-sky-600" },
  slate: { ring: "focus-within:ring-slate-500/20", activeBg: "bg-slate-50 dark:bg-slate-900/20", activeText: "text-slate-600 dark:text-slate-300", proseClass: "prose-a:text-slate-600" },
  orange: { ring: "focus-within:ring-orange-500/20", activeBg: "bg-orange-50 dark:bg-orange-900/20", activeText: "text-orange-600 dark:text-orange-400", proseClass: "prose-a:text-orange-600" },
};

const getRteShape = (shape: DemoShape, el: "container" | "button" = "container") => {
  switch (shape) {
    case "square": return "rounded-none";
    case "sharp": return "rounded-[2px]";
    case "rounded": return el === "container" ? "rounded-2xl" : "rounded-xl";
    default: return el === "container" ? "rounded-xl" : "rounded-md";
  }
};

const getRteSpacing = (spacing: DemoSpacing, el: "container" | "toolbar" | "button" = "container") => {
  if (el === "button") {
    switch (spacing) {
      case "2x": return "p-1.5";
      case "6x": return "p-2.5";
      case "8x": return "p-3";
      default: return "p-2";
    }
  }
  if (el === "toolbar") {
    switch (spacing) {
      case "2x": return "p-1.5 gap-0.5";
      case "6x": return "p-3 gap-2";
      case "8x": return "p-4 gap-3";
      default: return "p-2 gap-1";
    }
  }
  switch (spacing) {
    case "2x": return "p-2 sm:p-4";
    case "6x": return "p-6 sm:p-8";
    case "8x": return "p-8 sm:p-12";
    default: return "p-4 sm:p-6";
  }
};

const CustomHighlight = Highlight.extend({
  addAttributes() {
    return {
      color: { default: null },
      variant: { default: "rectangle" },
    };
  },
  renderHTML({ HTMLAttributes }) {
    let style = "";
    if (HTMLAttributes.variant === "marker") {
      style = `background: linear-gradient(to bottom, transparent 40%, ${HTMLAttributes.color || "#bbf7d0"} 40%, ${HTMLAttributes.color || "#bbf7d0"} 90%, transparent 90%); padding: 0 4px; border-radius: 2px;`;
    } else if (HTMLAttributes.variant === "brush") {
      style = `background-color: ${HTMLAttributes.color || "#fbcfe8"}; border-radius: 2px 10px 4px 12px; padding: 2px 6px;`;
    } else {
      style = `background-color: ${HTMLAttributes.color || "#fef08a"}; border-radius: 4px; padding: 2px 4px;`;
    }
    return ["mark", { style, "data-variant": HTMLAttributes.variant }, 0];
  },
});

interface SlashCommandItem {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  command: (args: { editor: Editor; range: { from: number; to: number } }) => void;
}

const SLASH_COMMANDS: SlashCommandItem[] = [
  { title: "Text", description: "Just start typing with plain text.", icon: MessageSquare, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setParagraph().run() },
  { title: "Heading 1", description: "Big section heading.", icon: Heading1, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode("heading", { level: 1 }).run() },
  { title: "Heading 2", description: "Medium section heading.", icon: Heading2, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode("heading", { level: 2 }).run() },
  { title: "Heading 3", description: "Small section heading.", icon: Heading3, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode("heading", { level: 3 }).run() },
  { title: "Heading 4", description: "Extra small section heading.", icon: Heading4, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode("heading", { level: 4 }).run() },
  { title: "Heading 5", description: "Tiny section heading.", icon: Heading5, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode("heading", { level: 5 }).run() },
  { title: "Heading 6", description: "Smallest section heading.", icon: Heading6, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode("heading", { level: 6 }).run() },
  { title: "To-do List", description: "Track tasks with a to-do list.", icon: CheckSquare, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleTaskList().run() },
  { title: "Bullet List", description: "Create a simple bulleted list.", icon: List, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleBulletList().run() },
  { title: "Numbered List", description: "Create a list with numbering.", icon: ListOrdered, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleOrderedList().run() },
  { title: "Quote", description: "Capture a quote.", icon: Quote, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleBlockquote().run() },
  { title: "Code", description: "Capture a code snippet.", icon: Code, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleCodeBlock().run() },
  { title: "Divider", description: "Visually divide blocks.", icon: Minus, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHorizontalRule().run() },
  { title: "Table", description: "Add a simple table.", icon: TableIcon, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
  {
    title: "Image",
    description: "Insert an image URL.",
    icon: ImageIcon,
    command: ({ editor, range }) => {
      const url = window.prompt("Image URL:");
      if (url) editor.chain().focus().deleteRange(range).setImage({ src: url }).run();
      else editor.chain().focus().deleteRange(range).run();
    },
  },
  { title: "Align Left", description: "Align text to the left.", icon: AlignLeft, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setTextAlign("left").run() },
  { title: "Align Center", description: "Align text to the center.", icon: AlignCenter, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setTextAlign("center").run() },
  { title: "Align Right", description: "Align text to the right.", icon: AlignRight, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setTextAlign("right").run() },
  { title: "Align Justify", description: "Justify text.", icon: AlignJustify, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setTextAlign("justify").run() },
  { title: "Color Red", description: "Make text red.", icon: Palette, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setColor("#ef4444").run() },
  { title: "Color Blue", description: "Make text blue.", icon: Palette, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setColor("#3b82f6").run() },
  { title: "Color Green", description: "Make text green.", icon: Palette, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setColor("#22c55e").run() },
  { title: "Highlight Rectangle", description: "Solid background highlight.", icon: Square, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHighlight({ color: "#fef08a", variant: "rectangle" } as Parameters<ReturnType<Editor["chain"]>["setHighlight"]>[0]).run() },
  { title: "Highlight Marker", description: "Realistic marker effect.", icon: Highlighter, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHighlight({ color: "#bbf7d0", variant: "marker" } as Parameters<ReturnType<Editor["chain"]>["setHighlight"]>[0]).run() },
  { title: "Highlight Brush", description: "Painted brush stroke effect.", icon: Brush, command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHighlight({ color: "#fbcfe8", variant: "brush" } as Parameters<ReturnType<Editor["chain"]>["setHighlight"]>[0]).run() },
];

interface CommandListHandle {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean;
}

const CommandList = forwardRef<CommandListHandle, { items: SlashCommandItem[]; command: (item: SlashCommandItem) => void }>((props, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const safeIndex = props.items.length ? Math.min(selectedIndex, props.items.length - 1) : 0;

  useEffect(() => {
    itemRefs.current[safeIndex]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [safeIndex]);

  const selectItem = (index: number) => {
    const item = props.items[index];
    if (item) props.command(item);
  };

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === "ArrowUp") {
        setSelectedIndex((prev) => (Math.min(prev, Math.max(0, props.items.length - 1)) + props.items.length - 1) % props.items.length);
        return true;
      }
      if (event.key === "ArrowDown") {
        setSelectedIndex((prev) => (Math.min(prev, Math.max(0, props.items.length - 1)) + 1) % props.items.length);
        return true;
      }
      if (event.key === "Enter") {
        selectItem(safeIndex);
        return true;
      }
      return false;
    },
  }));

  if (!props.items.length) return null;

  return (
    <div className="bg-popover text-popover-foreground rounded-lg border border-border/50 p-2 w-72 flex flex-col gap-1 max-h-[300px] overflow-y-auto z-50">
      <div className="px-2 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
        Commands
      </div>
      {props.items.map((item, index) => {
        const Icon = item.icon;
        return (
          <button
            key={item.title}
            type="button"
            ref={(el) => { itemRefs.current[index] = el; }}
            onClick={() => selectItem(index)}
            className={cn(
              "flex items-center gap-3 px-2 py-1.5 rounded-md text-sm text-left transition-colors w-full cursor-pointer",
              index === safeIndex ? "bg-accent text-accent-foreground" : "hover:bg-muted/50"
            )}
          >
            <div className="w-8 h-8 flex items-center justify-center bg-background rounded border shrink-0">
              <Icon className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex flex-col flex-1 truncate">
              <span className="font-medium text-sm">{item.title}</span>
              <span className="text-xs text-muted-foreground truncate">{item.description}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
});
CommandList.displayName = "CommandList";

const renderSlashItems = () => {
  let component: ReactRenderer<CommandListHandle> | null = null;
  let popup: TippyInstance[] = [];

  return {
    onStart: (props: { editor: Editor; clientRect?: (() => DOMRect | null) | null; items: SlashCommandItem[]; command: (item: SlashCommandItem) => void }) => {
      component = new ReactRenderer(CommandList, { props, editor: props.editor });
      if (!props.clientRect) return;
      popup = tippy("body", {
        getReferenceClientRect: props.clientRect as () => DOMRect,
        appendTo: () => document.body,
        content: component.element,
        showOnCreate: true,
        interactive: true,
        trigger: "manual",
        placement: "bottom-start",
      });
    },
    onUpdate(props: { clientRect?: (() => DOMRect | null) | null; items: SlashCommandItem[]; command: (item: SlashCommandItem) => void }) {
      component?.updateProps(props);
      if (!props.clientRect || !popup[0]) return;
      popup[0].setProps({ getReferenceClientRect: props.clientRect as () => DOMRect });
    },
    onKeyDown(props: { event: KeyboardEvent }) {
      if (props.event.key === "Escape") {
        popup[0]?.hide();
        return true;
      }
      return component?.ref?.onKeyDown(props) ?? false;
    },
    onExit() {
      popup[0]?.destroy();
      component?.destroy();
    },
  };
};

const SlashCommandsExtension = Extension.create<{
  suggestion: {
    char?: string;
    command?: (args: { editor: Editor; range: { from: number; to: number }; props: SlashCommandItem }) => void;
    items?: (args: { query: string }) => SlashCommandItem[];
    render?: typeof renderSlashItems;
  };
}>({
  name: "slash-commands",
  addOptions() {
    return {
      suggestion: {
        char: "/",
        command: ({ editor, range, props }: { editor: Editor; range: { from: number; to: number }; props: SlashCommandItem }) => {
          props.command({ editor, range });
        },
      },
    };
  },
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ];
  },
});

const INITIAL_RTE_CONTENT = `
  <h1>Welcome to the Rich Text Editor ✨</h1>
  <p>This is a highly customizable, Notion-like editor built with Tiptap. It's fully functional out of the box and supports various modern features.</p>
  <p><strong>Try these interactions:</strong></p>
  <ul data-type="taskList">
    <li data-type="taskItem" data-checked="false">Type <code>/</code> on a new line to open the <strong>Slash Command menu</strong>.</li>
    <li data-type="taskItem" data-checked="false">Select any text to see the floating <strong>Bubble Menu</strong> for quick formatting.</li>
    <li data-type="taskItem" data-checked="false">Write markdown shortcuts like <code># </code> for headings or <code>&gt; </code> for blockquotes.</li>
  </ul>
  <blockquote>"The best tools get out of your way and let you focus on what matters most."</blockquote>
  <pre><code>function test() {\n  console.log('It even has code blocks!');\n}</code></pre>
  <p>You can also insert tables and images seamlessly.</p>
`;

function RteToolbarButton({
  onClick,
  isActive,
  icon,
  title,
}: {
  onClick: () => void;
  isActive: boolean;
  icon: React.ReactNode;
  title: string;
}) {
  const { color, shape, spacing } = useRte();
  const activeTheme = RTE_COLOR_MAP[color];
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cn(
        "transition-colors flex items-center justify-center outline-none cursor-pointer",
        getRteShape(shape, "button"),
        getRteSpacing(spacing, "button"),
        isActive ? cn(activeTheme.activeBg, activeTheme.activeText) : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      )}
    >
      {icon}
    </button>
  );
}

function RteToolbar() {
  const { editor, variant, spacing } = useRte();

  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("URL", previousUrl);
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  if (!editor || variant === "writing") return null;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center border-b",
        getRteSpacing(spacing, "toolbar"),
        variant === "minimal" && "border-none px-0 pb-4",
        variant === "glass" && "border-border/30 bg-background/20 backdrop-blur-md",
        variant === "enterprise" && "bg-muted/50 border-border"
      )}
    >
      <RteToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive("bold")} icon={<Bold className="w-4 h-4" />} title="Bold" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive("italic")} icon={<Italic className="w-4 h-4" />} title="Italic" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive("underline")} icon={<UnderlineIcon className="w-4 h-4" />} title="Underline" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor.isActive("strike")} icon={<Strikethrough className="w-4 h-4" />} title="Strikethrough" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleCode().run()} isActive={editor.isActive("code")} icon={<Code className="w-4 h-4" />} title="Code" />
      <RteToolbarButton onClick={setLink} isActive={editor.isActive("link")} icon={<LinkIcon className="w-4 h-4" />} title="Link" />
      <div className="w-px h-4 bg-border mx-1" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} isActive={editor.isActive("heading", { level: 1 })} icon={<Heading1 className="w-4 h-4" />} title="Heading 1" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor.isActive("heading", { level: 2 })} icon={<Heading2 className="w-4 h-4" />} title="Heading 2" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} isActive={editor.isActive("heading", { level: 3 })} icon={<Heading3 className="w-4 h-4" />} title="Heading 3" />
      <div className="w-px h-4 bg-border mx-1" />
      <RteToolbarButton onClick={() => editor.chain().focus().setTextAlign("left").run()} isActive={editor.isActive({ textAlign: "left" })} icon={<AlignLeft className="w-4 h-4" />} title="Align Left" />
      <RteToolbarButton onClick={() => editor.chain().focus().setTextAlign("center").run()} isActive={editor.isActive({ textAlign: "center" })} icon={<AlignCenter className="w-4 h-4" />} title="Align Center" />
      <RteToolbarButton onClick={() => editor.chain().focus().setTextAlign("right").run()} isActive={editor.isActive({ textAlign: "right" })} icon={<AlignRight className="w-4 h-4" />} title="Align Right" />
      <RteToolbarButton onClick={() => editor.chain().focus().setTextAlign("justify").run()} isActive={editor.isActive({ textAlign: "justify" })} icon={<AlignJustify className="w-4 h-4" />} title="Align Justify" />
      <div className="w-px h-4 bg-border mx-1" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive("bulletList")} icon={<List className="w-4 h-4" />} title="Bullet List" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive("orderedList")} icon={<ListOrdered className="w-4 h-4" />} title="Ordered List" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleTaskList().run()} isActive={editor.isActive("taskList")} icon={<CheckSquare className="w-4 h-4" />} title="Task List" />
      <div className="w-px h-4 bg-border mx-1" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor.isActive("blockquote")} icon={<Quote className="w-4 h-4" />} title="Quote" />
      <RteToolbarButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} isActive={editor.isActive("codeBlock")} icon={<Code className="w-4 h-4" />} title="Code Block" />
    </div>
  );
}

function RteBubbleMenu() {
  const { editor, color, shape } = useRte();
  const activeTheme = RTE_COLOR_MAP[color];
  if (!editor) return null;

  const btns = [
    { run: () => editor.chain().focus().toggleBold().run(), active: editor.isActive("bold"), icon: <Bold className="w-3.5 h-3.5" />, label: "Bold" },
    { run: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive("italic"), icon: <Italic className="w-3.5 h-3.5" />, label: "Italic" },
    { run: () => editor.chain().focus().toggleUnderline().run(), active: editor.isActive("underline"), icon: <UnderlineIcon className="w-3.5 h-3.5" />, label: "Underline" },
    { run: () => editor.chain().focus().toggleStrike().run(), active: editor.isActive("strike"), icon: <Strikethrough className="w-3.5 h-3.5" />, label: "Strikethrough" },
    { run: () => editor.chain().focus().toggleCode().run(), active: editor.isActive("code"), icon: <Code className="w-3.5 h-3.5" />, label: "Code" },
  ];

  return (
    <TiptapBubbleMenu editor={editor} className={cn("flex overflow-hidden items-center bg-popover text-popover-foreground border z-50", getRteShape(shape, "container"))}>
      {btns.map((b) => (
        <button
          key={b.label}
          type="button"
          aria-label={b.label}
          onClick={b.run}
          className={cn(
            "p-2.5 transition-colors flex items-center justify-center outline-none cursor-pointer",
            b.active ? cn(activeTheme.activeBg, activeTheme.activeText) : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          {b.icon}
        </button>
      ))}
    </TiptapBubbleMenu>
  );
}

function RichTextEditorInstance({
  variant,
  color,
  shape,
  spacing,
}: {
  variant: RteVariant;
  color: DemoColor;
  shape: DemoShape;
  spacing: DemoSpacing;
}) {
  const activeTheme = RTE_COLOR_MAP[color];

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        link: false,
        underline: false,
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        codeBlock: { HTMLAttributes: { class: "bg-muted text-muted-foreground rounded-md p-4 font-mono text-sm my-4 overflow-x-auto" } },
        blockquote: { HTMLAttributes: { class: "border-l-4 border-border pl-4 py-1 italic text-muted-foreground my-4" } },
      }),
      Underline,
      TextStyle,
      Color,
      CustomHighlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Press '/' for commands, or start typing...", emptyEditorClass: "is-editor-empty" }),
      Link.configure({ openOnClick: false, HTMLAttributes: { class: "underline underline-offset-4 transition-all cursor-pointer" } }),
      TaskList.configure({ HTMLAttributes: { class: "not-prose pl-2 my-4 space-y-1" } }),
      TaskItem.configure({ nested: true, HTMLAttributes: { class: "flex items-start gap-2 my-1" } }),
      Image.configure({ HTMLAttributes: { class: "rounded-lg border max-w-full h-auto my-4" } }),
      Table.configure({ resizable: true, HTMLAttributes: { class: "w-full border-collapse border border-border my-4" } }),
      TableRow,
      TableHeader.configure({ HTMLAttributes: { class: "border border-border bg-muted/50 p-2 font-bold text-left" } }),
      TableCell.configure({ HTMLAttributes: { class: "border border-border p-2" } }),
      SlashCommandsExtension.configure({
        suggestion: {
          items: ({ query }: { query: string }) =>
            SLASH_COMMANDS.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())),
          render: renderSlashItems,
        },
      }),
    ],
    content: INITIAL_RTE_CONTENT,
    editorProps: {
      attributes: {
        class: cn(
          "prose prose-neutral dark:prose-invert max-w-none focus:outline-none min-h-[260px] w-full h-full select-text",
          "prose-headings:font-bold prose-headings:tracking-tight prose-headings:mt-6 prose-headings:mb-3",
          "prose-h1:text-3xl sm:prose-h1:text-4xl prose-h2:text-2xl prose-h3:text-xl",
          "prose-p:leading-relaxed prose-p:text-sm sm:prose-p:text-base prose-p:mt-2 prose-p:mb-3",
          "prose-a:no-underline hover:prose-a:underline",
          activeTheme.proseClass,
          "prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-sm prose-code:before:content-none prose-code:after:content-none",
          "prose-img:rounded-xl prose-hr:border-border",
          "[&_.is-editor-empty:before]:content-[attr(data-placeholder)] [&_.is-editor-empty:before]:text-muted-foreground [&_.is-editor-empty:before]:float-left [&_.is-editor-empty:before]:pointer-events-none"
        ),
      },
    },
  });

  return (
    <RteContext.Provider value={{ editor, variant, color, shape, spacing }}>
      <div
        className={cn(
          "w-full min-h-[480px] flex flex-col focus-within:ring-2 transition-all",
          getRteShape(shape, "container"),
          variant === "default" && "bg-background border",
          variant === "minimal" && "bg-transparent border-none",
          variant === "writing" && "bg-background w-full max-w-[900px] mx-auto border-none",
          variant === "enterprise" && "bg-card border border-border",
          variant === "glass" && "bg-background/40 backdrop-blur-xl border border-border/50",
          variant !== "minimal" && variant !== "writing" && activeTheme.ring
        )}
      >
        <RteToolbar />
        <div
          className={cn(
            "flex-1 overflow-y-auto w-full flex flex-col",
            getRteSpacing(spacing, "container"),
            variant === "minimal" && "py-4",
            variant === "writing" && "py-10 px-4 sm:px-8 text-lg w-full max-w-[800px] mx-auto",
            variant === "enterprise" && "bg-card"
          )}
        >
          <TiptapEditorContent editor={editor} className="flex-1 w-full" />
        </div>
        <RteBubbleMenu />
      </div>
    </RteContext.Provider>
  );
}

export function RichTextEditorDemo() {
  const preset = useDemoPreset();
  const [variant, setVariant] = useState<RteVariant>("default");
  const [previewColor, setPreviewColor] = useState<DemoColor>(preset?.color ?? "default");
  const [shape, setShape] = useState<DemoShape>(preset?.shape ?? "default");
  const [spacing, setSpacing] = useState<DemoSpacing>(preset?.spacing ?? "default");

  const pillClass = (active: boolean, uppercase = false) =>
    cn(
      "px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer",
      uppercase ? "uppercase" : "capitalize",
      active ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
    );

  return (
    <PreviewContainer
      title="Rich Text Editor"
      description="A powerful Notion-style rich text editor built with Tiptap."
      variants={["default", "minimal", "writing", "enterprise", "glass"]}
      activeVariant={variant}
      onVariantChange={(v) => setVariant(v as RteVariant)}
      colors={DEFAULT_COLORS}
      activeColor={previewColor}
      onColorChange={(c) => setPreviewColor(c as DemoColor)}
      extraControls={
        <div className="flex flex-col gap-5 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
              Shape
            </span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {DEMO_SHAPES.map((s) => (
                <button key={s} type="button" onClick={() => setShape(s)} className={pillClass(shape === s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
              Spacing
            </span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {DEMO_SPACINGS.map((sp) => (
                <button key={sp} type="button" onClick={() => setSpacing(sp)} className={pillClass(spacing === sp, true)}>
                  {sp}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-4xl mx-auto min-h-[480px]">
        <RichTextEditorInstance variant={variant} color={previewColor} shape={shape} spacing={spacing} />
      </div>
    </PreviewContainer>
  );
}
