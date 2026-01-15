# RouteGuide Mobile - React Native App

![React Native](https://img.shields.io/badge/React%20Native-0.72-blue)
![Expo](https://img.shields.io/badge/Expo-SDK%2054-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)

## 📱 Overview

This is the **React Native mobile version** of RouteGuide, an accessible navigation application designed for people with visual impairments, elderly users, and mobility-challenged individuals.

## ✨ Features Implemented

### Core Services
- ✅ **Audio Engine** - Text-to-Speech with priority-based queue (expo-speech)
- ✅ **Navigation Engine** - GPS tracking and turn-by-turn guidance (expo-location)
- ✅ **Sensor Fusion** - Step detection, slope detection, fall detection (expo-sensors)
- ✅ **Storage Manager** - AsyncStorage for preferences and favorites
- ✅ **Configuration System** - All 14 hazard types configured

### Accessibility
- ✅ Large touch targets (60pt minimum)
- ✅ Screen reader support (accessibilityLabel on all elements)
- ✅ High contrast dark theme
- ✅ Haptic feedback ready (expo-haptics)
- ✅ Voice-first design

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- iOS: macOS with Xcode 12+
- Android: Android Studio with SDK 29+

### Installation

```bash
# Navigate to project directory
cd RouteGuide-Mobile

# Install dependencies (if not already done)
npm install

# Start Expo development server
npx expo start
```

### Running on Devices

#### iOS Simulator
```bash
npx expo run:ios
```

#### Android Emulator
```bash
npx expo run:android
```

#### Physical Device
1. Install **Expo Go** app from App Store / Play Store
2. Scan QR code from terminal
3. App will load on your device

## 📁 Project Structure

```
RouteGuide-Mobile/
├── App.tsx                     # Main app component
├── app.json                    # Expo configuration
├── src/
│   ├── services/
│   │   ├── AudioEngine.ts      # TTS & audio queue
│   │   ├── NavigationEngine.ts # GPS & routing
│   │   └── SensorFusion.ts     # Motion sensors
│   ├── utils/
│   │   ├── config.ts           # Constants & messages
│   │   └── storage.ts          # AsyncStorage wrapper
│   ├── types/
│   │   └── index.ts            # TypeScript types
│   └── theme/
│       └── colors.ts           # Theme & styling
```

## 🎯 Core Services

### Audio Engine
- Priority-based TTS queue
- Hazard alerts interrupt navigation
- Adjustable speech rate & volume
- 14 hazard types with unique messages

### Navigation Engine
- Real-time GPS tracking
- Simulated turn-by-turn routing
- Distance & ETA calculations
- Route history storage

### Sensor Fusion
- Accelerometer for step detection
- Gyroscope for slope detection
- Fall detection for safety
- Walking speed estimation

## 🔧 Configuration

### Permissions

The app requires the following permissions (configured in `app.json`):

**iOS**:
- Location (When In Use & Always)
- Camera
- Microphone
- Motion Sensors

**Android**:
- ACCESS_FINE_LOCATION
- ACCESS_BACKGROUND_LOCATION
- CAMERA
- RECORD_AUDIO
- VIBRATE

### Testing Features

The demo app includes test buttons for:
1. **Start Navigation Demo** - Simulates turn-by-turn navigation
2. **Test Audio System** - Verifies TTS is working
3. **Test Vehicle Approaching Alert** - Demonstrates critical hazard alert

## 📱 Building for Production

### iOS

```bash
# Install EAS CLI
npm install -g eas-cli

# Build for iOS
eas build --platform ios

# Submit to App Store
eas submit --platform ios
```

### Android

```bash
# Build APK
eas build --platform android --profile preview

# Build AAB for Play Store
eas build --platform android

# Submit to Play Store
eas submit --platform android
```

## 🎨 Customization

### Modify Voice Messages

Edit `src/utils/config.ts`:

```typescript
export const VOICE_MESSAGES = {
  HAZARDS: {
    vehicle_approaching: 'Your custom message here',
    // ... other hazards
  }
};
```

### Adjust Theme Colors

Edit `src/theme/colors.ts`:

```typescript
export const colors = {
  primary: '#4a90e2',  // Change to your brand color
  // ... other colors
};
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] Audio announces "RouteGuide ready" on launch
- [ ] Navigation demo starts and provides turn-by-turn guidance
- [ ] Vehicle approaching alert triggers with critical priority
- [ ] Sensor fusion detects steps when device moves
- [ ] Location permission requested on first launch
- [ ] All buttons have minimum 60pt touch targets
- [ ] Screen reader announces all elements

## 🔄 Differences from Web Version

| Feature | Web Version | React Native Version |
|---------|-------------|---------------------|
| TTS | Web Speech API | expo-speech |
| Location | navigator.geolocation | expo-location |
| Sensors | DeviceMotion API | expo-sensors |
| Storage | localStorage | AsyncStorage |
| Camera | MediaDevices API | expo-camera |

## 🚧 Known Limitations

- **Speech Recognition**: Not implemented (requires native module)
- **Camera ML**: Placeholder only (requires TensorFlow Lite)
- **Offline Maps**: Structure in place, not implemented
- **Background Navigation**: Requires additional configuration

## 📈 Next Steps

To complete the full app:

1. **Add Screens**: Create WelcomeScreen, DestinationScreen, NavigationScreen, SettingsScreen
2. **Navigation Stack**: Implement React Navigation
3. **State Management**: Add Context API or Redux
4. **Camera Integration**: Add expo-camera for hazard detection
5. **Voice Commands**: Implement speech recognition (iOS only with Expo)
6. **UI Components**: Build reusable Button, HazardAlert, StatusBar components

## 📄 License

This project is provided as-is for educational and demonstration purposes.

## 🙏 Acknowledgments

Built with:
- React Native & Expo
- expo-speech for TTS
- expo-location for GPS
- expo-sensors for motion detection
- TypeScript for type safety

---

**For the web version**, see the parent `RouteGuide` directory.

**Questions?** Refer to [Expo Documentation](https://docs.expo.dev/)
