import React, { useState } from 'react';

import {
  DimensionValue,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { useTheme } from '@/theme/themeContext';
import { tokens } from '@/theme/token';

import Button from '../ui/Button';
import Card from '../ui/Card';
import Input from '../ui/Input';
import RadioGroup from '../ui/RadioGroup';
import Select from '../ui/Select';

const TABLET_BREAKPOINT = 768;
const MODAL_DESKTOP_WIDTH = 600;
const MODAL_MOBILE_WIDTH = '92%';
const SCROLL_MOBILE_HEIGHT = 380;
const SCROLL_DESKTOP_HEIGHT = 420;
const FIELD_ROW_GAP = 12;
const STEP_COUNT = 3;

export default function CreateMatchModal({
  onClose,
  onSave,
  initialData,
  players = [],
  officials = [],
  tournaments = [],
}: any) {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();

  const isMobile = screenWidth < TABLET_BREAKPOINT;
  const cardWidth: DimensionValue = isMobile
  ? MODAL_MOBILE_WIDTH
  : MODAL_DESKTOP_WIDTH;
  const scrollMaxHeight = isMobile
    ? SCROLL_MOBILE_HEIGHT
    : SCROLL_DESKTOP_HEIGHT;

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<any>({});

  const [formData, setFormData] = useState({
   tournamentId: initialData?.tournament_id
   ? String(initialData.tournament_id)
   : '',

    matchDate: initialData?.matchDate || '',
    matchTime: initialData?.matchTime || '',
    courtNo: initialData?.courtNo || '',
    matchNo: initialData?.matchNo || '',
    ageCategory: initialData?.ageCategory || 'OPEN',
    gender: initialData?.gender || 'Men',
    redPlayer: initialData?.redPlayer || '',
    bluePlayer: initialData?.bluePlayer || '',
    digitalScorer: initialData?.digital_scorer_id
      ? String(initialData.digital_scorer_id)
      : '',
    referee1: initialData?.referee_1_id
      ? String(initialData.referee_1_id)
      : '',
    referee2: initialData?.referee_2_id
      ? String(initialData.referee_2_id)
      : '',
  });

  const getPersonName = (item: any) => {
  const fullName = `${item?.first_name || ''} ${item?.last_name || ''}`.trim();

  return (
    item?.name ||
    fullName ||
    item?.official_name ||
    item?.full_name ||
    item?.username ||
    ''    
  );
};

const getPersonRole = (item: any) =>
  item?.role ||
  item?.official_role ||
  item?.designation ||
  'Official';

const playerOptions = players
  .filter((player: any) => getPersonName(player))
  .map((player: any) => ({
    label: `${getPersonName(player)} (${player.category || 'No Category'})`,
    value: getPersonName(player),
  }));

const officialOptions = officials
  .filter((official: any) => official?.id)
  .map((official: any) => ({
    label: `${getPersonName(official)} (${getPersonRole(official) || 'Official'})`,
    value: String(official.id),
  }));

const refereeOptions = officials
  .filter((official: any) =>
    getPersonRole(official).toLowerCase().includes('referee')
  )
  .filter((official: any) => official?.id && getPersonName(official))
  .map((official: any) => ({
    label: `${getPersonName(official)} (${getPersonRole(official) || 'Referee'})`,
    value: String(official.id),
  }));

const scorerOptions = officials
  .filter((official: any) =>
    getPersonRole(official).toLowerCase().includes('scorer')
  )
  .filter((official: any) => official?.id && getPersonName(official))
  .map((official: any) => ({
    label: `${getPersonName(official)} (${getPersonRole(official) || 'Scorer'})`,
    value: String(official.id),
  }));

console.log('OFFICIALS FROM API:', officials);

const tournamentOptions = tournaments
  .filter((tournament: any) => tournament?.tournament_code)
  .map((tournament: any) => ({
    label:
      tournament.name ||
      tournament.tournament_name ||
      tournament.title ||
      `Tournament ${tournament.tournament_code}`,
    value: String(tournament.tournament_code),
  }));

  const update = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev: any) => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  const validateStep = () => {
    const stepErrors: any = {};

    if (currentStep === 1) {
      if (!formData.tournamentId) {
  stepErrors.tournamentId = 'Select Tournament';
}
      if (!formData.matchDate) stepErrors.matchDate = 'Required';
      if (!formData.matchTime) stepErrors.matchTime = 'Required';
      if (!formData.courtNo) stepErrors.courtNo = 'Required';
      if (!formData.matchNo) stepErrors.matchNo = 'Required';
      if (!formData.ageCategory) {
        stepErrors.ageCategory = 'Select Age Category';
      }
    }

    if (currentStep === 2) {
      if (!formData.redPlayer) stepErrors.redPlayer = 'Select Red Player';
      if (!formData.bluePlayer) stepErrors.bluePlayer = 'Select Blue Player';

      if (
        formData.redPlayer &&
        formData.bluePlayer &&
        formData.redPlayer === formData.bluePlayer
      ) {
        stepErrors.bluePlayer = 'Players must be different';
      }
    }

    if (currentStep === 3) {
  if (!formData.digitalScorer)
    stepErrors.digitalScorer = 'Required';

  if (!formData.referee1)
    stepErrors.referee1 = 'Required';

  if (!formData.referee2)
    stepErrors.referee2 = 'Required';

  if (
    formData.referee1 &&
    formData.referee2 &&
    formData.referee1 === formData.referee2
  ) {
    stepErrors.referee2 =
      'Referees must be different';
  }
}

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep() && currentStep < STEP_COUNT) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    setErrors({});
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleFinalSave = () => {
  if (validateStep()) {
    const payload = {
      tournament_code: formData.tournamentId,

      match_date: formData.matchDate,
      match_time: formData.matchTime,
      court_no: formData.courtNo,
      match_no: formData.matchNo,

      age_category: formData.ageCategory,
      gender: formData.gender,

      red_player: formData.redPlayer,
      blue_player: formData.bluePlayer,

      digital_scorer_id: Number(formData.digitalScorer),
      referee_1_id: Number(formData.referee1),
      referee_2_id: Number(formData.referee2),
    };

    console.log('MATCH PAYLOAD:', payload);
    onSave(payload);
  }
};

  const webInputStyle = {
    width: '100%',
    padding: tokens.spacing.sm + tokens.spacing.xs,
    borderRadius: tokens.radius.sm,
    border: `${tokens.layout.dividerHeight}px solid ${theme.colors.border}`,
    fontSize: tokens.typography.sizes.small,
    boxSizing: 'border-box' as any,
  };

  return (
    <View style={styles.wrapper(cardWidth)}>
      <Card variant="elevated">
        <View style={styles.cardContent(isMobile)}>
          <View style={styles.headerBlock}>
            <View style={styles.headerRow}>
              <Text style={styles.title(theme, isMobile)}>
                {initialData ? 'Update Match' : 'Schedule Match'}
              </Text>

              <TouchableOpacity onPress={onClose}>
                <Text style={styles.closeText(theme)}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.stepText(theme)}>
              Step {currentStep} of {STEP_COUNT}
            </Text>
          </View>

          <View style={styles.progressWrapper}>
            {['Schedule', 'Players', 'Officials'].map((label, index) => (
              <View
                key={label}
                style={styles.progressBar(theme, currentStep >= index + 1)}
              />
            ))}
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: scrollMaxHeight }}
          >
            <View style={styles.formGap(isMobile)}>
              {currentStep === 1 && (
                <View style={styles.formGap(isMobile)}>

                  <Select
                    label="Tournament"
                    value={formData.tournamentId}
                    onChange={(value: any) => {console.log('Tournament ID:', value); update('tournamentId', value)}}
                    
                    options={tournamentOptions}
                  />

                  {errors.tournamentId && (
                    <Text style={styles.errorText(theme)}>
                      {errors.tournamentId}
                    </Text>
                  )}

                  {tournaments.length === 0 && (
                    <Text style={styles.helperError(theme)}>
                      No tournaments found. Please add tournament first from Tournaments tab.
                    </Text>
                  )}

                  <View style={styles.responsiveRow(isMobile)}>
                    <View style={styles.flexItem}>
                      <Text style={styles.inputLabel(theme)}>Date</Text>

                      {Platform.OS === 'web' ? (
                        // @ts-ignore web only
                        <input
                          type="date"
                          value={formData.matchDate}
                          onChange={(e: any) =>
                            update('matchDate', e.target.value)
                          }
                          style={webInputStyle}
                        />
                      ) : (
                        <Input
                          label="Date"
                          placeholder="DD/MM/YYYY"
                          value={formData.matchDate}
                          onChangeText={(value: any) =>
                            update('matchDate', value)
                          }
                        />
                      )}

                      {errors.matchDate && (
                        <Text style={styles.errorText(theme)}>
                          {errors.matchDate}
                        </Text>
                      )}
                    </View>

                    <View style={styles.flexItem}>
                      <Text style={styles.inputLabel(theme)}>Time</Text>

                      {Platform.OS === 'web' ? (
                        // @ts-ignore web only
                        <input
                          type="time"
                          value={formData.matchTime}
                          onChange={(e: any) =>
                            update('matchTime', e.target.value)
                          }
                          style={webInputStyle}
                        />
                      ) : (
                        <Input
                          label="Time"
                          placeholder="HH:MM"
                          value={formData.matchTime}
                          onChangeText={(value: any) =>
                            update('matchTime', value)
                          }
                        />
                      )}

                      {errors.matchTime && (
                        <Text style={styles.errorText(theme)}>
                          {errors.matchTime}
                        </Text>
                      )}
                    </View>
                  </View>

                  <View style={styles.responsiveRow(isMobile)}>
                    <View style={styles.flexItem}>
                      <Input
                        label="Court No."
                        placeholder="e.g. 1"
                        value={formData.courtNo}
                        onChangeText={(value: any) =>
                          update('courtNo', value)
                        }
                      />

                      {errors.courtNo && (
                        <Text style={styles.errorText(theme)}>
                          {errors.courtNo}
                        </Text>
                      )}
                    </View>

                    <View style={styles.flexItem}>
                      <Input
                        label="Match No."
                        placeholder="e.g. M01"
                        value={formData.matchNo}
                        onChangeText={(value: any) =>
                          update('matchNo', value)
                        }
                      />

                      {errors.matchNo && (
                        <Text style={styles.errorText(theme)}>
                          {errors.matchNo}
                        </Text>
                      )}
                    </View>
                  </View>

                  <Select
                    label="Age Category"
                    value={formData.ageCategory}
                    onChange={(value: any) =>
                      update('ageCategory', value)
                    }
                    options={[
                      {
                        label: 'Under 14 - 2 Minutes',
                        value: 'UNDER_17',
                      },
                      {
                        label: 'Under 17 - 2 Minutes',
                        value: 'UNDER_17',
                      },
                      {
                        label: 'Under 20 - 3 Minutes',
                        value: 'OPEN',
                      },
                      {
                        label: 'Senior - 3 Minutes',
                        value: 'OPEN',
                      },
                    ]}
                  />

                  {errors.ageCategory && (
                    <Text style={styles.errorText(theme)}>
                      {errors.ageCategory}
                    </Text>
                  )}

                  <RadioGroup
                    label="Gender"
                    value={formData.gender}
                    onChange={(value: any) => update('gender', value)}
                    options={[
                      { label: 'Men', value: 'Men' },
                      { label: 'Women', value: 'Women' },
                    ]}
                  />
                </View>
              )}

              {currentStep === 2 && (
                <View style={styles.formGap(isMobile)}>
                  <Select
                    label="Red Player"
                    value={formData.redPlayer}
                    onChange={(value: any) => update('redPlayer', value)}
                    options={playerOptions}
                  />

                  {errors.redPlayer && (
                    <Text style={styles.errorText(theme)}>
                      {errors.redPlayer}
                    </Text>
                  )}

                  <View style={styles.vsWrapper}>
                    <Text style={styles.vsText(theme)}>RED VS BLUE</Text>
                  </View>

                  <Select
                    label="Blue Player"
                    value={formData.bluePlayer}
                    onChange={(value: any) => update('bluePlayer', value)}
                    options={playerOptions}
                  />

                  {errors.bluePlayer && (
                    <Text style={styles.errorText(theme)}>
                      {errors.bluePlayer}
                    </Text>
                  )}

                  {players.length === 0 && (
                    <Text style={styles.helperError(theme)}>
                      No players found. Please add players first from Players tab.
                    </Text>
                  )}
                </View>
              )}

              {currentStep === 3 && (
                <View style={styles.officialsGap}>
                  <Select
  label="Digital Scorer"
  value={formData.digitalScorer}
  onChange={(value: any) => update('digitalScorer', value)}
  options={scorerOptions.length > 0 ? scorerOptions : officialOptions}
/>

                  {errors.digitalScorer && (
                    <Text style={styles.errorText(theme)}>
                      {errors.digitalScorer}
                    </Text>
                  )}

                  <Select
                    label="Referee 1"
                    value={formData.referee1}
                    onChange={(value: any) => update('referee1', value)}
                    options={refereeOptions.length > 0 ? refereeOptions : officialOptions}
                  />


                  {errors.referee1 && (
                    <Text style={styles.errorText(theme)}>
                      {errors.referee1}
                    </Text>
                  )}

                  <Select
                    label="Referee 2"
                    value={formData.referee2}
                    onChange={(value: any) => update('referee2', value)}
                    options={refereeOptions.length > 0 ? refereeOptions : officialOptions}
                  />

                  {errors.referee2 && (
                    <Text style={styles.errorText(theme)}>
                      {errors.referee2}
                    </Text>
                  )}
                </View>
              )}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <View style={styles.cancelButtonWrapper(isMobile)}>
              <Button
                title={currentStep === 1 ? 'Cancel' : 'Back'}
                variant="ghost"
                onPress={currentStep === 1 ? onClose : prevStep}
              />
            </View>

            <View style={styles.saveButtonWrapper(isMobile)}>
              <Button
                title={
                  currentStep === STEP_COUNT
                    ? initialData
                      ? 'Update Match'
                      : 'Schedule Match'
                    : 'Next Step'
                }
                onPress={
                  currentStep === STEP_COUNT
                    ? handleFinalSave
                    : nextStep
                }
              />
            </View>
          </View>
        </View>
      </Card>
    </View>
  );
}

