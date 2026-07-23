import { PlayerId, TennisMatchState } from '../types/tennis.types';

const other = (player: PlayerId): PlayerId =>
  player === 'PLAYER1' ? 'PLAYER2' : 'PLAYER1';

// ---------- GAME LOGIC (Normal Game: 0/15/30/40/Deuce/Advantage) ----------

export function checkGameWin(
  p1Points: number,
  p2Points: number
): PlayerId | null {
  if (p1Points >= 4 && p1Points - p2Points >= 2) return 'PLAYER1';
  if (p2Points >= 4 && p2Points - p1Points >= 2) return 'PLAYER2';
  return null;
}

// ---------- TIEBREAK LOGIC (First to 7, 2-point lead) ----------

export function checkTiebreakWin(
  p1Points: number,
  p2Points: number
): PlayerId | null {
  if (p1Points >= 7 && p1Points - p2Points >= 2) return 'PLAYER1';
  if (p2Points >= 7 && p2Points - p1Points >= 2) return 'PLAYER2';
  return null;
}

// Tiebreak मध्ये Server कोण असेल ते ठरवणे
// Rule: Point 1 नंतर Switch, मग दर 2 Points ला Switch
export function getServerForTiebreak(
  currentServer: PlayerId,
  totalTiebreakPointsPlayed: number // हा Point खेळण्याआधीचा Count
): PlayerId {
  // पहिला Point (count=0) सर्व्ह करणारा तोच जो आधी होता
  if (totalTiebreakPointsPlayed === 0) return currentServer;

  // 1 Point झाल्यावर लगेच Switch, मग दर 2 Points ला Switch
  // म्हणजे Switch होतं जेव्हा (totalPointsPlayed - 1) % 2 === 0
  const shouldSwitch = (totalTiebreakPointsPlayed - 1) % 2 === 0;
  return shouldSwitch ? other(currentServer) : currentServer;
}

// ---------- SET LOGIC (First to 6 games, 2-game lead; 6-6 => Tiebreak) ----------

export function checkSetWin(
  p1Games: number,
  p2Games: number
): PlayerId | 'TIEBREAK' | null {
  if (p1Games >= 6 && p1Games - p2Games >= 2) return 'PLAYER1';
  if (p2Games >= 6 && p2Games - p1Games >= 2) return 'PLAYER2';
  if (p1Games === 6 && p2Games === 6) return 'TIEBREAK';
  return null;
}

// ---------- MATCH LOGIC (Best of 3 => first to 2 sets, Best of 5 => first to 3 sets) ----------

export function checkMatchWin(
  p1Sets: number,
  p2Sets: number,
  format: 'BEST_OF_3' | 'BEST_OF_5'
): PlayerId | null {
  const setsNeeded = format === 'BEST_OF_3' ? 2 : 3;
  if (p1Sets >= setsNeeded) return 'PLAYER1';
  if (p2Sets >= setsNeeded) return 'PLAYER2';
  return null;
}

// ---------- MAIN FUNCTION: pointWon (हेच सगळं एकत्र चालवतं) ----------

export function pointWon(
  state: TennisMatchState,
  winner: PlayerId
): TennisMatchState {
  // Undo साठी, बदल करण्याआधीचा State History मध्ये साठवतो
  const snapshot: TennisMatchState = { ...state, history: [] };
  const newHistory = [snapshot, ...state.history];

  // आधी एक Copy बनवतो, जिच्यात आपण बदल करू
  let next: TennisMatchState = { ...state, history: newHistory };

  if (next.isTiebreak) {
    next = handleTiebreakPoint(next, winner);
  } else {
    next = handleNormalPoint(next, winner);
  }

  return next;
}

// ---------- Normal Point Handle करणे ----------

function handleNormalPoint(
  state: TennisMatchState,
  winner: PlayerId
): TennisMatchState {
  let next = { ...state };

  if (winner === 'PLAYER1') next.player1Points += 1;
  else next.player2Points += 1;

  const gameWinner = checkGameWin(next.player1Points, next.player2Points);

  if (gameWinner) {
    next = finishGame(next, gameWinner);
  }

  return next;
}

// ---------- Tiebreak Point Handle करणे ----------

