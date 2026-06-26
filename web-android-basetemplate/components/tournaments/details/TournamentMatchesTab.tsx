import MatchCardList from '@/components/Matches listing/MatchCardList';
import MatchTable from '@/components/Matches listing/MatchTable';
import { useTheme } from '@/theme/themeContext';
import { ActivityIndicator, Text, View, useWindowDimensions } from 'react-native';

type Props = {
  matches: any[];
  officials: any[];
  players: any[];
  loading: boolean;
  error?: string;
};

export default function TournamentMatchesTab({
  matches,
  officials,
  players,
  loading,
  error,
}: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  if (loading) {
    return <ActivityIndicator size="large" color={theme.colors.primary} />;
  }

  if (error) {
    return <Text style={{ color: theme.colors.error }}>{error}</Text>;
  }

  return (
    <View style={{ flex: 1 }}>
      {isMobile ? (
        <MatchCardList matches={matches} />
      ) : (
        <MatchTable matches={matches} officials={officials} players={players} />
      )}
    </View>
  );
}
