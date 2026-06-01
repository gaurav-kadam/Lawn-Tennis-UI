import React from 'react';
import {
    Modal,
    ScrollView,
    Text,
    View,
} from 'react-native';

import Button from '@/components/ui/Button';
import { useTheme } from '@/theme/themeContext';

import { SessionResult } from './types';

type Props = {
  visible: boolean;
  results: SessionResult[];
  onClose: () => void;
};

export default function MatchResultModal({
  visible,
  results,
  onClose,
}: Props) {
  const theme = useTheme();

  const totalRed = results.reduce(
    (sum, item) => sum + item.redScore,
    0
  );

  const totalBlue = results.reduce(
    (sum, item) => sum + item.blueScore,
    0
  );

  const winner =
    totalRed > totalBlue
      ? 'RED'
      : totalBlue > totalRed
      ? 'BLUE'
      : 'DRAW';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.7)',
          justifyContent: 'center',
          padding: theme.spacing.lg,
        }}
      >
        <View
          style={{
            backgroundColor: theme.colors.background,
            borderRadius: theme.radius.lg,
            padding: theme.spacing.lg,
            maxHeight: '85%',
          }}
        >
          <Text
            style={{
              fontSize: 24,
              fontWeight: '900',
              color: theme.colors.textPrimary,
              marginBottom: theme.spacing.md,
              textAlign: 'center',
            }}
          >
            Match Result
          </Text>

          <ScrollView
            showsVerticalScrollIndicator={false}
          >
            {results.map((item) => (
              <View
                key={item.session}
                style={{
                  backgroundColor:
                    theme.colors.surface,
                  padding: theme.spacing.md,
                  borderRadius: theme.radius.md,
                  marginBottom: theme.spacing.sm,
                }}
              >
                <Text
                  style={{
                    color:
                      theme.colors.textSecondary,
                    marginBottom: 4,
                    fontWeight: '700',
                  }}
                >
                  Session {item.session}
                </Text>

                <Text
                  style={{
                    color:
                      theme.colors.textPrimary,
                    fontSize: 18,
                    fontWeight: '800',
                  }}
                >
                  RED {item.redScore} - BLUE{' '}
                  {item.blueScore}
                </Text>
              </View>
            ))}
          </ScrollView>

          <View
            style={{
              marginTop: theme.spacing.md,
              borderTopWidth: 1,
              borderTopColor:
                theme.colors.border,
              paddingTop: theme.spacing.md,
            }}
          >
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: 22,
                fontWeight: '900',
                textAlign: 'center',
              }}
            >
              Final Score
            </Text>

            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: 20,
                marginTop: 8,
                textAlign: 'center',
              }}
            >
              RED {totalRed} - BLUE {totalBlue}
            </Text>

            <Text
              style={{
                fontSize: 24,
                fontWeight: '900',
                textAlign: 'center',
                marginTop: 10,
                color:
                  winner === 'RED'
                    ? '#ff4444'
                    : winner === 'BLUE'
                    ? '#4488ff'
                    : theme.colors.textPrimary,
              }}
            >
              Winner: {winner}
            </Text>
          </View>

          <Button
            title="Close"
            onPress={onClose}
            style={{
              marginTop: theme.spacing.lg,
            }}
          />
        </View>
      </View>
    </Modal>
  );
}