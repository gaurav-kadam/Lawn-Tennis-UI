import React, { useMemo, useState } from 'react';
import {
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { MOVE_IMAGES } from '@/components/constants/moveImages';
import { PointType, SCORING_MOVES } from '@/components/constants/scoringMoves';
import MatchSidePanel from '@/components/match/side-panel/MatchSidePanel';
import { MatchEvent, Wrestler } from '@/components/match/types/match.types';
import { useTheme } from '@/theme/themeContext';

import CustomMoveModal from '@/components/match/scoring/CustomMoveModal';
import MoveSelector from '@/components/match/scoring/MoveSelector';
import PointTypeSelector from '@/components/match/scoring/PointTypeSelector';
import RemarksInput from '@/components/match/scoring/RemarksInput';
import ScoreSelector from '@/components/match/scoring/ScoreSelector';
import ScoringStatus from '@/components/match/scoring/ScoringStatus';

type Props = {
  selectedWrestler: Wrestler | null;
  logs: MatchEvent[];
  running: boolean;
  timerString: string;
  session: number;
  onAddEvent: (event: MatchEvent) => void;
};

export default function MatchBody({
  selectedWrestler,
  logs,
  running,
  timerString,
  session,
  onAddEvent,
}: Props) {
  const theme = useTheme();

  const [selectedType, setSelectedType] =
    useState<PointType>('ATTACKING');
  const [selectedMove, setSelectedMove] = useState<string | null>(null);
  const [selectedPoints, setSelectedPoints] = useState<number | null>(null);
  const [customMove, setCustomMove] = useState('');
  const [remarks, setRemarks] = useState('');
  const [customMoveModalOpen, setCustomMoveModalOpen] = useState(false);
  const [movesData, setMovesData] =
    useState<Record<PointType, string[]>>(SCORING_MOVES);

  const currentMoves =
    movesData[selectedType] || SCORING_MOVES[selectedType] || [];

  const isDisqualificationType = selectedType === 'DISQUALIFICATION';
  const isVictoryType =
    selectedType === 'VICTORY' || isDisqualificationType;

  // 🎯 Wrestler theme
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
      bg: isRed
        ? 'rgba(239, 68, 68, 0.12)'
        : 'rgba(99, 102, 241, 0.12)',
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
  }, [
    selectedWrestler,
    selectedMove,
    selectedPoints,
    selectedType,
    isDisqualificationType,
  ]);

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
    setRemarks('');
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

      return {
        ...prev,
        [selectedType]: [...moves, moveName],
      };
    });

    setSelectedMove(existingMove || moveName);
    setCustomMove('');
    setCustomMoveModalOpen(false);
  };

  return (
    <View
      style={{
        flex: 1,
        flexDirection: 'row',
        gap: theme.spacing.md,
        paddingTop: theme.spacing.md,
        backgroundColor: theme.colors.matchScreen.headerColor,
      }}
    >
      {/* LEFT CARD */}
      <View style={{ flex: 1, marginLeft: theme.spacing.sm }}>
        <View
          style={{
            flex: 1,
            padding: theme.spacing.md,
            borderRadius: theme.radius.lg,
            backgroundColor: theme.colors.matchScreen.scoreboard.bg,
            borderWidth: 1,
            borderTopWidth: 3,
            borderColor: theme.colors.matchScreen.scoreboard.border,
            borderTopColor: selectedWrestler === 'RED'
              ? theme.colors.error
              : selectedWrestler === 'BLUE'
              ? theme.colors.primary
              : theme.colors.border,
            flexDirection: 'column',
            ...theme.shadow.medium,
          }}
        >
          {/* TOP STATUS */}
          <ScoringStatus
            selectedWrestler={selectedWrestler}
            selectedMove={selectedMove}
            selectedPoints={isVictoryType ? 0 : selectedPoints}
          />

          {/* SCROLLABLE MIDDLE SECTION */}
          <ScrollView
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: theme.spacing.md,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 6, gap: 6 }}>
              <View style={{ width: 3, height: 12, borderRadius: 2, backgroundColor: activeTheme.border }} />
              <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.sizes.caption, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' }}>Point Type</Text>
            </View>

            <PointTypeSelector
              selectedType={selectedType}
              onSelect={setSelectedType}
              activeStyle={activeTheme}
            />

            {!isDisqualificationType && (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 6, gap: 6 }}>
                  <View style={{ width: 3, height: 12, borderRadius: 2, backgroundColor: activeTheme.border }} />
                  <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.sizes.caption, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' }}>Select Move</Text>
                </View>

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

          <View
            style={{
              paddingTop: theme.spacing.sm,
              borderTopWidth: 1,
              borderTopColor: theme.colors.border,
            }}
          >
            {!isVictoryType && (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 6 }}>
                  <View style={{ width: 3, height: 12, borderRadius: 2, backgroundColor: activeTheme.border }} />
                  <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.sizes.caption, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' }}>Select Score</Text>
                </View>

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
              value={remarks}
              onChangeText={setRemarks}
              canSave={canSave}
              onSave={saveEvent}
              activeStyle={activeTheme}
            />
          </View>
        </View>
      </View>

      {/* RIGHT PANEL (FIXED WIDTH) */}
      <View
        style={{
          width: 320,
          flexShrink: 0,
          alignSelf: 'stretch',
        }}
      >
        <MatchSidePanel logs={logs} />
      </View>

      {/* MODAL */}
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
