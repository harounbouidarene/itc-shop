import { Image, type ImageProps } from 'expo-image';
import Animated from 'react-native-reanimated';

// expo-image gives us disk caching, blurhash placeholders and fade-in; wrapping it with createAnimatedComponent lets
// Reanimated attach `sharedTransitionTag`. Keeping this in ONE file means: if shared transitions misbehave on a
// given SDK, you swap the implementation here (e.g. to Animated.Image) and no screen changes.
const AnimatedImage = Animated.createAnimatedComponent(Image);

const BLURHASH = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

/**
 * Shared-element transition: two <SharedImage> with the SAME `tag` on different screens morph into each other
 * during navigation. Rules: tags must be unique among screens that are mounted at the same time (tab screens stay
 * mounted!) — so list cards use `${scope}-product-${id}` and the detail screen receives `scope` as a route param.
 * Requires the New Architecture + the ENABLE_SHARED_ELEMENT_TRANSITIONS flag in package.json ("reanimated" key).
 * If either is missing the tag is ignored and you simply get the normal screen transition.
 */
export function SharedImage({ tag, ...props }: ImageProps & { tag?: string }) {
  // Reanimated adds `sharedTransitionTag` at runtime to any animated component; its TS types only declare it on
  // Animated.View, so we pass it through an untyped bag. Behaviour is identical.
  const shared = { sharedTransitionTag: tag } as object;
  return (
    <AnimatedImage
      {...shared}
      placeholder={{ blurhash: BLURHASH }}
      contentFit="cover"
      transition={180}
      cachePolicy="memory-disk"
      {...props}
    />
  );
}
