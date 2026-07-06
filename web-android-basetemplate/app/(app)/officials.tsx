import OfficialsCardList from '@/components/Officials/OfficialsCardList';
import OfficialsHeader from '@/components/Officials/OfficialsHeader';
import OfficialsTable from '@/components/Officials/OfficialsTable';
import ConfirmActionModal from '@/components/ui/ConfirmActionModal';
import Pagination from '@/components/ui/Pagination';
import SuccessConfirmationModal, { ActionType } from '@/components/ui/SuccessConfirmationModal';
import { useAuth } from '@/context/AuthContext';
import { useOfficials } from '@/hooks/useofficials';
import officialService from '@/services/official/official.service';
import { useTheme } from '@/theme/themeContext';
import { useRouter } from 'expo-router';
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

import AddOfficialModal from '../../components/elements/AddOfficial';

type FilterStatus = 'all' | 'active' | 'inactive';

export default function OfficialsScreen() {
  const theme = useTheme();
  const router = useRouter();

  const { role } = useAuth();

  const isScorer = role === 'Scorer';
  const canCrud = role === 'Supervisor' || role === 'Admin';

  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;

  const [openModal, setOpenModal] = useState(false);
  const [editingOfficial, setEditingOfficial] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [search, setSearch] = useState('');
  const [successConfig, setSuccessConfig] = useState<{ visible: boolean; actionType: ActionType }>({ visible: false, actionType: 'CREATE' });
  const [confirmDelete, setConfirmDelete] = useState<{ visible: boolean; id: any; loading: boolean }>({ visible: false, id: null, loading: false });

  const showSuccess = (actionType: ActionType) => setSuccessConfig({ visible: true, actionType });
  const closeSuccess = () => setSuccessConfig(prev => ({ ...prev, visible: false }));

  const { officials, total, loading, reload } = useOfficials(currentPage, pageSize, statusFilter);

  const filteredOfficials = search.trim()
    ? officials.filter((o: any) =>
        (`${o.first_name || ''} ${o.last_name || ''}`).toLowerCase().includes(search.toLowerCase()) ||
        (o.email || '').toLowerCase().includes(search.toLowerCase()) ||
        (o.city || '').toLowerCase().includes(search.toLowerCase()) ||
        (o.state || '').toLowerCase().includes(search.toLowerCase())
      )
    : officials;

  useEffect(() => {
    if (isScorer) router.replace('/matches');
  }, [isScorer, router]);

  if (isScorer) return null;

  const handleFilterChange = (f: FilterStatus) => {
    setStatusFilter(f);
    setCurrentPage(1);
  };

  const openCreateModal = () => {
    setEditingOfficial(null);
    setOpenModal(true);
  };

  const handleSave = async (data: any) => {
    try {
      const isEdit = !!editingOfficial;
      if (isEdit) {
        await officialService.updateOfficial(editingOfficial.id, data);
      } else {
        await officialService.createOfficial(data);
      }
      await reload();
      closeModal();
      showSuccess(isEdit ? 'UPDATE' : 'CREATE');
    } catch {
      Alert.alert('Error', 'Save failed. Please try again.');
    }
  };

  const handleDelete = (id: any) => {
    if (!canCrud) return;
    setConfirmDelete({ visible: true, id, loading: false });
  };

  const performDelete = async () => {
    setConfirmDelete(prev => ({ ...prev, loading: true }));
    try {
      await officialService.deleteOfficial(confirmDelete.id);
      setConfirmDelete({ visible: false, id: null, loading: false });
      await reload();
      showSuccess('DELETE');
    } catch {
      setConfirmDelete({ visible: false, id: null, loading: false });
      Alert.alert('Error', 'Failed to delete official.');
    }
  };

  const cancelDelete = () => setConfirmDelete({ visible: false, id: null, loading: false });

  const openEditModal = (official: any) => {
    if (!canCrud) return;
    setEditingOfficial({
      id: official.id,
      firstName: official.first_name,
      lastName: official.last_name,
      email: official.email,
      phoneNo: official.phone_no,
      gender: official.gender,
      state: official.state,
      city: official.city,
      dob: official.dob || '',
    });
    setOpenModal(true);
  };

  const closeModal = () => {
    setOpenModal(false);
    setEditingOfficial(null);
  };

  const FILTERS: { label: string; value: FilterStatus }[] = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>

      {/* Sticky top section */}
      <View style={{ padding: isMobile ? theme.spacing.md : theme.spacing.xl, paddingBottom: 0 }}>
        <OfficialsHeader onEdit={openCreateModal} />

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
          paddingHorizontal: isMobile ? theme.spacing.md : theme.spacing.xl,
          paddingBottom: theme.spacing.xl,
        }}
      >
        {loading && <ActivityIndicator size="large" color={theme.colors.primary} />}

        {isMobile ? (
          <OfficialsCardList
            officials={filteredOfficials}
            onEdit={canCrud ? openEditModal : undefined}
            onDelete={canCrud ? handleDelete : undefined}
          />
        ) : (
          <OfficialsTable
            officials={filteredOfficials}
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

      <AddOfficialModal
        visible={openModal}
        onSave={handleSave}
        onClose={closeModal}
        initialData={editingOfficial}
      />

      <ConfirmActionModal
        visible={confirmDelete.visible}
        title="Delete Official"
        message="Are you sure you want to delete this official? This action cannot be undone."
        actionType="DELETE"
        loading={confirmDelete.loading}
        onConfirm={performDelete}
        onCancel={cancelDelete}
      />

      <SuccessConfirmationModal
        visible={successConfig.visible}
        actionType={successConfig.actionType}
        entityName="Official"
        onClose={closeSuccess}
      />
    </View>
  );
}
