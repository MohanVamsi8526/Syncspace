import { useEditorState } from "@tiptap/react";

import {
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Quote,
  Code2,
  Minus,
  RemoveFormatting,
} from "lucide-react";

function ToolbarButton({
  icon: Icon,
  label,
  active,
  disabled,
  onClick,
}) {
  return (
    <button
      type="button"
      className={`se-tool ${active ? "active" : ""}`}
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      <Icon size={19} strokeWidth={1.8} />
    </button>
  );
}

export default function EditorToolbar({ editor }) {
  useEditorState({
    editor,
    selector: ({ editor }) => {
      if (!editor) return null;

      return {
        bold: editor.isActive("bold"),
        italic: editor.isActive("italic"),
        underline: editor.isActive("underline"),
        strike: editor.isActive("strike"),
        h1: editor.isActive("heading", { level: 1 }),
        h2: editor.isActive("heading", { level: 2 }),
        h3: editor.isActive("heading", { level: 3 }),
        bulletList: editor.isActive("bulletList"),
        orderedList: editor.isActive("orderedList"),
        quote: editor.isActive("blockquote"),
        code: editor.isActive("codeBlock"),
        left: editor.isActive({ textAlign: "left" }),
        center: editor.isActive({ textAlign: "center" }),
        right: editor.isActive({ textAlign: "right" }),
        undo: editor.can().undo(),
        redo: editor.can().redo(),
      };
    },
  });

  if (!editor) return null;

  const groups = [
    [
      {
        icon: Undo2,
        label: "Undo",
        disabled: !editor.can().undo(),
        onClick: () =>
          editor.chain().focus().undo().run(),
      },
      {
        icon: Redo2,
        label: "Redo",
        disabled: !editor.can().redo(),
        onClick: () =>
          editor.chain().focus().redo().run(),
      },
    ],

    [
      {
        icon: Heading1,
        label: "Heading 1",
        active: editor.isActive("heading", { level: 1 }),
        onClick: () =>
          editor.chain().focus()
            .toggleHeading({ level: 1 }).run(),
      },
      {
        icon: Heading2,
        label: "Heading 2",
        active: editor.isActive("heading", { level: 2 }),
        onClick: () =>
          editor.chain().focus()
            .toggleHeading({ level: 2 }).run(),
      },
      {
        icon: Heading3,
        label: "Heading 3",
        active: editor.isActive("heading", { level: 3 }),
        onClick: () =>
          editor.chain().focus()
            .toggleHeading({ level: 3 }).run(),
      },
    ],

    [
      {
        icon: Bold,
        label: "Bold",
        active: editor.isActive("bold"),
        onClick: () =>
          editor.chain().focus().toggleBold().run(),
      },
      {
        icon: Italic,
        label: "Italic",
        active: editor.isActive("italic"),
        onClick: () =>
          editor.chain().focus().toggleItalic().run(),
      },
      {
        icon: Underline,
        label: "Underline",
        active: editor.isActive("underline"),
        onClick: () =>
          editor.chain().focus().toggleUnderline().run(),
      },
      {
        icon: Strikethrough,
        label: "Strikethrough",
        active: editor.isActive("strike"),
        onClick: () =>
          editor.chain().focus().toggleStrike().run(),
      },
    ],

    [
      {
        icon: AlignLeft,
        label: "Align left",
        active: editor.isActive({ textAlign: "left" }),
        onClick: () =>
          editor.chain().focus()
            .setTextAlign("left").run(),
      },
      {
        icon: AlignCenter,
        label: "Align center",
        active: editor.isActive({ textAlign: "center" }),
        onClick: () =>
          editor.chain().focus()
            .setTextAlign("center").run(),
      },
      {
        icon: AlignRight,
        label: "Align right",
        active: editor.isActive({ textAlign: "right" }),
        onClick: () =>
          editor.chain().focus()
            .setTextAlign("right").run(),
      },
    ],

    [
      {
        icon: List,
        label: "Bullet list",
        active: editor.isActive("bulletList"),
        onClick: () =>
          editor.chain().focus().toggleBulletList().run(),
      },
      {
        icon: ListOrdered,
        label: "Numbered list",
        active: editor.isActive("orderedList"),
        onClick: () =>
          editor.chain().focus().toggleOrderedList().run(),
      },
    ],

    [
      {
        icon: Quote,
        label: "Blockquote",
        active: editor.isActive("blockquote"),
        onClick: () =>
          editor.chain().focus().toggleBlockquote().run(),
      },
      {
        icon: Code2,
        label: "Code block",
        active: editor.isActive("codeBlock"),
        onClick: () =>
          editor.chain().focus().toggleCodeBlock().run(),
      },
      {
        icon: Minus,
        label: "Horizontal line",
        onClick: () =>
          editor.chain().focus().setHorizontalRule().run(),
      },
      {
        icon: RemoveFormatting,
        label: "Clear formatting",
        onClick: () =>
          editor.chain().focus()
            .unsetAllMarks().clearNodes().run(),
      },
    ],
  ];

  return (
    <div className="se-toolbar">
      {groups.map((group, index) => (
        <div className="se-tool-group" key={index}>
          {group.map((tool) => (
            <ToolbarButton
              key={tool.label}
              {...tool}
            />
          ))}
        </div>
      ))}
    </div>
  );
}