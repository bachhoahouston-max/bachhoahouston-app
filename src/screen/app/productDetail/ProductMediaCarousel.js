/* eslint-disable react-native/no-inline-styles */
import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Video from 'react-native-video';
import { ChevronRight, Play } from 'lucide-react-native';
import Constants, { FONTS } from '../../../Assets/Helpers/constant';

const SCREEN_WIDTH = Dimensions.get('window').width;
const HEIGHT = 270;
// With several media, each slide is narrower than the screen so the next one peeks in.
const PEEK_SLIDE = SCREEN_WIDTH * 0.6;
const PEEK_LEFT = SCREEN_WIDTH * 0.12;

const ProductMediaCarousel = ({
  mediaList,
  backgroundColor,
  playingVideoIndex,
  setPlayingVideoIndex,
  onImagePress,
  closedLabel,
}) => {
  const listRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const hasMany = mediaList.length > 1;
  const slideWidth = hasMany ? PEEK_SLIDE : SCREEN_WIDTH;
  const sidePadding = hasMany ? PEEK_LEFT : 0;
  const hasNext = activeIndex < mediaList.length - 1;

  const onScroll = e => {
    const index = Math.max(
      0,
      Math.min(
        mediaList.length - 1,
        Math.round(e.nativeEvent.contentOffset.x / slideWidth),
      ),
    );
    if (index !== activeIndex) {
      setActiveIndex(index);
      setPlayingVideoIndex(null);
    }
  };

  const showNext = () => {
    listRef.current?.scrollToOffset({
      offset: (activeIndex + 1) * slideWidth,
      animated: true,
    });
  };

  const renderItem = ({ item, index }) => (
    <View
      style={[
        styles.slide,
        { width: slideWidth },
        index !== activeIndex && { transform: [{ scale: 0.85 }] },
      ]}>
      {item.type === 'video' ? (
        <View style={styles.videoBox}>
          <Video
            source={{ uri: `${item.url}` }}
            style={styles.fill}
            controls
            paused={playingVideoIndex !== index}
            resizeMode="contain"
          />
          {playingVideoIndex !== index && (
            <Pressable
              onPress={() => setPlayingVideoIndex(index)}
              style={styles.playButton}>
              <Play
                size={26}
                color={Constants.white}
                fill={Constants.white}
                style={{ marginLeft: 3 }}
              />
            </Pressable>
          )}
        </View>
      ) : (
        <Pressable style={styles.fill} onPress={() => onImagePress(index)}>
          <Image
            source={{ uri: `${item.url}` }}
            style={styles.fill}
            resizeMode="contain"
          />
        </Pressable>
      )}
    </View>
  );

  return (
    <View>
      <View style={{ height: HEIGHT }}>
        <FlatList
          ref={listRef}
          data={mediaList}
          horizontal
          keyExtractor={(item, index) => `${item.url}-${index}`}
          renderItem={renderItem}
          extraData={[activeIndex, playingVideoIndex]}
          showsHorizontalScrollIndicator={false}
          snapToInterval={slideWidth}
          decelerationRate="fast"
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{
            paddingLeft: sidePadding,
            paddingRight: hasMany ? SCREEN_WIDTH - PEEK_LEFT - PEEK_SLIDE : 0,
          }}
        />
        {hasNext && (
          <>
            <LinearGradient
              pointerEvents="none"
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              colors={[`${backgroundColor}00`, backgroundColor]}
              style={styles.fade}
            />
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Next image"
              onPress={showNext}
              style={styles.arrow}>
              <ChevronRight size={22} color="#1A8F02" strokeWidth={3} />
            </TouchableOpacity>
          </>
        )}
        {closedLabel && (
          <View pointerEvents="none" style={styles.closedOverlay}>
            <Text style={styles.closedText}>{closedLabel}</Text>
          </View>
        )}
      </View>
      {hasMany && (
        <View style={styles.dots}>
          {mediaList.map((item, index) => (
            <View
              key={`${item.url}-${index}`}
              style={[styles.dot, index === activeIndex && styles.dotActive]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

export default ProductMediaCarousel;

const styles = StyleSheet.create({
  slide: {
    height: HEIGHT,
    padding: 5,
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  videoBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    position: 'absolute',
    height: 56,
    width: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fade: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: SCREEN_WIDTH * 0.24,
  },
  arrow: {
    position: 'absolute',
    right: 14,
    top: HEIGHT / 2 - 20,
    height: 40,
    width: 40,
    borderRadius: 20,
    backgroundColor: Constants.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Constants.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  closedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closedText: {
    backgroundColor: '#DC2626',
    color: Constants.white,
    fontSize: 13,
    fontFamily: FONTS.Bold,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    textAlign: 'center',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 10,
  },
  dot: {
    height: 9,
    width: 9,
    borderRadius: 5,
    backgroundColor: '#C4C4C4',
  },
  dotActive: {
    backgroundColor: '#1A8F02',
  },
});
