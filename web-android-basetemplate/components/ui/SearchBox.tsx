import React from 'react';
import { TextInput, View } from 'react-native';
import { useTheme } from '@/theme/themeContext';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export default function SearchBox({ value, onChangeText, placeholder = 'Search...' }: Props) {
  const theme = useTheme();

  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.surface,
      paddingHorizontal: 12,
      marginBottom: 12,
      height: 40,
    }}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textSecondary}
        style={{
          flex: 1,
          fontSize: 14,
          color: theme.colors.textPrimary,
          fontFamily: theme.typography.fontFamily,
          outlineStyle: 'none',
        } as any}
      />
    </View>
  );
}
