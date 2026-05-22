import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, LayoutAnimation, Platform, UIManager } from 'react-native';
import { Text, useTheme, Icon } from 'react-native-paper';
import { Spacing, BorderRadius } from '../constants/theme';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface ExpandableSectionProps {
  title: string;
  icon?: string;
  iconColor?: string;
  children: React.ReactNode;
  initiallyExpanded?: boolean;
  badge?: string | number;
  badgeColor?: string;
}

export const ExpandableSection: React.FC<ExpandableSectionProps> = ({
  title,
  icon,
  iconColor,
  children,
  initiallyExpanded = false,
  badge,
  badgeColor,
}) => {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(initiallyExpanded);

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(!expanded);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <TouchableOpacity
        style={styles.header}
        onPress={toggleExpand}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          {icon && (
            <View style={styles.iconContainer}>
              <Icon
                source={icon}
                size={24}
                color={iconColor || theme.colors.primary}
              />
            </View>
          )}
          <Text style={[styles.title, { color: theme.colors.onSurface }]}>
            {title}
          </Text>
        </View>
        <View style={styles.headerRight}>
          {badge !== undefined && (
            <View
              style={[
                styles.badge,
                { backgroundColor: badgeColor || theme.colors.primaryContainer },
              ]}
            >
              <Text style={[styles.badgeText, { color: theme.colors.onPrimaryContainer }]}>
                {badge}
              </Text>
            </View>
          )}
          <Icon
            source={expanded ? 'chevron-up' : 'chevron-down'}
            size={24}
            color={theme.colors.onSurfaceVariant}
          />
        </View>
      </TouchableOpacity>
      {expanded && (
        <View style={styles.content}>
          {children}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    marginVertical: Spacing.xs,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    marginRight: Spacing.sm,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    marginRight: Spacing.sm,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
});