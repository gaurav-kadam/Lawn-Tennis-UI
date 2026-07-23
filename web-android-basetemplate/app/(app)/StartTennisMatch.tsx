import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { MatchFormat } from '@/components/tennis/types/tennis.types';
import { useTheme } from '@/theme/themeContext';

export default function StartTennisMatch() {
  const theme = useTheme();
  const router = useRouter();

  const [player1Name, setPlayer1Name] = useState('');
  const [player2Name, setPlayer2Name] = useState('');
  const [matchFormat, setMatchFormat] = useState<MatchFormat>('BEST_OF_3');

  const handleStart = () => {
    if (!player1Name || !player2Name) {
      return;
    }

    router.push({
      pathname: '/TennisMatchScreen',
      params: {
        player1Name,
        player2Name,
        matchFormat,
      },
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background, padding: 20, justifyContent: 'center' }}>
      <Text style={{ fontSize: 24, color: theme.colors.textPrimary, marginBottom: 20, textAlign: 'center' }}>
        Start New Tennis Match
      </Text>

      <View style={{ gap: 15 }}>
        <Input
          label="Player 1 Name"
          value={player1Name}
          onChangeText={setPlayer1Name}
          placeholder="Enter Player 1 name"
        />

        <Input
          label="Player 2 Name"
          value={player2Name}
          onChangeText={setPlayer2Name}
          placeholder="Enter Player 2 name"
        />

        <Text style={{ color: theme.colors.textPrimary, marginTop: 10 }}>
          Match Format
        </Text>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity
            onPress={() => setMatchFormat('BEST_OF_3')}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 10,
              alignItems: 'center',
              backgroundColor:
                matchFormat === 'BEST_OF_3' ? theme.colors.primary : theme.colors.surface,
            }}
          >
            <Text
              style={{
                color: matchFormat === 'BEST_OF_3' ? '#FFF' : theme.colors.textPrimary,
              }}
            >
              Best of 3
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setMatchFormat('BEST_OF_5')}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 10,
              alignItems: 'center',
              backgroundColor:
                matchFormat === 'BEST_OF_5' ? theme.colors.primary : theme.colors.surface,
            }}
          >
            <Text
              style={{
                color: matchFormat === 'BEST_OF_5' ? '#FFF' : theme.colors.textPrimary,
              }}
            >
              Best of 5
            </Text>
          </TouchableOpacity>
        </View>

        <Button title="Start Match" onPress={handleStart} />
      </View>
    </View>
  );
}