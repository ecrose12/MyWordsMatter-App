// "In An Emergency": quick phrases anyone can tap to speak (like "I need help"
// or "I am lost"), plus optional Basic Information, Medical ID and Emergency
// Contact sections. Only a logged-in parent can edit; they choose which
// sections show. Same wording and saved format as the website.

import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';

import { Checkbox } from '@/components/checkbox';
import { PrimaryButton } from '@/components/form';
import { PecSlot } from '@/components/pec-slot';
import { SaveTargetPicker } from '@/components/save-target-picker';
import { SpeakButton } from '@/components/speak-button';
import { Notice } from '@/components/templates/notice';
import { PrintButtons } from '@/components/templates/print-buttons';
import { OutlineButton, TemplateCard } from '@/components/templates/shared';
import { SmallButton } from '@/components/templates/small-button';
import { Fonts } from '@/constants/colors';
import { Category } from '@/constants/categories';
import { useAuth } from '@/context/auth';
import { useTheme } from '@/context/theme';
import { apiJson } from '@/lib/api';
import { PictureCard } from '@/lib/picture-cards';
import { cardImage, escapeHtml, page } from '@/lib/print';
import { newId } from '@/lib/schedules';

type Phrase = { id: string; text: string; card: PictureCard | null };
type Info = Record<string, string>;

type EmergencyData = {
  hasFamily: boolean;
  presetCards: Phrase[];
  basicInfo: Info;
  medicalId: Info;
  emergencyContact: Info;
  showBasicInfo: boolean;
  showMedicalId: boolean;
  showEmergencyContact: boolean;
};

const BASIC_INFO_FIELDS = [
  { key: 'name', label: 'Full Name' },
  { key: 'age', label: 'Age / Date of Birth' },
  { key: 'condition', label: 'Diagnosis / Condition' },
];
const MEDICAL_ID_FIELDS = [
  { key: 'allergies', label: 'Allergies' },
  { key: 'medications', label: 'Medications' },
  { key: 'conditions', label: 'Medical Conditions' },
  { key: 'bloodType', label: 'Blood Type' },
];
const EMERGENCY_CONTACT_FIELDS = [
  { key: 'name', label: 'Contact Name' },
  { key: 'relationship', label: 'Relationship' },
  { key: 'phone', label: 'Phone Number' },
];

type Status = 'loading' | 'ready' | 'saving' | 'saved' | 'error';

