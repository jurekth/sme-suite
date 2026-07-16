import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $createParagraphNode,
  $getSelection,
  $isRangeSelection,
  $isTextNode,
  COMMAND_PRIORITY_HIGH,
  COMMAND_PRIORITY_LOW,
  FORMAT_TEXT_COMMAND,
  KEY_DOWN_COMMAND,
  SELECTION_CHANGE_COMMAND,
  type ElementNode,
  type LexicalNode,
  type TextFormatType,
} from "lexical";
import { $setBlocksType } from "@lexical/selection";
import {
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
  $isQuoteNode,
} from "@lexical/rich-text";
import {
  $insertList,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  REMOVE_LIST_COMMAND,
  $isListNode,
} from "@lexical/list";
import { $isLinkNode, TOGGLE_LINK_COMMAND } from "@lexical/link";
import { $findMatchingParent } from "@lexical/utils";
import { $createHorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Strikethrough,
  Table2,
  Underline,
  Youtube,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Trans, useLingui } from "@lingui/react/macro";
import {
  $createBlogImageNode,
  $createBlogTableNode,
  $createBlogYoutubeNode,
} from "./blog-block-nodes";

type BlockType = "paragraph" | "h2" | "h3" | "quote" | "bullet" | "ordered";
type TextBlockType = Exclude<BlockType, "bullet" | "ordered">;
type SlashCommandValue = BlockType | "divider" | "image" | "youtube" | "table";

type FloatingPosition = {
  left: number;
  top: number;
};

type SlashMenuState = FloatingPosition & {
  query: string;
  selectedIndex: number;
};

type IconComponent = LucideIcon;

const FLOATING_MENU_WIDTH = 260;

function getTextBlockOptions(t: ReturnType<typeof useLingui>["t"]): Array<{ value: TextBlockType; label: string }> {
  return [
    { value: "paragraph", label: t`Text` },
    { value: "h2", label: t`Heading large` },
    { value: "h3", label: t`Heading small` },
    { value: "quote", label: t`Quote` },
  ];
}

function getMarkButtons(t: ReturnType<typeof useLingui>["t"]): Array<{ format: TextFormatType; label: string; icon: IconComponent }> {
  return [
    { format: "bold", label: t`Bold`, icon: Bold },
    { format: "italic", label: t`Italic`, icon: Italic },
    { format: "underline", label: t`Underline`, icon: Underline },
    { format: "strikethrough", label: t`Strikethrough`, icon: Strikethrough },
    { format: "code", label: t`Inline code`, icon: Code },
  ];
}

function getSlashCommands(t: ReturnType<typeof useLingui>["t"]): Array<{
  value: SlashCommandValue;
  label: string;
  description: string;
  icon: IconComponent;
  keywords: string[];
}> {
  return [
    {
      value: "paragraph",
      label: t`Text`,
      description: t`Just start typing with plain text.`,
      icon: Pilcrow,
      keywords: ["plain", "paragraph", "text"],
    },
    {
      value: "h2",
      label: t`Heading 2`,
      description: t`Medium section heading.`,
      icon: Heading2,
      keywords: ["heading", "large", "h2", "title"],
    },
    {
      value: "h3",
      label: t`Heading 3`,
      description: t`Small section heading.`,
      icon: Heading3,
      keywords: ["heading", "small", "h3", "subtitle"],
    },
    {
      value: "bullet",
      label: t`Bullet List`,
      description: t`Create a simple bullet list.`,
      icon: List,
      keywords: ["ul", "unordered", "list"],
    },
    {
      value: "ordered",
      label: t`Numbered List`,
      description: t`Create a list with numbering.`,
      icon: ListOrdered,
      keywords: ["ol", "ordered", "number", "list"],
    },
    {
      value: "quote",
      label: t`Quote`,
      description: t`Capture a quote.`,
      icon: Quote,
      keywords: ["blockquote", "quote", "cite"],
    },
    {
      value: "image",
      label: t`Image`,
      description: t`Add an image from a URL.`,
      icon: ImageIcon,
      keywords: ["photo", "picture", "media"],
    },
    {
      value: "youtube",
      label: t`YouTube`,
      description: t`Embed a YouTube video.`,
      icon: Youtube,
      keywords: ["video", "embed"],
    },
    {
      value: "table",
      label: t`Table`,
      description: t`Create a simple table.`,
      icon: Table2,
      keywords: ["grid", "cells"],
    },
    {
      value: "divider",
      label: t`Divider`,
      description: t`Visually separate sections.`,
      icon: Minus,
      keywords: ["hr", "line", "separator", "divider"],
    },
  ];
}

