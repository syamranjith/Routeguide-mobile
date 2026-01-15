// Navigation Engine for RouteGuide Mobile using expo-location
import * as Location from 'expo-location';
import { CONFIG, VOICE_MESSAGES } from '../utils/config';
import { Position, Route, RouteStep } from '../types';
import { audioEngine } from './AudioEngine';
import { storage } from '../utils/storage';

class NavigationEngine {
    private isNavigating: boolean = false;
    private currentPosition: Position | null = null;
    private destination: Position | null = null;
    private route: Route | null = null;
    private currentInstruction: string | null = null;
    private currentStepIndex: number = 0;
    private locationSubscription: any = null;
    private updateInterval: any = null;
    private simulatedProgress: number = 0;

    async init() {
        try {
            // Request location permissions
            const { status } = await Location.requestForegroundPermissionsAsync();

            if (status !== 'granted') {
                console.error('Location permission denied');
                audioEngine.announceSystem('ERROR_LOCATION');
                return false;
            }

            // Get initial position
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            this.currentPosition = {
                lat: location.coords.latitude,
                lng: location.coords.longitude,
                accuracy: location.coords.accuracy || undefined,
            };

            audioEngine.announceSystem('LOCATION_ACQUIRED');
            return true;
        } catch (error) {
            console.error('Location error:', error);
            audioEngine.announceSystem('ERROR_LOCATION');
            return false;
        }
    }

    /**
     * Start navigation to destination
     */
    async startNavigation(destinationName: string, destinationCoords?: Position) {
        if (this.isNavigating) {
            this.stopNavigation();
        }

        audioEngine.announceSystem('ROUTE_CALCULATING');

        // Get current position if not available
        if (!this.currentPosition) {
            await this.init();
        }

        // Use provided coords or generate simulated destination
        this.destination = destinationCoords || this.generateSimulatedDestination();

        // Calculate route
        this.route = await this.calculateRoute(this.currentPosition!, this.destination);

        if (!this.route) {
            audioEngine.announceSystem('ERROR_ROUTE');
            return false;
        }

        // Start navigation
        this.isNavigating = true;
        this.currentStepIndex = 0;

        audioEngine.announceSystem('NAVIGATION_STARTED');

        // Start position tracking
        this.startPositionTracking();

        // Start route updates
        this.startRouteUpdates();

        // Announce first instruction
        this.announceCurrentInstruction();

        return true;
    }

    /**
     * Calculate route (simulated for demo)
     */
    private async calculateRoute(origin: Position, destination: Position): Promise<Route> {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        const steps: RouteStep[] = [
            { instruction: 'Head north on Main Street', distance: 100, duration: 72 },
            { instruction: 'Turn right onto Oak Avenue', distance: 200, duration: 144 },
            { instruction: 'Continue straight', distance: 150, duration: 108 },
            { instruction: 'Turn left onto Park Road', distance: 180, duration: 129 },
            { instruction: 'Destination will be on your right', distance: 50, duration: 36 },
        ];

        const totalDistance = steps.reduce((sum, step) => sum + step.distance, 0);
        const totalDuration = steps.reduce((sum, step) => sum + step.duration, 0);

        return {
            steps,
            totalDistance,
            totalDuration,
            origin,
            destination,
        };
    }

    /**
     * Generate simulated destination
     */
    private generateSimulatedDestination(): Position {
        return {
            lat: this.currentPosition!.lat + 0.004,
            lng: this.currentPosition!.lng + 0.003,
        };
    }

    /**
     * Start position tracking
     */
    private async startPositionTracking() {
        this.locationSubscription = await Location.watchPositionAsync(
            {
                accuracy: Location.Accuracy.High,
                timeInterval: 1000,
                distanceInterval: 1,
            },
            (location) => {
                this.currentPosition = {
                    lat: location.coords.latitude,
                    lng: location.coords.longitude,
                    accuracy: location.coords.accuracy || undefined,
                    heading: location.coords.heading || undefined,
                    speed: location.coords.speed || undefined,
                };
            }
        );
    }

    /**
     * Start route updates
     */
    private startRouteUpdates() {
        this.updateInterval = setInterval(() => {
            this.updateNavigation();
        }, CONFIG.NAVIGATION.UPDATE_INTERVAL);
    }

    /**
     * Update navigation state
     */
    private updateNavigation() {
        if (!this.isNavigating || !this.route) return;

        // Simulate progress
        this.simulatedProgress += 2;

        const currentStep = this.route.steps[this.currentStepIndex];
        if (!currentStep) {
            this.arrivedAtDestination();
            return;
        }

        const remainingDistance = currentStep.distance - this.simulatedProgress;

        // Check if completed current step
        if (this.simulatedProgress >= currentStep.distance) {
            this.moveToNextStep();
        }

        // Announce distance updates
        this.announceDistanceUpdate(remainingDistance);
    }

    /**
     * Move to next route step
     */
    private moveToNextStep() {
        this.currentStepIndex++;
        this.simulatedProgress = 0;

        if (this.currentStepIndex >= this.route!.steps.length) {
            this.arrivedAtDestination();
        } else {
            this.announceCurrentInstruction();
        }
    }

    /**
     * Announce current instruction
     */
    private announceCurrentInstruction() {
        const step = this.route!.steps[this.currentStepIndex];
        if (!step) return;

        this.currentInstruction = step.instruction;
        audioEngine.announceInstruction(step.instruction, step.distance);
    }

    /**
     * Announce distance updates
     */
    private announceDistanceUpdate(distance: number) {
        const announcePoints = [50, 20, 10];

        for (const point of announcePoints) {
            if (Math.abs(distance - point) < 2) {
                audioEngine.speak(`${point} meters`, CONFIG.AUDIO.ALERT_PRIORITY.NORMAL);
                break;
            }
        }
    }

    /**
     * Calculate remaining distance
     */
    calculateRemainingDistance(): number {
        if (!this.route) return 0;

        let remaining = 0;
        for (let i = this.currentStepIndex; i < this.route.steps.length; i++) {
            remaining += this.route.steps[i].distance;
        }
        remaining -= this.simulatedProgress;

        return Math.max(0, remaining);
    }

    /**
     * Calculate ETA
     */
    calculateETA(): string {
        const remaining = this.calculateRemainingDistance();
        const speed = CONFIG.NAVIGATION.WALKING_SPEED_AVG;
        const seconds = remaining / speed;
        const minutes = Math.floor(seconds / 60);
        return `${minutes} min`;
    }

    /**
     * Arrived at destination
     */
    private async arrivedAtDestination() {
        audioEngine.announceSystem('NAVIGATION_ENDED');

        // Save to history
        await storage.addToHistory({
            from: this.route!.origin,
            to: this.route!.destination,
            distance: this.route!.totalDistance,
            duration: this.route!.totalDuration,
        });

        this.stopNavigation();
    }

    /**
     * Stop navigation
     */
    stopNavigation() {
        this.isNavigating = false;

        if (this.locationSubscription) {
            this.locationSubscription.remove();
            this.locationSubscription = null;
        }

        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }

        this.currentStepIndex = 0;
        this.simulatedProgress = 0;
        this.currentInstruction = null;
    }

    /**
     * Get navigation status
     */
    getStatus() {
        return {
            isNavigating: this.isNavigating,
            currentPosition: this.currentPosition,
            destination: this.destination,
            remainingDistance: this.calculateRemainingDistance(),
            eta: this.calculateETA(),
            currentInstruction: this.currentInstruction,
        };
    }
}

export const navigationEngine = new NavigationEngine();