export function EmergencyTemplate({ category }: { category: Category }) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const { loading: authLoading, mode } = useAuth();
  const isParent = mode === 'parent';

  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [basicInfo, setBasicInfo] = useState<Info>({});
  const [medicalId, setMedicalId] = useState<Info>({});
  const [contact, setContact] = useState<Info>({});
  const [showBasicInfo, setShowBasicInfo] = useState(false);
  const [showMedicalId, setShowMedicalId] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [hasFamily, setHasFamily] = useState(false);
  const [status, setStatus] = useState<Status>('loading');
  const [editing, setEditing] = useState(false);
  const [saveTarget, setSaveTarget] = useState<string | null>(null);
  // How tall each phrase square's content is (picture, words, buttons), so every
  // square can be made the same height as the tallest one.
  const [contentHeights, setContentHeights] = useState<Record<string, number>>({});

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    setStatus('loading');
    setEditing(false);
    apiJson<EmergencyData>('/api/emergency')
      .then((r) => {
        if (cancelled) return;
        setHasFamily(!!r.hasFamily);
        setPhrases(r.presetCards || []);
        setBasicInfo(r.basicInfo || {});
        setMedicalId(r.medicalId || {});
        setContact(r.emergencyContact || {});
        setShowBasicInfo(!!r.showBasicInfo);
        setShowMedicalId(!!r.showMedicalId);
        setShowContact(!!r.showEmergencyContact);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [authLoading, mode]);

  function updatePhrase(id: string, patch: Partial<Phrase>) {
    setPhrases((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  async function saveAll() {
    setStatus('saving');
    try {
      await apiJson('/api/emergency', {
        body: {
          presetCards: phrases,
          basicInfo,
          medicalId,
          emergencyContact: contact,
          showBasicInfo,
          showMedicalId,
          showEmergencyContact: showContact,
          device_id: saveTarget,
        },
      });
      setHasFamily(true);
      setStatus('saved');
      setEditing(false);
    } catch {
      setStatus('error');
    }
  }

  if (status === 'loading') {
    return <Text style={[styles.loading, { color: colors.textSecondary }]}>Loading…</Text>;
  }

  const hasContent = (info: Info) => Object.values(info).some((v) => v && v.trim());
  const perRow = width >= 700 ? 4 : 2;

  // Every phrase square is as tall as the tallest one, so they all match.
  // Re-measured whenever phrases are added, removed or edited.
  const tallestContent = Math.max(0, ...phrases.map((p) => contentHeights[p.id] || 0));
  const squareMinHeight =
    tallestContent > 0 ? tallestContent + PHRASE_PADDING * 2 + PHRASE_BORDER * 2 : undefined;

  function rememberHeight(id: string, height: number) {
    const rounded = Math.ceil(height);
    setContentHeights((prev) => (prev[id] === rounded ? prev : { ...prev, [id]: rounded }));
  }

  // Prints what a viewer would see: the phrases, plus the sections set to show.
  function printHtml() {
    const infoHtml = (title: string, fields: { key: string; label: string }[], values: Info, shown: boolean) =>
      shown && hasContent(values)
        ? `<section><h2>${escapeHtml(title)}</h2><dl>${fields
            .map((f) => `<dt>${escapeHtml(f.label)}</dt><dd>${escapeHtml(values[f.key] || '—')}</dd>`)
            .join('')}</dl></section>`
        : '';
    const phrasesHtml = phrases
      .map((p) => `<div class="phrase">${cardImage(p.card, 96)}${escapeHtml(p.text)}</div>`)
      .join('');
    return page(
      category.name,
      `<h1>${escapeHtml(category.name)}</h1>
       <section><h2>Quick Phrases</h2><div class="phrases">${phrasesHtml}</div></section>
       ${infoHtml('Basic Information', BASIC_INFO_FIELDS, basicInfo, showBasicInfo)}
       ${infoHtml('Medical ID', MEDICAL_ID_FIELDS, medicalId, showMedicalId)}
       ${infoHtml('Emergency Contact', EMERGENCY_CONTACT_FIELDS, contact, showContact)}`,
    );
  }

  return (
    <TemplateCard title={category.name} maxWidth={900}>
      {status === 'error' && <Notice kind="error" text="Something went wrong loading this page. Please try again." />}
      {isParent && !hasFamily && (
        <Notice text="Sign in and save to keep this information available across devices." />
      )}

      {/* Quick Phrases — always visible to everyone */}
      <Text style={[styles.sectionTitle, { color: colors.error }]} accessibilityRole="header">
        Quick Phrases
      </Text>
      <View style={styles.grid}>
        {phrases.map((item) => (
          <View key={item.id} style={{ width: `${100 / perRow}%`, padding: 6 }}>
            <View style={[styles.phrase, { borderColor: colors.border, minHeight: squareMinHeight }]}>
              <View
                style={styles.phraseContent}
                onLayout={(e) => rememberHeight(item.id, e.nativeEvent.layout.height)}>
                <PecSlot
                  label={item.text}
                  value={item.card}
                  size="small"
                  readOnly={!editing}
                  onChange={(card) => updatePhrase(item.id, { card })}
                />
                {editing ? (
                  <TextInput
                    value={item.text}
                    onChangeText={(text) => updatePhrase(item.id, { text })}
                    accessibilityLabel="Phrase text"
                    style={[styles.input, { color: colors.text, borderColor: colors.borderSubtle }]}
                    multiline
                  />
                ) : (
                  <Text style={[styles.phraseText, { color: colors.text }]}>{item.text}</Text>
                )}
                <View style={styles.phraseActions}>
                  <SpeakButton text={item.text} />
                  {editing && (
                    <SmallButton
                      label="×"
                      accessibilityLabel={`Remove phrase "${item.text}"`}
                      onPress={() => setPhrases((prev) => prev.filter((p) => p.id !== item.id))}
                    />
                  )}
                </View>
              </View>
            </View>
          </View>
        ))}
      </View>
      {editing && (
        <OutlineButton
          label="+ Add Phrase"
          onPress={() => setPhrases((prev) => [...prev, { id: newId(), text: 'New phrase', card: null }])}
        />
      )}

      <InfoSection
        title="Basic Information"
        fields={BASIC_INFO_FIELDS}
        values={basicInfo}
        onChange={setBasicInfo}
        shown={showBasicInfo}
        onShownChange={setShowBasicInfo}
        editing={editing}
        visible={editing || (showBasicInfo && hasContent(basicInfo))}
      />
      <InfoSection
        title="Medical ID"
        fields={MEDICAL_ID_FIELDS}
        values={medicalId}
        onChange={setMedicalId}
        shown={showMedicalId}
        onShownChange={setShowMedicalId}
        editing={editing}
        visible={editing || (showMedicalId && hasContent(medicalId))}
      />
      <InfoSection
        title="Emergency Contact"
        fields={EMERGENCY_CONTACT_FIELDS}
        values={contact}
        onChange={setContact}
        shown={showContact}
        onShownChange={setShowContact}
        editing={editing}
        visible={editing || (showContact && hasContent(contact))}
      />

      {isParent && !editing && <PrimaryButton label="Edit" onPress={() => setEditing(true)} />}
      {isParent && editing && (
        <>
          <SaveTargetPicker value={saveTarget} onChange={setSaveTarget} />
          <PrimaryButton
            label={status === 'saving' ? 'Saving…' : status === 'saved' ? 'Saved ✓' : 'Save'}
            onPress={saveAll}
            disabled={status === 'saving'}
          />
        </>
      )}
      {!editing && <PrintButtons makeHtml={printHtml} title={category.name} />}
    </TemplateCard>
  );
}

function InfoSection({
  title,
  fields,
  values,
  onChange,
  shown,
  onShownChange,
  editing,
  visible,
}: {
  title: string;
  fields: { key: string; label: string }[];
  values: Info;
  onChange: (next: Info) => void;
  shown: boolean;
  onShownChange: (shown: boolean) => void;
  editing: boolean;
  visible: boolean;
}) {
  const { colors } = useTheme();
  if (!visible) return null;
  return (
    <View style={[styles.section, { borderTopColor: colors.border }]}>
      <Text style={[styles.sectionTitle, { color: colors.text }]} accessibilityRole="header">
        {title}
      </Text>
      {editing && (
        <View style={styles.toggle}>
          <Checkbox checked={shown} onChange={onShownChange} accessibilityLabel={`Show the ${title} section`} />
          <Text style={[styles.toggleText, { color: colors.text }]}>Show this section</Text>
        </View>
      )}
      {fields.map((field) => (
        <View key={field.key} style={styles.field}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{field.label}</Text>
          {editing ? (
            <TextInput
              value={values[field.key] || ''}
              onChangeText={(text) => onChange({ ...values, [field.key]: text })}
              accessibilityLabel={field.label}
              style={[styles.input, { color: colors.text, borderColor: colors.borderSubtle }]}
            />
          ) : (
            <Text style={[styles.fieldValue, { color: colors.text }]} selectable>
              {values[field.key] || '—'}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

const PHRASE_BORDER = 2;
const PHRASE_PADDING = 10;

const styles = StyleSheet.create({
  loading: { fontFamily: Fonts.regular, fontSize: 16, marginTop: 24 },
  sectionTitle: { fontFamily: Fonts.extraBold, fontSize: 20, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  phrase: {
    borderWidth: PHRASE_BORDER,
    borderRadius: 12,
    padding: PHRASE_PADDING,
    justifyContent: 'center',
  },
  phraseContent: { alignItems: 'center', gap: 8 },
  phraseText: { fontFamily: Fonts.bold, fontSize: 16, textAlign: 'center' },
  phraseActions: { flexDirection: 'row', gap: 8 },
  section: { marginTop: 24, paddingTop: 16, borderTopWidth: 2 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  toggleText: { fontFamily: Fonts.medium, fontSize: 16 },
  field: { marginBottom: 10 },
  fieldLabel: { fontFamily: Fonts.semiBold, fontSize: 14, marginBottom: 4 },
  fieldValue: { fontFamily: Fonts.medium, fontSize: 17 },
  input: {
    alignSelf: 'stretch',
    minHeight: 44,
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontFamily: Fonts.medium,
    fontSize: 16,
  },
});
