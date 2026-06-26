import { View } from 'react-native';

import MatchChip from '@/components/match/controls/MatchChip';
import { useTheme } from '@/theme/themeContext';

type Props = {
  moves: string[];
  selectedMove: string | null;
  moveImages: Record<string, any>;
  onSelect: (move: string) => void;
  onAddCustom: () => void;
  activeStyle?: {
    bg: string;
    border: string;
    text: string;
  };
};

export default function MoveSelector({
  moves,
  selectedMove,
  moveImages,
  onSelect,
  onAddCustom,
  activeStyle,
}: Props) {
  const theme = useTheme();

  const moveChipStyle = {
    flexGrow: 0,
    width: 150,
    minHeight: 44,
  };

  return (
    <View
      style={{
        width: '100%',
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignContent: 'flex-start',
        gap: theme.spacing.sm,
      }}
    >
      {moves.map((move) => (
        <MatchChip
          key={move}
          label={move}
          image={moveImages[move]}
          active={selectedMove === move}
          onPress={() => onSelect(move)}
          activeStyle={activeStyle}
          style={moveChipStyle}
        />
      ))}

      <MatchChip
        label="+"
        active={false}
        onPress={onAddCustom}
        activeStyle={activeStyle}
        style={{
          flexGrow: 0,
          width: 44,
          minWidth: 44,
          minHeight: 44,
          paddingHorizontal: 0,
        }}
      />
    </View>
  );
}
