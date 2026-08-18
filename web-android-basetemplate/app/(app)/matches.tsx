import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';

import type { ResultType } from '@/components/results/score-sheet/scoreSheet.types';
import ScoreSheetPreview from '@/components/results/score-sheet/ScoreSheetPreview';
import CreateMatchModal from '../../components/elements/CreateMatchModal';

import MatchCardList from '@/components/Matches listing/MatchCardList';
import MatchesHeader from '@/components/Matches listing/MatchesHeader';
import MatchTable from '@/components/Matches listing/MatchTable';
import ConfirmActionModal from '@/components/ui/ConfirmActionModal';
import Pagination from '@/components/ui/Pagination';

import { useOfficials } from '@/hooks/useofficials';
import { useMatches, MatchCompletionFilter } from '../../hooks/usematches';
import { usePlayers } from '../../hooks/useplayers';

import matchService from '../../services/match/match.service';
import SuccessConfirmationModal, {
  ActionType,
} from '@/components/ui/SuccessConfirmationModal';
import tournamentService from '../../services/tournament/tournamment.service';
import { useTheme } from '../../theme/themeContext';

export default function MatchesScreen() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;

  const params = useLocalSearchParams();

  const tournamentId = params?.tournamentId
    ? String(params.tournamentId)
    : '';

  const tournamentCode = params?.tournamentCode
    ? String(params.tournamentCode)
    : '';

  const hideCreateButton =
    params?.hideCreateButton === 'true';

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [completionFilter, setCompletionFilter] =
    useState<MatchCompletionFilter>('all');

  const {
    matches = [],
    total,
    loading,
    error,
    reload,
  } = useMatches(
    currentPage,
    pageSize,
    completionFilter
  );

  const handleFilterChange = (
    f: MatchCompletionFilter
  ) => {
    setCompletionFilter(f);
    setCurrentPage(1);
  };

  const { players = [] } = usePlayers();

  // =========================================================
  // OFFICIALS
  // IMPORTANT:
  // Backend allows maximum page_size = 100.
  // Do NOT use 1000 here.
  // =========================================================

  const {
    officials = [],
  } = useOfficials(1, 100, 'all');

  const [openModal, setOpenModal] =
    useState(false);

  const [editingData, setEditingData] =
    useState<any>(null);

  const [modalKey, setModalKey] =
    useState(0);

  const [successConfig, setSuccessConfig] =
    useState<{
      visible: boolean;
      actionType: ActionType;
    }>({
      visible: false,
      actionType: 'CREATE',
    });

  const [confirmDelete, setConfirmDelete] =
    useState<{
      visible: boolean;
      id: any;
      loading: boolean;
    }>({
      visible: false,
      id: null,
      loading: false,
    });

  const showSuccess = (
    actionType: ActionType
  ) =>
    setSuccessConfig({
      visible: true,
      actionType,
    });

  const closeSuccess = () =>
    setSuccessConfig(prev => ({
      ...prev,
      visible: false,
    }));

  const [tournaments, setTournaments] =
    useState<any[]>([]);

  const [roleName, setRoleName] =
    useState('');

  const [displayMatches, setDisplayMatches] =
    useState<any[]>([]);

  const [displayTotal, setDisplayTotal] =
    useState(0);

  // =========================================================
  // COMPLETION FILTER
  // =========================================================

  const completionFiltered =
    tournamentCode &&
    completionFilter !== 'all'
      ? displayMatches.filter((m: any) =>
          completionFilter === 'completed'
            ? Boolean(m.is_completed) ||
              m.is_completed === 1 ||
              m.is_completed === '1'
            : !m.is_completed &&
              m.is_completed !== 1 &&
              m.is_completed !== '1'
        )
      : displayMatches;

  // =========================================================
  // SEARCH
  // =========================================================

  const filteredMatches = search.trim()
    ? completionFiltered.filter((m: any) =>
        (m.match_no || '')
          .toString()
          .toLowerCase()
          .includes(search.toLowerCase()) ||

        (m.tournament_code || '')
          .toLowerCase()
          .includes(search.toLowerCase()) ||

        (m.red_player || '')
          .toLowerCase()
          .includes(search.toLowerCase()) ||

        (m.blue_player || '')
          .toLowerCase()
          .includes(search.toLowerCase())
      )
    : completionFiltered;

  const [selectedMatch, setSelectedMatch] =
    useState<any>(null);

  const [showScoreSheet, setShowScoreSheet] =
    useState(false);

  // =========================================================
  // USER ROLE
  // =========================================================

  useEffect(() => {
    const loadRole = async () => {
      try {
        const storedUser =
          await AsyncStorage.getItem('user');

        if (!storedUser) return;

        const user =
          JSON.parse(storedUser);

        setRoleName(
          user?.role?.role_name ||
          user?.role_name ||
          user?.role ||
          ''
        );
      } catch (error) {
        console.log(
          'Failed to load user role:',
          error
        );
      }
    };

    loadRole();
  }, []);

  // =========================================================
  // LOAD MATCHES / TOURNAMENTS
  // =========================================================

  useEffect(() => {
    let result = [...matches];

    if (tournamentCode) {
      result = result.filter(
        (match: any) =>
          String(
            match.tournament_code || ''
          ) === String(tournamentCode)
      );
    }

    setDisplayMatches(result);
    setDisplayTotal(result.length);

    fetchTournaments();
  }, [
    tournamentCode,
    matches,
    total,
  ]);

  // =========================================================
  // FETCH TOURNAMENTS
  // =========================================================

  const fetchTournaments = async () => {
    try {
      const response =
        await tournamentService.getTournaments();

      console.log(
        'TOURNAMENT RESPONSE:',
        response
      );

      const items =
        response?.data?.items ??
        response?.items ??
        (
          Array.isArray(response?.data)
            ? response.data
            : null
        ) ??
        (
          Array.isArray(response)
            ? response
            : []
        );

      setTournaments(
        Array.isArray(items)
          ? items
          : []
      );
    } catch (error) {
      console.log(
        'Failed to fetch tournaments:',
        error
      );

      setTournaments([]);
    }
  };

  // =========================================================
  // REFRESH MATCHES
  // =========================================================

  const refreshMatches = async () => {
    await reload();
  };

  // =========================================================
  // GET PLAYER NAME
  // =========================================================

  const getPlayerName = (
    playerCode: any
  ) => {
    const player = players.find(
      (item: any) => {
        const possibleIds = [
          item.player_code,
          item.id,
          item.player_id,
          item.code,
        ];

        return possibleIds.some(
          id =>
            String(id) ===
            String(playerCode)
        );
      }
    );

    if (!player) {
      return playerCode || '';
    }

    return (
      player.name ||
      `${player.first_name || ''} ${
        player.last_name || ''
      }`.trim() ||
      player.player_name ||
      playerCode ||
      ''
    );
  };

  // =========================================================
  // SAVE MATCH
  // =========================================================

  // const handleSave = async (
  //   formData: any
  // ) => {
  //   try {
  //     const isEdit =
  //       !!editingData?.id;

  //     if (isEdit) {
  //       await matchService.updateMatch(
  //         editingData.id,
  //         formData
  //       );
  //     } else {
  //       await matchService.createMatch(
  //         formData
  //       );
  //     }

  //     await refreshMatches();

  //     closeModal();

  //     showSuccess(
  //       isEdit
  //         ? 'UPDATE'
  //         : 'CREATE'
  //     );
  //   } catch (err: any) {
  //     console.log(
  //       '422 DETAILS:',
  //       err?.response?.data
  //     );

  //     Alert.alert(
  //       'Error',
  //       'Failed to save match data.'
  //     );
  //   }
  // };
