import { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, PressableProps, StyleSheet, Text } from 'react-native';
import { useTheme } from '../useTheme';

interface ThemedButtonProps extends PressableProps {
    title: string;
    variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
    icon?: LucideIcon;
    loading?: boolean;
}

export function ThemedButton({ title, variant = 'primary', icon: Icon, loading, style, disabled, ...props }: ThemedButtonProps) {
    const { colors } = useTheme();

    const getBackgroundColor = () => {
        if (disabled) return colors.textTertiary; // Gray 400
        switch (variant) {
            case 'primary': return colors.primary;
            case 'secondary': return colors.surfaceHighlight; // Gray 100/800
            case 'danger': return colors.danger;
            case 'outline': return 'transparent';
            case 'ghost': return 'transparent';
            default: return colors.primary;
        }
    };

    const getTextColor = () => {
        if (disabled) return colors.surface;
        if (variant === 'outline') return colors.primary;
        if (variant === 'ghost') return colors.textSecondary;
        if (variant === 'secondary') return colors.text;
        return colors.primaryForeground;
    };

    const getBorderColor = () => {
        if (disabled) return 'transparent';
        if (variant === 'outline') return colors.primary;
        return 'transparent';
    };

    return (
        <Pressable
            style={[
                styles.button,
                {
                    backgroundColor: getBackgroundColor(),
                    borderColor: getBorderColor(),
                    borderWidth: variant === 'outline' ? 1 : 0
                },
                typeof style === 'object' ? style : undefined
            ]}
            disabled={disabled || loading}
            {...props}
        >
            {loading ? (
                <ActivityIndicator color={getTextColor()} />
            ) : (
                <>
                    {Icon && <Icon size={20} color={getTextColor()} style={{ marginRight: 8 }} />}
                    <Text style={[styles.text, { color: getTextColor() }]}>{title}</Text>
                </>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    text: {
        fontSize: 16,
        fontWeight: '600',
    }
});
