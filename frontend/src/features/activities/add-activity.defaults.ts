import { DEFAULT_DURATION_MINUTES, REPEAT_PRESETS } from './constants';
import type { AddActivityFormValues } from './schemas';

/** Fresh values for the "Aktivitas baru" form. */
export const ADD_ACTIVITY_DEFAULTS: AddActivityFormValues = {
  name: '',
  duration: String(DEFAULT_DURATION_MINUTES) as AddActivityFormValues['duration'],
  customHours: '',
  customMinutes: '',
  plannedTime: '',
  repeat: false,
  repeatPreset: 'daily',
  isPrio: false,
};

/** Repeat schedule keys in display order. */
export const REPEAT_PRESET_KEYS = Object.keys(REPEAT_PRESETS) as AddActivityFormValues['repeatPreset'][];
