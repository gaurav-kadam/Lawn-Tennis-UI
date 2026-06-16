import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useTheme } from '@/theme/themeContext';

type Props = {
  visible: boolean;
  tournament: any;
  onClose: () => void;
};

export default function TournamentDetailsModal({
  visible,
  tournament,
  onClose,
}: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();

  if (!tournament) return null;

  const isMobile = width < 768;

  const rows = [
    ['Tournament', tournament.tournament_name],
    ['Start Date', tournament.start_date],
    ['End Date', tournament.end_date],
    ['Section', tournament.section],
    ['Gender', tournament.gender],
    ['State', tournament.state],
    ['City', tournament.city],
    ['Venue', tournament.venue],
    ['Status', tournament.is_active ? 'Active' : 'Inactive'],
  ];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.overlay,
          justifyContent: 'center',
          alignItems: 'center',
          padding: theme.spacing.md,
        }}
      >
        <View
          style={{
            width: isMobile ? '94%' : 680,
            maxHeight: '88%',
            backgroundColor: theme.colors.surface,
            borderRadius: 22,
            padding: theme.spacing.lg,
            borderWidth: 1,
            borderColor: theme.colors.border,
            shadowColor: '#000',
            shadowOpacity: 0.18,
            shadowRadius: 18,
            shadowOffset: { width: 0, height: 8 },
            elevation: 8,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: theme.spacing.md,
            }}
          >
            <View>
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: '800',
                  color: theme.colors.textPrimary,
                }}
              >
                Tournament Details
              </Text>

              <Text
                style={{
                  marginTop: 4,
                  fontSize: 14,
                  color: theme.colors.textSecondary,
                }}
              >
                Complete tournament information
              </Text>
            </View>

            <Pressable onPress={onClose}>
              <Text
                style={{
                  fontSize: 26,
                  fontWeight: '700',
                  color: theme.colors.textPrimary,
                }}
              >
                ×
              </Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View
              style={{
                backgroundColor: theme.colors.background,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: theme.colors.border,
                overflow: 'hidden',
              }}
            >
              {rows.map(([label, value], index) => (
                <View
                  key={label}
                  style={{
                    flexDirection: isMobile ? 'column' : 'row',
                    borderBottomWidth: index === rows.length - 1 ? 0 : 1,
                    borderBottomColor: theme.colors.border,
                    backgroundColor:
                      index % 2 === 0
                        ? theme.colors.surface
                        : theme.colors.background,
                  }}
                >
                  <View
                    style={{
                      width: isMobile ? '100%' : '38%',
                      paddingVertical: 15,
                      paddingHorizontal: 18,
                      backgroundColor: theme.colors.background,
                      borderRightWidth: isMobile ? 0 : 1,
                      borderRightColor: theme.colors.border,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: '800',
                        color: theme.colors.textSecondary,
                        letterSpacing: 0.5,
                      }}
                    >
                      {label}
                    </Text>
                  </View>

                  <View
                    style={{
                      flex: 1,
                      paddingVertical: 15,
                      paddingHorizontal: 18,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '700',
                        color:
                          label === 'Status' && value === 'Active'
                            ? theme.colors.success
                            : theme.colors.textPrimary,
                      }}
                    >
                      {value || '-'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}