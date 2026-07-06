import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import PlayerCardList from '@/components/Players/PlayerCardList';
import PlayerHeader from '@/components/Players/PlayerHeader';
import PlayerTable from '@/components/Players/PlayerTable';
import CreatePlayerModal from '@/components/elements/AddPlayer';
import ConfirmActionModal from '@/components/ui/ConfirmActionModal';
import Pagination from '@/components/ui/Pagination';
import SuccessConfirmationModal, { ActionType } from '@/components/ui/SuccessConfirmationModal';

import { useAuth } from '@/context/AuthContext';
import { usePlayers } from '@/hooks/useplayers';
import playerService from '@/services/player/Player.services';
import { useTheme } from '@/theme/themeContext';
import { tokens } from '@/theme/token';

const TABLET_BREAKPOINT = 768;

export default function PlayersScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();

  const { role } = useAuth();
  const isScorer = role === 'Scorer';
  const canCrud = role === 'Supervisor' || role === 'Admin';
  const isMobile = screenWidth < TABLET_BREAKPOINT;

  const [openModal, setOpenModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [successConfig, setSuccessConfig] = useState<{ visible: boolean; actionType: ActionType }>({ visible: false, actionType: 'CREATE' });
  const [confirmDelete, setConfirmDelete] = useState<{ visible: boolean; id: any; loading: boolean }>({ visible: false, id: null, loading: false });

  const showSuccess = (actionType: ActionType) => setSuccessConfig({ visible: true, actionType });
  const closeSuccess = () => setSuccessConfig(prev => ({ ...prev, visible: false }));

  const { players, total, loading, reload } = usePlayers(currentPage, pageSize);

  const filteredPlayers = search.trim()
    ? players.filter((p: any) =>
        (p.name || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.city || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.state || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(search.toLowerCase())
      )
    : players;

  useEffect(() => {
    if (isScorer) router.replace('/matches');
  }, [isScorer, router]);

  if (isScorer) return null;

  const handleSave = async (data: any) => {
    try {
      const isEdit = !!editingPlayer;
      if (isEdit) {
        await playerService.updatePlayer(editingPlayer.id, data);
      } else {
        await playerService.createPlayer(data);
      }
      await reload();
      closeModal();
      showSuccess(isEdit ? 'UPDATE' : 'CREATE');
    } catch {
      Alert.alert('Error', 'Failed to save player data.');
    }
  };

  const handleDelete = (id: any) => {
    setConfirmDelete({ visible: true, id, loading: false });
  };

  const performDelete = async () => {
    setConfirmDelete(prev => ({ ...prev, loading: true }));
    try {
      await playerService.deletePlayer(confirmDelete.id);
      setConfirmDelete({ visible: false, id: null, loading: false });
      await reload();
      showSuccess('DELETE');
    } catch {
      setConfirmDelete({ visible: false, id: null, loading: false });
      Alert.alert('Error', 'Failed to delete player.');
    }
  };

  const cancelDelete = () => setConfirmDelete({ visible: false, id: null, loading: false });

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
    <View style={{ flex: tokens.layout.flexFull, backgroundColor: theme.colors.background }}>

      {/* Sticky top section */}
      <View style={{ padding: isMobile ? tokens.spacing.md : tokens.spacing.xl, paddingBottom: 0 }}>
        <PlayerHeader onEdit={openCreateModal} />

        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 12, marginTop: 4 }}>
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
        contentContainerStyle={{
          paddingHorizontal: isMobile ? tokens.spacing.md : tokens.spacing.xl,
          paddingBottom: tokens.spacing.xl,
        }}
      >
        {loading && <ActivityIndicator size="large" color={theme.colors.primary} />}

        {isMobile ? (
          <PlayerCardList
            players={filteredPlayers}
            onEdit={canCrud ? openEditModal : undefined}
            onDelete={canCrud ? handleDelete : undefined}
          />
        ) : (
          <PlayerTable
            players={filteredPlayers}
            onEdit={canCrud ? openEditModal : undefined}
            onDelete={canCrud ? handleDelete : undefined}
          />
        )}

        <Pagination
          currentPage={currentPage}
          totalItems={total}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </ScrollView>

      <CreatePlayerModal
        visible={openModal}
        onSave={handleSave}
        onClose={closeModal}
        initialData={editingPlayer}
      />

      <ConfirmActionModal
        visible={confirmDelete.visible}
        title="Delete Player"
        message="Are you sure you want to delete this player? This action cannot be undone."
        actionType="DELETE"
        loading={confirmDelete.loading}
        onConfirm={performDelete}
        onCancel={cancelDelete}
      />

      <SuccessConfirmationModal
        visible={successConfig.visible}
        actionType={successConfig.actionType}
        entityName="Player"
        onClose={closeSuccess}
      />
    </View>
  );
}
