import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn/ui class-name merger — use everywhere instead of raw clsx. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Converts backend date string "YYYYMMDD" → "10 Feb 2023".
 * Returns the original string unchanged if the format doesn't match.
 */
export function formatDate(dateStr: string): string {
  if (!dateStr || dateStr.length !== 8) return dateStr;
  const iso = `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Wraps a raw base64 PNG string in a data URI so it can be used
 * directly as an <img src> value.
 */
export function base64ToPngSrc(base64: string): string {
  return `data:image/png;base64,${base64}`;
}
