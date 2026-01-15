// Audio Engine for RouteGuide Mobile using expo-speech
import * as Speech from 'expo-speech';
import { CONFIG, VOICE_MESSAGES, HAZARD_CONFIG } from '../utils/config';
import { storage } from '../utils/storage';

interface AudioQueueItem {
    text: string;
    priority: number;
}

class AudioEngine {
    private audioQueue: AudioQueueItem[] = [];
    private isSpeaking: boolean = false;
    private rate: number = CONFIG.AUDIO.DEFAULT_RATE;
    private volume: number = CONFIG.AUDIO.DEFAULT_VOLUME;
    private pitch: number = CONFIG.AUDIO.DEFAULT_PITCH;

    async init() {
        const preferences = await storage.getPreferences();
        this.rate = preferences.voiceSpeed || CONFIG.AUDIO.DEFAULT_RATE;
        this.volume = preferences.voiceVolume || CONFIG.AUDIO.DEFAULT_VOLUME;

        console.log('Audio engine initialized');
    }

    /**
     * Speak text with priority
     */
    speak(text: string, priority: number = CONFIG.AUDIO.ALERT_PRIORITY.NORMAL, interrupt: boolean = false) {
        if (!text) return;

        const utterance: AudioQueueItem = { text, priority };

        if (interrupt || priority >= CONFIG.AUDIO.ALERT_PRIORITY.HIGH) {
            this.stopSpeaking();
            this.speakNow(utterance);
        } else {
            this.addToQueue(utterance);
        }
    }

    /**
     * Speak immediately
     */
    private speakNow(utterance: AudioQueueItem) {
        this.isSpeaking = true;

        Speech.speak(utterance.text, {
            rate: this.rate,
            pitch: this.pitch,
            volume: this.volume,
            language: CONFIG.AUDIO.LANGUAGE,
            onDone: () => {
                this.isSpeaking = false;
                this.processQueue();
            },
            onError: (error) => {
                console.error('Speech error:', error);
                this.isSpeaking = false;
                this.processQueue();
            },
        });
    }

    /**
     * Add to audio queue
     */
    private addToQueue(utterance: AudioQueueItem) {
        // Insert based on priority
        const insertIndex = this.audioQueue.findIndex(
            item => item.priority < utterance.priority
        );

        if (insertIndex === -1) {
            this.audioQueue.push(utterance);
        } else {
            this.audioQueue.splice(insertIndex, 0, utterance);
        }

        // Process queue if not currently speaking
        if (!this.isSpeaking) {
            this.processQueue();
        }
    }

    /**
     * Process audio queue
     */
    private processQueue() {
        if (this.audioQueue.length === 0 || this.isSpeaking) return;

        const nextUtterance = this.audioQueue.shift();
        if (nextUtterance) {
            this.speakNow(nextUtterance);
        }
    }

    /**
     * Stop current speech
     */
    stopSpeaking() {
        Speech.stop();
        this.isSpeaking = false;
    }

    /**
     * Clear audio queue
     */
    clearQueue() {
        this.audioQueue = [];
    }

    /**
     * Update voice settings
     */
    updateSettings(settings: { rate?: number; volume?: number; pitch?: number }) {
        if (settings.rate !== undefined) {
            this.rate = settings.rate;
        }
        if (settings.volume !== undefined) {
            this.volume = settings.volume;
        }
        if (settings.pitch !== undefined) {
            this.pitch = settings.pitch;
        }
    }

    /**
     * Announce hazard alert
     */
    announceHazard(hazardType: string, distance: number | null = null) {
        const message = VOICE_MESSAGES.HAZARDS[hazardType as keyof typeof VOICE_MESSAGES.HAZARDS];
        if (!message) return;

        let fullMessage = message;
        if (distance !== null) {
            fullMessage += ` in ${Math.round(distance)} meters`;
        }

        const priority = HAZARD_CONFIG[hazardType]?.priority || CONFIG.AUDIO.ALERT_PRIORITY.NORMAL;
        this.speak(fullMessage, priority, priority >= CONFIG.AUDIO.ALERT_PRIORITY.HIGH);
    }

    /**
     * Announce navigation instruction
     */
    announceInstruction(instruction: string, distance: number | null = null) {
        let message = instruction;
        if (distance !== null && distance > 0) {
            message += ` in ${Math.round(distance)} meters`;
        }

        this.speak(message, CONFIG.AUDIO.ALERT_PRIORITY.NORMAL);
    }

    /**
     * Announce system message
     */
    announceSystem(messageKey: keyof typeof VOICE_MESSAGES) {
        const message = VOICE_MESSAGES[messageKey];
        if (message) {
            this.speak(message as string, CONFIG.AUDIO.ALERT_PRIORITY.LOW);
        }
    }

    /**
     * Test audio
     */
    test() {
        this.speak('RouteGuide audio system is working correctly.', CONFIG.AUDIO.ALERT_PRIORITY.NORMAL);
    }
}

export const audioEngine = new AudioEngine();
