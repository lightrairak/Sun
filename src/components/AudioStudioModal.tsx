import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarClock,
  Mic,
  Play,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import {
  AudioSourceType,
  COMPOSER_NOTES,
  CustomAudioSettings,
  PRESET_MELODIES,
  RepeatCount,
  SceneKey,
  SynthTimbre,
  createEmptyGrid,
} from '../utils/customAudioStore';
import { musicBox } from '../utils/musicBox';

interface AudioStudioModalProps {
  open: boolean;
  onClose: () => void;
  currentStage: SceneKey;
  settings: CustomAudioSettings;
  onUpdateSettings: (next: CustomAudioSettings) => void;
  trackPreviewUrls: Record<string, string>;
  onAddCustomTrack: (blob: Blob, name: string) => Promise<string>;
  onRemoveCustomTrack: (id: string) => Promise<void>;
  onPreviewScene: (scene: SceneKey) => void;
  onPreviewCelebration: () => void;
}

type StudioTab = 'schedule' | 'composer' | 'library';

const TIMBRE_OPTIONS: { id: SynthTimbre; label: string }[] = [
  { id: 'musicbox', label: 'กล่องดนตรี 🎀' },
  { id: 'piano', label: 'เปียโนนุ่มๆ 🎹' },
  { id: 'bell', label: 'กระดิ่งดาว ✨' },
];

const REPEAT_OPTIONS: { value: RepeatCount; label: string }[] = [
  { value: 1, label: '1 ครั้ง' },
  { value: 2, label: '2 ครั้ง' },
  { value: 3, label: '3 ครั้ง' },
  { value: 5, label: '5 ครั้ง' },
  { value: 'loop', label: 'วนซ้ำ ∞' },
];

const SCENE_LABELS: { key: SceneKey; title: string; subtitle: string }[] = [
  { key: 'cake', title: '🎂 หน้าเค้กวันเกิด', subtitle: 'เล่นเมื่อเปิดหน้าเป่าเทียน' },
  { key: 'envelope', title: '💌 หน้าซองจดหมาย', subtitle: 'เล่นเมื่อกดเปิดของขวัญมาหน้าซอง' },
  { key: 'letter', title: '📜 หน้าจดหมายอวยพร', subtitle: 'เล่นตอนเปิดอ่านจดหมายของซาเนีย' },
];

