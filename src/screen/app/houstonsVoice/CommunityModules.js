import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Megaphone, Store } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

const TILES = {
  explore: {
    Icon: Store,
    title: 'Explore Houston',
    subtitle: 'Discover local businesses',
    background: '#E9F5EA',
    curve: '#D3EBD5',
    icon: '#2E8B37',
    divider: '#B9DCBC',
    border: '#8FC795',
    heading: '#0F4A17',
    body: '#2E7D32',
  },
  voice: {
    Icon: Megaphone,
    title: "Houston's Voice",
    subtitle: 'Community polls & feedback',
    background: '#FDEFE2',
    curve: '#FADDBF',
    icon: '#F7931E',
    divider: '#F3CFA6',
    border: '#EDB47A',
    heading: '#5A250B',
    body: '#7A3A12',
  },
};

function ModuleTile({ tile, onPress, wide }) {
  const { t } = useTranslation();
  const { Icon } = tile;
  const title = t(tile.title);
  const subtitle = t(tile.subtitle);

  return (
    <View style={[styles.shadow, wide && styles.wideTile_radius, { backgroundColor: tile.background }]}>
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${title}. ${subtitle}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        wide && styles.wideTile,
        { backgroundColor: tile.background, borderColor: tile.border },
        pressed && styles.pressed,
      ]}>
      {/* Curved shape in the bottom-right corner */}
      <Svg
        width="20%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={styles.curve}
        pointerEvents="none">
        <Path d="M0 100 C 35 45, 65 25, 100 22 V100 Z" fill={tile.curve} />
      </Svg>
      <Icon size={wide ? 32 : 24} color={tile.icon} strokeWidth={2} />
      <View style={[styles.divider, { backgroundColor: tile.divider }]} />
      <View style={styles.copy}>
        <Text numberOfLines={2} style={[styles.title, wide && styles.wideTitle, { color: tile.heading }]}>
          {title}
        </Text>
        <Text numberOfLines={2} style={[styles.subtitle, wide && styles.wideSubtitle, { color: tile.body }]}>
          {subtitle}
        </Text>
      </View>
    </Pressable>
    </View>
  );
}

// Explore Houston and Houston's Voice entry points on the home screen, side by side
export default function CommunityModules({ showExplore, showVoice, onExplore, onVoice }) {
  const { width } = useWindowDimensions();
  const wide = width >= 768;
  const tiles = [
    showExplore && { key: 'explore', tile: TILES.explore, onPress: onExplore },
    showVoice && { key: 'voice', tile: TILES.voice, onPress: onVoice },
  ].filter(Boolean);
  if (!tiles.length) return null;

  return (
    <View style={styles.row}>
      {tiles.map(({ key, tile, onPress }) => (
        <View key={key} style={tiles.length > 1 ? styles.cell : styles.singleCell}>
          <ModuleTile tile={tile} onPress={onPress} wide={wide} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, marginHorizontal: 16, marginVertical: 8 },
  cell: { flex: 1, minWidth: 0 },
  singleCell: { width: '50%' },
  tile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    overflow: 'hidden',
    minHeight: 52,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderBottomWidth: 3,
  },
  // Shadow lives on an outer view: overflow hidden on the tile would clip it on iOS
  shadow: {
    flex: 1,
    borderRadius: 12,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  wideTile_radius: { borderRadius: 16 },
  wideTile: { gap: 10, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 16 },
  pressed: { opacity: 0.85, transform: [{ translateY: 2 }] },
  curve: { position: 'absolute', right: 0, bottom: 0 },
  divider: { width: 1.5, height: 26, borderRadius: 1 },
  copy: { flex: 1, minWidth: 0 },
  title: { fontFamily: 'Poppins-Bold', fontSize: 13, lineHeight: 17, includeFontPadding: false },
  wideTitle: { fontSize: 18, lineHeight: 24 },
  subtitle: { fontFamily: 'Poppins-Regular', fontSize: 10, lineHeight: 13, includeFontPadding: false },
  wideSubtitle: { fontSize: 13, lineHeight: 17 },
});
