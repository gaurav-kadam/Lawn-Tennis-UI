import React from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  MatchCompletionFilter,
} from '@/hooks/usematches';

import { useTheme } from '@/theme/themeContext';

type Props = {
  value: MatchCompletionFilter;
  search: string;
  onFilterChange: (
    value: MatchCompletionFilter
  ) => void;
  onSearchChange: (
    value: string
  ) => void;
};

export default function MatchFilters({
  value,
  search,
  onFilterChange,
  onSearchChange,
}: Props) {
  const theme = useTheme();

  const filters: {
    label: string;
    value: MatchCompletionFilter;
  }[] = [
    {
      label: 'All',
      value: 'all',
    },
    {
      label: 'Completed',
      value: 'completed',
    },
    {
      label: 'Pending',
      value: 'pending',
    },
  ];

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 4,
        marginBottom: 12,
      }}
    >
      {filters.map(filter => {
        const active =
          value === filter.value;

        return (
          <Pressable
            key={filter.value}
            onPress={() =>
              onFilterChange(
                filter.value
              )
            }
            style={{
              paddingHorizontal: 14,
              paddingVertical: 6,
              borderRadius:
                theme.radius.sm,
              borderWidth: 1,
              borderColor: active
                ? theme.colors.primary
                : theme.colors.border,
              backgroundColor: active
                ? theme.colors.primary
                : theme.colors.surface,
            }}
          >
            <Text
              style={{
                fontSize:
                  theme.typography.sizes
                    .caption,
                fontWeight: active
                  ? '700'
                  : '500',
                color: active
                  ? '#fff'
                  : theme.colors
                      .textSecondary,
                fontFamily:
                  theme.typography
                    .fontFamily,
              }}
            >
              {filter.label}
            </Text>
          </Pressable>
        );
      })}

      <View
        style={{
          flex: 1,
        }}
      />

      <TextInput
        value={search}
        onChangeText={
          onSearchChange
        }
        placeholder="Search..."
        placeholderTextColor={
          theme.colors.textSecondary
        }
        style={
          {
            height: 32,
            width: 180,
            borderWidth: 1,
            borderColor:
              theme.colors.border,
            borderRadius:
              theme.radius.sm,
            backgroundColor:
              theme.colors.surface,
            paddingHorizontal: 10,
            fontSize: 13,
            color:
              theme.colors.textPrimary,
            fontFamily:
              theme.typography
                .fontFamily,
            outlineStyle: 'none',
          } as any
        }
      />
    </View>
  );
}