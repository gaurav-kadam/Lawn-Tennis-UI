import { tokens } from '@/theme/token';
import { Text, View, useWindowDimensions } from 'react-native';

type Props = {
  tournament: any;
};

type TableRow = { label: string; value: string | undefined };

type Section = {
  title: string;
  rows: TableRow[];
};

export default function TournamentInfoTab({ tournament }: Props) {
  const { width } = useWindowDimensions();
  const isMobile = width < 640;

  const isActive = !!tournament.is_active;
  const statusColor = isActive ? tokens.colors.success : tokens.colors.error;
  const statusBg = isActive ? 'rgba(34,197,94,0.10)' : 'rgba(239,68,68,0.10)';

  const sections: Section[] = [
    {
      title: 'Tournament Info',
      rows: [
        { label: 'Tournament Code', value: tournament.tournament_code },
        { label: 'Section', value: tournament.section },
        { label: 'Gender', value: tournament.gender },
      ],
    },
    {
      title: 'Location',
      rows: [
        { label: 'Venue', value: tournament.venue },
        { label: 'City', value: tournament.city },
        { label: 'State', value: tournament.state },
      ],
    },
    {
      title: 'Schedule',
      rows: [
        { label: 'Start Date', value: tournament.start_date },
        { label: 'End Date', value: tournament.end_date },
      ],
    },
  ];

  return (
    <View style={{ gap: tokens.spacing.lg }}>
      {/* ── Page Header ────────────────────────────────────────────────────── */}
      <View
        style={{
          padding: tokens.spacing.lg,
          borderRadius: tokens.radius.lg,
          backgroundColor: tokens.colors.surface,
          borderWidth: 1,
          borderColor: tokens.colors.border,
          borderTopWidth: 3,
          borderTopColor: tokens.colors.primary,
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'flex-start' : 'center',
          justifyContent: 'space-between',
          gap: tokens.spacing.sm,
          ...tokens.shadow.light,
        }}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text
            style={{
              fontSize: tokens.typography.sizes.h2,
              fontWeight: tokens.typography.weights.heavy,
              color: tokens.colors.textPrimary,
            }}
          >
            {tournament.tournament_name || 'Unnamed Tournament'}
          </Text>

          {tournament.tournament_code ? (
            <Text
              style={{
                fontSize: tokens.typography.sizes.caption,
                color: tokens.colors.textSecondary,
                letterSpacing: 0.4,
              }}
            >
              Code: {tournament.tournament_code}
            </Text>
          ) : null}
        </View>

        <View
          style={{
            paddingHorizontal: tokens.spacing.md,
            paddingVertical: tokens.spacing.xs,
            borderRadius: tokens.radius.round,
            backgroundColor: statusBg,
            borderWidth: 1,
            borderColor: statusColor,
          }}
        >
          <Text
            style={{
              fontSize: tokens.typography.sizes.caption,
              fontWeight: tokens.typography.weights.heavy,
              color: statusColor,
              letterSpacing: 0.6,
              textTransform: 'uppercase',
            }}
          >
            {isActive ? 'Active' : 'Inactive'}
          </Text>
        </View>
      </View>

      {/* ── Grouped Table Sections ──────────────────────────────────────────── */}
      {sections.map((section) => (
        <View
          key={section.title}
          style={{
            borderRadius: tokens.radius.lg,
            borderWidth: 1,
            borderColor: tokens.colors.border,
            overflow: 'hidden',
            ...tokens.shadow.light,
          }}
        >
          {/* Section header row */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: tokens.spacing.xs,
              paddingHorizontal: tokens.spacing.md,
              paddingVertical: tokens.spacing.sm,
              backgroundColor: tokens.colors.background,
              borderBottomWidth: 1,
              borderBottomColor: tokens.colors.border,
            }}
          >
            <View
              style={{
                width: 3,
                height: 14,
                borderRadius: 2,
                backgroundColor: tokens.colors.primary,
              }}
            />
            <Text
              style={{
                fontSize: tokens.typography.sizes.caption,
                fontWeight: tokens.typography.weights.heavy,
                color: tokens.colors.textSecondary,
                textTransform: 'uppercase',
                letterSpacing: 0.6,
              }}
            >
              {section.title}
            </Text>
          </View>

          {/* Data rows */}
          {section.rows.map((row, i) => (
            <View
              key={row.label}
              style={{
                flexDirection: isMobile ? 'column' : 'row',
                borderBottomWidth: i < section.rows.length - 1 ? 1 : 0,
                borderBottomColor: tokens.colors.border,
                backgroundColor:
                  i % 2 === 0 ? tokens.colors.surface : tokens.colors.background,
              }}
            >
              {/* Label cell */}
              <View
                style={{
                  width: isMobile ? '100%' : '36%',
                  paddingVertical: 13,
                  paddingHorizontal: tokens.spacing.md,
                  backgroundColor: tokens.colors.background,
                  borderRightWidth: isMobile ? 0 : 1,
                  borderRightColor: tokens.colors.border,
                  borderBottomWidth: isMobile ? 1 : 0,
                  borderBottomColor: tokens.colors.border,
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: tokens.typography.sizes.small,
                    fontWeight: tokens.typography.weights.heavy,
                    color: tokens.colors.textSecondary,
                    letterSpacing: 0.3,
                  }}
                >
                  {row.label}
                </Text>
              </View>

              {/* Value cell */}
              <View
                style={{
                  flex: 1,
                  paddingVertical: 13,
                  paddingHorizontal: tokens.spacing.md,
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: tokens.typography.sizes.body,
                    fontWeight: tokens.typography.weights.medium,
                    color: row.value ? tokens.colors.textPrimary : tokens.colors.textSecondary,
                    fontStyle: row.value ? 'normal' : 'italic',
                  }}
                >
                  {row.value || '—'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
