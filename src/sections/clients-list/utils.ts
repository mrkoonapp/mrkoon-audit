import type { LocalizedLabel, ClientAuditItem } from 'src/api/clients-audit';

import { fDate, fDateTime } from 'src/utils/format-time';
import { getLocalizedText } from 'src/utils/format-string';

// ----------------------------------------------------------------------

export function resolveClientTagLabel(
  value: LocalizedLabel | null | undefined,
  lang: string
): string {
  return getLocalizedText(value as any, lang);
}

export function resolveClientPrimaryInterest(
  row: Pick<ClientAuditItem, 'main_tag' | 'tags' | 'category_fallback'>,
  lang: string
): { label: string; extraLabels: string[]; isFallback: boolean } | null {
  if (row.main_tag) {
    const label = resolveClientTagLabel(row.main_tag.name, lang);
    const extraLabels = (row.tags ?? [])
      .filter((tag) => tag.id !== row.main_tag?.id)
      .map((tag) => resolveClientTagLabel(tag.name, lang))
      .filter(Boolean);

    if (label) {
      return { label, extraLabels, isFallback: false };
    }
  }

  if (row.category_fallback) {
    const label = resolveClientTagLabel(row.category_fallback.name, lang);
    if (label) {
      return { label, extraLabels: [], isFallback: true };
    }
  }

  return null;
}

export function formatClientDateCell(
  dateStr: string | null | undefined
): { date: string; fullDateTime: string } | null {
  if (!dateStr) return null;

  const formattedDate = fDate(dateStr);
  if (formattedDate === 'Invalid date') return null;

  const hasTime = dateStr.includes(' ') || dateStr.includes('T');
  const fullDateTime = hasTime ? fDateTime(dateStr) : formattedDate;

  return {
    date: formattedDate,
    fullDateTime: fullDateTime === 'Invalid date' ? formattedDate : fullDateTime,
  };
}
