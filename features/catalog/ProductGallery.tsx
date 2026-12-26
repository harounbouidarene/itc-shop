import { useState } from 'react';
import { FlatList, View, useWindowDimensions } from 'react-native';
import { SharedImage } from '@/components/ui';

interface Props { images: string[]; height: number; sharedTag?: string }

/** Paged gallery. Only the FIRST image carries the shared-element tag: that's the one the list card shows. */
export function ProductGallery({ images, height, sharedTag }: Props) {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);

  return (
    <View style={{ height, width }}>
      <FlatList
        data={images}
        keyExtractor={(uri) => uri}
        horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item, index: i }) => (
          <SharedImage tag={i === 0 ? sharedTag : undefined} source={item} style={{ width, height }} />
        )}
      />
      <View className="absolute bottom-10 w-full flex-row justify-center gap-1.5">
        {images.map((uri, i) => (
          <View key={uri} className={`h-1.5 rounded-full ${i === index ? 'w-5 bg-white' : 'w-1.5 bg-white/50'}`} />
        ))}
      </View>
    </View>
  );
}
