import type { TagGroupOption } from 'src/api/tag-analytics';
import type { ClientTagType, LocalizedLabel, ClientAuditItem } from 'src/api/clients-audit';

import { fDate, fDateTime } from 'src/utils/format-time';
import { getLocalizedText } from 'src/utils/format-string';

// ----------------------------------------------------------------------

export type ClientTagTypeGroupKey = 'scrap' | 'stagnant' | 'mrkoonPlus' | 'other';

const TAG_TYPE_SORT_RANK: Record<number, number> = {
  1: 0, // Scrap
  3: 1, // Stagnant
  2: 2, // MrkoonPlus
};

export function getTagTypeGroupKey(type: number | null | undefined): ClientTagTypeGroupKey {
  switch (Number(type)) {
    case 1:
      return 'scrap';
    case 3:
      return 'stagnant';
    case 2:
      return 'mrkoonPlus';
    default:
      return 'other';
  }
}

export function filterAndSortTagGroups(
  tagGroups: TagGroupOption[],
  tagType: ClientTagType | null
): TagGroupOption[] {
  if (tagType !== null) {
    return tagGroups.filter((tag) => Number(tag.type) === tagType);
  }

  return [...tagGroups].sort((a, b) => {
    const rankA = TAG_TYPE_SORT_RANK[Number(a.type)] ?? 3;
    const rankB = TAG_TYPE_SORT_RANK[Number(b.type)] ?? 3;
    return rankA - rankB;
  });
}

export function resolveClientTagLabel(
  value: LocalizedLabel | null | undefined,
  lang: string
): string {
  return getLocalizedText(value as any, lang);
}

export function resolveClientPrimaryInterest(
  row: Pick<ClientAuditItem, 'main_tag' | 'tags' | 'category_fallback'>,
  lang: string
): { label: string; extraLabels: string[]; isFallback: boolean; tagType: number | null } | null {
  if (row.main_tag) {
    const label = resolveClientTagLabel(row.main_tag.name, lang);
    const extraLabels = (row.tags ?? [])
      .filter((tag) => tag.id !== row.main_tag?.id)
      .map((tag) => resolveClientTagLabel(tag.name, lang))
      .filter(Boolean);

    if (label) {
      return {
        label,
        extraLabels,
        isFallback: false,
        tagType: row.main_tag.type ?? null,
      };
    }
  }

  if (row.category_fallback) {
    const label = resolveClientTagLabel(row.category_fallback.name, lang);
    if (label) {
      return { label, extraLabels: [], isFallback: true, tagType: null };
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
