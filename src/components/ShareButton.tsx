import React from 'react';
import { StyleSheet } from 'react-native';
import { Button, useTheme } from 'react-native-paper';
import { shareProductAnalysis } from '../utils/shareUtils';
import { AIAnalysis, Product } from '../types';
import { Spacing } from '../constants/theme';

interface ShareButtonProps {
  product: Product;
  analysis: AIAnalysis;
  disabled?: boolean;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  product,
  analysis,
  disabled = false,
}) => {
  const theme = useTheme();

  const handleShare = async () => {
    await shareProductAnalysis(
      product.product_name,
      product.brands,
      product.code,
      analysis
    );
  };

  return (
    <Button
      mode="contained"
      icon="share-variant"
      onPress={handleShare}
      disabled={disabled}
      style={styles.button}
      contentStyle={styles.buttonContent}
      buttonColor={theme.colors.secondary}
      textColor={theme.colors.onSecondary}
    >
      Share Analysis
    </Button>
  );
};

const styles = StyleSheet.create({
  button: {
    marginVertical: Spacing.md,
  },
  buttonContent: {
    paddingVertical: Spacing.xs,
  },
});