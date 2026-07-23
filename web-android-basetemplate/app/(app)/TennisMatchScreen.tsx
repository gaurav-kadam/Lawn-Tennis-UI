import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { useTennisMatch } from '@/components/tennis/hooks/useTennisMatch';
import { getDisplayPoints } from '@/components/tennis/logic/tennisLogic';
import { MatchFormat, PlayerId } from '@/components/tennis/types/tennis.types';
import { useTheme } from '@/theme/themeContext';

export default function TennisMatchScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();

  const player1Name = (params.player1Name as string) || 'Player 1';
  const player2Name = (params.player2Name as string) || 'Player 2';
  const matchFormat = (params.matchFormat as MatchFormat) || 'BEST_OF_3';

  const { state, addPoint, undo, resetMatch, canUndo } = useTennisMatch(
    player1Name,
    player2Name,
    matchFormat,
    'PLAYER1'
  );

  const { player1Display, player2Display } = getDisplayPoints(
    state.player1Points,
    state.player2Points
  );

  const p1Point = state.isTiebreak ? String(state.tiebreakPlayer1Points) : player1Display;
  const p2Point = state.isTiebreak ? String(state.tiebreakPlayer2Points) : player2Display;

  const totalSetsToShow = matchFormat === 'BEST_OF_3' ? 3 : 5;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>

      {/* ---------- TOP BAR ---------- */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 12,
          borderBottomWidth: 1,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: theme.colors.textPrimary, fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>

        <Text style={{ fontSize: 14, color: theme.colors.textSecondary }}>
          {matchFormat === 'BEST_OF_3' ? 'Best of 3 Sets' : 'Best of 5 Sets'}
          {state.isTiebreak ? '  •  TIEBREAK' : ''}
        </Text>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            onPress={undo}
            disabled={!canUndo}
            style={{
              paddingVertical: 6,
              paddingHorizontal: 14,
              borderRadius: 8,
              backgroundColor: canUndo ? theme.colors.primary : '#ccc',
            }}
          >
            <Text style={{ color: '#FFF', fontSize: 13 }}>Undo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={resetMatch}
            style={{
              paddingVertical: 6,
              paddingHorizontal: 14,
              borderRadius: 8,
              backgroundColor: theme.colors.primary,
            }}
          >
            <Text style={{ color: '#FFF', fontSize: 13 }}>New Match</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ---------- WINNER BANNER ---------- */}
      {state.matchWinner && (
        <View
          style={{
            backgroundColor: theme.colors.primary,
            padding: 14,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '600' }}>
            🏆 {state.matchWinner === 'PLAYER1' ? player1Name : player2Name} Wins the Match!
          </Text>
        </View>
      )}

      <ScrollView contentContainerStyle={{ padding: 16 }}>

{/* ---------- TWO-COLUMN SCOREBOARD ---------- */}
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <PlayerColumn
            name={player1Name}
            isServing={state.server === 'PLAYER1'}
            completedSets={state.completedSets}
            isPlayer1={true}
            currentGames={state.player1Games}
            pointDisplay={p1Point}
            totalSetsToShow={totalSetsToShow}
            onAddPoint={() => addPoint('PLAYER1')}
            disabled={!!state.matchWinner}
            theme={theme}
          />

          <PlayerColumn
            name={player2Name}
            isServing={state.server === 'PLAYER2'}
            completedSets={state.completedSets}
            isPlayer1={false}
            currentGames={state.player2Games}
            pointDisplay={p2Point}
            totalSetsToShow={totalSetsToShow}
            onAddPoint={() => addPoint('PLAYER2')}
            disabled={!!state.matchWinner}
            theme={theme}
          />
        </View>
      </ScrollView>
    </View>
  );
}

// ---------- एका Player चा संपूर्ण Vertical Column ----------

function PlayerColumn({
  name,
  isServing,
  completedSets,
  isPlayer1,
  currentGames,
  pointDisplay,
  totalSetsToShow,
  onAddPoint,
  disabled,
  theme,
}: any) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.colors.border,
        padding: 16,
      }}
    >
      {/* Name + Serve Dot */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <View
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: isServing ? theme.colors.primary : 'transparent',
            borderWidth: isServing ? 0 : 1,
            borderColor: theme.colors.textSecondary,
          }}
        />
        <Text style={{ fontSize: 16, fontWeight: '600', color: theme.colors.textPrimary }}>
          {name}
        </Text>
      </View>

      {/* Set Scores (Vertically Stacked) */}
      {Array.from({ length: totalSetsToShow }).map((_, i) => {
        const set = completedSets[i];
        const value = set ? (isPlayer1 ? set.player1Games : set.player2Games) : '-';
        return (
          <View
            key={i}
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingVertical: 6,
              borderBottomWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>
              SET {i + 1}
            </Text>
            <Text style={{ fontSize: 14, color: theme.colors.textPrimary }}>{value}</Text>
          </View>
        );
      })}

      {/* Current Games */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingVertical: 8,
          marginTop: 8,
          borderBottomWidth: 1,
          borderColor: theme.colors.border,
        }}
      >
        <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>GAMES</Text>
        <Text style={{ fontSize: 18, color: theme.colors.textPrimary }}>{currentGames}</Text>
      </View>

      {/* Current Point */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingVertical: 8,
          marginBottom: 16,
        }}
      >
        <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>POINT</Text>
        <Text style={{ fontSize: 22, fontWeight: 'bold', color: theme.colors.primary }}>
          {pointDisplay}
        </Text>
      </View>

      {/* + Point Button */}
      <TouchableOpacity
        onPress={onAddPoint}
        disabled={disabled}
        style={{
          backgroundColor: disabled ? '#ccc' : theme.colors.primary,
          paddingVertical: 14,
          borderRadius: 10,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#FFF', fontSize: 14, fontWeight: '600' }}>+ Point</Text>
      </TouchableOpacity>
    </View>
  );
}