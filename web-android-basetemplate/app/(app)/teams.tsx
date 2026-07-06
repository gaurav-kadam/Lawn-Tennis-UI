import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  View,
  useWindowDimensions,
} from 'react-native';
import CreateTeamModal from '../../components/elements/AddTeam';
import { useTeams } from '../../hooks/useteams';
import teamService from '../../services/team/team.service';
import { useTheme } from '../../theme/themeContext';
import TeamTable from '@/components/Teams/TeamTable';
import TeamCardList from '@/components/Teams/TeamCardList';
import TeamHeader from '@/components/Teams/TeamHeader';
import ConfirmActionModal from '@/components/ui/ConfirmActionModal';

export default function TeamsScreen() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;

  const { teams, loading, reload } = useTeams();
  const [openModal, setOpenModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState<any>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ visible: boolean; id: any; loading: boolean }>({ visible: false, id: null, loading: false });

  const handleSave = async (data: any) => {
    try {
      if (editingTeam) {
        await teamService.updateTeam(editingTeam.id, data);
      } else {
        await teamService.createTeam(data);
      }
      reload();
      closeModal();
    } catch (error) {
      Alert.alert('Error', 'Failed to save team data.');
    }
  };

  const handleDelete = (id: any) => {
    setConfirmDelete({ visible: true, id, loading: false });
  };

  const performDelete = async () => {
    setConfirmDelete(prev => ({ ...prev, loading: true }));
    try {
      await teamService.deleteTeam(confirmDelete.id);
      setConfirmDelete({ visible: false, id: null, loading: false });
      reload();
    } catch (err) {
      setConfirmDelete({ visible: false, id: null, loading: false });
      Alert.alert('Error', 'Failed to delete team.');
    }
  };

  const cancelDelete = () => setConfirmDelete({ visible: false, id: null, loading: false });

  const openEditModal = (team: any) => {
    setEditingTeam({
      id: team.id,
      teamName: team.team_name,
      shortName: team.short_name,
      state: team.state,
      city: team.city,
      gender: team.gender,
      section: team.section,
      headCoach: team.head_coach,
      coach: team.coach,
      manager: team.manager,
    });
    setOpenModal(true);
  };

  const closeModal = () => {
    setOpenModal(false);
    setEditingTeam(null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        scrollEnabled={isMobile}
        contentContainerStyle={{
          flexGrow: 1,
          padding: isMobile ? theme.spacing.md || 15 : theme.spacing.xl || 25,
        }}
      >
        <TeamHeader onEdit={setOpenModal} />

        {loading && (
          <ActivityIndicator size="large" color={theme.colors.primary} />
        )}

        <View style={{ flex: 1, minHeight: isMobile ? 'auto' : 0 }}>
          {isMobile ? (
            <TeamCardList
              tournaments={teams}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ) : (
            <View style={{ flex: 1, overflow: 'hidden' }}>
              <TeamTable
                tournaments={teams}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            </View>
          )}
        </View>
      </ScrollView>

      {openModal && (
        <View style={{
          position: 'absolute',
          top: 0, bottom: 0, left: 0, right: 0,
          backgroundColor: 'theme.colors.textPrimary',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <CreateTeamModal
            onSave={handleSave}
            onClose={closeModal}
            initialData={editingTeam}
          />
        </View>
      )}

      <ConfirmActionModal
        visible={confirmDelete.visible}
        title="Delete Team"
        message="Are you sure you want to delete this team? This action cannot be undone."
        actionType="DELETE"
        loading={confirmDelete.loading}
        onConfirm={performDelete}
        onCancel={cancelDelete}
      />
    </View>
  );
}
