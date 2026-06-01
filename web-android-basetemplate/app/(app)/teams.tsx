import React, { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions, ActivityIndicator, TouchableOpacity, Alert, Platform } from 'react-native';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button'; 
import CreateTeamModal from '../../components/elements/AddTeam';
import { useTeams } from '../../hooks/useteams';
import teamService from '../../services/team/team.service';
import { useTheme } from '../../theme/themeContext'; 
import TeamTable from '@/components/Teams/TeamTable';
import TeamCardList from '@/components/Teams/TeamCardList';
import TeamHeader from '@/components/Teams/TeamHeader';

export default function TeamsScreen() {
  const theme = useTheme(); 
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;
  
  const { teams, loading, reload } = useTeams();
  const [openModal, setOpenModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState<any>(null);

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
      Alert.alert("Error", "Failed to save team data.");
    }
  };

  const handleDelete = (id: any) => {
    const performDelete = async () => {
      try {
        await teamService.deleteTeam(id);
        reload();
      } catch (err) {
        if (Platform.OS === 'web') {
          alert("Failed to delete team.");
        } else {
          Alert.alert("Error", "Failed to delete team.");
        }
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm("Are you sure, want to delete Team Details?")) {
        performDelete();
      }
    } else {
      Alert.alert("Delete Team", "Are you sure, want to delete Team Details?", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: performDelete }
      ]);
    }
  };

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
      manager: team.manager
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

          padding: isMobile
            ? theme.spacing.md || 15
            : theme.spacing.xl || 25,
        }}
      >
        <TeamHeader
          onEdit={setOpenModal}

        />


        {loading && (
          <ActivityIndicator
            size="large"
            color={theme.colors.primary}
          />
        )}

        {/* {error ? (
          <Text
            style={{
              color: theme.colors.error,
              fontFamily: theme.typography.fontFamily,
              marginBottom: 12,
            }}
          >
            {error}
            
          </Text>
        ) : null} */}

        <View
          style={{
            flex: 1,

            minHeight: isMobile ? 'auto' : 0,
          }}
        >
          {
            isMobile ? (
              <TeamCardList
                tournaments={teams}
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
                <TeamTable
                  tournaments={teams}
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
          position: 'absolute', 
          top: 0, bottom: 0, left: 0, right: 0, 
          backgroundColor: 'theme.colors.textPrimary', 
          justifyContent: 'center', 
          zIndex: 1000 
        }}>
           <CreateTeamModal 
             onSave={handleSave} 
             onClose={closeModal} 
             initialData={editingTeam}
           />
        </View>
      )}
    </View>
  );
}