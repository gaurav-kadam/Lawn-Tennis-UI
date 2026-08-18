import type { PlayerId } from '@/components/tennis-match/types/tennis.types';

type PlayerResolver = (
  playerCode: any
) => string;

export type MatchNavigationData = {
  matchId: string;
  matchType: 'SINGLES' | 'DOUBLES';
  matchFormat: 'BEST_OF_3' | 'BEST_OF_5';

  player1Name: string;
  player2Name: string;
  player3Name: string;
  player4Name: string;

  serviceOrder: PlayerId[];

  ageCategory: string;
  gender: string;
  round: string;
  matchNo: string;
  courtNo: string;
};

function parseServiceOrder(
  value: any
): PlayerId[] {
  if (Array.isArray(value)) {
    return value.map(
      item => String(item) as PlayerId
    );
  }

  if (typeof value !== 'string') {
    return [];
  }

  try {
    const parsed = JSON.parse(value);

    return Array.isArray(parsed)
      ? parsed.map(
          item => String(item) as PlayerId
        )
      : [];
  } catch {
    return [];
  }
}

export function buildMatchNavigationData(
  match: any,
  getPlayerName: PlayerResolver
): MatchNavigationData {
  const player1Name =
    match?.player1_name ||
    match?.red_player_name ||
    getPlayerName(
      match?.player1 ||
        match?.red_player
    );

  const player2Name =
    match?.player2_name ||
    match?.blue_player_name ||
    getPlayerName(
      match?.player2 ||
        match?.blue_player
    );

  const player3Name =
    match?.player3_name ||
    getPlayerName(
      match?.player3
    );

  const player4Name =
    match?.player4_name ||
    getPlayerName(
      match?.player4
    );

  const matchType =
    String(
      match?.match_type ||
        match?.matchType ||
        ''
    )
      .trim()
      .toUpperCase() === 'DOUBLES'
      ? 'DOUBLES'
      : 'SINGLES';

  const matchFormat =
    String(
      match?.match_format ||
        match?.matchFormat ||
        'BEST_OF_3'
    )
      .trim()
      .toUpperCase() === 'BEST_OF_5'
      ? 'BEST_OF_5'
      : 'BEST_OF_3';

  const serviceOrder =
    parseServiceOrder(
      match?.service_order ??
        match?.serviceOrder
    );

  return {
    matchId: String(
      match?.id ?? ''
    ),

    matchType,
    matchFormat,

    player1Name:
      player1Name || 'Player 1',

    player2Name:
      player2Name || 'Player 2',

    player3Name:
      player3Name || '',

    player4Name:
      player4Name || '',

    serviceOrder,

    ageCategory:
      match?.match_category ||
      match?.age_category ||
      'OPEN',

    gender:
      match?.gender ||
      'Men',

    round:
      match?.round ||
      match?.round_name ||
      '',

    matchNo:
      match?.match_no ||
      '',

    courtNo:
      match?.court_no ||
      '1',
  };
}