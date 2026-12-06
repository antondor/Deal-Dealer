import { Dimensions } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';

export interface ThemeColors {
    appBg: string;
    cardBg: string;
    mutedBg: string;
    ink: string;
    subInk: string;
    accent: string;
    accentForeground: string;
    accentSoft: string;
    done: string;
    doneSoft: string;
    active: string;
    activeSoft: string;
    danger: string;
    dangerSoft: string;
    border: string;
    overlay: string;
}

export const lightColors: ThemeColors = {
    appBg: '#E7E5F0',
    cardBg: '#FFFFFF',
    mutedBg: '#DCD9EA',
    ink: '#141320',
    subInk: '#4B4963',
    accent: '#544CE6',
    accentForeground: '#FFFFFF',
    accentSoft: '#E2E0FF',
    done: '#059669',
    doneSoft: '#D1FAE5',
    active: '#B45309',
    activeSoft: '#FEF3C7',
    danger: '#E11D48',
    dangerSoft: '#FFE4E6',
    border: '#CECAE0',
    overlay: 'rgba(20, 19, 32, 0.5)',
};

export const darkColors: ThemeColors = {
    appBg: '#14131C',
    cardBg: '#1D1C28',
    mutedBg: '#272636',
    ink: '#F1F0F7',
    subInk: '#9B99B3',
    accent: '#7C74FF',
    accentForeground: '#FFFFFF',
    accentSoft: '#2B2848',
    done: '#34D399',
    doneSoft: '#133A2E',
    active: '#FBBF24',
    activeSoft: '#3B2D14',
    danger: '#FB7185',
    dangerSoft: '#3F1924',
    border: '#2E2D3F',
    overlay: 'rgba(8, 7, 12, 0.68)',
};

// Default export for static references
export const colors = lightColors;

export function initBaseStyles(): void {
    const { width } = Dimensions.get('window');
    EStyleSheet.build({
        $rem: width / 375,
        $appBg: lightColors.appBg,
        $cardBg: lightColors.cardBg,
        $mutedBg: lightColors.mutedBg,
        $ink: lightColors.ink,
        $subInk: lightColors.subInk,
        $accent: lightColors.accent,
        $border: lightColors.border,
    });
}
