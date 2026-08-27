import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export { LANGUAGE_LABEL, isLanguage } from "@sireta/ai/ids";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
