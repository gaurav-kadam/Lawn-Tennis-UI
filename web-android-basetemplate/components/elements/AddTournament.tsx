import React, { useState, useEffect } from 'react';

import {
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import Button from '../ui/Button';
import Card from '../ui/Card';
import DatePicker from '../ui/DatePicker';
import Input from '../ui/Input';
import RadioGroup from '../ui/RadioGroup';
import Select from '../ui/Select';

import { useTheme } from '../../theme/themeContext';

export default function AddTournamentModal({
  visible = true,
  onClose,
  onSave,
  initialData,
  saving = false,
}: any) {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();

  const isMobile = screenWidth < 768;
  const cardWidth = isMobile ? '92%' : 600;

  const [errors, setErrors] = useState<any>({});
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    tournament_name: initialData?.tournament_name || '',
    start_date: initialData?.start_date || '',
    end_date: initialData?.end_date || '',
    section: initialData?.section || '',
    gender: initialData?.gender || '',
    state: initialData?.state || '',
    city: initialData?.city || '',
    venue: initialData?.venue || '',
  });

  useEffect(() => {
    if (visible) {
      setErrors({});
      setFormError('');
      setFormData({
        tournament_name: initialData?.tournament_name || '',
        start_date: initialData?.start_date || '',
        end_date: initialData?.end_date || '',
        section: initialData?.section || '',
        gender: initialData?.gender || '',
        state: initialData?.state || '',
        city: initialData?.city || '',
        venue: initialData?.venue || '',
      });
    }
  }, [visible]);

  const update = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prevErrors: any) => ({
        ...prevErrors,
        [field]: null,
      }));
    }

    if (formError) {
      setFormError('');
    }
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const parseDate = (date?: string) => {
    if (!date) return undefined;
    return new Date(date);
  };

  const validate = () => {
    const newErrors: any = {};

    if (!formData.tournament_name.trim()) {
      newErrors.tournament_name = 'Tournament name is required';
    }

    if (!formData.start_date) {
      newErrors.start_date = 'Start date is required';
    }

    if (!formData.end_date) {
      newErrors.end_date = 'End date is required';
    }

    if (!formData.section) {
      newErrors.section = 'Section is required';
    }

    if (!formData.gender) {
      newErrors.gender = 'Gender is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.venue.trim()) {
      newErrors.venue = 'Venue is required';
    }

    if (formData.start_date && formData.end_date) {
      const start = new Date(formData.start_date);
      const end = new Date(formData.end_date);

      if (end < start) {
        newErrors.end_date = 'End date cannot be earlier than start date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const buildTournamentCode = () => {
    const namePart = formData.tournament_name
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 12);

    const datePart = formData.start_date.replace(/-/g, '');

    const uniquePart = Date.now().toString(36).toUpperCase();

    return `${namePart || 'TOURNAMENT'}_${datePart || uniquePart}_${uniquePart}`;
  };

  const handleCreate = () => {
    if (!validate()) {
      // Alert.alert Web वर काम करत नाही, म्हणून आपला स्वतःचा
      // on-screen Error Banner दाखवतोय, जो User ला लगेच दिसेल
      setFormError(
        'Please fill all required fields — scroll down to check Gender, State, City and Venue too.'
      );
      return;
    }

    setFormError('');

    onSave({
      tournament_name: formData.tournament_name.trim(),
      start_date: formData.start_date,
      end_date: formData.end_date,
      section: formData.section,
      gender: formData.gender,
      state: formData.state.trim(),
      city: formData.city.trim(),
      venue: formData.venue.trim(),
      tournament_code: initialData?.tournament_code || buildTournamentCode(),
      is_active: initialData?.is_active ?? true,
    });
  };

  const errorTextStyle = {
    color: theme.colors.error,
    fontSize: 11,
    marginTop: -12,
    marginLeft: 4,
    marginBottom: 8,
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.45)', padding: 20 }}>
    <View style={{ width: cardWidth, alignSelf: 'center' }}>
      <Card variant="elevated">
        <View
          style={{
            paddingHorizontal: isMobile ? 15 : 25,
            paddingVertical: isMobile ? 15 : 20,
          }}
        >
          <View style={{ marginBottom: 10 }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: isMobile ? 18 : 22,
                  fontWeight: 'bold',
                  color: theme.colors.textPrimary,
                }}
              >
                {initialData ? 'Update Tournament' : 'Create New Tournament'}
              </Text>

              <TouchableOpacity onPress={onClose}>
                <Text
                  style={{
                    fontSize: 18,
                    color: theme.colors.textSecondary,
                  }}
                >
                  ✕
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ---------- ERROR BANNER (Alert.alert ऐवजी, Web वर बरोबर दिसणारं) ---------- */}
          {formError !== '' && (
            <View
              style={{
                backgroundColor: '#FEE2E2',
                borderRadius: 8,
                paddingVertical: 8,
                paddingHorizontal: 12,
                marginBottom: 12,
              }}
            >
              <Text
                style={{
                  color: '#B91C1C',
                  fontSize: 13,
                  lineHeight: 18,
                }}
              >
                {formError}
              </Text>
            </View>
          )}

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: isMobile ? 380 : 420 }}
          >
            <View style={{ gap: isMobile ? 8 : 12 }}>
              <View>
                <Input
                  label="Tournament Name"
                  placeholder="e.g. National Championship"
                  value={formData.tournament_name}
                  onChangeText={(v: string) =>
                    update('tournament_name', v)
                  }
                />

                {errors.tournament_name && (
                  <Text style={errorTextStyle}>
                    {errors.tournament_name}
                  </Text>
                )}
              </View>

              <View
                style={{
                  flexDirection: isMobile ? 'column' : 'row',
                  gap: isMobile ? 8 : 12,
                  zIndex: 9999,
                }}
              >
                <View style={{ flex: 1, zIndex: 9999 }}>
                  <DatePicker
                    label="Start Date"
                    value={parseDate(formData.start_date)}
                    placeholder="Select Start Date"
                    onChange={(date: Date) =>
                      update('start_date', formatDate(date))
                    }
                    error={errors.start_date}
                  />
                </View>

                <View style={{ flex: 1, zIndex: 9998 }}>
                  <DatePicker
                    label="End Date"
                    value={parseDate(formData.end_date)}
                    placeholder="Select End Date"
                    onChange={(date: Date) =>
                      update('end_date', formatDate(date))
                    }
                    error={errors.end_date}
                  />
                </View>
              </View>

              <View
                style={{
                  flexDirection: isMobile ? 'column' : 'row',
                  gap: isMobile ? 8 : 12,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Select
                    label="Section"
                    value={formData.section}
                    onChange={(v: any) => update('section', v)}
                    options={[
                      { label: 'Under-15', value: 'Under-15' },
                      { label: 'Under-19', value: 'U19' },
                      { label: 'Open', value: 'Open' },
                    ]}
                  />

                  {errors.section && (
                    <Text style={{ ...errorTextStyle, marginTop: -4 }}>
                      {errors.section}
                    </Text>
                  )}
                </View>

                <View style={{ flex: 1 }}>
                  <RadioGroup
                    label="Gender"
                    value={formData.gender}
                    onChange={(v: any) => update('gender', v)}
                    options={[
                      { label: 'Men', value: 'Men' },
                      { label: 'Women', value: 'Women' },
                    ]}
                  />

                  {errors.gender && (
                    <Text style={{ ...errorTextStyle, marginTop: -4 }}>
                      {errors.gender}
                    </Text>
                  )}
                </View>
              </View>

              <View
                style={{
                  flexDirection: isMobile ? 'column' : 'row',
                  gap: isMobile ? 8 : 12,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Input
                    label="State"
                    placeholder="State"
                    value={formData.state}
                    onChangeText={(v: string) => update('state', v)}
                  />

                  {errors.state && (
                    <Text style={errorTextStyle}>
                      {errors.state}
                    </Text>
                  )}
                </View>

                <View style={{ flex: 1 }}>
                  <Input
                    label="City"
                    placeholder="City"
                    value={formData.city}
                    onChangeText={(v: string) => update('city', v)}
                  />

                  {errors.city && (
                    <Text style={errorTextStyle}>
                      {errors.city}
                    </Text>
                  )}
                </View>
              </View>

              <View>
                <Input
                  label="Venue"
                  placeholder="Stadium Name"
                  value={formData.venue}
                  onChangeText={(v: string) => update('venue', v)}
                />

                {errors.venue && (
                  <Text style={errorTextStyle}>
                    {errors.venue}
                  </Text>
                )}
              </View>
            </View>
          </ScrollView>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 10,
              marginTop: 20,
            }}
          >
            <View
              style={{
                flex: isMobile ? 1 : 0,
                minWidth: isMobile ? 0 : 100,
              }}
            >
              <Button
                title="Cancel"
                variant="ghost"
                onPress={onClose}
              />
            </View>

            <View
              style={{
                flex: isMobile ? 2 : 0,
                minWidth: isMobile ? 0 : 200,
              }}
            >
              <Button
                title={
                  initialData
                    ? 'Update Tournament'
                    : 'Create Tournament'
                }
                onPress={handleCreate}
                loading={saving}
                disabled={saving}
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