import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function cleanJsonish(str: string) {
  return str.replace(/[{,]\s*[A-Za-z0-9_]+\s*:|,\s*[}\]]|;\s*$/g, (match) => {
    if (/^[{,]\s*[A-Za-z0-9_]+\s*:/.test(match)) {
      return match.replace(/([A-Za-z0-9_]+)\s*:/, '"$1":');
    }
    if (/^,\s*[}\]]/.test(match)) {
      return match.replace(/,\s*([}\]])/, "$1");
    }
    return "";
  });
}
