import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { getRatingColor, getRatingBackgroundColor, getRatingLabel } from '../utils/nutritionColors';
import { BorderRadius, Spacing, FontSize } from '../constants/theme';

interface RatingBadgeProps {
  rating: number;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
}

export const RatingBadge: React.FC<RatingBadgeProps> = ({
  rating,
  size = 'medium',
  showLabel = false,
}) => {
  const theme = useTheme();
  const ratingColor = getRatingColor(rating);
  const backgroundColor = getRatingBackgroundColor(rating);
  const label = getRatingLabel(rating);

  const sizeStyles = {
    small: {
      badge: { width: 50, height: 50, borderRadius: 25 },
      text: { fontSize: FontSize.lg, fontWeight: '700' as const },
    },
    medium: {
      badge: { width: 80, height: 80, borderRadius: 40 },
      text: { fontSize: FontSize.xxl, fontWeight: '700' as const },
    },
    large: {
      badge: { width: 120, height: 120, borderRadius: 60 },
      text: { fontSize: FontSize.display, fontWeight: '700' as const },
    },
  };

  const currentSize = sizeStyles[size];

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.badge,
          currentSize.badge,
          {
            backgroundColor,
            borderColor: ratingColor,
          },
        ]}
      >
        <Text style={[styles.ratingText, currentSize.text, { color: ratingColor }]}>
          {rating}
        </Text>
        <Text style={[styles.maxText, { color: ratingColor }]}>/10</Text>
      </View>
      {showLabel && (
        <View style={[styles.labelContainer, { backgroundColor }]}>
          <Text style={[styles.labelText, { color: ratingColor }]}>{label}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  badge: {
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  ratingText: {
    fontWeight: '700',
  },
  maxText: {
    fontSize: FontSize.md,
    marginTop: Spacing.xs,
  },
  labelContainer: {
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
  },
  labelText: {
    fontSize: FontSize.md,
    fontWeight: '600',
  },
});