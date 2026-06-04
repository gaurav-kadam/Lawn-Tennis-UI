import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import CreateMatchModal from '../../components/elements/CreateMatchModal';
import { useTheme } from '../../theme/themeContext';
import { useMatches } from '../../hooks/usematches';
import matchService from '../../services/match/match.service';

import MatchTable from '@/components/Matches listing/MatchTable';
import MatchCardList from '@/components/Matches listing/MatchCardList';
import MatchesHeader from '@/components/Matches listing/MatchesHeader';

export default function MatchesScreen() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;

  const { matches = [], loading, error, reload } = useMatches();

  const [openModal, setOpenModal] = useState(false);
  const [editingData, setEditingData] = useState<any>(null);

  const handleSave = async (formData: any) => {
    try {
      const payload = {
  match_date: formData.matchDate,
  match_time: formData.matchTime,
  court_no: formData.courtNo,
  match_no: formData.matchNo,

  age_category: formData.ageCategory,
  gender: formData.gender,

  red_player: formData.redPlayer,
  blue_player: formData.bluePlayer,

  digital_scorer: formData.digitalScorer,
  referee_1: formData.referee1,
  referee_2: formData.referee2,
};
      

      if (editingData) {
        await matchService.updateMatch(editingData.id, payload);
      } else {
        await matchService.createMatch(payload);
      }

      await reload();
      closeModal();
    } catch (err: any) {
  console.log('422 DETAILS:', err?.response?.data);
  Alert.alert("Error", "Failed to save match data.");
}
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
          { text: 'Delete', style: 'destructive', onPress: performDelete },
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
      ...match,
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
          <ActivityIndicator size="large" color={theme.colors.primary} />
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
              matches={matches || []}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ) : (
            <View
              style={{
                flex: 1,
                overflow: 'hidden',
              }}
            >
              <MatchTable
                matches={matches || []}
                onEdit={openEditModal}
                onDelete={handleDelete}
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
            backgroundColor: 'rgba(15,23,42,0.45)',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}
        >
          <CreateMatchModal
            initialData={editingData}
            onSave={handleSave}
            onClose={closeModal}
          />
        </View>
      )}
    </View>
  );
}