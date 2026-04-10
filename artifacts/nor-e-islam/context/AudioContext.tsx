import { Audio } from "expo-av";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { DEFAULT_RECITER, getAudioUrl } from "@/constants/reciters";

interface PlaybackStatus {
  isPlaying: boolean;
  position: number;
  duration: number;
  isBuffering: boolean;
}

interface AudioContextType {
  status: PlaybackStatus;
  currentSurah: number | null;
  currentReciter: string;
  isLoading: boolean;
  playSurah: (surahNumber: number) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  stop: () => Promise<void>;
  setReciter: (reciterId: string) => void;
  seekTo: (position: number) => Promise<void>;
}

const defaultStatus: PlaybackStatus = {
  isPlaying: false,
  position: 0,
  duration: 0,
  isBuffering: false,
};

const AudioContext = createContext<AudioContextType>({
  status: defaultStatus,
  currentSurah: null,
  currentReciter: DEFAULT_RECITER.id,
  isLoading: false,
  playSurah: async () => {},
  togglePlayPause: async () => {},
  stop: async () => {},
  setReciter: () => {},
  seekTo: async () => {},
});

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<PlaybackStatus>(defaultStatus);
  const [currentSurah, setCurrentSurah] = useState<number | null>(null);
  const [currentReciter, setCurrentReciter] = useState<string>(DEFAULT_RECITER.id);
  const [isLoading, setIsLoading] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    if (Platform.OS !== "web") {
      Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      }).catch(() => {});
    }
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  const playSurah = useCallback(
    async (surahNumber: number) => {
      try {
        setIsLoading(true);
        if (soundRef.current) {
          await soundRef.current.stopAsync();
          await soundRef.current.unloadAsync();
          soundRef.current = null;
        }
        setCurrentSurah(surahNumber);
        setStatus(defaultStatus);

        const url = getAudioUrl(surahNumber, currentReciter);
        const { sound } = await Audio.Sound.createAsync(
          { uri: url },
          { shouldPlay: true },
          (playbackStatus) => {
            if (playbackStatus.isLoaded) {
              setStatus({
                isPlaying: playbackStatus.isPlaying ?? false,
                position: playbackStatus.positionMillis ?? 0,
                duration: playbackStatus.durationMillis ?? 0,
                isBuffering: playbackStatus.isBuffering ?? false,
              });
            }
          }
        );
        soundRef.current = sound;
      } catch (error) {
        console.error("Error playing audio:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [currentReciter]
  );

  const togglePlayPause = useCallback(async () => {
    if (!soundRef.current) return;
    if (status.isPlaying) {
      await soundRef.current.pauseAsync();
    } else {
      await soundRef.current.playAsync();
    }
  }, [status.isPlaying]);

  const stop = useCallback(async () => {
    if (soundRef.current) {
      await soundRef.current.stopAsync();
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }
    setCurrentSurah(null);
    setStatus(defaultStatus);
  }, []);

  const setReciter = useCallback((reciterId: string) => {
    setCurrentReciter(reciterId);
  }, []);

  const seekTo = useCallback(async (position: number) => {
    if (soundRef.current) {
      await soundRef.current.setPositionAsync(position);
    }
  }, []);

  return (
    <AudioContext.Provider
      value={{
        status,
        currentSurah,
        currentReciter,
        isLoading,
        playSurah,
        togglePlayPause,
        stop,
        setReciter,
        seekTo,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  return useContext(AudioContext);
}
