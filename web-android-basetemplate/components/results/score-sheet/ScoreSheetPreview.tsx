import React from 'react';
import { Modal, ScrollView, Text, View } from 'react-native';

import Button from '@/components/ui/Button';
import { useTheme } from '@/theme/themeContext';
import { exportScoreSheetExcel } from '@/utils/exportScoreSheetExcel';
import { downloadScoreSheetPDF } from '@/utils/pdfGenerator';

import { ScoreSheetData } from './scoreSheet.types';

type Props = {
  visible: boolean;
  data: ScoreSheetData;
  onClose: () => void;
};

const RESULT_ROWS = [
  ['VT 5:0', 'VICTORY BY FALL'],
  ['VA 5:0', 'VICTORY BY WITHDRAWAL'],
  ['VB 5:0', 'VICTORY BY INJURY'],
  ['VF 5:0', 'VICTORY BY FORFEIT'],
  ['EV 5:0', 'DISQUALIFICATION FROM THE WHOLE COMPETITION DUE TO INFRINGEMENT OF THE RULES'],
  ['EX 5:0', '3 CAUTIONS "0" DUE TO ERROR AGAINST THE RULES (FOR THE ENTIRE BOUT)'],
  ['ST 4:0', 'GREAT SUPERIORITY - THE LOSER WITHOUT ANY POINTS'],
  ['SP 4:1', 'VICTORY BY TECHNICAL SUPERIORITY WITH THE LOSER SCORING TECHNICAL POINTS'],
  ['PP 3:1', 'DECISION BY POINTS - THE LOSER WITH TECHNICAL POINTS'],
  ['PO 3:0', 'DECISION BY POINTS - THE LOSER WITHOUT TECHNICAL POINTS'],
  ['E2 0:0', 'IN BOTH WRESTLERS HAVE BEEN DISQUAL. DUE TO INFRINGEMENT OF THE RULES'],
];

