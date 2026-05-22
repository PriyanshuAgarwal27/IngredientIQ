import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme, Chip } from 'react-native-paper';
import { Colors, Spacing, BorderRadius } from '../constants/theme';
import { getAdditiveLevel } from '../constants/nutritionThresholds';

interface IngredientItemProps {
  ingredient: string;
  index: number;
}

export const IngredientItem: React.FC<IngredientItemProps> = ({
  ingredient,
  index,
}) => {
  const theme = useTheme();
  
  // Check if this ingredient contains an additive code (e.g., E102, e320)
  const additiveMatch = ingredient.match(/[eE]\d{3}[a-z]?/);
  const additiveCode = additiveMatch ? additiveMatch[0].toUpperCase() : null;
  const additiveLevel = additiveCode ? getAdditiveLevel(additiveCode) : null;

  const getAdditiveInfo = () => {
    if (!additiveLevel || additiveLevel === 'unknown') return null;

    switch (additiveLevel) {
      case 'harmful':
        return {
          color: Colors.error,
          backgroundColor: `${Colors.error}20`,
          icon: 'alert-circle',
          label: 'Concern',
        };
      case 'moderate':
        return {
          color: Colors.warning,
          backgroundColor: `${Colors.warning}20`,
          icon: 'information',
          label: 'Moderate',
        };
      default:
        return null;
    }
  };

  const additiveInfo = getAdditiveInfo();

  return (
    <View style={styles.container}>
      <View style={[styles.bulletContainer, { backgroundColor: theme.colors.primaryContainer }]}>
        <Text style={[styles.bulletText, { color: theme.colors.primary }]}>
          {index + 1}
        </Text>
      </View>
      <View style={styles.content}>
        <Text style={[styles.ingredientText, { color: theme.colors.onSurface }]}>
          {ingredient}
        </Text>
        {additiveCode && (
          <View style={styles.additiveRow}>
            <Chip
              style={[
                styles.additiveChip,
                { backgroundColor: additiveInfo?.backgroundColor || `${Colors.gray500}20` },
              ]}
              textStyle={[
                styles.additiveChipText,
                { color: additiveInfo?.color || Colors.gray500 },
              ]}
            >
              {additiveCode}
            </Chip>
            {additiveInfo && (
              <Text style={[styles.additiveWarning, { color: additiveInfo?.color }]}>
                {additiveInfo.label}
              </Text>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

interface IngredientsListProps {
  ingredients: string;
  additives?: string[];
}

export const IngredientsList: React.FC<IngredientsListProps> = ({
  ingredients,
  additives = [],
}) => {
  const theme = useTheme();

  if (!ingredients) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
          No ingredients information available
        </Text>
      </View>
    );
  }

  // Split ingredients by common separators
  const ingredientList = ingredients
    .split(/[,;]/)
    .map((item) => item.trim())
    .filter((item) => item.length > 2); // Filter out very short items (likely artifacts)

  // Check for harmful additives in the whole text
  const hasHarmfulAdditives = additives.some((add) => {
    const normalizedAdd = add.toLowerCase();
    return ingredients.toLowerCase().includes(normalizedAdd);
  });

  return (
    <View style={styles.listContainer}>
      {hasHarmfulAdditives && (
        <View style={[styles.warningBanner, { backgroundColor: `${Colors.error}15` }]}>
          <Text style={styles.warningText}>
            ⚠️ This product contains additives that may have health concerns
          </Text>
        </View>
      )}
      {ingredientList.map((ingredient, index) => (
        <IngredientItem key={`${ingredient}-${index}`} ingredient={ingredient} index={index} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.gray300,
  },
  bulletContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  bulletText: {
    fontSize: 11,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  ingredientText: {
    fontSize: 14,
    lineHeight: 20,
  },
  additiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  additiveChip: {
    height: 22,
  },
  additiveChipText: {
    fontSize: 10,
    fontWeight: '600',
  },
  additiveWarning: {
    fontSize: 11,
    marginLeft: Spacing.xs,
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: Spacing.md,
  },
  emptyContainer: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  warningBanner: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  warningText: {
    fontSize: 12,
    color: Colors.error,
    fontWeight: '500',
  },
});