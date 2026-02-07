import { useEffect, useState } from 'react';
import type { TextInputProps } from 'react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../useTheme';
import { ThemedInput } from './ThemedInput';

interface AutocompleteInputProps extends TextInputProps {
    label?: string;
    error?: string;
    data: string[];
    onSelect: (value: string) => void;
    value: string;
    onChangeText: (text: string) => void;
}

export function AutocompleteInput({ label, error, data, onSelect, value, onChangeText, ...props }: AutocompleteInputProps) {
    const [filteredData, setFilteredData] = useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const { colors } = useTheme();

    useEffect(() => {
        if (value && value.length > 1 && showSuggestions) {
            const lower = value.toLowerCase();
            const matches = data.filter(item => item.toLowerCase().includes(lower) && item !== value).slice(0, 5);
            setFilteredData(matches);
        } else {
            setFilteredData([]);
        }
    }, [value, data, showSuggestions]);

    const handleSelect = (item: string) => {
        onSelect(item);
        setFilteredData([]);
        setShowSuggestions(false);
    };

    return (
        <View style={styles.container}>
            <ThemedInput
                label={label}
                error={error}
                value={value}
                onChangeText={(txt) => {
                    onChangeText(txt);
                    setShowSuggestions(true);
                }}
                onBlur={() => {
                    // Delay closing so click on item registers
                    setTimeout(() => setShowSuggestions(false), 200);
                }}
                {...props}
            />

            {filteredData.length > 0 && (
                <View style={[styles.suggestionsContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    {filteredData.map((item, index) => (
                        <Pressable
                            key={index}
                            style={[styles.suggestionItem, { borderBottomColor: colors.border }]}
                            onPress={() => handleSelect(item)}
                        >
                            <Text style={[styles.suggestionText, { color: colors.text }]}>{item}</Text>
                        </Pressable>
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { zIndex: 10 },
    suggestionsContainer: {
        position: 'absolute',
        top: 65, // Adjust based on input height/label
        left: 0,
        right: 0,
        borderWidth: 1,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
        zIndex: 100, // Important for overlay
        maxHeight: 200,
    },
    suggestionItem: {
        padding: 12,
        borderBottomWidth: 1,
    },
    suggestionText: {
        fontSize: 14,
    }
});
