import React, { useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Alert, ActivityIndicator, useWindowDimensions, Platform } from 'react-native';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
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

  const { matches, loading, error, reload } = useMatches();
  const [openModal, setOpenModal] = useState(false);
  const [editingData, setEditingData] = useState<any>(null);

  const handleSave = async (formData: any) => {
    try {
      if (editingData) {
        await matchService.updateMatch(editingData.id, formData);
      } else {
        await matchService.createMatch(formData);
      }
      reload(); 
      closeModal();
    } catch (err) {
      Alert.alert("Error", "Failed to save match data.");
    }
  };

  const handleDelete = (id: any) => {
    const performDelete = async () => {
      try {
        await matchService.deleteMatch(id);
        reload();
      } catch (err) {
        if (Platform.OS === 'web') {
          alert("Failed to delete match.");
        } else {
          Alert.alert("Error", "Failed to delete match.");
        }
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm("Are you sure, want to delete Match Details?")) {
        performDelete();
      }
    } else {
      Alert.alert("Delete Match", "Are you sure, want to delete Match Details?", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: performDelete }
      ]);
    }
  };

  const openEditModal = (match: any) => {
    const formattedData = {
      ...match,
      matchDate: match.match_date,
      matchTime: match.match_time,
      courtNo: match.court_no,
      matchNo: match.match_no,
      group: match.group_pool,
      teamA: match.team_a,
      teamB: match.team_b,
      digitalScorer: match.digital_scorer,
      umpire1: match.umpire_1,
      umpire2: match.umpire_2,
      timeKeeper: match.time_keeper,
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
             <MatchesHeader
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
                   <MatchCardList
                     tournaments={matches}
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
                       tournaments={matches}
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
          justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
           <CreateMatchModal initialData={editingData} onSave={handleSave} onClose={closeModal} />
        </View>
      )}
    </View>
  );
}