import { useEffect, useRef } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import Animated, {
  Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';

interface Banner { id: string; title: string; image: number }

const BANNERS: Banner[] = [
  { id: 'b1', title: 'ITC Club app template', image: require('../../assets/images/discover-banner-1.jpeg') },
  { id: 'b2', title: 'Build your vision', image: require('../../assets/images/discover-banner-2.jpeg') },
  { id: 'b3', title: 'Design, code, deploy', image: require('../../assets/images/discover-banner-3.jpeg') },
];
const CARD_H = 196;

function BannerSlide({ banner, width }: { banner: Banner; width: number }) {
  const router = useRouter();
  return (
    <View style={{ width, paddingHorizontal: 16 }}>
      <Pressable
        accessibilityRole="button" accessibilityLabel={banner.title}
        onPress={() => router.navigate({ pathname: '/search', params: { t: String(Date.now()) } })}
        style={{ height: CARD_H }} className="overflow-hidden rounded-2xl border border-metallic bg-black"
      >
        <Image source={banner.image} contentFit="cover" transition={300} style={{ position: 'absolute', inset: 0 }} />
      </Pressable>
    </View>
  );
}

function Dot({ index, x, width }: { index: number; x: SharedValue<number>; width: number }) {
  const style = useAnimatedStyle(() => {
    const input = [(index - 1) * width, index * width, (index + 1) * width];
    return {
      width: interpolate(x.value, input, [8, 22, 8], Extrapolation.CLAMP),
      opacity: interpolate(x.value, input, [0.35, 1, 0.35], Extrapolation.CLAMP),
    };
  });
  return <Animated.View style={style} className="h-2 rounded-full bg-primary" />;
}

export function HeroCarousel() {
  const { width } = useWindowDimensions();
  const x = useSharedValue(0);
  const listRef = useRef<Animated.FlatList<Banner>>(null);
  const current = useRef(0);

  const onScroll = useAnimatedScrollHandler((e) => { x.value = e.contentOffset.x; });

  // Autoplay. Tracked with a ref (not state) so slides advancing never re-render the carousel.
  useEffect(() => {
    const id = setInterval(() => {
      current.current = (current.current + 1) % BANNERS.length;
      listRef.current?.scrollToOffset({ offset: current.current * width, animated: true });
    }, 4500);
    return () => clearInterval(id);
  }, [width]);

  return (
    <View>
      <Animated.FlatList
        ref={listRef}
        data={BANNERS}
        keyExtractor={(b) => b.id}
        horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        onScroll={onScroll} scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => { current.current = Math.round(e.nativeEvent.contentOffset.x / width); }}
        renderItem={({ item }) => <BannerSlide banner={item} width={width} />}
      />
      <View className="mt-3 flex-row justify-center gap-1.5">
        {BANNERS.map((b, i) => <Dot key={b.id} index={i} x={x} width={width} />)}
      </View>
    </View>
  );
}
