import type { AppData, EventItem, Flashcard, Registration, Volunteer } from '@/types';
import { DEPARTMENTS, RESPONSIBILITIES, YEARS } from '@/types';
import { toLocalInput } from '@/utils';

/** Local date-time `days` from today at the given hour. */
const at = (days: number, hour: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return toLocalInput(d);
};

const NAMES = [
  'Aarav Sharma', 'Diya Patel', 'Rohan Kulkarni', 'Ananya Joshi', 'Karthik Reddy', 'Sneha Deshpande',
  'Vikram Singh', 'Priya Pawar', 'Arjun Kapoor', 'Meera Jadhav', 'Rahul Shinde', 'Ishita Rao',
  'Aditya More', 'Neha Gupta', 'Siddharth Patil', 'Kavya Pillai', 'Tanvi Shah', 'Nikhil Gaikwad',
  'Riya Malhotra', 'Dev Chavan', 'Sara Khan', 'Manish Tiwari', 'Pooja Bhosale', 'Yash Agarwal',
];

export function createSeed(): AppData {
  // [id, title, category, venue, days from today, hours long, capacity, students, description]
  const rows: [string, string, string, string, number, number, number, number, string][] = [
    ['e1', 'Tech Auction', 'Technical', 'IT Lab Block', 9, 24, 60, 18, 'A 24-hour team hackathon across web, AI and IoT tracks.'],
    ['e2', 'Rhythm Cultural Night', 'Cultural', 'Open Air Theatre', 16, 4, 300, 22, 'Music, dance and drama performances by student clubs.'],
    ['e3', 'Box Cricket Tournament', 'Sports', 'College Ground', 24, 8, 150, 16, 'Cricket, football, kabaddi and athletics.'],
    ['e4', 'Coffee and Conversation', 'Other', 'Seminar Hall', 0, 0, 80, 14, 'Alumni share advice on internships, placements and higher studies.'],
    ['e5', 'Robo Race', 'Technical', 'Workshop Arena', -20, 6, 40, 20, 'Build and race line-following robots.'],
    ['e6', 'Traditional Day', 'Cultural', 'Main Auditorium', -55, 5, 250, 24, 'Celebrating regional attire, food and folk art.'],
  ];

  const events: EventItem[] = rows.map(([id, title, category, venue, days, hours, capacity, , description]) => {
    // e4 is running right now, so the Ongoing status can be shown in a demo
    const running = hours === 0;
    const start = running ? toLocalInput(new Date(Date.now() - 3600000)) : at(days, 10);
    const end = toLocalInput(new Date(new Date(start).getTime() + (running ? 30 * 24 : hours) * 3600000));
    const deadline = toLocalInput(new Date(new Date(start).getTime() - 86400000));
    return { id, title, category, venue, description, capacity, start, end, deadline, heads: 3 };
  });

  const registrations: Registration[] = rows.flatMap(([eventId, , , , days, , , students], e) =>
    Array.from({ length: students }, (_, i) => {
      const n = (i + e * 5) % NAMES.length;
      const created = new Date(Date.now() - (((i * 9 + e * 13) % 150) + 1) * 86400000);
      return {
        id: `${eventId}-r${i}`,
        eventId,
        name: NAMES[n],
        prn: `72${String(100000 + n * 137)}`,
        email: `${NAMES[n].toLowerCase().replace(' ', '.')}@college.edu`,
        department: DEPARTMENTS[n % DEPARTMENTS.length],
        year: YEARS[n % YEARS.length],
        attendance: days < 0 ? (i % 4 === 0 ? 'absent' : 'present') : null,
        createdAt: created.toISOString(),
      };
    }),
  );

  const volunteers: Volunteer[] = events.flatMap((e, k) =>
    Array.from({ length: 4 }, (_, i) => {
      const name = NAMES[(k * 4 + i + 3) % NAMES.length];
      return {
        id: `${e.id}-v${i}`,
        eventId: e.id,
        name,
        email: `${name.toLowerCase().replace(' ', '.')}@college.edu`,
        responsibility: RESPONSIBILITIES[(k + i) % RESPONSIBILITIES.length],
      };
    }),
  );

  const flashcards: Flashcard[] = events.flatMap((e) =>
    [
      ['Details', `What is ${e.title}?`, e.description],
      ['Schedule', 'Where and when should I report?', `Report to ${e.venue} 30 minutes before the start time.`],
      ['Rules', 'What are the main rules?', 'Carry your college ID, be on time and follow the coordinators’ instructions.'],
      ['Eligibility', 'Who can take part?', 'All registered students of the college, from any department and year.'],
      ['FAQ', 'Is on-the-spot registration allowed?', 'No. Please register before the deadline.'],
      ['Instructions', 'What should I bring?', 'Your college ID card and anything listed in the event announcements.'],
    ].map(([topic, question, answer], i) => ({ id: `${e.id}-c${i}`, eventId: e.id, topic, question, answer, understood: false })),
  );

  const ago = (hours: number) => new Date(Date.now() - hours * 3600000).toISOString();
  return {
    events,
    registrations,
    volunteers,
    flashcards,
    announcements: [
      { id: 'a1', eventId: 'e1', title: 'Team list due', message: 'Submit your hackathon team names before the registration deadline.', priority: 'Important', createdAt: ago(3), updatedAt: ago(3) },
      { id: 'a2', eventId: 'e4', title: 'Now in the Seminar Hall', message: 'The alumni session has started. Please take your seats.', priority: 'Urgent', createdAt: ago(1), updatedAt: ago(1) },
      { id: 'a3', eventId: '', title: 'Carry your ID card', message: 'College ID is required for entry to all events.', priority: 'Normal', createdAt: ago(30), updatedAt: ago(30) },
    ],
    activities: [
      { id: 'x1', type: 'event', description: 'CodeSprint Hackathon published', createdAt: ago(2) },
      { id: 'x2', type: 'registration', description: 'Diya Patel registered for Rhythm Cultural Night', createdAt: ago(5) },
      { id: 'x3', type: 'event', description: 'Attendance recorded for Robo Race', createdAt: ago(26) },
    ],
  };
}
