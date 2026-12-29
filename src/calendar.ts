import type { Fund } from './fund/model'

export function calendar(
  e: Pick<Fund, 'id' | 'title' | 'time' | 'place' | 'date'> & Partial<Pick<Fund, 'description' | 'end'>>,
) {
  const esc = (str: string) =>
    str
      .replaceAll('\\', '\\\\')
      .replace(/[,;]/g, (m) => '\\' + m)
      .replace(/\r?\n/g, '\\n')
  const date = (s: string) => s.replaceAll('-', '')
  const start = e.time.replace(':', '')
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Denver Bulldogs//Event demo//EN',
    'BEGIN:VEVENT',
    'UID:' + e.id + '-' + e.date + '@bulldogs.demo',
    'DTSTAMP:' +
      new Date()
        .toISOString()
        .replace(/[-:]/g, '')
        .replace(/\.\d+Z/, 'Z'),
    'DTSTART;TZID=America/Denver:' + date(e.date) + 'T' + start + '00',
    !e.end
      ? 'DURATION:PT2H'
      : e.date === e.end
        ? 'DURATION:PT4H'
        : 'DTEND;TZID=America/Denver:' + date(e.end) + 'T160000',
    'SUMMARY:' + esc(e.title),
    'LOCATION:' + esc(e.place),
    'DESCRIPTION:' + esc(e.description || 'Denver Bulldogs'),
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics)
}
