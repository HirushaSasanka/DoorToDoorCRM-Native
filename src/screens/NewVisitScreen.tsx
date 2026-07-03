import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { createVisit } from '../api/visits.api';
import { useLocation } from '../hooks/useLocation';
import { Colors } from '../constants/colors';

type Status = 'AGREED' | 'FOLLOW_UP' | 'DECLINED';

const STATUS_OPTIONS: { key: Status; label: string; color: string; bg: string }[] = [
  { key: 'AGREED', label: 'Agreed', color: Colors.AGREED, bg: Colors.AGREED_BG },
  { key: 'FOLLOW_UP', label: 'Follow Up', color: Colors.FOLLOW_UP, bg: Colors.FOLLOW_UP_BG },
  { key: 'DECLINED', label: 'Declined', color: Colors.DECLINED, bg: Colors.DECLINED_BG },
];

export const NewVisitScreen = ({ navigation }: any) => {
  const location = useLocation();
  const [status, setStatus] = useState<Status>('FOLLOW_UP');
  const [entryTime, setEntryTime] = useState(new Date().toISOString());
  const [exitTime, setExitTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (location.loading) {
      Alert.alert('Location', 'Still detecting your location. Please wait.');
      return;
    }
    if (location.error || !location.latitude || !location.longitude) {
      Alert.alert('Location Error', location.error || 'Could not get your location.');
      return;
    }
    setLoading(true);
    try {
      await createVisit({
        latitude: location.latitude,
        longitude: location.longitude,
        entryTime,
        exitTime: exitTime || undefined,
        status,
        notes: notes.trim() || undefined,
      });
      Alert.alert('Success', 'Visit recorded successfully!', [
        { text: 'View Map', onPress: () => navigation.navigate('Map') },
        {
          text: 'New Visit',
          onPress: () => {
            setNotes('');
            setEntryTime(new Date().toISOString());
            setExitTime('');
            setStatus('FOLLOW_UP');
          },
        },
      ]);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to submit visit.';
      Alert.alert('Error', Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Record Visit</Text>
      </View>

      <View style={styles.locationCard}>
        {location.loading ? (
          <View style={styles.locRow}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={styles.locText}>Detecting location...</Text>
          </View>
        ) : location.error ? (
          <Text style={styles.locError}>{location.error}</Text>
        ) : (
          <View>
            <Text style={styles.locLabel}>Your Current Location</Text>
            <Text style={styles.locCoords}>
              {location.latitude?.toFixed(6)}, {location.longitude?.toFixed(6)}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Visit Status *</Text>
        <View style={styles.statusRow}>
          {STATUS_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={[
                styles.statusBtn,
                { borderColor: opt.color },
                status === opt.key && { backgroundColor: opt.bg },
              ]}
              onPress={() => setStatus(opt.key)}
            >
              <View style={[styles.statusDot, { backgroundColor: opt.color }]} />
              <Text style={[styles.statusBtnText, { color: opt.color }]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Entry Time *</Text>
        <TextInput
          style={styles.input}
          value={entryTime}
          onChangeText={setEntryTime}
          placeholder="ISO date string"
          placeholderTextColor={Colors.textLight}
        />
        <TouchableOpacity
          onPress={() => setEntryTime(new Date().toISOString())}
          style={styles.nowBtn}
        >
          <Text style={styles.nowBtnText}>Set to Now</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Exit Time (optional)</Text>
        <TextInput
          style={styles.input}
          value={exitTime}
          onChangeText={setExitTime}
          placeholder="Leave empty if not yet exited"
          placeholderTextColor={Colors.textLight}
        />
        <TouchableOpacity
          onPress={() => setExitTime(new Date().toISOString())}
          style={styles.nowBtn}
        >
          <Text style={styles.nowBtnText}>Set to Now</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notes</Text>
        <TextInput
          style={[styles.input, styles.notesInput]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Add any remarks or observations..."
          placeholderTextColor={Colors.textLight}
          multiline
          textAlignVertical="top"
        />
      </View>

      <TouchableOpacity
        style={[
          styles.submitBtn,
          (loading || location.loading) && styles.submitBtnDisabled,
        ]}
        onPress={handleSubmit}
        disabled={loading || location.loading}
      >
        {loading ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <Text style={styles.submitBtnText}>Submit Visit</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 40 },
  headerBar: { backgroundColor: Colors.primary, padding: 16, paddingTop: 48 },
  headerTitle: { color: Colors.white, fontSize: 20, fontWeight: '700' },
  locationCard: {
    margin: 16,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  locText: { color: Colors.textLight, fontSize: 14 },
  locError: { color: Colors.DECLINED, fontSize: 14 },
  locLabel: { fontSize: 12, color: Colors.textLight, fontWeight: '600', marginBottom: 4 },
  locCoords: { fontSize: 14, color: Colors.text, fontWeight: '500' },
  section: { marginHorizontal: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 10 },
  statusRow: { flexDirection: 'row', gap: 10 },
  statusBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 2,
    borderRadius: 10,
    padding: 10,
    backgroundColor: Colors.white,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusBtnText: { fontSize: 12, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: Colors.text,
    backgroundColor: Colors.white,
  },
  notesInput: { height: 100 },
  nowBtn: { marginTop: 6, alignSelf: 'flex-end' },
  nowBtnText: { color: Colors.primary, fontSize: 13, fontWeight: '600' },
  submitBtn: {
    margin: 16,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
});
