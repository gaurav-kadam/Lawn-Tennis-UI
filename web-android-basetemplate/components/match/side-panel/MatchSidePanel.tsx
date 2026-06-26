import React from 'react';
import { ScrollView, Text, View } from 'react-native';

import { MatchEvent } from '@/components/match/types/match.types';
import { useTheme } from '@/theme/themeContext';

type Props = {
  logs: MatchEvent[];
};

export default function MatchSidePanel({ logs }: Props) {
  const theme = useTheme();

  return (
    <View
      style={{
        flex: 1,
        height: '100%',
        minHeight: 0,
        marginRight: theme.spacing.sm,
      }}
    >
      <View
        style={{
          flex: 1,
          height: '100%',
          padding: theme.spacing.md,
          borderRadius: theme.radius.lg,
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: theme.colors.border,
          ...theme.shadow.medium,
        }}
      >
        <Text style={{
          fontSize: theme.typography.sizes.small,
          fontWeight: '800' as const,
          color: theme.colors.textPrimary,
          marginBottom: theme.spacing.md,
          fontFamily: theme.typography.fontFamily,
          letterSpacing: 0.5,
          textTransform: 'uppercase',
        }}>
          Activity Log
        </Text>

        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator
          contentContainerStyle={{ gap: theme.spacing.sm, paddingBottom: theme.spacing.md }}
        >
          {logs.length === 0 ? (
            <Text style={{
              color: theme.colors.textSecondary,
              fontSize: theme.typography.sizes.small,
              fontFamily: theme.typography.fontFamily,
            }}>
              No activity yet.
            </Text>
          ) : (
            logs.map(item => {
              const awardedTo =
                item.type === 'PENALTY'
                  ? item.wrestler === 'RED' ? 'BLUE' : 'RED'
                  : item.wrestler;

              const isRed = awardedTo === 'RED';

              return (
                <View
                  key={item.id}
                  style={{
                    padding: theme.spacing.md,
                    borderRadius: theme.radius.md,
                    borderWidth: 1,
                    borderLeftWidth: 3,
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    borderLeftColor: isRed ? theme.colors.error : theme.colors.primary,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.xs }}>
                    <Text style={{
                      fontWeight: '800' as const,
                      fontFamily: theme.typography.fontFamily,
                      fontSize: theme.typography.sizes.small,
                      color: isRed ? theme.colors.error : theme.colors.primary,
                    }}>
                      {item.type}
                    </Text>
                    <Text style={{
                      color: theme.colors.textSecondary,
                      fontWeight: '700' as const,
                      fontSize: theme.typography.sizes.miniLabel,
                      fontFamily: theme.typography.fontFamily,
                    }}>
                      {item.time || '00:00'}
                    </Text>
                  </View>

                  {[
                    `${awardedTo} awarded ${item.points} pts`,
                    `Score: RED ${item.redScore ?? '-'} - BLUE ${item.blueScore ?? '-'}`,
                    `Move: ${item.move}`,
                    `Remarks: ${item.remarks || '-'}`,
                  ].map((line, i) => (
                    <Text key={i} style={{
                      color: theme.colors.textSecondary,
                      fontSize: theme.typography.sizes.miniLabel,
                      marginTop: theme.spacing.xs,
                      fontFamily: theme.typography.fontFamily,
                    }}>
                      {line}
                    </Text>
                  ))}
                </View>
              );
            })
          )}
        </ScrollView>
      </View>
    </View>
  );
}