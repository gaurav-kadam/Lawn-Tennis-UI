import { Text, TouchableOpacity, View } from 'react-native';

import { useTheme } from '@/theme/themeContext';

import Card from '../ui/Card';
import MatchActions from './MatchActions';

export default function MatchCardList({
  matches,
  onEdit,
  onDelete,
  onStartMatch,
}: any) {
  const theme = useTheme();

  const matchList = Array.isArray(matches)
    ? matches
    : Array.isArray(matches?.data)
      ? matches.data
      : [];

  return (
    <View style={{ gap: 14 }}>
      {matchList.length > 0 ? (
        matchList.map((match: any, index: number) => (
          <Card key={match.id || index} variant="elevated">
            <View style={{ padding: 16, gap: 12 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '700',
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontFamily,
                }}
              >
                Match No: {index + 1}
              </Text>

              <View style={{ gap: 6 }}>
                <Text style={styles.label(theme)}>
                  Date: {match.match_date || '—'}
                </Text>

                <Text style={styles.label(theme)}>
                  Time: {match.match_time || '—'}
                </Text>

                <Text style={styles.label(theme)}>
                  Court: {match.court_no || '—'}
                </Text>

                <Text style={styles.label(theme)}>
                  Age Category: {match.age_category || '—'}
                </Text>

                <Text style={styles.label(theme)}>
                  Red Player: {match.red_player || '—'}
                </Text>

                <Text style={styles.label(theme)}>
                  Blue Player: {match.blue_player || '—'}
                </Text>

                <Text style={styles.label(theme)}>
                  Gender: {match.gender || '—'}
                </Text>
              </View>

              {(() => {
                const isCompleted =
                  match.is_completed === true ||
                  match.is_completed === 1 ||
                  match.is_completed === '1' ||
                  Boolean(match.winner);

                return (
                  <TouchableOpacity
                    disabled={isCompleted}
                    onPress={() => {
                      if (isCompleted) {
                        onStartMatch?.(match);
                        return;
                      }
                      onStartMatch?.(match);
                    }}
                    style={{
                      backgroundColor: isCompleted
                        ? theme.colors.success
                        : theme.colors.primary,
                      paddingVertical: 12,
                      borderRadius: 10,
                      alignItems: 'center',
                      opacity: isCompleted ? 0.85 : 1,
                    }}
                  >
                    <Text style={{ color: '#fff', fontWeight: '700' }}>
                      {isCompleted ? 'View Score Sheet' : 'Start Match'}
                    </Text>
                  </TouchableOpacity>
                );
              })()}

              <MatchActions
                match={match}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </View>
          </Card>
        ))
      ) : (
        <Card variant="elevated">
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text style={styles.label(theme)}>No matches found</Text>
          </View>
        </Card>
      )}
    </View>
  );
}

const styles = {
  label: (theme: any) => ({
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
  }),
};