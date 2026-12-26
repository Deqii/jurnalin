import type { MouseEvent, RefObject } from "react";
import {
  BoldIcon,
  ItalicIcon,
  ListIcon,
  QuoteIcon,
  type IconProps,
} from "@/components/ui";
import {
  applyMarkdownAction,
  type MarkdownAction,
} from "@/lib/entries/markdown";
import styles from "./markdown-toolbar.module.css";

interface ToolbarAction {
  action: MarkdownAction;
  label: string;
  Icon: (props: IconProps) => React.JSX.Element;
}

const TOOLBAR_ACTIONS: readonly ToolbarAction[] = [
  { action: "bold", label: "Bold", Icon: BoldIcon },
  { action: "italic", label: "Italic", Icon: ItalicIcon },
  { action: "list", label: "List", Icon: ListIcon },
  { action: "quote", label: "Quote", Icon: QuoteIcon },
];

export interface MarkdownToolbarProps {
  bodyRef: RefObject<HTMLTextAreaElement | null>;
  value?: string;
  onValueChange?: (value: string) => void;
}

export function MarkdownToolbar({
  bodyRef,
  value,
  onValueChange,
}: MarkdownToolbarProps) {
  function handleAction(action: MarkdownAction) {
    const body = bodyRef.current;
    if (!body) return;

    const currentValue = value ?? body.value;
    const result = applyMarkdownAction(
      currentValue,
      body.selectionStart ?? currentValue.length,
      body.selectionEnd ?? currentValue.length,
      action,
    );

    if (onValueChange) {
      onValueChange(result.value);
    } else {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      )?.set;
      if (valueSetter) {
        valueSetter.call(body, result.value);
      } else {
        body.value = result.value;
      }
      body.dispatchEvent(new Event("input", { bubbles: true }));
    }

    body.focus();
    requestAnimationFrame(() => {
      body.setSelectionRange(result.selectionStart, result.selectionEnd);
    });
  }

  function handleMouseDown(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
  }

  return (
    <div className={styles.toolbar} role="toolbar" aria-label="Text formatting">
      {TOOLBAR_ACTIONS.map(({ action, label, Icon }) => (
        <button
          key={action}
          type="button"
          className={styles.button}
          aria-label={label}
          onMouseDown={handleMouseDown}
          onClick={() => handleAction(action)}
        >
          <Icon size={18} />
        </button>
      ))}
    </div>
  );
}
