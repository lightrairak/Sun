/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Music, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { AmbientKawaiiSky } from './components/AmbientKawaiiSky';
import { CakeStage } from './components/CakeStage';
import { EnvelopeStage } from './components/EnvelopeStage';
import { BirthdayLetterStage } from './components/BirthdayLetterStage';
import { AudioStudioModal } from './components/AudioStudioModal';
import { musicBox, PlaybackStatus } from './utils/musicBox';
import {
  CustomAudioSettings,
  SceneKey,
  deleteTrackBlob,
  loadAllTrackBlobs,
  loadAudioSettings,
  saveAudioSettings,
  saveTrackBlob,
} from './utils/customAudioStore';

type Stage = SceneKey;

export default function App() {
  const [stage, setStage] = useState<Stage>('cake');
  const [cakeSession, setCakeSession] = useState(0);
  const [envelopeSession, setEnvelopeSession] = useState(0);
  const [celebrating, setCelebrating] = useState(false);

  // Audio settings, multi-track library & studio state
  const [audioSettings, setAudioSettings] = useState<CustomAudioSettings>(() => loadAudioSettings());
  const [studioOpen, setStudioOpen] = useState(false);
  const [trackBlobs, setTrackBlobs] = useState<Record<string, Blob>>({});
  const [trackPreviewUrls, setTrackPreviewUrls] = useState<Record<string, string>>({});
  const previewUrlsRef = useRef<Record<string, string>>({});

  // Playback & mute state
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [playbackStatus, setPlaybackStatus] = useState<PlaybackStatus>({
    isPlaying: false,
    completedPlays: 0,
    repeatCount: 'loop',
    source: 'birthday',
  });
  const userToggledRef = useRef(false);

  // Load saved tracks from IndexedDB on mount
  useEffect(() => {
    let active = true;
    musicBox.configureSynth({
      timbre: audioSettings.timbre,
      bpm: audioSettings.bpm,
      customGrid: audioSettings.melodyGrid,
    });

    void loadAllTrackBlobs(audioSettings.tracks).then((loadedMap) => {
      if (!active) return;
      const urls: Record<string, string> = {};
      Object.entries(loadedMap).forEach(([id, blob]) => {
        urls[id] = URL.createObjectURL(blob);
      });
      previewUrlsRef.current = urls;
      setTrackBlobs(loadedMap);
      setTrackPreviewUrls(urls);

      // Apply initial scene playback configuration once blobs are loaded
      const rule = audioSettings.scenes.cake;
      musicBox.applyScenePlayback({
        source: rule.source,
        repeatCount: rule.repeatCount,
        customBlob: rule.customTrackId ? loadedMap[rule.customTrackId] ?? null : null,
        resetCounter: true,
        autoStartIfPlaying: false,
      });
    });

    const unsubStatus = musicBox.subscribeStatus((status) => {
      setPlaybackStatus(status);
    });

    return () => {
      active = false;
      unsubStatus();
      Object.values(previewUrlsRef.current).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Unlock Web Audio on first user interaction
  useEffect(() => {
    const unlockOnFirstInteraction = () => {
      if (userToggledRef.current) return;
      if (!audioUnlocked && musicEnabled) {
        const rule = audioSettings.scenes[stage];
        musicBox.setMuted(false);
        musicBox.applyScenePlayback({
          source: rule.source,
          repeatCount: rule.repeatCount,
          customBlob: rule.customTrackId ? trackBlobs[rule.customTrackId] ?? null : null,
          resetCounter: true,
          autoStartIfPlaying: rule.source !== 'silent',
        });
        setAudioUnlocked(true);
      }
    };

    window.addEventListener('pointerdown', unlockOnFirstInteraction, { once: true });
    window.addEventListener('keydown', unlockOnFirstInteraction, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlockOnFirstInteraction);
      window.removeEventListener('keydown', unlockOnFirstInteraction);
    };
  }, [audioUnlocked, musicEnabled, audioSettings, stage, trackBlobs]);

  const applyStageAudio = useCallback(
    (targetStage: Stage, settingsToUse: CustomAudioSettings, blobsMap: Record<string, Blob>, autoStart: boolean) => {
      const rule = settingsToUse.scenes[targetStage];
      musicBox.applyScenePlayback({
        source: rule.source,
        repeatCount: rule.repeatCount,
        customBlob: rule.customTrackId ? blobsMap[rule.customTrackId] ?? null : null,
        resetCounter: true,
        autoStartIfPlaying: autoStart && musicEnabled && rule.source !== 'silent',
      });
    },
    [musicEnabled]
  );

  const handleUpdateSettings = useCallback(
    (next: CustomAudioSettings) => {
      setAudioSettings(next);
      saveAudioSettings(next);
      musicBox.configureSynth({
        timbre: next.timbre,
        bpm: next.bpm,
        customGrid: next.melodyGrid,
      });

      // Live-update current scene if its source or repeat count changed
      const prevRule = audioSettings.scenes[stage];
      const nextRule = next.scenes[stage];
      if (
        prevRule.source !== nextRule.source ||
        prevRule.customTrackId !== nextRule.customTrackId ||
        prevRule.repeatCount !== nextRule.repeatCount
      ) {
        musicBox.applyScenePlayback({
          source: nextRule.source,
          repeatCount: nextRule.repeatCount,
          customBlob: nextRule.customTrackId ? trackBlobs[nextRule.customTrackId] ?? null : null,
          resetCounter: true,
          autoStartIfPlaying: audioUnlocked && musicEnabled,
        });
      }
    },
    [audioSettings, stage, trackBlobs, audioUnlocked, musicEnabled]
  );

  const handleAddCustomTrack = useCallback(
    async (blob: Blob, name: string) => {
      const id = `track_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await saveTrackBlob(id, blob);
      const url = URL.createObjectURL(blob);

      const nextBlobs = { ...trackBlobs, [id]: blob };
      const nextUrls = { ...trackPreviewUrls, [id]: url };
      previewUrlsRef.current = nextUrls;
      setTrackBlobs(nextBlobs);
      setTrackPreviewUrls(nextUrls);

      const nextSettings: CustomAudioSettings = {
        ...audioSettings,
        tracks: [...audioSettings.tracks, { id, name, createdAt: Date.now() }],
      };
      setAudioSettings(nextSettings);
      saveAudioSettings(nextSettings);
      return id;
    },
    [audioSettings, trackBlobs, trackPreviewUrls]
  );

  const handleRemoveCustomTrack = useCallback(
    async (id: string) => {
      await deleteTrackBlob(id);

      const nextBlobs = { ...trackBlobs };
      delete nextBlobs[id];
      setTrackBlobs(nextBlobs);

      const nextUrls = { ...trackPreviewUrls };
      if (nextUrls[id]) {
        URL.revokeObjectURL(nextUrls[id]);
        delete nextUrls[id];
      }
      previewUrlsRef.current = nextUrls;
      setTrackPreviewUrls(nextUrls);

      // Revert any scene/celebration referencing this deleted track back to default
      const sanitizeScene = (rule: CustomAudioSettings['scenes']['cake']) =>
        rule.source === 'custom-audio' && rule.customTrackId === id
          ? { ...rule, source: 'birthday' as const, customTrackId: undefined }
          : rule;

      const nextSettings: CustomAudioSettings = {
        ...audioSettings,
        tracks: audioSettings.tracks.filter((t) => t.id !== id),
        scenes: {
          cake: sanitizeScene(audioSettings.scenes.cake),
          envelope: sanitizeScene(audioSettings.scenes.envelope),
          letter: sanitizeScene(audioSettings.scenes.letter),
        },
        celebration:
          audioSettings.celebration.source === 'custom-audio' &&
          audioSettings.celebration.customTrackId === id
            ? { ...audioSettings.celebration, source: 'chime', customTrackId: undefined }
            : audioSettings.celebration,
      };
      handleUpdateSettings(nextSettings);
    },
    [audioSettings, trackBlobs, trackPreviewUrls, handleUpdateSettings]
  );

  const handlePreviewScene = useCallback(
    (targetScene: SceneKey) => {
      userToggledRef.current = true;
      setAudioUnlocked(true);
      setMusicEnabled(true);
      musicBox.setMuted(false);

      const rule = audioSettings.scenes[targetScene];
      musicBox.applyScenePlayback({
        source: rule.source,
        repeatCount: rule.repeatCount,
        customBlob: rule.customTrackId ? trackBlobs[rule.customTrackId] ?? null : null,
        resetCounter: true,
        autoStartIfPlaying: rule.source !== 'silent',
      });
    },
    [audioSettings, trackBlobs]
  );

  const handlePreviewCelebration = useCallback(() => {
    userToggledRef.current = true;
    setAudioUnlocked(true);
    setMusicEnabled(true);
    musicBox.setMuted(false);

    const cel = audioSettings.celebration;
    musicBox.playCelebrationSound({
      source: cel.source,
      blob: cel.customTrackId ? trackBlobs[cel.customTrackId] ?? null : null,
      repeatCount: cel.repeatCount,
    });
  }, [audioSettings, trackBlobs]);

  const handleToggleMusic = () => {
    userToggledRef.current = true;
    if (!audioUnlocked) {
      setAudioUnlocked(true);
      setMusicEnabled(true);
      musicBox.setMuted(false);
      applyStageAudio(stage, audioSettings, trackBlobs, true);
      return;
    }

    // If current track finished its repeat count and stopped, clicking replays it cleanly
    if (musicEnabled && !playbackStatus.isPlaying && audioSettings.scenes[stage].source !== 'silent') {
      applyStageAudio(stage, audioSettings, trackBlobs, true);
      return;
    }

    const next = !musicEnabled;
    setMusicEnabled(next);
    musicBox.setMuted(!next);
  };

  const handleCelebrateStart = () => {
    setCelebrating(true);
    const cel = audioSettings.celebration;
    musicBox.playCelebrationSound({
      source: cel.source,
      blob: cel.customTrackId ? trackBlobs[cel.customTrackId] ?? null : null,
      repeatCount: cel.repeatCount,
    });
  };

  const handleGoToEnvelope = () => {
    setEnvelopeSession((s) => s + 1);
    setStage('envelope');
    applyStageAudio('envelope', audioSettings, trackBlobs, audioUnlocked);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToLetter = () => {
    setStage('letter');
    applyStageAudio('letter', audioSettings, trackBlobs, audioUnlocked);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplayCake = () => {
    setCelebrating(false);
    setCakeSession((s) => s + 1);
    setStage('cake');
    applyStageAudio('cake', audioSettings, trackBlobs, audioUnlocked);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentRule = audioSettings.scenes[stage];
  const isPlayingNow = audioUnlocked && musicEnabled && playbackStatus.isPlaying;

  return (
    <div className="relative min-h-dvh w-full kawaii-sky-bg selection:bg-pink-200 selection:text-[#6A3550]">
      {/* Floating Hearts, Stars, and Pastel Clouds */}
      <AmbientKawaiiSky celebrationBoost={celebrating || stage === 'letter'} />

      {/* Compact Sticky Top Bar (<= 56px height) */}
      <header className="sticky top-0 z-40 h-14 px-3 sm:px-8 flex items-center justify-between gap-2 bg-white/65 backdrop-blur-md border-b border-pink-100/80">
        <span className="font-handwriting text-base sm:text-lg font-bold text-[#C84B82] whitespace-nowrap shrink-0">
          Sanea&apos;s 16th 🎀
        </span>

        <div className="flex items-center gap-2 shrink-0">
          {/* Open Scene Audio Scheduler & Melody Composer */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setStudioOpen(true)}
            aria-label="ตั้งค่าเสียง เลือกตอนและจำนวนครั้ง"
            className="min-h-[44px] px-3 sm:px-4 py-1.5 rounded-full bg-pink-50/90 hover:bg-white border border-pink-200 text-[#B34376] text-xs sm:text-sm font-medium shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4 text-pink-500 shrink-0" />
            <span>ตั้งค่าเสียง</span>
          </motion.button>

          {/* Music Box Toggle / Replay Button */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleToggleMusic}
            aria-label={isPlayingNow ? 'ปิดเสียงเพลงพื้นหลัง' : 'เปิดเสียงเพลงพื้นหลัง'}
            className="min-h-[44px] px-3 sm:px-4 py-1.5 rounded-full bg-white/90 hover:bg-white border border-pink-200 text-[#B34376] text-xs sm:text-sm font-medium shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            {!audioUnlocked ? (
              <>
                <Music className="w-4 h-4 text-pink-500 shrink-0" />
                <span>เปิดเพลง</span>
              </>
            ) : currentRule.source === 'silent' ? (
              <>
                <VolumeX className="w-4 h-4 text-pink-400 shrink-0" />
                <span>หน้านี้เงียบ</span>
              </>
            ) : !musicEnabled ? (
              <>
                <VolumeX className="w-4 h-4 text-pink-400 shrink-0" />
                <span>ปิดเสียง</span>
              </>
            ) : isPlayingNow ? (
              <>
                <Volume2 className="w-4 h-4 text-pink-500 shrink-0" />
                <span>
                  {playbackStatus.repeatCount === 'loop'
                    ? 'เล่นเพลง'
                    : `เล่น ${Math.min(playbackStatus.completedPlays + 1, Number(playbackStatus.repeatCount))}/${playbackStatus.repeatCount}`}
                </span>
              </>
            ) : (
              <>
                <Music className="w-4 h-4 text-pink-500 shrink-0" />
                <span>เล่นอีกครั้ง</span>
              </>
            )}
          </motion.button>
        </div>
      </header>

      {/* Main Stage Transitions */}
      <main className="relative z-10 w-full">
        <AnimatePresence mode="wait">
          {stage === 'cake' && (
            <motion.section
              key={`cake-${cakeSession}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <CakeStage
                onOpenGift={handleGoToEnvelope}
                onCelebrateStart={handleCelebrateStart}
              />
            </motion.section>
          )}

          {stage === 'envelope' && (
            <motion.section
              key={`envelope-${envelopeSession}`}
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 1.02 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <EnvelopeStage onOpened={handleGoToLetter} />
            </motion.section>
          )}

          {stage === 'letter' && (
            <motion.section
              key="letter"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              <BirthdayLetterStage
                onReplayCake={handleReplayCake}
                onReplayEnvelope={handleGoToEnvelope}
              />
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Scene Audio Scheduler, Melody Composer & Multi-Track Library Modal */}
      <AudioStudioModal
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        currentStage={stage}
        settings={audioSettings}
        onUpdateSettings={handleUpdateSettings}
        trackPreviewUrls={trackPreviewUrls}
        onAddCustomTrack={handleAddCustomTrack}
        onRemoveCustomTrack={handleRemoveCustomTrack}
        onPreviewScene={handlePreviewScene}
        onPreviewCelebration={handlePreviewCelebration}
      />
    </div>
  );
}
