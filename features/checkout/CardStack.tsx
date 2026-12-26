import { useEffect, useRef, useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing, Extrapolation, interpolate, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue,
  withDelay, withSpring, withTiming,
} from 'react-native-reanimated';
import { haptic } from '@/utils/haptics';
import { CARD_BRANDS, Z_BY_SLOT, cycleForward, promote, type CardBrand } from './cardOrder';

const CARDS: Record<CardBrand, { label: string; source: number }> = {
  edahabia: { label: 'Edahabia', source: require('../../assets/images/cards/edahabia.png') },
  visa: { label: 'Visa', source: require('../../assets/images/cards/visa.png') },
  redotpay: { label: 'RedotPay', source: require('../../assets/images/cards/redotpay.png') },
};

const ASPECT = 450 / 720; // card images are cropped to the card edge, so height = width * ASPECT
const STEP = 30; // vertical peek of each card behind the front one
const SCALE_STEP = 0.045; // each layer back is a bit smaller
const DROP = 340; // how far above its slot a card starts when it falls in
const SPRING = { damping: 17, stiffness: 230, mass: 0.85 };
const LANDING = { damping: 14, stiffness: 210, mass: 0.9 }; // a touch bouncier = the "snap"

interface StackCardProps {
  brand: CardBrand;
  index: number; // initial slot, used for the fall-in stagger and the tilt direction
  slot: number; // current slot: 0 front, 1 middle, 2 back
  lifting: boolean;
  armed: boolean; // true once the Cards section is entered => play the drop-in
  reduceMotion: boolean;
  cardW: number;
  cardH: number;
  onPick: () => void;
  onSwipe: () => void;
  onLifted: () => void;
}

/**
 * LAYERING RULE: stacking order is ONLY `zIndex`, derived from `slot` (front 30, middle 20, back 10) and applied as a
 * normal style, so it changes in exactly one place: when the tapped card is lifted clear of the deck (see `lifting`).
 * Everything that moves is `transform`/`opacity` driven by shared values on the UI thread.
 */
function StackCard({ brand, index, slot, lifting, armed, reduceMotion, cardW, cardH, onPick, onSwipe, onLifted }: StackCardProps) {
  const pos = useSharedValue(slot); // animated slot (float): drives translateY + scale
  const lift = useSharedValue(0); // 0 = in the deck, 1 = slid out to the side
  const enter = useSharedValue(reduceMotion ? 1 : 0); // 0 = above the screen, 1 = landed
  const dir = index % 2 === 0 ? 1 : -1;
  const tilt = (index + 1) * 5 * dir;

  // Drop-in: back card first, front card last, so the front card ends up landing ON TOP of the pile.
  useEffect(() => {
    if (!armed || reduceMotion) return;
    enter.value = withDelay((2 - index) * 170, withSpring(1, LANDING));
  }, [armed, reduceMotion, index, enter]);

  // Slot changes (after a promotion) glide to the new layer.
  useEffect(() => {
    pos.value = withSpring(slot, SPRING);
  }, [slot, pos]);

  // Promotion, step 1: lift out of the deck. When fully out, tell the parent to swap z-indexes (step 2).
  // Step 3 (lifting -> false): glide back into the front slot, now on the highest layer.
  useEffect(() => {
    if (lifting) {
      lift.value = withTiming(1, { duration: 170, easing: Easing.out(Easing.cubic) }, (finished) => {
        if (finished) runOnJS(onLifted)();
      });
    } else {
      lift.value = withSpring(0, SPRING);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lifting]);

  const style = useAnimatedStyle(() => {
    const s = pos.value;
    const l = lift.value;
    return {
      opacity: interpolate(enter.value, [0, 0.2], [0, 1], Extrapolation.CLAMP),
      transform: [
        { translateY: (2 - s) * STEP + interpolate(enter.value, [0, 1], [-DROP, 0]) - l * 22 },
        { translateX: l * dir * cardW * 0.5 },
        { rotateZ: `${interpolate(enter.value, [0, 1], [tilt, 0]) + l * dir * 5}deg` },
        { scale: 1 - s * SCALE_STEP + l * 0.03 },
      ],
    };
  });

  const tap = Gesture.Tap().onEnd((_e, success) => { if (success) runOnJS(onPick)(); });
  const swipe = Gesture.Pan()
    .activeOffsetX([-16, 16])
    .failOffsetY([-12, 12]) // let the checkout ScrollView keep vertical scrolling
    .onEnd((e) => { if (Math.abs(e.translationX) > 40 || Math.abs(e.velocityX) > 600) runOnJS(onSwipe)(); });

  const z = Z_BY_SLOT[slot];
  return (
    <GestureDetector gesture={Gesture.Race(swipe, tap)}>
      <Animated.View
        accessible
        accessibilityRole="button"
        accessibilityLabel={`${CARDS[brand].label} card${slot === 0 ? ', selected' : ''}`}
        accessibilityHint={slot === 0 ? undefined : 'Double tap to bring this card to the front'}
        onAccessibilityTap={onPick}
        style={[
          {
            position: 'absolute', top: 0, left: 0, width: cardW, height: cardH, borderRadius: cardW * 0.045,
            zIndex: z, elevation: z / 4, // Android needs elevation to honour layering together with shadows
            shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 6 },
          },
          style,
        ]}
      >
        <Image source={CARDS[brand].source} contentFit="contain" transition={0} style={{ width: '100%', height: '100%' }} />
      </Animated.View>
    </GestureDetector>
  );
}

