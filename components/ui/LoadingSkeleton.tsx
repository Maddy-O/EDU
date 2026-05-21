import React, { useEffect, useRef } from 'react';
import { Animated, View, ViewStyle } from 'react-native';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 16, borderRadius = 8, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ width: width as number, height, borderRadius, backgroundColor: '#E5E7EB', opacity }, style]}
    />
  );
}

export function CardSkeleton() {
  return (
    <View className="bg-card rounded-2xl p-4 mb-4">
      <Skeleton height={20} width="60%" style={{ marginBottom: 10 }} />
      <Skeleton height={14} width="80%" style={{ marginBottom: 8 }} />
      <Skeleton height={14} width="50%" />
    </View>
  );
}
