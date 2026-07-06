import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/theme/themeContext';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50];

type Props = {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
};

function Dropdown({
  value,
  options,
  onSelect,
  label,
}: {
  value: number;
  options: number[];
  onSelect: (v: number) => void;
  label?: string;
}) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <View style={{ position: 'relative' }}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.sm,
          paddingHorizontal: 10,
          paddingVertical: 6,
          backgroundColor: theme.colors.surface,
          minWidth: 70,
        }}
      >
        <Text style={{
          color: theme.colors.textPrimary,
          fontSize: 13,
          fontFamily: theme.typography.fontFamily,
          flex: 1,
        }}>
          {label ? `${label}: ${value}` : value}
        </Text>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 10 }}>▾</Text>
      </Pressable>

      {open && (
        <View style={{
          position: 'absolute',
          bottom: '110%',
          left: 0,
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.sm,
          zIndex: 999,
          minWidth: 80,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.12,
          shadowRadius: 4,
          elevation: 4,
        }}>
          {options.map((opt) => (
            <Pressable
              key={opt}
              onPress={() => { onSelect(opt); setOpen(false); }}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 8,
                backgroundColor: opt === value ? theme.colors.primary + '18' : 'transparent',
              }}
            >
              <Text style={{
                color: opt === value ? theme.colors.primary : theme.colors.textPrimary,
                fontSize: 13,
                fontWeight: opt === value ? '700' : '400',
                fontFamily: theme.typography.fontFamily,
              }}>
                {opt}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

export default function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: Props) {
  const theme = useTheme();
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const from = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, totalItems);

  const pageOptions = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 12,
      paddingHorizontal: 4,
      flexWrap: 'wrap',
      gap: 8,
    }}>
      {/* Entry count */}
      <Text style={{
        color: theme.colors.textSecondary,
        fontSize: 12,
        fontFamily: theme.typography.fontFamily,
      }}>
        Showing {from}–{to} of {totalItems}
      </Text>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        {/* Rows per page */}
        {onPageSizeChange && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 12, fontFamily: theme.typography.fontFamily }}>
              Rows per page
            </Text>
            <Dropdown
              value={pageSize}
              options={PAGE_SIZE_OPTIONS}
              onSelect={(size) => { onPageSizeChange(size); onPageChange(1); }}
            />
          </View>
        )}

        {/* Prev */}
        <Pressable
          onPress={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            width: 32,
            height: 32,
            borderRadius: theme.radius.sm,
            borderWidth: 1,
            borderColor: currentPage === 1 ? theme.colors.border : theme.colors.primary,
            justifyContent: 'center',
            alignItems: 'center',
            opacity: currentPage === 1 ? 0.4 : 1,
          }}
        >
          <Text style={{ color: theme.colors.primary, fontSize: 14, fontFamily: theme.typography.fontFamily }}>‹</Text>
        </Pressable>

        {/* Page selector dropdown */}
        <Dropdown
          value={currentPage}
          options={pageOptions}
          onSelect={onPageChange}
          label="Page"
        />

        <Text style={{ color: theme.colors.textSecondary, fontSize: 12, fontFamily: theme.typography.fontFamily }}>
          of {totalPages}
        </Text>

        {/* Next */}
        <Pressable
          onPress={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{
            width: 32,
            height: 32,
            borderRadius: theme.radius.sm,
            borderWidth: 1,
            borderColor: currentPage === totalPages ? theme.colors.border : theme.colors.primary,
            justifyContent: 'center',
            alignItems: 'center',
            opacity: currentPage === totalPages ? 0.4 : 1,
          }}
        >
          <Text style={{ color: theme.colors.primary, fontSize: 14, fontFamily: theme.typography.fontFamily }}>›</Text>
        </Pressable>
      </View>
    </View>
  );
}
