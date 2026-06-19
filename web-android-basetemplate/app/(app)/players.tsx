import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  View,
  useWindowDimensions,
} from 'react-native';

import PlayerCardList from '@/components/Players/PlayerCardList';
import PlayerHeader from '@/components/Players/PlayerHeader';
import PlayerTable from '@/components/Players/PlayerTable';
import CreatePlayerModal from '@/components/elements/AddPlayer';

import { useAuth } from '@/context/AuthContext';
import { usePlayers } from '@/hooks/useplayers';
import playerService from '@/services/player/Player.services';
import { useTheme } from '@/theme/themeContext';
import { tokens } from '@/theme/token';

const TABLET_BREAKPOINT = 768;
const MODAL_Z_INDEX = 1000;

export default function PlayersScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();

  const { role } = useAuth();

  

  const isScorer = role === 'Scorer';
  const canCrud = role === 'Supervisor' || role === 'Admin';

  const isMobile = screenWidth < TABLET_BREAKPOINT;

  const { players, loading, reload } = usePlayers();

  const [openModal, setOpenModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<any>(null);

  useEffect(() => {
    if (isScorer) {
      router.replace('/matches');
    }
  }, [isScorer, router]);

  if (isScorer) {
    return null;
  }

  const handleSave = async (data: any) => {
    try {
      if (editingPlayer) {
        await playerService.updatePlayer(editingPlayer.id, data);
      } else {
        await playerService.createPlayer(data);
      }

      await reload();
      closeModal();
    } catch {
      Alert.alert('Error', 'Failed to save player data.');
    }
  };

  const handleDelete = (id: any) => {
    const performDelete = async () => {
      try {
        await playerService.deletePlayer(id);
        await reload();
      } catch {
        if (Platform.OS === 'web') {
          window.alert('Failed to delete player.');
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
      Alert.alert(
        'Delete Player',
        'Are you sure, want to delete Player Details?',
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
    setEditingPlayer(null);
    setOpenModal(true);
  };

  const openEditModal = (player: any) => {
    if (!canCrud) return;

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
    <View style={styles.container(theme)}>
      <ScrollView
        scrollEnabled={isMobile}
        contentContainerStyle={styles.scrollContent(isMobile)}
      >
        <PlayerHeader onEdit={openCreateModal} />

        {loading && (
          <ActivityIndicator size="large" color={theme.colors.primary} />
        )}

        <View style={styles.contentWrapper(isMobile)}>
          {isMobile ? (
            <PlayerCardList
              players={players}
              onEdit={canCrud ? openEditModal : undefined}
              onDelete={canCrud ? handleDelete : undefined}
            />
          ) : (
            <View style={styles.tableWrapper}>
              <PlayerTable
                players={players}
                onEdit={canCrud ? openEditModal : undefined}
                onDelete={canCrud ? handleDelete : undefined}
              />
            </View>
          )}
        </View>
      </ScrollView>

      {openModal && 
        <View style={styles.modalOverlay}>
          <CreatePlayerModal
            onSave={handleSave}
            onClose={closeModal}
            initialData={editingPlayer}
          />
        </View>
      }
    </View>
  );
}

const styles = {
  container: (theme: any) => ({
    flex: tokens.layout.flexFull,
    backgroundColor: theme.colors.background,
  }),

  scrollContent: (isMobile: boolean) => ({
    flexGrow: tokens.layout.flexFull,
    padding: isMobile ? tokens.spacing.md : tokens.spacing.xl,
  }),

  contentWrapper: (isMobile: boolean) => ({
    flex: tokens.layout.flexFull,
    minHeight: isMobile ? undefined : 0,
  }),

  tableWrapper: {
    flex: tokens.layout.flexFull,
    overflow: 'hidden' as const,
  },

  modalOverlay: {
    position: 'absolute' as const,
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    zIndex: MODAL_Z_INDEX,
  },
};