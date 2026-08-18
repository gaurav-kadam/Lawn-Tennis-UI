import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import MatchFilters from '@/components/Matches listing/MatchFilters';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';

import type { ResultType } from '@/components/results/score-sheet/scoreSheet.types';
import ScoreSheetPreview from '@/components/results/score-sheet/ScoreSheetPreview';

import MatchCardList from '@/components/Matches listing/MatchCardList';
import MatchesHeader from '@/components/Matches listing/MatchesHeader';
import MatchTable from '@/components/Matches listing/MatchTable';

import CreateMatchModal from '@/components/elements/CreateMatchModal';
import ConfirmActionModal from '@/components/ui/ConfirmActionModal';
import Pagination from '@/components/ui/Pagination';
import SuccessConfirmationModal, {
  ActionType,
} from '@/components/ui/SuccessConfirmationModal';

import { useOfficials } from '@/hooks/useofficials';
import {
  MatchCompletionFilter,
  useMatches,
} from '@/hooks/usematches';
import { usePlayers } from '@/hooks/useplayers';

import matchService from '@/services/match/match.service';
import tournamentService from '@/services/tournament/tournamment.service';

import { useTheme } from '@/theme/themeContext';

import {
  buildMatchNavigationData,
} from '@/utils/matchNavigation';

import {
  buildMatchFormData,
} from '@/utils/matchFormData';

