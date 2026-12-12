// The fixed lists of choices the app offers.
// Most are saved to the database as the text you see here.

export const FEELINGS = [
  { value: 'settled', label: 'Settled', emoji: '😊' },
  { value: 'mixed', label: 'Mixed', emoji: '😐' },
  { value: 'overwhelmed', label: 'Overwhelmed', emoji: '😣' },
  { value: 'unsure', label: 'Not sure', emoji: '🤔' },
];

export function feelingFor(value) {
  return FEELINGS.find((feeling) => feeling.value === value) || FEELINGS[3];
}

export const HELPED = [
  'Quiet space',
  'Visual routine',
  'Movement',
  'Familiar activity',
  'Extra time',
  'Favourite object',
  'Outdoors',
  'One-to-one time',
];

// Used for observations, goals, priorities and articles.
export const FOCUS_AREAS = [
  'Communication',
  'Daily routines',
  'Play and interests',
  'Sensory comfort',
  'Emotional regulation',
  'Sleep',
  'Mealtimes',
  'School and transitions',
];

export const OBSERVATION_CATEGORIES = [...FOCUS_AREAS, 'Other'];

export const GOAL_STATUSES = [
  { value: 'working_on', label: 'Working on it', emoji: '🌱' },
  { value: 'paused', label: 'Paused', emoji: '⏸️' },
  { value: 'celebrated', label: 'Celebrated', emoji: '🎉' },
];

export function goalStatusFor(value) {
  return GOAL_STATUSES.find((status) => status.value === value) || GOAL_STATUSES[0];
}

export const COMMUNICATION = [
  'Spoken words',
  'Gestures',
  'Pictures',
  'Sign',
  'Written words',
  'Communication device',
  'Sounds',
  'Body language',
];

export const SENSORY_TRIGGERS = [
  'Loud noise',
  'Bright light',
  'Crowds',
  'Strong smells',
  'Certain textures',
  'Unexpected touch',
  'Temperature',
  'Busy visuals',
];

export const SENSORY_SUPPORTS = [
  'Quiet space',
  'Ear defenders',
  'Dim light',
  'Movement break',
  'Deep pressure',
  'Fidget item',
  'Familiar object',
  'Advance warning',
];

export const MAX_PRIORITIES = 3;

export const PROFESSIONS = [
  'Speech and language therapy',
  'Occupational therapy',
  'Psychology',
  'Behaviour support',
  'Family support',
];

// Pictures a parent can pick for a routine step.
export const STEP_EMOJIS = [
  '☀️', '🚽', '👕', '🥣', '🪥', '🎒', '🚗', '🏫', '🍎', '🎧',
  '🌳', '🧸', '🎨', '📖', '🛁', '🌙', '🍽️', '🧼', '💊', '⭐',
];
