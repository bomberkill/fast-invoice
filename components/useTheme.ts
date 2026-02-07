import { useColorScheme } from 'react-native';
import { Colors } from '../constants/theme';
import { useStore } from '../lib/store';

export function useTheme() {
    const systemColorScheme = useColorScheme();
    const { settings } = useStore();

    // Default to system if setting is missing or 'system'
    const themeMode = settings?.themeMode || 'system';

    const isDark = themeMode === 'system'
        ? systemColorScheme === 'dark'
        : themeMode === 'dark';

    const colors = isDark ? Colors.dark : Colors.light;

    return {
        colors,
        isDark,
    };
}
