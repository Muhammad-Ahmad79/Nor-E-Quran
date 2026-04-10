import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { Surah } from "@/constants/surahs";

interface Props {
  surah: Surah;
  bookmarked?: boolean;
}

export function SurahItem({ surah, bookmarked }: Props) {
  const colors = useColors();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
      onPress={() => router.push(`/surah/${surah.number}` as any)}
    >
      <View style={[styles.numberBadge, { backgroundColor: colors.greenLight }]}>
        <Text style={[styles.number, { color: colors.primary }]}>{surah.number}</Text>
      </View>
      <View style={styles.info}>
        <View style={styles.row}>
          <Text style={[styles.transliteration, { color: colors.foreground }]}>{surah.transliteration}</Text>
          <Text style={[styles.arabicName, { color: colors.primary }]}>{surah.name}</Text>
        </View>
        <View style={styles.row}>
          <Text style={[styles.meaning, { color: colors.mutedForeground }]}>
            {surah.meaning} · {surah.verses} Ayahs
          </Text>
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  surah.revelation === "Meccan" ? colors.goldLight : colors.greenLight,
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: surah.revelation === "Meccan" ? colors.gold : colors.primary },
              ]}
            >
              {surah.revelation}
            </Text>
          </View>
        </View>
      </View>
      {bookmarked && <Feather name="bookmark" size={16} color={colors.accent} style={styles.bookmark} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  numberBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  number: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  info: {
    flex: 1,
    gap: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  transliteration: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  arabicName: {
    fontSize: 18,
    fontFamily: "Inter_500Medium",
  },
  meaning: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  badge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
  },
  bookmark: {
    marginLeft: 4,
  },
});
