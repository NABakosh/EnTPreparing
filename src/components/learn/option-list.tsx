"use client";

import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

/** Варианты ответа: radio (один) или checkbox (несколько). После проверки подсвечивает верные/неверные. */
export function OptionList({
  name,
  options,
  type,
  selected,
  onChange,
  correct,
  disabled,
  labelledBy,
}: {
  name: string;
  options: string[];
  type: "SINGLE" | "MULTIPLE";
  selected: number[];
  onChange?: (sel: number[]) => void;
  correct?: number[];
  disabled?: boolean;
  labelledBy?: string;
}) {
  const revealed = !!correct;
  return (
    <div role={type === "SINGLE" ? "radiogroup" : "group"} aria-labelledby={labelledBy} className="space-y-2">
      {options.map((opt, i) => {
        const isSel = selected.includes(i);
        const isCorrect = correct?.includes(i);
        return (
          <label
            key={i}
            className={cn(
              "flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border-2 bg-card px-4 py-3 text-base transition-[background-color,border-color,box-shadow] has-focus-visible:ring-3 has-focus-visible:ring-ring/60",
              !revealed && isSel && "border-line bg-accent shadow-hard-sm",
              !revealed && !isSel && "border-border hover:border-line",
              revealed && isCorrect && "border-success bg-success/10 shadow-[2px_2px_0_0_var(--success)]",
              revealed && isSel && !isCorrect && "border-destructive bg-destructive/10 shadow-[2px_2px_0_0_var(--destructive)]",
              revealed && !isCorrect && !isSel && "border-border",
              disabled && "cursor-default",
            )}
          >
            <input
              type={type === "SINGLE" ? "radio" : "checkbox"}
              name={name}
              className="sr-only"
              checked={isSel}
              disabled={disabled}
              onChange={() => {
                if (!onChange) return;
                if (type === "SINGLE") onChange([i]);
                else onChange(isSel ? selected.filter((x) => x !== i) : [...selected, i].sort());
              }}
            />
            <span
              aria-hidden
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full border-2 text-sm font-extrabold",
                isSel ? "border-primary bg-primary text-primary-foreground" : "border-line bg-card text-foreground",
                revealed && isCorrect && "border-success bg-success text-background",
                revealed && isSel && !isCorrect && "border-destructive bg-destructive text-background",
              )}
            >
              {revealed && isCorrect ? <Check className="size-4" strokeWidth={3} /> : revealed && isSel ? <X className="size-4" strokeWidth={3} /> : LETTERS[i]}
            </span>
            <span className="pt-0.5 whitespace-pre-line">{opt}</span>
          </label>
        );
      })}
    </div>
  );
}
