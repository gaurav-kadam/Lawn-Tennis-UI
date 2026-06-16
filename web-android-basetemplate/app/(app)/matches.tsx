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

      setTournaments(
        response?.data?.data ||
          response?.data ||
          []
      );
    } catch (error) {
      console.log('Failed to fetch tournaments:', error);
    }
  };

  const fetchMatchesByTournamentCode = async () => {
    try {
      const response =
        await matchService.getMatchByTournamentCode(tournamentCode);

      setDisplayMatches(
        response?.data?.data ||
          response?.data ||
          []
      );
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

  const handleStartMatch = (match: any) => {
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

  const handleDelete = (id: any) => {
    const performDelete = async () => {
      try {
        await matchService.deleteMatch(id);
        await refreshMatches();
      } catch (err) {
        if (Platform.OS === 'web') {
          alert('Failed to delete match.');
        } else {
          Alert.alert('Error', 'Failed to delete match.');
        }
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure, want to delete Match Details?')) {
        performDelete();
      }
    } else {
      Alert.alert(
        'Delete Match',
        'Are you sure, want to delete Match Details?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: performDelete,
          },
        ]
      );
    }
  };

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
    const formattedData = {
      id: match.id,

      tournament_id:
        match.tournament_id ||
        match.tournament_code ||
        tournamentId,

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
    };

    setEditingData(formattedData);
    setOpenModal(true);
  };

  const closeModal = () => {
    setOpenModal(false);
    setEditingData(null);
  };

  const canCrud =
    roleName === 'Supervisor' ||
    roleName === 'Admin';

  const canStartScoring =
    roleName === 'Supervisor' ||
    roleName === 'Scorer';

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        scrollEnabled={isMobile}
        contentContainerStyle={{
          flexGrow: 1,
          padding: isMobile
            ? theme.spacing.md || 15
            : theme.spacing.xl || 25,
        }}
      >
        {canCrud && !hideCreateButton && (
        <MatchesHeader onEdit={openCreateModal} />
      )}

        {tournamentCode ? (
          <View
            style={{
              marginBottom: theme.spacing.md,
              padding: theme.spacing.md,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.md,
            }}
          >
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontWeight: '700',
                fontSize: theme.typography.sizes.body,
                fontFamily: theme.typography.fontFamily,
              }}
            >
              Showing matches for: {tournamentName || tournamentCode}
            </Text>
          </View>
        ) : null}

        {loading && !tournamentCode && (
          <ActivityIndicator
            size="large"
            color={theme.colors.primary}
          />
        )}

        {error ? (
          <Text
            style={{
              color: theme.colors.error,
              fontFamily: theme.typography.fontFamily,
              marginBottom: 12,
            }}
          >
            {error}
          </Text>
        ) : null}

        <View style={{ flex: 1, minHeight: isMobile ? 'auto' : 0 }}>
          {isMobile ? (
            <MatchCardList
              matches={displayMatches}
              onEdit={canCrud ? openEditModal : undefined}
              onDelete={canCrud ? handleDelete : undefined}
              onStartMatch={canStartScoring ? handleStartMatch : undefined}
            />
          ) : (
            <View style={{ flex: 1, overflow: 'hidden' }}>
              <MatchTable
                matches={displayMatches}
                officials={officials}
                players={players}
                onEdit={canCrud ? openEditModal : undefined}
                onDelete={canCrud ? handleDelete : undefined}
                onStartMatch={canStartScoring ? handleStartMatch : undefined}
              />
            </View>
          )}
        </View>
      </ScrollView>

      {openModal && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: 'transparent',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}
        >
          <CreateMatchModal
            onSave={handleSave}
            onClose={closeModal}
            initialData={editingData}
            players={players}
            officials={officials}
            tournaments={tournaments}
          />
        </View>
      )}
    </View>
  );
}