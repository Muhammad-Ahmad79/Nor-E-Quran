import { Feather } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface PrayerTime {
  name: string;
  time: string;
  isNext?: boolean;
}

interface Props {
  prayers: PrayerTime[];
  loading?: boolean;
  hijriDate?: string;
}

const PRAYER_ICONS: Record<string, string> = {
  Fajr: "sunrise",
  Dhuhr: "sun",
  Asr: "cloud",
  Maghrib: "sunset",
  Isha: "moon",
};

export function PrayerTimesWidget({ prayers, loading, hijriDate }: Props) {
  const colors = useColors();

  if (loading) {
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.primary }]}>Prayer Times</Text>
        {hijriDate ? (
          <Text style={[styles.hijri, { color: colors.mutedForeground }]}>{hijriDate}</Text>
        ) : null}
      </View>
      <View style={styles.prayers}>
        {prayers.map((prayer) => (
          <View
            key={prayer.name}
            style={[
              styles.prayerRow,
              prayer.isNext && { backgroundColor: colors.greenLight, borderRadius: 8, paddingHorizontal: 8 },
            ]}
          >
            <View style={styles.prayerLeft}>
              <Feather
                name={(PRAYER_ICONS[prayer.name] as any) ?? "clock"}
                size={14}
                color={prayer.isNext ? colors.primary : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.prayerName,
                  { color: prayer.isNext ? colors.primary : colors.foreground },
                ]}
              >
                {prayer.name}
              </Text>
              {prayer.isNext && (
                <View style={[styles.nextBadge, { backgroundColor: colors.primary }]}>
                  <Text style={[styles.nextText, { color: colors.primaryForeground }]}>Next</Text>
                </View>
              )}
            </View>
            <Text
              style={[
                styles.prayerTime,
                { color: prayer.isNext ? colors.primary : colors.foreground },
                prayer.isNext && styles.bold,
              ]}
            >
              {prayer.time}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  hijri: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  prayers: {
    gap: 6,
  },
  prayerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  prayerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  prayerName: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  prayerTime: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  bold: {
    fontFamily: "Inter_600SemiBold",
  },
  nextBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  nextText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
});
