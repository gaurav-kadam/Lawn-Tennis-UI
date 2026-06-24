import { MatchEvent } from '@/components/match/types/match.types';
import Button from '@/components/ui/Button';
import matchService from '@/services/match/match.service';
import scoreSheetService from '@/services/scoreSheet/scoreSheet.service';
import { useTheme } from '@/theme/themeContext';
import { downloadScoreSheetPDF } from '@/utils/pdfGenerator'; // <-- Import PDF logic
import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Text, View } from 'react-native';

import { ResultType, ScoreSheetData } from './score-sheet/scoreSheet.types';
import ScoreSheetPreview from './score-sheet/ScoreSheetPreview';
import { getClassificationPoints } from './score-sheet/scoreSheetRules';
import { MatchFinalResult, SessionResult } from './types';

type Props = {
  visible: boolean;
  results: SessionResult[];
  finalResult?: MatchFinalResult | null;
  matchId: number;
  matchNo: string;
  courtNo: string;
  redPlayerName: string;
  bluePlayerName: string;
  logs: MatchEvent[];
  onClose: () => void;
};

export default function MatchResultModal({
  visible,
  results,
  finalResult,
  matchId,
  matchNo,
  courtNo,
  redPlayerName,
  bluePlayerName,
  logs,
  onClose,
}: Props) {
  const theme = useTheme();

  const [scoreSheetOpen, setScoreSheetOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  const redTotal = results.reduce((sum, item) => sum + item.redScore, 0);
  const blueTotal = results.reduce((sum, item) => sum + item.blueScore, 0);
  const autoVictory = finalResult?.victoryResult;

  const winner = autoVictory?.winner || (redTotal > blueTotal ? 'RED' : blueTotal > redTotal ? 'BLUE' : '');
  const resultType: ResultType = (autoVictory?.classificationCode as ResultType) || (winner && blueTotal === 0 ? 'PO' : 'PP');

  const classification = autoVictory
    ? { redClassificationPoints: autoVictory.redClassificationPoints, blueClassificationPoints: autoVictory.blueClassificationPoints }
    : getClassificationPoints(resultType, winner);

  const victoryText =
    autoVictory?.victoryType === 'FALL'
      ? 'Victory by Fall / Chitt'
      : autoVictory?.victoryType === 'DISQUALIFICATION'
        ? 'Victory by Disqualification'
        : autoVictory?.victoryType === 'TECHNICAL_SUPERIORITY'
          ? 'Victory by Technical Superiority'
          : 'Victory by Points';

  const finishTime = useMemo(() => new Date().toLocaleTimeString(), []);

  const scoreSheetData: ScoreSheetData = useMemo(
    () => ({
      matchNumber: matchNo || 'M-001',
      sportWeightRound: 'KUSHTI / 74KG / FINAL',
      referee: 'Referee',
      judge: 'Judge',
      matChairman: 'Mat Chairman',
      redName: redPlayerName || 'Red Wrestler',
      redCountry: 'IND',
      redNo: '1',
      blueName: bluePlayerName || 'Blue Wrestler',
      blueCountry: 'IND',
      blueNo: '2',
      redPeriod1: results[0]?.redScore ?? 0,
      redPeriod2: results[1]?.redScore ?? 0,
      bluePeriod1: results[0]?.blueScore ?? 0,
      bluePeriod2: results[1]?.blueScore ?? 0,
      redTotal,
      blueTotal,
      redClassificationPoints: classification.redClassificationPoints,
      blueClassificationPoints: classification.blueClassificationPoints,
      winner,
      finishTime,
      resultType,
    }),
    [results, redTotal, blueTotal, winner, classification, resultType, matchNo, redPlayerName, bluePlayerName, finishTime]
  );

  useEffect(() => {
    const saveScoreSheet = async () => {
      if (!visible || saved || !matchId) return;
      try {
        const payload = {
          match_id: matchId,
          match_no: matchNo,
          winner,
          victory_type: autoVictory?.victoryType || 'POINTS',
          classification_code: resultType,
          red_total: redTotal,
          blue_total: blueTotal,
          score_json: {
            match: { match_id: matchId, match_no: matchNo, court_no: courtNo },
            players: {
              red: { name: redPlayerName, total: redTotal, classification_points: classification.redClassificationPoints },
              blue: { name: bluePlayerName, total: blueTotal, classification_points: classification.blueClassificationPoints },
            },
            sessions: results,
            result: { winner, victory_type: autoVictory?.victoryType || 'POINTS', victory_text: victoryText, classification_code: resultType, finish_time: finishTime },
            logs,
          },
        };
        await scoreSheetService.createScoreSheet(payload);
        setSaved(true);
      } catch (error) {
        console.log('Failed to save score sheet:', error);
      }
    };
    saveScoreSheet();
  }, [visible]);

  return (
    <>
      <Modal visible={visible} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: `${theme.colors.textPrimary}73`, justifyContent: 'center', alignItems: 'center', padding: theme.spacing.lg }}>
          <View style={{ width: '100%', maxWidth: theme.spacing.xl * 18, backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, padding: theme.spacing.xl, ...theme.shadow.medium }}>
            <Text style={{ fontSize: theme.typography.sizes.h2, fontWeight: '900', color: theme.colors.textPrimary, textAlign: 'center' }}>Match Result</Text>
            <Text style={{ marginTop: theme.spacing.md, fontSize: theme.typography.sizes.h3, color: theme.colors.textPrimary, textAlign: 'center', fontWeight: '800' }}>Winner: {winner || 'Draw'}</Text>
            <Text style={{ marginTop: theme.spacing.sm, color: theme.colors.primary, textAlign: 'center', fontWeight: '800' }}>{victoryText} ({resultType})</Text>
            <Text style={{ marginTop: theme.spacing.sm, color: theme.colors.textSecondary, textAlign: 'center' }}>Final Score: RED {redTotal} - BLUE {blueTotal}</Text>
            <Text style={{ marginTop: theme.spacing.xs, color: theme.colors.textSecondary, textAlign: 'center' }}>Classification Points: RED {classification.redClassificationPoints} - BLUE {classification.blueClassificationPoints}</Text>

            <View style={{ marginTop: theme.spacing.lg }}>
              {results.map((item) => (
                <Text key={item.session} style={{ color: theme.colors.textSecondary, marginBottom: theme.spacing.xs }}>
                  Session {item.session}: RED {item.redScore} - BLUE {item.blueScore}
                </Text>
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.xl }}>
              <View style={{ flex: 1.2 }}>
                <Button
                  title="View Score Sheet"
                  variant="primary"
                  onPress={async () => {
                    try {
                      if (matchId) await matchService.completeMatch(matchId);
                      setScoreSheetOpen(true);
                    } catch (error) {
                      setScoreSheetOpen(true);
                    }
                  }}
                />
              </View>

              {/* NEW ADDITION: Print/Download PDF Button */}
              <View style={{ flex: 1 }}>
                <Button
                  title="Download PDF"
                  variant="danger" // 👈 Change to a valid configured variant
                  style={{ backgroundColor: '#EF4444' }}
                  onPress={() => downloadScoreSheetPDF(scoreSheetData, logs)}
                />
              </View>

              <View style={{ flex: 0.8 }}>
                <Button title="Close" variant="outline" onPress={onClose} />
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <ScoreSheetPreview visible={scoreSheetOpen} data={scoreSheetData} onClose={() => setScoreSheetOpen(false)} />
    </>
  );
}