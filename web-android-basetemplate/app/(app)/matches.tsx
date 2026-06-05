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

import { router } from 'expo-router';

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

  const { matches = [], loading, error, reload } = useMatches();
  const { players = [] } = usePlayers();
  const { officials = [] } = useOfficials();

  const [openModal, setOpenModal] = useState(false);
  const [editingData, setEditingData] = useState<any>(null);
  const [tournaments, setTournaments] = useState<any[]>([]);

  useEffect(() => {
    fetchTournaments();
  }, []);

  const fetchTournaments = async () => {
  try {
    const response = await tournamentService.getTournaments();

    console.log('TOURNAMENT RESPONSE:', response);

    setTournaments(
      response?.data?.data ||
      response?.data ||
      []
    );
  } catch (error) {
    console.log('Failed to fetch tournaments:', error);
  }
};

  const handleSave = async (formData: any) => {
    console.log('FORM DATA TO SAVE:', formData);
    try {
      const payload = {
        tournament_code: formData.tournament_code,

        match_date: formData.match_date,
        match_time: formData.match_time,
        court_no: formData.court_no,
        match_no: formData.match_no,

        age_category: formData.age_category,
        gender: formData.gender,

        red_player: formData.red_player,
        blue_player: formData.blue_player,

        digital_scorer: formData.digital_scorer,
        referee_1: formData.referee_1,
        referee_2: formData.referee_2,
      };

      console.log('FINAL MATCH PAYLOAD:', payload);

      if (editingData) {
        await matchService.updateMatch(editingData.id, payload);
      } else {
        await matchService.createMatch(payload);
      }

      await reload();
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
        await reload();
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
    setEditingData(null);
    setOpenModal(true);
  };

  const openEditModal = (match: any) => {
    const formattedData = {
      id: match.id,

      tournament_id: match.tournament_code,

      matchDate: match.match_date,
      matchTime: match.match_time,
      courtNo: match.court_no,
      matchNo: match.match_no,

      ageCategory: match.age_category,
      gender: match.gender,

      redPlayer: match.red_player,
      bluePlayer: match.blue_player,

      digitalScorer: match.digital_scorer,
      referee1: match.referee_1,
      referee2: match.referee_2,
    };

    setEditingData(formattedData);
    setOpenModal(true);
  };

  const closeModal = () => {
    setOpenModal(false);
    setEditingData(null);
  };
console.log('TOURNAMENTS:', tournaments);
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
        <MatchesHeader onEdit={openCreateModal} />

        {loading && (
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

        <View
          style={{
            flex: 1,
            minHeight: isMobile ? 'auto' : 0,
          }}
        >
          {isMobile ? (
            <MatchCardList
              matches={matches}
              onEdit={openEditModal}
              onDelete={handleDelete}
              onStartMatch={handleStartMatch}
            />
          ) : (
            <View
              style={{
                flex: 1,
                overflow: 'hidden',
              }}
            >
              <MatchTable
                matches={matches}
                onEdit={openEditModal}
                onDelete={handleDelete}
                onStartMatch={handleStartMatch}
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