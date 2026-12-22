import { Text, View } from 'react-native';
import { TrackBrandMark } from '@/components/brand/TrackBrandMark';

interface TrailEmptyStateProps {
  title: string;
  description: string;
}

export function TrailEmptyState({ title, description }: TrailEmptyStateProps) {
  return (
    <View className="items-center px-6 py-7">
      <TrackBrandMark size={48} />
      <Text className="mt-4 text-center text-base font-semibold text-ink dark:text-ink-dark">
        {title}
      </Text>
      <Text className="mt-2 max-w-xs text-center text-sm leading-5 text-muted dark:text-muted-dark">
        {description}
      </Text>
    </View>
  );
}
