import { Text, TextInput, TextStyle, TouchableOpacity, View } from 'react-native';

import Button from '@/components/ui/Button';
import { useTheme } from '@/theme/themeContext';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  canSave: boolean;
  onSave: () => void;

  activeStyle?: {
    bg: string;
    border: string;
    text: string;
  };
};

const REMARK_OPTIONS = [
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

export default function RemarksInput({
  value,
  onChangeText,
  canSave,
  onSave,
  activeStyle,
}: Props) {
  const theme = useTheme();

  const inputStyle: TextStyle = {
    borderWidth: 1,
    borderColor: activeStyle?.border ?? theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    fontSize: theme.typography.sizes.body,
    color: theme.colors.textPrimary,
    backgroundColor: theme.colors.surface,
    fontFamily: theme.typography.fontFamily,
    minHeight: theme.spacing.xl * 2,
    textAlignVertical: 'top',
  };

  const addRemark = (remark: string) => {
    if (!value.trim()) {
      onChangeText(remark);
      return;
    }

    if (value.includes(remark)) return;

    onChangeText(`${value}, ${remark}`);
  };

  return (
    <View>
      {/* Remark Chips Grid */}
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: theme.spacing.sm,
          marginBottom: theme.spacing.sm,
        }}
      >
        {REMARK_OPTIONS.map((remark) => (
          <TouchableOpacity
            key={remark}
            onPress={() => addRemark(remark)}
            style={{
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.xs,
              borderRadius: theme.radius.lg,
              borderWidth: 1,

              borderColor: activeStyle?.border ?? theme.colors.border,
              backgroundColor: activeStyle?.bg ?? theme.colors.surface,
            }}
          >
            <Text
              style={{
                color: activeStyle?.text ?? theme.colors.textPrimary,
                fontSize: theme.typography.sizes.small,
                fontFamily: theme.typography.fontFamily,
              }}
            >
              {remark}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Input + Save Row */}
      <View
        style={{
          flexDirection: 'row',
          gap: theme.spacing.sm,
          alignItems: 'stretch',
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Additional remarks..."
          placeholderTextColor={theme.colors.textSecondary}
          multiline
          style={[inputStyle, { flex: 1 }]}
        />

        <Button
          title="SAVE EVENT"
          variant="primary"
          disabled={!canSave}
          onPress={onSave}
        />
      </View>
    </View>
  );
}