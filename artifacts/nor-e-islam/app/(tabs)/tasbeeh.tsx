import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface DhikrOption {
  id: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  target: number;
  color: string;
}

const DHIKRS: DhikrOption[] = [
  { id: "subhan", arabic: "سُبْحَانَ اللَّهِ", transliteration: "SubhanAllah", meaning: "Glory be to Allah", target: 33, color: "#1B6B3A" },
  { id: "alhamd", arabic: "الْحَمْدُ لِلَّهِ", transliteration: "Alhamdulillah", meaning: "Praise be to Allah", target: 33, color: "#2563EB" },
  { id: "allahu", arabic: "اللَّهُ أَكْبَرُ", transliteration: "Allahu Akbar", meaning: "Allah is the Greatest", target: 34, color: "#7C3AED" },
  { id: "la_ilaha", arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ", transliteration: "La ilaha illallah", meaning: "There is no god but Allah", target: 100, color: "#C9A84C" },
  { id: "astaghfir", arabic: "أَسْتَغْفِرُ اللَّهَ", transliteration: "Astaghfirullah", meaning: "I seek forgiveness from Allah", target: 100, color: "#DC2626" },
  { id: "salawat", arabic: "صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ", transliteration: "Sallallahu Alayhi Wasallam", meaning: "May Allah's peace be upon him", target: 100, color: "#059669" },
];

export default function TasbeehScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [selectedDhikr, setSelectedDhikr] = useState<DhikrOption>(DHIKRS[0]);
  const [count, setCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    AsyncStorage.getItem("tasbeeh_total").then((val) => {
      if (val) setTotalCount(parseInt(val, 10));
    });
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("tasbeeh_total", String(totalCount));
  }, [totalCount]);

  const handleTap = useCallback(() => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.94, duration: 60, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    setCount((prev) => {
      const next = prev + 1;
      setTotalCount((t) => t + 1);
      if (next >= selectedDhikr.target) {
        setCompleted(true);
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        setTimeout(() => setCompleted(false), 1500);
      }
      return next;
    });
  }, [selectedDhikr.target, scaleAnim]);

  const handleReset = useCallback(() => {
    setCount(0);
    setCompleted(false);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, []);

  const progress = Math.min(count / selectedDhikr.target, 1);
  const progressColor = selectedDhikr.color;
  const remaining = Math.max(selectedDhikr.target - count, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 16,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.primary }]}>Tasbeeh</Text>
        <Text style={[styles.totalCount, { color: colors.mutedForeground }]}>
          Total: {totalCount.toLocaleString()}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.dhikrScroll}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
      >
        {DHIKRS.map((d) => (
          <Pressable
            key={d.id}
            style={[
              styles.dhikrChip,
              {
                backgroundColor: selectedDhikr.id === d.id ? d.color : colors.card,
                borderColor: d.color,
              },
            ]}
            onPress={() => {
              setSelectedDhikr(d);
              setCount(0);
              setCompleted(false);
            }}
          >
            <Text
              style={[
                styles.dhikrChipText,
                { color: selectedDhikr.id === d.id ? "#fff" : d.color },
              ]}
            >
              {d.transliteration}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.counterArea}>
        <View style={[styles.progressRing, { borderColor: `${progressColor}30` }]}>
          <View
            style={[
              styles.progressFill,
              {
                borderColor: progressColor,
                borderTopColor: progress > 0.25 ? progressColor : "transparent",
                borderRightColor: progress > 0.5 ? progressColor : "transparent",
                borderBottomColor: progress > 0.75 ? progressColor : "transparent",
                borderLeftColor: progress > 0 ? progressColor : "transparent",
              },
            ]}
          />
          <Animated.View style={[styles.tapButton, { transform: [{ scale: scaleAnim }] }]}>
            <TouchableOpacity
              style={[
                styles.tapInner,
                {
                  backgroundColor: completed ? progressColor : colors.card,
                  shadowColor: progressColor,
                },
              ]}
              onPress={handleTap}
              activeOpacity={0.85}
            >
              <Text style={[styles.countNumber, { color: completed ? "#fff" : progressColor }]}>
                {count}
              </Text>
              {completed ? (
                <Feather name="check" size={24} color="#fff" />
              ) : (
                <Text style={[styles.tapText, { color: colors.mutedForeground }]}>tap</Text>
              )}
            </TouchableOpacity>
          </Animated.View>
        </View>

        <Text style={[styles.arabicDhikr, { color: colors.foreground }]}>{selectedDhikr.arabic}</Text>
        <Text style={[styles.translit, { color: progressColor }]}>{selectedDhikr.transliteration}</Text>
        <Text style={[styles.meaning, { color: colors.mutedForeground }]}>{selectedDhikr.meaning}</Text>

        <View style={styles.stats}>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statVal, { color: progressColor }]}>{count}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Count</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statVal, { color: colors.foreground }]}>{selectedDhikr.target}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Target</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statVal, { color: colors.foreground }]}>{remaining}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Remaining</Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.resetBtn,
            { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
          ]}
          onPress={handleReset}
        >
          <Feather name="rotate-ccw" size={16} color={colors.mutedForeground} />
          <Text style={[styles.resetText, { color: colors.mutedForeground }]}>Reset</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  totalCount: { fontSize: 13, fontFamily: "Inter_400Regular" },
  dhikrScroll: { flexGrow: 0, marginBottom: 20 },
  dhikrChip: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1.5,
  },
  dhikrChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  counterArea: { flex: 1, alignItems: "center", paddingHorizontal: 24, gap: 12 },
  progressRing: {
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    position: "relative",
  },
  progressFill: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: 105,
    borderWidth: 8,
  },
  tapButton: {
    width: 170,
    height: 170,
    borderRadius: 85,
  },
  tapInner: {
    width: 170,
    height: 170,
    borderRadius: 85,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
    gap: 4,
  },
  countNumber: { fontSize: 52, fontFamily: "Inter_700Bold" },
  tapText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  arabicDhikr: { fontSize: 26, fontFamily: "Inter_500Medium", textAlign: "center" },
  translit: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  meaning: { fontSize: 13, fontFamily: "Inter_400Regular" },
  stats: { flexDirection: "row", gap: 12, marginTop: 4 },
  statBox: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  statVal: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 4,
  },
  resetText: { fontSize: 14, fontFamily: "Inter_500Medium" },
});
