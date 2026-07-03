import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getMyVisits, Visit } from '../api/visits.api';
import { Colors } from '../constants/colors';

const STATUS_LABELS: Record<string, string> = {
  AGREED: 'Agreed',
  FOLLOW_UP: 'Follow Up',
  DECLINED: 'Declined',
};

const STATUS_COLORS: Record<string, string> = {
  AGREED: Colors.AGREED,
  FOLLOW_UP: Colors.FOLLOW_UP,
  DECLINED: Colors.DECLINED,
};

const STATUS_BG: Record<string, string> = {
  AGREED: Colors.AGREED_BG,
  FOLLOW_UP: Colors.FOLLOW_UP_BG,
  DECLINED: Colors.DECLINED_BG,
};

const VisitCard = ({ visit }: { visit: Visit }) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <View
        style={[
          styles.badge,
          { backgroundColor: STATUS_BG[visit.status] },
        ]}
      >
        <View style={[styles.dot, { backgroundColor: STATUS_COLORS[visit.status] }]} />
        <Text style={[styles.badgeText, { color: STATUS_COLORS[visit.status] }]}>
          {STATUS_LABELS[visit.status]}
        </Text>
      </View>
      <Text style={styles.dateText}>
        {new Date(visit.createdAt).toLocaleDateString()}
      </Text>
    </View>

    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>Entry</Text>
      <Text style={styles.infoValue}>{new Date(visit.entryTime).toLocaleTimeString()}</Text>
    </View>

    {visit.exitTime && (
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Exit</Text>
        <Text style={styles.infoValue}>{new Date(visit.exitTime).toLocaleTimeString()}</Text>
      </View>
    )}

    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>Location</Text>
      <Text style={styles.infoValue}>
        {Number(visit.latitude).toFixed(4)}, {Number(visit.longitude).toFixed(4)}
      </Text>
    </View>

    {visit.notes ? (
      <View style={styles.notesBox}>
        <Text style={styles.notesText} numberOfLines={2}>
          {visit.notes}
        </Text>
      </View>
    ) : null}
  </View>
);

export const MyVisitsScreen = () => {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchVisits = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await getMyVisits();
      setVisits(data);
    } catch (err) {
      console.error('Failed to load visits', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchVisits();
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>My Visits</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{visits.length} records</Text>
        </View>
      </View>

      {visits.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>No visits yet</Text>
          <Text style={styles.emptySubtitle}>
            Your submitted visit reports will appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={visits}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <VisitCard visit={item} />}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchVisits(true)}
              tintColor={Colors.primary}
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 48,
  },
  headerTitle: { color: Colors.white, fontSize: 20, fontWeight: '700' },
  countBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  countText: { color: Colors.white, fontSize: 12 },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  dateText: { fontSize: 12, color: Colors.textLight },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  infoLabel: { fontSize: 13, color: Colors.textLight },
  infoValue: { fontSize: 13, color: Colors.text, fontWeight: '500' },
  notesBox: {
    marginTop: 8,
    padding: 10,
    backgroundColor: Colors.background,
    borderRadius: 8,
  },
  notesText: { fontSize: 13, color: Colors.textLight },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: Colors.textLight, textAlign: 'center' },
});
