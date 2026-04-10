import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

const MECCA_LAT = 21.4225;
const MECCA_LNG = 39.8262;

function calculateQibla(lat: number, lng: number): number {
  const latR = (lat * Math.PI) / 180;
  const lngR = (lng * Math.PI) / 180;
  const meccaLatR = (MECCA_LAT * Math.PI) / 180;
  const meccaLngR = (MECCA_LNG * Math.PI) / 180;
  const dLng = meccaLngR - lngR;
  const y = Math.sin(dLng) * Math.cos(meccaLatR);
  const x =
    Math.cos(latR) * Math.sin(meccaLatR) -
    Math.sin(latR) * Math.cos(meccaLatR) * Math.cos(dLng);
  let bearing = (Math.atan2(y, x) * 180) / Math.PI;
  return (bearing + 360) % 360;
}

function calculateDistance(lat: number, lng: number): number {
  const R = 6371;
  const dLat = ((MECCA_LAT - lat) * Math.PI) / 180;
  const dLng = ((MECCA_LNG - lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat * Math.PI) / 180) *
      Math.cos((MECCA_LAT * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export default function QiblaScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [qiblaDeg, setQiblaDeg] = useState<number | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [heading, setHeading] = useState(0);
  const [status, setStatus] = useState<"loading" | "granted" | "denied">("loading");
  const [locationName, setLocationName] = useState("");
  const arrowAnim = useRef(new Animated.Value(0)).current;
  const prevHeading = useRef(0);

  useEffect(() => {
    let subscription: any;
    (async () => {
      try {
        let lat = 0;
        let lng = 0;
        if (Platform.OS !== "web") {
          const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
          if (locStatus !== "granted") { setStatus("denied"); return; }
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          lat = loc.coords.latitude;
          lng = loc.coords.longitude;
          const geo = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
          if (geo[0]) {
            setLocationName(`${geo[0].city ?? ""}, ${geo[0].country ?? ""}`);
          }
        } else {
          await new Promise<void>((resolve) => {
            navigator.geolocation?.getCurrentPosition(
              (pos) => { lat = pos.coords.latitude; lng = pos.coords.longitude; resolve(); },
              () => resolve(),
              { timeout: 6000 }
            );
          });
        }
        const qibla = calculateQibla(lat, lng);
        setQiblaDeg(Math.round(qibla));
        setDistance(calculateDistance(lat, lng));
        setStatus("granted");

        if (Platform.OS !== "web") {
          const { Magnetometer } = await import("expo-sensors");
          subscription = Magnetometer.addListener(({ x, y }) => {
            let h = (Math.atan2(-x, y) * 180) / Math.PI;
            h = (h + 360) % 360;
            setHeading(h);
          });
          Magnetometer.setUpdateInterval(100);
        }
      } catch {
        setStatus("denied");
      }
    })();
    return () => { subscription?.remove(); };
  }, []);

  useEffect(() => {
    if (qiblaDeg === null) return;
    const angle = qiblaDeg - heading;
    Animated.spring(arrowAnim, {
      toValue: angle,
      useNativeDriver: Platform.OS !== "web",
      damping: 15,
      stiffness: 120,
    }).start();
    prevHeading.current = heading;
  }, [heading, qiblaDeg]);

  const rotate = arrowAnim.interpolate({
    inputRange: [-360, 360],
    outputRange: ["-360deg", "360deg"],
  });

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 16,
          paddingBottom: Platform.OS === "web" ? 34 + 84 : 100,
        },
      ]}
    >
      <Text style={[styles.title, { color: colors.primary }]}>Qibla Direction</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Direction toward the Kaabah in Makkah
      </Text>

      {status === "loading" && (
        <View style={styles.center}>
          <Text style={[styles.statusText, { color: colors.mutedForeground }]}>
            Finding your location...
          </Text>
        </View>
      )}

      {status === "denied" && (
        <View style={styles.center}>
          <Feather name="map-pin" size={48} color={colors.mutedForeground} />
          <Text style={[styles.statusText, { color: colors.mutedForeground }]}>
            Location permission required for Qibla direction
          </Text>
        </View>
      )}

      {status === "granted" && qiblaDeg !== null && (
        <>
          <View style={styles.compassWrapper}>
            <View
              style={[
                styles.compassOuter,
                { borderColor: colors.primary, backgroundColor: colors.card },
              ]}
            >
              {["N", "E", "S", "W"].map((dir, i) => {
                const positions = [
                  { top: 8, left: "50%", marginLeft: -8 },
                  { right: 8, top: "50%", marginTop: -10 },
                  { bottom: 8, left: "50%", marginLeft: -8 },
                  { left: 8, top: "50%", marginTop: -10 },
                ];
                return (
                  <Text
                    key={dir}
                    style={[
                      styles.compassLabel,
                      { color: dir === "N" ? "#EF4444" : colors.mutedForeground },
                      positions[i] as any,
                    ]}
                  >
                    {dir}
                  </Text>
                );
              })}
              <Animated.View
                style={[
                  styles.arrow,
                  {
                    transform: [{ rotate: Platform.OS !== "web" ? rotate : `${(qiblaDeg - heading)}deg` }],
                  },
                ]}
              >
                <View style={[styles.arrowHead, { borderBottomColor: colors.primary }]} />
                <View style={[styles.arrowLine, { backgroundColor: colors.primary }]} />
                <Text style={styles.kaabaEmoji}>🕋</Text>
              </Animated.View>
            </View>
          </View>

          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Text style={[styles.infoValue, { color: colors.primary }]}>{qiblaDeg}°</Text>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Qibla Bearing</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.infoItem}>
                <Text style={[styles.infoValue, { color: colors.primary }]}>
                  {distance?.toLocaleString()} km
                </Text>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Distance to Makkah</Text>
              </View>
            </View>
            {locationName ? (
              <Text style={[styles.location, { color: colors.mutedForeground }]}>
                <Feather name="map-pin" size={12} /> {locationName}
              </Text>
            ) : null}
          </View>

          <Text style={[styles.tip, { color: colors.mutedForeground }]}>
            {Platform.OS !== "web"
              ? "Hold your device flat and rotate until the arrow points up"
              : "Arrow shows Qibla direction based on your location"}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, alignItems: "center" },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 4, textAlign: "center" },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 32, textAlign: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  statusText: { fontSize: 16, textAlign: "center", fontFamily: "Inter_400Regular" },
  compassWrapper: { marginBottom: 32 },
  compassOuter: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  compassLabel: {
    position: "absolute",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  arrow: {
    alignItems: "center",
    gap: 2,
  },
  arrowHead: {
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderBottomWidth: 24,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
  },
  arrowLine: {
    width: 4,
    height: 50,
  },
  kaabaEmoji: {
    fontSize: 24,
    marginTop: 2,
  },
  infoCard: {
    width: "100%",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    marginBottom: 20,
  },
  infoRow: { flexDirection: "row", alignItems: "center" },
  infoItem: { flex: 1, alignItems: "center" },
  divider: { width: 1, height: 40, marginHorizontal: 16 },
  infoValue: { fontSize: 24, fontFamily: "Inter_700Bold" },
  infoLabel: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4, textAlign: "center" },
  location: { textAlign: "center", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 12 },
  tip: { fontSize: 13, textAlign: "center", fontFamily: "Inter_400Regular", lineHeight: 20 },
});
