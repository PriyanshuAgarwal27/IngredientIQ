import React from 'react';
import { View, StyleSheet, FlatList, Image, TouchableOpacity, Alert } from 'react-native';
import { Text, useTheme, IconButton, Surface } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, ScanHistoryItem } from '../types';
import { useHistory } from '../contexts/HistoryContext';
import { RatingBadge } from '../components/RatingBadge';
import { Colors, Spacing, BorderRadius, FontSize } from '../constants/theme';
import { getRatingColor } from '../utils/nutritionColors';

type HistoryScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'History'>;

export const HistoryScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<HistoryScreenNavigationProp>();
  const { history, removeFromHistory, clearHistory, isLoaded } = useHistory();

  const handleItemPress = (item: ScanHistoryItem) => {
    navigation.navigate('Loading', { barcode: item.barcode });
  };

  const handleDeleteItem = (item: ScanHistoryItem) => {
    Alert.alert(
      'Delete Item',
      `Remove "${item.productName}" from history?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => removeFromHistory(item.id),
        },
      ]
    );
  };

  const handleClearAll = () => {
    if (history.length === 0) return;
    
    Alert.alert(
      'Clear All History',
      `Are you sure you want to remove all ${history.length} items?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: clearHistory,
        },
      ]
    );
  };

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderItem = ({ item }: { item: ScanHistoryItem }) => (
    <TouchableOpacity
      onPress={() => handleItemPress(item)}
      onLongPress={() => handleDeleteItem(item)}
      activeOpacity={0.7}
    >
      <Surface style={[styles.itemContainer, { backgroundColor: theme.colors.surface }]}>
        <View style={styles.itemContent}>
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={styles.itemImage} resizeMode="contain" />
          ) : (
            <View style={[styles.placeholderImage, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Text style={styles.placeholderText}>📷</Text>
            </View>
          )}
          
          <View style={styles.itemDetails}>
            <Text style={[styles.itemName, { color: theme.colors.onSurface }]} numberOfLines={1}>
              {item.productName}
            </Text>
            {item.brand && (
              <Text style={[styles.itemBrand, { color: theme.colors.onSurfaceVariant }]} numberOfLines={1}>
                {item.brand}
              </Text>
            )}
            <Text style={[styles.itemDate, { color: theme.colors.onSurfaceVariant }]}>
              {formatDate(item.timestamp)}
            </Text>
          </View>
          
          <View style={styles.itemRating}>
            <RatingBadge rating={item.rating} size="small" />
          </View>
        </View>
        
        <View style={[styles.verdictBadge, { backgroundColor: `${getRatingColor(item.rating)}15` }]}>
          <Text style={[styles.verdictText, { color: getRatingColor(item.rating) }]} numberOfLines={2}>
            {item.verdict}
          </Text>
        </View>
      </Surface>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={[styles.emptyTitle, { color: theme.colors.onBackground }]}>
        No Scan History
      </Text>
      <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
        Products you scan will appear here. Start by scanning a food product barcode!
      </Text>
      <TouchableOpacity
        style={[styles.scanButton, { backgroundColor: theme.colors.primary }]}
        onPress={() => navigation.navigate('Scanner')}
      >
        <Text style={styles.scanButtonText}>Start Scanning</Text>
      </TouchableOpacity>
    </View>
  );

  if (!isLoaded) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.onBackground }}>Loading history...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <IconButton icon="close" onPress={() => navigation.goBack()} />
        <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]}>
          Scan History
        </Text>
        {history.length > 0 ? (
          <IconButton icon="delete-sweep" onPress={handleClearAll} />
        ) : (
          <View style={{ width: 48 }} />
        )}
      </View>

      {history.length > 0 && (
        <View style={styles.statsContainer}>
          <Text style={[styles.statsText, { color: theme.colors.onSurfaceVariant }]}>
            {history.length} product{history.length !== 1 ? 's' : ''} scanned
          </Text>
        </View>
      )}

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: Spacing.sm,
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
  },
  statsContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  statsText: {
    fontSize: FontSize.sm,
  },
  listContent: {
    padding: Spacing.md,
    paddingBottom: 100,
  },
  itemContainer: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    elevation: 2,
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.gray100,
  },
  placeholderImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 24,
  },
  itemDetails: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  itemName: {
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  itemBrand: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  itemDate: {
    fontSize: FontSize.xs,
    marginTop: 4,
  },
  itemRating: {
    marginLeft: Spacing.sm,
  },
  verdictBadge: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  verdictText: {
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  separator: {
    height: Spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  emptyText: {
    fontSize: FontSize.md,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  scanButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.round,
  },
  scanButtonText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
});