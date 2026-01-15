// AsyncStorage wrapper for RouteGuide Mobile
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CONFIG } from './config';
import { UserPreferences, Favorite } from '../types';

class StorageManager {
    /**
     * Get user preferences
     */
    async getPreferences(): Promise<UserPreferences> {
        try {
            const stored = await AsyncStorage.getItem(CONFIG.STORAGE_KEYS.USER_PREFERENCES);
            return stored ? JSON.parse(stored) : CONFIG.DEFAULT_PREFERENCES;
        } catch (error) {
            console.error('Error reading preferences:', error);
            return CONFIG.DEFAULT_PREFERENCES;
        }
    }

    /**
     * Save user preferences
     */
    async savePreferences(preferences: UserPreferences): Promise<boolean> {
        try {
            await AsyncStorage.setItem(
                CONFIG.STORAGE_KEYS.USER_PREFERENCES,
                JSON.stringify(preferences)
            );
            return true;
        } catch (error) {
            console.error('Error saving preferences:', error);
            return false;
        }
    }

    /**
     * Get favorite destinations
     */
    async getFavorites(): Promise<Favorite[]> {
        try {
            const stored = await AsyncStorage.getItem(CONFIG.STORAGE_KEYS.FAVORITE_DESTINATIONS);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error reading favorites:', error);
            return [];
        }
    }

    /**
     * Add a favorite destination
     */
    async addFavorite(destination: Omit<Favorite, 'addedAt'>): Promise<boolean> {
        try {
            const favorites = await this.getFavorites();

            // Check if already exists
            const exists = favorites.some(
                fav => fav.name === destination.name ||
                    (fav.lat === destination.lat && fav.lng === destination.lng)
            );

            if (!exists) {
                favorites.push({
                    ...destination,
                    addedAt: new Date().toISOString(),
                });

                await AsyncStorage.setItem(
                    CONFIG.STORAGE_KEYS.FAVORITE_DESTINATIONS,
                    JSON.stringify(favorites)
                );
                return true;
            }

            return false;
        } catch (error) {
            console.error('Error adding favorite:', error);
            return false;
        }
    }

    /**
     * Remove a favorite destination
     */
    async removeFavorite(name: string): Promise<boolean> {
        try {
            const favorites = await this.getFavorites();
            const filtered = favorites.filter(fav => fav.name !== name);

            await AsyncStorage.setItem(
                CONFIG.STORAGE_KEYS.FAVORITE_DESTINATIONS,
                JSON.stringify(filtered)
            );
            return true;
        } catch (error) {
            console.error('Error removing favorite:', error);
            return false;
        }
    }

    /**
     * Get route history
     */
    async getHistory(): Promise<any[]> {
        try {
            const stored = await AsyncStorage.getItem(CONFIG.STORAGE_KEYS.ROUTE_HISTORY);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error reading history:', error);
            return [];
        }
    }

    /**
     * Add route to history
     */
    async addToHistory(route: any): Promise<boolean> {
        try {
            const history = await this.getHistory();

            // Keep only last 20 routes
            if (history.length >= 20) {
                history.shift();
            }

            history.push({
                ...route,
                completedAt: new Date().toISOString(),
            });

            await AsyncStorage.setItem(
                CONFIG.STORAGE_KEYS.ROUTE_HISTORY,
                JSON.stringify(history)
            );
            return true;
        } catch (error) {
            console.error('Error adding to history:', error);
            return false;
        }
    }

    /**
     * Clear all data
     */
    async clearAll(): Promise<boolean> {
        try {
            await AsyncStorage.multiRemove(Object.values(CONFIG.STORAGE_KEYS));
            return true;
        } catch (error) {
            console.error('Error clearing storage:', error);
            return false;
        }
    }
}

export const storage = new StorageManager();
