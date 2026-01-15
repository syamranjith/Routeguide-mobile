// Voice Input Service using expo-speech-recognition
import { Platform, Alert } from 'react-native';
import * as Speech from 'expo-speech';
import { audioEngine } from './AudioEngine';

// Note: Expo doesn't have built-in speech recognition yet
// This is a simulated implementation for demonstration
// In production, you would use:
// - iOS: expo-speech-recognition or native module
// - Android: @react-native-voice/voice
// - Web: Web Speech API

interface VoiceInputResult {
    text: string;
    confidence: number;
}

class VoiceInputService {
    private isListening: boolean = false;
    private simulatedPhrases: string[] = [
        'Central Park',
        'Times Square',
        'Empire State Building',
        'Brooklyn Bridge',
        'Statue of Liberty',
        'Grand Central Station',
        'Fifth Avenue',
        'Madison Square Garden',
    ];

    /**
     * Check if voice input is available
     */
    isAvailable(): boolean {
        // In production, check for actual speech recognition availability
        return true;
    }

    /**
     * Request microphone permission
     */
    async requestPermission(): Promise<boolean> {
        try {
            // In production, request actual microphone permission
            // For now, we'll simulate it
            audioEngine.speak('Microphone permission granted', 1);
            return true;
        } catch (error) {
            console.error('Permission error:', error);
            return false;
        }
    }

    /**
     * Start listening for voice input
     */
    async startListening(
        onResult: (result: VoiceInputResult) => void,
        onError?: (error: string) => void
    ): Promise<void> {
        if (this.isListening) {
            console.warn('Already listening');
            return;
        }

        try {
            const hasPermission = await this.requestPermission();
            if (!hasPermission) {
                onError?.('Microphone permission denied');
                return;
            }

            this.isListening = true;
            audioEngine.speak('Listening... Please say your destination', 2);

            // Simulate voice recognition with a delay
            setTimeout(() => {
                if (this.isListening) {
                    // Randomly select a phrase for demonstration
                    const randomPhrase = this.simulatedPhrases[
                        Math.floor(Math.random() * this.simulatedPhrases.length)
                    ];

                    onResult({
                        text: randomPhrase,
                        confidence: 0.9,
                    });

                    this.isListening = false;
                    audioEngine.speak(`Did you say ${randomPhrase}?`, 1);
                }
            }, 2000);
        } catch (error) {
            console.error('Voice input error:', error);
            this.isListening = false;
            onError?.('Voice input failed');
        }
    }

    /**
     * Stop listening
     */
    stopListening(): void {
        this.isListening = false;
        audioEngine.speak('Stopped listening', 1);
    }

    /**
     * Get listening status
     */
    getIsListening(): boolean {
        return this.isListening;
    }

    /**
     * Cancel current voice input
     */
    cancel(): void {
        if (this.isListening) {
            this.isListening = false;
            audioEngine.speak('Voice input cancelled', 1);
        }
    }
}

export const voiceInputService = new VoiceInputService();

// Production implementation guide:
/*
For real voice recognition, install:
npm install @react-native-voice/voice

Then use:
import Voice from '@react-native-voice/voice';

Voice.onSpeechStart = () => console.log('Started');
Voice.onSpeechResults = (e) => console.log(e.value);
await Voice.start('en-US');
*/
