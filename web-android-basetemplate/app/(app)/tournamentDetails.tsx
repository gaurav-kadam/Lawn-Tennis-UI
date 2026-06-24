import { useTournaments } from '@/hooks/usetournaments';
import { Tournament } from '@/services/tournament/tournament.type';
import { useTheme } from '@/theme/themeContext';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function TournamentDetails() {
  const { code } = useLocalSearchParams();
  const { tournaments } = useTournaments();
  const theme = useTheme();

  const selectedTournament = tournaments?.find((t: Tournament) => 
    t.tournament_code === code || (t as any).code === code 
  );

  useEffect(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }, [code]);

  return (
    <ScrollView style={[styles.main, { backgroundColor: '#f8fafc' }]}>
      {selectedTournament ? (
        <View style={styles.container}>
          {/* Header Section */}
          <View style={styles.header}>
            <Text style={styles.title}>{selectedTournament.tournament_name}</Text>
            <View style={[styles.badge, { backgroundColor: (selectedTournament as any).is_active ? '#dcfce7' : '#fee2e2' }]}>
              <Text style={{ color: (selectedTournament as any).is_active ? '#166534' : '#991b1b', fontWeight: '700' }}>
                {(selectedTournament as any).is_active ? '● ACTIVE' : '● INACTIVE'}
              </Text>
            </View>
          </View>

          {/* Grid Section */}
          <View style={styles.grid}>
            {[
              { label: 'TOURNAMENT CODE', value: selectedTournament.tournament_code, icon: '🏷️' },
              { label: 'VENUE', value: selectedTournament.venue, icon: '📍' },
              { label: 'CITY', value: selectedTournament.city, icon: '🏙️' },
              { label: 'STATE', value: selectedTournament.state, icon: '🗺️' },
              { label: 'SECTION', value: selectedTournament.section, icon: '📋' },
              { label: 'GENDER', value: selectedTournament.gender, icon: '👤' },
              { label: 'START DATE', value: selectedTournament.start_date, icon: '📅' },
              { label: 'END DATE', value: selectedTournament.end_date, icon: '📅' },
            ].map((item, index) => (
              <View key={index} style={styles.card}>
                <Text style={styles.icon}>{item.icon}</Text>
                <View>
                  <Text style={styles.label}>{item.label}</Text>
                  <Text style={styles.value}>{item.value || 'N/A'}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <Text style={styles.center}>Tournament not found.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1 },
  container: { padding: 24, maxWidth: 1000, marginHorizontal: 'auto', width: '100%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  title: { fontSize: 32, fontWeight: '800', color: '#1e293b' },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  card: { 
    backgroundColor: '#ffffff', 
    padding: 20, 
    borderRadius: 16, 
    width: '31%', 
    minWidth: 260,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    // Soft shadow for depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  icon: { fontSize: 24 },
  label: { fontSize: 11, color: '#64748b', fontWeight: '700', letterSpacing: 0.5 },
  value: { fontSize: 15, color: '#334155', fontWeight: '600', marginTop: 2 },
  center: { textAlign: 'center', marginTop: 100, fontSize: 18, color: '#64748b' }
});