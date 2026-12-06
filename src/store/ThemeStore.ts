import { makeAutoObservable, runInAction } from 'mobx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkColors, lightColors, ThemeColors } from '../theme/styles';

const THEME_STORAGE_KEY = 'dealbreaker.theme.v1';

class ThemeStore {
    isDark = false;

    constructor() {
        makeAutoObservable(this);
        this.hydrate();
    }

    get colors(): ThemeColors {
        return this.isDark ? darkColors : lightColors;
    }

    async hydrate(): Promise<void> {
        try {
            const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
            if (saved === 'dark' || saved === 'light') {
                runInAction(() => {
                    this.isDark = saved === 'dark';
                });
            }
        } catch {
            // Ignore storage errors and keep default light theme
        }
    }

    toggleTheme(): void {
        this.isDark = !this.isDark;
        AsyncStorage.setItem(THEME_STORAGE_KEY, this.isDark ? 'dark' : 'light').catch(() => {});
    }

    setDark(value: boolean): void {
        this.isDark = value;
        AsyncStorage.setItem(THEME_STORAGE_KEY, value ? 'dark' : 'light').catch(() => {});
    }
}

export const themeStore = new ThemeStore();
