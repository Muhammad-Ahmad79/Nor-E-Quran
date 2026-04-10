import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

type TranslationLanguage = "en" | "ur";

interface LastRead {
  surahNumber: number;
  surahName: string;
  verseNumber: number;
}

interface QuranContextType {
  language: TranslationLanguage;
  setLanguage: (lang: TranslationLanguage) => void;
  lastRead: LastRead | null;
  setLastRead: (item: LastRead) => void;
  bookmarks: number[];
  toggleBookmark: (surahNumber: number) => void;
}

const QuranContext = createContext<QuranContextType>({
  language: "en",
  setLanguage: () => {},
  lastRead: null,
  setLastRead: () => {},
  bookmarks: [],
  toggleBookmark: () => {},
});

export function QuranProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<TranslationLanguage>("en");
  const [lastRead, setLastReadState] = useState<LastRead | null>(null);
  const [bookmarks, setBookmarks] = useState<number[]>([]);

  useEffect(() => {
    AsyncStorage.multiGet(["quran_language", "quran_lastread", "quran_bookmarks"]).then(
      (results) => {
        const lang = results[0][1];
        if (lang === "en" || lang === "ur") setLanguageState(lang);
        const lr = results[1][1];
        if (lr) {
          try { setLastReadState(JSON.parse(lr)); } catch {}
        }
        const bk = results[2][1];
        if (bk) {
          try { setBookmarks(JSON.parse(bk)); } catch {}
        }
      }
    );
  }, []);

  const setLanguage = useCallback((lang: TranslationLanguage) => {
    setLanguageState(lang);
    AsyncStorage.setItem("quran_language", lang);
  }, []);

  const setLastRead = useCallback((item: LastRead) => {
    setLastReadState(item);
    AsyncStorage.setItem("quran_lastread", JSON.stringify(item));
  }, []);

  const toggleBookmark = useCallback((surahNumber: number) => {
    setBookmarks((prev) => {
      const updated = prev.includes(surahNumber)
        ? prev.filter((n) => n !== surahNumber)
        : [...prev, surahNumber];
      AsyncStorage.setItem("quran_bookmarks", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <QuranContext.Provider value={{ language, setLanguage, lastRead, setLastRead, bookmarks, toggleBookmark }}>
      {children}
    </QuranContext.Provider>
  );
}

export function useQuran() {
  return useContext(QuranContext);
}
