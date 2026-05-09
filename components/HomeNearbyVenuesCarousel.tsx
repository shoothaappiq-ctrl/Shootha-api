import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ImageBackground,
  Dimensions,
  I18nManager,
  ActivityIndicator,
  InteractionManager,
  Platform,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from "react-native";
import { VenueCardGeometricDecor } from "@/components/VenueCardGeometricDecor";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/context/ThemeContext";
import { useLang } from "@/context/LanguageContext";
import type { Venue } from "@/context/BookingsContext";
import { formatPrice } from "@/context/BookingsContext";
import { getHourlyRate } from "@/lib/venue-pricing";
import { prefetchVenueDetailQuery } from "@/lib/app-data";
import { Colors } from "@/constants/colors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const H_PAD = 20;
/** كروت أصغر من الشاشة مع إظهار طرف البطاقة التالية */
const CARD_WIDTH = Math.round(Math.min(206, SCREEN_WIDTH - H_PAD * 2 - 42));
const CARD_GAP = 10;
const SNAP = CARD_WIDTH + CARD_GAP;
const IMAGE_H = 108;
const AUTO_MS = 5000;

type NearbyVenue = Venue & { distanceKm?: number };

function CompactVenueCard({
  venue,
  width,
  flipBack,
}: {
  venue: NearbyVenue;
  width: number;
  flipBack?: boolean;
}) {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const distanceText =
    typeof venue.distanceKm === "number" && Number.isFinite(venue.distanceKm)
      ? `${venue.distanceKm.toFixed(1)} كم`
      : "—";

  return (
    <Pressable
      style={({ pressed }) => {
        const transform: { scaleX?: number; scale?: number }[] = [];
        if (flipBack) transform.push({ scaleX: -1 });
        if (pressed) transform.push({ scale: 0.98 });
        return [
          styles.card,
          { width, borderColor: colors.border, backgroundColor: "transparent" },
          transform.length > 0 ? { transform } : null,
          pressed ? { opacity: 0.92 } : null,
        ];
      }}
      onPressIn={() => prefetchVenueDetailQuery(queryClient, venue.id)}
      onPress={() => router.push({ pathname: "/venue/[id]", params: { id: venue.id } })}
    >
      <View style={[styles.imageWrap, { backgroundColor: venue.imageColor }]}>
        <ImageBackground
          source={venue.image ? { uri: venue.image } : undefined}
          style={{ width: "100%", height: IMAGE_H }}
          imageStyle={styles.imageRadius}
          resizeMode="cover"
        >
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.55)"]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.imageInner}>
            <View />
          </View>
        </ImageBackground>
      </View>
      <View style={[styles.info, { backgroundColor: colors.appHeaderBar }]}>
        <VenueCardGeometricDecor venueId={venue.id} max={4} />
        <View style={styles.infoForeground}>
          <Text style={[styles.name, { color: colors.onAppHeaderBar }]} numberOfLines={1}>
            {venue.name}
          </Text>
          <View style={styles.locRow}>
            <Ionicons name="navigate" size={11} color={colors.onAppHeaderBar} />
            <Text style={[styles.loc, { color: colors.onAppHeaderBarMuted }]} numberOfLines={1}>
              {distanceText}
            </Text>
          </View>
          <View style={styles.locRow}>
            <Ionicons name="location" size={11} color={colors.onAppHeaderBar} />
            <Text style={[styles.loc, { color: colors.onAppHeaderBarMuted }]} numberOfLines={1}>
              {venue.location}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

type Props = {
  venues: NearbyVenue[];
  isLoading: boolean;
};

export function HomeNearbyVenuesCarousel({ venues, isLoading }: Props) {
  const { colors } = useTheme();
  const { t } = useLang();
  const flatRef = useRef<FlatList<NearbyVenue>>(null);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const isRTL = I18nManager.isRTL;
  const listKey = useMemo(() => venues.map((v) => v.id).join("|"), [venues]);

  useEffect(() => {
    activeIndexRef.current = 0;
    setActiveIndex(0);
  }, [listKey]);

  const scrollToOffset = useCallback(
    (index: number, animated: boolean) => {
      const clamped = Math.max(0, Math.min(venues.length - 1, index));
      const offset = clamped * SNAP;
      try {
        flatRef.current?.scrollToOffset({ offset, animated });
      } catch {
        /* */
      }
    },
    [venues.length],
  );

  const onMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = e.nativeEvent.contentOffset.x;
      const idx = Math.round(x / SNAP);
      const clamped = Math.max(0, Math.min(venues.length - 1, idx));
      activeIndexRef.current = clamped;
      setActiveIndex(clamped);
    },
    [venues.length],
  );

  useEffect(() => {
    if (venues.length <= 1) return;
    const id = setInterval(() => {
      const next = (activeIndexRef.current + 1) % venues.length;
      activeIndexRef.current = next;
      setActiveIndex(next);
      InteractionManager.runAfterInteractions(() => {
        requestAnimationFrame(() => scrollToOffset(next, true));
      });
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [venues.length, listKey, scrollToOffset]);

  const renderItem = useCallback(
    ({ item }: { item: NearbyVenue }) => (
      <View style={styles.cell}>
        <CompactVenueCard venue={item} width={CARD_WIDTH} flipBack={isRTL} />
      </View>
    ),
    [isRTL],
  );

  const showLoading = isLoading && venues.length === 0;
  const showEmpty = !isLoading && venues.length === 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("home.nearbyVenues")}</Text>
        <Pressable onPress={() => router.push("/(tabs)/search")} hitSlop={8}>
          <Text style={[styles.seeAll, { color: colors.primary }]}>{t("common.seeAll")}</Text>
        </Pressable>
      </View>

      {showLoading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : showEmpty ? (
        <View style={styles.emptyBlock}>
          <Ionicons name="football-outline" size={28} color={colors.textTertiary} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>{t("home.noVenuesTitle")}</Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]} numberOfLines={2}>
            {t("home.noVenuesBody")}
          </Text>
        </View>
      ) : (
        <View style={styles.carousel}>
          <FlatList
            key={listKey}
            ref={flatRef}
            data={venues}
            horizontal
            style={[styles.flatList, isRTL ? { transform: [{ scaleX: -1 }] } : undefined]}
            showsHorizontalScrollIndicator={false}
            snapToInterval={SNAP}
            snapToAlignment="start"
            decelerationRate="fast"
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            getItemLayout={(_, index) => ({
              length: SNAP,
              offset: index * SNAP,
              index,
            })}
            initialNumToRender={Math.min(venues.length, 5)}
            windowSize={Math.min(venues.length + 2, 9)}
            removeClippedSubviews={false}
            nestedScrollEnabled
            onMomentumScrollEnd={onMomentumScrollEnd}
            onScrollToIndexFailed={({ index }) => {
              requestAnimationFrame(() => {
                flatRef.current?.scrollToOffset({ offset: index * SNAP, animated: false });
              });
            }}
          />
          {venues.length > 1 ? (
            <View style={styles.dots}>
              {venues.map((v, i) => (
                <View
                  key={v.id}
                  style={i === activeIndex ? styles.carouselDotActive : styles.carouselDot}
                />
              ))}
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 4,
    paddingHorizontal: H_PAD,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Cairo_700Bold",
  },
  seeAll: {
    fontSize: 14,
    fontFamily: "Cairo_600SemiBold",
  },
  loadingBox: {
    height: IMAGE_H + 48,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyBlock: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontFamily: "Cairo_700Bold",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Cairo_400Regular",
    lineHeight: 18,
    textAlign: "center",
  },
  carousel: {
    overflow: "visible",
    width: "100%",
  },
  flatList: {
    width: "100%",
  },
  cell: {
    width: SNAP,
    paddingRight: CARD_GAP,
  },
  card: {
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
      },
      android: { elevation: 2 },
      default: {},
    }),
  },
  imageWrap: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: "hidden",
  },
  imageRadius: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  imageInner: {
    ...StyleSheet.absoluteFillObject,
    padding: 4,
    justifyContent: "space-between",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    gap: 3,
  },
  openBadge: {
    backgroundColor: "rgba(34,139,34,0.2)",
    borderWidth: 1,
    borderColor: "rgba(34,139,34,0.35)",
  },
  closedBadge: {
    backgroundColor: "rgba(255,59,48,0.2)",
    borderWidth: 1,
    borderColor: "rgba(255,59,48,0.35)",
  },
  statusDot: { width: 4, height: 4, borderRadius: 2 },
  badgeText: { color: "#fff", fontSize: 9, fontFamily: "Cairo_600SemiBold" },
  info: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    gap: 3,
    position: "relative",
    overflow: "hidden",
  },
  infoForeground: {
    position: "relative",
    zIndex: 1,
    gap: 3,
  },
  name: { fontSize: 13, fontFamily: "Cairo_700Bold" },
  locRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  loc: { fontSize: 10, fontFamily: "Cairo_400Regular", flex: 1 },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },
  carouselDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(128,128,128,0.35)",
  },
  carouselDotActive: {
    width: 20,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
});
