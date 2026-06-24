import DateTimePicker from '@react-native-community/datetimepicker';
import { forwardRef, useEffect, useState } from 'react';

import {
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';

import ReactDatePicker from 'react-datepicker';

import { useTheme } from '../../theme/themeContext';

interface Props {
  label?: string;
  value?: Date;
  onChange: (date: Date) => void;
  placeholder?: string;
  error?: string;
}

const DatePickerInput = forwardRef<any, any>(
  ({ value, onClick, placeholder, error, theme }, ref) => (
    <Pressable
      ref={ref}
      onPress={onClick}
      style={{
        width: '100%',
        minHeight: 48,
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: error ? theme.colors.error : theme.colors.border,
        borderRadius: theme.radius.md,
        paddingHorizontal: theme.spacing.md,
        backgroundColor: theme.colors.surface,
      }}
    >
      <Text
        style={{
          color: value ? theme.colors.textPrimary : theme.colors.textSecondary,
        }}
      >
        {value || placeholder}
      </Text>
    </Pressable>
  )
);

export default function DatePicker({
  label,
  value,
  onChange,
  placeholder = 'Select Date',
  error,
}: Props) {
  const theme = useTheme();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const styleId = 'datepicker-zindex-fix';

    if (document.getElementById(styleId)) return;

    const style = document.createElement('style');
    style.id = styleId;

    style.innerHTML = `
      .date-picker-wrapper {
        width: 100% !important;
        display: block !important;
      }

      .date-picker-popper {
        z-index: 999999 !important;
      }

      .date-picker-calendar {
        background: #ffffff !important;
        border: 1px solid #CBD5E1 !important;
        border-radius: 8px !important;
        box-shadow: 0 12px 28px rgba(15, 23, 42, 0.20) !important;
      }

      .date-picker-calendar .react-datepicker__month-container,
      .date-picker-calendar .react-datepicker__header,
      .date-picker-calendar .react-datepicker__month,
      .date-picker-calendar .react-datepicker__week,
      .date-picker-calendar .react-datepicker__day-names {
        background: #ffffff !important;
      }

      .date-picker-calendar .react-datepicker__header {
        background: #F8FAFC !important;
        border-bottom: 1px solid #CBD5E1 !important;
      }

      .date-picker-calendar .react-datepicker__current-month,
      .date-picker-calendar .react-datepicker__day-name,
      .date-picker-calendar .react-datepicker__day {
        color: #0F172A !important;
      }

      .date-picker-calendar .react-datepicker__day--selected,
      .date-picker-calendar .react-datepicker__day--keyboard-selected {
        background: #6366F1 !important;
        color: #ffffff !important;
        border-radius: 6px !important;
      }
    `;

    document.head.appendChild(style);
  }, []);

  return (
    <View
      style={{
        marginBottom: theme.spacing.md,
        width: '100%',
        zIndex: 999999,
      }}
    >
      {label && (
        <Text
          style={{
            marginBottom: 6,
            color: theme.colors.textPrimary,
          }}
        >
          {label}
        </Text>
      )}

      {Platform.OS === 'web' ? (
        <ReactDatePicker
          selected={value}
          onChange={(date: Date | null) => {
            if (date) {
              onChange(date);
            }
          }}
          placeholderText={placeholder}
          dateFormat="dd/MM/yyyy"
          popperPlacement="bottom-start"
          wrapperClassName="date-picker-wrapper"
          popperClassName="date-picker-popper"
          calendarClassName="date-picker-calendar"
          customInput={
            <DatePickerInput
              theme={theme}
              error={error}
              placeholder={placeholder}
            />
          }
        />
      ) : (
        <>
          <Pressable
            onPress={() => setShow(true)}
            style={{
              minHeight: 48,
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: error
                ? theme.colors.error
                : theme.colors.border,
              borderRadius: theme.radius.md,
              paddingHorizontal: theme.spacing.md,
              backgroundColor: theme.colors.surface,
            }}
          >
            <Text
              style={{
                color: value
                  ? theme.colors.textPrimary
                  : theme.colors.textSecondary,
              }}
            >
              {value ? value.toLocaleDateString('en-GB') : placeholder}
            </Text>
          </Pressable>

          {show && (
            <DateTimePicker
              value={value || new Date()}
              mode="date"
              display="default"
              onChange={(_, selectedDate) => {
                setShow(false);

                if (selectedDate) {
                  onChange(selectedDate);
                }
              }}
            />
          )}
        </>
      )}

      {error && (
        <Text
          style={{
            marginTop: 4,
            color: theme.colors.error,
            fontSize: 12,
          }}
        >
          {error}
        </Text>
      )}
    </View>
  );
}