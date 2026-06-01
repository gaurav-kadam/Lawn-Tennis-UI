import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, useWindowDimensions } from 'react-native';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Card from '../ui/Card';
import RadioGroup from '../ui/RadioGroup';
import { useTheme } from '../../theme/themeContext';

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
    section: initialData?.section || 'Open',
    gender: initialData?.gender || 'Men',
    group: initialData?.group || '',
    teamA: initialData?.teamA || '',
    teamB: initialData?.teamB || '',
    digitalScorer: initialData?.digitalScorer || '',
    umpire1: initialData?.umpire1 || '',
    umpire2: initialData?.umpire2 || '',
    referee: initialData?.referee || '',
    timeKeeper: initialData?.timeKeeper || ''
  });

  const update = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors((prev: any) => ({ ...prev, [field]: null }));
    }
  };

  const validateStep = () => {
    let stepErrors: any = {};

    if (currentStep === 1) {
      if (!formData.matchDate) stepErrors.matchDate = "Required";
      if (!formData.matchTime) stepErrors.matchTime = "Required";
      if (!formData.courtNo) stepErrors.courtNo = "Required";
      if (!formData.matchNo) stepErrors.matchNo = "Required";
    }

    if (currentStep === 2) {
      if (!formData.teamA) stepErrors.teamA = "Select Team A";
      if (!formData.teamB) stepErrors.teamB = "Select Team B";
      if (formData.teamA && formData.teamB && formData.teamA === formData.teamB) {
        stepErrors.teamB = "Teams must be different";
      }
    }

    if (currentStep === 3) {
      if (!formData.digitalScorer) stepErrors.digitalScorer = "Required";
      if (!formData.referee) stepErrors.referee = "Required";
      if (!formData.umpire1) stepErrors.umpire1 = "Required";
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) {
      currentStep < 3 && setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    setErrors({});
    currentStep > 1 && setCurrentStep(currentStep - 1);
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
    marginLeft: 4 
  };

  return (
    <View style={{ width: cardWidth, alignSelf: 'center' }}>
      <Card variant="elevated">
        <View style={{ paddingHorizontal: isMobile ? 15 : 25, paddingVertical: isMobile ? 15 : 20 }}>
          
          {/* Header */}
          <View style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: isMobile ? 18 : 22, fontWeight: 'bold', color: theme.colors.textPrimary }}>
                {initialData ? "Update Match" : "Schedule Match"}
              </Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={{ fontSize: 18, color: theme.colors.textSecondary }}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 12, marginTop: 2 }}>
              Step {currentStep} of 3
            </Text>
          </View>

          {/* Progress Bar */}
          <View style={{ flexDirection: 'row', marginBottom: 20, gap: 10 }}>
            {['Schedule', 'Teams', 'Officials'].map((label, i) => (
              <View 
                key={i} 
                style={{ 
                  flex: 1, 
                  height: 4, 
                  borderRadius: 2, 
                  backgroundColor: currentStep >= i + 1 ? theme.colors.primary : '#e2e8f0' 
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
                      <Input 
                        label="Date" 
                        placeholder="DD/MM/YYYY" 
                        value={formData.matchDate} 
                        onChangeText={(v: any) => update('matchDate', v)}
                      />
                      {errors.matchDate && <Text style={errorStyle}>{errors.matchDate}</Text>}
                    </View>

                    <View style={{ flex: 1 }}>
                      <Input 
                        label="Time" 
                        placeholder="HH:MM" 
                        value={formData.matchTime} 
                        onChangeText={(v: any) => update('matchTime', v)}
                      />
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

                  <RadioGroup 
                    label="Gender" 
                    value={formData.gender} 
                    onChange={(v: any) => update('gender', v)} 
                    options={[{ label: 'Men', value: 'Men' }, { label: 'Women', value: 'Women' }]} 
                  />
                </View>
              )}

              {currentStep === 2 && (
                <View style={{ gap: isMobile ? 8 : 12 }}>
                  <Select 
                    label="Team A (Home)" 
                    value={formData.teamA} 
                    onChange={(v: any) => update('teamA', v)} 
                    options={[{label: 'CANADA', value: 'CANADA'}, {label: 'ENGLAND', value: 'ENGLAND'}]}  
                  />
                  {errors.teamA && <Text style={errorStyle}>{errors.teamA}</Text>}
                  
                  <View style={{ alignItems: 'center', marginVertical: -5 }}>
                    <Text style={{ fontWeight: 'bold', color: theme.colors.textSecondary }}>VS</Text>
                  </View>
                  
                  <Select 
                    label="Team B (Away)" 
                    value={formData.teamB} 
                    onChange={(v: any) => update('teamB', v)} 
                    options={[{label: 'USA', value: 'USA'}, {label: 'INDIA', value: 'INDIA'}]}  
                  />
                  {errors.teamB && <Text style={errorStyle}>{errors.teamB}</Text>}
                  
                  <Input 
                    label="Group / Pool" 
                    placeholder="e.g. Pool A" 
                    value={formData.group} 
                    onChangeText={(v: any) => update('group', v)} 
                  />
                </View>
              )}

              {currentStep === 3 && (
                <View style={{ gap: 10 }}>
                  <Select 
                    label="Digital Scorer" 
                    options={[{label: 'Omkar', value: 'Omkar'}, {label: 'Suyog', value: 'Suyog'}]} 
                    value={formData.digitalScorer} 
                    onChange={(v:any) => update('digitalScorer', v)} 
                  />
                  {errors.digitalScorer && <Text style={errorStyle}>{errors.digitalScorer}</Text>}
                  
                  <Select 
                    label="Referee 1" 
                    options={[{label: 'Sarthak', value: 'Sarthak'}, {label: 'Tanmay', value: 'Tanmay'}]} 
                    value={formData.referee} 
                    onChange={(v:any) => update('referee', v)} 
                  />
                  {errors.referee && <Text style={errorStyle}>{errors.referee}</Text>}
                  
                  <Select 
                    label="Referee 2" 
                    options={[{label: 'Rohit', value: 'Rohit'}, {label: 'Virat', value: 'Virat'}]} 
                    value={formData.umpire1} 
                    onChange={(v:any) => update('umpire1', v)} 
                  />
                  {errors.umpire1 && <Text style={errorStyle}>{errors.umpire1}</Text>}
                </View>
              )}
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 10, marginTop: 20 }}>
            <View style={{ flex: isMobile ? 1 : 0, minWidth: isMobile ? 0 : 100 }}>
              <Button 
                title={currentStep === 1 ? "Cancel" : "Back"} 
                variant="ghost" 
                onPress={currentStep === 1 ? onClose : prevStep} 
              />
            </View>
            <View style={{ flex: isMobile ? 2 : 0, minWidth: isMobile ? 0 : 200 }}>
              <Button 
                title={currentStep === 3 ? (initialData ? "Update Match" : "Schedule Match") : "Next Step"} 
                onPress={currentStep === 3 ? handleFinalSave : nextStep} 
              />
            </View>
          </View>
        </View>
      </Card>
    </View>
  );
}