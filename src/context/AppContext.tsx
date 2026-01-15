// App Context - Global Application State
import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { UserPreferences } from '../types';
import { storage } from '../utils/storage';
import { CONFIG } from '../utils/config';
import { audioEngine } from '../services/AudioEngine';

// State interface
interface AppState {
    preferences: UserPreferences;
    isInitialized: boolean;
    hasLocationPermission: boolean;
    hasCameraPermission: boolean;
    hasMicrophonePermission: boolean;
    isLoading: boolean;
    error: string | null;
}

// Action types
type AppAction =
    | { type: 'SET_PREFERENCES'; payload: UserPreferences }
    | { type: 'UPDATE_PREFERENCE'; payload: Partial<UserPreferences> }
    | { type: 'SET_INITIALIZED'; payload: boolean }
    | { type: 'SET_PERMISSIONS'; payload: { location?: boolean; camera?: boolean; microphone?: boolean } }
    | { type: 'SET_LOADING'; payload: boolean }
    | { type: 'SET_ERROR'; payload: string | null };

// Initial state
const initialState: AppState = {
    preferences: CONFIG.DEFAULT_PREFERENCES,
    isInitialized: false,
    hasLocationPermission: false,
    hasCameraPermission: false,
    hasMicrophonePermission: false,
    isLoading: false,
    error: null,
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
    switch (action.type) {
        case 'SET_PREFERENCES':
            return { ...state, preferences: action.payload };

        case 'UPDATE_PREFERENCE':
            return {
                ...state,
                preferences: { ...state.preferences, ...action.payload },
            };

        case 'SET_INITIALIZED':
            return { ...state, isInitialized: action.payload };

        case 'SET_PERMISSIONS':
            return {
                ...state,
                hasLocationPermission: action.payload.location ?? state.hasLocationPermission,
                hasCameraPermission: action.payload.camera ?? state.hasCameraPermission,
                hasMicrophonePermission: action.payload.microphone ?? state.hasMicrophonePermission,
            };

        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };

        case 'SET_ERROR':
            return { ...state, error: action.payload };

        default:
            return state;
    }
}

// Context interface
interface AppContextType {
    state: AppState;
    loadPreferences: () => Promise<void>;
    savePreferences: (preferences: UserPreferences) => Promise<void>;
    updatePreference: (update: Partial<UserPreferences>) => Promise<void>;
    setPermissions: (permissions: { location?: boolean; camera?: boolean; microphone?: boolean }) => void;
    setError: (error: string | null) => void;
}

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
export function AppProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(appReducer, initialState);

    // Load preferences on mount
    useEffect(() => {
        loadPreferences();
    }, []);

    // Apply preferences to audio engine when they change
    useEffect(() => {
        if (state.isInitialized) {
            audioEngine.updateSettings({
                rate: state.preferences.voiceSpeed,
                volume: state.preferences.voiceVolume,
            });
        }
    }, [state.preferences.voiceSpeed, state.preferences.voiceVolume, state.isInitialized]);

    const loadPreferences = async () => {
        try {
            dispatch({ type: 'SET_LOADING', payload: true });
            const prefs = await storage.getPreferences();
            dispatch({ type: 'SET_PREFERENCES', payload: prefs });
            dispatch({ type: 'SET_INITIALIZED', payload: true });
        } catch (error) {
            console.error('Error loading preferences:', error);
            dispatch({ type: 'SET_ERROR', payload: 'Failed to load preferences' });
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const savePreferences = async (preferences: UserPreferences) => {
        try {
            await storage.savePreferences(preferences);
            dispatch({ type: 'SET_PREFERENCES', payload: preferences });
        } catch (error) {
            console.error('Error saving preferences:', error);
            dispatch({ type: 'SET_ERROR', payload: 'Failed to save preferences' });
        }
    };

    const updatePreference = async (update: Partial<UserPreferences>) => {
        try {
            const newPreferences = { ...state.preferences, ...update };
            await storage.savePreferences(newPreferences);
            dispatch({ type: 'UPDATE_PREFERENCE', payload: update });
        } catch (error) {
            console.error('Error updating preference:', error);
            dispatch({ type: 'SET_ERROR', payload: 'Failed to update preference' });
        }
    };

    const setPermissions = (permissions: { location?: boolean; camera?: boolean; microphone?: boolean }) => {
        dispatch({ type: 'SET_PERMISSIONS', payload: permissions });
    };

    const setError = (error: string | null) => {
        dispatch({ type: 'SET_ERROR', payload: error });
    };

    const value: AppContextType = {
        state,
        loadPreferences,
        savePreferences,
        updatePreference,
        setPermissions,
        setError,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Custom hook to use app context
export function useApp() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
}