const styles = {
  wrapper: (cardWidth: DimensionValue) => ({
    width: cardWidth,
    alignSelf: 'center' as const,
  }),

  cardContent: (isMobile: boolean) => ({
    paddingHorizontal: isMobile ? tokens.spacing.md : tokens.spacing.lg,
    paddingVertical: isMobile
      ? tokens.spacing.md
      : tokens.spacing.md + tokens.spacing.xs,
  }),

  headerBlock: {
    marginBottom: tokens.spacing.sm + tokens.spacing.xs / 2,
  },

  headerRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },

  title: (theme: any, isMobile: boolean) => ({
    fontSize: isMobile
      ? tokens.typography.sizes.h3
      : tokens.typography.sizes.h2,
    fontWeight: tokens.typography.weights.bold as any,
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily,
  }),

  closeText: (theme: any) => ({
    fontSize: tokens.typography.sizes.h3,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
  }),

  stepText: (theme: any) => ({
    color: theme.colors.textSecondary,
    fontSize: tokens.typography.sizes.caption,
    marginTop: tokens.spacing.xs / 2,
    fontFamily: theme.typography.fontFamily,
  }),

  progressWrapper: {
    flexDirection: 'row' as const,
    marginBottom: tokens.spacing.md + tokens.spacing.xs,
    gap: tokens.spacing.sm + tokens.spacing.xs / 2,
  },

  progressBar: (theme: any, isActive: boolean) => ({
    flex: tokens.layout.flexFull,
    height: tokens.spacing.xs,
    borderRadius: tokens.radius.xs,
    backgroundColor: isActive ? theme.colors.primary : theme.colors.border,
  }),

  formGap: (isMobile: boolean) => ({
    gap: isMobile ? tokens.spacing.sm : tokens.spacing.sm + tokens.spacing.xs,
  }),

  responsiveRow: (isMobile: boolean) => ({
    flexDirection: isMobile ? 'column' as const : 'row' as const,
    gap: FIELD_ROW_GAP,
  }),

  flexItem: {
    flex: tokens.layout.flexFull,
  },

  inputLabel: (theme: any) => ({
    marginBottom: tokens.spacing.xs,
    color: theme.colors.textPrimary,
    fontSize: tokens.typography.sizes.small,
    fontFamily: theme.typography.fontFamily,
  }),

  errorText: (theme: any) => ({
    color: theme.colors.error,
    fontSize: tokens.typography.sizes.cooldownTimer,
    marginTop: -tokens.spacing.sm,
    marginBottom: tokens.spacing.sm,
    marginLeft: tokens.spacing.xs,
    fontFamily: theme.typography.fontFamily,
  }),

  vsWrapper: {
    alignItems: 'center' as const,
    marginVertical: -tokens.spacing.xs,
  },

  vsText: (theme: any) => ({
    fontWeight: tokens.typography.weights.bold as any,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
  }),

  helperError: (theme: any) => ({
    color: theme.colors.error,
    fontSize: tokens.typography.sizes.caption,
    fontFamily: theme.typography.fontFamily,
  }),

  officialsGap: {
    gap: tokens.spacing.sm + tokens.spacing.xs / 2,
  },

  footer: {
    flexDirection: 'row' as const,
    justifyContent: 'flex-end' as const,
    alignItems: 'center' as const,
    gap: tokens.spacing.sm + tokens.spacing.xs / 2,
    marginTop: tokens.spacing.md + tokens.spacing.xs,
  },

  cancelButtonWrapper: (isMobile: boolean) => ({
    flex: isMobile ? tokens.layout.flexFull : 0,
    minWidth: isMobile ? 0 : 100,
  }),

  saveButtonWrapper: (isMobile: boolean) => ({
    flex: isMobile ? tokens.layout.elevationMultiplier - 0.5 : 0,
    minWidth: isMobile ? 0 : 200,
  }),
};