import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { styles } from './PlayerScorer.styles';

import { useTheme } from '@/theme/themeContext';

export default function InfoItem({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  const theme = useTheme();

  return (
    <View style={styles.infoItem}>
      <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
      <Text numberOfLines={1} style={[styles.infoValue, { color: accent ? theme.colors.success : theme.colors.textPrimary }]}>
        {value}
      </Text>
    </View>
  );
}