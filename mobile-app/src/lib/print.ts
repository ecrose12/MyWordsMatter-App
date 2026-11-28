// Print / Download for schedules, chore lists and emergency cards.
//   Print    — opens the phone's print screen (AirPrint on iPhone, the
//              Android print service). Both also offer "Save as PDF".
//   Download — makes a PDF and opens the share sheet, so it can be saved to
//              Files, emailed, or sent in a message.
// The printout is a clean black-and-white page, like the website's print styles.

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { PictureCard } from '@/lib/picture-cards';

export function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function cardImage(card: PictureCard | null, size = 72) {
  if (!card?.imageUrl) return `<div class="pic empty" style="width:${size}px;height:${size}px"></div>`;
  return `<img class="pic" src="${escapeHtml(card.imageUrl)}" alt="${escapeHtml(card.name)}" style="width:${size}px;height:${size}px" />`;
}

// Wraps the content in a full page with simple print styles.
export function page(title: string, body: string) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: -apple-system, Roboto, Helvetica, Arial, sans-serif; color: #000; margin: 24px; }
  h1 { text-align: center; text-transform: uppercase; font-size: 28px; margin: 0 0 20px; }
  h2 { font-size: 20px; border-bottom: 2px solid #000; padding-bottom: 4px; margin: 20px 0 8px; }
  table { width: 100%; border-collapse: collapse; }
  td, th { border: 2px solid #000; padding: 8px; vertical-align: middle; text-align: left; font-size: 16px; }
  th { background: #eee; }
  .pic { object-fit: contain; display: block; }
  .pic.empty { border: 2px dashed #999; }
  .box { width: 28px; height: 28px; border: 3px solid #000; display: inline-block; }
  .phrases { display: flex; flex-wrap: wrap; gap: 12px; }
  .phrase { width: 150px; border: 2px solid #000; border-radius: 10px; padding: 8px; text-align: center; font-weight: 700; }
  .phrase .pic { margin: 0 auto 6px; }
  dl { margin: 0; } dt { font-weight: 700; margin-top: 8px; } dd { margin: 0; font-size: 18px; }
  section { page-break-inside: avoid; }
  .footer { margin-top: 24px; font-size: 12px; color: #444; text-align: center; }
</style></head>
<body>${body}<p class="footer">Made with My Words Matter · mywordsmatter.app</p></body></html>`;
}

export async function printPage(html: string) {
  await Print.printAsync({ html });
}

export async function downloadPdf(html: string, title: string) {
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title });
  } else {
    // No share sheet (rare): fall back to the print screen, which can save a PDF.
    await Print.printAsync({ uri });
  }
}
