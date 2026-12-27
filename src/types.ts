export const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Other'] as const;
export const DEPARTMENTS = ['IT', 'CSE', 'ENTC', 'Mechanical', 'Civil', 'MBA'] as const;
export const YEARS = ['First Year', 'Second Year', 'Third Year', 'Final Year'] as const;
export const RESPONSIBILITIES = ['Registration Desk', 'Coordination', 'Technical Support', 'Crowd Management', 'Hospitality', 'Publicity'] as const;
export const CARD_TOPICS = ['Details', 'Rules', 'Schedule', 'FAQ', 'Eligibility', 'Instructions'] as const;
export const PRIORITIES = ['Normal', 'Important', 'Urgent'] as const;

export type Status = 'Upcoming' | 'Ongoing' | 'Completed';

/** Dates are local "YYYY-MM-DDTHH:mm" strings, the format of datetime-local inputs. */
export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  start: string;
  end: string;
  deadline: string;
  capacity: number;
  heads: number;
}
export interface Registration {
  id: string;
  eventId: string;
  name: string;
  prn: string;
  email: string;
  department: string;
  year: string;
  volunteer?: string;
  attendance: 'present' | 'absent' | null;
  createdAt: string;
}
export interface Volunteer {
  id: string;
  eventId: string;
  name: string;
  email: string;
  responsibility: string;
}
export interface Flashcard {
  id: string;
  eventId: string;
  topic: string;
  question: string;
  answer: string;
  understood: boolean;
}
export interface Announcement {
  id: string;
  eventId: string; // '' means all events
  title: string;
  message: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
}
export interface ActivityItem {
  id: string;
  type: 'registration' | 'event';
  description: string;
  createdAt: string;
}
export interface AppData {
  events: EventItem[];
  registrations: Registration[];
  volunteers: Volunteer[];
  flashcards: Flashcard[];
  announcements: Announcement[];
  activities: ActivityItem[];
}
