export interface Reciter {
  id: string;
  name: string;
  arabicName: string;
  style: string;
}

export const RECITERS: Reciter[] = [
  {
    id: "ar.alafasy",
    name: "Mishary Rashid Alafasy",
    arabicName: "مشاري راشد العفاسي",
    style: "Murattal",
  },
  {
    id: "ar.abdurrahmaansudais",
    name: "Abdurrahman As-Sudais",
    arabicName: "عبد الرحمن السديس",
    style: "Murattal",
  },
  {
    id: "ar.husary",
    name: "Mahmoud Khalil Al-Husary",
    arabicName: "محمود خليل الحصري",
    style: "Murattal",
  },
  {
    id: "ar.abdullahbasfar",
    name: "Abdullah Basfar",
    arabicName: "عبدالله بصفر",
    style: "Murattal",
  },
  {
    id: "ar.muhammadayyoub",
    name: "Muhammad Ayyub",
    arabicName: "محمد أيوب",
    style: "Murattal",
  },
  {
    id: "ar.mahermuaiqly",
    name: "Maher Al-Muaiqly",
    arabicName: "ماهر المعيقلي",
    style: "Murattal",
  },
];

export const DEFAULT_RECITER = RECITERS[0];

export const getAudioUrl = (surahNumber: number, reciterId: string): string => {
  const paddedNumber = String(surahNumber).padStart(3, "0");
  return `https://cdn.islamic.network/quran/audio-surah/128/${reciterId}/${surahNumber}.mp3`;
};
