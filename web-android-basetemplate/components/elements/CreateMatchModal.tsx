import React, { useEffect, useMemo, useState } from 'react';

import {
  DimensionValue,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { useTheme } from '@/theme/themeContext';
import { tokens } from '@/theme/token';

import Button from '../ui/Button';
import Card from '../ui/Card';
import DatePicker from '../ui/DatePicker';
import Input from '../ui/Input';
import RadioGroup from '../ui/RadioGroup';
import Select from '../ui/Select';
import TimePicker from '../ui/TimePicker';

const TABLET_BREAKPOINT = 768;
const MODAL_DESKTOP_WIDTH = 600;
const MODAL_MOBILE_WIDTH = '92%';
const SCROLL_MOBILE_HEIGHT = 380;
const SCROLL_DESKTOP_HEIGHT = 420;
const FIELD_ROW_GAP = 12;
const STEP_COUNT = 3;

type MatchType = 'SINGLES' | 'DOUBLES';
type MatchFormat = 'BEST_OF_3' | 'BEST_OF_5';

export default function CreateMatchModal({
  visible = true,
  onClose,
  onSave,
  initialData,
  players = [],
  officials = [],
  tournaments = [],
  allMatches = [],
}: any) {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();

  const isMobile = screenWidth < TABLET_BREAKPOINT;

  const cardWidth: DimensionValue = isMobile
    ? MODAL_MOBILE_WIDTH
    : MODAL_DESKTOP_WIDTH;

  const scrollMaxHeight = isMobile
    ? SCROLL_MOBILE_HEIGHT
    : SCROLL_DESKTOP_HEIGHT;

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<any>({});

  // -------------------------------------------------------
  // FORM DATA
  // -------------------------------------------------------

  const buildFormData = () => ({
    tournamentId: initialData?.tournament_id
      ? String(initialData.tournament_id)
      : '',

    matchDate: initialData?.match_date || initialData?.matchDate || '',
    matchTime: initialData?.match_time || initialData?.matchTime || '',

    courtNo: initialData?.court_no || initialData?.courtNo || '',
    matchNo: initialData?.match_no || initialData?.matchNo || '',

    matchType:
      initialData?.match_type ||
      initialData?.matchType ||
      'SINGLES',

    matchFormat:
      initialData?.match_format ||
      initialData?.matchFormat ||
      'BEST_OF_3',

    matchCategory:
      initialData?.age_category ||
      initialData?.match_category ||
      initialData?.matchCategory ||
      'OPEN',

    gender: initialData?.gender || 'Men',

    round: initialData?.round || '',

    player1:
      initialData?.player1 ||
      initialData?.red_player ||
      initialData?.redPlayer ||
      '',

    player2:
      initialData?.player2 ||
      initialData?.blue_player ||
      initialData?.bluePlayer ||
      '',

    player3:
      initialData?.player3 ||
      initialData?.player3_player ||
      '',

    player4:
      initialData?.player4 ||
      initialData?.player4_player ||
      '',

    serviceOrder:
        initialData?.service_order ||
        initialData?.serviceOrder ||
        [],

    digitalScorer: initialData?.digital_scorer_id
      ? String(initialData.digital_scorer_id)
      : '',

    referee1: initialData?.referee_1_id
      ? String(initialData.referee_1_id)
      : '',

    referee2: initialData?.referee_2_id
      ? String(initialData.referee_2_id)
      : '',
  });

  const [formData, setFormData] = useState(buildFormData);

  // -------------------------------------------------------
  // RESET WHEN MODAL OPENS
  // -------------------------------------------------------

  useEffect(() => {
    if (visible) {
      setCurrentStep(1);
      setErrors({});
      setFormData(buildFormData());
    }
  }, [visible]);

  // -------------------------------------------------------
  // HELPERS
  // -------------------------------------------------------

 const getPersonName = (item: any) => {
  const fullName =
    `${item?.first_name || ''} ${item?.last_name || ''}`.trim();

  return (
    item?.official_name ||
    item?.name ||
    item?.full_name ||
    fullName ||
    item?.username ||
    ''
  );
};
  const getPersonRole = (item: any) =>
  item?.role_title ||
  item?.role ||
  item?.official_role ||
  item?.designation ||
  'Official';

  const getOfficialId = (official: any) =>
  official?.id ??
  official?.official_id ??
  official?.officialId ??
  official?.official_code ??
  null;

  // -------------------------------------------------------
  // TOURNAMENT PLAYER STATUS
  // -------------------------------------------------------

  const eliminatedPlayerCodes = useMemo(() => {
    if (!formData.tournamentId) {
      return new Set<string>();
    }

    const eliminated = new Set<string>();

    allMatches.forEach((match: any) => {
      const sameTournament =
        String(match.tournament_code) ===
        String(formData.tournamentId);

      const isCompleted =
        match.is_completed === true ||
        match.is_completed === 1 ||
        match.is_completed === '1' ||
        Boolean(match.winner);

      if (!sameTournament || !isCompleted) {
        return;
      }

      // Existing backend compatibility.
      if (match.winner === 'RED' && match.blue_player) {
        eliminated.add(String(match.blue_player));
      }

      if (match.winner === 'BLUE' && match.red_player) {
        eliminated.add(String(match.red_player));
      }

      // Tennis-style player fields, if available.
      if (match.winner === 'PLAYER1' && match.player2) {
        eliminated.add(String(match.player2));
      }

      if (match.winner === 'PLAYER2' && match.player1) {
        eliminated.add(String(match.player1));
      }
    });

    return eliminated;
  }, [formData.tournamentId, allMatches]);

  const assignedPlayerMatchNo = useMemo(() => {
    const map: Record<string, string> = {};

    if (!formData.tournamentId) {
      return map;
    }

    allMatches.forEach((match: any) => {
      if (
        String(match.tournament_code) !==
        String(formData.tournamentId)
      ) {
        return;
      }

      const matchNo = match.match_no || '?';

      const playerFields = [
        match.player1,
        match.player2,
        match.player3,
        match.player4,

        // Existing backend compatibility.
        match.red_player,
        match.blue_player,
      ];

      playerFields.forEach((player) => {
        if (player) {
          map[String(player)] = matchNo;
        }
      });
    });

    return map;
  }, [formData.tournamentId, allMatches]);

  // -------------------------------------------------------
  // PLAYER OPTIONS
  // -------------------------------------------------------

  const playerOptions = players.map((player: any) => {
    const code = String(player.player_code);

    const name =
      player.name ||
      player.player_name ||
      `${player.first_name || ''} ${player.last_name || ''}`.trim() ||
      code;

    const isEliminated =
      eliminatedPlayerCodes.has(code);

    const matchNo =
      assignedPlayerMatchNo[code];

    const isAssigned =
      Boolean(matchNo) && !isEliminated;

    let label = name;

    if (isEliminated) {
      label += ' — Eliminated';
    } else if (isAssigned) {
      label += ` — Match #${matchNo}`;
    }

    return {
      label,
      value: code,
      disabled: isEliminated,
    };
  });

  const getSelectedPlayerName = (playerCode: string) => {
  const player = players.find(
    (item: any) =>
      String(item.player_code) === String(playerCode)
  );

  if (!player) {
    return playerCode;
  }

  return (
    player.name ||
    player.player_name ||
    `${player.first_name || ''} ${player.last_name || ''}`.trim() ||
    playerCode
  );
};

  // -------------------------------------------------------
  // OFFICIAL OPTIONS
  // -------------------------------------------------------

  // for debig pupose----------------------
console.log('========== OFFICIAL DEBUG ==========');
console.log('OFFICIALS FROM API:', officials);
console.log(
  'OFFICIAL COUNT:',
  Array.isArray(officials) ? officials.length : 'NOT ARRAY'
);

officials.forEach((official: any, index: number) => {
  console.log(`OFFICIAL ${index}:`, {
    id: official?.id,
    official_id: official?.official_id,
    official_name: official?.official_name,
    first_name: official?.first_name,
    last_name: official?.last_name,
    role_title: official?.role_title,
    role: official?.role,
  });
});

console.log('====================================');
  // -------------------------

  const officialOptions = officials
  .map((official: any) => {
    const officialId = getOfficialId(official);
    const name = getPersonName(official);
    const role = getPersonRole(official);

    if (!officialId || !name) {
      return null;
    }

    return {
      label: `${name} (${role})`,
      value: String(officialId),
    };
  })
  .filter(Boolean);

  const refereeOptions = officials
  .filter((official: any) =>
    getPersonRole(official)
      .toLowerCase()
      .includes('referee')
  )
  .map((official: any) => {
    const officialId = getOfficialId(official);
    const name = getPersonName(official);
    const role = getPersonRole(official);

    if (!officialId || !name) {
      return null;
    }

    return {
      label: `${name} (${role})`,
      value: String(officialId),
    };
  })
  .filter(Boolean);

  const scorerOptions = officials
  .filter((official: any) =>
    getPersonRole(official)
      .toLowerCase()
      .includes('scorer')
  )
  .map((official: any) => {
    const officialId = getOfficialId(official);
    const name = getPersonName(official);
    const role = getPersonRole(official);

    if (!officialId || !name) {
      return null;
    }

    return {
      label: `${name} (${role})`,
      value: String(officialId),
    };
  })
  .filter(Boolean);

  // -------------------------------------------------------
  // TOURNAMENT OPTIONS
  // -------------------------------------------------------
const tournamentOptions = (
  Array.isArray(tournaments)
    ? tournaments
    : []
)
  .filter(
    (tournament: any) =>
      tournament?.tournament_code
  )
  .map((tournament: any) => ({
    label:
      tournament.name ||
      tournament.tournament_name ||
      tournament.title ||
      `Tournament ${tournament.tournament_code}`,

    value: String(
      tournament.tournament_code
    ),
  }));

  // -------------------------------------------------------
  // UPDATE
  // -------------------------------------------------------
const update = (
  field: string,
  value: any
) => {
  let normalizedValue = value;

  // -------------------------------------------------------
  // NORMALIZE TENNIS MATCH TYPE
  // -------------------------------------------------------
  if (field === 'matchType') {
    const type = String(value)
      .trim()
      .toUpperCase();

    normalizedValue =
      type === 'DOUBLES'
        ? 'DOUBLES'
        : 'SINGLES';
  }

  // -------------------------------------------------------
  // NORMALIZE TENNIS MATCH FORMAT
  // -------------------------------------------------------
  if (field === 'matchFormat') {
    const format = String(value)
      .trim()
      .toUpperCase();

    normalizedValue =
      format === 'BEST_OF_5'
        ? 'BEST_OF_5'
        : 'BEST_OF_3';
  }

  setFormData((prev: any) => ({
    ...prev,
    [field]: normalizedValue,
  }));

  if (errors[field]) {
    setErrors((prev: any) => ({
      ...prev,
      [field]: null,
    }));
  }
};

  // -------------------------------------------------------
  // VALIDATION
  // -------------------------------------------------------

  const validateStep = () => {
    const stepErrors: any = {};

    // STEP 1
    if (currentStep === 1) {
      if (!formData.tournamentId) {
        stepErrors.tournamentId =
          'Select Tournament';
      }

      if (!formData.matchDate) {
        stepErrors.matchDate = 'Required';
      }

      if (!formData.matchTime) {
        stepErrors.matchTime = 'Required';
      }

      if (!formData.courtNo) {
        stepErrors.courtNo = 'Required';
      }

      if (!formData.matchNo) {
        stepErrors.matchNo = 'Required';
      }

      if (!formData.matchType) {
        stepErrors.matchType =
          'Select Match Type';
      }

      if (!formData.matchFormat) {
        stepErrors.matchFormat =
          'Select Match Format';
      }

      if (!formData.matchCategory) {
        stepErrors.matchCategory =
          'Select Match Category';
      }
    }

    // STEP 2
    if (currentStep === 2) {
      if (!formData.player1) {
        stepErrors.player1 =
          'Select Player 1';
      }

      if (!formData.player2) {
        stepErrors.player2 =
          'Select Player 2';
      }

      if (
        formData.player1 &&
        formData.player2 &&
        formData.player1 === formData.player2
      ) {
        stepErrors.player2 =
          'Players must be different';
      }

      // DOUBLES
      if (formData.matchType === 'DOUBLES') {
        if (!formData.player3) {
          stepErrors.player3 =
            'Select Player 3';
        }

        if (!formData.player4) {
          stepErrors.player4 =
            'Select Player 4';
        }

        const selectedPlayers = [
          formData.player1,
          formData.player2,
          formData.player3,
          formData.player4,
        ].filter(Boolean);

        const uniquePlayers =
          new Set(selectedPlayers);

        if (
          uniquePlayers.size !==
          selectedPlayers.length
        ) {
          stepErrors.player4 =
            'All four players must be different';
        }
      }
    }

//     if (formData.matchType === 'DOUBLES') {
//   if (
//     !Array.isArray(formData.serviceOrder) ||
//     formData.serviceOrder.length !== 4
//   ) {
//     stepErrors.serviceOrder =
//       'Select the serving order for all 4 players';
//   } else {
//     const selectedPlayers = [
//       formData.player1,
//       formData.player2,
//       formData.player3,
//       formData.player4,
//     ].filter(Boolean);

//     const invalidPlayers =
//       formData.serviceOrder.some(
//         (player: string) =>
//           !selectedPlayers.includes(player)
//       );

//     const duplicateServers =
//       new Set(formData.serviceOrder).size !==
//       formData.serviceOrder.length;

//     if (invalidPlayers || duplicateServers) {
//       stepErrors.serviceOrder =
//         'Service order must contain each player exactly once';
//     }
//   }
// }

// STEP 2
if (currentStep === 2) {
  if (!formData.player1) {
    stepErrors.player1 = 'Select Player 1';
  }

  if (!formData.player2) {
    stepErrors.player2 = 'Select Player 2';
  }

  if (
    formData.player1 &&
    formData.player2 &&
    formData.player1 === formData.player2
  ) {
    stepErrors.player2 =
      'Players must be different';
  }

  // -----------------------------------------------
  // DOUBLES PLAYERS
  // -----------------------------------------------
  if (formData.matchType === 'DOUBLES') {
    if (!formData.player3) {
      stepErrors.player3 = 'Select Player 3';
    }

    if (!formData.player4) {
      stepErrors.player4 = 'Select Player 4';
    }

    const selectedPlayers = [
      formData.player1,
      formData.player2,
      formData.player3,
      formData.player4,
    ].filter(Boolean);

    const uniquePlayers =
      new Set(selectedPlayers);

    if (
      uniquePlayers.size !==
      selectedPlayers.length
    ) {
      stepErrors.player4 =
        'All four players must be different';
    }

    // -----------------------------------------------
    // DOUBLES SERVICE ORDER
    // -----------------------------------------------
    if (
      !Array.isArray(formData.serviceOrder) ||
      formData.serviceOrder.length !== 4
    ) {
      stepErrors.serviceOrder =
        'Select the serving order for all 4 players';
    } else {
      const invalidPlayers =
        formData.serviceOrder.some(
          (player: string) =>
            !selectedPlayers.includes(player)
        );

      const duplicateServers =
        new Set(formData.serviceOrder).size !==
        formData.serviceOrder.length;

      if (
        invalidPlayers ||
        duplicateServers
      ) {
        stepErrors.serviceOrder =
          'Service order must contain each player exactly once';
      }
    }
  }
}
    // STEP 3
    if (currentStep === 3) {
      if (!formData.digitalScorer) {
        stepErrors.digitalScorer =
          'Required';
      }

      if (!formData.referee1) {
        stepErrors.referee1 =
          'Required';
      }

      if (!formData.referee2) {
        stepErrors.referee2 =
          'Required';
      }

      if (
        formData.referee1 &&
        formData.referee2 &&
        formData.referee1 ===
          formData.referee2
      ) {
        stepErrors.referee2 =
          'Referees must be different';
      }
    }

    setErrors(stepErrors);

    return (
      Object.keys(stepErrors).length === 0
    );
  };

  // -------------------------------------------------------
  // NEXT / PREVIOUS
  // -------------------------------------------------------
const nextStep = () => {
  const isValid = validateStep();

  console.log('TENNIS NEXT STEP:', {
    currentStep,
    matchType: formData.matchType,
    matchFormat: formData.matchFormat,
    isValid,
    errors,
  });

  if (!isValid) {
    return;
  }

  if (currentStep < STEP_COUNT) {
    setCurrentStep((prev) => prev + 1);
  }
};
  const prevStep = () => {
    setErrors({});

    if (currentStep > 1) {
      setCurrentStep(
        (prev) => prev - 1
      );
    }
  };

  // -------------------------------------------------------
  // FINAL SAVE
  // -------------------------------------------------------

  // const handleFinalSave = () => {
  //   if (!validateStep()) {
  //     return;
  //   }

  //   /*
  //    * Tennis payload.
  //    *
  //    * player1/player2 are used for singles.
  //    *
  //    * player1/player2/player3/player4
  //    * are used for doubles.
  //    *
  //    * red_player/blue_player are retained as
  //    * compatibility aliases for the existing
  //    * match API so we don't unnecessarily break
  //    * the current create-match endpoint.
  //    */

  //   const payload = {
  //     // Match scheduling
  //     tournament_code:
  //       formData.tournamentId,

  //     match_date:
  //       formData.matchDate,

  //     match_time:
  //       formData.matchTime,

  //     court_no:
  //       formData.courtNo,

  //     match_no:
  //       formData.matchNo,

  //     // Tennis match information
  //     match_type:
  //       formData.matchType,

  //     match_format:
  //       formData.matchFormat,

  //     match_category:
  //       formData.matchCategory,

  //     // Keep existing backend field name
  //     // for compatibility.
  //     age_category:
  //       formData.matchCategory,

  //     gender:
  //       formData.gender,

  //     round:
  //       formData.round || null,

  //     // Tennis players
  //     player1:
  //       formData.player1,

  //     player2:
  //       formData.player2,

  //     player3:
  //       formData.matchType === 'DOUBLES'
  //         ? formData.player3
  //         : null,

  //     player4:
  //       formData.matchType === 'DOUBLES'
  //         ? formData.player4
  //         : null,

  //     service_order:
  //     formData.matchType === 'DOUBLES'
  //     ? formData.serviceOrder
  //     : [],

  //     // Existing backend compatibility
  //     red_player:
  //       formData.player1,

  //     blue_player:
  //       formData.player2,

  //     // Officials
  //     digital_scorer_id:
  //       Number(formData.digitalScorer),

  //     referee_1_id:
  //       Number(formData.referee1),

  //     referee_2_id:
  //       Number(formData.referee2),
  //   };

  //   console.log(
  //     'TENNIS MATCH PAYLOAD:',
  //     payload
  //   );

  //   onSave(payload);
  // };

//   const handleFinalSave = () => {
//   if (!validateStep()) {
//     return;
//   }

//   const payload = {
//     // -----------------------------
//     // MATCH
//     // -----------------------------
//     tournament_code: String(
//       formData.tournamentId
//     ),

//     match_date: formData.matchDate,

//     match_time: formData.matchTime,

//     court_no: String(
//       formData.courtNo
//     ),

//     match_no: String(
//       formData.matchNo
//     ),

//     // -----------------------------
//     // EXISTING BACKEND FIELDS
//     // -----------------------------
//     age_category:
//       formData.matchCategory,

//     gender:
//       formData.gender,

//     round:
//       formData.round || null,

//     // -----------------------------
//     // PLAYERS
//     // -----------------------------
//     red_player:
//       String(formData.player1),

//     blue_player:
//       String(formData.player2),

//     // -----------------------------
//     // OFFICIALS
//     // -----------------------------
//     digital_scorer_id:
//       Number(formData.digitalScorer),

//     referee_1_id:
//       Number(formData.referee1),

//     referee_2_id:
//       Number(formData.referee2),
//   };

//   console.log(
//     '========== FINAL MATCH PAYLOAD =========='
//   );

//   console.log(
//     JSON.stringify(
//       payload,
//       null,
//       2
//     )
//   );

//   onSave(payload);
// };
// for tessting purpose below function
const handleFinalSave = () => {
  console.log('========== CREATE MATCH CLICKED ==========');
  console.log('CURRENT FORM DATA:', formData);

  const isValid = validateStep();

  console.log('VALIDATION RESULT:', isValid);
  console.log('VALIDATION ERRORS:', errors);

  if (!isValid) {
    console.log('CREATE MATCH STOPPED BECAUSE VALIDATION FAILED');
    return;
  }
const selectedPlayers = [
  formData.player1,
  formData.player2,
  formData.player3,
  formData.player4,
].filter(Boolean);

const serviceOrder =
  formData.matchType === 'DOUBLES'
    ? formData.serviceOrder.map((playerCode: string) => {
        const index = selectedPlayers.indexOf(playerCode);

        return `PLAYER${index + 1}`;
      })
    : [];
  const payload = {
    // =====================================================
    // TOURNAMENT
    // =====================================================

    tournament_code: String(formData.tournamentId),

    // =====================================================
    // SCHEDULE
    // =====================================================

    match_date: formData.matchDate,
    match_time: formData.matchTime,

    court_no: String(formData.courtNo),
    match_no: String(formData.matchNo),

    // =====================================================
    // TENNIS CONFIGURATION
    // =====================================================

    match_type: formData.matchType,

    match_format: formData.matchFormat,

    match_category: formData.matchCategory,

    age_category: formData.matchCategory,

    gender: formData.gender,

    round: formData.round || null,

   // =====================================================
// PLAYERS
// =====================================================

player1: String(formData.player1),

player2: String(formData.player2),

// Backend requires player names
player1_name: getSelectedPlayerName(
  String(formData.player1)
),

player2_name: getSelectedPlayerName(
  String(formData.player2)
),

player3:
  formData.matchType === 'DOUBLES'
    ? String(formData.player3)
    : null,

player4:
  formData.matchType === 'DOUBLES'
    ? String(formData.player4)
    : null,

player3_name:
  formData.matchType === 'DOUBLES'
    ? getSelectedPlayerName(
        String(formData.player3)
      )
    : null,

player4_name:
  formData.matchType === 'DOUBLES'
    ? getSelectedPlayerName(
        String(formData.player4)
      )
    : null,

    // =====================================================
    // DOUBLES SERVICE ORDER
    // =====================================================

    service_order:
    formData.matchType === 'DOUBLES'
    ? serviceOrder
    : [],

    // =====================================================
    // OFFICIALS
    // =====================================================

    digital_scorer_id: Number(
      formData.digitalScorer
    ),

    referee_1_id: Number(
      formData.referee1
    ),

    referee_2_id: Number(
      formData.referee2
    ),
  };

  console.log(
    '========== FINAL TENNIS MATCH PAYLOAD =========='
  );

  console.log(
    JSON.stringify(payload, null, 2)
  );

  console.log(
    '==============================================='
  );

  try {
    const result = onSave(payload);

    console.log(
      'onSave() CALLED SUCCESSFULLY:',
      result
    );
  } catch (error) {
    console.error(
      'onSave() FAILED:',
      error
    );
  }
};
  // -------------------------------------------------------
  // DATE / TIME HELPERS
  // -------------------------------------------------------

  const stringToDate = (
    value?: string
  ) => {
    if (!value) {
      return undefined;
    }

    const date = new Date(value);

    return Number.isNaN(
      date.getTime()
    )
      ? undefined
      : date;
  };

  const dateToString = (
    date: Date
  ) => {
    return date
      .toISOString()
      .split('T')[0];
  };

  // -------------------------------------------------------
  // UI
  // -------------------------------------------------------

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View style={styles.overlay}>
        <View style={styles.wrapper(cardWidth)}>
          <Card variant="elevated">
            <View
              style={styles.cardContent(
                isMobile
              )}
            >

              {/* HEADER */}

              <View style={styles.headerBlock}>
                <View style={styles.headerRow}>
                  <Text
                    style={styles.title(
                      theme,
                      isMobile
                    )}
                  >
                    {initialData
                      ? 'Update Tennis Match'
                      : 'Create Tennis Match'}
                  </Text>

                  <TouchableOpacity
                    onPress={onClose}
                  >
                    <Text
                      style={styles.closeText(
                        theme
                      )}
                    >
                      ✕
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text
                  style={styles.stepText(
                    theme
                  )}
                >
                  Step {currentStep} of{' '}
                  {STEP_COUNT}
                </Text>
              </View>

              {/* PROGRESS */}

              <View
                style={
                  styles.progressWrapper
                }
              >
                {[
                  'Match',
                  'Players',
                  'Officials',
                ].map(
                  (
                    label,
                    index
                  ) => (
                    <View
                      key={label}
                      style={styles.progressBar(
                        theme,
                        currentStep >=
                          index + 1
                      )}
                    />
                  )
                )}
              </View>

              <ScrollView
                showsVerticalScrollIndicator={
                  false
                }
                style={{
                  maxHeight:
                    scrollMaxHeight,
                }}
              >
                <View
                  style={styles.formGap(
                    isMobile
                  )}
                >

                  {/* ================================================= */}
                  {/* STEP 1 - TENNIS MATCH */}
                  {/* ================================================= */}

                  {currentStep === 1 && (
                    <View
                      style={styles.formGap(
                        isMobile
                      )}
                    >

                      <Select
                        label="Tournament"
                        value={
                          formData.tournamentId
                        }
                        onChange={(
                          value: any
                        ) =>
                          update(
                            'tournamentId',
                            value
                          )
                        }
                        options={
                          tournamentOptions
                        }
                      />

                      {errors.tournamentId && (
                        <Text
                          style={styles.errorText(
                            theme
                          )}
                        >
                          {
                            errors.tournamentId
                          }
                        </Text>
                      )}

                     {(!Array.isArray(tournaments) ||
                      tournaments.length === 0) && (
                        <Text
                          style={styles.helperError(
                            theme
                          )}
                        >
                          No tournaments
                          found. Please add
                          a tournament first.
                        </Text>
                      )}

                      <View
                        style={[
                          styles.responsiveRow(
                            isMobile
                          ),
                          {
                            zIndex: 999999,
                          },
                        ]}
                      >
                        <View
                          style={
                            styles.flexItem
                          }
                        >
                          <DatePicker
                            label="Date"
                            value={stringToDate(
                              formData.matchDate
                            )}
                            error={
                              errors.matchDate
                            }
                            onChange={(
                              date
                            ) =>
                              update(
                                'matchDate',
                                dateToString(
                                  date
                                )
                              )
                            }
                          />
                        </View>

                        <View
                          style={
                            styles.flexItem
                          }
                        >
                          <TimePicker
                            label="Time"
                            value={
                              formData.matchTime
                            }
                            onChange={(
                              value
                            ) =>
                              update(
                                'matchTime',
                                value
                              )
                            }
                            placeholder="Select Time"
                            error={
                              errors.matchTime
                            }
                          />
                        </View>
                      </View>

                      <View
                        style={styles.responsiveRow(
                          isMobile
                        )}
                      >
                        <View
                          style={
                            styles.flexItem
                          }
                        >
                          <Input
                            label="Court No."
                            placeholder="e.g. 1"
                            value={
                              formData.courtNo
                            }
                            onChangeText={(
                              value: any
                            ) =>
                              update(
                                'courtNo',
                                value
                              )
                            }
                          />

                          {errors.courtNo && (
                            <Text
                              style={styles.errorText(
                                theme
                              )}
                            >
                              {
                                errors.courtNo
                              }
                            </Text>
                          )}
                        </View>

                        <View
                          style={
                            styles.flexItem
                          }
                        >
                          <Input
                            label="Match No."
                            placeholder="e.g. M01"
                            value={
                              formData.matchNo
                            }
                            onChangeText={(
                              value: any
                            ) =>
                              update(
                                'matchNo',
                                value
                              )
                            }
                          />

                          {errors.matchNo && (
                            <Text
                              style={styles.errorText(
                                theme
                              )}
                            >
                              {
                                errors.matchNo
                              }
                            </Text>
                          )}
                        </View>
                      </View>

                      {/* MATCH TYPE */}

                      <RadioGroup
                        label="Match Type"
                        value={
                          formData.matchType
                        }
                        onChange={(
                          value: any
                        ) =>
                          update(
                            'matchType',
                            value
                          )
                        }
                        options={[
                          {
                            label:
                              'Singles',
                            value:
                              'SINGLES',
                          },
                          {
                            label:
                              'Doubles',
                            value:
                              'DOUBLES',
                          },
                        ]}
                      />

                      {errors.matchType && (
                        <Text
                          style={styles.errorText(
                            theme
                          )}
                        >
                          {
                            errors.matchType
                          }
                        </Text>
                      )}

                      {/* MATCH FORMAT */}

                      <RadioGroup
                        label="Match Format"
                        value={
                          formData.matchFormat
                        }
                        onChange={(
                          value: any
                        ) =>
                          update(
                            'matchFormat',
                            value
                          )
                        }
                        options={[
                          {
                            label:
                              'Best of 3 Sets',
                            value:
                              'BEST_OF_3',
                          },
                          {
                            label:
                              'Best of 5 Sets',
                            value:
                              'BEST_OF_5',
                          },
                        ]}
                      />

                      {errors.matchFormat && (
                        <Text
                          style={styles.errorText(
                            theme
                          )}
                        >
                          {
                            errors.matchFormat
                          }
                        </Text>
                      )}

                      {/* CATEGORY */}

                      <Select
                        label="Match Category"
                        value={
                          formData.matchCategory
                        }
                        onChange={(
                          value: any
                        ) =>
                          update(
                            'matchCategory',
                            value
                          )
                        }
                        options={[
                          {
                            label:
                              'Open',
                            value:
                              'OPEN',
                          },
                          {
                            label:
                              'Junior',
                            value:
                              'JUNIOR',
                          },
                          {
                            label:
                              'Senior',
                            value:
                              'SENIOR',
                          },
                        ]}
                      />

                      {errors.matchCategory && (
                        <Text
                          style={styles.errorText(
                            theme
                          )}
                        >
                          {
                            errors.matchCategory
                          }
                        </Text>
                      )}

                      {/* ROUND */}

                      <Select
                        label="Round"
                        value={
                          formData.round
                        }
                        onChange={(
                          value: any
                        ) =>
                          update(
                            'round',
                            value
                          )
                        }
                        options={[
                          {
                            label:
                              'Round 1',
                            value:
                              'r1',
                          },
                          {
                            label:
                              'Round 2',
                            value:
                              'r2',
                          },
                          {
                            label:
                              'Round 3',
                            value:
                              'r3',
                          },
                          {
                            label:
                              'Round 4',
                            value:
                              'r4',
                          },
                          {
                            label:
                              'Quarter Final',
                            value:
                              'qf',
                          },
                          {
                            label:
                              'Semi Final',
                            value:
                              'sf',
                          },
                          {
                            label:
                              'Final',
                            value:
                              'final',
                          },
                        ]}
                      />

                      {/* GENDER */}

                      <RadioGroup
                        label="Gender"
                        value={
                          formData.gender
                        }
                        onChange={(
                          value: any
                        ) =>
                          update(
                            'gender',
                            value
                          )
                        }
                        options={[
                          {
                            label:
                              'Men',
                            value:
                              'Men',
                          },
                          {
                            label:
                              'Women',
                            value:
                              'Women',
                          },
                        ]}
                      />

                    </View>
                  )}

                  {/* ================================================= */}
                  {/* STEP 2 - PLAYERS */}
                  {/* ================================================= */}

                  {currentStep === 2 && (
                    <View
                      style={styles.formGap(
                        isMobile
                      )}
                    >

                      <Text
                        style={styles.sectionTitle(
                          theme
                        )}
                      >
                        {formData.matchType ===
                        'DOUBLES'
                          ? 'Doubles Players'
                          : 'Singles Players'}
                      </Text>

                      {/* PLAYER 1 */}


<Select
  label={
    formData.matchType === 'DOUBLES'
      ? 'Team 1 — Player 1'
      : 'Player 1'
  }
  value={formData.player1}
  options={playerOptions}
  onChange={(value: any) =>
    update('player1', value)
  }
/>

{errors.player1 && (
  <Text style={styles.errorText(theme)}>
    {errors.player1}
  </Text>
)}

{/* PLAYER 2 */}

<Select
  label={
    formData.matchType === 'DOUBLES'
      ? 'Team 1 — Player 2'
      : 'Player 2'
  }
  value={formData.player2}
  options={playerOptions}
  onChange={(value: any) =>
    update('player2', value)
  }
/>

{errors.player2 && (
  <Text style={styles.errorText(theme)}>
    {errors.player2}
  </Text>
)}

{/* DOUBLES TEAM DIVIDER */}

{formData.matchType === 'DOUBLES' && (
  <View style={styles.teamDivider}>
    <Text style={styles.vsText(theme)}>
      TEAM 1  VS  TEAM 2
    </Text>
  </View>
)}

                      {errors.player2 && (
                        <Text
                          style={styles.errorText(
                            theme
                          )}
                        >
                          {errors.player2}
                        </Text>
                      )}

                      {/* DOUBLES ONLY */}

                      {formData.matchType ===
                        'DOUBLES' && (
                        <>
                          <Select
                            label="Team 2 — Player 1"
                            value={
                              formData.player3
                            }
                            options={
                              playerOptions
                            }
                            onChange={(
                              value: any
                            ) =>
                              update(
                                'player3',
                                value
                              )
                            }
                          />

                          {errors.player3 && (
                            <Text
                              style={styles.errorText(
                                theme
                              )}
                            >
                              {
                                errors.player3
                              }
                            </Text>
                          )}

                          <Select
                            label="Team 2 — Player 2"
                            value={
                              formData.player4
                            }
                            options={
                              playerOptions
                            }
                            onChange={(
                              value: any
                            ) =>
                              update(
                                'player4',
                                value
                              )
                            }
                          />

                          {errors.player4 && (
                            <Text
                              style={styles.errorText(
                                theme
                              )}
                            >
                              {
                                errors.player4
                              }
                            </Text>
                          )}
                        </>
                      )}
                      {formData.matchType === 'DOUBLES' && (
  <View style={styles.serviceOrderSection}>
    <Text style={styles.sectionTitle(theme)}>
      Doubles Service Order
    </Text>

    <Text style={styles.serviceOrderHelper(theme)}>
      Select the order in which the four players
      will serve games.
    </Text>

    <Select
      label="1st Server"
      value={formData.serviceOrder?.[0] || ''}
      options={[
        formData.player1,
        formData.player2,
        formData.player3,
        formData.player4,
      ]
        .filter(Boolean)
        .map((playerCode: string) => ({
          label: getSelectedPlayerName(playerCode),
          value: playerCode,
        }))}
      onChange={(value: any) => {
        const current =
          Array.isArray(formData.serviceOrder)
            ? [...formData.serviceOrder]
            : ['', '', '', ''];

        current[0] = value;

        update('serviceOrder', current);
      }}
    />

    <Select
      label="2nd Server"
      value={formData.serviceOrder?.[1] || ''}
      options={[
        formData.player1,
        formData.player2,
        formData.player3,
        formData.player4,
      ]
        .filter(Boolean)
        .filter(
          (playerCode: string) =>
            playerCode !== formData.serviceOrder?.[0]
        )
        .map((playerCode: string) => ({
          label: getSelectedPlayerName(playerCode),
          value: playerCode,
        }))}
      onChange={(value: any) => {
        const current =
          Array.isArray(formData.serviceOrder)
            ? [...formData.serviceOrder]
            : ['', '', '', ''];

        current[1] = value;

        update('serviceOrder', current);
      }}
    />

    <Select
      label="3rd Server"
      value={formData.serviceOrder?.[2] || ''}
      options={[
        formData.player1,
        formData.player2,
        formData.player3,
        formData.player4,
      ]
        .filter(Boolean)
        .filter(
          (playerCode: string) =>
            // Keep the currently selected value in the options.
            // Otherwise Select cannot find its value and falls back
            // to displaying "Select option".
            playerCode === formData.serviceOrder?.[2] ||
            !formData.serviceOrder?.includes(playerCode)
        )
        .map((playerCode: string) => ({
          label: getSelectedPlayerName(playerCode),
          value: playerCode,
        }))}
      onChange={(value: any) => {
        const current =
          Array.isArray(formData.serviceOrder)
            ? [...formData.serviceOrder]
            : ['', '', '', ''];

        current[2] = value;

        update('serviceOrder', current);
      }}
    />

    <Select
      label="4th Server"
      value={formData.serviceOrder?.[3] || ''}
      options={[
        formData.player1,
        formData.player2,
        formData.player3,
        formData.player4,
      ]
        .filter(Boolean)
        .filter(
          (playerCode: string) =>
            // Keep the currently selected value in the options.
            // Otherwise Select cannot find its value and falls back
            // to displaying "Select option".
            playerCode === formData.serviceOrder?.[3] ||
            !formData.serviceOrder?.includes(playerCode)
        )
        .map((playerCode: string) => ({
          label: getSelectedPlayerName(playerCode),
          value: playerCode,
        }))}
      onChange={(value: any) => {
        const current =
          Array.isArray(formData.serviceOrder)
            ? [...formData.serviceOrder]
            : ['', '', '', ''];

        current[3] = value;

        update('serviceOrder', current);
      }}
    />

    {errors.serviceOrder && (
      <Text style={styles.errorText(theme)}>
        {errors.serviceOrder}
      </Text>
    )}
  </View>
)}

                      {players.length === 0 && (
                        <Text
                          style={styles.helperError(
                            theme
                          )}
                        >
                          No players found.
                          Please add players
                          first.
                        </Text>
                      )}

                    </View>
                  )}

                  {/* ================================================= */}
                  {/* STEP 3 - OFFICIALS */}
                  {/* ================================================= */}

                  {currentStep === 3 && (
                    <View
                      style={
                        styles.officialsGap
                      }
                    >

                      <Select
                        label="Digital Scorer"
                        value={
                          formData.digitalScorer
                        }
                        onChange={(
                          value: any
                        ) =>
                          update(
                            'digitalScorer',
                            value
                          )
                        }
                        options={
                          scorerOptions.length >
                          0
                            ? scorerOptions
                            : officialOptions
                        }
                      />

                      {errors.digitalScorer && (
                        <Text
                          style={styles.errorText(
                            theme
                          )}
                        >
                          {
                            errors.digitalScorer
                          }
                        </Text>
                      )}

                      <Select
                        label="Referee 1"
                        value={
                          formData.referee1
                        }
                        onChange={(
                          value: any
                        ) =>
                          update(
                            'referee1',
                            value
                          )
                        }
                        options={
                          refereeOptions.length >
                          0
                            ? refereeOptions
                            : officialOptions
                        }
                      />

                      {errors.referee1 && (
                        <Text
                          style={styles.errorText(
                            theme
                          )}
                        >
                          {errors.referee1}
                        </Text>
                      )}

                      <Select
                        label="Referee 2"
                        value={
                          formData.referee2
                        }
                        onChange={(
                          value: any
                        ) =>
                          update(
                            'referee2',
                            value
                          )
                        }
                        options={
                          refereeOptions.length >
                          0
                            ? refereeOptions
                            : officialOptions
                        }
                      />

                      {errors.referee2 && (
                        <Text
                          style={styles.errorText(
                            theme
                          )}
                        >
                          {errors.referee2}
                        </Text>
                      )}

                    </View>
                  )}

                </View>
              </ScrollView>

              {/* FOOTER */}

              <View
                style={styles.footer}
              >
                <View
                  style={styles.cancelButtonWrapper(
                    isMobile
                  )}
                >
                  <Button
                    title={
                      currentStep === 1
                        ? 'Cancel'
                        : 'Back'
                    }
                    variant="ghost"
                    onPress={
                      currentStep === 1
                        ? onClose
                        : prevStep
                    }
                  />
                </View>

                <View
                  style={styles.saveButtonWrapper(
                    isMobile
                  )}
                >
                  <Button
                    title={
                      currentStep ===
                      STEP_COUNT
                        ? initialData
                          ? 'Update Match'
                          : 'Create Match'
                        : 'Next Step'
                    }
                    onPress={
                      currentStep ===
                      STEP_COUNT
                        ? handleFinalSave
                        : nextStep
                    }
                  />
                </View>
              </View>

            </View>
          </Card>
        </View>
      </View>
    </Modal>
  );
}

