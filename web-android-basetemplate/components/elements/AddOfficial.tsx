import React, { useState, useEffect } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useTheme } from '../../theme/themeContext';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Input from '../ui/Input';
import RadioGroup from '../ui/RadioGroup';

export default function AddOfficialModal({ visible = true, onClose, onSave, initialData }: any) {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;
  const cardWidth = isMobile ? '92%' : 600;

  // --- Validation Error State ---
  const [errors, setErrors] = useState<any>({});

  const [formData, setFormData] = useState({
    firstName: initialData?.firstName || '', 
    lastName: initialData?.lastName || '', 
    email: initialData?.email || '',
    phoneNo: initialData?.phoneNo || '', 
    gender: initialData?.gender || '', 
    state: initialData?.state || '', 
    city: initialData?.city || '',
    dob: initialData?.dob || ''
  });

  useEffect(() => {
    if (visible) {
      setErrors({});
      setFormData({
        firstName: initialData?.firstName || '',
        lastName: initialData?.lastName || '',
        email: initialData?.email || '',
        phoneNo: initialData?.phoneNo || '',
        gender: initialData?.gender || '',
        state: initialData?.state || '',
        city: initialData?.city || '',
        dob: initialData?.dob || '',
      });
    }
  }, [visible]);

  const update = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev: any) => ({ ...prev, [field]: null }));
    }
  };

  //  Validation Logic 
  const validate = () => {
    let newErrors: any = {};

    if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!formData.phoneNo.trim()) newErrors.phoneNo = "Phone number is required";
    else if (formData.phoneNo.length < 10) newErrors.phoneNo = "Enter a valid phone number";
    
    if (!formData.gender) newErrors.gender = "Gender is required";
    if (!formData.state.trim()) newErrors.state = "State is required";
    if (!formData.city.trim()) newErrors.city = "City is required";
    if (!formData.dob.trim()) newErrors.dob = "Date of birth is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      onSave(formData);
    }
  };

  // Reusable style for no-gap error text
  const errorTextStyle = {
    color: '#ef4444',
    fontSize: 11,
    marginTop: -12, 
    marginLeft: 4,
    marginBottom: 8
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.45)', padding: 20 }}>
    <View style={{ width: cardWidth, alignSelf: 'center' }}>
      <Card variant="elevated">
        <View style={{ paddingHorizontal: isMobile ? 15 : 25, paddingVertical: isMobile ? 15 : 20 }}>
          
          <View style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ 
                fontSize: isMobile ? 18 : 22, 
                fontWeight: 'bold', 
                color: theme.colors.textPrimary 
              }}>
                {initialData ? 'Update Official' : 'Add New Official'}
              </Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={{ fontSize: 18, color: theme.colors.textSecondary }}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: isMobile ? 400 : 450 }}>
            <View style={{ gap: isMobile ? 10 : 12, paddingTop: 5 }}>
              
              {/* Names Row */}
              <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 10 : 12 }}>
                <View style={{ flex: 1 }}>
                  <Input label="First Name" value={formData.firstName} onChangeText={(v: string) => update('firstName', v)} />
                  {errors.firstName && <Text style={errorTextStyle}>{errors.firstName}</Text>}
                </View>
                <View style={{ flex: 1 }}>
                  <Input label="Last Name" value={formData.lastName} onChangeText={(v: string) => update('lastName', v)} />
                  {errors.lastName && <Text style={errorTextStyle}>{errors.lastName}</Text>}
                </View>
              </View>

              
              <Input label="Email Address" value={formData.email} onChangeText={(v: string) => update('email', v)} />

              <View>
                <Input label="Phone No" value={formData.phoneNo} keyboardType="numeric" onChangeText={(v: string) => update('phoneNo', v)} />
                {errors.phoneNo && <Text style={errorTextStyle}>{errors.phoneNo}</Text>}
              </View>

              <View>
                <Input
                  label="Date of Birth"
                  value={formData.dob}
                  placeholder="YYYY-MM-DD"
                  onChangeText={(v: string) => update('dob', v)}
                />
                {errors.dob && <Text style={errorTextStyle}>{errors.dob}</Text>}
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
                {errors.gender && <Text style={{...errorTextStyle, marginTop: -4}}>{errors.gender}</Text>}
              </View>

              <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 10 : 12 }}>
                <View style={{ flex: 1 }}>
                  <Input label="State" value={formData.state} onChangeText={(v: string) => update('state', v)} />
                  {errors.state && <Text style={errorTextStyle}>{errors.state}</Text>}
                </View>
                <View style={{ flex: 1 }}>
                  <Input label="City" value={formData.city} onChangeText={(v: string) => update('city', v)} />
                  {errors.city && <Text style={errorTextStyle}>{errors.city}</Text>}
                </View>
              </View>
              
            </View>
          </ScrollView>

          <View style={{ 
            flexDirection: 'row', 
            justifyContent: 'flex-end', 
            alignItems: 'center',
            gap: 10, 
            marginTop: 20 
          }}>
             <View style={{ flex: isMobile ? 1 : 0, minWidth: isMobile ? 0 : 100 }}>
                <Button title="Cancel" variant="ghost" onPress={onClose} />
             </View>
             <View style={{ flex: isMobile ? 1.5 : 0, minWidth: isMobile ? 0 : 160 }}>
                <Button 
                  title={initialData ? "Update Official" : "Save Official"} 
                  onPress={handleSave} 
                />
             </View>
          </View>
        </View>
      </Card>
    </View>
    </View>
    </Modal>
  );
}