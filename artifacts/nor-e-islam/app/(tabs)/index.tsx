import * as Location from "expo-location";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { PrayerTimesWidget } from "@/components/PrayerTimesWidget";
import { HadeesCard } from "@/components/HadeesCard";
import { HADEES_COLLECTION } from "@/constants/hadees";

interface PrayerEntry {
  name: string;
  time: string;
  isNext?: boolean;
}

const FEATURE_CARDS = [
  { title: "Al-Quran", subtitle: "114 Surahs", icon: "book-open", route: "/quran" as const, color: "#1B6B3A" },
  { title: "Qibla", subtitle: "Find Direction", icon: "navigation", route: "/qibla" as const, color: "#2563EB" },
  { title: "Ahadees", subtitle: "Hadith Collection", icon: "file-text", route: "/hadees" as const, color: "#7C3AED" },
  { title: "Tasbeeh", subtitle: "Digital Counter", icon: "circle", route: "/tasbeeh" as const, color: "#C9A84C" },
];

function findNextPrayer(timings: Record<string, string>): PrayerEntry[] {
  const order = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const now = new Date();
  const hh = now.getHours();
  const mm = now.getMinutes();
  let foundNext = false;
  return order.map((name) => {
    const t = timings[name] ?? "00:00";
    const [th, tm] = t.split(":").map(Number);
    const isNext = !foundNext && (th > hh || (th === hh && tm > mm));
    if (isNext) foundNext = true;
    return { name, time: t, isNext };
  });
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [prayers, setPrayers] = useState<PrayerEntry[]>([]);
  const [loadingPrayers, setLoadingPrayers] = useState(true);
  const [hijriDate, setHijriDate] = useState("");
  const dailyHadees = HADEES_COLLECTION[new Date().getDate() % HADEES_COLLECTION.length];

  useEffect(() => {
    (async () => {
      try {
        let lat = 21.3891;
        let lng = 39.8579;
        if (Platform.OS !== "web") {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status === "granted") {
            const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
            lat = loc.coords.latitude;
            lng = loc.coords.longitude;
          }
        } else {
          await new Promise<void>((resolve) => {
            navigator.geolocation?.getCurrentPosition(
              (pos) => { lat = pos.coords.latitude; lng = pos.coords.longitude; resolve(); },
              () => resolve(),
              { timeout: 5000 }
            );
          });
        }
        const url = `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=1&school=1`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.data?.timings) {
          setPrayers(findNextPrayer(data.data.timings));
          const h = data.data.date?.hijri;
          if (h) {
            setHijriDate(`${h.day} ${h.month?.en} ${h.year} AH`);
          }
        }
      } catch {}
      setLoadingPrayers(false);
    })();
  }, []);

  const now = new Date();
  const gregDate = now.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Platform.OS === "web" ? insets.top + 67 : 16,
          paddingBottom: Platform.OS === "web" ? 34 + 84 : 100,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { backgroundColor: colors.primary, borderRadius: 20 }]}>
        <Text style={styles.bismillah}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
        <Text style={styles.greeting}>Assalamu Alaikum</Text>
        <Text style={styles.date}>{hijriDate ? `${hijriDate} · ` : ""}{gregDate}</Text>
      </View>

      <View style={styles.section}>
        <PrayerTimesWidget prayers={prayers} loading={loadingPrayers} />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Features</Text>
        <View style={styles.grid}>
          {FEATURE_CARDS.map((card) => (
            <Pressable
              key={card.title}
              style={({ pressed }) => [
                styles.featureCard,
                { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
              ]}
              onPress={() => router.push(card.route as any)}
            >
              <View style={[styles.iconCircle, { backgroundColor: card.color + "20" }]}>
                <Feather name={card.icon as any} size={22} color={card.color} />
              </View>
              <Text style={[styles.featureTitle, { color: colors.foreground }]}>{card.title}</Text>
              <Text style={[styles.featureSubtitle, { color: colors.mutedForeground }]}>{card.subtitle}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Hadees of the Day</Text>
        <HadeesCard hadees={dailyHadees} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 4 },
  header: {
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
  },
  bismillah: {
    fontSize: 22,
    color: "#C9A84C",
    marginBottom: 8,
    fontFamily: "Inter_500Medium",
  },
  greeting: {
    fontSize: 22,
    color: "#fff",
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  date: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    fontFamily: "Inter_400Regular",
  },
  section: { marginBottom: 8 },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginBottom: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  featureCard: {
    width: "47%",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    alignItems: "flex-start",
    gap: 8,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  featureTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  featureSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
