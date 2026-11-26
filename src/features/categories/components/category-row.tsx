import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Category } from '@/shared/api/types';
import { CATEGORY_ICONS } from '@/features/categories/components/category-form-modal';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { Badge } from '@/shared/components/ui/badge';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

function resolveIconPair(iconKey?: string) {
  const found = CATEGORY_ICONS.find((item) => item.key === iconKey);
  if (found) {
    return { ios: found.ios, android: found.android };
  }
  return { ios: 'tag.fill', android: 'label' as const };
}

interface CategoryRowProps {
  category: Category;
  showDivider: boolean;
  editable: boolean;
  onEdit?: (cat: Category) => void;
  onDelete?: (cat: Category) => void;
}

export function CategoryRow({
  category,
  showDivider,
  editable,
  onEdit,
  onDelete,
}: CategoryRowProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const iconPair = resolveIconPair(category.icon);
  const isIncome = category.type === 'income';
  const dotColor = category.color || colors.text;

  return (
    <Pressable
      onPress={editable && onEdit ? () => onEdit(category) : undefined}
      style={({ pressed }) => [
        styles.row,
        showDivider && {
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
        },
        editable && pressed && { backgroundColor: colors.backgroundElement },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: colors.backgroundElement }]}>
        <SymbolView
          name={{
            ios: iconPair.ios as never,
            android: iconPair.android,
            web: iconPair.android,
          }}
          size={18}
          tintColor={colors.text}
        />
        <View
          style={[
            styles.colorDot,
            { backgroundColor: dotColor, borderColor: colors.background },
          ]}
        />
      </View>

      <View style={styles.info}>
        <View style={styles.titleWrap}>
          <ThemedText numberOfLines={1} style={[styles.title, { color: colors.text }]}>
            {category.name}
          </ThemedText>
          {category.is_essential && <Badge label="Pokok" variant="neutral" />}
        </View>
        <ThemedText style={[styles.meta, { color: colors.textSecondary }]}>
          {isIncome ? 'Pemasukan' : 'Pengeluaran'}
          {category.is_system ? ' • Bawaan sistem' : ''}
        </ThemedText>
      </View>

      {editable ? (
        <View style={styles.actions}>
          {onEdit && (
            <Pressable
              onPress={() => onEdit(category)}
              hitSlop={8}
              style={[styles.actionBtn, { backgroundColor: colors.backgroundElement }]}
            >
              <SymbolView
                name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                size={15}
                tintColor={colors.text}
              />
            </Pressable>
          )}
          {onDelete && (
            <Pressable
              onPress={() => onDelete(category)}
              hitSlop={8}
              style={[
                styles.actionBtn,
                {
                  backgroundColor:
                    scheme === 'dark' ? 'rgba(248, 113, 113, 0.14)' : 'rgba(239, 68, 68, 0.08)',
                },
              ]}
            >
              <SymbolView
                name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                size={15}
                tintColor={colors.danger}
              />
            </Pressable>
          )}
        </View>
      ) : (
        <Badge label="Sistem" variant="neutral" />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.three,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  colorDot: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    flexShrink: 1,
  },
  meta: {
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  actionBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