function handleTiebreakPoint(
  state: TennisMatchState,
  winner: PlayerId
): TennisMatchState {
  let next = { ...state };

  const pointsPlayedBefore =
    next.tiebreakPlayer1Points + next.tiebreakPlayer2Points;

  if (winner === 'PLAYER1') next.tiebreakPlayer1Points += 1;
  else next.tiebreakPlayer2Points += 1;

  // पुढच्या Point साठी योग्य Server ठरवणे
  next.server = getServerForTiebreak(next.server, pointsPlayedBefore + 1);

  const tiebreakWinner = checkTiebreakWin(
    next.tiebreakPlayer1Points,
    next.tiebreakPlayer2Points
  );

  if (tiebreakWinner) {
    // Tiebreak जिंकला म्हणजे तो Set पण जिंकला (7-6 असा Set Score होईल)
    next.player1Games =
      tiebreakWinner === 'PLAYER1' ? next.player1Games + 1 : next.player1Games;
    next.player2Games =
      tiebreakWinner === 'PLAYER2' ? next.player2Games + 1 : next.player2Games;

    next = finishSet(next, tiebreakWinner, true);
  }

  return next;
}

// ---------- Game संपल्यावर काय करायचं ----------

function finishGame(
  state: TennisMatchState,
  winner: PlayerId
): TennisMatchState {
  let next = { ...state };

  if (winner === 'PLAYER1') next.player1Games += 1;
  else next.player2Games += 1;

  // पुढच्या Game साठी Points रिकामे करणे
  next.player1Points = 0;
  next.player2Points = 0;

  // प्रत्येक Game नंतर Server बदलतो
  next.server = other(next.server);

  const setResult = checkSetWin(next.player1Games, next.player2Games);

  if (setResult === 'TIEBREAK') {
    next.isTiebreak = true;
    next.tiebreakPlayer1Points = 0;
    next.tiebreakPlayer2Points = 0;
  } else if (setResult) {
    next = finishSet(next, setResult, false);
  }

  return next;
}

// ---------- Set संपल्यावर काय करायचं ----------

function finishSet(
  state: TennisMatchState,
  winner: PlayerId,
  wasTiebreak: boolean
): TennisMatchState {
  let next = { ...state };

  next.completedSets = [
    ...next.completedSets,
    {
      player1Games: next.player1Games,
      player2Games: next.player2Games,
      wasTiebreak,
      tiebreakPlayer1Points: wasTiebreak ? next.tiebreakPlayer1Points : undefined,
      tiebreakPlayer2Points: wasTiebreak ? next.tiebreakPlayer2Points : undefined,
    },
  ];

  if (winner === 'PLAYER1') next.player1Sets += 1;
  else next.player2Sets += 1;

  // पुढच्या Set साठी सगळं रिकामं करणे
  next.player1Games = 0;
  next.player2Games = 0;
  next.player1Points = 0;
  next.player2Points = 0;
  next.isTiebreak = false;
  next.tiebreakPlayer1Points = 0;
  next.tiebreakPlayer2Points = 0;

  const matchWinner = checkMatchWin(
    next.player1Sets,
    next.player2Sets,
    next.matchFormat
  );

  if (matchWinner) {
    next.matchWinner = matchWinner;
  }

  return next;
}

export function getDisplayPoints(
  player1Points: number,
  player2Points: number
): { player1Display: string; player2Display: string } {
  const pointNames = ['0', '15', '30', '40'];

  // दोघांचेही Points 3 च्या आत असतील, तर सरळ pointNames मधून घे
  if (player1Points < 3 && player2Points < 3) {
    return {
      player1Display: pointNames[player1Points],
      player2Display: pointNames[player2Points],
    };
  }

  // दोघांचेही सारखे (Deuce Level किंवा त्यापुढे)
  if (player1Points === player2Points) {
    return { player1Display: '40', player2Display: '40' }; // Deuce
  }

  // एकाकडे 2 Points चा Lead आहे का ते बघ (Advantage)
  if (player1Points > player2Points) {
    return { player1Display: 'AD', player2Display: '40' };
  } else {
    return { player1Display: '40', player2Display: 'AD' };
  }
}