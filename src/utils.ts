import { Reminder } from './types';

export const isSameDay = (a: Date, b: Date) => {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

export const isTomorrow = (a: Date) => {
  const t = new Date();
  t.setDate(t.getDate() + 1);
  return isSameDay(a, t);
};

export const isToday = (a: Date) => isSameDay(a, new Date());

export const formatDayLabel = (iso: string) => {
  const d = new Date(iso);
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  return d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
};

export const formatTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};

export const formatDateLong = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatDateShort = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

export const getCountdown = (iso: string) => {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  if (diffMs < 0) {
    const abs = Math.abs(diffMs);
    const hours = Math.floor(abs / (1000 * 60 * 60));
    if (hours < 1) {
      const mins = Math.floor(abs / (1000 * 60));
      return mins <= 1 ? 'just now' : `${mins}m ago`;
    }
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
  const totalMins = Math.floor(diffMs / (1000 * 60));
  if (totalMins < 60) return `in ${totalMins}m`;
  const hours = Math.floor(totalMins / 60);
  if (hours < 24) return `in ${hours}h`;
  const days = Math.floor(hours / 24);
  return `in ${days}d`;
};

export const groupByDate = (reminders: Reminder[]): { label: string; items: Reminder[] }[] => {
  const groups = new Map<string, Reminder[]>();
  const sorted = [...reminders].sort(
    (a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime()
  );
  sorted.forEach((r) => {
    const key = formatDayLabel(r.datetime);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  });
  return Array.from(groups.entries()).map(([label, items]) => ({ label, items }));
};

export const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 5) return 'Good night';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Good night';
};