// ===========================================================
// STYLES
// ===========================================================

const styles = {
  overlay: {
    flex: 1,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    backgroundColor:
      'rgba(0,0,0,0.45)',
    padding: 20,
  },

  wrapper: (
    cardWidth: DimensionValue
  ) => ({
    width: cardWidth,
    alignSelf: 'center' as const,
  }),

  cardContent: (
    isMobile: boolean
  ) => ({
    paddingHorizontal: isMobile
      ? tokens.spacing.md
      : tokens.spacing.lg,

    paddingVertical: isMobile
      ? tokens.spacing.md
      : tokens.spacing.md +
        tokens.spacing.xs,
  }),

  headerBlock: {
    marginBottom:
      tokens.spacing.sm +
      tokens.spacing.xs / 2,
  },

  headerRow: {
    flexDirection: 'row' as const,
    justifyContent:
      'space-between' as const,
    alignItems:
      'center' as const,
  },

  title: (
    theme: any,
    isMobile: boolean
  ) => ({
    fontSize: isMobile
      ? tokens.typography.sizes.h3
      : tokens.typography.sizes.h2,

    fontWeight:
      tokens.typography.weights
        .bold as any,

    color:
      theme.colors.textPrimary,

    fontFamily:
      theme.typography.fontFamily,
  }),

  closeText: (theme: any) => ({
    fontSize:
      tokens.typography.sizes.h3,

    color:
      theme.colors.textSecondary,

    fontFamily:
      theme.typography.fontFamily,
  }),

  stepText: (theme: any) => ({
    color:
      theme.colors.textSecondary,

    fontSize:
      tokens.typography.sizes.caption,

    marginTop:
      tokens.spacing.xs / 2,

    fontFamily:
      theme.typography.fontFamily,
  }),

  progressWrapper: {
    flexDirection:
      'row' as const,

    marginBottom:
      tokens.spacing.md +
      tokens.spacing.xs,

    gap:
      tokens.spacing.sm +
      tokens.spacing.xs / 2,
  },

  progressBar: (
    theme: any,
    isActive: boolean
  ) => ({
    flex:
      tokens.layout.flexFull,

    height:
      tokens.spacing.xs,

    borderRadius:
      tokens.radius.xs,

    backgroundColor:
      isActive
        ? theme.colors.primary
        : theme.colors.border,
  }),

  formGap: (
    isMobile: boolean
  ) => ({
    gap: isMobile
      ? tokens.spacing.sm
      : tokens.spacing.sm +
        tokens.spacing.xs,
  }),

  responsiveRow: (
    isMobile: boolean
  ) => ({
    flexDirection: isMobile
      ? ('column' as const)
      : ('row' as const),

    gap: FIELD_ROW_GAP,
  }),

  flexItem: {
    flex:
      tokens.layout.flexFull,
  },

  errorText: (theme: any) => ({
    color:
      theme.colors.error,

    fontSize:
      tokens.typography.sizes
        .cooldownTimer,

    marginTop:
      -tokens.spacing.sm,

    marginBottom:
      tokens.spacing.sm,

    marginLeft:
      tokens.spacing.xs,

    fontFamily:
      theme.typography.fontFamily,
  }),

  helperError: (theme: any) => ({
    color:
      theme.colors.error,

    fontSize:
      tokens.typography.sizes.caption,

    fontFamily:
      theme.typography.fontFamily,
  }),

  sectionTitle: (
    theme: any
  ) => ({
    fontSize: 16,
    fontWeight: '800' as const,
    color:
      theme.colors.textPrimary,
  }),

  vsWrapper: {
    alignItems:
      'center' as const,

    marginVertical:
      -tokens.spacing.xs,
  },

  teamDivider: {
    alignItems:
      'center' as const,

    marginVertical:
      tokens.spacing.sm,
  },

  vsText: (
    theme: any
  ) => ({
    fontWeight:
      tokens.typography.weights
        .bold as any,

    color:
      theme.colors.textSecondary,

    fontFamily:
      theme.typography.fontFamily,
  }),

  officialsGap: {
    gap:
      tokens.spacing.sm +
      tokens.spacing.xs / 2,
  },

  footer: {
    flexDirection:
      'row' as const,

    justifyContent:
      'flex-end' as const,

    alignItems:
      'center' as const,

    gap:
      tokens.spacing.sm +
      tokens.spacing.xs / 2,

    marginTop:
      tokens.spacing.md +
      tokens.spacing.xs,
  },

  cancelButtonWrapper: (
    isMobile: boolean
  ) => ({
    flex: isMobile
      ? tokens.layout.flexFull
      : 0,

    minWidth:
      isMobile ? 0 : 100,
  }),

  saveButtonWrapper: (
    isMobile: boolean
  ) => ({
    flex: isMobile
      ? tokens.layout.elevationMultiplier -
        0.5
      : 0,

    minWidth:
      isMobile ? 0 : 200,
  }),

  serviceOrderSection: {
  marginTop: tokens.spacing.sm,
  gap: tokens.spacing.sm,
},

serviceOrderHelper: (theme: any) => ({
  color: theme.colors.textSecondary,
  fontSize: tokens.typography.sizes.caption,
  fontFamily: theme.typography.fontFamily,
}),
};