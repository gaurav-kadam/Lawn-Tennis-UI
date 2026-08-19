import { StyleSheet } from 'react-native';

export const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      gap: 6,
      minHeight: 0,
      padding: 10,
    },

    courtRow: {
      flex: 2.35,
      minHeight: 0,
      flexDirection: 'row',
      gap: 8,
    },

    courtRowCompact: {
      flexDirection: 'column',
    },

    courtContainer: {
      flex: 1,
      minWidth: 0,
      minHeight: 0,
    },
  });