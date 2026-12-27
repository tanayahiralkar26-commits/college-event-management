import type { EventItem, Status } from '@/types';

export const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function toLocalInput(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function statusOf(e: EventItem, now = Date.now()): Status {
  if (now < new Date(e.start).getTime()) return 'Upcoming';
  return now <= new Date(e.end).getTime() ? 'Ongoing' : 'Completed';
}

/** Why registration is not possible, or '' when it is open. */
export function registrationBlock(e: EventItem, count: number) {
  if (Date.now() > new Date(e.deadline).getTime()) return 'Registration deadline has passed';
  if (count >= e.capacity) return 'Event is full';
  return '';
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
