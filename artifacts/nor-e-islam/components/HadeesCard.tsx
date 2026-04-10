import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { Hadees } from "@/constants/hadees";

interface Props {
  hadees: Hadees;
  compact?: boolean;
}

export function HadeesCard({ hadees, compact }: Props) {
  const colors = useColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.sourceBadge, { backgroundColor: colors.greenLight }]}>
          <Text style={[styles.source, { color: colors.primary }]}>{hadees.source}</Text>
        </View>
        <View style={[styles.categoryBadge, { backgroundColor: colors.goldLight }]}>
          <Text style={[styles.category, { color: colors.gold }]}>{hadees.category}</Text>
        </View>
      </View>
      <Text style={[styles.arabic, { color: colors.foreground }]}>{hadees.arabic}</Text>
      {!compact && (
        <>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.translation, { color: colors.mutedForeground }]}>{hadees.translation}</Text>
          <Text style={[styles.narrator, { color: colors.accent }]}>— {hadees.narrator}</Text>
        </>
      )}
      {compact && (
        <Text style={[styles.translationCompact, { color: colors.mutedForeground }]} numberOfLines={2}>
          {hadees.translation}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    gap: 10,
  },
  header: {
    flexDirection: "row",
    gap: 8,
  },
  sourceBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  source: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  categoryBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  category: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  arabic: {
    fontSize: 20,
    textAlign: "right",
    lineHeight: 36,
    fontFamily: "Inter_500Medium",
  },
  divider: {
    height: 1,
  },
  translation: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: "Inter_400Regular",
  },
  translationCompact: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
  },
  narrator: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    fontStyle: "italic",
  },
});