interface CardStackProps { value: CardBrand; onChange: (brand: CardBrand) => void }

/** Edahabia / Visa / RedotPay deck. The FRONT card is the selected payment card. */
export function CardStack({ value, onChange }: CardStackProps) {
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const focused = useIsFocused();
  const cardW = Math.min(width - 32 - 20, 360);
  const cardH = Math.round(cardW * ASPECT);

  const [order, setOrder] = useState<CardBrand[]>(() => [value, ...CARD_BRANDS.filter((b) => b !== value)]);
  const [liftingId, setLiftingId] = useState<CardBrand | null>(null);
  const [armed, setArmed] = useState(false);
  const pending = useRef<CardBrand[] | null>(null);
  const busy = useRef(false);

  // "Entering the Cards section" = this component mounting on a focused screen. Play the assembly exactly once per entry.
  useEffect(() => {
    if (focused) setArmed(true);
  }, [focused]);

  const request = (next: CardBrand[]) => {
    if (busy.current || next[0] === order[0]) return;
    busy.current = true;
    pending.current = next;
    haptic.light();
    setLiftingId(next[0]); // starts the lift; StackCard calls back when the card is clear of the deck
  };

  const onLifted = () => {
    // The tapped card is out to the side: swap layers NOW so no z-index change ever happens while cards overlap.
    const next = pending.current;
    if (!next) return;
    setOrder(next);
    onChange(next[0]);
    setLiftingId(null);
    setTimeout(() => { busy.current = false; }, 260);
  };

  return (
    <View>
      <View style={{ height: cardH + STEP * 2 + 10 }}>
        {CARD_BRANDS.map((brand, index) => (
          <StackCard
            key={brand}
            brand={brand}
            index={index}
            slot={order.indexOf(brand)}
            lifting={liftingId === brand}
            armed={armed}
            reduceMotion={reduceMotion}
            cardW={cardW}
            cardH={cardH}
            onPick={() => request(promote(order, brand))}
            onSwipe={() => request(order[0] === brand ? cycleForward(order) : promote(order, brand))}
            onLifted={onLifted}
          />
        ))}
      </View>
      <View className="mt-1 flex-row items-center justify-between">
        <Text className="text-sm text-muted">Paying with <Text className="font-semibold text-fg">{CARDS[order[0]].label}</Text></Text>
        <View className="flex-row gap-1.5">
          {CARD_BRANDS.map((b) => (
            <View key={b} className={`h-1.5 rounded-full ${b === order[0] ? 'w-5 bg-primary' : 'w-1.5 bg-metallic'}`} />
          ))}
        </View>
      </View>
      <Text className="mb-4 mt-1 text-xs text-muted">Tap or swipe a card to bring it to the front.</Text>
    </View>
  );
}
