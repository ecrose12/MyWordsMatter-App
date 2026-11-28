// Today's Schedule, Daily Task Checklist and Detailed Daily Chore List.
// Three sections (Morning, Afternoon, Evening), each with rows of
// picture + task name + Speak + checkbox. Parents (and signed-out visitors,
// for right now) can add, remove, rename and reorder rows.
// Same wording and saved format as the website.

import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Checkbox } from '@/components/checkbox';
import { PrimaryButton } from '@/components/form';
import { PecSlot } from '@/components/pec-slot';
import { SaveTargetPicker } from '@/components/save-target-picker';
import { SpeakButton } from '@/components/speak-button';
import { Notice } from '@/components/templates/notice';
import { PrintButtons } from '@/components/templates/print-buttons';
import { OutlineButton, TemplateCard } from '@/components/templates/shared';
import { useSchedule } from '@/components/templates/use-schedule';
import { SmallButton } from '@/components/templates/small-button';
import { Fonts } from '@/constants/colors';
import { Category } from '@/constants/categories';
import { useTheme } from '@/context/theme';
import { cardImage, escapeHtml, page } from '@/lib/print';
import { newId, ScheduleData, ScheduleItem } from '@/lib/schedules';

const DEFAULT_ROWS = ['Morning', 'Afternoon', 'Evening'];
const DEFAULT_ROWS_PER_SECTION = 3;

function blankItem(): ScheduleItem {
  return { id: newId(), card: null, text: 'New Task', completed: false };
}

