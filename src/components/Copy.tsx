import { useEffect, useRef, useState } from "react";
import { writeClipboard } from "../lib/clipboard";

export function CopyButton({
  text,
  label = "复制",
  className = "",
  ariaLabel,
}: {
  text: string;
  label?: string;
  className?: string;
  ariaLabel?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const handleCopy = async () => {
    try {
      await writeClipboard(text);
      setState("copied");
    } catch {
      setState("error");
    }
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1800);
  };

  return (
    <>
      <button
        type="button"
        className={`copy-btn${state === "copied" ? " is-copied" : ""}${state === "error" ? " is-error" : ""}${className ? ` ${className}` : ""}`}
        onClick={handleCopy}
        aria-label={ariaLabel ?? `${label}：${text}`}
      >
        {state === "copied" ? "已复制" : state === "error" ? "复制失败" : label}
      </button>
      <span className="sr-only" aria-live="polite">
        {state === "copied" ? "已复制" : state === "error" ? "复制失败" : ""}
      </span>
    </>
  );
}

export function CopyCommand({
  command,
  label,
  className = "",
}: {
  command: string;
  label?: string;
  className?: string;
}) {
  return (
    <div className={`copy-command${className ? ` ${className}` : ""}`}>
      {label && <span className="copy-command__label">{label}</span>}
      <code className="copy-command__code">
        <span className="copy-command__prompt" aria-hidden="true">
          $
        </span>
        {command}
      </code>
      <CopyButton
        text={command}
        label="复制"
        className="copy-command__btn"
        ariaLabel={`复制命令 ${command}`}
      />
    </div>
  );
}
