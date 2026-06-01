import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, useWindowDimensions } from 'react-native';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Card from '../ui/Card';
import RadioGroup from '../ui/RadioGroup';
import { useTheme } from '../../theme/themeContext';

export default function CreateTeamModal({ onClose, onSave, initialData }: any) {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;
  
  const cardWidth = isMobile ? '92%' : 600; 
  const scrollMaxHeight = isMobile ? 380 : 420;

  const [currentStep, setCurrentStep] = useState(1);
  
  // --- Validation Error State ---
  const [errors, setErrors] = useState<any>({});

  const [formData, setFormData] = useState({
    teamName: initialData?.teamName || '', 
    shortName: initialData?.shortName || '', 
    state: initialData?.state || '', 
    city: initialData?.city || '', 
    gender: initialData?.gender || '', 
    section: initialData?.section || '',
    headCoach: initialData?.headCoach || '', 
    coach: initialData?.coach || '', 
    manager: initialData?.manager || '',
    playerFile: null
  });

  const update = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Dynamically clear field error upon user entry
    if (errors[field]) {
      setErrors((prevErrors: any) => ({ ...prevErrors, [field]: null }));
    }
  };
  
  // --- Validation Routine ---
  const validateStep = () => {
    let stepErrors: any = {};

    if (currentStep === 1) {
      if (!formData.teamName.trim()) stepErrors.teamName = "Team full name is required";
      if (!formData.shortName.trim()) stepErrors.shortName = "Short name (code) is required";
      if (!formData.gender) stepErrors.gender = "Gender is required";
      if (!formData.state.trim()) stepErrors.state = "State is required";
      if (!formData.city.trim()) stepErrors.city = "City is required";
      if (!formData.section) stepErrors.section = "Section is required";
    }

    if (currentStep === 2) {
      if (!formData.headCoach.trim()) stepErrors.headCoach = "Head coach name is required";
      if (!formData.coach.trim()) stepErrors.coach = "Assistant coach name is required";
      if (!formData.manager.trim()) stepErrors.manager = "Team manager name is required";
    }

    // Step 3 (Excel file upload) has zero validations explicitly as requested

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) {
      currentStep < 3 && setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => currentStep > 1 && setCurrentStep(currentStep - 1);

  const handleFileUpload = () => {
    update('playerFile', 'players_list.xlsx');
  };

  const handleSave = () => {
    if (currentStep === 3) {
      onSave(formData);
    } else if (validateStep()) {
      nextStep();
    }
  };

  // Zero-spacing layout error style
  const errorTextStyle = {
    color: '#ef4444',
    fontSize: 11,
    marginTop: -12, 
    marginLeft: 4,
    marginBottom: 8
  };

  return (
    <View style={{ width: cardWidth, alignSelf: 'center' }}>
      <Card variant="elevated">
        <View style={{ paddingHorizontal: isMobile ? 15 : 25, paddingVertical: isMobile ? 15 : 20 }}>
          
          {/* Header Section */}
          <View style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ 
                fontSize: isMobile ? 18 : 22, 
                fontWeight: 'bold', 
                color: theme.colors.textPrimary 
              }}>
                {initialData ? "Update Team" : "Register New Team"}
              </Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={{ fontSize: 18, color: theme.colors.textSecondary }}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 12, marginTop: 2 }}>
              Step {currentStep} of 3
            </Text>
          </View>

          {/* Stepper Progress Bar */}
          <View style={{ flexDirection: 'row', marginBottom: 20, gap: 10 }}>
             {['Details', 'Staff', 'Players'].map((label, i) => (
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
            
              {/* SECTION 1: TEAM DETAILS */}
              {currentStep === 1 && (
                <View style={{ gap: isMobile ? 8 : 12 }}>
                  <View>
                    <Input label="Team Full Name" placeholder="e.g. Maharashtra Warriors" value={formData.teamName} onChangeText={(v: any) => update('teamName', v)} />
                    {errors.teamName && <Text style={errorTextStyle}>{errors.teamName}</Text>}
                  </View>
                  
                  <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 8 : 12 }}>
                    <View style={{ flex: 1 }}>
                      <Input label="Short Name (Code)" placeholder="e.g. MAH" value={formData.shortName} onChangeText={(v: any) => update('shortName', v)} />
                      {errors.shortName && <Text style={errorTextStyle}>{errors.shortName}</Text>}
                    </View>
                    <View style={{ flex: 1 }}>
                      <RadioGroup 
                        label="Gender" 
                        value={formData.gender} 
                        onChange={(v: any) => update('gender', v)} 
                        options={[
                          { label: 'Men', value: 'Men' }, 
                          { label: 'Women', value: 'Women' }
                        ]}
                      />
                      {errors.gender && <Text style={{ ...errorTextStyle, marginTop: -4 }}>{errors.gender}</Text>}
                    </View>
                  </View>

                  <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 8 : 12 }}>
                    <View style={{ flex: 1 }}>
                      <Input label="State" placeholder="State" value={formData.state} onChangeText={(v: any) => update('state', v)} />
                      {errors.state && <Text style={errorTextStyle}>{errors.state}</Text>}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Input label="City" placeholder="City" value={formData.city} onChangeText={(v: any) => update('city', v)} />
                      {errors.city && <Text style={errorTextStyle}>{errors.city}</Text>}
                    </View>
                  </View>

                  <View>
                    <Select label="Section" value={formData.section} onChange={(v: any) => update('section', v)} options={[{label: 'Under-15', value: 'Under-15'}, {label: 'Under-19', value: 'U19'},{label: 'Open', value: 'Open'}]} />
                    {errors.section && <Text style={{ ...errorTextStyle, marginTop: -4 }}>{errors.section}</Text>}
                  </View>
                </View>
              )}

              {/* SECTION 2: ASSIGN STAFF */}
              {currentStep === 2 && (
                <View style={{ gap: isMobile ? 8 : 12 }}>
                  <View>
                    <Input label="Head Coach" placeholder="Enter head coach name" value={formData.headCoach} onChangeText={(v: any) => update('headCoach', v)} />
                    {errors.headCoach && <Text style={errorTextStyle}>{errors.headCoach}</Text>}
                  </View>
                  <View>
                    <Input label="Assistant Coach" placeholder="Enter coach name" value={formData.coach} onChangeText={(v: any) => update('coach', v)} />
                    {errors.coach && <Text style={errorTextStyle}>{errors.coach}</Text>}
                  </View>
                  <View>
                    <Input label="Team Manager" placeholder="Enter manager name" value={formData.manager} onChangeText={(v: any) => update('manager', v)} />
                    {errors.manager && <Text style={errorTextStyle}>{errors.manager}</Text>}
                  </View>
                </View>
              )}

              {/* SECTION 3: ADD PLAYERS */}
              {currentStep === 3 && (
                <View style={{ alignItems: 'center', paddingVertical: 10, gap: 15 }}>
                  <View style={{ 
                    width: '100%', 
                    padding: 25, 
                    borderStyle: 'dashed', 
                    borderWidth: 2, 
                    borderColor: '#cbd5e1', 
                    borderRadius: 12, 
                    alignItems: 'center', 
                    backgroundColor: theme.colors.background 
                  }}>
                      <Text style={{ fontSize: 32, marginBottom: 10 }}>📊</Text>
                      <Text style={{ fontWeight: 'bold', color: theme.colors.textPrimary, marginBottom: 5 }}>Upload Player List</Text>
                      <Text style={{ color: theme.colors.textSecondary, fontSize: 12, textAlign: 'center', marginBottom: 15 }}>Upload an Excel file (.xlsx) with player names.</Text>
                      
                      <TouchableOpacity 
                        onPress={handleFileUpload}
                        style={{ backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 6 }}>
                        <Text style={{ fontWeight: '600', color: theme.colors.textSecondary }}>Select Excel File</Text>
                      </TouchableOpacity>
                      
                      {formData.playerFile && (
                        <Text style={{ marginTop: 10, color: '#10b981', fontSize: 12 }}>✓ {formData.playerFile} attached</Text>
                      )}
                  </View>
                  <TouchableOpacity><Text style={{ color: theme.colors.primary, fontSize: 13, fontWeight: '600' }}>Download Template</Text></TouchableOpacity>
                </View>
              )}
            </View>
          </ScrollView>

          {/* Footer Buttons */}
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
                  title={currentStep === 3 ? (initialData ? "Update Team" : "Register Team") : "Next Step"} 
                  onPress={handleSave} 
                />
             </View>
          </View>
        </View>
      </Card>
    </View>
  );
}