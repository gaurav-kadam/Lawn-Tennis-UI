import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextStyle,
  View,
} from 'react-native';

import { MOVE_IMAGES } from '@/components/constants/moveImages';
import { PointType, SCORING_MOVES } from '@/components/constants/scoringMoves';
import { MatchEvent, Wrestler } from '@/components/match/types/match.types';
import { useTheme } from '@/theme/themeContext';

import CustomMoveModal from '@/components/match/scoring/CustomMoveModal';
import MoveSelector from '@/components/match/scoring/MoveSelector';
import PointTypeSelector from '@/components/match/scoring/PointTypeSelector';
import RemarksInput from '@/components/match/scoring/RemarksInput';
import ScoreSelector from '@/components/match/scoring/ScoreSelector';

type Props = {
  selectedWrestler: Wrestler | null;
  onSelectWrestler: (wrestler: Wrestler) => void;
  redPlayerName?: string;
  bluePlayerName?: string;
  running: boolean;
  timerString: string;
  session: number;
  onAddEvent: (event: MatchEvent) => void;
};

export default function MatchBody({
  selectedWrestler,
  onSelectWrestler,
  redPlayerName = 'Red Player',
  bluePlayerName = 'Blue Player',
  running,
  timerString,
  session,
  onAddEvent,
}: Props) {
  const theme = useTheme();

  const [selectedType, setSelectedType] = useState<PointType>('ATTACKING');
  const [selectedMove, setSelectedMove] = useState<string | null>(null);
  const [selectedPoints, setSelectedPoints] = useState<number | null>(null);
  const [customMove, setCustomMove] = useState('');
  const [remarks, setRemarks] = useState('');
  const [remarksResetKey, setRemarksResetKey] = useState(0);
  const [customMoveModalOpen, setCustomMoveModalOpen] = useState(false);
  const [movesData, setMovesData] =
    useState<Record<PointType, string[]>>(SCORING_MOVES);

  const currentMoves = movesData[selectedType] || SCORING_MOVES[selectedType] || [];

  const isDisqualificationType = selectedType === 'DISQUALIFICATION';
  const isVictoryType = selectedType === 'VICTORY' || isDisqualificationType;

  const activeTheme = useMemo(() => {
    if (!selectedWrestler) {
      return {
        bg: theme.colors.surface,
        border: theme.colors.border,
        text: theme.colors.textPrimary,
      };
    }
    const isRed = selectedWrestler === 'RED';
    return {
      bg: isRed ? 'rgba(239, 68, 68, 0.12)' : 'rgba(99, 102, 241, 0.12)',
      border: isRed ? '#EF4444' : '#6366F1',
      text: isRed ? '#EF4444' : '#6366F1',
    };
  }, [selectedWrestler, theme]);

  const canSave = useMemo(() => {
    if (!selectedWrestler) return false;
    if (isDisqualificationType) return true;
    if (!selectedMove) return false;
    if (selectedType === 'VICTORY') return true;
    return selectedPoints !== null;
  }, [selectedWrestler, selectedMove, selectedPoints, selectedType, isDisqualificationType]);

  const saveEvent = () => {
    if (!running) {
      if (Platform.OS === 'web') window.alert('Start timer first');
      return;
    }
    if (!selectedWrestler) return;

    onAddEvent({
      id: Date.now().toString(),
      wrestler: selectedWrestler,
      type: selectedType,
      move: isDisqualificationType ? 'Disqualification' : selectedMove || '',
      points: isVictoryType ? 0 : selectedPoints || 0,
      remarks,
      session,
      time: timerString,
    });

    setSelectedMove(null);
    setSelectedPoints(null);
    setRemarksResetKey(k => k + 1);
  };

  const handleAddCustomMove = () => {
    const moveName = customMove.trim();
    if (!moveName || isDisqualificationType) return;
    const existingMove = currentMoves.find(
      (move) => move.toLowerCase() === moveName.toLowerCase()
    );

    setMovesData((prev) => {
      const moves = prev[selectedType] || [];
      const alreadyExists = moves.some(
        (move) => move.toLowerCase() === moveName.toLowerCase()
      );
      if (alreadyExists) return prev;
      return { ...prev, [selectedType]: [...moves, moveName] };
    });

    setSelectedMove(existingMove || moveName);
    setCustomMove('');
    setCustomMoveModalOpen(false);
  };

  const teamNameStyle: TextStyle = {
    fontSize: theme.typography.sizes.small,
    fontWeight: theme.typography.weights.heavy,
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily,
  };

  const teamSubStyle: TextStyle = {
    fontSize: theme.typography.sizes.miniLabel,
    fontWeight: theme.typography.weights.bold,
    marginTop: 2,
    letterSpacing: 0.5,
    fontFamily: theme.typography.fontFamily,
  };

  const sectionLabel = (label: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 6, gap: 6 }}>
      <View style={{ width: 3, height: 12, borderRadius: 2, backgroundColor: activeTheme.border }} />
      <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.sizes.caption, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' }}>{label}</Text>
    </View>
  );

  return (
    <View
      style={{
        flex: 1,
        flexDirection: 'column',
        backgroundColor: theme.colors.matchScreen.headerColor,
        padding: theme.spacing.sm,
        gap: theme.spacing.sm,
      }}
    >
      {/* PLAYER SELECTION ROW */}
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
        <Pressable
          onPress={() => onSelectWrestler('RED')}
          style={{
            flex: 1,
            alignItems: 'center',
            height: 80,
            justifyContent: 'center',
            borderLeftWidth: 4,
            borderTopWidth: 1,
            borderRightWidth: 1,
            borderBottomWidth: 1,
            borderLeftColor: theme.colors.error,
            borderTopColor: selectedWrestler === 'RED' ? theme.colors.error : theme.colors.border,
            borderRightColor: selectedWrestler === 'RED' ? theme.colors.error : theme.colors.border,
            borderBottomColor: selectedWrestler === 'RED' ? theme.colors.error : theme.colors.border,
            borderRadius: theme.radius.md,
            paddingVertical: theme.spacing.sm,
            paddingHorizontal: theme.spacing.md,
            backgroundColor: selectedWrestler === 'RED' ? `${theme.colors.error}12` : theme.colors.surface,
            ...theme.shadow.light,
          }}
        >
          <Text numberOfLines={1} style={teamNameStyle}>{redPlayerName}</Text>
          <Text style={[teamSubStyle, { color: theme.colors.error }]}>RED CORNER</Text>
        </Pressable>

        <Pressable
          onPress={() => onSelectWrestler('BLUE')}
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            borderLeftWidth: 4,
            borderTopWidth: 1,
            borderRightWidth: 1,
            borderBottomWidth: 1,
            borderLeftColor: theme.colors.primary,
            borderTopColor: selectedWrestler === 'BLUE' ? theme.colors.primary : theme.colors.border,
            borderRightColor: selectedWrestler === 'BLUE' ? theme.colors.primary : theme.colors.border,
            borderBottomColor: selectedWrestler === 'BLUE' ? theme.colors.primary : theme.colors.border,
            borderRadius: theme.radius.md,
            paddingVertical: theme.spacing.sm,
            paddingHorizontal: theme.spacing.md,
            backgroundColor: selectedWrestler === 'BLUE' ? `${theme.colors.primary}12` : theme.colors.surface,
            ...theme.shadow.light,
          }}
        >
          <Text numberOfLines={1} style={teamNameStyle}>{bluePlayerName}</Text>
          <Text style={[teamSubStyle, { color: theme.colors.primary }]}>BLUE CORNER</Text>
        </Pressable>
      </View>

      {/* SCORING CARD */}
      <View
        style={{
          flex: 1,
          padding: theme.spacing.md,
          borderRadius: theme.radius.lg,
          backgroundColor: theme.colors.matchScreen.scoreboard.bg,
          borderWidth: 1,
          borderTopWidth: 3,
          borderColor: theme.colors.matchScreen.scoreboard.border,
          borderTopColor:
            selectedWrestler === 'RED'
              ? theme.colors.error
              : selectedWrestler === 'BLUE'
              ? theme.colors.primary
              : theme.colors.border,
          flexDirection: 'column',
          ...theme.shadow.medium,
        }}
      >
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: theme.spacing.md }}
        >
          {sectionLabel('Point Type')}
          <PointTypeSelector
            selectedType={selectedType}
            onSelect={setSelectedType}
            activeStyle={activeTheme}
          />

          {!isDisqualificationType && (
            <>
              {sectionLabel('Select Move')}
              <MoveSelector
                moves={currentMoves}
                selectedMove={selectedMove}
                moveImages={MOVE_IMAGES}
                onSelect={setSelectedMove}
                onAddCustom={() => setCustomMoveModalOpen(true)}
                activeStyle={activeTheme}
              />
            </>
          )}
        </ScrollView>

        <View style={{ paddingTop: theme.spacing.sm, borderTopWidth: 1, borderTopColor: theme.colors.border }}>
          {!isVictoryType && (
            <>
              {sectionLabel('Select Score')}
              <ScoreSelector
                selectedPoints={selectedPoints}
                onSelect={setSelectedPoints}
                activeStyle={activeTheme}
              />
            </>
          )}

          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: isVictoryType ? 0 : theme.spacing.sm, marginBottom: 6, gap: 6 }}>
            <View style={{ width: 3, height: 12, borderRadius: 2, backgroundColor: activeTheme.border }} />
            <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.sizes.caption, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' }}>Remarks</Text>
          </View>

          <RemarksInput
            key={remarksResetKey}
            value={remarks}
            onChangeText={setRemarks}
            canSave={canSave}
            onSave={saveEvent}
          />
        </View>
      </View>

      <CustomMoveModal
        visible={customMoveModalOpen}
        value={customMove}
        onChangeText={setCustomMove}
        onClose={() => {
          setCustomMove('');
          setCustomMoveModalOpen(false);
        }}
        onAdd={handleAddCustomMove}
      />
    </View>
  );
}
