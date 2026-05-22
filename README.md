# IngredientIQ

A cross-platform mobile app that scans packaged food barcodes, fetches product data from Open Food Facts, analyzes it using AI (Groq/Llama 3), and presents nutritional insights with a health rating.

![IngredientIQ](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-green.svg)
![License](https://img.shields.io/badge/license-MIT-orange.svg)

## 📱 Features

- **📷 Barcode Scanning** - Use your camera to scan product barcodes (EAN-13, UPC)
- **🔍 Product Lookup** - Fetches data from Open Food Facts database
- **🧠 AI-Powered Analysis** - Health rating (1-10) with detailed nutritional insights
- **📊 Data Visualization** - Animated bar charts of nutritional values
- **✅/⚠️ Benefits & Concerns** - Clear identification of health impacts
- **📝 Ingredient Analysis** - Highlights potentially harmful additives
- **🔄 Scan History** - Track previously scanned products
- **🌙 Dark Mode** - Automatic theme switching
- **📤 Share Results** - Share analysis with friends

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React Native + Expo |
| Language | TypeScript |
| Barcode Scanning | expo-camera |
| Charts | react-native-chart-kit |
| Secure Storage | expo-secure-store |
| Navigation | React Navigation |
| UI Components | React Native Paper |
| State Management | React Context |
| AI API | Groq Cloud API (Llama 3) |
| Product Data | Open Food Facts API |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app (for testing on mobile)
- Apple Developer account (for iOS build)
- Google Play Developer account (for Android build)
- Groq API key (free at [console.groq.com](https://console.groq.com))

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd IngredientIQ
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   - Copy `.env.example` to `.env` (if available)
   - Get your Groq API key from [console.groq.com/keys](https://console.groq.com/keys)
   - Enter the API key in the app's Settings screen

4. **Start development server**
   ```bash
   npm start
   # or
   npx expo start
   ```

5. **Run on device/simulator**
   - Scan QR code with Expo Go (Android/iOS)
   - Press `i` for iOS simulator
   - Press `a` for Android emulator

### Building for Production

#### iOS (App Store)

1. **Configure Apple Developer account**
   ```bash
   eas credentials --platform ios
   ```

2. **Build for iOS**
   ```bash
   eas build --platform ios --profile production
   ```

3. **Submit to App Store**
   ```bash
   eas submit --platform ios --latest
   ```

#### Android (Play Store)

1. **Configure Google Play**
   - Create account at [play.google.com/console](https://play.google.com/console)
   - Create app in Play Console
   - Set up API access (if needed)

2. **Build for Android**
   ```bash
   eas build --platform android --profile production
   ```

3. **Submit to Play Store**
   ```bash
   eas submit --platform android --latest
   ```

## 📁 Project Structure

```
IngredientIQ/
├── App.tsx                 # App entry point
├── app.json                # Expo configuration
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── BarChart.tsx
│   │   ├── ExpandableSection.tsx
│   │   ├── IngredientItem.tsx
│   │   ├── LoadingSpinner.tsx
│   │   ├── NutritionChart.tsx
│   │   ├── RatingBadge.tsx
│   │   └── ShareButton.tsx
│   ├── screens/            # Screen components
│   │   ├── SplashScreen.tsx
│   │   ├── ScannerScreen.tsx
│   │   ├── LoadingScreen.tsx
│   │   ├── ResultScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── HistoryScreen.tsx
│   ├── services/           # API integrations
│   │   ├── openFoodFacts.ts
│   │   └── groqAnalysis.ts
│   ├── contexts/           # React Context providers
│   │   ├── SettingsContext.tsx
│   │   ├── HistoryContext.tsx
│   │   └── ThemeContext.tsx
│   ├── types/              # TypeScript definitions
│   │   └── index.ts
│   ├── utils/              # Helper functions
│   │   ├── aiResponseParser.ts
│   │   ├── nutritionColors.ts
│   │   └── shareUtils.ts
│   ├── constants/           # App constants
│   │   ├── theme.ts
│   │   └── nutritionThresholds.ts
│   └── navigation/         # Navigation setup
│       └── AppNavigator.tsx
├── __tests__/              # Unit tests
│   └── aiResponseParser.test.ts
└── README.md
```

## 🔒 Security

### API Key Handling

- Groq API keys are stored securely on-device using `expo-secure-store`
- Keys are never committed to the codebase
- All API calls use HTTPS

### Production Recommendation

For production apps, we recommend using a serverless proxy (e.g., Vercel Edge Functions) to avoid exposing the API key on the client:

1. Create a serverless function that accepts product data
2. The function adds the API key and calls Groq
3. Configure the proxy URL in app Settings

## 🎨 AI Prompt

The app uses a carefully crafted prompt to ensure reliable JSON responses:

```
You are a nutrition expert. Analyze the following product details and return ONLY a valid JSON object with the exact schema:
{
"overall_rating": <number 1-10 based on overall health assessment>,
"verdict": "<short one-sentence verdict like 'Healthy daily choice' or 'Eat in moderation' or 'Limit intake'>,
"benefits": ["<benefit1 in plain text>", ...],
"harms": ["<harm1 in plain text>", ...],
"parameter_context": {
"sugar": "<explanation of sugar content and health impact>",
"saturated_fat": "<explanation of saturated fat content and health impact>",
...
}
```

## 📋 Privacy & Compliance

- **Data Collection**: The app does not collect personal data
- **Storage**: Only the user's API key is stored locally (securely)
- **Third-party APIs**: Uses Open Food Facts and Groq APIs
- **Camera Usage**: Required only for barcode scanning
- **Privacy Policy**: A privacy policy URL is required for store submission

### Recommended Privacy Policy

Create a free privacy policy page (e.g., using GitHub Pages) that includes:
- What data the app accesses (camera only)
- What data is sent to third parties (product barcodes to Open Food Facts, nutritional data to Groq)
- That no personal data is collected or stored externally

## 🐛 Troubleshooting

### Camera not working
- Ensure camera permission is granted
- Check if running on a physical device (camera not available on simulators)

### API errors
- Verify Groq API key is correct
- Check internet connection
- Ensure API key has remaining quota

### Build failures
- Run `expo doctor` to check for issues
- Clear cache with `npx expo start --clear`

## 📄 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- [Open Food Facts](https://world.openfoodfacts.org) - Product database
- [Groq](https://console.groq.com) - AI inference API
- [Expo](https://expo.dev) - React Native framework
- [React Native Paper](https://reactnativepaper.com) - Material Design components