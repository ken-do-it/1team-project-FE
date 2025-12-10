import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import type { Track } from '../api/tracks';
import { buildStreamUrl } from '../utils/media';

type PlayerState = {
  current: Track | null;
  isPlaying: boolean;
  queue: Track[];
  index: number;
  unavailable: Set<number>;
  volume: number;
  position: number;
  duration: number;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (v: number) => void;
};

type PlayerControls = {
  play: (track: Track, queue?: Track[]) => void;
  unavailable: Set<number>;
};

const PlayerContext = createContext<PlayerState | null>(null);
const PlayerControlsContext = createContext<PlayerControls | null>(null);

export const PlayerProvider = ({ children }: { children: React.ReactNode }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [index, setIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [unavailable, setUnavailable] = useState<Set<number>>(new Set());
  const [volume, setVolumeState] = useState(1);

  const current = useMemo(() => (index >= 0 && index < queue.length ? queue[index] : null), [queue, index]);

  const next = useCallback(() => {
    setIndex((prev) => {
      if (prev < 0 || queue.length === 0) return prev;
      const nextIdx = (prev + 1) % queue.length;
      return nextIdx;
    });
  }, [queue]);

  const prev = useCallback(() => {
    setIndex((prev) => {
      if (prev < 0 || queue.length === 0) return prev;
      const nextIdx = (prev - 1 + queue.length) % queue.length;
      return nextIdx;
    });
  }, [queue]);

  const play = useCallback((track: Track, q: Track[] = []) => {
    const newQueue = q.length ? q : [track];
    const idx = newQueue.findIndex((t) => t.id === track.id);
    setQueue(newQueue);
    setIndex(idx >= 0 ? idx : 0);
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setPosition(time);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;
    audio.src = buildStreamUrl(current.id);
    audio.load();
    audio.volume = volume;
    setPosition(0);
    setDuration(0);
    const playPromise = audio.play();
    if (playPromise) playPromise.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  }, [current, volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTime = () => setPosition(audio.currentTime);
    const handleDuration = () => setDuration(audio.duration);
    const handleError = () => {
      if (current) setUnavailable((prev) => new Set(prev).add(current.id));
      next();
    };

    audio.addEventListener('timeupdate', handleTime);
    audio.addEventListener('loadedmetadata', handleDuration);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTime);
      audio.removeEventListener('loadedmetadata', handleDuration);
      audio.removeEventListener('error', handleError);
    };
  }, [current, next]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleEnded = () => next();
    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [next]);

  const value: PlayerState = useMemo(
    () => ({
      current,
      isPlaying,
      queue,
      index,
      unavailable,
      volume,
      position,
      duration,
      toggle,
      next,
      prev,
      seek,
      setVolume: (v: number) => {
        const clamped = Math.min(1, Math.max(0, v));
        setVolumeState(clamped);
        if (audioRef.current) audioRef.current.volume = clamped;
      },
    }),
    [current, isPlaying, queue, index, unavailable, volume, position, duration, toggle, next, prev, seek]
  );

  const controls: PlayerControls = useMemo(
    () => ({
      play,
      unavailable,
    }),
    [play, unavailable]
  );

  return (
    <PlayerContext.Provider value={value}>
      <PlayerControlsContext.Provider value={controls}>
        {children}
        <audio ref={audioRef} className="hidden" />
      </PlayerControlsContext.Provider>
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
};

export const usePlayerControls = () => {
  const ctx = useContext(PlayerControlsContext);
  if (!ctx) throw new Error('usePlayerControls must be used within PlayerProvider');
  return ctx;
};
