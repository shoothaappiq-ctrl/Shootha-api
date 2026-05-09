import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { Colors } from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { HomeNearbyVenuesCarousel } from "@/components/HomeNearbyVenuesCarousel";
import SearchMapView from "@/components/SearchMapView";
import { GUEST_FULL_ACCESS } from "@/constants/guestAccess";
import { useGuestPrompt } from "@/context/GuestPromptContext";
import { fetchVenues } from "@/lib/app-data";
import * as Location from "expo-location";
import { AppBrand } from "@/components/AppBrand";
import { AppHeaderBar } from "@/components/AppHeaderBar";
import { NotificationsButton } from "@/components/NotificationsButton";
import { AppBackground } from "@/components/AppBackground";
import { HomeGlassMatchButton } from "@/components/HomeGlassMatchButton";
import { useLocation } from "@/context/LocationContext";
import { haversineKm } from "@/lib/distance";
import { PremiumAdsBanner } from "@/components/PremiumAdCarousel";
import { useLang } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";

const headerLocationTextShadow = Platform.select({
  ios: {
    textShadowColor: "rgba(0,0,0,0.35)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  android: {
    textShadowColor: "rgba(0,0,0,0.45)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  default: {},
});

const headerLocationTextShadowStrong = Platform.select({
  ios: {
    textShadowColor: "rgba(0,0,0,0.45)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  android: {
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  default: {},
});

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { t, writingDirection } = useLang();
  const { user, isGuest } = useAuth();
  const { pushIfLoggedIn } = useGuestPrompt();
  const { hasPermission, latitude, longitude, isLocating, requestLocation } = useLocation();

  const bottomPadding = Platform.OS === "web" ? 34 : 0;
  /** مساحة تحت المحتوى لتبويب عائم — أقل من السابق حتى تظهر الخريطة أعلى بدون سكرول زائد */
  const scrollBottomPad =
    Platform.OS === "web"
      ? bottomPadding + 28
      : Math.max(insets.bottom, 10) + 52;
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const { data: sbVenues = [], isLoading: sbLoading } = useQuery({
    queryKey: ["venues", "fields"],
    queryFn: fetchVenues,
    staleTime: 30000,
  });
  const isLoading = sbLoading;

  /** طلب الموقع عند فتح الرئيسية (أصلي + ويب عبر LocationProvider). */
  useEffect(() => {
    void requestLocation();
  }, [requestLocation]);

  useEffect(() => {
    if (hasPermission !== true) return;
    (async () => {
      try {
        const geo = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });
        if (geo.length > 0) {
          setCity(geo[0].city || "");
          setDistrict(geo[0].district || geo[0].subregion || "");
        }
      } catch {
        /* العنوان اختياري */
      }
    })();
  }, [hasPermission, latitude, longitude]);

  const nearbyVenues = useMemo(() => {
    if (sbVenues.length === 0) return [];
    if (hasPermission !== true) {
      return sbVenues.map((v) => ({ ...v, distanceKm: undefined }));
    }
    return sbVenues
      .map((v) => ({ ...v, distanceKm: haversineKm(latitude, longitude, v.lat, v.lon) }))
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  }, [sbVenues, hasPermission, latitude, longitude]);

  const carouselVenues = nearbyVenues.slice(0, 15);
  const mapVenues = nearbyVenues;

  const headerDisplayName = useMemo(() => {
    if (!user) return t("profile.guestName");
    if ((isGuest && !GUEST_FULL_ACCESS) || !user.name?.trim()) return t("profile.guestName");
    return user.name.trim();
  }, [user, isGuest, t]);

  return (
    <AppBackground>
    <View style={styles.container}>
      <AppHeaderBar marginBelowMm={6}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerBrandCol}>
            <AppBrand size={28} tone="onHeaderBar" />
          </View>
          <View style={styles.headerActions}>
            <Pressable
              style={styles.headerIcon}
              onPress={() => pushIfLoggedIn("/leaderboard")}
            >
              <Ionicons name="trophy" size={24} color={colors.onAppHeaderBar} />
            </Pressable>
            <NotificationsButton iconColor={colors.onAppHeaderBar} />
          </View>
        </View>
        <View style={styles.headerSubRow}>
          <View style={styles.headerSubLeft}>
            {isLocating && !city.trim() && !district.trim() ? (
              <Text
                style={[
                  styles.headerLocationMeta,
                  { color: colors.onAppHeaderBarMuted },
                  isDark ? headerLocationTextShadow : undefined,
                ]}
              >
                {t("home.headerLocating")}
              </Text>
            ) : hasPermission === false ? (
              <Text
                style={[
                  styles.headerLocationMeta,
                  { color: colors.onAppHeaderBarMuted },
                  isDark ? headerLocationTextShadow : undefined,
                ]}
              >
                {t("home.headerLocationOff")}
              </Text>
            ) : city.trim() || district.trim() ? (
              <View style={styles.headerLocationLines}>
                {city.trim() ? (
                  <Text
                    style={[
                      styles.headerCityLine,
                      { color: colors.onAppHeaderBar },
                      isDark ? headerLocationTextShadowStrong : undefined,
                    ]}
                    numberOfLines={1}
                  >
                    {city.trim()}
                  </Text>
                ) : null}
                {district.trim() ? (
                  <Text
                    style={[
                      styles.headerDistrictLine,
                      { color: colors.onAppHeaderBarMuted },
                      isDark ? headerLocationTextShadow : undefined,
                    ]}
                    numberOfLines={1}
                  >
                    {district.trim()}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
          <View style={styles.headerGreetingSlot}>
            <Text
              style={[
                styles.headerGreetingText,
                { writingDirection, color: colors.onAppHeaderBar },
                isDark ? headerLocationTextShadow : undefined,
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {t("home.headerGreeting", { name: headerDisplayName })}
            </Text>
          </View>
        </View>
      </AppHeaderBar>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: scrollBottomPad,
            backgroundColor: "transparent",
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <PremiumAdsBanner />

        <View style={styles.matchActions}>
          <View style={styles.matchActionsRow}>
            <HomeGlassMatchButton
              variant="create"
              title={t("home.randomCreate")}
              icon="shuffle-outline"
              accessibilityLabel={t("home.randomCreate")}
              onPress={() => pushIfLoggedIn("/random-match-create")}
            />
            <HomeGlassMatchButton
              variant="join"
              title={t("home.randomJoin")}
              icon="people-outline"
              accessibilityLabel={t("home.randomJoin")}
              onPress={() => pushIfLoggedIn("/random-match-join")}
            />
          </View>
        </View>

        <View style={styles.mapSection}>
          <View style={[styles.mapContainer, { borderColor: colors.border }]}>
            <SearchMapView
              venues={mapVenues}
              bottomPadding={bottomPadding}
              embedded
            />
          </View>
        </View>

        <HomeNearbyVenuesCarousel venues={carouselVenues} isLoading={isLoading} />
      </ScrollView>
    </View>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  scroll: { flex: 1, backgroundColor: "transparent" },
  content: { paddingHorizontal: 0 },
  headerTopRow: {
    direction: "ltr",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    width: "100%",
  },
  headerSubRow: {
    direction: "ltr",
    flexDirection: "row",
    alignItems: "flex-start",
    width: "100%",
  },
  headerSubLeft: {
    flex: 1,
    minWidth: 0,
    alignItems: "flex-start",
  },
  headerGreetingSlot: {
    flexShrink: 1,
    maxWidth: "48%",
    marginStart: 6,
    alignSelf: "flex-start",
  },
  headerGreetingText: {
    textAlign: "right",
    fontSize: 12,
    lineHeight: 15,
    fontFamily: "Cairo_600SemiBold",
  },
  headerBrandCol: {
    flex: 1,
    minWidth: 0,
    marginEnd: 10,
    alignItems: "flex-start",
  },
  notifBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  notifDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.destructive,
    borderWidth: 1.5,
    borderColor: Colors.background,
  },
  headerActions: {
    direction: "ltr",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 0,
  },

  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  headerIcon: {
    padding: 6,
  },
  matchActions: {
    marginHorizontal: 20,
    marginBottom: 2,
    backgroundColor: "transparent",
  },
  matchActionsRow: {
    flexDirection: "row",
    flexWrap: "nowrap",
    justifyContent: "flex-start",
    alignItems: "stretch",
    gap: 12,
    paddingVertical: 2,
    backgroundColor: "transparent",
  },
  mapSection: {
    marginHorizontal: 20,
    marginBottom: 6,
    gap: 0,
  },
  mapContainer: {
    height: 168,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
  },
  headerLocationLines: {
    marginTop: 0,
    gap: 2,
    maxWidth: "92%",
  },
  headerCityLine: {
    fontSize: 15,
    fontFamily: "Cairo_700Bold",
    letterSpacing: 0.2,
    textAlign: "left",
  },
  headerDistrictLine: {
    fontSize: 12,
    fontFamily: "Cairo_600SemiBold",
    letterSpacing: 0.15,
    textAlign: "left",
  },
  headerLocationMeta: {
    marginTop: 0,
    fontSize: 12,
    fontFamily: "Cairo_400Regular",
    textAlign: "left",
    maxWidth: "92%",
  },
});
