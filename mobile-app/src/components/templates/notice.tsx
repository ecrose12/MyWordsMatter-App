// The boxed notes at the top of the schedule screens, like the website's
// "This schedule was set up by a parent..." message.

import { StyleSheet, Text } from 'react-native';

import { Fonts } from '@/constants/colors';
import { useTheme } from '@/context/theme';

export function Notice({ text, kind = 'status' }: { text: string; kind?: 'status' | 'error' }) {
  const { colors } = useTheme();
  return (
    <Text
      accessibilityRole={kind === 'error' ? 'alert' : 'text'}
      accessibilityLiveRegion="polite"
      style={[
        styles.notice,
        {
          color: kind === 'error' ? colors.error : colors.text,
          borderColor: kind === 'error' ? colors.error : colors.borderSubtle,
          backgroundColor: colors.bgAccent,
        },
      ]}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  notice: {
    fontFamily: Fonts.medium,
    fontSize: 15,
    lineHeight: 22,
    borderWidth: 2,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
});
