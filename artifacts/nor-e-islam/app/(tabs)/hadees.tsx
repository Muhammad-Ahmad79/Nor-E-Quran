import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { FlatList, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { HadeesCard } from "@/components/HadeesCard";
import { HADEES_COLLECTION, HADEES_CATEGORIES } from "@/constants/hadees";

export default function HadeesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState("All");

  const filtered =
    selected === "All"
      ? HADEES_COLLECTION
      : HADEES_COLLECTION.filter((h) => h.source === selected);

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
        <Text style={[styles.title, { color: colors.primary }]}>Ahadees</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Authentic sayings of Prophet Muhammad (SAW)
        </Text>
        <FlatList
          data={HADEES_CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          style={styles.categoryList}
          contentContainerStyle={{ gap: 8, paddingRight: 16 }}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.chip,
                {
                  backgroundColor: selected === item ? colors.primary : colors.card,
                  borderColor: selected === item ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setSelected(item)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: selected === item ? colors.primaryForeground : colors.foreground },
                ]}
              >
                {item}
              </Text>
            </Pressable>
          )}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <HadeesCard hadees={item} />}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="book-open" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No hadees found
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerWrapper: { paddingHorizontal: 16, paddingBottom: 8, gap: 6 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular" },
  categoryList: { marginTop: 4 },
  chip: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  list: { paddingHorizontal: 16, paddingTop: 8 },
  empty: { alignItems: "center", marginTop: 60, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_400Regular" },
});