export function ScheduleTemplate({ category }: { category: Category }) {
  const { colors } = useTheme();
  const rows = category.scheduleRows ?? DEFAULT_ROWS;
  const makeBlank = (): ScheduleData =>
    Object.fromEntries(rows.map((r) => [r, Array.from({ length: DEFAULT_ROWS_PER_SECTION }, blankItem)]));

  const s = useSchedule(category.id, makeBlank);
  const [sectionsToPrint, setSectionsToPrint] = useState<string[]>(rows);

  function printHtml() {
    const body = rows
      .filter((row) => sectionsToPrint.includes(row))
      .map(
        (row) => `<section><h2>${escapeHtml(row)}</h2><table>
          <tr><th style="width:90px">Picture</th><th>Task</th><th style="width:60px">Done</th></tr>
          ${(s.data[row] || [])
            .map(
              (item) =>
                `<tr><td>${cardImage(item.card)}</td><td>${escapeHtml(item.text)}</td><td><span class="box"></span></td></tr>`,
            )
            .join('')}
        </table></section>`,
      )
      .join('');
    return page(category.name, `<h1>${escapeHtml(category.name)}</h1>${body}`);
  }

  if (s.status === 'loading') {
    return <Text style={[styles.loading, { color: colors.textSecondary }]}>Loading…</Text>;
  }

  return (
    <TemplateCard title={category.name} maxWidth={720}>
      {s.status === 'error' && (
        <Notice kind="error" text="Something went wrong with this schedule. Please try again." />
      )}
      {s.isReadOnly && (
        <Notice text="This schedule was set up by a parent. You can check off tasks as you go." />
      )}
      {s.isGuestBuilding && (
        <Notice
          text={
            s.hasFamily
              ? "This device isn't paired, so changes here won't be saved."
              : "You're not signed in — this schedule won't be saved and will clear when you leave this page."
          }
        />
      )}

      {rows.map((row) => {
        const items = s.data[row] || [];
        return (
          <View key={row} style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.text, borderBottomColor: colors.border }]} accessibilityRole="header">
              {row}
            </Text>

            {items.map((item, index) => (
              <View key={item.id} style={[styles.row, { borderBottomColor: colors.borderSubtle }]}>
                {s.canEdit && (
                  <View style={styles.reorder}>
                    <SmallButton
                      label="↑"
                      accessibilityLabel={`Move "${item.text}" earlier in ${row}`}
                      disabled={index === 0}
                      onPress={() =>
                        s.setRow(row, (list) => swap(list, index, index - 1))
                      }
                    />
                    <SmallButton
                      label="↓"
                      accessibilityLabel={`Move "${item.text}" later in ${row}`}
                      disabled={index === items.length - 1}
                      onPress={() =>
                        s.setRow(row, (list) => swap(list, index, index + 1))
                      }
                    />
                  </View>
                )}

                <PecSlot
                  label={item.text || 'Task'}
                  value={item.card}
                  size="small"
                  readOnly={!s.canEdit}
                  onChange={(card) => s.updateItem(row, item.id, { card })}
                />

                <View style={styles.textArea}>
                  {s.canEdit ? (
                    <TextInput
                      value={item.text}
                      onChangeText={(text) => s.updateItem(row, item.id, { text })}
                      accessibilityLabel={`Task name for this row in ${row}`}
                      style={[styles.input, { color: colors.text, borderColor: colors.borderSubtle }]}
                      multiline
                    />
                  ) : (
                    <Text
                      style={[
                        styles.text,
                        { color: colors.text },
                        item.completed && styles.textDone,
                      ]}>
                      {item.text}
                    </Text>
                  )}
                  <View style={styles.actions}>
                    <SpeakButton text={item.text} />
                    <Checkbox
                      checked={item.completed}
                      onChange={(checked) => s.toggleComplete(row, item.id, checked)}
                      accessibilityLabel={`Mark "${item.text}" as ${item.completed ? 'not done' : 'done'}`}
                    />
                    {s.canEdit && (
                      <SmallButton
                        label="×"
                        accessibilityLabel={`Remove this row from ${row}`}
                        onPress={() => s.setRow(row, (list) => list.filter((i) => i.id !== item.id))}
                      />
                    )}
                  </View>
                </View>
              </View>
            ))}

            {s.canEdit && (
              <OutlineButton label="+ Add Row" onPress={() => s.setRow(row, (list) => [...list, blankItem()])} />
            )}
          </View>
        );
      })}

      {/* Sections to print (same as the website) */}
      <Text style={[styles.printLegend, { color: colors.text }]}>Sections to print</Text>
      <View style={styles.printPicker}>
        {rows.map((row) => (
          <View key={row} style={styles.printOption}>
            <Checkbox
              checked={sectionsToPrint.includes(row)}
              onChange={(checked) =>
                setSectionsToPrint((prev) => (checked ? [...prev, row] : prev.filter((r) => r !== row)))
              }
              accessibilityLabel={`Print the ${row} section`}
            />
            <Text style={[styles.printOptionText, { color: colors.text }]}>{row}</Text>
          </View>
        ))}
      </View>

      {s.isParent && (
        <>
          <SaveTargetPicker value={s.saveTarget} onChange={s.setSaveTarget} />
          <PrimaryButton
            label={s.status === 'saving' ? 'Saving…' : s.status === 'saved' ? 'Saved ✓' : 'Save Schedule'}
            onPress={s.save}
            disabled={s.status === 'saving'}
          />
        </>
      )}
      <PrintButtons makeHtml={printHtml} title={category.name} />
    </TemplateCard>
  );
}

function swap<T>(list: T[], a: number, b: number): T[] {
  if (b < 0 || b >= list.length) return list;
  const next = [...list];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

const styles = StyleSheet.create({
  loading: { fontFamily: Fonts.regular, fontSize: 16, marginTop: 24 },
  section: { marginBottom: 24 },
  sectionLabel: {
    fontFamily: Fonts.extraBold,
    fontSize: 20,
    paddingBottom: 6,
    marginBottom: 8,
    borderBottomWidth: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  reorder: { gap: 4 },
  textArea: { flex: 1, gap: 6 },
  input: {
    minHeight: 44,
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontFamily: Fonts.medium,
    fontSize: 16,
  },
  text: { fontFamily: Fonts.semiBold, fontSize: 17 },
  textDone: { textDecorationLine: 'line-through', opacity: 0.7 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  printLegend: { fontFamily: Fonts.bold, fontSize: 16, marginBottom: 8 },
  printPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 8 },
  printOption: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  printOptionText: { fontFamily: Fonts.medium, fontSize: 16 },
});
