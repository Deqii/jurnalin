"use client";

import {
  Fragment,
  useId,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/cn";
import { MOOD_OPTIONS, type MoodOption, type MoodValue } from "@/lib/mood";
import { CheckIcon } from "./icons";
import styles from "./mood-picker.module.css";

export interface MoodPickerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue"
> {
  name?: string;
  value?: MoodValue | null;
  defaultValue?: MoodValue | null;
  onChange?: (value: MoodValue) => void;
  variant?: "grid" | "list";
  options?: readonly MoodOption[];
  disabled?: boolean;
}

const NAVIGATION_KEYS = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
]);

export function MoodPicker({
  name,
  value,
  defaultValue = null,
  onChange,
  variant = "grid",
  options = MOOD_OPTIONS,
  disabled = false,
  className,
  onKeyDown,
  ...props
}: MoodPickerProps) {
  const generatedId = useId();
  const [uncontrolledValue, setUncontrolledValue] = useState<MoodValue | null>(
    defaultValue,
  );
  const selected = value === undefined ? uncontrolledValue : value;
  const groupName = name ?? `mood-${generatedId}`;
  const isGrid = variant === "grid";

  const updateValue = (next: MoodValue) => {
    if (value === undefined) setUncontrolledValue(next);
    onChange?.(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      NAVIGATION_KEYS.has(event.key) &&
      event.target instanceof HTMLInputElement &&
      event.target.type === "radio"
    ) {
      event.preventDefault();
      const currentIndex = options.findIndex(
        (option) => option.value === selected,
      );
      const isBackward = event.key === "ArrowLeft" || event.key === "ArrowUp";
      let nextIndex: number;

      if (currentIndex === -1) {
        nextIndex = isBackward || event.key === "End" ? options.length - 1 : 0;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = options.length - 1;
      } else if (isBackward) {
        nextIndex = (currentIndex - 1 + options.length) % options.length;
      } else {
        nextIndex = (currentIndex + 1) % options.length;
      }

      const nextOption = options[nextIndex];
      if (!nextOption) return;
      updateValue(nextOption.value);
      const nextInput = event.currentTarget.querySelector<HTMLInputElement>(
        `input[type="radio"][value="${nextOption.value}"]`,
      );
      nextInput?.focus();
    }

    onKeyDown?.(event);
  };

  return (
    <div
      role="radiogroup"
      className={cn(isGrid ? styles.grid : styles.list, className)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {options.map((option) => {
        const inputId = `${generatedId}-${option.value}`;
        return (
          <Fragment key={option.value}>
            <input
              className={styles.input}
              type="radio"
              id={inputId}
              name={groupName}
              value={option.value}
              checked={selected === option.value}
              disabled={disabled}
              onChange={() => updateValue(option.value)}
            />
            <label
              className={isGrid ? styles.tile : styles.row}
              htmlFor={inputId}
            >
              {isGrid ? (
                <>
                  <span className={styles.emoji} aria-hidden="true">
                    {option.emoji}
                  </span>
                  <span>{option.label}</span>
                </>
              ) : (
                <>
                  <span className={styles.rowMain}>
                    <span className={styles.emoji} aria-hidden="true">
                      {option.emoji}
                    </span>
                    <span>{option.label}</span>
                  </span>
                  <CheckIcon className={styles.check} size={16} />
                </>
              )}
            </label>
          </Fragment>
        );
      })}
    </div>
  );
}
