// Destination Screen Component - Updated with Voice Input
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, AccessibilityInfo, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, typography, touchTargets, borderRadius } from '../theme/colors';
import { audioEngine } from '../services/AudioEngine';
import { storage } from '../utils/storage';
import { useNavigation as useNav } from '../context/NavigationContext';
import VoiceInputModal from '../components/VoiceInputModal';
import Button from '../components/Button';
import { Favorite } from '../types';

interface DestinationScreenProps {
    navigation: any;
}

export default function DestinationScreen({ navigation }: DestinationScreenProps) {
    const [destination, setDestination] = useState('');
    const [favorites, setFavorites] = useState<Favorite[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showVoiceInput, setShowVoiceInput] = useState(false);
    const { startNavigation } = useNav();

    useEffect(() => {
        loadFavorites();
        AccessibilityInfo.announceForAccessibility('Destination input screen. Enter your destination or choose from favorites.');
    }, []);

    const loadFavorites = async () => {
        const favs = await storage.getFavorites();
        setFavorites(favs);
    };

    const handleVoiceInput = () => {
        audioEngine.speak('Opening voice input', 1);
        setShowVoiceInput(true);
    };

    const handleVoiceResult = (text: string) => {
        setDestination(text);
        audioEngine.speak(`Destination set to ${text}`, 1);
    };

    const handleStartRoute = async () => {
        if (!destination.trim()) {
            audioEngine.speak('Please enter a destination', 2);
            Alert.alert('No Destination', 'Please enter a destination to start navigation.');
            return;
        }

        setIsLoading(true);
        audioEngine.speak(`Starting navigation to ${destination}`, 2);

        try {
            // Start navigation using context
            await startNavigation(destination);

            // Navigate to navigation screen
            setTimeout(() => {
                setIsLoading(false);
                navigation.navigate('Navigation', { destination });
            }, 500);
        } catch (error) {
            setIsLoading(false);
            audioEngine.speak('Failed to start navigation', 2);
            Alert.alert('Error', 'Failed to start navigation. Please try again.');
        }
    };

    const handleFavoriteSelect = (fav: Favorite) => {
        setDestination(fav.name);
        audioEngine.speak(`Selected ${fav.name}`, 1);
    };

    const handleAddFavorite = async () => {
        if (!destination.trim()) {
            Alert.alert('No Destination', 'Please enter a destination to save as favorite.');
            return;
        }

        const success = await storage.addFavorite({
            name: destination,
            lat: 0, // Would be geocoded in production
            lng: 0,
        });

        if (success) {
            audioEngine.speak('Destination saved to favorites', 1);
            loadFavorites();
        } else {
            audioEngine.speak('Destination already in favorites', 1);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                        accessible={true}
                        accessibilityLabel="Go back"
                        accessibilityRole="button"
                    >
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Where would you like to go?</Text>
                </View>

                {/* Destination Input */}
                <View style={styles.inputCard}>
                    <Text style={styles.inputLabel}>Destination</Text>
                    <TextInput
                        style={styles.textInput}
                        value={destination}
                        onChangeText={setDestination}
                        placeholder="Enter destination"
                        placeholderTextColor={colors.textMuted}
                        accessible={true}
                        accessibilityLabel="Destination input"
                        accessibilityHint="Type your destination address or location name"
                    />
                    <Text style={styles.inputHelp}>
                        Tap the microphone button to speak your destination
                    </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.buttonGroup}>
                    <Button
                        title="Speak Destination"
                        onPress={handleVoiceInput}
                        variant="secondary"
                        size="large"
                        icon="🎤"
                        accessibilityLabel="Voice input"
                        accessibilityHint="Speak your destination"
                        style={styles.button}
                    />

                    <Button
                        title={isLoading ? 'Starting...' : 'Start Route'}
                        onPress={handleStartRoute}
                        variant="primary"
                        size="large"
                        loading={isLoading}
                        disabled={isLoading}
                        accessibilityLabel="Start route"
                        accessibilityHint="Begin navigation to entered destination"
                        style={styles.button}
                    />
                </View>

                {/* Voice Input Modal */}
                <VoiceInputModal
                    visible={showVoiceInput}
                    onClose={() => setShowVoiceInput(false)}
                    onResult={handleVoiceResult}
                />

                {/* Favorites Section */}
                <View style={styles.favoritesSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Saved Destinations</Text>
                        {destination.trim() && (
                            <TouchableOpacity
                                onPress={handleAddFavorite}
                                accessible={true}
                                accessibilityLabel="Add to favorites"
                                accessibilityRole="button"
                            >
                                <Text style={styles.addFavoriteText}>+ Add</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {favorites.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyStateText}>
                                No saved destinations yet. Enter a destination and tap "+ Add" to save it.
                            </Text>
                        </View>
                    ) : (
                        favorites.map((fav, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.favoriteItem}
                                onPress={() => handleFavoriteSelect(fav)}
                                accessible={true}
                                accessibilityLabel={`Select ${fav.name}`}
                                accessibilityRole="button"
                            >
                                <Text style={styles.favoriteIcon}>📍</Text>
                                <Text style={styles.favoriteText}>{fav.name}</Text>
                                <Text style={styles.favoriteArrow}>→</Text>
                            </TouchableOpacity>
                        ))
                    )}
                </View>

                {/* Quick Tips */}
                <View style={styles.tipsCard}>
                    <Text style={styles.tipsTitle}>💡 Tips</Text>
                    <Text style={styles.tipsText}>
                        • Use voice input for hands-free destination entry{'\n'}
                        • Save frequently visited places as favorites{'\n'}
                        • RouteGuide will alert you about hazards along the way
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.bgPrimary,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    header: {
        marginBottom: spacing.xl,
    },
    backButton: {
        marginBottom: spacing.md,
        minHeight: touchTargets.min,
        justifyContent: 'center',
    },
    backButtonText: {
        fontSize: typography.fontSizeLarge,
        color: colors.primary,
        fontWeight: '600',
    },
    title: {
        fontSize: typography.fontSizeXLarge,
        fontWeight: 'bold',
        color: colors.primaryLight,
    },
    inputCard: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        marginBottom: spacing.lg,
        borderWidth: 2,
        borderColor: colors.border,
    },
    inputLabel: {
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: spacing.sm,
    },
    textInput: {
        backgroundColor: colors.bgTertiary,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        fontSize: typography.fontSizeLarge,
        color: colors.textPrimary,
        minHeight: touchTargets.min,
        borderWidth: 2,
        borderColor: colors.border,
    },
    inputHelp: {
        fontSize: typography.fontSizeSmall,
        color: colors.textMuted,
        marginTop: spacing.sm,
    },
    buttonGroup: {
        marginBottom: spacing.xl,
        gap: spacing.md,
    },
    button: {
        width: '100%',
    },
    favoritesSection: {
        marginBottom: spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    sectionTitle: {
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    addFavoriteText: {
        fontSize: typography.fontSizeBase,
        color: colors.primary,
        fontWeight: '600',
    },
    emptyState: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        borderWidth: 2,
        borderColor: colors.border,
        borderStyle: 'dashed',
    },
    emptyStateText: {
        fontSize: typography.fontSizeBase,
        color: colors.textMuted,
        textAlign: 'center',
        lineHeight: typography.fontSizeBase * typography.lineHeightBase,
    },
    favoriteItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        marginBottom: spacing.sm,
        borderWidth: 2,
        borderColor: colors.border,
        minHeight: touchTargets.min,
    },
    favoriteIcon: {
        fontSize: 24,
        marginRight: spacing.md,
    },
    favoriteText: {
        flex: 1,
        fontSize: typography.fontSizeLarge,
        color: colors.textPrimary,
    },
    favoriteArrow: {
        fontSize: 20,
        color: colors.textMuted,
    },
    tipsCard: {
        backgroundColor: colors.bgTertiary,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        borderLeftWidth: 4,
        borderLeftColor: colors.primary,
    },
    tipsTitle: {
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
        color: colors.primaryLight,
        marginBottom: spacing.sm,
    },
    tipsText: {
        fontSize: typography.fontSizeBase,
        color: colors.textSecondary,
        lineHeight: typography.fontSizeBase * typography.lineHeightBase,
    },
});
