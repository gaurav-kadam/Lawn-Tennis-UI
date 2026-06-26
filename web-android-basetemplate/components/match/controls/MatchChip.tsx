import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, StyleProp, Text, View, ViewStyle } from 'react-native';

import { useTheme } from '@/theme/themeContext';

type Props = {
  label: string | number;
  active?: boolean;
  onPress?: () => void;
  icon?: any;
  image?: any;
  style?: StyleProp<ViewStyle>;

  // ✅ NEW: wrestler/theme override
  activeStyle?: {
    bg: string;
    border: string;
    text: string;
  };
};

export default function MatchChip({
  label,
  active = false,
  onPress,
  icon,
  image,
  activeStyle,
  style,
}: Props) {
  const theme = useTheme();

  const backgroundColor = active
    ? activeStyle?.bg ?? theme.colors.primary
    : theme.colors.surface;

  const borderColor = active
    ? activeStyle?.border ?? theme.colors.primary
    : theme.colors.border;

  const textColor = active
    ? activeStyle?.text ?? theme.colors.surface
    : theme.colors.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      style={[
        {
          flexGrow: 1,
          minWidth: 80,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          borderRadius: theme.radius.md,

          backgroundColor,
          borderWidth: 1,
          borderColor,

          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
        }}
      >
        {image && (
          <Image
            source={image}
            style={{
              width: 22,
              height: 22,
              resizeMode: 'contain',
            }}
          />
        )}

        {!image && icon && (
          <Ionicons
            name={icon}
            size={16}
            color={textColor}
          />
        )}

        <Text
          style={{
            color: textColor,
            fontWeight: '700',
            fontSize: theme.typography.sizes.small,
            fontFamily: theme.typography.fontFamily,
          }}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
