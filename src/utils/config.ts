// Configuration constants for RouteGuide Mobile
export const CONFIG = {
    APP_NAME: 'RouteGuide',
    VERSION: '1.0.0',

    AUDIO: {
        DEFAULT_RATE: 1.0,
        DEFAULT_PITCH: 1.0,
        DEFAULT_VOLUME: 1.0,
        LANGUAGE: 'en-US',
        ALERT_PRIORITY: {
            CRITICAL: 3,
            HIGH: 2,
            NORMAL: 1,
            LOW: 0,
        },
    },

    NAVIGATION: {
        UPDATE_INTERVAL: 1000,
        POSITION_ACCURACY: 10,
        ALERT_DISTANCE: 5,
        WALKING_SPEED_AVG: 1.4,
        ROUTE_RECALC_THRESHOLD: 20,
    },

    HAZARDS: {
        TYPES: {
            STEP_DOWN: 'step_down',
            STEP_UP: 'step_up',
            STAIRS: 'stairs',
            SLOPE_UP: 'slope_up',
            SLOPE_DOWN: 'slope_down',
            UNEVEN_SURFACE: 'uneven_surface',
            WET_SURFACE: 'wet_surface',
            BARRIER: 'barrier',
            POLE: 'pole',
            VEHICLE: 'vehicle',
            VEHICLE_APPROACHING: 'vehicle_approaching',
            WATER_BODY: 'water_body',
            DRAIN: 'drain',
            ROAD_CROSSING: 'road_crossing',
            TRAFFIC_SIGNAL: 'traffic_signal',
        },
        DETECTION_INTERVAL: 500,
        ALERT_COOLDOWN: 3000,
        VEHICLE_APPROACH_SPEED_THRESHOLD: 2.0,
    },

    SENSORS: {
        GYROSCOPE_THRESHOLD: 0.3,
        ACCELEROMETER_THRESHOLD: 2.0,
        STEP_DETECTION_WINDOW: 300,
        FALL_DETECTION_THRESHOLD: 15.0,
    },

    HAPTIC: {
        SHORT_PULSE: 'light',
        DOUBLE_PULSE: 'medium',
        LONG_PULSE: 'heavy',
        WARNING_PATTERN: 'warning',
        CRITICAL_PATTERN: 'error',
    },

    STORAGE_KEYS: {
        USER_PREFERENCES: 'routeguide_preferences',
        FAVORITE_DESTINATIONS: 'routeguide_favorites',
        ROUTE_HISTORY: 'routeguide_history',
    },

    DEFAULT_PREFERENCES: {
        voiceSpeed: 1.0,
        voiceVolume: 1.0,
        alertDistance: 5,
        hapticFeedback: true,
        cameraDetection: true,
        highContrast: false,
        fontSize: 'large' as const,
    },
};

export const VOICE_MESSAGES = {
    APP_READY: 'RouteGuide ready. Tap Start Navigation to begin.',
    PERMISSIONS_NEEDED: 'Please grant location and microphone permissions to continue.',
    LOCATION_ACQUIRED: 'Location acquired.',
    ROUTE_CALCULATING: 'Calculating route...',
    ROUTE_READY: 'Route calculated. Ready to navigate.',
    NAVIGATION_STARTED: 'Navigation started.',
    NAVIGATION_ENDED: 'Navigation ended. You have arrived at your destination.',
    NAVIGATION_CANCELLED: 'Navigation cancelled.',

    CONTINUE_STRAIGHT: 'Continue straight',
    TURN_LEFT: 'Turn left',
    TURN_RIGHT: 'Turn right',
    SLIGHT_LEFT: 'Bear left',
    SLIGHT_RIGHT: 'Bear right',
    SHARP_LEFT: 'Sharp left turn',
    SHARP_RIGHT: 'Sharp right turn',
    U_TURN: 'Make a U-turn',

    HAZARDS: {
        step_down: 'Step down ahead',
        step_up: 'Step up ahead',
        stairs: 'Stairs ahead. Use caution.',
        slope_up: 'Upward slope ahead',
        slope_down: 'Downward slope ahead',
        uneven_surface: 'Uneven surface detected. Walk carefully.',
        wet_surface: 'Wet surface ahead. Slippery conditions.',
        barrier: 'Barrier detected',
        pole: 'Pole ahead',
        vehicle: 'Parked vehicle detected',
        vehicle_approaching: 'Warning! Vehicle approaching. Stop immediately.',
        water_body: 'Water body nearby. Stay on path.',
        drain: 'Open drain detected. Move to the side.',
        road_crossing: 'Road crossing ahead',
        traffic_signal: 'Traffic signal ahead',
    },

    SAFE_TO_CROSS: 'Safe to cross signal detected. You may proceed.',
    WAIT_TO_CROSS: 'Wait. Traffic is moving.',
    OFF_ROUTE: 'You are off route. Recalculating...',
    BACK_ON_ROUTE: 'Back on route.',
    APPROACHING_DESTINATION: 'Approaching destination',
    ARRIVED: 'You have arrived',

    ERROR_LOCATION: 'Unable to get your location. Please check GPS settings.',
    ERROR_ROUTE: 'Unable to calculate route. Please try again.',
    ERROR_CAMERA: 'Camera access denied. Hazard detection disabled.',
    ERROR_MICROPHONE: 'Microphone access denied. Voice commands disabled.',
};

export const HAZARD_CONFIG: Record<string, any> = {
    step_down: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.HIGH,
        icon: '⬇️',
        color: '#f39c12',
    },
    step_up: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.HIGH,
        icon: '⬆️',
        color: '#f39c12',
    },
    stairs: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.HIGH,
        icon: '🪜',
        color: '#e74c3c',
    },
    slope_up: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.NORMAL,
        icon: '⛰️',
        color: '#3498db',
    },
    slope_down: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.NORMAL,
        icon: '⛷️',
        color: '#3498db',
    },
    uneven_surface: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.NORMAL,
        icon: '⚠️',
        color: '#f39c12',
    },
    wet_surface: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.HIGH,
        icon: '💧',
        color: '#3498db',
    },
    barrier: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.HIGH,
        icon: '🚧',
        color: '#e74c3c',
    },
    pole: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.NORMAL,
        icon: '⚡',
        color: '#95a5a6',
    },
    vehicle: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.HIGH,
        icon: '🚗',
        color: '#e74c3c',
    },
    vehicle_approaching: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.CRITICAL,
        icon: '🚨',
        color: '#c0392b',
    },
    water_body: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.CRITICAL,
        icon: '🌊',
        color: '#e74c3c',
    },
    drain: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.CRITICAL,
        icon: '🕳️',
        color: '#e74c3c',
    },
    road_crossing: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.HIGH,
        icon: '🚦',
        color: '#f39c12',
    },
    traffic_signal: {
        priority: CONFIG.AUDIO.ALERT_PRIORITY.NORMAL,
        icon: '🚥',
        color: '#27ae60',
    },
};
