import { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, ChevronRight, Package, Star, Tag } from 'lucide-react-native';
import api from '@/services/api';

interface AppNotification {
  id: string;
  type: 'order_update' | 'promotion' | 'new_restaurant' | 'review_reminder';
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  return `Il y a ${Math.floor(hours / 24)} j`;
}

const typeIcon = {
  order_update: <Package size={20} color="#2563EB" />,
  promotion: <Tag size={20} color="#16A34A" />,
  new_restaurant: <Bell size={20} color="#F59E0B" />,
  review_reminder: <Star size={20} color="#EF4444" />,
};

const typeBg = {
  order_update: '#DBEAFE',
  promotion: '#DCFCE7',
  new_restaurant: '#FEF9C3',
  review_reminder: '#FEE2E2',
};

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        {notifications.some(n => !n.isRead) && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>
              {notifications.filter(n => !n.isRead).length}
            </Text>
          </View>
        )}
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : notifications.length === 0 ? (
          <View style={styles.centered}>
            <Bell size={48} color="#ccc" />
            <Text style={styles.emptyText}>Aucune notification</Text>
          </View>
        ) : (
          notifications.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.card, !item.isRead && styles.cardUnread]}
            >
              <View style={[styles.iconContainer, { backgroundColor: typeBg[item.type] ?? '#f5f5f5' }]}>
                {typeIcon[item.type] ?? <Bell size={20} color="#666" />}
              </View>
              <View style={styles.cardContent}>
                <Text style={[styles.cardTitle, !item.isRead && styles.cardTitleUnread]}>
                  {item.title}
                </Text>
                <Text style={styles.cardBody} numberOfLines={2}>{item.body}</Text>
                <Text style={styles.cardTime}>{timeAgo(item.createdAt)}</Text>
              </View>
              <ChevronRight size={16} color="#ccc" />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: { fontSize: 24, fontWeight: 'bold' },
  unreadBadge: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  content: { flex: 1, padding: 16 },
  centered: { paddingVertical: 80, alignItems: 'center', gap: 12 },
  emptyText: { fontSize: 16, color: '#999' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  cardUnread: { borderLeftWidth: 3, borderLeftColor: '#2563EB' },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: { flex: 1, gap: 3 },
  cardTitle: { fontSize: 14, fontWeight: '500', color: '#333' },
  cardTitleUnread: { fontWeight: '700', color: '#1F2937' },
  cardBody: { fontSize: 13, color: '#666', lineHeight: 18 },
  cardTime: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
});
