# IngredientIQ - Specification Document

## 1. Project Overview

**Project Name:** IngredientIQ  
**Type:** Cross-platform Mobile Application (React Native with Expo)  
**Core Functionality:** A food product scanner app that scans barcodes, fetches nutritional data from Open Food Facts API, analyzes products using AI (Groq/Llama 3), and presents health ratings with detailed nutritional insights.

## 2. Technology Stack & Choices

### Framework & Language
- **Framework:** React Native with Expo (managed workflow)
- **Language:** TypeScript
- **Expo SDK:** Latest stable (SDK 52+)
- **Target Platforms:** iOS and Android

### Key Libraries/Dependencies
| Library | Purpose | Version |
|---------|---------|---------|
| expo | Core framework | ~52.x |
| expo-camera | Barcode scanning | ~16.x |
| expo-barcode-scanner | Legacy barcode support | N/A (deprecated) |
| react-native-chart-kit | Nutritional data visualization | ^6.12.0 |
| expo-secure-store | Secure API key storage | ~13.x |
| @react-navigation/native | Navigation framework | ^7.x |
| @react-navigation/native-stack | Stack navigator | ^7.x |
| @react-native-async-storage/async-storage | Local history storage | ^2.x |
| react-native-paper | Material Design UI components | ^5.x |
| axios | HTTP client | ^1.6.x |
| react-native-svg | Chart dependency | ^15.x |
| react-native-reanimated | Animations | ~3.x |
| expo-haptics | Haptic feedback | ~14.x |
| react-native-safe-area-context | Safe area handling | ^5.x |
| react-native-screens | Native screens | ^4.x |

### State Management
- **React Context API** with useReducer for global state
- Separate contexts for:
  - Settings (API key, model selection)
  - Scan History
  - Theme (dark/light mode)

### Architecture Pattern
- **Clean Architecture** with separation of concerns:
  - `/screens` - Screen components
  - `/components` - Reusable UI components
  - `/services` - API integrations (Open Food Facts, Groq)
  - `/contexts` - React Context providers
  - `/types` - TypeScript interfaces
  - `/utils` - Helper functions
  - `/constants` - App constants and theme

## 3. Feature List

### Core Features
1. **Barcode Scanning**
   - Camera-based EAN-13/UPC barcode scanning
   - Manual barcode entry fallback
   - Haptic feedback on successful scan

2. **Product Data Retrieval**
   - Open Food Facts API integration
   - Product name, brand, image extraction
   - Full ingredients list with additive highlighting
   - Nutritional values per 100g

3. **AI-Powered Analysis**
   - Groq API integration (Llama 3 8B / Mixtral)
   - Structured JSON response parsing
   - Health rating (1-10 scale)
   - Benefits and harms identification
   - Parameter context explanations

4. **Data Visualization**
   - Animated bar chart (react-native-chart-kit)
   - Color-coded values (green=good, red/orange=bad)
   - Per-100g and per-serving toggle

5. **Results Display**
   - Product image, name, brand
   - Large health rating badge
   - Verdict display
   - Expandable sections (Benefits, Harms, Parameters)
   - Ingredients list with additive highlights
   - Share functionality

6. **Settings Management**
   - Groq API key input (secure storage)
   - AI model selection
   - Clear scan history
   - Backend proxy URL (optional)

7. **Scan History**
   - Local storage with AsyncStorage
   - View previous scans
   - Re-scan from history

### UI/UX Features
- Dark/Light mode support
- Loading state indicators
- Error handling with retry mechanisms
- "Report inaccurate data" link to Open Food Facts

## 4. UI/UX Design Direction

### Overall Visual Style
- **Material Design 3** principles with modern, clean aesthetics
- Card-based layouts with subtle shadows
- Rounded corners (12px radius)
- Smooth animations for transitions and data loading

### Color Scheme
- **Primary:** Deep teal (#00897B) - health and freshness
- **Secondary:** Amber (#FFB300) - attention and warmth
- **Success/Benefits:** Green (#4CAF50)
- **Warning/Harms:** Red-Orange (#FF5722)
- **Background Light:** #F5F5F5
- **Background Dark:** #121212
- **Surface Light:** #FFFFFF
- **Surface Dark:** #1E1E1E

### Typography
- **Headings:** System font, bold, large
- **Body:** System font, regular
- **Labels:** Medium weight, smaller size
- **Rating:** Extra-large, bold

### Layout Approach
- **Navigation:** Stack navigator with modal for settings
- **Scanner Screen:** Full camera viewfinder with overlay
- **Result Screen:** Scrollable single-page with sections
- **Settings Screen:** Modal presentation
- **History Screen:** List view with product thumbnails

### Key UI Components
- Circular rating badge with gradient
- Expandable accordion sections
- Color-coded nutritional bar charts
- Checkmark/warning icons for benefits/harms
- Floating action buttons for sharing

## 5. API Endpoints

### Open Food Facts API
- **Base URL:** https://world.openfoodfacts.org/api/v2/product/
- **Endpoint:** `/{barcode}.json`
- **No authentication required**

### Groq API
- **Base URL:** https://api.groq.com/openai/v1/chat/completions
- **Model:** llama-3.1-8b-instant or mixtral-8x7b-32768
- **Authentication:** Bearer token (user-provided API key)

## 6. Security Considerations

- API keys stored securely using expo-secure-store
- HTTPS for all network calls
- Input validation and sanitization
- No hardcoded credentials in codebase
- Optional backend proxy support for production

## 7. File Structure

```
IngredientIQ/
├── App.tsx
├── app.json
├── package.json
├── tsconfig.json
├── babel.config.js
├── src/
│   ├── components/
│   │   ├── BarChart.tsx
│   │   ├── ExpandableSection.tsx
│   │   ├── IngredientItem.tsx
│   │   ├── LoadingSpinner.tsx
│   │   ├── RatingBadge.tsx
│   │   └── ShareButton.tsx
│   ├── screens/
│   │   ├── SplashScreen.tsx
│   │   ├── ScannerScreen.tsx
│   │   ├── LoadingScreen.tsx
│   │   ├── ResultScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── HistoryScreen.tsx
│   ├── services/
│   │   ├── openFoodFacts.ts
│   │   └── groqAnalysis.ts
│   ├── contexts/
│   │   ├── SettingsContext.tsx
│   │   ├── HistoryContext.tsx
│   │   └── ThemeContext.tsx
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── aiResponseParser.ts
│   │   ├── nutritionColors.ts
│   │   └── shareUtils.ts
│   ├── constants/
│   │   ├── theme.ts
│   │   └── nutritionThresholds.ts
│   └── navigation/
│       └── AppNavigator.tsx
├── __tests__/
│   └── aiResponseParser.test.ts
└── README.md
```