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
import SuccessConfirmationModal, { ActionType } from '@/components/ui/SuccessConfirmationModal';
import tournamentService from '../../services/tournament/tournamment.service';
import { useTheme } from '../../theme/themeContext';

export default function MatchesScreen() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;

  const params = useLocalSearchParams();

  const tournamentId = params?.tournamentId ? String(params.tournamentId) : '';
  const tournamentCode = params?.tournamentCode ? String(params.tournamentCode) : '';
  const hideCreateButton = params?.hideCreateButton === 'true';

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [completionFilter, setCompletionFilter] = useState<MatchCompletionFilter>('all');

  const { matches = [], total, loading, error, reload } = useMatches(currentPage, pageSize, completionFilter);

  const handleFilterChange = (f: MatchCompletionFilter) => {
    setCompletionFilter(f);
    setCurrentPage(1);
  };
  const { players = [] } = usePlayers();
  const { officials = [] } = useOfficials(1, 1000, 'all');

  const [openModal, setOpenModal] = useState(false);
  const [editingData, setEditingData] = useState<any>(null);
  const [modalKey, setModalKey] = useState(0);
  const [successConfig, setSuccessConfig] = useState<{ visible: boolean; actionType: ActionType }>({ visible: false, actionType: 'CREATE' });
  const [confirmDelete, setConfirmDelete] = useState<{ visible: boolean; id: any; loading: boolean }>({ visible: false, id: null, loading: false });

  const showSuccess = (actionType: ActionType) => setSuccessConfig({ visible: true, actionType });
  const closeSuccess = () => setSuccessConfig(prev => ({ ...prev, visible: false }));
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [roleName, setRoleName] = useState('');
  const [displayMatches, setDisplayMatches] = useState<any[]>([]);
  const [displayTotal, setDisplayTotal] = useState(0);

  // For the tournament-code path the data comes from a separate endpoint,
  // so we apply the completion filter client-side there.
  const completionFiltered = tournamentCode && completionFilter !== 'all'
    ? displayMatches.filter((m: any) =>
        completionFilter === 'completed'
          ? Boolean(m.is_completed) || m.is_completed === 1 || m.is_completed === '1'
          : !m.is_completed && m.is_completed !== 1 && m.is_completed !== '1'
      )
    : displayMatches;

  const filteredMatches = search.trim()
    ? completionFiltered.filter((m: any) =>
        (m.match_no || '').toString().toLowerCase().includes(search.toLowerCase()) ||
        (m.tournament_code || '').toLowerCase().includes(search.toLowerCase()) ||
        (m.red_player || '').toLowerCase().includes(search.toLowerCase()) ||
        (m.blue_player || '').toLowerCase().includes(search.toLowerCase())
      )
    : completionFiltered;

  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [showScoreSheet, setShowScoreSheet] = useState(false);

  // ================= USER ROLE CONTROLS =================
  useEffect(() => {
    const loadRole = async () => {
      const storedUser = await AsyncStorage.getItem('user');
      if (!storedUser) return;
      const user = JSON.parse(storedUser);
      setRoleName(user?.role?.role_name || user?.role_name || user?.role || '');
    };
    loadRole();
  }, []);

  // ================= LOADING DATA =================
  useEffect(() => {
    if (tournamentCode) {
      fetchMatchesByTournamentCode();
    } else {
      setDisplayMatches(matches);
      setDisplayTotal(total);
      fetchTournaments();
    }
  }, [tournamentCode, matches, total]);

  const fetchTournaments = async () => {
    try {
      const response = await tournamentService.getTournaments();
      setTournaments(response?.data?.data || response?.data || []);
    } catch (error) {
      console.log('Failed to fetch tournaments:', error);
    }
  };

  const fetchMatchesByTournamentCode = async () => {
    try {
      const response = await matchService.getMatchByTournamentCode(tournamentCode);
      const items = response?.data?.items ?? response?.data ?? response ?? [];
      const count = response?.total ?? response?.data?.total ?? (Array.isArray(items) ? items.length : 0);
      setDisplayMatches(Array.isArray(items) ? items : []);
      setDisplayTotal(count);
    } catch (error) {
      console.log('Failed to fetch matches:', error);
    }
  };

  const refreshMatches = async () => {
    if (tournamentCode) {
      await fetchMatchesByTournamentCode();
    } else {
      await reload();
    }
  };

  const getPlayerName = (playerCode: any) => {
    const player = players.find((item: any) => {
      const possibleIds = [item.player_code, item.id, item.player_id, item.code];
      return possibleIds.some((id) => String(id) === String(playerCode));
    });
    if (!player) return playerCode || '';
    return (
      player.name ||
      `${player.first_name || ''} ${player.last_name || ''}`.trim() ||
      player.player_name ||
      playerCode ||
      ''
    );
  };

  // ================= SAVING A MATCH =================
  const handleSave = async (formData: any) => {
    try {
      const isEdit = !!editingData?.id;
      if (isEdit) {
        await matchService.updateMatch(editingData.id, formData);
      } else {
        await matchService.createMatch(formData);
      }
      await refreshMatches();
      closeModal();
      showSuccess(isEdit ? 'UPDATE' : 'CREATE');
    } catch (err: any) {
      console.log('422 DETAILS:', err?.response?.data);
      Alert.alert('Error', 'Failed to save match data.');
    }
  };

  // ================= OPENING SCORESHEET / STARTING MATCH =================
  const handleStartMatch = async (match: any, explicitlyCompleted?: boolean) => {
    const isCompleted =
      explicitlyCompleted !== undefined
        ? explicitlyCompleted
        : Boolean(match.is_completed) ||
          match.is_completed === 1 ||
          match.is_completed === '1' ||
          match.winner;

    if (isCompleted) {
      try {
        const response = await matchService.getScoreSheetByMatchId(match.id);
        const scoreSheetData = response?.data?.data || response?.data;

        if (!scoreSheetData) {
          Alert.alert('Notice', 'Match is completed, but no score sheet records were found.');
          setSelectedMatch(match);
          setShowScoreSheet(true);
          return;
        }

        setSelectedMatch({ ...match, ...scoreSheetData });
        setShowScoreSheet(true);
      } catch (fetchError) {
        console.log('Failed to fetch score sheet metrics:', fetchError);
        Alert.alert('Error', 'Could not retrieve score sheet results from database.');
      }
      return;
    }

    try {
      if (typeof document !== 'undefined' && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch (error) {
      console.log('Fullscreen failed:', error);
    }

    router.push({
      pathname: '/MatchScreen',
      params: {
        matchId: String(match.id),
        redPlayerName: match.red_player_name || getPlayerName(match.red_player),
        bluePlayerName: match.blue_player_name || getPlayerName(match.blue_player),
        ageCategory: match.age_category,
        gender: match.gender,
        matchNo: match.match_no,
        courtNo: match.court_no,
      },
    });
  };

  // ================= DELETING A MATCH =================
  const handleDelete = (id: any) => {
    setConfirmDelete({ visible: true, id, loading: false });
  };

  const performDelete = async () => {
    setConfirmDelete(prev => ({ ...prev, loading: true }));
    try {
      await matchService.deleteMatch(confirmDelete.id);
      setConfirmDelete({ visible: false, id: null, loading: false });
      await refreshMatches();
      showSuccess('DELETE');
    } catch (err) {
      setConfirmDelete({ visible: false, id: null, loading: false });
      Alert.alert('Error', 'Failed to delete match.');
    }
  };

  const cancelDelete = () => setConfirmDelete({ visible: false, id: null, loading: false });

  // ================= MODAL CONTROLS =================
  const openCreateModal = () => {
    setEditingData(
      tournamentId
        ? { tournament_id: tournamentId, tournament_code: tournamentCode }
        : null
    );
    setModalKey((k) => k + 1);
    setOpenModal(true);
  };

  const openEditModal = (match: any) => {
    setEditingData({
      id: match.id,
      tournament_id: match.tournament_id || tournamentId,
      matchDate: match.match_date,
      matchTime: match.match_time,
      courtNo: match.court_no,
      matchNo: match.match_no,
      ageCategory: match.age_category,
      gender: match.gender,
      round: match.round || '',
      redPlayer: match.red_player,
      bluePlayer: match.blue_player,
      digital_scorer_id: match.digital_scorer_id,
      referee_1_id: match.referee_1_id,
      referee_2_id: match.referee_2_id,
    });
    setModalKey((k) => k + 1);
    setOpenModal(true);
  };

  const closeModal = () => {
    setOpenModal(false);
    setEditingData(null);
  };

  const formatOfficialName = (id: any) => {
    if (!id) return '—';
    const found = officials.find((o: any) => String(o.id) === String(id));
    return found ? `${found.first_name || ''} ${found.last_name || ''}`.trim() : '—';
  };

  const canCrud = roleName === 'Supervisor' || roleName === 'Admin';
  const canStartScoring = roleName === 'Supervisor' || roleName === 'Scorer';

  // ================= VISUAL SCREEN LAYOUT =================
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>

      {/* Sticky top section */}
      <View style={{ padding: isMobile ? 15 : 25, paddingBottom: 0 }}>
        {canCrud && !hideCreateButton && <MatchesHeader onEdit={openCreateModal} />}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, marginTop: 4 }}>
          {([
            { label: 'All', value: 'all' },
            { label: 'Completed', value: 'completed' },
            { label: 'Pending', value: 'pending' },
          ] as { label: string; value: MatchCompletionFilter }[]).map((f) => {
            const active = completionFilter === f.value;
            return (
              <Pressable
                key={f.value}
                onPress={() => handleFilterChange(f.value)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 6,
                  borderRadius: theme.radius.sm,
                  borderWidth: 1,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                  backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                }}
              >
                <Text style={{
                  fontSize: theme.typography.sizes.caption,
                  fontWeight: active ? '700' : '500',
                  color: active ? '#fff' : theme.colors.textSecondary,
                  fontFamily: theme.typography.fontFamily,
                }}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}

          <View style={{ flex: 1 }} />

          <TextInput
            value={search}
            onChangeText={(t) => { setSearch(t); setCurrentPage(1); }}
            placeholder="Search..."
            placeholderTextColor={theme.colors.textSecondary}
            style={{
              height: 32,
              width: 180,
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.sm,
              backgroundColor: theme.colors.surface,
              paddingHorizontal: 10,
              fontSize: 13,
              color: theme.colors.textPrimary,
              fontFamily: theme.typography.fontFamily,
              outlineStyle: 'none',
            } as any}
          />
        </View>
      </View>

      {/* Scrollable content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: isMobile ? 15 : 25, paddingBottom: 25 }}
      >
        {loading && !tournamentCode && (
          <ActivityIndicator size="large" color={theme.colors.primary} />
        )}

        {error && <Text style={{ color: theme.colors.error }}>{error}</Text>}

        {isMobile ? (
          <MatchCardList
            matches={filteredMatches}
            onEdit={canCrud ? openEditModal : undefined}
            onDelete={canCrud ? handleDelete : undefined}
            onStartMatch={canStartScoring ? handleStartMatch : undefined}
          />
        ) : (
          <MatchTable
            matches={filteredMatches}
            officials={officials}
            players={players}
            onEdit={canCrud ? openEditModal : undefined}
            onDelete={canCrud ? handleDelete : undefined}
            onStartMatch={canStartScoring ? handleStartMatch : undefined}
          />
        )}

        <Pagination
          currentPage={currentPage}
          totalItems={displayTotal}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </ScrollView>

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

      <ConfirmActionModal
        visible={confirmDelete.visible}
        title="Delete Match"
        message="Are you sure you want to delete this match? This action cannot be undone."
        actionType="DELETE"
        loading={confirmDelete.loading}
        onConfirm={performDelete}
        onCancel={cancelDelete}
      />

      <SuccessConfirmationModal
        visible={successConfig.visible}
        actionType={successConfig.actionType}
        entityName="Match"
        onClose={closeSuccess}
      />

      {selectedMatch && (
        <ScoreSheetPreview
          visible={showScoreSheet}
          data={{
            matchNumber: selectedMatch.match_no || '—',
            sportWeightRound: `${selectedMatch.gender || ''} / ${selectedMatch.age_category || ''}`,
            referee: formatOfficialName(selectedMatch.referee_1_id),
            judge: formatOfficialName(selectedMatch.referee_2_id),
            matChairman: formatOfficialName(selectedMatch.digital_scorer_id),
            redName: selectedMatch.red_name || getPlayerName(selectedMatch.red_player) || '—',
            redCountry: 'IND',
            redNo: '1',
            blueName: selectedMatch.blue_name || getPlayerName(selectedMatch.blue_player) || '—',
            blueCountry: 'IND',
            blueNo: '2',
            redPeriod1: Number(selectedMatch.red_period1 || 0),
            redPeriod2: Number(selectedMatch.red_period2 || 0),
            bluePeriod1: Number(selectedMatch.blue_period1 || 0),
            bluePeriod2: Number(selectedMatch.blue_period2 || 0),
            redTotal: Number(selectedMatch.red_total || 0),
            blueTotal: Number(selectedMatch.blue_total || 0),
            redClassificationPoints: Number(selectedMatch.red_classification_points || 0),
            blueClassificationPoints: Number(selectedMatch.blue_classification_points || 0),
            winner: (selectedMatch.winner || '') as 'RED' | 'BLUE',
            finishTime: selectedMatch.finish_time || '',
            resultType: (selectedMatch.classification_code || 'VT') as ResultType,
            victoryText: selectedMatch.victory_text || selectedMatch.victory_type || '',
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
