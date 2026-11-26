import { StyleSheet, View } from 'react-native';

import type { User } from '@/shared/api/types';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { Badge } from '@/shared/components/ui/badge';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Spacing } from '@/shared/constants/theme';
import { formatDateID } from '@/shared/utils/format';

function getInitials(name?: string): string {
  if (!name) return 'CF';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

interface ProfileHeroCardProps {
  user: User | null;
  loading: boolean;
}

export function ProfileHeroCard({ user, loading }: ProfileHeroCardProps) {
  const initials = getInitials(user?.name);

  return (
    <GlassCard variant="hero">
      {loading && !user ? (
        <View style={styles.heroRow}>
          <Skeleton width={56} height={56} borderRadius={28} />
          <View style={styles.skeletonInfo}>
            <Skeleton width={160} height={20} />
            <Skeleton width={200} height={14} />
          </View>
        </View>
      ) : (
        <View style={styles.heroRow}>
          <View style={styles.avatar}>
            <ThemedText style={styles.avatarText}>{initials}</ThemedText>
          </View>
          <View style={styles.heroInfo}>
            <ThemedText numberOfLines={1} style={styles.heroName}>
              {user?.name ?? 'Pengguna'}
            </ThemedText>
            <ThemedText numberOfLines={1} style={styles.heroEmail}>
              {user?.email ?? '-'}
            </ThemedText>
            <View style={styles.heroBadges}>
              <Badge label={user?.timezone ?? 'Asia/Jakarta'} variant="inverted" />
              {user?.created_at && (
                <ThemedText style={styles.joinedText}>
                  Bergabung {formatDateID(user.created_at)}
                </ThemedText>
              )}
            </View>
          </View>
        </View>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  skeletonInfo: {
    flex: 1,
    gap: Spacing.two,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  heroInfo: {
    flex: 1,
    gap: 4,
  },
  heroName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  heroEmail: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 13,
  },
  heroBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: 4,
  },
  joinedText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
  },
});
