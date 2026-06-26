import TournamentDrawsTab from '@/components/tournaments/details/TournamentDrawsTab';
import TournamentInfoTab from '@/components/tournaments/details/TournamentInfoTab';
import TournamentMatchesTab from '@/components/tournaments/details/TournamentMatchesTab';
import { useOfficials } from '@/hooks/useofficials';
import { usePlayers } from '@/hooks/useplayers';
import { useTournaments } from '@/hooks/usetournaments';
import matchService from '@/services/match/match.service';
import { Tournament } from '@/services/tournament/tournament.type';
import { tokens } from '@/theme/token';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type TabKey = 'details' | 'matches' | 'draws';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'details', label: 'Tournament Details' },
  { key: 'matches', label: 'Matches' },
  { key: 'draws', label: 'Match Draws' },
];

export default function TournamentDetails() {
  const { code } = useLocalSearchParams();
  const tournamentCode = Array.isArray(code) ? code[0] : code;
  const { tournaments } = useTournaments();
  const { players = [] } = usePlayers();
  const { officials = [] } = useOfficials();

  const [activeTab, setActiveTab] = useState<TabKey>('details');
  const [matches, setMatches] = useState<any[]>([]);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matchesError, setMatchesError] = useState('');

  const selectedTournament = useMemo(
    () =>
      tournaments?.find(
        (t: Tournament) =>
          t.tournament_code === tournamentCode || (t as any).code === tournamentCode
      ),
    [tournaments, tournamentCode]
  );

  useEffect(() => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [tournamentCode]);

  useEffect(() => {
    const fetchMatches = async () => {
      if (!tournamentCode) return;

      setMatchesLoading(true);
      setMatchesError('');

      try {
        const response = await matchService.getMatchByTournamentCode(tournamentCode);
        setMatches(response?.data?.data || response?.data || []);
      } catch (error) {
        console.log('Failed to fetch tournament matches:', error);
        setMatches([]);
        setMatchesError('Failed to load matches for this tournament.');
      } finally {
        setMatchesLoading(false);
      }
    };

    fetchMatches();
  }, [tournamentCode]);

  const breadcrumbs = [
    { label: 'Tournaments', path: '/(app)/tournaments' },
    { label: selectedTournament?.tournament_name || 'Details' },
  ];

  const renderActiveTab = () => {
    if (!selectedTournament) return null;

    if (activeTab === 'matches') {
      return (
        <TournamentMatchesTab
          matches={matches}
          officials={officials}
          players={players}
          loading={matchesLoading}
          error={matchesError}
        />
      );
    }

    if (activeTab === 'draws') {
      return (
        <TournamentDrawsTab
          matches={matches}
          players={players}
          loading={matchesLoading}
          error={matchesError}
        />
      );
    }

    return <TournamentInfoTab tournament={selectedTournament} />;
  };

  return (
    <ScrollView style={[styles.main, { backgroundColor: tokens.colors.background }]}>
      {selectedTournament ? (
        <View style={styles.container}>
          <View style={styles.breadcrumbContainer}>
            {breadcrumbs.map((item, index) => (
              <React.Fragment key={item.label}>
                {item.path ? (
                  <Pressable onPress={() => router.push(item.path as any)}>
                    <Text style={[styles.breadcrumbLink, { color: tokens.colors.primary }]}>
                      {item.label}
                    </Text>
                  </Pressable>
                ) : (
                  <Text style={[styles.breadcrumbCurrent, { color: tokens.colors.textPrimary }]}>
                    {item.label}
                  </Text>
                )}

                {index < breadcrumbs.length - 1 && (
                  <Text style={[styles.breadcrumbSep, { color: tokens.colors.textSecondary }]}>
                    {' > '}
                  </Text>
                )}
              </React.Fragment>
            ))}
          </View>

          <View style={styles.tabs}>
            {TABS.map((tab) => {
              const active = activeTab === tab.key;

              return (
                <Pressable
                  key={tab.key}
                  onPress={() => setActiveTab(tab.key)}
                  style={[
                    styles.tab,
                    {
                      backgroundColor: active ? tokens.colors.primary : tokens.colors.surface,
                      borderColor: active ? tokens.colors.primary : tokens.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      {
                        color: active ? tokens.colors.textLight : tokens.colors.textPrimary,
                      },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.tabPanel}>{renderActiveTab()}</View>
        </View>
      ) : (
        <Text style={[styles.center, { color: tokens.colors.textSecondary }]}>
          Tournament not found.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },

  container: {
    padding: tokens.spacing.lg,
    maxWidth: 1100,
    marginHorizontal: 'auto',
    width: '100%',
  },

  breadcrumbContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: tokens.spacing.md,
  },

  breadcrumbLink: {
    fontSize: tokens.typography.sizes.small,
    fontWeight: tokens.typography.weights.medium,
  },

  breadcrumbCurrent: {
    fontSize: tokens.typography.sizes.small,
    fontWeight: tokens.typography.weights.bold,
  },

  breadcrumbSep: {
    fontSize: tokens.typography.sizes.small,
    marginHorizontal: 4,
  },

  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.sm,
    marginBottom: tokens.spacing.lg,
  },

  tab: {
    borderWidth: 1,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
  },

  tabText: {
    fontSize: tokens.typography.sizes.small,
    fontWeight: tokens.typography.weights.bold,
  },

  tabPanel: {
    minHeight: 280,
  },

  center: {
    textAlign: 'center',
    marginTop: 100,
    fontSize: tokens.typography.sizes.body,
  },
});