function canUseDocument() {
  return typeof document !== "undefined";
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getSelectionRect(rootElement: HTMLElement | null): DOMRect | null {
  if (!canUseDocument() || !rootElement) return null;

  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || !selection.anchorNode) return null;
  if (!rootElement.contains(selection.anchorNode)) return null;

  const range = selection.getRangeAt(0);
  const rect = range.getClientRects()[0] ?? range.getBoundingClientRect();
  if (!rect || (rect.width === 0 && rect.height === 0)) return null;

  return rect;
}

function getBlockTypeFromSelection(): BlockType {
  const selection = $getSelection();
  if (!$isRangeSelection(selection)) return "paragraph";

  const anchorNode = selection.anchor.getNode();
  const element =
    anchorNode.getKey() === "root" ? anchorNode : anchorNode.getTopLevelElementOrThrow();

  if ($isListNode(element)) {
    return element.getListType() === "number" ? "ordered" : "bullet";
  }

  if ($isHeadingNode(element)) {
    return element.getTag() === "h3" ? "h3" : "h2";
  }

  if ($isQuoteNode(element)) {
    return "quote";
  }

  return "paragraph";
}

function getLinkStateFromSelection() {
  const selection = $getSelection();
  if (!$isRangeSelection(selection)) return { isLink: false, url: "" };

  const anchorNode = selection.anchor.getNode();
  const linkParent = $findMatchingParent(anchorNode, $isLinkNode);

  return {
    isLink: linkParent !== null,
    url: linkParent && $isLinkNode(linkParent) ? linkParent.getURL() : "",
  };
}

const MARK_FORMATS: TextFormatType[] = ["bold", "italic", "underline", "strikethrough", "code"];

function getSelectionMarks(): Set<TextFormatType> {
  const selection = $getSelection();
  const marks = new Set<TextFormatType>();

  if (!$isRangeSelection(selection)) return marks;

  for (const format of MARK_FORMATS) {
    if (selection.hasFormat(format)) marks.add(format);
  }

  return marks;
}

function setTextBlockType(value: TextBlockType) {
  const selection = $getSelection();
  if (!$isRangeSelection(selection)) return;

  if (value === "h2" || value === "h3") {
    $setBlocksType(selection, () => $createHeadingNode(value));
    return;
  }

  if (value === "quote") {
    $setBlocksType(selection, () => $createQuoteNode());
    return;
  }

  $setBlocksType(selection, () => $createParagraphNode());
}

function slashQueryFromSelection(): string | null {
  const selection = $getSelection();
  if (!$isRangeSelection(selection) || !selection.isCollapsed()) return null;

  const anchor = selection.anchor;
  const anchorNode = anchor.getNode();
  if (!$isTextNode(anchorNode)) return null;

  const textBeforeCaret = anchorNode.getTextContent().slice(0, anchor.offset);
  const slashIndex = textBeforeCaret.lastIndexOf("/");
  if (slashIndex === -1) return null;

  const query = textBeforeCaret.slice(slashIndex + 1);
  const textBeforeSlash = textBeforeCaret.slice(0, slashIndex);

  if (textBeforeSlash.trim().length > 0) return null;
  if (query.length > 30 || /\s/.test(query)) return null;

  return query;
}

function removeSlashQueryFromSelection(): ElementNode | null {
  const selection = $getSelection();
  if (!$isRangeSelection(selection) || !selection.isCollapsed()) return null;

  const anchor = selection.anchor;
  const anchorNode = anchor.getNode();
  if (!$isTextNode(anchorNode)) return null;

  const currentBlock = anchorNode.getTopLevelElementOrThrow();
  const textBeforeCaret = anchorNode.getTextContent().slice(0, anchor.offset);
  const slashIndex = textBeforeCaret.lastIndexOf("/");
  if (slashIndex === -1) return currentBlock;

  anchorNode.spliceText(slashIndex, anchor.offset - slashIndex, "", true);
  currentBlock.selectStart();

  return currentBlock;
}

