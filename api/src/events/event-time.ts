export function eventStartDateTime(date: Date|string, startTime: string): Date {
 const d = new Date(date);
 const day = `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')}`;
 return new Date(`${day}T${startTime}:00.000Z`);
}
export function isEventInPast(date: Date|string, startTime: string, now = new Date()): boolean {
 return eventStartDateTime(date,startTime).getTime() <= now.getTime();
}
