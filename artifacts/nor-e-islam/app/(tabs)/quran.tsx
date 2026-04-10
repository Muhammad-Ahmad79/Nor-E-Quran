import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { SURAHS } from "@/constants/surahs";
import { PARAS } from "@/constants/paras";
import { SurahItem } from "@/components/SurahItem";
import { useQuran } from "@/context/QuranContext";

type Tab = "surah" | "para";

export default function QuranScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>("surah");
  const [search, setSearch] = useState("");
  const { bookmarks } = useQuran();

  const filteredSurahs = SURAHS.filter((s) => {
    const q = search.toLowerCase();
    return (
      s.transliteration.toLowerCase().includes(q) ||
      s.meaning.toLowerCase().includes(q) ||
      s.name.includes(q) ||
      String(s.number).includes(q)
    );
  });

  const filteredParas = PARAS.filter((p) => {
    const q = search.toLowerCase();
    return p.name.toLowerCase().includes(q) || String(p.number).includes(q);
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.headerWrapper,
          {
            backgroundColor: colors.background,
            paddingTop: Platform.OS === "web" ? insets.top + 67 : 16,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.primary }]}>Al-Quran</Text>
        <View
          style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search surah or para..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
        <View style={[styles.tabBar, { backgroundColor: colors.secondary, borderRadius: 10 }]}>
          {(["surah", "para"] as Tab[]).map((tab) => (
            <Pressable
              key={tab}
              style={[
                styles.tabItem,
                activeTab === tab && { backgroundColor: colors.primary, borderRadius: 8 },
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: activeTab === tab ? colors.primaryForeground : colors.mutedForeground },
                ]}
              >
                {tab === "surah" ? "Surah" : "Para (Juz)"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {activeTab === "surah" ? (
        <FlatList
          data={filteredSurahs}
          keyExtractor={(item) => String(item.number)}
          renderItem={({ item }) => (
            <SurahItem surah={item} bookmarked={bookmarks.includes(item.number)} />
          )}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="search" size={32} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No results found</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={filteredParas}
          keyExtractor={(item) => String(item.number)}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [
                styles.paraCard,
                { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
              ]}
              onPress={() => router.push(`/surah/${item.startSurah}` as any)}
            >
              <View style={[styles.paraNumber, { backgroundColor: colors.primary }]}>
                <Text style={[styles.paraNumberText, { color: "#fff" }]}>{item.number}</Text>
              </View>
              <View style={styles.paraInfo}>
                <Text style={[styles.paraName, { color: colors.foreground }]}>{item.name}</Text>
                <Text style={[styles.paraArabic, { color: colors.primary }]}>{item.arabicName}</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </Pressable>
          )}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerWrapper: { paddingHorizontal: 16, paddingBottom: 8, gap: 10 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  tabBar: { flexDirection: "row", padding: 4, gap: 4 },
  tabItem: { flex: 1, paddingVertical: 8, alignItems: "center" },
  tabText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  list: { paddingHorizontal: 16, paddingTop: 8 },
  paraCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  paraNumber: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  paraNumberText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  paraInfo: { flex: 1 },
  paraName: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  paraArabic: { fontSize: 18, fontFamily: "Inter_500Medium" },
  empty: { alignItems: "center", marginTop: 60, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_400Regular" },
});