function filterSlashCommands(query: string, commands: ReturnType<typeof getSlashCommands>) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return commands;

  return commands.filter((command) => {
    const searchableText = [command.label, command.description, ...command.keywords]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

function replaceBlockWithDecorator(currentBlock: ElementNode, node: LexicalNode) {
  const paragraph = $createParagraphNode();
  currentBlock.replace(node);
  node.insertAfter(paragraph);
  paragraph.selectStart();
}

function ToolbarIconButton({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: IconComponent;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          aria-pressed={active}
          className={cn("rounded-full", active && "bg-muted text-foreground")}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClick}
        >
          <Icon className="h-4 w-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{label}</TooltipContent>
    </Tooltip>
  );
}

function PortalRoot({ children }: { children: ReactNode }) {
  if (!canUseDocument()) return null;
  return createPortal(children, document.body);
}

export function RichTextEditorFloatingToolbar() {
  const { t } = useLingui();
  const textBlockOptions = getTextBlockOptions(t);
  const markButtons = getMarkButtons(t);
  const [editor] = useLexicalComposerContext();
  const [position, setPosition] = useState<FloatingPosition | null>(null);
  const [blockType, setBlockType] = useState<BlockType>("paragraph");
  const [activeMarks, setActiveMarks] = useState<Set<TextFormatType>>(new Set());
  const [isLink, setIsLink] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [isLinkOpen, setIsLinkOpen] = useState(false);

  const updateToolbar = useCallback(() => {
    const editorState = editor.getEditorState();
    const rootElement = editor.getRootElement();
    let shouldShow = false;

    editorState.read(() => {
      const selection = $getSelection();
      shouldShow =
        $isRangeSelection(selection) &&
        !selection.isCollapsed() &&
        selection.getTextContent().trim().length > 0;

      if (!shouldShow) return;

      setBlockType(getBlockTypeFromSelection());
      setActiveMarks(getSelectionMarks());

      const linkState = getLinkStateFromSelection();
      setIsLink(linkState.isLink);
      setLinkUrl(linkState.url);
    });

    if (!shouldShow) {
      setPosition(null);
      return;
    }

    const selectionRect = getSelectionRect(rootElement);
    if (!selectionRect) {
      setPosition(null);
      return;
    }

    setPosition({
      left: selectionRect.left + selectionRect.width / 2,
      top: Math.max(8, selectionRect.top - 8),
    });
  }, [editor]);

  useEffect(() => {
    const unregisterSelection = editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        window.requestAnimationFrame(updateToolbar);
        return false;
      },
      COMMAND_PRIORITY_LOW,
    );

    const unregisterUpdate = editor.registerUpdateListener(() => {
      window.requestAnimationFrame(updateToolbar);
    });

    const updateOnViewportChange = () => updateToolbar();
    window.addEventListener("resize", updateOnViewportChange);
    window.addEventListener("scroll", updateOnViewportChange, true);

    return () => {
      unregisterSelection();
      unregisterUpdate();
      window.removeEventListener("resize", updateOnViewportChange);
      window.removeEventListener("scroll", updateOnViewportChange, true);
    };
  }, [editor, updateToolbar]);

  const applyBlockType = (value: TextBlockType) => {
    editor.update(() => setTextBlockType(value));
  };

  const toggleList = (value: "bullet" | "ordered") => {
    if (blockType === value) {
      editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
      return;
    }

    const command =
      value === "bullet" ? INSERT_UNORDERED_LIST_COMMAND : INSERT_ORDERED_LIST_COMMAND;
    editor.dispatchCommand(command, undefined);
  };

  const handleLinkSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const url = linkUrl.trim();
    editor.dispatchCommand(TOGGLE_LINK_COMMAND, url ? url : null);
    setIsLinkOpen(false);
  };

  const removeLink = () => {
    editor.dispatchCommand(TOGGLE_LINK_COMMAND, null);
    setIsLinkOpen(false);
  };

  if (!position) return null;

  const selectValue = blockType === "bullet" || blockType === "ordered" ? "paragraph" : blockType;

  return (
    <PortalRoot>
      <div
        className="fixed z-1000 flex -translate-x-1/2 -translate-y-full items-center gap-1 rounded-full border bg-popover px-1.5 py-1 text-popover-foreground shadow-lg"
        style={{ left: position.left, top: position.top }}
      >
        <Select value={selectValue} onValueChange={(value) => applyBlockType(value as TextBlockType)}>
          <SelectTrigger
            aria-label={t`Text style`}
            size="sm"
            className="h-8 w-[158px] rounded-full border-0 bg-transparent px-3 text-sm font-medium shadow-none focus:ring-0"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="start">
            {textBlockOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Separator orientation="vertical" className="mx-0.5 h-5" />

        {markButtons.slice(0, 4).map(({ format, label, icon }) => (
          <ToolbarIconButton
            key={format}
            label={label}
            icon={icon}
            active={activeMarks.has(format)}
            onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, format)}
          />
        ))}

        <Separator orientation="vertical" className="mx-0.5 h-5" />

        <Popover open={isLinkOpen} onOpenChange={setIsLinkOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t`Link`}
                  aria-pressed={isLink}
                  className={cn("rounded-full", isLink && "bg-muted text-foreground")}
                  onMouseDown={(event) => event.preventDefault()}
                >
                  <LinkIcon className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}><Trans>Link</Trans></TooltipContent>
          </Tooltip>
          <PopoverContent align="start" className="w-80 p-3">
            <form className="flex items-center gap-2" onSubmit={handleLinkSubmit}>
              <Input
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                placeholder="https://example.com"
                className="h-8"
                autoFocus
              />
              <Button type="submit" size="sm" className="h-8">
                <Trans>Apply</Trans>
              </Button>
              {isLink ? (
                <Button type="button" size="sm" variant="ghost" className="h-8" onClick={removeLink}>
                  <Trans>Remove</Trans>
                </Button>
              ) : null}
            </form>
          </PopoverContent>
        </Popover>

        <ToolbarIconButton
          label={t`Inline code`}
          icon={Code}
          active={activeMarks.has("code")}
          onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "code")}
        />
        <ToolbarIconButton
          label={t`Bulleted list`}
          icon={List}
          active={blockType === "bullet"}
          onClick={() => toggleList("bullet")}
        />
        <ToolbarIconButton
          label={t`Numbered list`}
          icon={ListOrdered}
          active={blockType === "ordered"}
          onClick={() => toggleList("ordered")}
        />
      </div>
    </PortalRoot>
  );
}

