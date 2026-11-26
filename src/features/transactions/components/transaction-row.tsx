import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Category, Transaction } from '@/shared/api/types';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { formatDateID, formatIDR, formatPaymentMethod } from '@/shared/utils/format';

interface TransactionRowProps {
  transaction: Transaction;
  category?: Category;
  showDivider?: boolean;
  onPress: () => void;
  onDelete?: () => void;
}

export function TransactionRow({
  transaction,
  category,
  showDivider = false,
  onPress,
  onDelete,
}: TransactionRowProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const title = transaction.merchant || transaction.description || category?.name || 'Transaksi';
  const isIncome = transaction.type === 'income';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        showDivider && {
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
        },
        pressed && { backgroundColor: colors.backgroundElement },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: colors.backgroundElement }]}>
        <SymbolView
          name={{
            ios: isIncome ? 'arrow.down.left' : 'arrow.up.right',
            android: isIncome ? 'south_west' : 'north_east',
            web: isIncome ? 'arrow_downward' : 'arrow_upward',
          }}
          size={16}
          tintColor={isIncome ? colors.success : colors.text}
        />
      </View>

      <View style={styles.info}>
        <ThemedText numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {title}
        </ThemedText>
        <ThemedText numberOfLines={1} style={[styles.meta, { color: colors.textSecondary }]}>
          {category?.name ? `${category.name} • ` : ''}
          {formatDateID(transaction.occurred_at)} • {formatPaymentMethod(transaction.payment_method)}
        </ThemedText>
      </View>

      <View style={onDelete ? styles.rightColumn : undefined}>
        <ThemedText style={[styles.amount, { color: isIncome ? colors.success : colors.text }]}>
          {formatIDR(transaction.amount, { type: transaction.type })}
        </ThemedText>
        {onDelete && (
          <Pressable onPress={onDelete} hitSlop={10} style={styles.deleteBtn}>
            <SymbolView
              name={{ ios: 'trash', android: 'delete', web: 'delete' }}
              size={14}
              tintColor={colors.textSecondary}
            />
          </Pressable>
        )}
      </View>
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
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  meta: {
    fontSize: 12,
  },
  rightColumn: {
    alignItems: 'flex-end',
    gap: 4,
  },
  amount: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  deleteBtn: {
    padding: 2,
  },
});
