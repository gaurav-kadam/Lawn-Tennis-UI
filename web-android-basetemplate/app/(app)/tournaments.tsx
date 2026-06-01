import React, { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions, TouchableOpacity, ActivityIndicator, Platform, Alert } from 'react-native';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import AddTournamentModal from '../../components/elements/AddTournament';
import { useTournaments } from '../../hooks/usetournaments';
import tournamentService from '../../services/tournament/tournamment.service';
import { useTheme } from '../../theme/themeContext';
import TournamentCardList from '@/components/tournaments/TournamentCardList';
import TournamentTable from '@/components/tournaments/TournamentTable';
import TournamentHeader from '@/components/tournaments/TournamentHeader';

export default function TournamentsScreen() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;

  const { tournaments, loading, error, reload } = useTournaments();
  const [openModal, setOpenModal] = useState(false);
  const [editingData, setEditingData] = useState<any>(null);

  const handleSave = async (data: any) => {
    try {
      if (editingData) {
        await tournamentService.updateTournament(editingData.id, data);
      } else {
        await tournamentService.createTournament(data);
      }
      reload();
      closeModal();
    } catch (err) {
      Alert.alert("Error", "Failed to save tournament data.");
    }
  };

  const handleDelete = (id: any) => {
    const performDelete = async () => {
      try {
        await tournamentService.deleteTournament(id);
        reload();
      } catch (err) {
        if (Platform.OS === 'web') {
          alert("Failed to delete tournament.");
        } else {
          Alert.alert("Error", "Failed to delete tournament.");
        }
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm("Are you sure, want to delete Tournament Details?")) {
        performDelete();
      }
    } else {
      Alert.alert("Delete Tournament", "Are you sure, want to delete Tournament Details?", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: performDelete }
      ]);
    }
  };

  const openEditModal = (item: any) => {
    setEditingData(item);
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
        <TournamentHeader
          onEdit={setOpenModal}

        />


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
          {
            isMobile ? (
              <TournamentCardList
                tournaments={tournaments}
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
                <TournamentTable
                  tournaments={tournaments}
                  onEdit={openEditModal}
                  onDelete={handleDelete}
                />
              </View>
            )
          }
        </View>

      </ScrollView>

      {openModal && (
        <View style={{
          position: 'absolute', top: 0, bottom: 0, left: 0, right: 0,
          backgroundColor: 'theme.colors.textPrimary',
          justifyContent: 'center', zIndex: 1000
        }}>
          <AddTournamentModal
            onSave={handleSave}
            onClose={closeModal}
            initialData={editingData}
          />
        </View>
      )}
    </View>
  );
}