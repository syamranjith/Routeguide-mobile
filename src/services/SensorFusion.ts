// Sensor Fusion for RouteGuide Mobile using expo-sensors
import { Accelerometer, Gyroscope } from 'expo-sensors';
import { CONFIG } from '../utils/config';
import { SensorData } from '../types';

class SensorFusion {
    private data: SensorData = {
        acceleration: { x: 0, y: 0, z: 0 },
        rotation: { alpha: 0, beta: 0, gamma: 0 },
        gyro: { x: 0, y: 0, z: 0 },
        speed: 0,
        heading: 0,
    };

    private stepCount: number = 0;
    private lastStepTime: number = 0;
    private isWalking: boolean = false;
    private accelerometerSubscription: any = null;
    private gyroscopeSubscription: any = null;

    async init() {
        try {
            // Set update intervals
            Accelerometer.setUpdateInterval(100);
            Gyroscope.setUpdateInterval(100);

            // Subscribe to accelerometer
            this.accelerometerSubscription = Accelerometer.addListener(({ x, y, z }) => {
                this.data.acceleration = { x, y, z };
                this.detectStep();
                this.detectFall();
            });

            // Subscribe to gyroscope
            this.gyroscopeSubscription = Gyroscope.addListener(({ x, y, z }) => {
                this.data.gyro = { x, y, z };
                this.detectSlope();
            });

            console.log('Sensor fusion initialized');
            return true;
        } catch (error) {
            console.error('Sensor initialization error:', error);
            return false;
        }
    }

    /**
     * Detect steps using accelerometer
     */
    private detectStep() {
        const { x, y, z } = this.data.acceleration;
        const magnitude = Math.sqrt(x * x + y * y + z * z);

        if (magnitude > CONFIG.SENSORS.ACCELEROMETER_THRESHOLD) {
            const now = Date.now();

            if (now - this.lastStepTime > CONFIG.SENSORS.STEP_DETECTION_WINDOW) {
                this.stepCount++;
                this.lastStepTime = now;
                this.isWalking = true;

                // Emit step event (can be listened to by other components)
                console.log('Step detected:', this.stepCount);
            }
        } else {
            if (this.isWalking && Date.now() - this.lastStepTime > 2000) {
                this.isWalking = false;
            }
        }
    }

    /**
     * Detect slope using gyroscope
     */
    private detectSlope() {
        const { y } = this.data.gyro;

        if (Math.abs(y) > CONFIG.SENSORS.GYROSCOPE_THRESHOLD) {
            const slopeType = y > 0 ? 'slope_up' : 'slope_down';
            console.log('Slope detected:', slopeType);
        }
    }

    /**
     * Detect potential fall
     */
    private detectFall() {
        const { x, y, z } = this.data.acceleration;
        const magnitude = Math.sqrt(x * x + y * y + z * z);

        if (magnitude > CONFIG.SENSORS.FALL_DETECTION_THRESHOLD) {
            console.warn('Fall detected!');
            // Can trigger emergency alert
        }
    }

    /**
     * Calculate walking speed
     */
    calculateSpeed(): number {
        if (!this.isWalking) return 0;

        const stepFrequency = this.stepCount / ((Date.now() - this.lastStepTime) / 1000);
        this.data.speed = stepFrequency * 0.7;

        return this.data.speed;
    }

    /**
     * Get sensor status
     */
    getStatus() {
        return {
            walking: this.isWalking,
            stepCount: this.stepCount,
            speed: this.data.speed,
            acceleration: this.data.acceleration,
            gyro: this.data.gyro,
        };
    }

    /**
     * Stop sensors
     */
    stop() {
        if (this.accelerometerSubscription) {
            this.accelerometerSubscription.remove();
        }
        if (this.gyroscopeSubscription) {
            this.gyroscopeSubscription.remove();
        }
        this.isWalking = false;
    }
}

export const sensorFusion = new SensorFusion();