export function RichTextEditorSlashMenu() {
  const { t } = useLingui();
  const slashCommands = useMemo(() => getSlashCommands(t), [t]);
  const [editor] = useLexicalComposerContext();
  const [menuState, setMenuState] = useState<SlashMenuState | null>(null);

  const visibleCommands = useMemo(
    () => filterSlashCommands(menuState?.query ?? "", slashCommands),
    [menuState?.query, slashCommands],
  );

  const closeMenu = useCallback(() => setMenuState(null), []);

  const updateMenu = useCallback(() => {
    const editorState = editor.getEditorState();
    const rootElement = editor.getRootElement();
    let query: string | null = null;
    let blockKey: string | null = null;

    editorState.read(() => {
      query = slashQueryFromSelection();

      if (query === null) return;

      const selection = $getSelection();
      if (!$isRangeSelection(selection)) return;

      const anchorNode = selection.anchor.getNode();
      blockKey = anchorNode.getTopLevelElementOrThrow().getKey();
    });

    if (query === null) {
      setMenuState(null);
      return;
    }

    const activeQuery = query;
    const selectionRect = getSelectionRect(rootElement);
    const blockRect = blockKey ? editor.getElementByKey(blockKey)?.getBoundingClientRect() : null;
    const rect = selectionRect ?? blockRect;

    if (!rect) {
      setMenuState(null);
      return;
    }

    setMenuState((currentState) => {
      const left = clamp(
        rect.left,
        8,
        Math.max(8, window.innerWidth - FLOATING_MENU_WIDTH - 8),
      );
      const nextSelectedIndex =
        currentState?.query === activeQuery
          ? Math.min(currentState.selectedIndex, filterSlashCommands(activeQuery, slashCommands).length - 1)
          : 0;

      return {
        query: activeQuery,
        selectedIndex: Math.max(0, nextSelectedIndex),
        left,
        top: rect.bottom + 8,
      };
    });
  }, [editor, slashCommands]);

  const applyCommand = useCallback(
    (value: SlashCommandValue) => {
      if (value === "bullet" || value === "ordered") {
        editor.update(() => {
          removeSlashQueryFromSelection();
          $insertList(value === "bullet" ? "bullet" : "number");
        });
        closeMenu();
        return;
      }

      editor.update(() => {
        const currentBlock = removeSlashQueryFromSelection();

        if (value === "image") {
          if (!currentBlock) return;
          replaceBlockWithDecorator(currentBlock, $createBlogImageNode());
          return;
        }

        if (value === "youtube") {
          if (!currentBlock) return;
          replaceBlockWithDecorator(currentBlock, $createBlogYoutubeNode());
          return;
        }

        if (value === "table") {
          if (!currentBlock) return;
          replaceBlockWithDecorator(currentBlock, $createBlogTableNode());
          return;
        }

        if (value === "divider") {
          if (!currentBlock) return;

          const divider = $createHorizontalRuleNode();
          replaceBlockWithDecorator(currentBlock, divider);
          return;
        }

        setTextBlockType(value);
      });

      closeMenu();
    },
    [closeMenu, editor],
  );

  useEffect(() => {
    const unregisterUpdate = editor.registerUpdateListener(() => {
      window.requestAnimationFrame(updateMenu);
    });

    const unregisterSelection = editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        window.requestAnimationFrame(updateMenu);
        return false;
      },
      COMMAND_PRIORITY_LOW,
    );

    const unregisterKeyDown = editor.registerCommand(
      KEY_DOWN_COMMAND,
      (event) => {
        if (!menuState || visibleCommands.length === 0) return false;

        if (event.key === "ArrowDown") {
          event.preventDefault();
          setMenuState((currentState) =>
            currentState
              ? {
                  ...currentState,
                  selectedIndex: (currentState.selectedIndex + 1) % visibleCommands.length,
                }
              : currentState,
          );
          return true;
        }

        if (event.key === "ArrowUp") {
          event.preventDefault();
          setMenuState((currentState) =>
            currentState
              ? {
                  ...currentState,
                  selectedIndex:
                    (currentState.selectedIndex - 1 + visibleCommands.length) %
                    visibleCommands.length,
                }
              : currentState,
          );
          return true;
        }

        if (event.key === "Enter" || event.key === "Tab") {
          const command = visibleCommands[menuState.selectedIndex];
          if (!command) return false;

          event.preventDefault();
          applyCommand(command.value);
          return true;
        }

        if (event.key === "Escape") {
          event.preventDefault();
          closeMenu();
          return true;
        }

        return false;
      },
      COMMAND_PRIORITY_HIGH,
    );

    const updateOnViewportChange = () => updateMenu();
    window.addEventListener("resize", updateOnViewportChange);
    window.addEventListener("scroll", updateOnViewportChange, true);

    return () => {
      unregisterUpdate();
      unregisterSelection();
      unregisterKeyDown();
      window.removeEventListener("resize", updateOnViewportChange);
      window.removeEventListener("scroll", updateOnViewportChange, true);
    };
  }, [applyCommand, closeMenu, editor, menuState, updateMenu, visibleCommands]);

  if (!menuState || visibleCommands.length === 0) return null;

  return (
    <PortalRoot>
      <div
        className="fixed z-1000 w-[260px] overflow-hidden rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-xl"
        style={{ left: menuState.left, top: menuState.top }}
      >
        {visibleCommands.map((command, index) => {
          const Icon = command.icon;
          const isSelected = index === menuState.selectedIndex;

          return (
            <button
              key={command.value}
              type="button"
              className={cn(
                "flex w-full items-center gap-3 rounded-md px-2 py-2 text-left",
                isSelected && "bg-muted",
              )}
              onMouseEnter={() =>
                setMenuState((currentState) =>
                  currentState ? { ...currentState, selectedIndex: index } : currentState,
                )
              }
              onMouseDown={(event) => {
                event.preventDefault();
                applyCommand(command.value);
              }}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-background">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{command.label}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {command.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </PortalRoot>
  );
}
