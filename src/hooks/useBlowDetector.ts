import { useCallback, useEffect, useRef, useState } from 'react';

export type MicStatus = 'idle' | 'requesting' | 'listening' | 'denied' | 'unsupported';

interface UseBlowDetectorOptions {
  enabled: boolean;
  onBlowComplete: () => void;
}

export function useBlowDetector({ enabled, onBlowComplete }: UseBlowDetectorOptions) {
  const [micStatus, setMicStatus] = useState<MicStatus>('idle');
  const [blowLevel, setBlowLevel] = useState(0); // 0 to 1 instantaneous breath intensity
  const [blowProgress, setBlowProgress] = useState(0); // 0 to 100 accumulated blow progress

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  const completedRef = useRef(false);
  const onBlowCompleteRef = useRef(onBlowComplete);

  useEffect(() => {
    onBlowCompleteRef.current = onBlowComplete;
  }, [onBlowComplete]);

  const stopMicrophone = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setBlowLevel(0);
  }, []);

  const resetProgress = useCallback(() => {
    progressRef.current = 0;
    completedRef.current = false;
    setBlowProgress(0);
    setBlowLevel(0);
  }, []);

  const startMicrophone = useCallback(async () => {
    if (!enabled) return;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicStatus('unsupported');
      return;
    }

    try {
      setMicStatus('requesting');
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      streamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;

      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.35;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      setMicStatus('listening');

      const tick = () => {
        if (!streamRef.current || completedRef.current) return;

        analyser.getByteFrequencyData(dataArray);

        // Blowing into a microphone generates broad energy in low-to-mid frequencies
        let lowMidSum = 0;
        const binLimit = Math.min(48, dataArray.length);
        for (let i = 1; i < binLimit; i++) {
          lowMidSum += dataArray[i];
        }
        const avgEnergy = lowMidSum / (binLimit - 1);

        // Normalize energy above ambient room floor (~22)
        const normalized = Math.max(0, Math.min(1, (avgEnergy - 24) / 55));
        setBlowLevel(normalized);

        if (normalized > 0.22) {
          progressRef.current = Math.min(100, progressRef.current + normalized * 4.8);
        } else {
          progressRef.current = Math.max(0, progressRef.current - 0.9);
        }

        setBlowProgress(Math.round(progressRef.current));

        if (progressRef.current >= 100 && !completedRef.current) {
          completedRef.current = true;
          stopMicrophone();
          onBlowCompleteRef.current();
          return;
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setMicStatus('denied');
      stopMicrophone();
    }
  }, [enabled, stopMicrophone]);

  useEffect(() => {
    if (!enabled) {
      stopMicrophone();
    }
    return () => {
      stopMicrophone();
    };
  }, [enabled, stopMicrophone]);

  return {
    micStatus,
    blowLevel,
    blowProgress,
    startMicrophone,
    stopMicrophone,
    resetProgress,
  };
}