const handleSave = async (formData: any) => {
  console.log(
    '========== MATCH SAVE START =========='
  );

  console.log(
    'FORM DATA RECEIVED BY MATCHES SCREEN:',
    JSON.stringify(formData, null, 2)
  );

  try {
    const isEdit = !!editingData?.id;

    let response;

    if (isEdit) {
      console.log(
        'UPDATING MATCH:',
        editingData.id
      );

      response = await matchService.updateMatch(
        editingData.id,
        formData
      );
    } else {
      console.log(
        'CREATING MATCH'
      );

      response =
        await matchService.createMatch(formData);
    }

    console.log(
      '========== MATCH API SUCCESS =========='
    );

    console.log(
      'API RESPONSE:',
      JSON.stringify(response, null, 2)
    );

    await refreshMatches();

    closeModal();

    showSuccess(
      isEdit ? 'UPDATE' : 'CREATE'
    );

  } catch (err: any) {

    console.log(
      '========== MATCH API ERROR =========='
    );

    console.log(
      'ERROR:',
      err
    );

    console.log(
      'STATUS:',
      err?.response?.status
    );

    console.log(
      'RESPONSE DATA:',
      err?.response?.data
    );

    console.log(
      'RESPONSE DATA JSON:',
      JSON.stringify(
        err?.response?.data,
        null,
        2
      )
    );

    console.log(
      'REQUEST:',
      err?.config?.data
    );

    console.log(
      '======================================'
    );

    Alert.alert(
      'Create Match Failed',
      JSON.stringify(
        err?.response?.data ||
        err?.message ||
        'Unknown error',
        null,
        2
      )
    );
  }
};
  // =========================================================
  // START MATCH
  // =========================================================

  const handleStartMatch = async (
    match: any,
    explicitlyCompleted?: boolean
  ) => {
    let completeMatch = match;

    // =======================================================
    // GET COMPLETE MATCH DATA
    // =======================================================

    try {
      if (match?.id) {
        const response =
          await matchService.getMatchById(
            Number(match.id)
          );

        console.log(
          '========== RAW GET MATCH BY ID RESPONSE =========='
        );

        console.log(
          'RAW RESPONSE:',
          response
        );

        console.log(
          'RAW RESPONSE JSON:',
          JSON.stringify(
            response,
            null,
            2
          )
        );

        console.log(
          'RESPONSE.DATA:',
          response?.data
        );

        console.log(
          'RESPONSE.DATA.DATA:',
          response?.data?.data
        );

        console.log(
          'RESPONSE.DATA.ITEM:',
          response?.data?.item
        );

        console.log(
          'RESPONSE.DATA.MATCH:',
          response?.data?.match
        );

        console.log(
          '=================================================='
        );

        const fetchedMatch =
          response?.data?.data ??
          response?.data?.match ??
          response?.data ??
          response;

        console.log(
          '========== EXTRACTED MATCH =========='
        );

        console.log(
          'EXTRACTED MATCH:',
          fetchedMatch
        );

        console.log(
          'EXTRACTED MATCH ID:',
          fetchedMatch?.id
        );

        console.log(
          'EXTRACTED RED PLAYER:',
          fetchedMatch?.red_player
        );

        console.log(
          'EXTRACTED BLUE PLAYER:',
          fetchedMatch?.blue_player
        );

        console.log(
          'EXTRACTED PLAYER 1:',
          fetchedMatch?.player1
        );

        console.log(
          'EXTRACTED PLAYER 2:',
          fetchedMatch?.player2
        );

        console.log(
          'EXTRACTED PLAYER 3:',
          fetchedMatch?.player3
        );

        console.log(
          'EXTRACTED PLAYER 4:',
          fetchedMatch?.player4
        );

        console.log(
          'EXTRACTED MATCH TYPE:',
          fetchedMatch?.match_type
        );

        console.log(
          'EXTRACTED MATCH FORMAT:',
          fetchedMatch?.match_format
        );

        console.log(
          'EXTRACTED SERVICE ORDER:',
          fetchedMatch?.service_order
        );

        console.log(
          '===================================='
        );

        if (
          fetchedMatch &&
          typeof fetchedMatch === 'object' &&
          !Array.isArray(
            fetchedMatch
          )
        ) {
          completeMatch = {
            ...match,
            ...fetchedMatch,
          };
        }
      }
    } catch (error) {
      console.log(
        'FAILED TO FETCH COMPLETE MATCH:',
        error
      );

      completeMatch = match;
    }

    // =======================================================
    // DEBUG
    // =======================================================

    console.log(
      '=========================================='
    );

    console.log(
      'COMPLETE MATCH DATA:',
      completeMatch
    );

    console.log(
      'MATCH ID:',
      completeMatch?.id
    );

    console.log(
      'MATCH TYPE:',
      completeMatch?.match_type
    );

    console.log(
      'MATCH FORMAT:',
      completeMatch?.match_format
    );

    console.log(
      'PLAYER 1:',
      completeMatch?.player1
    );

    console.log(
      'PLAYER 2:',
      completeMatch?.player2
    );

    console.log(
      'PLAYER 3:',
      completeMatch?.player3
    );

    console.log(
      'PLAYER 4:',
      completeMatch?.player4
    );

    console.log(
      'SERVICE ORDER:',
      completeMatch?.service_order
    );

    console.log(
      '=========================================='
    );

    // =======================================================
    // CHECK COMPLETED
    // =======================================================

    const isCompleted =
      explicitlyCompleted !== undefined
        ? explicitlyCompleted
        : Boolean(
            completeMatch?.is_completed
          ) ||
          completeMatch?.is_completed ===
            1 ||
          completeMatch?.is_completed ===
            '1' ||
          Boolean(
            completeMatch?.winner
          );

    // =======================================================
    // COMPLETED MATCH
    // =======================================================

    if (isCompleted) {
      try {
        const response =
          await matchService.getScoreSheetByMatchId(
            completeMatch.id
          );

        const scoreSheetData =
          response?.data?.data ||
          response?.data;

        if (!scoreSheetData) {
          Alert.alert(
            'Notice',
            'Match is completed, but no score sheet records were found.'
          );

          setSelectedMatch(
            completeMatch
          );

          setShowScoreSheet(true);

          return;
        }

        setSelectedMatch({
          ...completeMatch,
          ...scoreSheetData,
        });

        setShowScoreSheet(true);
      } catch (fetchError) {
        console.log(
          'Failed to fetch score sheet metrics:',
          fetchError
        );

        Alert.alert(
          'Error',
          'Could not retrieve score sheet results from database.'
        );
      }

      return;
    }

    // =======================================================
    // FULLSCREEN
    // =======================================================

    try {
      if (
        typeof document !==
          'undefined' &&
        document.fullscreenEnabled &&
        !document.fullscreenElement
      ) {
        document.documentElement
          .requestFullscreen()
          .catch(error => {
            console.log(
              'Fullscreen unavailable:',
              error
            );
          });
      }
    } catch (error) {
      console.log(
        'Fullscreen failed:',
        error
      );
    }

    // =======================================================
    // PLAYER NAMES
    // =======================================================

    const player1Name =
      completeMatch?.player1_name ||
      completeMatch?.red_player_name ||
      getPlayerName(
        completeMatch?.player1 ||
          completeMatch?.red_player
      );

    const player2Name =
      completeMatch?.player2_name ||
      completeMatch?.blue_player_name ||
      getPlayerName(
        completeMatch?.player2 ||
          completeMatch?.blue_player
      );

    const player3Name =
      completeMatch?.player3_name ||
      getPlayerName(
        completeMatch?.player3
      );

    const player4Name =
      completeMatch?.player4_name ||
      getPlayerName(
        completeMatch?.player4
      );

    // =======================================================
    // MATCH TYPE
    // =======================================================

    const rawMatchType =
      String(
        completeMatch?.match_type ||
        completeMatch?.matchType ||
        ''
      )
        .trim()
        .toUpperCase();

    const matchType =
      rawMatchType === 'DOUBLES'
        ? 'DOUBLES'
        : 'SINGLES';

    // =======================================================
    // MATCH FORMAT
    // =======================================================

    const rawMatchFormat =
      String(
        completeMatch?.match_format ||
        completeMatch?.matchFormat ||
        'BEST_OF_3'
      )
        .trim()
        .toUpperCase();

    const matchFormat =
      rawMatchFormat === 'BEST_OF_5'
        ? 'BEST_OF_5'
        : 'BEST_OF_3';

    // =======================================================
    // SERVICE ORDER
    // =======================================================

    let serviceOrder: string[] = [];

    const rawServiceOrder =
      completeMatch?.service_order ??
      completeMatch?.serviceOrder ??
      [];

    if (
      Array.isArray(
        rawServiceOrder
      )
    ) {
      serviceOrder =
        rawServiceOrder.map(
          (item: any) =>
            String(item)
        );
    } else if (
      typeof rawServiceOrder ===
      'string'
    ) {
      try {
        const parsed =
          JSON.parse(
            rawServiceOrder
          );

        if (
          Array.isArray(parsed)
        ) {
          serviceOrder =
            parsed.map(
              (item: any) =>
                String(item)
            );
        }
      } catch {
        console.log(
          'SERVICE ORDER IS NOT VALID JSON:',
          rawServiceOrder
        );
      }
    }

    // =======================================================
    // FINAL DEBUG
    // =======================================================

    console.log(
      '========== OPEN TENNIS MATCH =========='
    );

    console.log(
      'FINAL MATCH TYPE:',
      matchType
    );

    console.log(
      'FINAL MATCH FORMAT:',
      matchFormat
    );

    console.log(
      'FINAL PLAYER 1:',
      player1Name
    );

    console.log(
      'FINAL PLAYER 2:',
      player2Name
    );

    console.log(
      'FINAL PLAYER 3:',
      player3Name
    );

    console.log(
      'FINAL PLAYER 4:',
      player4Name
    );

    console.log(
      'FINAL SERVICE ORDER:',
      serviceOrder
    );

    console.log(
      '======================================='
    );

    // =======================================================
    // OPEN TENNIS MATCH SCREEN
    // =======================================================

    router.push({
      pathname:
        '/TennisMatchScreen',

      params: {
        matchId: String(
          completeMatch?.id ??
            ''
        ),

        matchType,

        matchFormat,

        player1Name:
          player1Name ||
          'Player 1',

        player2Name:
          player2Name ||
          'Player 2',

        player3Name:
          player3Name || '',

        player4Name:
          player4Name || '',

        serviceOrder:
          JSON.stringify(
            serviceOrder
          ),

        ageCategory:
          completeMatch?.match_category ||
          completeMatch?.age_category ||
          'OPEN',

        gender:
          completeMatch?.gender ||
          'Men',

        round:
          completeMatch?.round ||
          '',

        matchNo:
          completeMatch?.match_no ||
          '',

        courtNo:
          completeMatch?.court_no ||
          '1',
      },
    });
  };

  // =========================================================
  // DELETE
  // =========================================================

  const handleDelete = (
    id: any
  ) => {
    setConfirmDelete({
      visible: true,
      id,
      loading: false,
    });
  };

  const performDelete =
    async () => {
      setConfirmDelete(
        prev => ({
          ...prev,
          loading: true,
        })
      );

      try {
        await matchService.deleteMatch(
          confirmDelete.id
        );

        setConfirmDelete({
          visible: false,
          id: null,
          loading: false,
        });

        await refreshMatches();

        showSuccess(
          'DELETE'
        );
      } catch (err) {
        setConfirmDelete({
          visible: false,
          id: null,
          loading: false,
        });

        Alert.alert(
          'Error',
          'Failed to delete match.'
        );
      }
    };

  const cancelDelete =
    () =>
      setConfirmDelete({
        visible: false,
        id: null,
        loading: false,
      });

  // =========================================================
  // MODAL CONTROLS
  // =========================================================

  const openCreateModal =
    () => {
      setEditingData(
        tournamentId
          ? {
              tournament_id:
                tournamentId,
              tournament_code:
                tournamentCode,
            }
          : null
      );

      setModalKey(
        k => k + 1
      );

      setOpenModal(true);
    };

  // =========================================================
  // EDIT MATCH
  // =========================================================

  const openEditModal =
    (match: any) => {
      setEditingData({
        id: match.id,

        tournament_id:
          match.tournament_id ||
          tournamentId,

        tournament_code:
          match.tournament_code ||
          tournamentCode,

        matchDate:
          match.match_date,

        matchTime:
          match.match_time,

        courtNo:
          match.court_no,

        matchNo:
          match.match_no,

        matchType:
          match.match_type ||
          'SINGLES',

        matchFormat:
          match.match_format ||
          'BEST_OF_3',

        matchCategory:
          match.match_category ||
          match.age_category ||
          'OPEN',

        ageCategory:
          match.age_category,

        gender:
          match.gender ||
          'Men',

        round:
          match.round ||
          '',

        player1:
          match.player1 ||
          match.red_player ||
          '',

        player2:
          match.player2 ||
          match.blue_player ||
          '',

        player3:
          match.player3 ||
          '',

        player4:
          match.player4 ||
          '',

        redPlayer:
          match.red_player ||
          match.player1 ||
          '',

        bluePlayer:
          match.blue_player ||
          match.player2 ||
          '',

        digital_scorer_id:
          match.digital_scorer_id,

        referee_1_id:
          match.referee_1_id,

        referee_2_id:
          match.referee_2_id,
      });

      setModalKey(
        k => k + 1
      );

      setOpenModal(true);
    };

  const closeModal =
    () => {
      setOpenModal(false);
      setEditingData(null);
    };

  // =========================================================
  // OFFICIAL NAME
  // =========================================================