export default function ScoreSheetPreview({ visible, data, onClose }: Props) {
  const theme = useTheme();

  const line = theme.colors.border;
  const red = '#B00000';
  const blue = '#0000A8';

  // Fallback: Generate local current timestamp if data.finishTime is missing
  const generatedTime = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const displayFinishTime = data.finishTime || generatedTime;

  const handleExportExcel = async () => {
    const exportData = { ...data, finishTime: data.finishTime || displayFinishTime };
    await exportScoreSheetExcel(exportData);
  };

  const handleDownloadPDF = () => {
    const pdfData = { ...data, finishTime: data.finishTime || displayFinishTime };
    downloadScoreSheetPDF(pdfData, []);
  };

  const Box = ({
    children,
    height = 28,
    flex = 1,
    width,
    center = false,
    bold = false,
    color,
  }: any) => (
    <View
      style={{
        flex: width ? undefined : flex,
        width: width,
        height,
        borderWidth: 1,
        borderColor: line,
        justifyContent: center ? 'center' : 'flex-start',
        paddingHorizontal: 6,
        paddingVertical: 4,
      }}
    >
      <Text
        numberOfLines={2}
        style={{
          fontSize: 10,
          fontWeight: bold ? '800' : '500',
          fontStyle: bold ? 'normal' : 'italic',
          color: color || theme.colors.textSecondary,
        }}
      >
        {children}
      </Text>
    </View>
  );

  const TeamTable = ({
    title,
    color,
    name,
    country,
    no,
    p1,
    p2,
  }: any) => (
    <View style={{ flex: 1 }}>
      <Text
        style={{
          backgroundColor: color,
          color: theme.colors.textLight,
          textAlign: 'center',
          fontWeight: '900',
          paddingVertical: 5,
          fontSize: 13,
        }}
      >
        {title}
      </Text>

      <View style={{ flexDirection: 'row' }}>
        <Box height={48} flex={3}>NAME{'\n'}{name}</Box>
        <Box height={48}>COUNTRY{'\n'}{country}</Box>
        <Box height={48}>No{'\n'}{no}</Box>
      </View>

      <View style={{ flexDirection: 'row', backgroundColor: '#F1F1F1' }}>
        <Box height={25}>PERIOD</Box>
        <Box height={25} flex={4}>TECHNICAL POINTS</Box>
        <Box height={25}>TOTAL</Box>
      </View>

      <View style={{ flexDirection: 'row' }}>
        <Box height={30} center bold color={theme.colors.textPrimary}>1st</Box>
        <Box height={30} flex={4}></Box>
        <Box height={30} center bold color={theme.colors.textPrimary}>{p1}</Box>
      </View>

      <View style={{ flexDirection: 'row' }}>
        <Box height={30} center bold color={theme.colors.textPrimary}>2nd</Box>
        <Box height={30} flex={4}></Box>
        <Box height={30} center bold color={theme.colors.textPrimary}>{p2}</Box>
      </View>
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          backgroundColor: `${theme.colors.textPrimary}73`,
          justifyContent: 'center',
          alignItems: 'center',
          padding: theme.spacing.lg,
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 920,
            maxHeight: '94%',
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.lg,
            padding: theme.spacing.lg,
          }}
        >
          <ScrollView showsVerticalScrollIndicator>
            <View style={{ padding: 12 }}>
              <Text
                style={{
                  textAlign: 'right',
                  fontWeight: '900',
                  fontStyle: 'italic',
                  fontSize: 14,
                  color: theme.colors.textPrimary,
                }}
              >
                SCORESHEET
              </Text>

              {/* TOP HEADER SECTION */}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                <View style={{ flexDirection: 'row', width: 145 }}>
                  <Box height={36} center bold color={theme.colors.textPrimary}>
                    {data.matchNumber || '—'}
                  </Box>
                  <Box height={36}>Match{'\n'}number</Box>
                </View>

                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontWeight: '900', fontSize: 16, color: theme.colors.textPrimary }}>
                    UNITED WORLD
                  </Text>
                  <Text style={{ fontWeight: '900', fontSize: 18, color: theme.colors.primary }}>
                    WRESTLING
                  </Text>
                </View>

                <View style={{ width: 205 }}>
                  <View style={{ flexDirection: 'row' }}>
                    <Box height={26} flex={3}>Referee</Box>
                    <Box height={26} center bold color={theme.colors.textPrimary}></Box>
                  </View>
                  <View style={{ flexDirection: 'row' }}>
                    <Box height={26} flex={3}>Judge</Box>
                    <Box height={26} center bold color={theme.colors.textPrimary}></Box>
                  </View>
                  <View style={{ flexDirection: 'row' }}>
                    <Box height={26} flex={3}>Mat Chairman</Box>
                    <Box height={26} center bold color={theme.colors.textPrimary}></Box>
                  </View>
                </View>
              </View>

              {/* MIDDLE CATEGORY GRID BLOCK */}
              <View style={{ flexDirection: 'row', alignSelf: 'center', width: 540, marginTop: 20 }}>
                <Box height={34} flex={1} center bold color={theme.colors.textPrimary}>
                  OPEN
                </Box>
                <Box height={34} flex={3} center bold color={theme.colors.textPrimary}>
                  {data.sportWeightRound || 'WRESTLING / WEIGHT / ROUND'}
                </Box>
              </View>

              {/* PLAYER TABLES */}
              <View style={{ flexDirection: 'row', gap: 62, marginTop: 26 }}>
                <TeamTable
                  title="RED"
                  color={red}
                  name={data.redName}
                  country={data.redCountry || 'IND'}
                  no={data.redNo || '1'}
                  p1={data.redPeriod1}
                  p2={data.redPeriod2}
                />

                <TeamTable
                  title="BLUE"
                  color={blue}
                  name={data.blueName}
                  country={data.blueCountry || 'IND'}
                  no={data.blueNo || '2'}
                  p1={data.bluePeriod1}
                  p2={data.bluePeriod2}
                />
              </View>

              {/* TECHNICAL POINTS TOTAL BLOCK */}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 22 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Box height={48} width={50} bold center color={theme.colors.textPrimary}>
                    {data.redTotal}
                  </Box>
                  <Text style={{ fontSize: 11, fontStyle: 'italic', color: theme.colors.textSecondary }}>
                    TECHNICAL POINTS TOTAL{'\n'}
                    <Text style={{ color: red, fontStyle: 'normal', fontWeight: '900' }}>RED</Text>
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={{ fontSize: 11, fontStyle: 'italic', textAlign: 'right', color: theme.colors.textSecondary }}>
                    TECHNICAL POINTS TOTAL{'\n'}
                    <Text style={{ color: blue, fontStyle: 'normal', fontWeight: '900' }}>BLUE</Text>
                  </Text>
                  <Box height={48} width={50} bold center color={theme.colors.textPrimary}>
                    {data.blueTotal}
                  </Box>
                </View>
              </View>

              {/* CLASSIFICATION POINTS */}
              <Text
                style={{
                  textAlign: 'center',
                  fontSize: 13,
                  fontStyle: 'italic',
                  marginTop: 8,
                  color: theme.colors.textSecondary,
                }}
              >
                CLASSIFICATION POINTS
              </Text>

              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 65, marginTop: 8 }}>
                <View style={{ width: 135, height: 60, borderWidth: 2, borderColor: red, justifyContent: 'center' }}>
                  <Text style={{ textAlign: 'center', fontSize: 22, fontWeight: '900', color: red }}>
                    {data.redClassificationPoints}
                  </Text>
                </View>

                <View style={{ width: 135, height: 60, borderWidth: 2, borderColor: blue, justifyContent: 'center' }}>
                  <Text style={{ textAlign: 'center', fontSize: 22, fontWeight: '900', color: blue }}>
                    {data.blueClassificationPoints}
                  </Text>
                </View>
              </View>

              {/* MATCH CONCLUSION TIMING BLOCK */}
              <View style={{ flexDirection: 'row', marginTop: 28 }}>
                <Box height={32} flex={4}>WINNER{'\n'}{data.winner || '—'}</Box>
                <Box height={32}>
                  EXACT TIME WHEN THE MATCH IS FINISHED{'\n'}
                  {displayFinishTime}
                </Box>
              </View>
              <View style={{ flexDirection: 'row' }}>
                <Box height={48} flex={4} bold color={theme.colors.textPrimary}>
                  {data.victoryText || data.resultType}
                </Box>
                <Box height={48}></Box>
              </View>

              {/* RESULT CODE LEGEND */}
              <View style={{ marginTop: 24 }}>
                {RESULT_ROWS.map((row) => (
                  <View key={row[0]} style={{ flexDirection: 'row' }}>
                    <Box height={31} flex={0.75} bold color={theme.colors.textPrimary}>
                      {row[0]}
                    </Box>
                    <Box height={31} flex={7}>
                      {row[1]}
                    </Box>
                  </View>
                ))}
              </View>

              {/* SIGNATURE BLOCK */}
              <View style={{ marginTop: 20, alignItems: 'flex-end', paddingRight: 10 }}>
                <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>
                  _______________________
                </Text>
                <Text
                  style={{
                    marginTop: 4,
                    fontWeight: '800',
                    color: theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  SIGNATURE
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* ACTION FOOTER */}
          <View
            style={{
              flexDirection: 'row',
              gap: theme.spacing.md,
              marginTop: theme.spacing.md,
            }}
          >
            <View style={{ flex: 1 }}>
              <Button title="Export Excel" variant="primary" onPress={handleExportExcel} />
            </View>

            <View style={{ flex: 1 }}>
              <Button title="Download PDF" variant="primary" onPress={handleDownloadPDF} />
            </View>

            <View style={{ flex: 1 }}>
              <Button title="Close" variant="danger" onPress={onClose} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}