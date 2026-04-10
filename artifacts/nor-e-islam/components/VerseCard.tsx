import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface Props {
  verseNumber: number;
  arabic: string;
  translation: string;
  onPlay?: () => void;
  isPlaying?: boolean;
}

export function VerseCard({ verseNumber, arabic, translation, onPlay, isPlaying }: Props) {
  const colors = useColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.verseNumber, { backgroundColor: colors.primary }]}>
          <Text style={[styles.verseNumberText, { color: colors.primaryForeground }]}>{verseNumber}</Text>
        </View>
        {onPlay && (
          <Pressable
            style={[styles.playBtn, { backgroundColor: colors.greenLight }]}
            onPress={onPlay}
          >
            <Feather
              name={isPlaying ? "pause" : "play"}
              size={14}
              color={colors.primary}
            />
          </Pressable>
        )}
      </View>
      <Text style={[styles.arabic, { color: colors.foreground }]}>{arabic}</Text>
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      <Text style={[styles.translation, { color: colors.mutedForeground }]}>{translation}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  verseNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  verseNumberText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  arabic: {
    fontSize: 24,
    textAlign: "right",
    lineHeight: 42,
    fontFamily: "Inter_400Regular",
  },
  divider: {
    height: 1,
  },
  translation: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: "Inter_400Regular",
  },
});
