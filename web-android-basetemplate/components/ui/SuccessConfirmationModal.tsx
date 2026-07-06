import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, Modal, Text, View } from 'react-native';
import { useTheme } from '@/theme/themeContext';
import { tokens } from '@/theme/token';
import Button from '@/components/ui/Button';

export type ActionType = 'CREATE' | 'UPDATE' | 'DELETE';

type Props = {
  visible: boolean;
  actionType: ActionType;
  entityName: string;
  onClose: () => void;
  title?: string;
  message?: string;
};

const ACTION_MESSAGES: Record<ActionType, (entity: string) => string> = {
  CREATE: (e) => `${e} created successfully.`,
  UPDATE: (e) => `${e} updated successfully.`,
  DELETE: (e) => `${e} deleted successfully.`,
};

export default function SuccessConfirmationModal({
  visible,
  actionType,
  entityName,
  onClose,
  title = 'Success',
  message,
}: Props) {
  const theme = useTheme();
  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
          tension: 120,
          friction: 8,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scale.setValue(0.85);
      opacity.setValue(0);
    }
  }, [visible]);

  const displayMessage = message ?? ACTION_MESSAGES[actionType](entityName);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.4)',
        padding: tokens.spacing.lg,
      }}>
        <Animated.View style={{
          width: '100%',
          maxWidth: 380,
          backgroundColor: theme.colors.surface,
          borderRadius: tokens.radius.lg,
          padding: tokens.spacing.xl,
          alignItems: 'center',
          borderWidth: 1,
          borderColor: theme.colors.border,
          transform: [{ scale }],
          opacity,
          ...tokens.shadow.light,
        }}>
          {/* Check icon */}
          <View style={{
            width: 68,
            height: 68,
            borderRadius: 34,
            backgroundColor: tokens.colors.actions?.saveBg ?? 'rgba(34,197,94,0.12)',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: tokens.spacing.md,
          }}>
            <Ionicons name="checkmark-circle" size={42} color={tokens.colors.success} />
          </View>

          {/* Title */}
          <Text style={{
            fontSize: theme.typography.sizes.h3,
            fontWeight: '700',
            color: theme.colors.textPrimary,
            fontFamily: theme.typography.fontFamily,
            marginBottom: tokens.spacing.xs,
            textAlign: 'center',
          }}>
            {title}
          </Text>

          {/* Message */}
          <Text style={{
            fontSize: theme.typography.sizes.body,
            color: theme.colors.textSecondary,
            fontFamily: theme.typography.fontFamily,
            textAlign: 'center',
            marginBottom: tokens.spacing.xl,
            lineHeight: 22,
          }}>
            {displayMessage}
          </Text>

          {/* OK button */}
          <Button
            title="OK"
            variant="primary"
            size="md"
            onPress={onClose}
            style={{ width: '100%' }}
          />
        </Animated.View>
      </View>
    </Modal>
  );
}
