import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { io, Socket } from 'socket.io-client';
import { getAllVisits, Visit } from '../api/visits.api';
import { Colors } from '../constants/colors';
import { useLocation } from '../hooks/useLocation';

const STATUS_PIN_COLORS: Record<string, string> = {
  AGREED: Colors.AGREED,
  FOLLOW_UP: Colors.FOLLOW_UP,
  DECLINED: Colors.DECLINED,
};

const STATUS_LABELS: Record<string, string> = {
  AGREED: 'Agreed',
  FOLLOW_UP: 'Follow Up',
  DECLINED: 'Declined',
};

const STATUS_BG: Record<string, string> = {
  AGREED: Colors.AGREED_BG,
  FOLLOW_UP: Colors.FOLLOW_UP_BG,
  DECLINED: Colors.DECLINED_BG,
};

export const MapScreen = () => {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Visit | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const location = useLocation();

  useEffect(() => {
    const fetchVisits = async () => {
      try {
        const data = await getAllVisits();
        setVisits(data);
      } catch (err) {
        console.error('Failed to fetch visits', err);
      } finally {
        setLoading(false);
      }
    };
    fetchVisits();

    socketRef.current = io('http://192.168.137.131:3000/visits', {
      transports: ['websocket'],
    });

    socketRef.current.on('new_visit', (visit: Visit) => {
      setVisits((prev) => {
        const exists = prev.find((v) => v.id === visit.id);
        if (exists) return prev;
        return [visit, ...prev];
      });
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const formatTime = (iso: string | null) => {
    if (!iso) return 'N/A';
    return new Date(iso).toLocaleString();
  };

  const initialRegion = location.latitude
    ? {
        latitude: location.latitude,
        longitude: location.longitude!,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }
    : {
        latitude: 6.9271,
        longitude: 79.8612,
        latitudeDelta: 0.5,
        longitudeDelta: 0.5,
      };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading visits map...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Sales Activity Map</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{visits.length} visits</Text>
        </View>
      </View>

      <MapView
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton
      >
        {visits.map((visit) => (
          <Marker
            key={visit.id}
            coordinate={{
              latitude: Number(visit.latitude),
              longitude: Number(visit.longitude),
            }}
            pinColor={STATUS_PIN_COLORS[visit.status] || '#888'}
            onPress={() => setSelected(visit)}
            title={visit.salesperson?.name}
            description={STATUS_LABELS[visit.status]}
          />
        ))}
      </MapView>

      <View style={styles.legend}>
        {Object.keys(STATUS_LABELS).map((s) => (
          <View key={s} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: STATUS_PIN_COLORS[s] }]} />
            <Text style={styles.legendText}>{STATUS_LABELS[s]}</Text>
          </View>
        ))}
      </View>

      <Modal
        visible={!!selected}
        transparent
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        <TouchableOpacity style={styles.overlay} onPress={() => setSelected(null)} activeOpacity={1}>
          <View style={styles.sheet}>
            {selected && (
              <>
                <View style={styles.sheetHandle} />
                <View style={[styles.statusBadge, { backgroundColor: STATUS_BG[selected.status] }]}>
                  <Text style={[styles.statusText, { color: STATUS_PIN_COLORS[selected.status] }]}>
                    {STATUS_LABELS[selected.status]}
                  </Text>
                </View>
                <Text style={styles.salesName}>{selected.salesperson?.name}</Text>
                <Text style={styles.salesEmail}>{selected.salesperson?.email}</Text>

                <View style={styles.divider} />

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Entry Time</Text>
                  <Text style={styles.infoValue}>{formatTime(selected.entryTime)}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Exit Time</Text>
                  <Text style={styles.infoValue}>{formatTime(selected.exitTime)}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Location</Text>
                  <Text style={styles.infoValue}>
                    {Number(selected.latitude).toFixed(5)}, {Number(selected.longitude).toFixed(5)}
                  </Text>
                </View>
                {selected.notes ? (
                  <View style={styles.notesBox}>
                    <Text style={styles.infoLabel}>Notes</Text>
                    <Text style={styles.notesText}>{selected.notes}</Text>
                  </View>
                ) : null}

                <TouchableOpacity style={styles.closeButton} onPress={() => setSelected(null)}>
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, color: Colors.textLight },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { color: Colors.white, fontSize: 17, fontWeight: '700' },
  countBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  countText: { color: Colors.white, fontSize: 12 },
  map: { flex: 1 },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: Colors.white,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: Colors.textLight },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 36,
  },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginBottom: 16 },
  statusBadge: { alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5, marginBottom: 10 },
  statusText: { fontSize: 13, fontWeight: '700' },
  salesName: { fontSize: 20, fontWeight: '700', color: Colors.text },
  salesEmail: { fontSize: 13, color: Colors.textLight, marginBottom: 12 },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 12 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  infoLabel: { fontSize: 13, color: Colors.textLight, fontWeight: '600' },
  infoValue: { fontSize: 13, color: Colors.text, flex: 1, textAlign: 'right' },
  notesBox: { marginTop: 8 },
  notesText: { fontSize: 14, color: Colors.text, marginTop: 4 },
  closeButton: { marginTop: 20, backgroundColor: Colors.primary, borderRadius: 10, padding: 14, alignItems: 'center' },
  closeButtonText: { color: Colors.white, fontWeight: '700', fontSize: 15 },
});