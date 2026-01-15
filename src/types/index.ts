// Type definitions for RouteGuide Mobile
export interface HazardType {
    type: string;
    priority: number;
    icon: string;
    color: string;
}

export interface Hazard {
    type: string;
    distance: number;
    detectedAt: number;
    speed?: number;
}

export interface Position {
    lat: number;
    lng: number;
    accuracy?: number;
    heading?: number;
    speed?: number;
}

export interface RouteStep {
    instruction: string;
    distance: number;
    duration: number;
}

export interface Route {
    steps: RouteStep[];
    totalDistance: number;
    totalDuration: number;
    origin: Position;
    destination: Position;
}

export interface UserPreferences {
    voiceSpeed: number;
    voiceVolume: number;
    alertDistance: number;
    hapticFeedback: boolean;
    cameraDetection: boolean;
    highContrast: boolean;
    fontSize: 'normal' | 'large' | 'extra-large';
    hasCompletedOnboarding?: boolean;
}

export interface Favorite {
    name: string;
    lat: number;
    lng: number;
    addedAt: string;
}

export interface SensorData {
    acceleration: { x: number; y: number; z: number };
    rotation: { alpha: number; beta: number; gamma: number };
    gyro: { x: number; y: number; z: number };
    speed: number;
    heading: number;
}

export interface NavigationState {
    isNavigating: boolean;
    currentPosition: Position | null;
    destination: Position | null;
    route: Route | null;
    currentStepIndex: number;
    currentInstruction: string | null;
}
