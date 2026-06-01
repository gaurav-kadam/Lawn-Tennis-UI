import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    View,
    useWindowDimensions,
} from 'react-native';

import CreatePlayerModal from '../../components/elements/AddPlayer';
import { usePlayers } from '../../hooks/useplayers';
import playerService from '../../services/player/Player.services';
import { useTheme } from '../../theme/themeContext';

import PlayerCardList from '@/components/Players/PlayerCardList';
import PlayerHeader from '@/components/Players/PlayerHeader';
import PlayerTable from '@/components/Players/PlayerTable';

export default function PlayersScreen() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;

  const { players, loading, reload } = usePlayers();

  const [openModal, setOpenModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<any>(null);

  const handleSave = async (data: any) => {
    try {
      if (editingPlayer) {
        await playerService.updatePlayer(editingPlayer.id, data);
      } else {
        await playerService.createPlayer(data);
      }

      reload();
      closeModal();
    } catch (error) {
      Alert.alert('Error', 'Failed to save player data.');
    }
  };

  const handleDelete = (id: any) => {
    const performDelete = async () => {
      try {
        await playerService.deletePlayer(id);
        reload();
      } catch (err) {
        if (Platform.OS === 'web') {
          alert('Failed to delete player.');
        } else {
          Alert.alert('Error', 'Failed to delete player.');
        }
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure, want to delete Player Details?')) {
        performDelete();
      }
    } else {
      Alert.alert('Delete Player', 'Are you sure, want to delete Player Details?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: performDelete },
      ]);
    }
  };

  const openEditModal = (player: any) => {
    setEditingPlayer({
      id: player.id,
      name: player.name,
      age: player.age,
      gender: player.gender,
      state: player.state,
      city: player.city,
      mobile: player.mobile,
      weight: player.weight,
      category: player.category,
    });

    setOpenModal(true);
  };

  const closeModal = () => {
    setOpenModal(false);
    setEditingPlayer(null);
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
        <PlayerHeader onEdit={setOpenModal} />

        {loading && (
          <ActivityIndicator
            size="large"
            color={theme.colors.primary}
          />
        )}

        <View
          style={{
            flex: 1,
            minHeight: isMobile ? 'auto' : 0,
          }}
        >
          {isMobile ? (
            <PlayerCardList
              players={players}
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
              <PlayerTable
                players={players}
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
            backgroundColor: 'rgba(0,0,0,0.35)',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <CreatePlayerModal
            onSave={handleSave}
            onClose={closeModal}
            initialData={editingPlayer}
          />
        </View>
      )}
    </View>
  );
}