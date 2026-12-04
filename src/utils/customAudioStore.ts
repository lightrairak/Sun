// IndexedDB & localStorage helpers for multi-track custom audio, composed melodies,
// per-scene sound scheduling, and repeat-count rules.

export type SceneKey = 'cake' | 'envelope' | 'letter';
export type AudioSourceType = 'birthday' | 'custom-melody' | 'custom-audio' | 'silent';
export type SynthTimbre = 'musicbox' | 'piano' | 'bell';
export type RepeatCount = 1 | 2 | 3 | 5 | 'loop';

export interface SceneSoundRule {
  source: AudioSourceType;
  customTrackId?: string;
  repeatCount: RepeatCount;
}

export interface CelebrationSoundRule {
  source: 'chime' | 'custom-audio' | 'silent';
  customTrackId?: string;
  repeatCount: 1 | 2 | 3;
}

export interface CustomTrackMeta {
  id: string;
  name: string;
  createdAt: number;
}

export interface CustomAudioSettings {
  timbre: SynthTimbre;
  bpm: number;
  melodyGrid: string[][]; // 16 steps
  scenes: Record<SceneKey, SceneSoundRule>;
  celebration: CelebrationSoundRule;
  tracks: CustomTrackMeta[];
}

const SETTINGS_KEY = 'sanea_16th_audio_settings_v2';
const DB_NAME = 'sanea_16th_audio_db_v2';
const STORE_NAME = 'audio_tracks';

export const COMPOSER_NOTES = ['F5', 'E5', 'D5', 'C5', 'Bb4', 'A4', 'G4', 'F4', 'E4', 'D4', 'C4'] as const;

export const PRESET_MELODIES: Record<string, { label: string; bpm: number; grid: string[][] }> = {
  twinkle: {
    label: 'Twinkle Star ✨',
    bpm: 120,
    grid: [
      ['C4', 'F4'], [], ['C4'], [], ['G4', 'C5'], [], ['G4'], [],
      ['A4', 'F4'], [], ['A4'], [], ['G4', 'E4'], [], [], [],
      ['F4'], [], ['F4'], [], ['E4', 'C4'], [], ['E4'], [],
      ['D4', 'Bb4'], [], ['D4'], [], ['C4', 'F4'], [], [], [],
    ],
  },
  lullaby: {
    label: 'Sanrio Lullaby 🎀',
    bpm: 112,
    grid: [
      ['A4', 'F4'], ['C5'], ['F5'], ['D5'], ['C5', 'F4'], [], ['A4'], [],
      ['Bb4', 'G4'], ['D5'], ['C5'], ['Bb4'], ['A4', 'F4'], [], ['F4'], [],
      ['G4', 'E4'], ['Bb4'], ['A4'], ['G4'], ['C5', 'E4'], [], ['A4'], [],
      ['F4'], ['A4'], ['C5'], ['F5'], ['C5', 'F4'], [], [], [],
    ],
  },
  birthdayShort: {
    label: 'Happy Birthday 🎂',
    bpm: 126,
    grid: [
      ['C4'], ['C4'], ['D4', 'F4'], [], ['C4'], [], ['F4', 'A4'], [],
      ['E4', 'G4'], [], [], [], ['C4'], ['C4'], ['D4', 'G4'], [],
      ['C4'], [], ['G4', 'Bb4'], [], ['F4', 'A4'], [], [], [],
      ['C5', 'F4'], ['A4'], ['F4'], ['E4'], ['D4'], ['Bb4'], ['A4'], ['F4'],
    ],
  },
};

export function createEmptyGrid(steps = 16): string[][] {
  return Array.from({ length: steps }, () => []);
}

export function getDefaultAudioSettings(): CustomAudioSettings {
  return {
    timbre: 'musicbox',
    bpm: 120,
    melodyGrid: PRESET_MELODIES.lullaby.grid.slice(0, 16),
    scenes: {
      cake: { source: 'birthday', repeatCount: 'loop' },
      envelope: { source: 'birthday', repeatCount: 'loop' },
      letter: { source: 'birthday', repeatCount: 'loop' },
    },
    celebration: {
      source: 'chime',
      repeatCount: 1,
    },
    tracks: [],
  };
}

function sanitizeSceneRule(rule: Partial<SceneSoundRule> | undefined): SceneSoundRule {
  const validSource: AudioSourceType =
    rule?.source === 'custom-melody' ||
    rule?.source === 'custom-audio' ||
    rule?.source === 'silent'
      ? rule.source
      : 'birthday';

  const rc = rule?.repeatCount;
  const validRepeat: RepeatCount =
    rc === 1 || rc === 2 || rc === 3 || rc === 5 || rc === 'loop' ? rc : 'loop';

  return {
    source: validSource,
    customTrackId: typeof rule?.customTrackId === 'string' ? rule.customTrackId : undefined,
    repeatCount: validRepeat,
  };
}

export function loadAudioSettings(): CustomAudioSettings {
  const defaults = getDefaultAudioSettings();
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<CustomAudioSettings>;
    return {
      timbre: parsed.timbre === 'piano' || parsed.timbre === 'bell' ? parsed.timbre : 'musicbox',
      bpm: typeof parsed.bpm === 'number' && parsed.bpm >= 70 && parsed.bpm <= 180 ? parsed.bpm : 120,
      melodyGrid:
        Array.isArray(parsed.melodyGrid) && parsed.melodyGrid.length === 16
          ? parsed.melodyGrid
          : defaults.melodyGrid,
      scenes: {
        cake: sanitizeSceneRule(parsed.scenes?.cake),
        envelope: sanitizeSceneRule(parsed.scenes?.envelope),
        letter: sanitizeSceneRule(parsed.scenes?.letter),
      },
      celebration: {
        source:
          parsed.celebration?.source === 'custom-audio' || parsed.celebration?.source === 'silent'
            ? parsed.celebration.source
            : 'chime',
        customTrackId:
          typeof parsed.celebration?.customTrackId === 'string'
            ? parsed.celebration.customTrackId
            : undefined,
        repeatCount:
          parsed.celebration?.repeatCount === 2 || parsed.celebration?.repeatCount === 3
            ? parsed.celebration.repeatCount
            : 1,
      },
      tracks: Array.isArray(parsed.tracks)
        ? parsed.tracks.filter((t): t is CustomTrackMeta => Boolean(t && typeof t.id === 'string' && typeof t.name === 'string'))
        : [],
    };
  } catch {
    return defaults;
  }
}

export function saveAudioSettings(settings: CustomAudioSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota error
  }
}

function openAudioDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveTrackBlob(id: string, blob: Blob): Promise<void> {
  try {
    const db = await openAudioDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore gracefully
  }
}

export async function loadTrackBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openAudioDB();
    const result = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as Blob) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

export async function loadAllTrackBlobs(tracks: CustomTrackMeta[]): Promise<Record<string, Blob>> {
  const map: Record<string, Blob> = {};
  for (const t of tracks) {
    const blob = await loadTrackBlob(t.id);
    if (blob) {
      map[t.id] = blob;
    }
  }
  return map;
}

export async function deleteTrackBlob(id: string): Promise<void> {
  try {
    const db = await openAudioDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}
