import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import Button from '@/components/ui/Button';
import { tokens } from '@/theme/token';
import { useTheme } from '@/theme/themeContext';

const ALL_REMARKS = [
  'Off Balance',
  'Grip Control',
  'Head Control',
  'Body Lock',
  'Leg Control',
  'Fake Attack',
  'Speed Advantage',
  'Strength Advantage',
  'Technical Execution',
  'Perfect Timing',
  'Counter Timing',
  'Defensive Mistake',
];

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  canSave: boolean;
  onSave: () => void;
};

function SelectedChip({
  label,
  onRemove,
  accentColor,
}: {
  label: string;
  onRemove: () => void;
  accentColor: string;
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 120,
      friction: 7,
    }).start();
  }, []);

  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });

  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [{ scale }],
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: accentColor,
        borderRadius: tokens.radius.round,
        paddingLeft: 10,
        paddingRight: 5,
        paddingVertical: 5,
        margin: 3,
      }}
    >
      <Text
        style={{
          color: '#FFFFFF',
          fontSize: tokens.typography.sizes.caption,
          fontWeight: '600',
          marginRight: 5,
          fontFamily: tokens.typography.fontFamily,
        }}
      >
        {label}
      </Text>
      <TouchableOpacity
        onPress={onRemove}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        style={{
          width: 16,
          height: 16,
          borderRadius: 8,
          backgroundColor: 'rgba(255,255,255,0.3)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text
          style={{
            color: '#FFFFFF',
            fontSize: 9,
            fontWeight: '700',
            textAlign: 'center',
            lineHeight: 16,
          }}
        >
          ✕
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function RemarksInput({
  value,
  onChangeText,
  canSave,
  onSave,
}: Props) {
  const theme = useTheme();

  const [available, setAvailable] = useState<string[]>(ALL_REMARKS);
  const [selected, setSelected] = useState<string[]>([]);
  const [customText, setCustomText] = useState('');

  useEffect(() => {
    const parts: string[] = [];
    if (selected.length > 0) parts.push(selected.join(', '));
    if (customText.trim()) parts.push(customText.trim());
    onChangeText(parts.join(' - '));
  }, [selected, customText]);

  const selectChip = useCallback((remark: string) => {
    setAvailable(prev => prev.filter(r => r !== remark));
    setSelected(prev => [...prev, remark]);
  }, []);

  const removeChip = useCallback((remark: string) => {
    setSelected(prev => prev.filter(r => r !== remark));
    setAvailable(prev => {
      const restored = new Set([...prev, remark]);
      return ALL_REMARKS.filter(r => restored.has(r));
    });
  }, []);

  return (
    <View style={{ gap: tokens.spacing.sm }}>

      {/* Available chips */}
      {available.length > 0 && (
        <View>
          <Text
            style={{
              fontSize: tokens.typography.sizes.miniLabel,
              color: theme.colors.textSecondary,
              fontWeight: '700',
              letterSpacing: 0.6,
              textTransform: 'uppercase',
              marginBottom: 6,
              fontFamily: tokens.typography.fontFamily,
            }}
          >
            Quick Add
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {available.map(remark => (
              <TouchableOpacity
                key={remark}
                onPress={() => selectChip(remark)}
                activeOpacity={0.65}
                style={{
                  paddingHorizontal: 11,
                  paddingVertical: 5,
                  borderRadius: tokens.radius.round,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surface,
                }}
              >
                <Text
                  style={{
                    color: theme.colors.textSecondary,
                    fontSize: tokens.typography.sizes.caption,
                    fontWeight: '600',
                    fontFamily: tokens.typography.fontFamily,
                  }}
                >
                  {remark}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Tag input area + Save button in the same row (original layout) */}
      <View style={{ flexDirection: 'row', gap: tokens.spacing.sm, alignItems: 'stretch' }}>
        {/* Tag input: selected chips + free-text input */}
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            minHeight: 52,
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: tokens.radius.md,
            backgroundColor: '#FFFFFF',
            padding: 4,
          }}
        >
          {selected.map(remark => (
            <SelectedChip
              key={remark}
              label={remark}
              onRemove={() => removeChip(remark)}
              accentColor={'#1c1b1b'}
            />
          ))}

          <TextInput
            value={customText}
            onChangeText={setCustomText}
            placeholder={
              selected.length > 0 ? 'Type more...' : 'Additional remarks...'
            }
            placeholderTextColor={theme.colors.textSecondary}
            multiline
            style={[
              {
                flex: 1,
                minWidth: 80,
                color: theme.colors.textPrimary,
                fontSize: tokens.typography.sizes.small,
                fontFamily: tokens.typography.fontFamily,
                paddingHorizontal: 6,
                paddingVertical: 5,
              },
              { outlineStyle: 'none' } as any,
            ]}
          />
        </View>

        <Button
          title="SAVE EVENT"
          variant="outline"
          disabled={!canSave}
          onPress={onSave}
        />
      </View>
    </View>
  );
}
