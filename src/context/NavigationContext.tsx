// Navigation Context - Route and Navigation State
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Position, Route, Hazard } from '../types';
import { navigationEngine } from '../services/NavigationEngine';
import { audioEngine } from '../services/AudioEngine';

// State interface
interface NavigationState {
    isNavigating: boolean;
    currentPosition: Position | null;
    destination: Position | null;
    destinationName: string | null;
    route: Route | null;
    currentStepIndex: number;
    currentInstruction: string | null;
    remainingDistance: number;
    eta: string;
    activeHazards: Hazard[];
    isPaused: boolean;
}

// Action types
type NavigationAction =
    | { type: 'START_NAVIGATION'; payload: { destination: string; position?: Position } }
    | { type: 'STOP_NAVIGATION' }
    | { type: 'PAUSE_NAVIGATION' }
    | { type: 'RESUME_NAVIGATION' }
    | { type: 'UPDATE_POSITION'; payload: Position }
    | { type: 'UPDATE_ROUTE'; payload: Route }
    | { type: 'UPDATE_STEP'; payload: number }
    | { type: 'UPDATE_INSTRUCTION'; payload: string }
    | { type: 'UPDATE_STATUS'; payload: { distance: number; eta: string } }
    | { type: 'ADD_HAZARD'; payload: Hazard }
    | { type: 'REMOVE_HAZARD'; payload: number }
    | { type: 'CLEAR_HAZARDS' };

// Initial state
const initialState: NavigationState = {
    isNavigating: false,
    currentPosition: null,
    destination: null,
    destinationName: null,
    route: null,
    currentStepIndex: 0,
    currentInstruction: null,
    remainingDistance: 0,
    eta: '--',
    activeHazards: [],
    isPaused: false,
};

// Reducer
function navigationReducer(state: NavigationState, action: NavigationAction): NavigationState {
    switch (action.type) {
        case 'START_NAVIGATION':
            return {
                ...state,
                isNavigating: true,
                destinationName: action.payload.destination,
                destination: action.payload.position || null,
                isPaused: false,
                currentStepIndex: 0,
                activeHazards: [],
            };

        case 'STOP_NAVIGATION':
            return {
                ...initialState,
                currentPosition: state.currentPosition,
            };

        case 'PAUSE_NAVIGATION':
            return { ...state, isPaused: true };

        case 'RESUME_NAVIGATION':
            return { ...state, isPaused: false };

        case 'UPDATE_POSITION':
            return { ...state, currentPosition: action.payload };

        case 'UPDATE_ROUTE':
            return { ...state, route: action.payload };

        case 'UPDATE_STEP':
            return { ...state, currentStepIndex: action.payload };

        case 'UPDATE_INSTRUCTION':
            return { ...state, currentInstruction: action.payload };

        case 'UPDATE_STATUS':
            return {
                ...state,
                remainingDistance: action.payload.distance,
                eta: action.payload.eta,
            };

        case 'ADD_HAZARD':
            return {
                ...state,
                activeHazards: [action.payload, ...state.activeHazards].slice(0, 5),
            };

        case 'REMOVE_HAZARD':
            return {
                ...state,
                activeHazards: state.activeHazards.filter(h => h.detectedAt !== action.payload),
            };

        case 'CLEAR_HAZARDS':
            return { ...state, activeHazards: [] };

        default:
            return state;
    }
}

// Context interface
interface NavigationContextType {
    state: NavigationState;
    startNavigation: (destination: string, position?: Position) => Promise<void>;
    stopNavigation: () => void;
    pauseNavigation: () => void;
    resumeNavigation: () => void;
    updatePosition: (position: Position) => void;
    updateNavigationStatus: () => void;
    addHazard: (hazard: Hazard) => void;
    removeHazard: (timestamp: number) => void;
    repeatInstruction: () => void;
}

// Create context
const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

// Provider component
export function NavigationProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(navigationReducer, initialState);

    const startNavigation = async (destination: string, position?: Position) => {
        try {
            dispatch({ type: 'START_NAVIGATION', payload: { destination, position } });

            // Start navigation engine
            await navigationEngine.startNavigation(destination, position);

            // Update state with navigation status
            updateNavigationStatus();
        } catch (error) {
            console.error('Error starting navigation:', error);
            audioEngine.announceSystem('ERROR_ROUTE');
        }
    };

    const stopNavigation = () => {
        navigationEngine.stopNavigation();
        dispatch({ type: 'STOP_NAVIGATION' });
        dispatch({ type: 'CLEAR_HAZARDS' });
    };

    const pauseNavigation = () => {
        dispatch({ type: 'PAUSE_NAVIGATION' });
        audioEngine.speak('Navigation paused', 2);
    };

    const resumeNavigation = () => {
        dispatch({ type: 'RESUME_NAVIGATION' });
        audioEngine.speak('Navigation resumed', 2);
    };

    const updatePosition = (position: Position) => {
        dispatch({ type: 'UPDATE_POSITION', payload: position });
    };

    const updateNavigationStatus = () => {
        const status = navigationEngine.getStatus();

        dispatch({
            type: 'UPDATE_STATUS',
            payload: {
                distance: status.remainingDistance,
                eta: status.eta,
            },
        });

        if (status.currentInstruction) {
            dispatch({ type: 'UPDATE_INSTRUCTION', payload: status.currentInstruction });
        }
    };

    const addHazard = (hazard: Hazard) => {
        dispatch({ type: 'ADD_HAZARD', payload: hazard });

        // Auto-remove after 5 seconds
        setTimeout(() => {
            dispatch({ type: 'REMOVE_HAZARD', payload: hazard.detectedAt });
        }, 5000);
    };

    const removeHazard = (timestamp: number) => {
        dispatch({ type: 'REMOVE_HAZARD', payload: timestamp });
    };

    const repeatInstruction = () => {
        if (state.currentInstruction) {
            audioEngine.speak(state.currentInstruction, 2, true);
        } else {
            audioEngine.speak('No instruction available', 1);
        }
    };

    const value: NavigationContextType = {
        state,
        startNavigation,
        stopNavigation,
        pauseNavigation,
        resumeNavigation,
        updatePosition,
        updateNavigationStatus,
        addHazard,
        removeHazard,
        repeatInstruction,
    };

    return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

// Custom hook to use navigation context
export function useNavigation() {
    const context = useContext(NavigationContext);
    if (context === undefined) {
        throw new Error('useNavigation must be used within a NavigationProvider');
    }
    return context;
}
