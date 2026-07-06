import React, { useState } from 'react';

import {
  Modal,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  Eye,
  Link as LucideLink, // Rename this
  Pencil,
  Trash2,
  X,
} from 'lucide-react-native';

import { Link } from 'expo-router'; // Add this
import Tooltip from '@/components/ui/Tooltip';

import { useTheme } from '@/theme/themeContext';
import { router } from 'expo-router';

export default function TournamentTable({
  tournaments,
  onEdit,
  onDelete,
}: any) {
  const theme = useTheme();

  const [hoveredRow, setHoveredRow] =
    useState<number | null>(null);

  const [selectedTournament, setSelectedTournament] =
    useState<any>(null);

  const showActions = true;

  const openMatches = (tournament: any) => {
    router.push({
      pathname: '/matches',
      params: {
        tournamentId: String(tournament.id),

        tournamentCode: String(
          tournament.tournament_code ||
          tournament.tournament_name ||
          ''
        ),

        tournamentName: tournament.tournament_name || '',

        hideCreateButton: 'true',
      },
    });
  };

  return (
    <View
      style={{
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <View
        style={{
          flex: 1,
          minWidth: 1050,
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.lg,
          borderWidth: 1,
          borderColor: theme.colors.border,
          shadowColor: theme.colors.textPrimary,
          shadowOpacity: 0.04,
          shadowRadius: 16,
          shadowOffset: {
            width: 0,
            height: 4,
          },
          elevation: 2,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.lg,
            backgroundColor: theme.colors.background,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border,
            borderTopLeftRadius: theme.radius.lg,
            borderTopRightRadius: theme.radius.lg,
            position: 'sticky' as any,
            top: 0,
            zIndex: 10,
          }}
        >
          <Text style={[styles.headerText(theme), { flex: 2.3 }]}>
            Tournament
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1.2 }]}>
            Start
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1.2 }]}>
            End
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1 }]}>
            Section
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1 }]}>
            State
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1 }]}>
            City
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1 }]}>
            Gender
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1 }]}>
            Is Active
          </Text>

          {showActions && (
            <Text style={[styles.headerText(theme), { width: 160 }]}>
              Actions
            </Text>
          )}
        </View>

        <View>
            {tournaments.length > 0 ? (
              tournaments.map((t: any, index: number) => {
                const isHovered = hoveredRow === t.id;

                return (
                  <View
                    key={t.id}
                    // @ts-ignore web hover only
                    onMouseEnter={() => setHoveredRow(t.id)}
                    // @ts-ignore web hover only
                    onMouseLeave={() => setHoveredRow(null)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingVertical: theme.spacing.md,
                      paddingHorizontal: theme.spacing.lg,
                      borderBottomWidth:
                        index !== tournaments.length - 1 ? 1 : 0,
                      borderBottomColor: theme.colors.border,
                      backgroundColor: isHovered
                        ? theme.colors.background
                        : theme.colors.surface,
                    }}
                  >
                    <View
                      style={{
                        flex: 2.3,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: theme.spacing.sm,
                      }}
                    >
                      <View
                        style={{
                          width: theme.spacing.sm,
                          height: theme.spacing.sm,
                          borderRadius: theme.radius.round,
                          backgroundColor: theme.colors.accent,
                        }}
                      />

                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: theme.typography.sizes.body,
                          fontWeight: '700',
                          color: theme.colors.textPrimary,
                          fontFamily: theme.typography.fontFamily,
                        }}
                      >
                        {t.tournament_name}
                      </Text>
                    </View>

                    <Text style={[styles.cellText(theme), { flex: 1.2 }]}>
                      {t.start_date || '—'}
                    </Text>

                    <Text style={[styles.cellText(theme), { flex: 1.2 }]}>
                      {t.end_date || '—'}
                    </Text>

                    <View style={{ flex: 1 }}>
                      <View style={styles.badge(theme)}>
                        <Text style={styles.badgeText(theme)}>
                          {t.section || '—'}
                        </Text>
                      </View>
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.cellText(theme)}>
                        {t.state || '—'}
                      </Text>
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.cellText(theme)}>
                        {t.city || '—'}
                      </Text>
                    </View>

                    <View style={{ flex: 1 }}>
                      <View style={styles.badge(theme)}>
                        <Text style={styles.badgeText(theme)}>
                          {t.gender || '—'}
                        </Text>
                      </View>
                    </View>

                    <View style={{ flex: 1 }}>
                      <View
                        style={{
                          alignSelf: 'flex-start',
                          paddingHorizontal: theme.spacing.sm,
                          paddingVertical: theme.spacing.xs,
                          borderRadius: theme.radius.round,
                          backgroundColor: theme.colors.background,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: theme.typography.sizes.caption,
                            fontWeight: '600',
                            color: t.is_active
                              ? theme.colors.success || theme.colors.accent
                              : theme.colors.error,
                            fontFamily: theme.typography.fontFamily,
                          }}
                        >
                          {t.is_active === true
                            ? 'Active'
                            : t.is_active === false
                              ? 'Inactive'
                              : '—'}
                        </Text>
                      </View>
                    </View>

                    {showActions && (
                      <View
                        style={{
                          width: 160,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: theme.spacing.md,
                        }}
                      >
                        <Tooltip label="View details">
                          <Link
                            href={{
                              pathname: '/(app)/tournamentDetails',
                              params: { code: t.tournament_code }
                            }}
                            asChild
                          >
                            <TouchableOpacity>
                              <Eye
                                size={theme.typography.sizes.body}
                                color={theme.colors.primary}
                                strokeWidth={2.3}
                              />
                            </TouchableOpacity>
                          </Link>
                        </Tooltip>

                        <Tooltip label="View matches">
                          <TouchableOpacity onPress={() => openMatches(t)}>
                            <LucideLink
                              size={theme.typography.sizes.body}
                              color={theme.colors.accent}
                              strokeWidth={2.3}
                            />
                          </TouchableOpacity>
                        </Tooltip>

                        {onEdit && (
                          <Tooltip label="Edit tournament">
                            <TouchableOpacity onPress={() => onEdit(t)}>
                              <Pencil
                                size={theme.typography.sizes.body}
                                color={theme.colors.primary}
                                strokeWidth={2.3}
                              />
                            </TouchableOpacity>
                          </Tooltip>
                        )}

                        {onDelete && (
                          <Tooltip label="Delete tournament">
                            <TouchableOpacity onPress={() => onDelete(t.id)}>
                              <Trash2
                                size={theme.typography.sizes.body}
                                color={theme.colors.error}
                                strokeWidth={2.3}
                              />
                            </TouchableOpacity>
                          </Tooltip>
                        )}
                      </View>
                    )}
                  </View>
                );
              })
            ) : (
              <View
                style={{
                  paddingVertical: theme.spacing.xl * 2,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: theme.typography.sizes.body,
                    color: theme.colors.textSecondary,
                    fontFamily: theme.typography.fontFamily,
                  }}
                >
                  No tournaments found
                </Text>
              </View>
            )}
        </View>
      </View>

      <Modal
        visible={!!selectedTournament}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedTournament(null)}
      >
        <View style={styles.modalOverlay(theme)}>
          <View style={styles.detailCard(theme)}>
            <View style={styles.detailHeader}>
              <Text style={styles.detailTitle(theme)}>
                Tournament Details
              </Text>

              <TouchableOpacity onPress={() => setSelectedTournament(null)}>
                <X
                  size={theme.typography.sizes.h3}
                  color={theme.colors.textPrimary}
                  strokeWidth={2.4}
                />
              </TouchableOpacity>
            </View>

            {selectedTournament && (
              <View
                style={{
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.md,
                  overflow: 'hidden',
                  backgroundColor: theme.colors.surface,
                }}
              >
                {[
                  ['Tournament', selectedTournament.tournament_name],
                  ['Tournament Code', selectedTournament.tournament_code],
                  ['Start Date', selectedTournament.start_date],
                  ['End Date', selectedTournament.end_date],
                  ['Section', selectedTournament.section],
                  ['Gender', selectedTournament.gender],
                  ['State', selectedTournament.state],
                  ['City', selectedTournament.city],
                  ['Venue', selectedTournament.venue],
                  [
                    'Status',
                    selectedTournament.is_active === true
                      ? 'Active'
                      : selectedTournament.is_active === false
                        ? 'Inactive'
                        : '—',
                  ],
                ].map(([label, value], index) => (
                  <View
                    key={label}
                    style={{
                      flexDirection: 'row',
                      borderBottomWidth: index === 9 ? 0 : 1,
                      borderBottomColor: theme.colors.border,
                      backgroundColor:
                        index % 2 === 0
                          ? theme.colors.surface
                          : theme.colors.background,
                    }}
                  >
                    <View
                      style={{
                        width: 180,
                        paddingVertical: 14,
                        paddingHorizontal: 16,
                        backgroundColor: theme.colors.background,
                        borderRightWidth: 1,
                        borderRightColor: theme.colors.border,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: theme.typography.sizes.small,
                          color: theme.colors.textSecondary,
                          fontWeight: '800',
                          fontFamily: theme.typography.fontFamily,
                        }}
                      >
                        {label}
                      </Text>
                    </View>

                    <View
                      style={{
                        flex: 1,
                        paddingVertical: 14,
                        paddingHorizontal: 16,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: theme.typography.sizes.body,
                          color:
                            label === 'Status' && value === 'Active'
                              ? theme.colors.success || theme.colors.accent
                              : label === 'Status' && value === 'Inactive'
                                ? theme.colors.error
                                : theme.colors.textPrimary,
                          fontWeight: '700',
                          fontFamily: theme.typography.fontFamily,
                        }}
                      >
                        {value || '—'}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function DetailRow({ theme, label, value }: any) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
      }}
    >
      <Text
        style={{
          width: 120,
          fontSize: theme.typography.sizes.small,
          color: theme.colors.textSecondary,
          fontWeight: '700',
          fontFamily: theme.typography.fontFamily,
        }}
      >
        {label}
      </Text>

      <Text
        style={{
          flex: 1,
          fontSize: theme.typography.sizes.body,
          color: theme.colors.textPrimary,
          fontWeight: '600',
          fontFamily: theme.typography.fontFamily,
        }}
      >
        {value || '—'}
      </Text>
    </View>
  );
}

const styles = {
  headerText: (theme: any) => ({
    fontSize: theme.typography.sizes.caption,
    fontWeight: '700' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 1.2,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
  }),

  cellText: (theme: any) => ({
    fontSize: theme.typography.sizes.body,
    color: theme.colors.textPrimary,
    fontWeight: '500' as const,
    fontFamily: theme.typography.fontFamily,
  }),

  badge: (theme: any) => ({
    alignSelf: 'flex-start' as const,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.round,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  }),

  badgeText: (theme: any) => ({
    fontSize: theme.typography.sizes.caption,
    fontWeight: '600' as const,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
  }),

  modalOverlay: (theme: any) => ({
    flex: 1,
    backgroundColor: theme.colors.overlay || 'rgba(0,0,0,0.35)',
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    padding: theme.spacing.lg,
  }),

  detailCard: (theme: any) => ({
    width: '100%' as const,
    maxWidth: 680,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.textPrimary,
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 6,
  }),

  detailHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginBottom: 18,
  },

  detailTitle: (theme: any) => ({
    fontSize: theme.typography.sizes.h3,
    fontWeight: '800' as const,
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily,
  }),
};