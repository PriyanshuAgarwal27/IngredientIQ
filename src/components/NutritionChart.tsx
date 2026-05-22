import React, { useMemo } from 'react';
import { View, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { BarChart } from 'react-native-chart-kit';
import { Product } from '../types';
import { getNutritionValueColor, getNutritionLabel } from '../utils/nutritionColors';
import { Colors, Spacing, BorderRadius } from '../constants/theme';

const screenWidth = Dimensions.get('window').width;

interface NutritionChartProps {
  product: Product;
  isPerServing?: boolean;
}

export const NutritionChart: React.FC<NutritionChartProps> = ({
  product,
  isPerServing = false,
}) => {
  const theme = useTheme();
  const isDark = theme.dark;

  const chartData = useMemo(() => {
    const nutriments = product.nutriments;
    const suffix = isPerServing ? '_serving' : '_100g';
    
    // Define which nutrients to display
    const nutrients: { key: string; label: string; max?: number }[] = [
      { key: `energy_kcal${suffix}`, label: 'Energy' },
      { key: `fat${suffix}`, label: 'Fat' },
      { key: `saturated_fat${suffix}`, label: 'Sat. Fat', max: 20 },
      { key: `carbohydrates${suffix}`, label: 'Carbs' },
      { key: `sugars${suffix}`, label: 'Sugars', max: 30 },
      { key: `fiber${suffix}`, label: 'Fibre', max: 15 },
      { key: `proteins${suffix}`, label: 'Protein', max: 40 },
    ];

    const labels: string[] = [];
    const data: number[] = [];
    const colors: string[] = [];

    nutrients.forEach(({ key, label, max }) => {
      const value = nutriments[key as keyof typeof nutriments] as number | undefined;
      if (value !== undefined && value !== null && value >= 0) {
        labels.push(label);
        data.push(Math.min(value, max || value * 1.5));
        colors.push(getNutritionValueColor(key.replace(suffix, '_100g'), value));
      }
    });

    return { labels, data, colors };
  }, [product, isPerServing]);

  if (chartData.data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
          No nutritional data available
        </Text>
      </View>
    );
  }

  const chartConfig = {
    backgroundColor: theme.colors.surface,
    backgroundGradientFrom: theme.colors.surface,
    backgroundGradientTo: theme.colors.surface,
    decimalPlaces: 1,
    color: (opacity = 1) => (isDark ? `rgba(255, 255, 255, ${opacity})` : `rgba(0, 0, 0, ${opacity})`),
    labelColor: () => theme.colors.onSurface,
    style: {
      borderRadius: BorderRadius.lg,
    },
    barPercentage: 0.7,
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: theme.colors.outline,
      strokeWidth: 1,
    },
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.onSurface }]}>
        Nutritional Values {isPerServing ? 'per Serving' : 'per 100g'}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <BarChart
          data={{
            labels: chartData.labels,
            datasets: [{ data: chartData.data }],
          }}
          width={Math.max(screenWidth - Spacing.lg * 2, chartData.labels.length * 60)}
          height={220}
          yAxisSuffix=""
          yAxisLabel=""
          chartConfig={chartConfig}
          style={styles.chart}
          showValuesOnTopOfBars
          fromZero
          withInnerLines
        />
      </ScrollView>
      <View style={styles.legendContainer}>
        <Text style={[styles.legendTitle, { color: theme.colors.onSurfaceVariant }]}>
          Legend:
        </Text>
        <View style={styles.legendItems}>
          <LegendItem color={Colors.success} label="Low (Good)" />
          <LegendItem color={Colors.successLight} label="Moderate" />
          <LegendItem color={Colors.warning} label="Caution" />
          <LegendItem color={Colors.error} label="High (Limit)" />
        </View>
      </View>
    </View>
  );
};

interface LegendItemProps {
  color: string;
  label: string;
}

const LegendItem: React.FC<LegendItemProps> = ({ color, label }) => {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendColor, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.md,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  chart: {
    marginHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  emptyContainer: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  legendContainer: {
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.sm,
  },
  legendTitle: {
    fontSize: 12,
    marginBottom: Spacing.xs,
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: Spacing.md,
    marginBottom: Spacing.xs,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
    marginRight: Spacing.xs,
  },
  legendLabel: {
    fontSize: 11,
  },
});