export default function MatchesScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const params = useLocalSearchParams();

  const tournamentId = params?.tournamentId
    ? String(params.tournamentId)
    : '';

  const tournamentCode = params?.tournamentCode
    ? String(params.tournamentCode)
    : '';

  const hideCreateButton =
    params?.hideCreateButton === 'true';

  /*
   * =========================================================
   * PAGE STATE
   * =========================================================
   */

  const [currentPage, setCurrentPage] =
    useState(1);

  const [pageSize, setPageSize] =
    useState(10);

  const [search, setSearch] =
    useState('');

  const [completionFilter, setCompletionFilter] =
    useState<MatchCompletionFilter>('all');

  const [openModal, setOpenModal] =
    useState(false);

  const [editingData, setEditingData] =
    useState<any>(null);

  const [modalKey, setModalKey] =
    useState(0);

  const [selectedMatch, setSelectedMatch] =
    useState<any>(null);

  const [showScoreSheet, setShowScoreSheet] =
    useState(false);

  const [tournaments, setTournaments] =
    useState<any[]>([]);

  const [roleName, setRoleName] =
    useState('');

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

  /*
   * =========================================================
   * MATCH DATA
   * =========================================================
   */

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

  const { players = [] } =
    usePlayers();

  /*
   * Backend supports a maximum page size of 100.
   */
  const { officials = [] } =
    useOfficials(1, 100, 'all');

  /*
   * =========================================================
   * FILTER
   * =========================================================
   */

  const handleFilterChange = (
    filter: MatchCompletionFilter
  ) => {
    setCompletionFilter(filter);
    setCurrentPage(1);
  };

  /*
   * =========================================================
   * TOURNAMENT FILTER
   * =========================================================
   */

  const tournamentMatches =
    tournamentCode
      ? matches.filter(
          (match: any) =>
            String(
              match?.tournament_code || ''
            ) ===
            String(tournamentCode)
        )
      : matches;

  /*
   * Completion filtering is only additionally applied
   * here when a tournament code is supplied.
   *
   * Normal match completion filtering remains handled
   * by useMatches().
   */
  const completionFiltered =
    tournamentCode &&
    completionFilter !== 'all'
      ? tournamentMatches.filter(
          (match: any) =>
            completionFilter ===
            'completed'
              ? Boolean(
                  match?.is_completed
                ) ||
                match?.is_completed === 1 ||
                match?.is_completed === '1'
              : !match?.is_completed &&
                match?.is_completed !== 1 &&
                match?.is_completed !== '1'
        )
      : tournamentMatches;

  /*
   * =========================================================
   * SEARCH
   * =========================================================
   */

  const searchTerm =
    search.trim().toLowerCase();

  const filteredMatches =
    searchTerm
      ? completionFiltered.filter(
          (match: any) => {
            const values = [
              match?.match_no,
              match?.tournament_code,
              match?.red_player,
              match?.blue_player,
              match?.player1_name,
              match?.player2_name,
              match?.player3_name,
              match?.player4_name,
            ];

            return values.some(
              value =>
                String(value || '')
                  .toLowerCase()
                  .includes(searchTerm)
            );
          }
        )
      : completionFiltered;

  const displayTotal =
    tournamentCode
      ? filteredMatches.length
      : total;

  /*
   * =========================================================
   * USER ROLE
   * =========================================================
   */

  useEffect(() => {
    const loadRole = async () => {
      try {
        const storedUser =
          await AsyncStorage.getItem(
            'user'
          );

        if (!storedUser) {
          return;
        }

        const user =
          JSON.parse(storedUser);

        setRoleName(
          user?.role?.role_name ||
            user?.role_name ||
            user?.role ||
            ''
        );
      } catch (error) {
        console.error(
          'Failed to load user role:',
          error
        );
      }
    };

    loadRole();
  }, []);

  /*
   * =========================================================
   * TOURNAMENTS
   * =========================================================
   */

  useEffect(() => {
    const loadTournaments = async () => {
      try {
        const response =
          await tournamentService.getTournaments();

        const items =
          response?.data?.items ??
          response?.items ??
          (Array.isArray(
            response?.data
          )
            ? response.data
            : null) ??
          (Array.isArray(response)
            ? response
            : []);

        setTournaments(
          Array.isArray(items)
            ? items
            : []
        );
      } catch (error) {
        console.error(
          'Failed to fetch tournaments:',
          error
        );

        setTournaments([]);
      }
    };

    loadTournaments();
  }, []);

  /*
   * =========================================================
   * HELPERS
   * =========================================================
   */

  const refreshMatches = async () => {
    await reload();
  };

  const getPlayerName = (
    playerCode: any
  ) => {
    const player = players.find(
      (item: any) => {
        const ids = [
          item?.player_code,
          item?.id,
          item?.player_id,
          item?.code,
        ];

        return ids.some(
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
      player?.name ||
      `${player?.first_name || ''} ${
        player?.last_name || ''
      }`.trim() ||
      player?.player_name ||
      playerCode ||
      ''
    );
  };

  const formatOfficialName = (
    id: any
  ) => {
    if (!id) {
      return '—';
    }

    const official =
      officials.find(
        item =>
          String(item.id) ===
          String(id)
      );

    if (!official) {
      return '—';
    }

    return `${official.first_name} ${official.last_name}`.trim();
  };

  /*
   * =========================================================
   * SUCCESS
   * =========================================================
   */

  const showSuccess = (
    actionType: ActionType
  ) => {
    setSuccessConfig({
      visible: true,
      actionType,
    });
  };

  const closeSuccess = () => {
    setSuccessConfig(prev => ({
      ...prev,
      visible: false,
    }));
  };

  /*
   * =========================================================
   * CREATE / UPDATE
   * =========================================================
   */

  const handleSave = async (
    formData: any
  ) => {
    try {
      const isEdit =
        Boolean(editingData?.id);

      if (isEdit) {
        await matchService.updateMatch(
          editingData.id,
          formData
        );
      } else {
        await matchService.createMatch(
          formData
        );
      }

      await refreshMatches();
      closeModal();

      showSuccess(
        isEdit
          ? 'UPDATE'
          : 'CREATE'
      );
    } catch (error: any) {
      console.error(
        'Failed to save match:',
        error?.response?.data ||
          error
      );

      Alert.alert(
        'Create Match Failed',
        JSON.stringify(
          error?.response?.data ||
            error?.message ||
            'Unknown error',
          null,
          2
        )
      );
    }
  };

  /*
   * =========================================================
   * START / OPEN MATCH
   * =========================================================
   */

  const handleStartMatch = async (
    match: any,
    explicitlyCompleted?: boolean
  ) => {
    let completeMatch = match;

    /*
     * Always retrieve the latest complete match.
     * This is important for doubles because the list
     * may not contain every player/service field.
     */
    try {
      if (match?.id) {
        const response =
          await matchService.getMatchById(
            Number(match.id)
          );

        const fetchedMatch =
          response?.data?.data ??
          response?.data?.match ??
          response?.data ??
          response;

        if (
          fetchedMatch &&
          typeof fetchedMatch ===
            'object' &&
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
      console.error(
        'Failed to fetch complete match:',
        error
      );
    }

    /*
     * =======================================================
     * COMPLETED MATCH
     * =======================================================
     */

    const isCompleted =
      explicitlyCompleted !==
      undefined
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

    if (isCompleted) {
      try {
        const response =
          await matchService.getScoreSheetByMatchId(
            completeMatch?.id
          );

        const scoreSheetData =
          response?.data?.data ??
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
      } catch (error) {
        console.error(
          'Failed to fetch score sheet:',
          error
        );

        Alert.alert(
          'Error',
          'Could not retrieve score sheet results from database.'
        );
      }

      return;
    }

    /*
     * =======================================================
     * FULLSCREEN
     * =======================================================
     */

    try {
      if (
        typeof document !==
          'undefined' &&
        document.fullscreenEnabled &&
        !document.fullscreenElement
      ) {
        await document.documentElement
          .requestFullscreen()
          .catch(() => undefined);
      }
    } catch {
      // Fullscreen is optional.
    }

    /*
     * =======================================================
     * BUILD TENNIS MATCH ROUTE DATA
     * =======================================================
     */

    const navigationData =
      buildMatchNavigationData(
        completeMatch,
        getPlayerName
      );

    /*
     * =======================================================
     * OPEN TENNIS MATCH SCREEN
     * =======================================================
     */

    router.push({
      pathname:
        '/TennisMatchScreen',

      params: {
        matchId:
          navigationData.matchId,

        matchType:
          navigationData.matchType,

        matchFormat:
          navigationData.matchFormat,

        player1Name:
          navigationData.player1Name,

        player2Name:
          navigationData.player2Name,

        player3Name:
          navigationData.player3Name,

        player4Name:
          navigationData.player4Name,

        serviceOrder:
          JSON.stringify(
            navigationData.serviceOrder
          ),

        ageCategory:
          navigationData.ageCategory,

        gender:
          navigationData.gender,

        round:
          navigationData.round,

        matchNo:
          navigationData.matchNo,

        courtNo:
          navigationData.courtNo,
      },
    });
  };

  /*
   * =========================================================
   * DELETE
   * =========================================================
   */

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
      setConfirmDelete(prev => ({
        ...prev,
        loading: true,
      }));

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

        showSuccess('DELETE');
      } catch (error) {
        console.error(
          'Failed to delete match:',
          error
        );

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

  const cancelDelete = () => {
    setConfirmDelete({
      visible: false,
      id: null,
      loading: false,
    });
  };

  /*
   * =========================================================
   * CREATE MODAL
   * =========================================================
   */

  const openCreateModal = () => {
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
      key => key + 1
    );

    setOpenModal(true);
  };

  /*
   * =========================================================
   * EDIT MODAL
   * =========================================================
   */

const openEditModal = (
  match: any
) => {
  setEditingData(
    buildMatchFormData(
      match,
      tournamentId,
      tournamentCode
    )
  );

  setModalKey(
    key => key + 1
  );

  setOpenModal(true);
};

  const closeModal = () => {
    setOpenModal(false);
    setEditingData(null);
  };

  /*
   * =========================================================
   * PERMISSIONS
   * =========================================================
   */

  const canCrud =
    roleName === 'Supervisor' ||
    roleName === 'Admin';

  const canStartScoring =
    roleName === 'Supervisor' ||
    roleName === 'Scorer';

  /*
   * =========================================================
   * RENDER
   * =========================================================
   */

  return (
    <View
      style={{
        flex: 1,
        backgroundColor:
          theme.colors.background,
      }}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <View
        style={{
          padding:
            isMobile ? 15 : 25,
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

        {/* ===================================================
            FILTERS
        =================================================== */}

        <MatchFilters
            value={completionFilter}
            search={search}
            onFilterChange={
              handleFilterChange
            }
            onSearchChange={value => {
              setSearch(value);
              setCurrentPage(1);
          }}
/>
      </View>

      {/* =====================================================
          MATCH LIST
      ===================================================== */}

      <ScrollView
        style={{
          flex: 1,
        }}
        contentContainerStyle={{
          paddingHorizontal:
            isMobile ? 15 : 25,
          paddingBottom: 25,
        }}
      >
        {loading &&
          !tournamentCode && (
            <ActivityIndicator
              size="large"
              color={
                theme.colors.primary
              }
            />
          )}

        {error && (
          <Text
            style={{
              color:
                theme.colors.error,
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

      {/* =====================================================
          CREATE / EDIT MATCH
      ===================================================== */}

      <CreateMatchModal
        key={modalKey}
        visible={openModal}
        onSave={handleSave}
        onClose={closeModal}
        initialData={editingData}
        players={players}
        officials={officials}
        tournaments={tournaments}
        allMatches={matches}
      />

      {/* =====================================================
          DELETE CONFIRMATION
      ===================================================== */}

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

      {/* =====================================================
          SUCCESS
      ===================================================== */}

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

      {/* =====================================================
          COMPLETED MATCH SCORE SHEET
      ===================================================== */}

      {selectedMatch && (
        <ScoreSheetPreview
          visible={showScoreSheet}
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

            redCountry: 'IND',

            redNo: '1',

            blueName:
              selectedMatch.blue_name ||
              getPlayerName(
                selectedMatch.blue_player
              ) ||
              '—',

            blueCountry: 'IND',

            blueNo: '2',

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
            setShowScoreSheet(false);
            setSelectedMatch(null);
          }}
        />
      )}
    </View>
  );
}