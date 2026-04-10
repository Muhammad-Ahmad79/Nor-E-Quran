import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { VerseCard } from "@/components/VerseCard";
import { AudioPlayerBar } from "@/components/AudioPlayerBar";
import { useAudio } from "@/context/AudioContext";
import { useQuran } from "@/context/QuranContext";
import { SURAHS } from "@/constants/surahs";
import { RECITERS } from "@/constants/reciters";

interface Verse {
  number: number;
  arabic: string;
  translation: string;
}

interface ApiEdition {
  number: number;
  ayahs: Array<{ numberInSurah: number; text: string }>;
}

export default function SurahScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const surahNumber = parseInt(id ?? "1", 10);
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { playSurah, currentSurah, status, currentReciter, setReciter } = useAudio();
  const { language, setLanguage, toggleBookmark, bookmarks, setLastRead } = useQuran();
  const [verses, setVerses] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showReciters, setShowReciters] = useState(false);

  const surah = SURAHS.find((s) => s.number === surahNumber);
  const isBookmarked = bookmarks.includes(surahNumber);
  const isCurrentlyPlaying = currentSurah === surahNumber;

  useEffect(() => {
    setLoading(true);
    setError(false);
    const edition = language === "ur" ? "ur.ahmedali" : "en.asad";
    fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,${edition}`)
      .then((r) => r.json())
      .then((data) => {
        const editions: ApiEdition[] = data.data;
        if (!editions || editions.length < 2) throw new Error("Invalid response");
        const arabicAyahs = editions[0].ayahs;
        const translationAyahs = editions[1].ayahs;
        const merged: Verse[] = arabicAyahs.map((a, i) => ({
          number: a.numberInSurah,
          arabic: a.text,
          translation: translationAyahs[i]?.text ?? "",
        }));
        setVerses(merged);
        if (surah) {
          setLastRead({ surahNumber, surahName: surah.transliteration, verseNumber: 1 });
        }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [surahNumber, language]);

  const handlePlay = () => {
    if (isCurrentlyPlaying && status.isPlaying) {
      return;
    }
    playSurah(surahNumber);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.primary,
            paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={24} color="#fff" />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={styles.headerArabic}>{surah?.name}</Text>
            <Text style={styles.headerTitle}>{surah?.transliteration}</Text>
            <Text style={styles.headerMeta}>
              {surah?.verses} Ayahs · {surah?.revelation}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable onPress={() => toggleBookmark(surahNumber)} style={styles.iconBtn}>
              <Feather
                name={isBookmarked ? "bookmark" : "bookmark"}
                size={20}
                color={isBookmarked ? colors.accent : "rgba(255,255,255,0.8)"}
              />
            </Pressable>
            <Pressable onPress={handlePlay} style={[styles.playBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
              <Feather name={isCurrentlyPlaying && status.isPlaying ? "pause" : "play"} size={18} color="#fff" />
            </Pressable>
          </View>
        </View>
        <View style={styles.toolBar}>
          <View style={[styles.langToggle, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
            {(["en", "ur"] as const).map((l) => (
              <Pressable
                key={l}
                style={[styles.langBtn, language === l && { backgroundColor: "rgba(255,255,255,0.3)" }]}
                onPress={() => setLanguage(l)}
              >
                <Text style={styles.langText}>{l === "en" ? "English" : "Urdu"}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            style={[styles.reciterBtn, { backgroundColor: "rgba(255,255,255,0.15)" }]}
            onPress={() => setShowReciters(!showReciters)}
          >
            <Feather name="mic" size={14} color="#fff" />
            <Text style={styles.langText}>Reciter</Text>
            <Feather name="chevron-down" size={14} color="#fff" />
          </Pressable>
        </View>

        {showReciters && (
          <View style={[styles.recitersPanel, { backgroundColor: colors.card }]}>
            {RECITERS.map((r) => (
              <Pressable
                key={r.id}
                style={[
                  styles.reciterItem,
                  currentReciter === r.id && { backgroundColor: colors.greenLight },
                ]}
                onPress={() => {
                  setReciter(r.id);
                  setShowReciters(false);
                }}
              >
                <Text style={[styles.reciterName, { color: colors.foreground }]}>{r.name}</Text>
                <Text style={[styles.reciterArabic, { color: colors.mutedForeground }]}>{r.arabicName}</Text>
                {currentReciter === r.id && <Feather name="check" size={14} color={colors.primary} />}
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
            Loading {surah?.transliteration}...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Feather name="wifi-off" size={40} color={colors.mutedForeground} />
          <Text style={[styles.errorText, { color: colors.mutedForeground }]}>
            Could not load surah. Check your internet connection.
          </Text>
        </View>
      ) : (
        <FlatList
          data={verses}
          keyExtractor={(item) => String(item.number)}
          renderItem={({ item }) => (
            <VerseCard
              verseNumber={item.number}
              arabic={item.arabic}
              translation={item.translation}
            />
          )}
          ListHeaderComponent={
            surahNumber !== 9 && surahNumber !== 1 ? (
              <View
                style={[
                  styles.bismillah,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.bismillahText, { color: colors.primary }]}>
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </Text>
              </View>
            ) : null
          }
          contentContainerStyle={[
            styles.list,
            { paddingBottom: isCurrentlyPlaying ? 120 : 80 },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}

      {isCurrentlyPlaying && (
        <View style={styles.playerContainer}>
          <AudioPlayerBar />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 12, paddingHorizontal: 16 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  backBtn: { padding: 4, marginRight: 8 },
  headerCenter: { flex: 1, alignItems: "center" },
  headerArabic: { fontSize: 22, color: "#C9A84C", fontFamily: "Inter_500Medium" },
  headerTitle: { fontSize: 18, color: "#fff", fontFamily: "Inter_700Bold" },
  headerMeta: { fontSize: 12, color: "rgba(255,255,255,0.75)", fontFamily: "Inter_400Regular" },
  headerActions: { flexDirection: "row", gap: 8, alignItems: "center" },
  iconBtn: { padding: 6 },
  playBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  toolBar: { flexDirection: "row", gap: 8, alignItems: "center" },
  langToggle: { flexDirection: "row", borderRadius: 20, padding: 3, gap: 2 },
  langBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 15 },
  langText: { fontSize: 12, color: "#fff", fontFamily: "Inter_500Medium" },
  reciterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  recitersPanel: {
    marginTop: 8,
    borderRadius: 12,
    overflow: "hidden",
  },
  reciterItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 8,
  },
  reciterName: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  reciterArabic: { fontSize: 13 },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  bismillah: {
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
  },
  bismillahText: { fontSize: 22, fontFamily: "Inter_500Medium" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, paddingHorizontal: 32 },
  loadingText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  errorText: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center" },
  playerContainer: { position: "absolute", bottom: 0, left: 0, right: 0 },
});
