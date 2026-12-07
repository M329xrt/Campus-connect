import { eventStartDateTime, isEventInPast } from './event-time';
describe('event-time',()=>{
 it('combines date and start time',()=>expect(eventStartDateTime('2027-01-10T00:00:00.000Z','09:30').toISOString()).toBe('2027-01-10T09:30:00.000Z'));
 it('detects a past event',()=>expect(isEventInPast('2026-12-01T00:00:00.000Z','09:00',new Date('2026-12-01T10:00:00.000Z'))).toBe(true));
});
