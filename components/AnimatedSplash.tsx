import { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing, Extrapolation, interpolate, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue,
  withDelay, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { palette } from '@/theme';

/**
 * ITC "fall and assemble" intro (~2.1 s):
 *   0.00s  four logo pieces start falling from above the screen, one after another
 *   ~1.0s  the last piece lands, every piece "snaps" the final few pixels into place
 *   ~1.0s  a red ring pulses once from the finished mark
 *   ~1.65s the mark rests for a beat, then the whole overlay fades out into the app (onDone)
 *
 * Each piece is its OWN transparent PNG, all exported on the same 512x512 canvas
 * (assets/images/logo/piece-*.png). Because the canvases are identical, stacking them at the same position
 * rebuilds the logo exactly; we only animate transform + opacity, which run on the UI thread (GPU-friendly).
 */
const LOGO_SIZE = 260;
const FALL_MS = 430;
const SNAP_MS = 110;
const HOLD_UNTIL_MS = 1650;
const FADE_MS = 420;

interface PieceSpec {
  key: string;
  source: number;
  delay: number; // ms before this piece starts to fall
  fromY: number; // start offset above its final position
  fromX: number;
  tilt: number; // degrees; straightens out as it falls
}

// Landing order: red "i" first, then the "T", then the "C", and the top accent last.
const PIECES: PieceSpec[] = [
  { key: 'i', source: require('../assets/images/logo/piece-i.png'), delay: 0, fromY: -620, fromX: -26, tilt: -14 },
  { key: 't', source: require('../assets/images/logo/piece-t.png'), delay: 150, fromY: -720, fromX: 0, tilt: 9 },
  { key: 'c', source: require('../assets/images/logo/piece-c.png'), delay: 300, fromY: -820, fromX: 22, tilt: -11 },
  { key: 'accent', source: require('../assets/images/logo/piece-accent.png'), delay: 450, fromY: -920, fromX: 10, tilt: 20 },
];
const SNAP_PX = 9; // each piece overshoots its slot by this much, then snaps back

function Piece({ spec, run, reduceMotion }: { spec: PieceSpec; run: boolean; reduceMotion: boolean }) {
  const fall = useSharedValue(reduceMotion ? 1 : 0);
  const snap = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (!run || reduceMotion) return;
    fall.value = withDelay(
      spec.delay,
      withTiming(1, { duration: FALL_MS, easing: Easing.in(Easing.cubic) }, (finished) => {
        // The "snap": a short, hard settle once the piece has hit its slot.
        if (finished) snap.value = withTiming(1, { duration: SNAP_MS, easing: Easing.out(Easing.quad) });
      }),
    );
  }, [run, reduceMotion, spec.delay, fall, snap]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(fall.value, [0, 0.12], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(fall.value, [0, 1], [spec.fromY, SNAP_PX]) - SNAP_PX * snap.value },
      { translateX: interpolate(fall.value, [0, 1], [spec.fromX, 0]) },
      { rotateZ: `${interpolate(fall.value, [0, 1], [spec.tilt, 0])}deg` },
    ],
  }));

  return <Animated.Image source={spec.source} resizeMode="contain" style={[styles.piece, style]} />;
}

function Pulse({ progress }: { progress: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.15, 1], [0, 0.55, 0], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.8, 1.7]) }],
  }));
  return <Animated.View pointerEvents="none" style={[styles.ring, style]} />;
}

export function AnimatedSplash({ active, onDone }: { active: boolean; onDone: () => void }) {
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const size = Math.min(LOGO_SIZE, width * 0.62);
  const overlay = useSharedValue(1);
  const pulse = useSharedValue(0);
  const settle = useSharedValue(0);

  useEffect(() => {
    if (!active) return;
    const landedAt = reduceMotion ? 0 : PIECES[PIECES.length - 1].delay + FALL_MS + SNAP_MS;
    const exitAt = reduceMotion ? 600 : HOLD_UNTIL_MS;
    if (!reduceMotion) pulse.value = withDelay(landedAt, withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) }));
    settle.value = withDelay(exitAt, withTiming(1, { duration: FADE_MS }));
    overlay.value = withDelay(
      exitAt,
      withTiming(0, { duration: FADE_MS, easing: Easing.inOut(Easing.quad) }, (finished) => {
        if (finished) runOnJS(onDone)();
      }),
    );
  }, [active, reduceMotion, onDone, overlay, pulse, settle]);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: overlay.value }));
  const markStyle = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(settle.value, [0, 1], [1, 1.07]) }] }));

  return (
    // pointerEvents "auto": swallow taps while the intro plays so nothing underneath can be triggered.
    <Animated.View pointerEvents="auto" style={[StyleSheet.absoluteFill, styles.overlay, overlayStyle]}>
      <Animated.View style={[{ width: size, height: size }, markStyle]}>
        <Pulse progress={pulse} />
        <View style={[StyleSheet.absoluteFill]}>
          {PIECES.map((p) => <Piece key={p.key} spec={p} run={active} reduceMotion={reduceMotion} />)}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { backgroundColor: palette.header, alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  piece: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  ring: {
    position: 'absolute', top: '10%', left: '10%', width: '80%', height: '80%',
    borderRadius: 999, borderWidth: 2, borderColor: palette.primary,
  },
});
