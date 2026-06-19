import React, { useState } from 'react';

import {
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { tokens } from '@/theme/token';

import Card from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import RadioGroup from '../ui/RadioGroup';
import { useTheme } from '../../theme/themeContext';

export default function AddTournamentModal({
  onClose,
  onSave,
  initialData,
}: any) {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();

  const isMobile = screenWidth < 768;
  const cardWidth = isMobile ? '92%' : 600;

  const [errors, setErrors] = useState<any>({});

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
  };

  const webInputStyle = {
    width: '100%',
    padding: tokens.spacing.sm + tokens.spacing.xs,
    borderRadius: tokens.radius.sm,
    border: `${tokens.layout.dividerHeight}px solid ${theme.colors.border}`,
    fontSize: tokens.typography.sizes.small,
    boxSizing: 'border-box' as any,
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

  const handleCreate = () => {
    if (validate()) {
      onSave({
        ...formData,
      });
    }
  };

  const errorTextStyle = {
    color: theme.colors.error,
    fontSize: 11,
    marginTop: -12,
    marginLeft: 4,
    marginBottom: 8,
  };

  return (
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
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: theme.colors.textPrimary,
                      fontWeight: '600',
                      marginBottom: 6,
                      fontFamily: theme.typography.fontFamily,
                    }}
                  >
                    Start Date
                  </Text>

                  {Platform.OS === 'web' ? (
                    // @ts-ignore web only
                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={(e: any) =>
                        update('start_date', e.target.value)
                      }
                      style={webInputStyle}
                    />
                  ) : (
                    <Input
                      label="Start Date"
                      placeholder="YYYY-MM-DD"
                      value={formData.start_date}
                      onChangeText={(v: string) =>
                        update('start_date', v)
                      }
                    />
                  )}

                  {errors.start_date && (
                    <Text style={{ ...errorTextStyle, marginTop: 4 }}>
                      {errors.start_date}
                    </Text>
                  )}
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: theme.colors.textPrimary,
                      fontWeight: '600',
                      marginBottom: 6,
                      fontFamily: theme.typography.fontFamily,
                    }}
                  >
                    End Date
                  </Text>

                  {Platform.OS === 'web' ? (
                    // @ts-ignore web only
                    <input
                      type="date"
                      value={formData.end_date}
                      onChange={(e: any) =>
                        update('end_date', e.target.value)
                      }
                      style={webInputStyle}
                    />
                  ) : (
                    <Input
                      label="End Date"
                      placeholder="YYYY-MM-DD"
                      value={formData.end_date}
                      onChangeText={(v: string) =>
                        update('end_date', v)
                      }
                    />
                  )}

                  {errors.end_date && (
                    <Text style={{ ...errorTextStyle, marginTop: 4 }}>
                      {errors.end_date}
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
              />
            </View>
          </View>
        </View>
      </Card>
    </View>
  );
}