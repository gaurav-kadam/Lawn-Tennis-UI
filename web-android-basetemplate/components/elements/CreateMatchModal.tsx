import React, { useState } from 'react';
import {
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { useTheme } from '../../theme/themeContext';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Input from '../ui/Input';
import RadioGroup from '../ui/RadioGroup';
import Select from '../ui/Select';

export default function CreateMatchModal({ onClose, onSave, initialData }: any) {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();

  const isMobile = screenWidth < 768;
  const cardWidth = isMobile ? '92%' : 600;
  const scrollMaxHeight = isMobile ? 380 : 420;

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<any>({});

  const [formData, setFormData] = useState({
    matchDate: initialData?.matchDate || '',
    matchTime: initialData?.matchTime || '',
    courtNo: initialData?.courtNo || '',
    matchNo: initialData?.matchNo || '',
    ageCategory: initialData?.ageCategory || '',
    gender: initialData?.gender || 'Men',
    redPlayer: initialData?.redPlayer || '',
    bluePlayer: initialData?.bluePlayer || '',
    digitalScorer: initialData?.digitalScorer || '',
    referee1: initialData?.referee1 || '',
    referee2: initialData?.referee2 || '',
  });

  const update = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });

    if (errors[field]) {
      setErrors((prev: any) => ({ ...prev, [field]: null }));
    }
  };

  const validateStep = () => {
    const stepErrors: any = {};

    if (currentStep === 1) {
      if (!formData.matchDate) stepErrors.matchDate = 'Required';
      if (!formData.matchTime) stepErrors.matchTime = 'Required';
      if (!formData.courtNo) stepErrors.courtNo = 'Required';
      if (!formData.matchNo) stepErrors.matchNo = 'Required';
      if (!formData.ageCategory) stepErrors.ageCategory = 'Select Age Category';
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
      if (!formData.digitalScorer) stepErrors.digitalScorer = 'Required';
      if (!formData.referee1) stepErrors.referee1 = 'Required';
      if (!formData.referee2) stepErrors.referee2 = 'Required';
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep() && currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    setErrors({});
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleFinalSave = () => {
    if (validateStep()) {
      onSave(formData);
    }
  };

  const errorStyle = {
    color: '#ef4444',
    fontSize: 11,
    marginTop: -8,
    marginBottom: 8,
    marginLeft: 4,
  };

  const webInputStyle = {
    width: '100%',
    padding: 12,
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    fontSize: 14,
    boxSizing: 'border-box' as any,
  };

  return (
    <View style={{ width: cardWidth, alignSelf: 'center' }}>
      <Card variant="elevated">
        <View style={{ paddingHorizontal: isMobile ? 15 : 25, paddingVertical: isMobile ? 15 : 20 }}>
          <View style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: isMobile ? 18 : 22, fontWeight: 'bold', color: theme.colors.textPrimary }}>
                {initialData ? 'Update Match' : 'Schedule Match'}
              </Text>

              <TouchableOpacity onPress={onClose}>
                <Text style={{ fontSize: 18, color: theme.colors.textSecondary }}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={{ color: theme.colors.textSecondary, fontSize: 12, marginTop: 2 }}>
              Step {currentStep} of 3
            </Text>
          </View>

          <View style={{ flexDirection: 'row', marginBottom: 20, gap: 10 }}>
            {['Schedule', 'Players', 'Officials'].map((label, i) => (
              <View
                key={label}
                style={{
                  flex: 1,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: currentStep >= i + 1 ? theme.colors.primary : '#e2e8f0',
                }}
              />
            ))}
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: scrollMaxHeight }}>
            <View style={{ gap: isMobile ? 8 : 12 }}>
              {currentStep === 1 && (
                <View style={{ gap: isMobile ? 8 : 12 }}>
                  <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ marginBottom: 4, color: theme.colors.textPrimary, fontSize: theme.typography.sizes.small }}>
                        Date
                      </Text>

                      {Platform.OS === 'web' ? (
                        // @ts-ignore web only
                        <input
                          type="date"
                          value={formData.matchDate}
                          onChange={(e: any) => update('matchDate', e.target.value)}
                          style={webInputStyle}
                        />
                      ) : (
                        <Input
                          label="Date"
                          placeholder="DD/MM/YYYY"
                          value={formData.matchDate}
                          onChangeText={(v: any) => update('matchDate', v)}
                        />
                      )}

                      {errors.matchDate && <Text style={errorStyle}>{errors.matchDate}</Text>}
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={{ marginBottom: 4, color: theme.colors.textPrimary, fontSize: theme.typography.sizes.small }}>
                        Time
                      </Text>

                      {Platform.OS === 'web' ? (
                        // @ts-ignore web only
                        <input
                          type="time"
                          value={formData.matchTime}
                          onChange={(e: any) => update('matchTime', e.target.value)}
                          style={webInputStyle}
                        />
                      ) : (
                        <Input
                          label="Time"
                          placeholder="HH:MM"
                          value={formData.matchTime}
                          onChangeText={(v: any) => update('matchTime', v)}
                        />
                      )}

                      {errors.matchTime && <Text style={errorStyle}>{errors.matchTime}</Text>}
                    </View>
                  </View>

                  <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <Input
                        label="Court No."
                        placeholder="e.g. 1"
                        value={formData.courtNo}
                        onChangeText={(v: any) => update('courtNo', v)}
                      />
                      {errors.courtNo && <Text style={errorStyle}>{errors.courtNo}</Text>}
                    </View>

                    <View style={{ flex: 1 }}>
                      <Input
                        label="Match No."
                        placeholder="e.g. M01"
                        value={formData.matchNo}
                        onChangeText={(v: any) => update('matchNo', v)}
                      />
                      {errors.matchNo && <Text style={errorStyle}>{errors.matchNo}</Text>}
                    </View>
                  </View>

                  <Select
                    label="Age Category"
                    value={formData.ageCategory}
                    onChange={(v: any) => update('ageCategory', v)}
                    options={[
                      { label: 'Under 14 - 2 Minutes', value: 'U14' },
                      { label: 'Under 17 - 2 Minutes', value: 'U17' },
                      { label: 'Under 20 - 3 Minutes', value: 'U20' },
                      { label: 'Senior - 3 Minutes', value: 'SENIOR' },
                    ]}
                  />
                  {errors.ageCategory && <Text style={errorStyle}>{errors.ageCategory}</Text>}

                  <RadioGroup
                    label="Gender"
                    value={formData.gender}
                    onChange={(v: any) => update('gender', v)}
                    options={[
                      { label: 'Men', value: 'Men' },
                      { label: 'Women', value: 'Women' },
                    ]}
                  />
                </View>
              )}

              {currentStep === 2 && (
                <View style={{ gap: isMobile ? 8 : 12 }}>
                  <Select
                    label="Red Player"
                    value={formData.redPlayer}
                    onChange={(v: any) => update('redPlayer', v)}
                    options={[
                      { label: 'Player 1', value: 'Player 1' },
                      { label: 'Player 2', value: 'Player 2' },
                    ]}
                  />
                  {errors.redPlayer && <Text style={errorStyle}>{errors.redPlayer}</Text>}

                  <View style={{ alignItems: 'center', marginVertical: -5 }}>
                    <Text style={{ fontWeight: 'bold', color: theme.colors.textSecondary }}>
                      RED VS BLUE
                    </Text>
                  </View>

                  <Select
                    label="Blue Player"
                    value={formData.bluePlayer}
                    onChange={(v: any) => update('bluePlayer', v)}
                    options={[
                      { label: 'Player 3', value: 'Player 3' },
                      { label: 'Player 4', value: 'Player 4' },
                    ]}
                  />
                  {errors.bluePlayer && <Text style={errorStyle}>{errors.bluePlayer}</Text>}
                </View>
              )}

              {currentStep === 3 && (
                <View style={{ gap: 10 }}>
                  <Select
                    label="Digital Scorer"
                    options={[
                      { label: 'Omkar', value: 'Omkar' },
                      { label: 'Suyog', value: 'Suyog' },
                    ]}
                    value={formData.digitalScorer}
                    onChange={(v: any) => update('digitalScorer', v)}
                  />
                  {errors.digitalScorer && <Text style={errorStyle}>{errors.digitalScorer}</Text>}

                  <Select
                    label="Referee 1"
                    options={[
                      { label: 'Sarthak', value: 'Sarthak' },
                      { label: 'Tanmay', value: 'Tanmay' },
                    ]}
                    value={formData.referee1}
                    onChange={(v: any) => update('referee1', v)}
                  />
                  {errors.referee1 && <Text style={errorStyle}>{errors.referee1}</Text>}

                  <Select
                    label="Referee 2"
                    options={[
                      { label: 'Rohit', value: 'Rohit' },
                      { label: 'Virat', value: 'Virat' },
                    ]}
                    value={formData.referee2}
                    onChange={(v: any) => update('referee2', v)}
                  />
                  {errors.referee2 && <Text style={errorStyle}>{errors.referee2}</Text>}
                </View>
              )}
            </View>
          </ScrollView>

          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 10, marginTop: 20 }}>
            <View style={{ flex: isMobile ? 1 : 0, minWidth: isMobile ? 0 : 100 }}>
              <Button
                title={currentStep === 1 ? 'Cancel' : 'Back'}
                variant="ghost"
                onPress={currentStep === 1 ? onClose : prevStep}
              />
            </View>

            <View style={{ flex: isMobile ? 2 : 0, minWidth: isMobile ? 0 : 200 }}>
              <Button
                title={
                  currentStep === 3
                    ? initialData
                      ? 'Update Match'
                      : 'Schedule Match'
                    : 'Next Step'
                }
                onPress={currentStep === 3 ? handleFinalSave : nextStep}
              />
            </View>
          </View>
        </View>
      </Card>
    </View>
  );
}