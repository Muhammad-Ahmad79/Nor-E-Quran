import { Feather } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useAudio } from "@/context/AudioContext";
import { SURAHS } from "@/constants/surahs";

export function AudioPlayerBar() {
  const colors = useColors();
  const { status, currentSurah, isLoading, togglePlayPause, stop } = useAudio();

  if (currentSurah === null) return null;

  const surah = SURAHS.find((s) => s.number === currentSurah);
  const totalMs = status.duration || 1;
  const progress = Math.min(status.position / totalMs, 1);
  const formatTime = (ms: number) => {
    const secs = Math.floor(ms / 1000);
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.primary, shadowColor: "#000" }]}>
      <View style={styles.info}>
        <View style={[styles.surahIcon, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
          <Text style={styles.surahNumber}>{currentSurah}</Text>
        </View>
        <View>
          <Text style={styles.surahName}>{surah?.transliteration ?? "Surah"}</Text>
          <Text style={styles.surahArabic}>{surah?.name}</Text>
        </View>
      </View>
      <View style={styles.controls}>
        <Text style={styles.time}>{formatTime(status.position)}</Text>
        <Pressable onPress={togglePlayPause} style={styles.playBtn}>
          {isLoading || status.isBuffering ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Feather name={status.isPlaying ? "pause" : "play"} size={22} color="#fff" />
          )}
        </Pressable>
        <Pressable onPress={stop} style={styles.stopBtn}>
          <Feather name="x" size={18} color="rgba(255,255,255,0.8)" />
        </Pressable>
      </View>
      <View style={[styles.progressBar, { backgroundColor: "rgba(255,255,255,0.3)" }]}>
        <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: colors.accent }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 8,
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  surahIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  surahNumber: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  surahName: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  surahArabic: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 12,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 12,
    position: "absolute",
    right: 16,
    top: 12,
  },
  time: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  playBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  stopBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  progressBar: {
    height: 3,
    borderRadius: 2,
    marginTop: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
});
