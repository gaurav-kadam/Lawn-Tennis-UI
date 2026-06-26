export type Corner = 'RED' | 'BLUE';

export type VictoryType =
  | 'FALL'
  | 'TECHNICAL_SUPERIORITY'
  | 'DISQUALIFICATION'
  | 'POINTS'
  | null;

export function getOpponent(corner: Corner): Corner {
  return corner === 'RED' ? 'BLUE' : 'RED';
}

const normalizeEvent = (value: any) =>
  String(value || '').trim().toUpperCase();

const emptyResult = () => ({
  shouldEndMatch: false,
  winner: null,
  victoryType: null,
  classificationCode: null,
  redClassificationPoints: 0,
  blueClassificationPoints: 0,
});

export function checkInstantVictory(params: {
  eventType: string;
  corner: Corner | '';
  redRoundScore: number;
  blueRoundScore: number;
}) {
  const { eventType, corner, redRoundScore, blueRoundScore } = params;

  if (corner !== 'RED' && corner !== 'BLUE') {
    return emptyResult();
  }

  const event = normalizeEvent(eventType);

  if (
    event.includes('FALL') ||
    event.includes('CHIT') ||
    event.includes('CHITT') ||
    event.includes('PIN')
  ) {
    return {
      shouldEndMatch: true,
      winner: corner,
      victoryType: 'FALL' as VictoryType,
      classificationCode: 'VT',
      redClassificationPoints: corner === 'RED' ? 5 : 0,
      blueClassificationPoints: corner === 'BLUE' ? 5 : 0,
    };
  }

  if (
    event.includes('DISQUALIFICATION') ||
    event.includes('DISQUALIFIED') ||
    event.includes('DQ')
  ) {
    const winner = getOpponent(corner);

    return {
      shouldEndMatch: true,
      winner,
      victoryType: 'DISQUALIFICATION' as VictoryType,
      classificationCode: 'EV',
      redClassificationPoints: winner === 'RED' ? 5 : 0,
      blueClassificationPoints: winner === 'BLUE' ? 5 : 0,
    };
  }

  if (redRoundScore >= 10 || blueRoundScore >= 10) {
    const winner = redRoundScore >= 10 ? 'RED' : 'BLUE';
    const loserRoundScore =
      winner === 'RED' ? blueRoundScore : redRoundScore;

    const classificationCode = loserRoundScore === 0 ? 'ST' : 'SP';

    return {
      shouldEndMatch: true,
      winner,
      victoryType: 'TECHNICAL_SUPERIORITY' as VictoryType,
      classificationCode,
      redClassificationPoints:
        winner === 'RED' ? 4 : classificationCode === 'SP' ? 1 : 0,
      blueClassificationPoints:
        winner === 'BLUE' ? 4 : classificationCode === 'SP' ? 1 : 0,
    };
  }

  return emptyResult();
}