import React from 'react';

import {
  Pressable,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

import { Wrestler } from '@/components/match/types/match.types';
import Button from '@/components/ui/Button';

import { useTheme } from '../../../theme/themeContext';

type Props = {
  selectedWrestler: Wrestler | null;
  onSelectWrestler: (wrestler: Wrestler) => void;

  redScore: number;
  blueScore: number;

  timer: string;
  running: boolean;
  session: number;

  onToggleTimer: () => void;
  onEndMatch: () => void;
  onUndo: () => void;
  onResetMatch: () => void;

  undoDisabled: boolean;
};

export default function MatchHeader({
  selectedWrestler,
  onSelectWrestler,
  redScore,
  blueScore,
  timer,
  running,
  session,
  onToggleTimer,
  onEndMatch,
  onUndo,
  onResetMatch,
  undoDisabled,
}: Props) {
  const theme = useTheme();
  const styles = createStyles(theme);

  const teamTextStyle: TextStyle = {
    fontSize: theme.typography.sizes.h1,
    fontWeight: '800',
    color: theme.colors.surface,
    fontFamily: theme.typography.fontFamily,
  };

  const scoreTextStyle: TextStyle = {
    fontSize: theme.typography.sizes.h1,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily,
  };

  const teamBoxStyle = (
    wrestler: Wrestler,
    active: boolean
  ): ViewStyle => ({
    ...styles.teamBox,
    backgroundColor:
      wrestler === 'RED'
        ? theme.colors.error
        : theme.colors.primary,
    borderWidth: active ? theme.spacing.xs : 0,
    borderColor: theme.colors.textPrimary,
  });

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => onSelectWrestler('RED')}
        style={teamBoxStyle('RED', selectedWrestler === 'RED')}
      >
        <Text style={teamTextStyle}>RED</Text>
      </Pressable>

      <View style={styles.centerSection}>
        <View style={styles.scoreBox}>
          <Text style={scoreTextStyle}>{redScore}</Text>
        </View>

        <View style={styles.controls}>
          <Button
            title={running ? 'Pause' : 'Start'}
            size="sm"
            variant="primary"
            onPress={onToggleTimer}
          />

          <Button
            title={session === 1 ? 'End Session' : 'End Match'}
            size="sm"
            variant="danger"
            onPress={onEndMatch}
          />

          <View style={styles.timerBox}>
            <Text style={styles.timerText}>
              {timer}
            </Text>

            <Text style={styles.sessionText}>
              Session {session}
            </Text>
          </View>

          <Button
            title="Undo"
            size="sm"
            variant="outline"
            disabled={undoDisabled}
            onPress={onUndo}
          />

          <Button
            title="Reset"
            size="sm"
            variant="outline"
            onPress={onResetMatch}
          />
        </View>

        <View style={styles.scoreBox}>
          <Text style={scoreTextStyle}>{blueScore}</Text>
        </View>
      </View>

      <Pressable
        onPress={() => onSelectWrestler('BLUE')}
        style={teamBoxStyle('BLUE', selectedWrestler === 'BLUE')}
      >
        <Text style={teamTextStyle}>BLUE</Text>
      </Pressable>
    </View>
  );
}

const createStyles = (theme: any) => ({
  container: {
    flexDirection: 'row' as const,
    minHeight: theme.spacing.xl * 3,
    width: '100%' as const,
    backgroundColor: theme.colors.matchScreen.headerColor,
    borderRadius: theme.radius.lg,
    overflow: 'hidden' as const,
  },

  teamBox: {
    flex: 1,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },

  centerSection: {
    flex: 3,
    flexDirection: 'row' as const,
    minWidth: 0,
  },

  scoreBox: {
    minWidth: theme.spacing.xl * 2,
    paddingHorizontal: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },

  controls: {
    flex: 1,
    minWidth: 0,
    backgroundColor: theme.colors.background,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },

  timerBox: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },

  timerText: {
    color: theme.colors.textPrimary,
    fontWeight: '900' as const,
    fontSize: theme.typography.sizes.h1,
    fontFamily: theme.typography.fontFamily,
  },

  sessionText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.sizes.small,
    marginTop: theme.spacing.xs,
    fontFamily: theme.typography.fontFamily,
  },
});