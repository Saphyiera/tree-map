import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, differenceInYears, differenceInMonths } from "date-fns";
import { vi } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null): string {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export function formatRelative(date: Date | string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: vi });
}

export function getTreeAge(plantedAt: Date | string | null): string {
  if (!plantedAt) return "Chưa xác định";
  const planted = new Date(plantedAt);
  const years = differenceInYears(new Date(), planted);
  const months = differenceInMonths(new Date(), planted) % 12;
  if (years === 0) return `${months} tháng tuổi`;
  if (months === 0) return `${years} năm tuổi`;
  return `${years} năm ${months} tháng tuổi`;
}
