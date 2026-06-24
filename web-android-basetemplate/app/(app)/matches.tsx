import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  Text,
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

import { useOfficials } from '@/hooks/useofficials';
import { useMatches } from '../../hooks/usematches';
import { usePlayers } from '../../hooks/useplayers';

import matchService from '../../services/match/match.service';
import tournamentService from '../../services/tournament/tournamment.service';
import { useTheme } from '../../theme/themeContext';

export default function MatchesScreen() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;

  const params = useLocalSearchParams();

  const tournamentId = params?.tournamentId ? String(params.tournamentId) : '';
  const tournamentCode = params?.tournamentCode ? String(params.tournamentCode) : '';
  const tournamentName = params?.tournamentName ? String(params.tournamentName) : '';

  const hideCreateButton = params?.hideCreateButton === 'true';

  const { matches = [], loading, error, reload } = useMatches();
  const { players = [] } = usePlayers();
  const { officials = [] } = useOfficials();

  const [openModal, setOpenModal] = useState(false);
  const [editingData, setEditingData] = useState<any>(null);
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [roleName, setRoleName] = useState('');
  const [displayMatches, setDisplayMatches] = useState<any[]>([]);

  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [showScoreSheet, setShowScoreSheet] = useState(false);

  // ================= USER ROLE CONTROLS =================
  useEffect(() => {
    const loadRole = async () => {
      const storedUser = await AsyncStorage.getItem('user');
      if (!storedUser) return;

      const user = JSON.parse(storedUser);

      setRoleName(
        user?.role?.role_name ||
          user?.role_name ||
          user?.role ||
          ''
      );
    };

    loadRole();
  }, []);

  // ================= LOADING DATA =================
  useEffect(() => {
    if (tournamentCode) {
      fetchMatchesByTournamentCode();
    } else {
      setDisplayMatches(matches);
      fetchTournaments();
    }
  }, [tournamentCode, matches]);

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
      const response =
        await matchService.getMatchByTournamentCode(tournamentCode);

      setDisplayMatches(response?.data?.data || response?.data || []);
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

  // ================= SAVING A MATCH =================
  const handleSave = async (formData: any) => {
    try {
      if (editingData) {
        await matchService.updateMatch(editingData.id, formData);
      } else {
        await matchService.createMatch(formData);
      }

      await refreshMatches();
      closeModal();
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
          Alert.alert("Notice", "Match is completed, but no score sheet records were found.");
          setSelectedMatch(match);
          setShowScoreSheet(true);
          return;
        }

        const combinedMatchDetails = {
          ...match,
          ...scoreSheetData, 
        };

        setSelectedMatch(combinedMatchDetails);
        setShowScoreSheet(true);
      } catch (fetchError) {
        console.log('Failed to fetch score sheet metrics:', fetchError);
        Alert.alert("Error", "Could not retrieve score sheet results from database.");
      }
      return;
    }

    try {
      if (
        Platform.OS === 'web' &&
        typeof document !== 'undefined' &&
        !document.fullscreenElement
      ) {
        await document.documentElement.requestFullscreen();
      }
    } catch (error) {
      console.log('Fullscreen failed:', error);
    }

    router.push({
      pathname: '/MatchScreen',
      params: {
        matchId: String(match.id),
        redPlayerName: match.red_player,
        bluePlayerName: match.blue_player,
        ageCategory: match.age_category,
        gender: match.gender,
        matchNo: match.match_no,
        courtNo: match.court_no,
      },
    });
  };

  // ================= DELETING A MATCH =================
  const handleDelete = (id: any) => {
    const performDelete = async () => {
      try {
        await matchService.deleteMatch(id);
        await refreshMatches();
      } catch (err) {
        if (Platform.OS === 'web') alert('Failed to delete match.');
        else Alert.alert('Error', 'Failed to delete match.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure, want to delete Match Details?')) {
        performDelete();
      }
    } else {
      Alert.alert('Delete Match', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: performDelete },
      ]);
    }
  };

  // ================= MODAL CONTROLS =================
  const openCreateModal = () => {
    setEditingData(
      tournamentId
        ? {
            tournament_id: tournamentId,
            tournament_code: tournamentCode,
          }
        : null
    );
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
      redPlayer: match.red_player,
      bluePlayer: match.blue_player,
      digital_scorer_id: match.digital_scorer_id,
      referee_1_id: match.referee_1_id,
      referee_2_id: match.referee_2_id,
    });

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

  // Extract scoring info securely out of the score_json property
  let savedScoreData: any = {};
  if (selectedMatch) {
    try {
      const rawScores = selectedMatch.score_json;
      savedScoreData = typeof rawScores === 'string'
        ? JSON.parse(rawScores)
        : rawScores || selectedMatch;
    } catch (e) {
      console.log('Error parsing nested score data structure:', e);
      savedScoreData = selectedMatch;
    }
  }

  // ================= VISUAL SCREEN LAYOUT =================
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        scrollEnabled={isMobile}
        contentContainerStyle={{
          flexGrow: 1,
          padding: isMobile ? 15 : 25,
        }}
      >
        {canCrud && !hideCreateButton && (
          <MatchesHeader onEdit={openCreateModal} />
        )}

        {loading && !tournamentCode && (
          <ActivityIndicator size="large" color={theme.colors.primary} />
        )}

        {error && (
          <Text style={{ color: theme.colors.error }}>{error}</Text>
        )}

        <View style={{ flex: 1 }}>
          {isMobile ? (
            <MatchCardList
              matches={displayMatches}
              onEdit={canCrud ? openEditModal : undefined}
              onDelete={canCrud ? handleDelete : undefined}
              onStartMatch={canStartScoring ? handleStartMatch : undefined}
            />
          ) : (
            <MatchTable
              matches={displayMatches}
              officials={officials}
              players={players}
              onEdit={canCrud ? openEditModal : undefined}
              onDelete={canCrud ? handleDelete : undefined}
              onStartMatch={canStartScoring ? handleStartMatch : undefined}
            />
          )}
        </View>
      </ScrollView>

      {/* CREATE / EDIT ENTRY FORM MODAL */}
      {openModal && (
        <CreateMatchModal
          onSave={handleSave}
          onClose={closeModal}
          initialData={editingData}
          players={players}
          officials={officials}
          tournaments={tournaments}
        />
      )}

      {/* SCORE SHEET SUMMARY CARD PREVIEW MODAL */}
      {selectedMatch && (
        <ScoreSheetPreview
          visible={showScoreSheet}
          data={{
            matchNumber: selectedMatch.match_no || '—',
            sportWeightRound: `${selectedMatch.gender || ''} / ${selectedMatch.age_category || ''}`,

            referee: formatOfficialName(selectedMatch.referee_1_id),
            judge: formatOfficialName(selectedMatch.referee_2_id),
            matChairman: formatOfficialName(selectedMatch.digital_scorer_id),

            redName: selectedMatch.red_player || '—',
            redCountry: 'IND',
            redNo: '1',

            blueName: selectedMatch.blue_player || '—',
            blueCountry: 'IND',
            blueNo: '2',

            redPeriod1: Number(savedScoreData?.sessions?.[0]?.redScore || 0),
            redPeriod2: Number(savedScoreData?.sessions?.[1]?.redScore || 0),
            bluePeriod1: Number(savedScoreData?.sessions?.[0]?.blueScore || 0),
            bluePeriod2: Number(savedScoreData?.sessions?.[1]?.blueScore || 0),

            redTotal: Number(savedScoreData?.players?.red?.total !== undefined ? savedScoreData.players.red.total : (selectedMatch.red_total || 0)),
            blueTotal: Number(savedScoreData?.players?.blue?.total !== undefined ? savedScoreData.players.blue.total : (selectedMatch.blue_total || 0)),

            redClassificationPoints: Number(savedScoreData?.players?.red?.classification_points || 0),
            blueClassificationPoints: Number(savedScoreData?.players?.blue?.classification_points || 0),

            winner: (savedScoreData?.result?.winner || selectedMatch.winner || '') as 'RED' | 'BLUE',
            finishTime: savedScoreData?.result?.finish_time || selectedMatch.updated_at || '',
            resultType: (savedScoreData?.result?.classification_code || selectedMatch.classification_code || 'VT') as ResultType,
            victoryText: savedScoreData?.result?.victory_text || selectedMatch.victory_type || '',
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