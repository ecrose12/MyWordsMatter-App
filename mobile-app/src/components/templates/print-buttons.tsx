// The Print and Download PDF buttons at the bottom of the schedule,
// chore list and emergency screens.

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Message, SecondaryButton } from '@/components/form';
import { downloadPdf, printPage } from '@/lib/print';

export function PrintButtons({ makeHtml, title }: { makeHtml: () => string; title: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action: 'print' | 'download') {
    setBusy(true);
    setError('');
    try {
      const html = makeHtml();
      if (action === 'print') await printPage(html);
      else await downloadPdf(html, title);
    } catch {
      setError("Couldn't make the printout. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.row}>
      <View style={styles.button}>
        <SecondaryButton label="Print" onPress={() => run('print')} disabled={busy} />
      </View>
      <View style={styles.button}>
        <SecondaryButton label="Download PDF" onPress={() => run('download')} disabled={busy} />
      </View>
      {error ? <Message kind="error" text={error} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 },
  button: { flexGrow: 1, minWidth: 140 },
});
