import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Typography, Spacing, Radius } from '@/constants/theme';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    icon: 'car-sport' as const,
    title: 'La mobilité\nréinventée',
    subtitle: 'VTC, livraison, location — tous vos déplacements dans une seule app.',
    color: Palette.primary,
    bgIcon: 'navigate-circle',
  },
  {
    id: '2',
    icon: 'flash' as const,
    title: 'Rapide, fiable\net transparent',
    subtitle: 'Estimation instantanée, suivi en temps réel, paiement sécurisé par Mobile Money.',
    color: Palette.vtcEco,
    bgIcon: 'shield-checkmark',
  },
  {
    id: '3',
    icon: 'people' as const,
    title: 'Votre trajet,\nvos règles',
    subtitle: 'Négociez votre prix, programmez vos courses, partagez votre trajet en toute sécurité.',
    color: Palette.vtcBusiness,
    bgIcon: 'settings',
  },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      router.replace('/(auth)/phone');
    }
  };

  const handleSkip = () => {
    router.replace('/(auth)/phone');
  };

  const renderSlide = ({ item, index }: { item: typeof slides[0]; index: number }) => (
    <View style={[styles.slide, { width }]}>
      <View style={styles.illustrationContainer}>
        <View style={[styles.iconCircle, { backgroundColor: item.color + '12' }]}>
          <View style={[styles.iconCircleInner, { backgroundColor: item.color + '20' }]}>
            <Ionicons name={item.icon} size={64} color={item.color} />
          </View>
        </View>
        <Ionicons
          name={item.bgIcon as any}
          size={120}
          color={item.color + '08'}
          style={styles.bgIcon}
        />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </View>
    </View>
  );

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false }
  );

  const onMomentumScrollEnd = (e: any) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Skip */}
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip} activeOpacity={0.7}>
        <Text style={styles.skipText}>Passer</Text>
      </TouchableOpacity>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onScroll={onScroll}
        onMomentumScrollEnd={onMomentumScrollEnd}
        scrollEventThrottle={16}
      />

      {/* Bottom */}
      <View style={styles.bottomContainer}>
        {/* Dots */}
        <View style={styles.pagination}>
          {slides.map((_, index) => {
            const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [8, 28, 8],
              extrapolate: 'clamp',
            });
            const dotOpacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View
                key={index}
                style={[
                  styles.dot,
                  {
                    width: dotWidth,
                    opacity: dotOpacity,
                    backgroundColor: Palette.primary,
                  },
                ]}
              />
            );
          })}
        </View>

        {/* CTA Button */}
        <TouchableOpacity
          style={styles.nextButton}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={styles.nextButtonText}>
            {currentIndex === slides.length - 1 ? 'Commencer' : 'Suivant'}
          </Text>
          <Ionicons name="arrow-forward" size={20} color={Palette.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.white,
  },
  skipButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  skipText: {
    ...Typography.captionMedium,
    color: Palette.gray500,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 240,
    marginBottom: 48,
  },
  iconCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleInner: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgIcon: {
    position: 'absolute',
    bottom: -10,
    right: 40,
  },
  textContainer: {
    paddingHorizontal: 8,
  },
  title: {
    ...Typography.hero,
    color: Palette.gray800,
    marginBottom: Spacing.lg,
  },
  subtitle: {
    ...Typography.body,
    color: Palette.gray500,
    lineHeight: 24,
  },
  bottomContainer: {
    paddingHorizontal: 32,
    paddingBottom: 24,
    gap: 32,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  nextButton: {
    backgroundColor: Palette.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: Radius.lg,
    gap: 8,
  },
  nextButtonText: {
    ...Typography.bodySemiBold,
    color: Palette.white,
  },
});
