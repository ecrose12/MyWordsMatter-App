// Weekly Chore List: one chore per day, Monday to Sunday, with a picture,
// a description, Speak, and a Done checkbox. Saved the same way as the
// other schedules (each day holds one item), exactly like the website.

import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Checkbox } from '@/components/checkbox';
import { PrimaryButton } from '@/components/form';
import { PecSlot } from '@/components/pec-slot';
import { SaveTargetPicker } from '@/components/save-target-picker';
import { SpeakButton } from '@/components/speak-button';
import { Notice } from '@/components/templates/notice';
import { PrintButtons } from '@/components/templates/print-buttons';
import { TemplateCard } from '@/components/templates/shared';
import { useSchedule } from '@/components/templates/use-schedule';
import { Fonts } from '@/constants/colors';
import { Category } from '@/constants/categories';
import { useTheme } from '@/context/theme';
import { cardImage, escapeHtml, page } from '@/lib/print';
import { newId, ScheduleData, ScheduleItem } from '@/lib/schedules';

const DEFAULT_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function blankDayItem(): ScheduleItem {
  return { id: newId(), card: null, text: '', completed: false };
}

export function WeeklyChoreTemplate({ category }: { category: Category }) {
  const { colors } = useTheme();
  const days = category.scheduleRows ?? DEFAULT_DAYS;
  const makeBlank = (): ScheduleData => Object.fromEntries(days.map((d) => [d, [blankDayItem()]]));

  const s = useSchedule(category.id, makeBlank);

  function printHtml() {
    const rowsHtml = days
      .map((day) => {
        const item = s.data[day]?.[0];
        return `<tr><td><b>${escapeHtml(day)}</b></td><td style="display:flex;align-items:center;gap:10px">${cardImage(item?.card ?? null, 60)}<span>${escapeHtml(item?.text ?? '')}</span></td><td><span class="box"></span></td></tr>`;
      })
      .join('');
    return page(
      category.name,
      `<h1>${escapeHtml(category.name)}</h1><table><tr><th style="width:110px">Day</th><th>To Do</th><th style="width:60px">Done</th></tr>${rowsHtml}</table>`,
    );
  }

  if (s.status === 'loading') {
    return <Text style={[styles.loading, { color: colors.textSecondary }]}>Loading…</Text>;
  }

  return (
    <TemplateCard title={category.name} maxWidth={720}>
      {s.status === 'error' && (
        <Notice kind="error" text="Something went wrong with this chore list. Please try again." />
      )}
      {s.isReadOnly && (
        <Notice text="This chore list was set up by a parent. You can check off chores as you go." />
      )}
      {s.isGuestBuilding && (
        <Notice
          text={
            s.hasFamily
              ? "This device isn't paired, so changes here won't be saved."
              : "You're not signed in — this chore list won't be saved and will clear when you leave this page."
          }
        />
      )}

      <View style={[styles.headerRow, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerText, styles.dayCol, { color: colors.text }]}>Day</Text>
        <Text style={[styles.headerText, styles.todoCol, { color: colors.text }]}>To Do</Text>
        <Text style={[styles.headerText, { color: colors.text }]}>Done</Text>
      </View>

      {days.map((day) => {
        const item = s.data[day]?.[0] ?? blankDayItem();
        return (
          <View key={day} style={[styles.row, { borderBottomColor: colors.borderSubtle }]}>
            <Text style={[styles.day, styles.dayCol, { color: colors.text }]}>{day}</Text>

            <View style={[styles.todoCol, styles.todo]}>
              <PecSlot
                label={item.text || 'Chore'}
                value={item.card}
                size="small"
                readOnly={!s.canEdit}
                onChange={(card) => s.setRow(day, () => [{ ...item, card }])}
              />
              <View style={styles.textArea}>
                {s.canEdit ? (
                  <TextInput
                    value={item.text}
                    onChangeText={(text) => s.setRow(day, () => [{ ...item, text }])}
                    placeholder="Describe the chore"
                    placeholderTextColor={colors.textMuted}
                    accessibilityLabel={`Chore description for ${day}`}
                    style={[styles.input, { color: colors.text, borderColor: colors.borderSubtle }]}
                    multiline
                  />
                ) : (
                  <Text style={[styles.text, { color: colors.text }]}>{item.text}</Text>
                )}
                {item.text ? <SpeakButton text={item.text} /> : null}
              </View>
            </View>

            <Checkbox
              checked={item.completed}
              onChange={(checked) => s.toggleComplete(day, item.id, checked)}
              accessibilityLabel={`Mark ${day}'s chore as ${item.completed ? 'not done' : 'done'}`}
            />
          </View>
        );
      })}

      {s.isParent && (
        <>
          <SaveTargetPicker value={s.saveTarget} onChange={s.setSaveTarget} />
          <PrimaryButton
            label={s.status === 'saving' ? 'Saving…' : s.status === 'saved' ? 'Saved ✓' : 'Save Chore List'}
            onPress={s.save}
            disabled={s.status === 'saving'}
          />
        </>
      )}
      <PrintButtons makeHtml={printHtml} title={category.name} />
    </TemplateCard>
  );
}

const styles = StyleSheet.create({
  loading: { fontFamily: Fonts.regular, fontSize: 16, marginTop: 24 },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingBottom: 8, borderBottomWidth: 2, gap: 8 },
  headerText: { fontFamily: Fonts.extraBold, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, gap: 8 },
  dayCol: { width: 64 },
  todoCol: { flex: 1 },
  day: { fontFamily: Fonts.bold, fontSize: 14 },
  todo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  textArea: { flex: 1, gap: 6, alignItems: 'flex-start' },
  input: {
    alignSelf: 'stretch',
    minHeight: 44,
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontFamily: Fonts.medium,
    fontSize: 15,
  },
  text: { fontFamily: Fonts.semiBold, fontSize: 16 },
});
