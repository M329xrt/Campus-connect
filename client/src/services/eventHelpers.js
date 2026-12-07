import campusHeroImg from '../assets/images/campus_hero_courtyard_1796630656863.jpg';
import techSymposiumImg from '../assets/images/event_tech_symposium_1796630657507.jpg';
import artsAcousticImg from '../assets/images/event_arts_acoustic_1796630658737.jpg';
import careerLectureImg from '../assets/images/event_career_lecture_1796630657775.jpg';
import sustainabilityStudioImg from '../assets/images/event_sustainability_studio_1796630658968.jpg';

export const EVENT_CATEGORIES = [
  'Technology',
  'Arts & Culture',
  'Career & Academic',
  'Sustainability',
  'Community',
  'Sports & Wellness',
];

export const HERO_IMAGE = campusHeroImg;

export function getCategoryImage(category = '') {
  const normalized = category.toLowerCase();
  if (normalized.includes('tech') || normalized.includes('hack') || normalized.includes('code') || normalized.includes('robot')) {
    return techSymposiumImg;
  }
  if (normalized.includes('art') || normalized.includes('music') || normalized.includes('cultur') || normalized.includes('film')) {
    return artsAcousticImg;
  }
  if (normalized.includes('sustain') || normalized.includes('green') || normalized.includes('design') || normalized.includes('arch')) {
    return sustainabilityStudioImg;
  }
  if (normalized.includes('career') || normalized.includes('academ') || normalized.includes('lecture') || normalized.includes('debate')) {
    return careerLectureImg;
  }
  return campusHeroImg;
}

export function formatEventDateUTC(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatDateInputUTC(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isEventInPastUTC(date, startTime) {
  if (!date || !startTime) return false;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return false;
  const day = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  const start = new Date(`${day}T${startTime}:00.000Z`);
  return start.getTime() <= Date.now();
}

export function formatTimestamp(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