export const AudioStudioModal: React.FC<AudioStudioModalProps> = ({
  open,
  onClose,
  currentStage,
  settings,
  onUpdateSettings,
  trackPreviewUrls,
  onAddCustomTrack,
  onRemoveCustomTrack,
  onPreviewScene,
  onPreviewCelebration,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('schedule');
  const [activeStep, setActiveStep] = useState<number>(-1);

  // Voice / singing recorder states
  const [recordingState, setRecordingState] = useState<'idle' | 'recording' | 'error'>('idle');
  const [recordErrorMsg, setRecordErrorMsg] = useState<string>('');
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsub = musicBox.subscribeStep((step) => {
      setActiveStep(step);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!open && recordingState === 'recording') {
      stopRecording();
    }
  }, [open, recordingState]);

  const trackSelectValue = (source: AudioSourceType, customTrackId?: string) => {
    if (source === 'custom-audio' && customTrackId) {
      return `track:${customTrackId}`;
    }
    return source;
  };

  const handleSceneSourceChange = (scene: SceneKey, rawValue: string) => {
    const currentRule = settings.scenes[scene];
    if (rawValue.startsWith('track:')) {
      const trackId = rawValue.slice('track:'.length);
      onUpdateSettings({
        ...settings,
        scenes: {
          ...settings.scenes,
          [scene]: {
            ...currentRule,
            source: 'custom-audio',
            customTrackId: trackId,
          },
        },
      });
      return;
    }

    const source = rawValue as AudioSourceType;
    onUpdateSettings({
      ...settings,
      scenes: {
        ...settings.scenes,
        [scene]: {
          ...currentRule,
          source,
          customTrackId: undefined,
        },
      },
    });
  };

  const handleSceneRepeatChange = (scene: SceneKey, repeatCount: RepeatCount) => {
    onUpdateSettings({
      ...settings,
      scenes: {
        ...settings.scenes,
        [scene]: {
          ...settings.scenes[scene],
          repeatCount,
        },
      },
    });
  };

  const handleApplyToAllScenes = (scene: SceneKey) => {
    const template = settings.scenes[scene];
    onUpdateSettings({
      ...settings,
      scenes: {
        cake: { ...template },
        envelope: { ...template },
        letter: { ...template },
      },
    });
  };

  const handleCelebrationSourceChange = (rawValue: string) => {
    if (rawValue.startsWith('track:')) {
      const trackId = rawValue.slice('track:'.length);
      onUpdateSettings({
        ...settings,
        celebration: {
          ...settings.celebration,
          source: 'custom-audio',
          customTrackId: trackId,
        },
      });
      return;
    }

    onUpdateSettings({
      ...settings,
      celebration: {
        ...settings.celebration,
        source: rawValue === 'silent' ? 'silent' : 'chime',
        customTrackId: undefined,
      },
    });
  };

  const handleToggleCell = (stepIdx: number, note: string) => {
    musicBox.previewNote(note);
    const nextGrid = settings.melodyGrid.map((col, idx) => {
      if (idx !== stepIdx) return col;
      return col.includes(note) ? col.filter((n) => n !== note) : [...col, note];
    });
    onUpdateSettings({
      ...settings,
      melodyGrid: nextGrid,
    });
  };

  const handleApplyPreset = (presetKey: string) => {
    const preset = PRESET_MELODIES[presetKey];
    if (!preset) return;
    onUpdateSettings({
      ...settings,
      bpm: preset.bpm,
      melodyGrid: preset.grid.slice(0, 16).map((col) => [...col]),
    });
  };

  const handleClearGrid = () => {
    onUpdateSettings({
      ...settings,
      melodyGrid: createEmptyGrid(16),
    });
  };

  const handleUseCustomMelodyInCurrentScene = () => {
    onUpdateSettings({
      ...settings,
      scenes: {
        ...settings.scenes,
        [currentStage]: {
          ...settings.scenes[currentStage],
          source: 'custom-melody',
        },
      },
    });
    onPreviewScene(currentStage);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await onAddCustomTrack(file, file.name);
    e.target.value = '';
  };

  const startRecording = async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setRecordingState('error');
      setRecordErrorMsg('เบราว์เซอร์นี้ไม่รองรับการอัดเสียง ลองอัปโหลดไฟล์เสียงแทนได้นะ');
      return;
    }

    try {
      setRecordErrorMsg('');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size > 0) {
          const count = settings.tracks.length + 1;
          await onAddCustomTrack(blob, `เสียงอัดเอง #${count} 🎙️`);
        }
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      recorder.start();
      setRecordingState('recording');
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setRecordingState('error');
      setRecordErrorMsg('ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาอนุญาตการใช้ไมค์หรือเลือกอัปโหลดไฟล์แทน');
    }
  };

  const stopRecording = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecordingState('idle');
  };

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const hasTracks = useMemo(() => settings.tracks.length > 0, [settings.tracks]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#4A2C3D]/35 backdrop-blur-sm"
          />

          {/* Bottom Sheet / Kawaii Studio Modal */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="ตั้งค่าเสียงเพลงและจังหวะเวลา"
            className="relative z-10 w-full sm:max-w-2xl max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border-2 border-pink-200 shadow-[0_24px_64px_rgba(180,90,130,0.28)] p-5 sm:p-6"
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden w-10 h-1.5 rounded-full bg-pink-200 mx-auto mb-3" />

            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-pink-100">
              <div>
                <h2 className="font-handwriting text-xl sm:text-2xl font-bold text-[#C84B82]">
                  ตั้งค่าเสียง &amp; แต่งเพลงเอง 🎶
                </h2>
                <p className="text-xs sm:text-sm text-[#876277] mt-0.5">
                  เลือกได้ว่าจะให้เสียงไหนเล่นตอนไหน พร้อมกำหนดจำนวนครั้งที่เล่นได้ตามใจ
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่างตั้งค่าเสียง"
                className="min-h-[44px] min-w-[44px] rounded-full bg-pink-50 hover:bg-pink-100 text-[#B34376] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3 Studio Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1.5 mt-4 rounded-2xl bg-pink-50/90 border border-pink-100">
              <button
                type="button"
                onClick={() => setActiveTab('schedule')}
                className={`min-h-[44px] px-2 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'schedule'
                    ? 'bg-white text-[#C84B82] shadow-sm border border-pink-100'
                    : 'text-[#876277] hover:text-[#C84B82]'
                }`}
              >
                <CalendarClock className="w-4 h-4 shrink-0" />
                <span>เลือกตอน &amp; ครั้ง</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('composer')}
                className={`min-h-[44px] px-2 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'composer'
                    ? 'bg-white text-[#C84B82] shadow-sm border border-pink-100'
                    : 'text-[#876277] hover:text-[#C84B82]'
                }`}
              >
                <Wand2 className="w-4 h-4 shrink-0" />
                <span>แต่งทำนองเอง</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('library')}
                className={`min-h-[44px] px-2 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'library'
                    ? 'bg-white text-[#C84B82] shadow-sm border border-pink-100'
                    : 'text-[#876277] hover:text-[#C84B82]'
                }`}
              >
                <Mic className="w-4 h-4 shrink-0" />
                <span>ใส่เสียง ({settings.tracks.length})</span>
              </button>
            </div>

            {/* TAB 1: Per-Scene Scheduling & Repeat Count */}
            {activeTab === 'schedule' && (
              <div className="mt-5 space-y-4">
                {SCENE_LABELS.map((scene) => {
                  const rule = settings.scenes[scene.key];
                  const isCurrent = currentStage === scene.key;

                  return (
                    <div
                      key={scene.key}
                      className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                        isCurrent
                          ? 'bg-pink-50/75 border-pink-300 shadow-xs'
                          : 'bg-white border-pink-100'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-handwriting text-base sm:text-lg font-bold text-[#B34376]">
                              {scene.title}
                            </span>
                            {isCurrent && (
                              <span className="text-[11px] font-semibold text-pink-600">
                                · หน้าปัจจุบัน
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#876277] mt-0.5">{scene.subtitle}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onPreviewScene(scene.key)}
                          className="min-h-[36px] px-3 py-1.5 rounded-full bg-white hover:bg-pink-100/70 border border-pink-200 text-[#C84B82] text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>ลองฟัง</span>
                        </button>
                      </div>

                      {/* Sound Selector */}
                      <div className="space-y-1.5">
                        <label
                          htmlFor={`select-${scene.key}`}
                          className="block text-xs font-semibold text-[#6B465A]"
                        >
                          เลือกเสียงที่จะเปิด
                        </label>
                        <select
                          id={`select-${scene.key}`}
                          value={trackSelectValue(rule.source, rule.customTrackId)}
                          onChange={(e) => handleSceneSourceChange(scene.key, e.target.value)}
                          className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFFDF9] border border-pink-200 text-xs sm:text-sm font-medium text-[#5A3B4D] focus:outline-none focus:ring-2 focus:ring-pink-300 cursor-pointer"
                        >
                          <option value="birthday">🎂 เพลงวันเกิด (กล่องดนตรี)</option>
                          <option value="custom-melody">🪄 ทำนองที่แต่งเอง (Melody Maker)</option>
                          {settings.tracks.map((track) => (
                            <option key={track.id} value={`track:${track.id}`}>
                              🎵 เสียงที่ใส่เอง: {track.name}
                            </option>
                          ))}
                          <option value="silent">🔇 ไม่เปิดเสียงในหน้านี้</option>
                        </select>
                      </div>

                      {/* Play Count Selector */}
                      {rule.source !== 'silent' && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#6B465A]">
                              จำนวนครั้งที่เล่น
                            </span>
                            <button
                              type="button"
                              onClick={() => handleApplyToAllScenes(scene.key)}
                              className="text-[11px] font-medium text-[#B34376] hover:underline cursor-pointer"
                            >
                              ใช้การตั้งค่านี้กับทุกหน้า
                            </button>
                          </div>
                          <div className="grid grid-cols-5 gap-1.5">
                            {REPEAT_OPTIONS.map((opt) => (
                              <button
                                key={String(opt.value)}
                                type="button"
                                onClick={() => handleSceneRepeatChange(scene.key, opt.value)}
                                className={`min-h-[38px] px-1.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                                  rule.repeatCount === opt.value
                                    ? 'bg-gradient-to-r from-[#FF8EC0] to-[#F472B6] text-white border-transparent shadow-xs'
                                    : 'bg-white text-[#7A566B] border-pink-100 hover:border-pink-300'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Candle Blowout Celebration Sound Rule */}
                <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-handwriting text-base sm:text-lg font-bold text-[#6E4A93]">
                        🎉 ตอนเป่าเทียนดับสำเร็จ
                      </p>
                      <p className="text-xs text-[#725B88] mt-0.5">
                        เสียงเอฟเฟกต์หรือเสียงอวยพรที่เล่นทันทีเมื่อเทียนดับครบ 16 เล่ม
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onPreviewCelebration}
                      className="min-h-[36px] px-3 py-1.5 rounded-full bg-white hover:bg-purple-100/60 border border-purple-200 text-[#6E4A93] text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>ลองฟัง</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="select-celebration"
                        className="block text-xs font-semibold text-[#6E4A93] mb-1"
                      >
                        เสียงตอนเป่าเทียน
                      </label>
                      <select
                        id="select-celebration"
                        value={
                          settings.celebration.source === 'custom-audio' &&
                          settings.celebration.customTrackId
                            ? `track:${settings.celebration.customTrackId}`
                            : settings.celebration.source
                        }
                        onChange={(e) => handleCelebrationSourceChange(e.target.value)}
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-purple-200 text-xs sm:text-sm font-medium text-[#5A3B4D] focus:outline-none focus:ring-2 focus:ring-purple-300 cursor-pointer"
                      >
                        <option value="chime">✨ เสียงกระดิ่งฉลอง (ค่าเริ่มต้น)</option>
                        {settings.tracks.map((track) => (
                          <option key={track.id} value={`track:${track.id}`}>
                            🎵 {track.name}
                          </option>
                        ))}
                        <option value="silent">🔇 เงียบ (ไม่ต้องมีเสียง)</option>
                      </select>
                    </div>

                    {settings.celebration.source !== 'silent' && (
                      <div>
                        <span className="block text-xs font-semibold text-[#6E4A93] mb-1">
                          เล่นกี่ครั้ง
                        </span>
                        <div className="grid grid-cols-3 gap-1.5">
                          {([1, 2, 3] as const).map((cnt) => (
                            <button
                              key={cnt}
                              type="button"
                              onClick={() =>
                                onUpdateSettings({
                                  ...settings,
                                  celebration: { ...settings.celebration, repeatCount: cnt },
                                })
                              }
                              className={`min-h-[42px] px-2 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                settings.celebration.repeatCount === cnt
                                  ? 'bg-[#A855F7] text-white border-transparent shadow-xs'
                                  : 'bg-white text-[#6E4A93] border-purple-200 hover:bg-purple-50'
                              }`}
                            >
                              {cnt} ครั้ง
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {!hasTracks && (
                  <p className="text-center text-xs text-[#8D657A]">
                    💡 อยากใช้เสียงพูดหรือเพลง MP3 ของตัวเอง? ไปที่แท็บ{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('library')}
                      className="text-[#C84B82] font-semibold underline cursor-pointer"
                    >
                      ใส่เสียง
                    </button>{' '}
                    เพื่อเพิ่มเสียงได้เลย!
                  </p>
                )}
              </div>
            )}

            {/* TAB 2: Custom Melody Sequencer + Synth Tone */}
            {activeTab === 'composer' && (
              <div className="mt-5 space-y-4">
                {/* Timbre + Tempo Controls */}
                <div className="rounded-2xl bg-pink-50/55 border border-pink-100 p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs sm:text-sm font-semibold text-[#6B465A] flex items-center gap-1.5">
                      <SlidersHorizontal className="w-4 h-4 text-pink-500" />
                      <span>โทนเสียงเครื่องดนตรี (ใช้ได้ทั้งเพลงวันเกิด &amp; ทำนองที่แต่ง)</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {TIMBRE_OPTIONS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          onUpdateSettings({ ...settings, timbre: t.id });
                          musicBox.previewNote('F5');
                        }}
                        className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                          settings.timbre === t.id
                            ? 'bg-white border-pink-300 text-[#C84B82] shadow-xs'
                            : 'bg-white/60 border-pink-100 text-[#7A566B] hover:bg-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-[#6B465A] whitespace-nowrap">
                      ความเร็ว {settings.bpm} BPM
                    </span>
                    <input
                      type="range"
                      min={80}
                      max={170}
                      value={settings.bpm}
                      onChange={(e) => onUpdateSettings({ ...settings, bpm: Number(e.target.value) })}
                      className="w-full accent-pink-500 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Presets & Clear */}
                <div className="flex flex-wrap items-center gap-2">
                  {Object.entries(PRESET_MELODIES).map(([key, preset]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleApplyPreset(key)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 border border-purple-200 text-xs font-medium text-[#6C4B8E] transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleClearGrid}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white hover:bg-pink-50 border border-pink-200 text-xs font-medium text-[#9A6B82] transition-colors cursor-pointer"
                  >
                    ล้างโน้ตทั้งหมด
                  </button>
                </div>

                {/* 16-Step Sequencer Note Grid */}
                <div className="rounded-2xl border border-pink-200 bg-white p-3 overflow-x-auto">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <p className="text-[11px] sm:text-xs text-[#8D657A]">
                      แตะช่องตารางเพื่อวางโน้ตทำนองของคุณเอง (16 จังหวะ)
                    </p>
                    <button
                      type="button"
                      onClick={handleUseCustomMelodyInCurrentScene}
                      className="min-h-[34px] px-3 py-1 rounded-full bg-gradient-to-r from-[#FF8EC0] to-[#F472B6] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0 shadow-xs"
                    >
                      <Play className="w-3 h-3" />
                      <span>เปิดใช้ในหน้านี้เลย</span>
                    </button>
                  </div>

                  <div className="min-w-[520px] space-y-1">
                    {COMPOSER_NOTES.map((note) => (
                      <div key={note} className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => musicBox.previewNote(note)}
                          className="w-10 h-7 rounded-lg bg-pink-50 hover:bg-pink-100 text-[11px] font-semibold text-[#B34376] shrink-0 flex items-center justify-center cursor-pointer"
                        >
                          {note}
                        </button>
                        <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1 flex-1">
                          {settings.melodyGrid.map((colNotes, stepIdx) => {
                            const isSelected = colNotes.includes(note);
                            const isCurrentBeat = activeStep === stepIdx;
                            return (
                              <button
                                key={`${note}-${stepIdx}`}
                                type="button"
                                onClick={() => handleToggleCell(stepIdx, note)}
                                aria-label={`โน้ต ${note} จังหวะที่ ${stepIdx + 1}`}
                                className={`h-7 rounded-md transition-all cursor-pointer flex items-center justify-center text-[10px] ${
                                  isSelected
                                    ? isCurrentBeat
                                      ? 'bg-[#EC4899] text-white scale-105 shadow-sm'
                                      : 'bg-gradient-to-br from-[#FF9EC7] to-[#D8B4FE] text-white shadow-xs'
                                    : isCurrentBeat
                                      ? 'bg-pink-100/90 border border-pink-300'
                                      : stepIdx % 4 === 0
                                        ? 'bg-[#FFF5FA] hover:bg-pink-100/70 border border-pink-100'
                                        : 'bg-[#FFFDF9] hover:bg-pink-50 border border-pink-50'
                                }`}
                              >
                                {isSelected ? '♥' : ''}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Upload / Record Multiple Custom Audio Tracks */}
            {activeTab === 'library' && (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Upload File Card */}
                  <div className="rounded-2xl bg-pink-50/60 border border-pink-200 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <p className="font-handwriting text-base font-bold text-[#B34376]">
                        อัปโหลดไฟล์เพลง / เสียง 📁
                      </p>
                      <p className="text-xs text-[#7A566B] mt-1">
                        เพิ่มได้หลายไฟล์ เพื่อนำไปเลือกเปิดในแต่ละฉากแยกกันได้
                      </p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-white hover:bg-pink-100/60 text-[#C84B82] border border-pink-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      <span>เพิ่มไฟล์เสียง</span>
                    </button>
                  </div>

                  {/* Direct Voice/Singing Recorder Card */}
                  <div className="rounded-2xl bg-purple-50/60 border border-purple-200 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <p className="font-handwriting text-base font-bold text-[#6E4A93]">
                        อัดเสียงพูด / ร้องเพลงเอง 🎙️
                      </p>
                      <p className="text-xs text-[#725B88] mt-1">
                        อัดได้หลายคลิป เช่น เสียงอวยพร หรือเสียงร้องเฮฮาตอนเป่าเทียน
                      </p>
                    </div>
                    {recordingState === 'recording' ? (
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
                      >
                        <Square className="w-4 h-4 fill-current" />
                        <span>หยุดอัด ({formatDuration(recordSeconds)})</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void startRecording()}
                        className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-white hover:bg-purple-100/60 text-[#6E4A93] border border-purple-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-colors"
                      >
                        <Mic className="w-4 h-4" />
                        <span>เริ่มอัดเสียงใหม่</span>
                      </button>
                    )}
                  </div>
                </div>

                {recordErrorMsg && (
                  <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                    {recordErrorMsg}
                  </p>
                )}

                {/* Saved Tracks List */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-semibold text-[#6B465A]">
                      คลังเสียงที่เพิ่มไว้ ({settings.tracks.length})
                    </span>
                    {hasTracks && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('schedule')}
                        className="text-xs font-semibold text-[#C84B82] hover:underline cursor-pointer"
                      >
                        ไปเลือกหน้าที่จะเปิดเสียง →
                      </button>
                    )}
                  </div>

                  {settings.tracks.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-pink-200 bg-white/70 p-6 text-center text-xs text-[#9A7288]">
                      ยังไม่มีเสียงที่เพิ่มไว้ — กดอัปโหลดไฟล์หรืออัดเสียงอวยพรด้านบนได้เลย
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {settings.tracks.map((track) => {
                        const url = trackPreviewUrls[track.id];
                        return (
                          <div
                            key={track.id}
                            className="rounded-2xl bg-white border border-pink-200 p-3.5 space-y-2.5 shadow-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <Volume2 className="w-4 h-4 text-pink-500 shrink-0" />
                                <span className="text-xs sm:text-sm font-semibold text-[#5A3B4D] truncate">
                                  {track.name}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => void onRemoveCustomTrack(track.id)}
                                aria-label={`ลบเสียง ${track.name}`}
                                className="min-h-[36px] min-w-[36px] rounded-full bg-rose-50 hover:bg-rose-100 text-rose-500 flex items-center justify-center cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            {url && <audio controls src={url} className="w-full h-9" />}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Done Button */}
            <div className="mt-6 pt-4 border-t border-pink-100 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF8EC0] to-[#F472B6] text-white font-semibold text-sm shadow-sm cursor-pointer hover:opacity-95 transition-opacity"
              >
                เสร็จสิ้น 🎀
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
