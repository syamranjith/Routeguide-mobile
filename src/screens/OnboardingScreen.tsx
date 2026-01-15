// Onboarding Screen Component
import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions, AccessibilityInfo } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, typography, borderRadius } from '../theme/colors';
import { audioEngine } from '../services/AudioEngine';
import { storage } from '../utils/storage';
import Button from '../components/Button';

const { width } = Dimensions.get('window');

interface OnboardingScreenProps {
    navigation: any;
}

const slides = [
    {
        id: 1,
        icon: '🧭',
        title: 'Welcome to RouteGuide',
        description: 'Your audio-first navigation companion for safe, independent mobility.',
        features: [
            'Voice-guided turn-by-turn navigation',
            'Real-time hazard detection and alerts',
            'Hands-free operation for accessibility',
        ],
    },
    {
        id: 2,
        icon: '⚠️',
        title: 'Stay Safe with Hazard Alerts',
        description: 'RouteGuide uses your camera and sensors to detect obstacles and hazards.',
        features: [
            'Detects steps, slopes, and uneven surfaces',
            'Warns about approaching vehicles',
            'Identifies barriers and obstacles',
        ],
    },
    {
        id: 3,
        icon: '🔊',
        title: 'Audio-First Design',
        description: 'Navigate without looking at your screen. Everything is announced clearly.',
        features: [
            'Priority-based audio announcements',
            'Adjustable voice speed and volume',
            'Screen reader compatible',
        ],
    },
    {
        id: 4,
        icon: '📍',
        title: 'Permissions Needed',
        description: 'To provide the best experience, RouteGuide needs access to:',
        features: [
            '📍 Location - For GPS navigation',
            '📷 Camera - For hazard detection',
            '📡 Motion Sensors - For step detection',
        ],
    },
];

export default function OnboardingScreen({ navigation }: OnboardingScreenProps) {
    const [currentSlide, setCurrentSlide] = useState(0);
    const scrollViewRef = useRef<ScrollView>(null);

    const handleNext = () => {
        if (currentSlide < slides.length - 1) {
            const nextSlide = currentSlide + 1;
            setCurrentSlide(nextSlide);
            scrollViewRef.current?.scrollTo({ x: width * nextSlide, animated: true });
            audioEngine.speak(slides[nextSlide].title, 1);
        }
    };

    const handleSkip = async () => {
        await completeOnboarding();
    };

    const handleGetStarted = async () => {
        await completeOnboarding();
    };

    const completeOnboarding = async () => {
        // Mark onboarding as complete
        await storage.savePreferences({
            ...(await storage.getPreferences()),
            hasCompletedOnboarding: true,
        });

        audioEngine.speak('Welcome to RouteGuide', 2);
        navigation.replace('Welcome');
    };

    const slide = slides[currentSlide];
    const isLastSlide = currentSlide === slides.length - 1;

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <LinearGradient
                colors={[colors.bgPrimary, colors.bgSecondary]}
                style={styles.gradient}
            >
                {/* Skip Button */}
                {!isLastSlide && (
                    <View style={styles.skipContainer}>
                        <Button
                            title="Skip"
                            onPress={handleSkip}
                            variant="outline"
                            size="small"
                            accessibilityLabel="Skip onboarding"
                        />
                    </View>
                )}

                {/* Slides */}
                <ScrollView
                    ref={scrollViewRef}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    scrollEnabled={false}
                    style={styles.scrollView}
                >
                    {slides.map((s) => (
                        <View key={s.id} style={styles.slide}>
                            <View style={styles.content}>
                                <Text style={styles.icon}>{s.icon}</Text>
                                <Text style={styles.title}>{s.title}</Text>
                                <Text style={styles.description}>{s.description}</Text>

                                <View style={styles.features}>
                                    {s.features.map((feature, index) => (
                                        <View key={index} style={styles.featureItem}>
                                            <Text style={styles.featureBullet}>•</Text>
                                            <Text style={styles.featureText}>{feature}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        </View>
                    ))}
                </ScrollView>

                {/* Pagination Dots */}
                <View style={styles.pagination}>
                    {slides.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                styles.dot,
                                index === currentSlide && styles.dotActive,
                            ]}
                        />
                    ))}
                </View>

                {/* Navigation Buttons */}
                <View style={styles.buttonContainer}>
                    {isLastSlide ? (
                        <Button
                            title="Get Started"
                            onPress={handleGetStarted}
                            variant="primary"
                            size="large"
                            icon="🚀"
                            accessibilityLabel="Get started with RouteGuide"
                            style={styles.button}
                        />
                    ) : (
                        <Button
                            title="Next"
                            onPress={handleNext}
                            variant="primary"
                            size="large"
                            icon="→"
                            accessibilityLabel="Next slide"
                            style={styles.button}
                        />
                    )}
                </View>
            </LinearGradient>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.bgPrimary,
    },
    gradient: {
        flex: 1,
    },
    skipContainer: {
        alignItems: 'flex-end',
        padding: spacing.lg,
    },
    scrollView: {
        flex: 1,
    },
    slide: {
        width,
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: spacing.xl,
    },
    content: {
        alignItems: 'center',
    },
    icon: {
        fontSize: 80,
        marginBottom: spacing.lg,
    },
    title: {
        fontSize: typography.fontSizeXLarge + 4,
        fontWeight: 'bold',
        color: colors.primaryLight,
        textAlign: 'center',
        marginBottom: spacing.md,
    },
    description: {
        fontSize: typography.fontSizeLarge,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
        lineHeight: typography.fontSizeLarge * typography.lineHeightBase,
    },
    features: {
        width: '100%',
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        borderWidth: 2,
        borderColor: colors.border,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: spacing.md,
    },
    featureBullet: {
        fontSize: typography.fontSizeLarge,
        color: colors.primary,
        marginRight: spacing.md,
        fontWeight: 'bold',
    },
    featureText: {
        flex: 1,
        fontSize: typography.fontSizeLarge,
        color: colors.textPrimary,
        lineHeight: typography.fontSizeLarge * typography.lineHeightBase,
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: spacing.lg,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.textMuted,
        marginHorizontal: spacing.xs,
    },
    dotActive: {
        width: 24,
        backgroundColor: colors.primary,
    },
    buttonContainer: {
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing.lg,
    },
    button: {
        width: '100%',
    },
});
