import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { Text, useTheme, IconButton, Button, TextInput, Surface } from 'react-native-paper';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { RootStackParamList } from '../types';
import { useSettings } from '../contexts/SettingsContext';
import { Colors, Spacing, BorderRadius, FontSize } from '../constants/theme';

type ScannerScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Scanner'>;

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const ScannerScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<ScannerScreenNavigationProp>();
  const { hasApiKey } = useSettings();
  
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleBarCodeScanned = async (result: BarcodeScanningResult) => {
    if (isProcessing || scanned) return;
    
    const { data } = result;
    setIsProcessing(true);
    
    // Provide haptic feedback on successful scan
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    setScanned(true);
    navigateToLoading(data);
  };

  const navigateToLoading = (barcode: string) => {
    navigation.navigate('Loading', { barcode });
  };

  const handleManualSubmit = () => {
    const barcode = manualBarcode.trim().replace(/\s+/g, '');
    if (barcode.length < 8) {
      Alert.alert('Invalid Barcode', 'Please enter a valid barcode (at least 8 digits)');
      return;
    }
    setShowManualInput(false);
    navigateToLoading(barcode);
  };

  const handleRescan = () => {
    setScanned(false);
    setIsProcessing(false);
  };

  const openSettings = () => {
    navigation.navigate('Settings');
  };

  const openHistory = () => {
    navigation.navigate('History');
  };

  // Permission handling
  if (!permission) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.onBackground }}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: theme.colors.background }]}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionIcon}>📷</Text>
          <Text style={[styles.permissionTitle, { color: theme.colors.onBackground }]}>
            Camera Permission Required
          </Text>
          <Text style={[styles.permissionText, { color: theme.colors.onSurfaceVariant }]}>
            IngredientIQ needs camera access to scan product barcodes. You can also enter barcodes manually.
          </Text>
          <View style={styles.permissionButtons}>
            <Button mode="contained" onPress={requestPermission} style={styles.button}>
              Grant Permission
            </Button>
            <Button
              mode="outlined"
              onPress={() => setShowManualInput(true)}
              style={styles.button}
            >
              Enter Manually
            </Button>
          </View>
        </View>
      </View>
    );
  }

  if (showManualInput) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.header}>
          <IconButton icon="close" onPress={() => setShowManualInput(false)} />
          <Text style={[styles.headerTitle, { color: theme.colors.onBackground }]}>
            Enter Barcode
          </Text>
          <View style={{ width: 48 }} />
        </View>
        
        <View style={styles.manualInputContainer}>
          <Surface style={[styles.inputSurface, { backgroundColor: theme.colors.surface }]}>
            <TextInput
              mode="outlined"
              label="Barcode Number"
              value={manualBarcode}
              onChangeText={setManualBarcode}
              keyboardType="numeric"
              placeholder="e.g., 5000159484697"
              autoFocus
              style={styles.textInput}
              left={<TextInput.Icon icon="barcode" />}
            />
            <Text style={[styles.helperText, { color: theme.colors.onSurfaceVariant }]}>
              Enter the barcode number found on the product packaging
            </Text>
            <Button
              mode="contained"
              onPress={handleManualSubmit}
              disabled={manualBarcode.trim().length < 8}
              style={styles.submitButton}
            >
              Analyze Product
            </Button>
          </Surface>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      >
        {/* Overlay */}
        <View style={styles.overlay}>
          {/* Top bar */}
          <View style={styles.topBar}>
            <IconButton
              icon="history"
              iconColor={Colors.white}
              size={28}
              onPress={openHistory}
            />
            <Text style={styles.title}>Scan Barcode</Text>
            <IconButton
              icon="cog"
              iconColor={Colors.white}
              size={28}
              onPress={openSettings}
            />
          </View>

          {/* Scanning frame */}
          <View style={styles.scanArea}>
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <Text style={styles.scanHint}>
              {scanned ? 'Processing...' : 'Position barcode within frame'}
            </Text>
          </View>

          {/* Bottom controls */}
          <View style={styles.bottomControls}>
            {!hasApiKey && (
              <TouchableOpacity
                style={[styles.warningBanner, { backgroundColor: `${Colors.warning}CC` }]}
                onPress={openSettings}
              >
                <Text style={styles.warningText}>
                  ⚠️ Set your Groq API key in Settings to enable AI analysis
                </Text>
              </TouchableOpacity>
            )}
            
            <View style={styles.actionButtons}>
              <Button
                mode="contained"
                icon="keyboard"
                onPress={() => setShowManualInput(true)}
                style={styles.manualButton}
                buttonColor={theme.colors.surface}
                textColor={theme.colors.onSurface}
              >
                Enter Manually
              </Button>
              
              {scanned && (
                <Button
                  mode="contained"
                  icon="refresh"
                  onPress={handleRescan}
                  style={styles.rescanButton}
                >
                  Scan Again
                </Button>
              )}
            </View>
          </View>
        </View>
      </CameraView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: Spacing.md,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    color: Colors.white,
  },
  scanArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 280,
    height: 180,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: Colors.white,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 12,
  },
  scanHint: {
    marginTop: Spacing.lg,
    fontSize: FontSize.md,
    color: Colors.white,
    textAlign: 'center',
  },
  bottomControls: {
    paddingBottom: 50,
    paddingHorizontal: Spacing.lg,
  },
  warningBanner: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  warningText: {
    color: Colors.white,
    fontSize: FontSize.sm,
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  manualButton: {
    flex: 1,
  },
  rescanButton: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  permissionContainer: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  permissionIcon: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  permissionTitle: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: FontSize.md,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  permissionButtons: {
    width: '100%',
    gap: Spacing.md,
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
  manualInputContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  inputSurface: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    elevation: 4,
  },
  textInput: {
    marginBottom: Spacing.sm,
  },
  helperText: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.lg,
  },
  submitButton: {
    marginTop: Spacing.sm,
  },
  button: {
    marginVertical: Spacing.xs,
  },
});