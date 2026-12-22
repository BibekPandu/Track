import { View } from 'react-native';

interface TrackBrandMarkProps {
  size?: number;
}

export function TrackBrandMark({ size = 40 }: TrackBrandMarkProps) {
  const dotSize = size * 0.18;

  return (
    <View
      accessible={false}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        backgroundColor: '#163832',
      }}
    >
      <View
        style={{
          position: 'absolute',
          left: size * 0.17,
          top: size * 0.49,
          width: size * 0.68,
          height: Math.max(1.5, size * 0.045),
          borderRadius: size,
          backgroundColor: '#DAF1DE',
          transform: [{ rotate: '-37deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: size * 0.12,
          bottom: size * 0.15,
          width: dotSize,
          height: dotSize,
          borderRadius: dotSize / 2,
          borderWidth: Math.max(1.5, size * 0.04),
          borderColor: '#DAF1DE',
          backgroundColor: '#163832',
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: size * 0.12,
          top: size * 0.12,
          width: dotSize,
          height: dotSize,
          borderRadius: dotSize / 2,
          borderWidth: Math.max(1.5, size * 0.04),
          borderColor: '#DAF1DE',
          backgroundColor: '#163832',
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: size * 0.5,
          top: size * 0.15,
          width: Math.max(1.5, size * 0.04),
          height: size * 0.12,
          borderRadius: size,
          backgroundColor: '#DAF1DE',
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: size * 0.5,
          bottom: size * 0.14,
          width: Math.max(1.5, size * 0.04),
          height: size * 0.16,
          borderRadius: size,
          backgroundColor: '#DAF1DE',
        }}
      />
    </View>
  );
}
