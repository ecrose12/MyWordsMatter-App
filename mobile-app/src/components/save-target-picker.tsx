// "Save this for:" — lets a parent save a schedule for everyone in the family,
// or for one paired device only. Hidden when there are no paired devices.
// Same as the website's SaveTargetPicker.

import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Fonts } from '@/constants/colors';
import { useTheme } from '@/context/theme';
import { FamilyDevice, loadFamilyDevices } from '@/lib/schedules';

export function SaveTargetPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (deviceId: string | null) => void;
}) {
  const { colors } = useTheme();
  const [devices, setDevices] = useState<FamilyDevice[]>([]);

  useEffect(() => {
    loadFamilyDevices()
      .then(setDevices)
      .catch(() => setDevices([]));
  }, []);

  if (devices.length === 0) return null;

  const options = [{ id: null as string | null, label: 'Everyone (shared)' }].concat(
    devices.map((d) => ({ id: d.id, label: d.device_name || 'Unnamed device' })),
  );

  return (
    <View style={styles.group} accessibilityRole="radiogroup">
      <Text style={[styles.legend, { color: colors.text }]}>Save this for:</Text>
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <Pressable
            key={option.id ?? 'everyone'}
            onPress={() => onChange(option.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            style={styles.option}>
            <View style={[styles.circle, { borderColor: colors.accentStrong }]}>
              {selected && <View style={[styles.dot, { backgroundColor: colors.accentStrong }]} />}
            </View>
            <Text style={[styles.label, { color: colors.text }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: 16, gap: 4 },
  legend: { fontFamily: Fonts.bold, fontSize: 16, marginBottom: 4 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  circle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 11, height: 11, borderRadius: 6 },
  label: { fontFamily: Fonts.medium, fontSize: 16 },
});
