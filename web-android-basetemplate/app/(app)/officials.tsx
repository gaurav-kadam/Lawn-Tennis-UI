import OfficialsCardList from '@/components/Officials/OfficialsCardList';
import OfficialsHeader from '@/components/Officials/OfficialsHeader';
import OfficialsTable from '@/components/Officials/OfficialsTable';
import { useAuth } from '@/context/AuthContext';
import { useOfficials } from '@/hooks/useofficials';
import officialService from '@/services/official/official.service';
import { useTheme } from '@/theme/themeContext';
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

import AddOfficialModal from '../../components/elements/AddOfficial';

export default function OfficialsScreen() {
  const theme = useTheme();
  const router = useRouter();

  const { role } = useAuth();

  const isScorer = role === 'Scorer';
  const canCrud = role === 'Supervisor' || role === 'Admin';

  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;

  const { officials, loading, reload } = useOfficials();

  const [openModal, setOpenModal] = useState(false);
  const [editingOfficial, setEditingOfficial] = useState<any>(null);

  useEffect(() => {
    if (isScorer) {
      router.replace('/matches');
    }
  }, [isScorer, router]);

  if (isScorer) {
    return null;
  }

  const openCreateModal = () => {
    setEditingOfficial(null);
    setOpenModal(true);
  };

  const handleSave = async (data: any) => {
    try {
      if (editingOfficial) {
        await officialService.updateOfficial(editingOfficial.id, data);
      } else {
        await officialService.createOfficial(data);
      }

      await reload();
      closeModal();
    } catch {
      Alert.alert('Error', 'Save failed. Please try again.');
    }
  };

  const handleDelete = (id: any) => {
    if (!canCrud) return;

    const performDelete = async () => {
      try {
        await officialService.deleteOfficial(id);
        await reload();
      } catch {
        if (Platform.OS === 'web') {
          window.alert('Failed to delete official.');
        } else {
          Alert.alert('Error', 'Failed to delete official.');
        }
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure, want to delete Official Details?')) {
        performDelete();
      }
    } else {
      Alert.alert(
        'Delete Official',
        'Are you sure, want to delete Official Details?',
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

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        scrollEnabled={isMobile}
        contentContainerStyle={{
          flexGrow: 1,
          padding: isMobile ? theme.spacing.md : theme.spacing.xl,
        }}
      >
        <OfficialsHeader onEdit={openCreateModal} />

        {loading && (
          <ActivityIndicator
            size="large"
            color={theme.colors.primary}
          />
        )}

        <View
          style={{
            flex: 1,
            minHeight: isMobile ? undefined : 0,
          }}
        >
          {isMobile ? (
            <OfficialsCardList
              tournaments={officials}
              onEdit={canCrud ? openEditModal : undefined}
              onDelete={canCrud ? handleDelete : undefined}
            />
          ) : (
            <View
              style={{
                flex: 1,
                overflow: 'hidden',
              }}
            >
              <OfficialsTable
                tournaments={officials}
                onEdit={canCrud ? openEditModal : undefined}
                onDelete={canCrud ? handleDelete : undefined}
              />
            </View>
          )}
        </View>
      </ScrollView>
  
  {openModal && 
      
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: 'transparent',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}
        >
          <AddOfficialModal
            onSave={handleSave}
            onClose={closeModal}
            initialData={editingOfficial}
          />
        </View>
      }
    </View>
  );
}