import { Language, MAPS_URL } from '../data/invitationData';

// Saturday, January 2, 2027 · 6:00 PM – 9:00 PM IST (UTC+05:30)
const EVENT_START_UTC = '20270102T123000Z';
const EVENT_END_UTC = '20270102T153000Z';

function getEventMetadata(language: Language) {
  if (language === 'te') {
    return {
      title: 'నూతన సంవత్సర ఆరాధన పండుగ — జీవముల గల దేవుని సంఘం',
      location: 'గున్నేపల్లి అగ్రహారం, సిద్ధార్థనగర్',
      description:
        'దేవుడు లోకమును ఎంతో ప్రేమించెను.\n' +
        'జీవముల గల దేవుని సంఘం వారి నిర్వహించు నూతన సంవత్సర ఆరాధన పండుగ.\n' +
        'వాక్యోపదేశకులు: బ్రదర్. రాజేష్ కమల్ గారు, గుడివాడ.\n' +
        'అందరికీ ఆహ్వానము · ప్రేమ విందు కలదు.\n' +
        `లొకేషన్: ${MAPS_URL}`,
    };
  }
  return {
    title: 'New Year Worship Celebration — Jeevamula Gala Devuni Sangham',
    location: 'Gunnepalli Agraharam, Siddharthanagar',
    description:
      'God so loved the world.\n' +
      'Hosted by Jeevamula Gala Devuni Sangham.\n' +
      'Speaker: Brother Rajesh Kamal, Gudivada.\n' +
      'Everyone is welcome · Love feast will be served.\n' +
      `Google Maps: ${MAPS_URL}`,
  };
}

export function getGoogleCalendarUrl(language: Language): string {
  const { title, location, description } = getEventMetadata(language);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${EVENT_START_UTC}/${EVENT_END_UTC}`,
    details: description,
    location,
    ctz: 'Asia/Kolkata',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

export function downloadCalendarIcs(language: Language): void {
  const { title, location, description } = getEventMetadata(language);
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Jeevamula Gala Devuni Sangham//Worship Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:new-year-worship-20270102@jgds-invitation`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${EVENT_START_UTC}`,
    `DTEND:${EVENT_END_UTC}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `URL:${MAPS_URL}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'new-year-worship-2027-01-02.ics');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
