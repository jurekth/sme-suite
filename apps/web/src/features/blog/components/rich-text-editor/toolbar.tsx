import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $createParagraphNode,
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_LOW,
  FORMAT_TEXT_COMMAND,
  SELECTION_CHANGE_COMMAND,
  type TextFormatType,
} from "lexical";
import { $setBlocksType } from "@lexical/selection";
import { $createHeadingNode, $createQuoteNode, $isHeadingNode, $isQuoteNode } from "@lexical/rich-text";
import {
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  REMOVE_LIST_COMMAND,
  $isListNode,
} from "@lexical/list";
import { $isLinkNode, TOGGLE_LINK_COMMAND } from "@lexical/link";
import { $findMatchingParent } from "@lexical/utils";
import { INSERT_HORIZONTAL_RULE_COMMAND } from "@lexical/react/LexicalHorizontalRuleNode";
import {
  Bold,
  Code,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Strikethrough,
  Underline,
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
import { cn } from "@/lib/utils";

type BlockType = "paragraph" | "h2" | "h3" | "quote" | "bullet" | "ordered";

const BLOCK_TYPE_OPTIONS: Array<{ value: Exclude<BlockType, "bullet" | "ordered">; label: string }> = [
  { value: "paragraph", label: "Paragraph" },
  { value: "h2", label: "Heading" },
  { value: "h3", label: "Subheading" },
  { value: "quote", label: "Quote" },
];

const MARK_BUTTONS: Array<{ format: TextFormatType; label: string; icon: typeof Bold }> = [
  { format: "bold", label: "Bold", icon: Bold },
  { format: "italic", label: "Italic", icon: Italic },
  { format: "underline", label: "Underline", icon: Underline },
  { format: "strikethrough", label: "Strikethrough", icon: Strikethrough },
  { format: "code", label: "Inline code", icon: Code },
];

function ToolbarToggle({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: typeof Bold;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      aria-pressed={active}
      className={cn("h-8 w-8", active && "bg-layer-3")}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      <Icon className="h-4 w-4" />
    </Button>
  );
}

export function RichTextEditorToolbar() {
  const [editor] = useLexicalComposerContext();
  const [blockType, setBlockType] = useState<BlockType>("paragraph");
  const [activeMarks, setActiveMarks] = useState<Set<TextFormatType>>(new Set());
  const [isLink, setIsLink] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [isLinkOpen, setIsLinkOpen] = useState(false);

  const $updateToolbar = useCallback(() => {
    const selection = $getSelection();
    if (!$isRangeSelection(selection)) return;

    const marks = new Set<TextFormatType>();
    for (const { format } of MARK_BUTTONS) {
      if (selection.hasFormat(format)) marks.add(format);
    }
    setActiveMarks(marks);

    const anchorNode = selection.anchor.getNode();
    const element =
      anchorNode.getKey() === "root" ? anchorNode : anchorNode.getTopLevelElementOrThrow();

    if ($isListNode(element)) {
      setBlockType(element.getListType() === "number" ? "ordered" : "bullet");
    } else if ($isHeadingNode(element)) {
      setBlockType(element.getTag() === "h3" ? "h3" : "h2");
    } else if ($isQuoteNode(element)) {
      setBlockType("quote");
    } else {
      setBlockType("paragraph");
    }

    const linkParent = $findMatchingParent(anchorNode, $isLinkNode);
    setIsLink(linkParent !== null);
    setLinkUrl(linkParent && $isLinkNode(linkParent) ? linkParent.getURL() : "");
  }, []);

  useEffect(() => {
    const unregisterSelection = editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        $updateToolbar();
        return false;
      },
      COMMAND_PRIORITY_LOW,
    );

    const unregisterUpdate = editor.registerUpdateListener(({ editorState }) => {
      editorState.read($updateToolbar);
    });

    return () => {
      unregisterSelection();
      unregisterUpdate();
    };
  }, [editor, $updateToolbar]);

  const setBlock = (value: BlockType) => {
    if (value === "bullet") {
      editor.dispatchCommand(
        blockType === "bullet" ? REMOVE_LIST_COMMAND : INSERT_UNORDERED_LIST_COMMAND,
        undefined,
      );
      return;
    }

    if (value === "ordered") {
      editor.dispatchCommand(
        blockType === "ordered" ? REMOVE_LIST_COMMAND : INSERT_ORDERED_LIST_COMMAND,
        undefined,
      );
      return;
    }

    editor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) return;

      if (value === "h2" || value === "h3") {
        $setBlocksType(selection, () => $createHeadingNode(value));
      } else if (value === "quote") {
        $setBlocksType(selection, () => $createQuoteNode());
      } else {
        $setBlocksType(selection, () => $createParagraphNode());
      }
    });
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

  const selectValue = blockType === "bullet" || blockType === "ordered" ? "paragraph" : blockType;

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-xl border bg-background p-1">
      <Select value={selectValue} onValueChange={(value) => setBlock(value as BlockType)}>
        <SelectTrigger
          aria-label="Text style"
          className="h-8 w-[130px] border-0 bg-transparent text-sm font-medium shadow-none focus:ring-0"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {BLOCK_TYPE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Separator orientation="vertical" className="mx-1 h-5" />

      {MARK_BUTTONS.map(({ format, label, icon }) => (
        <ToolbarToggle
          key={format}
          label={label}
          icon={icon}
          active={activeMarks.has(format)}
          onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, format)}
        />
      ))}

      <Separator orientation="vertical" className="mx-1 h-5" />

      <ToolbarToggle
        label="Bulleted list"
        icon={List}
        active={blockType === "bullet"}
        onClick={() => setBlock("bullet")}
      />
      <ToolbarToggle
        label="Numbered list"
        icon={ListOrdered}
        active={blockType === "ordered"}
        onClick={() => setBlock("ordered")}
      />

      <Separator orientation="vertical" className="mx-1 h-5" />

      <Popover open={isLinkOpen} onOpenChange={setIsLinkOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Link"
            aria-pressed={isLink}
            className={cn("h-8 w-8", isLink && "bg-layer-3")}
          >
            <LinkIcon className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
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
              Apply
            </Button>
            {isLink && (
              <Button type="button" size="sm" variant="ghost" className="h-8" onClick={removeLink}>
                Remove
              </Button>
            )}
          </form>
        </PopoverContent>
      </Popover>

      <ToolbarToggle
        label="Divider"
        icon={Minus}
        onClick={() => editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined)}
      />
    </div>
  );
}
