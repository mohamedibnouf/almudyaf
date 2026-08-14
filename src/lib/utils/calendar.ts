interface CalendarEvent {
  title: string;
  description?: string;
  location?: string;
  startDate: string;
  startTime?: string;
}

export function generateGoogleCalendarUrl(event: CalendarEvent): string {
  const start = formatCalendarDateTime(event.startDate, event.startTime);
  const end = formatCalendarDateTime(event.startDate, event.startTime, 2);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${start}/${end}`,
    details: event.description || '',
    location: event.location || '',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function generateIcsContent(event: CalendarEvent): string {
  const start = formatCalendarDateTime(event.startDate, event.startTime);
  const end = formatCalendarDateTime(event.startDate, event.startTime, 2);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Almudyaf//Event Rental//AR',
    'BEGIN:VEVENT',
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    event.description ? `DESCRIPTION:${escapeIcs(event.description)}` : '',
    event.location ? `LOCATION:${escapeIcs(event.location)}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');
}

function formatCalendarDateTime(date: string, time?: string, addHours = 0): string {
  const d = new Date(`${date}T${time || '18:00:00'}`);
  if (addHours) d.setHours(d.getHours() + addHours);
  return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function escapeIcs(text: string): string {
  return text.replace(/[,;\\]/g, '\\$&').replace(/\n/g, '\\n');
}
