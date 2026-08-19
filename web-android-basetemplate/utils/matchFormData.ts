export function buildMatchFormData(
  match: any,
  tournamentId = '',
  tournamentCode = ''
) {
  return {
    id: match?.id,

    tournament_id:
      match?.tournament_id ||
      tournamentId,

    tournament_code:
      match?.tournament_code ||
      tournamentCode,

    matchDate:
      match?.match_date,

    matchTime:
      match?.match_time,

    courtNo:
      match?.court_no,

    matchNo:
      match?.match_no,

    matchType:
      match?.match_type ||
      'SINGLES',

    matchFormat:
      match?.match_format ||
      'BEST_OF_3',

    matchCategory:
      match?.match_category ||
      match?.age_category ||
      'OPEN',

    ageCategory:
      match?.age_category,

    gender:
      match?.gender ||
      'Men',

    round:
      match?.round ||
      match?.round_name ||
      '',

    player1:
      match?.player1 ||
      match?.red_player ||
      '',

    player2:
      match?.player2 ||
      match?.blue_player ||
      '',

    player3:
      match?.player3 ||
      '',

    player4:
      match?.player4 ||
      '',

    redPlayer:
      match?.red_player ||
      match?.player1 ||
      '',

    bluePlayer:
      match?.blue_player ||
      match?.player2 ||
      '',

    digitalScorer:
      match.digital_scorer_id
        ? String(match.digital_scorer_id)
        : '',
      
    referee1:
      match.referee_1_id
        ? String(match.referee_1_id)
        : '',
      
    referee2:
      match.referee_2_id
        ? String(match.referee_2_id)
        : '',
  };
}