import TournamentCardList from '@/components/tournaments/TournamentCardList';
import TournamentHeader from '@/components/tournaments/TournamentHeader';
import TournamentTable from '@/components/tournaments/TournamentTable';
import ConfirmActionModal from '@/components/ui/ConfirmActionModal';
import Pagination from '@/components/ui/Pagination';
import SuccessConfirmationModal, { ActionType } from '@/components/ui/SuccessConfirmationModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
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
import AddTournamentModal from '../../components/elements/AddTournament';
import { useTournaments } from '../../hooks/usetournaments';
import tournamentService from '../../services/tournament/tournamment.service';
import { useTheme } from '../../theme/themeContext';

type FilterStatus = 'all' | 'active' | 'inactive';

export default function TournamentsScreen() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;

  const [openModal, setOpenModal] = useState(false);
  const [editingData, setEditingData] = useState<any>(null);
  const [roleName, setRoleName] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [search, setSearch] = useState('');
  const [successConfig, setSuccessConfig] = useState<{ visible: boolean; actionType: ActionType }>({ visible: false, actionType: 'CREATE' });
  const [confirmDelete, setConfirmDelete] = useState<{ visible: boolean; id: any; loading: boolean }>({ visible: false, id: null, loading: false });
  const [savingTournament, setSavingTournament] = useState(false);

  const showSuccess = (actionType: ActionType) => setSuccessConfig({ visible: true, actionType });
  const closeSuccess = () => setSuccessConfig(prev => ({ ...prev, visible: false }));

  const { tournaments, total, loading, error, reload } = useTournaments(currentPage, pageSize, statusFilter);

  const filteredTournaments = search.trim()
    ? tournaments.filter((t: any) =>
        (t.tournament_name || '').toLowerCase().includes(search.toLowerCase()) ||
        (t.tournament_code || '').toLowerCase().includes(search.toLowerCase()) ||
        (t.city || '').toLowerCase().includes(search.toLowerCase()) ||
        (t.state || '').toLowerCase().includes(search.toLowerCase())
      )
    : tournaments;

  useEffect(() => {
    const checkAccess = async () => {
      const storedUser = await AsyncStorage.getItem('user');
      if (!storedUser) return;
      const user = JSON.parse(storedUser);
      const role = user?.role?.role_name || user?.role_name || user?.role || '';
      setRoleName(role);
      if (role === 'Scorer') router.replace('/matches');
    };
    checkAccess();
  }, []);

  const handleFilterChange = (f: FilterStatus) => {
    setStatusFilter(f);
    setCurrentPage(1);
  };

  const handleSave = async (data: any) => {
    if (savingTournament) return;

    try {
      setSavingTournament(true);
      const isEdit = !!editingData;
      if (isEdit) {
        await tournamentService.updateTournament(editingData.id, data);
      } else {
        await tournamentService.createTournament(data);
      }
      await reload();
      closeModal();
      showSuccess(isEdit ? 'UPDATE' : 'CREATE');
    } catch (err: any) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        (err?.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join('\n')
          : '') ||
        'Failed to save tournament data.';

      console.log('Tournament save failed:', err?.response?.data || err);
      Alert.alert('Error', apiMessage);
    } finally {
      setSavingTournament(false);
    }
  };

  const handleDelete = (id: any) => {
    setConfirmDelete({ visible: true, id, loading: false });
  };

  const performDelete = async () => {
    setConfirmDelete(prev => ({ ...prev, loading: true }));
    try {
      await tournamentService.deleteTournament(confirmDelete.id);
      setConfirmDelete({ visible: false, id: null, loading: false });
      reload();
      showSuccess('DELETE');
    } catch (err) {
      setConfirmDelete({ visible: false, id: null, loading: false });
      Alert.alert('Error', 'Failed to delete tournament.');
    }
  };

  const cancelDelete = () => setConfirmDelete({ visible: false, id: null, loading: false });

  const openEditModal = (item: any) => {
    setEditingData(item);
    setOpenModal(true);
  };

  const canCrud = roleName === 'Supervisor' || roleName === 'Admin';

  const closeModal = () => {
    setOpenModal(false);
    setEditingData(null);
  };

  const FILTERS: { label: string; value: FilterStatus }[] = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>

      {/* Sticky top section */}
      <View style={{ padding: isMobile ? theme.spacing.md || 15 : theme.spacing.xl || 25, paddingBottom: 0 }}>
        {canCrud && <TournamentHeader onEdit={setOpenModal} />}

        {/* ── STATUS FILTER + SEARCH ── */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, marginTop: 4 }}>
          {FILTERS.map((f) => {
            const active = statusFilter === f.value;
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
        contentContainerStyle={{
          paddingHorizontal: isMobile ? theme.spacing.md || 15 : theme.spacing.xl || 25,
          paddingBottom: theme.spacing.xl || 25,
        }}
      >
        {loading && <ActivityIndicator size="large" color={theme.colors.primary} />}

        {error ? (
          <Text style={{ color: theme.colors.error, fontFamily: theme.typography.fontFamily, marginBottom: 12 }}>
            {error}
          </Text>
        ) : null}

        {isMobile ? (
          <TournamentCardList
            tournaments={filteredTournaments}
            onEdit={canCrud ? openEditModal : undefined}
            onDelete={canCrud ? handleDelete : undefined}
          />
        ) : (
          <TournamentTable
            tournaments={filteredTournaments}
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

      <AddTournamentModal
        visible={openModal}
        onSave={handleSave}
        onClose={closeModal}
        initialData={editingData}
        saving={savingTournament}
      />

      <ConfirmActionModal
        visible={confirmDelete.visible}
        title="Delete Tournament"
        message="Are you sure you want to delete this tournament? This action cannot be undone."
        actionType="DELETE"
        loading={confirmDelete.loading}
        onConfirm={performDelete}
        onCancel={cancelDelete}
      />

      <SuccessConfirmationModal
        visible={successConfig.visible}
        actionType={successConfig.actionType}
        entityName="Tournament"
        onClose={closeSuccess}
      />
    </View>
  );
}