const formatOfficialName = (id: any) => {
  if (!id) {
    return '—';
  }

  const found: any = officials.find(
    (o: any) =>
      String(o.id) === String(id)
  );

  if (!found) {
    return '—';
  }

  return (
    found.official_name ||
    found.name ||
    `${found.first_name || ''} ${
      found.last_name || ''
    }`.trim() ||
    '—'
  );
};
  // =========================================================
  // ROLE PERMISSIONS
  // =========================================================

  const canCrud =
    roleName === 'Supervisor' ||
    roleName === 'Admin';

  const canStartScoring =
    roleName === 'Supervisor' ||
    roleName === 'Scorer';

  // =========================================================
  // VISUAL SCREEN
  // =========================================================

  return (
    <View
      style={{
        flex: 1,
        backgroundColor:
          theme.colors.background,
      }}
    >
      {/* Sticky top section */}

      <View
        style={{
          padding:
            isMobile
              ? 15
              : 25,
          paddingBottom: 0,
        }}
      >
        {canCrud &&
          !hideCreateButton && (
            <MatchesHeader
              onEdit={
                openCreateModal
              }
            />
          )}

        <View
          style={{
            flexDirection:
              'row',
            alignItems:
              'center',
            gap: 8,
            marginBottom: 12,
            marginTop: 4,
          }}
        >
          {(
            [
              {
                label: 'All',
                value: 'all',
              },
              {
                label:
                  'Completed',
                value:
                  'completed',
              },
              {
                label:
                  'Pending',
                value:
                  'pending',
              },
            ] as {
              label: string;
              value: MatchCompletionFilter;
            }[]
          ).map(f => {
            const active =
              completionFilter ===
              f.value;

            return (
              <Pressable
                key={
                  f.value
                }
                onPress={() =>
                  handleFilterChange(
                    f.value
                  )
                }
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 6,
                  borderRadius:
                    theme
                      .radius
                      .sm,
                  borderWidth: 1,
                  borderColor:
                    active
                      ? theme
                          .colors
                          .primary
                      : theme
                          .colors
                          .border,
                  backgroundColor:
                    active
                      ? theme
                          .colors
                          .primary
                      : theme
                          .colors
                          .surface,
                }}
              >
                <Text
                  style={{
                    fontSize:
                      theme
                        .typography
                        .sizes
                        .caption,

                    fontWeight:
                      active
                        ? '700'
                        : '500',

                    color:
                      active
                        ? '#fff'
                        : theme
                            .colors
                            .textSecondary,

                    fontFamily:
                      theme
                        .typography
                        .fontFamily,
                  }}
                >
                  {
                    f.label
                  }
                </Text>
              </Pressable>
            );
          })}

          <View
            style={{
              flex: 1,
            }}
          />

          <TextInput
            value={
              search
            }
            onChangeText={t => {
              setSearch(t);
              setCurrentPage(
                1
              );
            }}
            placeholder="Search..."
            placeholderTextColor={
              theme.colors
                .textSecondary
            }
            style={
              {
                height: 32,
                width: 180,
                borderWidth: 1,
                borderColor:
                  theme
                    .colors
                    .border,
                borderRadius:
                  theme
                    .radius
                    .sm,
                backgroundColor:
                  theme
                    .colors
                    .surface,
                paddingHorizontal: 10,
                fontSize: 13,
                color:
                  theme
                    .colors
                    .textPrimary,
                fontFamily:
                  theme
                    .typography
                    .fontFamily,
                outlineStyle:
                  'none',
              } as any
            }
          />
        </View>
      </View>

      {/* Scrollable content */}

      <ScrollView
        style={{
          flex: 1,
        }}
        contentContainerStyle={{
          paddingHorizontal:
            isMobile
              ? 15
              : 25,
          paddingBottom: 25,
        }}
      >
        {loading &&
          !tournamentCode && (
            <ActivityIndicator
              size="large"
              color={
                theme.colors
                  .primary
              }
            />
          )}

        {error && (
          <Text
            style={{
              color:
                theme.colors
                  .error,
            }}
          >
            {error}
          </Text>
        )}

        {isMobile ? (
          <MatchCardList
            matches={
              filteredMatches
            }
            onEdit={
              canCrud
                ? openEditModal
                : undefined
            }
            onDelete={
              canCrud
                ? handleDelete
                : undefined
            }
            onStartMatch={
              canStartScoring
                ? handleStartMatch
                : undefined
            }
          />
        ) : (
          <MatchTable
            matches={
              filteredMatches
            }
            officials={
              officials
            }
            players={
              players
            }
            onEdit={
              canCrud
                ? openEditModal
                : undefined
            }
            onDelete={
              canCrud
                ? handleDelete
                : undefined
            }
            onStartMatch={
              canStartScoring
                ? handleStartMatch
                : undefined
            }
          />
        )}

        <Pagination
          currentPage={
            currentPage
          }
          totalItems={
            displayTotal
          }
          pageSize={
            pageSize
          }
          onPageChange={
            setCurrentPage
          }
          onPageSizeChange={
            setPageSize
          }
        />
      </ScrollView>

      {/* CREATE / EDIT MATCH */}

      <CreateMatchModal
        key={modalKey}
        visible={
          openModal
        }
        onSave={
          handleSave
        }
        onClose={
          closeModal
        }
        initialData={
          editingData
        }
        players={
          players
        }
        officials={
          officials
        }
        tournaments={
          tournaments
        }
        allMatches={
          matches
        }
      />

      {/* DELETE CONFIRMATION */}

      <ConfirmActionModal
        visible={
          confirmDelete.visible
        }
        title="Delete Match"
        message="Are you sure you want to delete this match? This action cannot be undone."
        actionType="DELETE"
        loading={
          confirmDelete.loading
        }
        onConfirm={
          performDelete
        }
        onCancel={
          cancelDelete
        }
      />

      {/* SUCCESS */}

      <SuccessConfirmationModal
        visible={
          successConfig.visible
        }
        actionType={
          successConfig.actionType
        }
        entityName="Match"
        onClose={
          closeSuccess
        }
      />

      {/* SCORE SHEET */}

      {selectedMatch && (
        <ScoreSheetPreview
          visible={
            showScoreSheet
          }
          data={{
            matchNumber:
              selectedMatch.match_no ||
              '—',

            sportWeightRound:
              `${
                selectedMatch.gender ||
                ''
              } / ${
                selectedMatch.age_category ||
                ''
              }`,

            referee:
              formatOfficialName(
                selectedMatch.referee_1_id
              ),

            judge:
              formatOfficialName(
                selectedMatch.referee_2_id
              ),

            matChairman:
              formatOfficialName(
                selectedMatch.digital_scorer_id
              ),

            redName:
              selectedMatch.red_name ||
              getPlayerName(
                selectedMatch.red_player
              ) ||
              '—',

            redCountry:
              'IND',

            redNo:
              '1',

            blueName:
              selectedMatch.blue_name ||
              getPlayerName(
                selectedMatch.blue_player
              ) ||
              '—',

            blueCountry:
              'IND',

            blueNo:
              '2',

            redPeriod1:
              Number(
                selectedMatch.red_period1 ||
                  0
              ),

            redPeriod2:
              Number(
                selectedMatch.red_period2 ||
                  0
              ),

            bluePeriod1:
              Number(
                selectedMatch.blue_period1 ||
                  0
              ),

            bluePeriod2:
              Number(
                selectedMatch.blue_period2 ||
                  0
              ),

            redTotal:
              Number(
                selectedMatch.red_total ||
                  0
              ),

            blueTotal:
              Number(
                selectedMatch.blue_total ||
                  0
              ),

            redClassificationPoints:
              Number(
                selectedMatch.red_classification_points ||
                  0
              ),

            blueClassificationPoints:
              Number(
                selectedMatch.blue_classification_points ||
                  0
              ),

            winner:
              (
                selectedMatch.winner ||
                ''
              ) as
                | 'RED'
                | 'BLUE',

            finishTime:
              selectedMatch.finish_time ||
              '',

            resultType:
              (
                selectedMatch.classification_code ||
                'VT'
              ) as ResultType,

            victoryText:
              selectedMatch.victory_text ||
              selectedMatch.victory_type ||
              '',
          }}
          onClose={() => {
            setShowScoreSheet(
              false
            );
            setSelectedMatch(
              null
            );
          }}
        />
      )}
    </View>
  );
}