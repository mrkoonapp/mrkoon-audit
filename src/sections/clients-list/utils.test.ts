import dayjs from 'dayjs';
import { it, expect, describe } from 'vitest';

import { DATE_PERIODS } from 'src/utils/constants';

import {
  buildClientsListParams,
  buildClientsStatsParams,
  isValidClientsDateRange,
} from 'src/api/clients-audit';

import {
  getTagTypeGroupKey,
  resolveClientTagLabel,
  filterAndSortTagGroups,
  resolveClientPrimaryInterest,
} from './utils';

// ----------------------------------------------------------------------

describe('buildClientsStatsParams', () => {
  it('omits dates and sends period=all_time for all time', () => {
    const params = buildClientsStatsParams({
      period: DATE_PERIODS.ALL_TIME,
      startDate: dayjs('2020-01-01'),
      endDate: dayjs('2026-12-28'),
      country: '6',
      tagId: 12,
    });

    expect(params).toEqual({
      period: 'all_time',
      country_id: '6',
      tag_id: 12,
    });
  });

  it('sends formatted date_from and date_to for bounded periods', () => {
    const params = buildClientsStatsParams({
      period: DATE_PERIODS.QUARTERLY,
      startDate: dayjs('2026-10-01'),
      endDate: dayjs('2026-12-31'),
      country: '',
      tagType: null,
      tagId: null,
    });

    expect(params).toEqual({
      date_from: '2026-10-01',
      date_to: '2026-12-31',
    });
  });

  it('includes tag_type when filtering by scrap or stagnant', () => {
    expect(
      buildClientsStatsParams({
        period: DATE_PERIODS.ALL_TIME,
        startDate: null,
        endDate: null,
        country: '',
        tagType: 3,
        tagId: null,
      })
    ).toEqual({
      period: 'all_time',
      tag_type: 3,
    });
  });
});

describe('buildClientsListParams', () => {
  it('includes pagination, sort, stage, tag_type, and trimmed search', () => {
    const params = buildClientsListParams({
      period: DATE_PERIODS.MONTHLY,
      startDate: dayjs('2026-12-01'),
      endDate: dayjs('2026-12-31'),
      country: '26',
      tagType: 1,
      tagId: 5,
      stage: 'paid_insurance',
      search: '  01001234567  ',
      sortBy: 'insurance_date',
      sortDir: 'asc',
      page: 2,
      perPage: 15,
    });

    expect(params).toEqual({
      date_from: '2026-12-01',
      date_to: '2026-12-31',
      country_id: '26',
      tag_type: 1,
      tag_id: 5,
      stage: 'paid_insurance',
      search: '01001234567',
      sort_by: 'insurance_date',
      sort_dir: 'asc',
      page: 2,
      per_page: 15,
    });
  });

  it('omits search when blank', () => {
    const params = buildClientsListParams({
      period: DATE_PERIODS.ALL_TIME,
      startDate: null,
      endDate: null,
      country: '',
      tagId: null,
      stage: 'all',
      search: '   ',
      sortBy: 'register_date',
      sortDir: 'desc',
      page: 1,
      perPage: 15,
    });

    expect(params.search).toBeUndefined();
    expect(params.period).toBe('all_time');
  });
});

describe('resolveClientTagLabel', () => {
  it('resolves localized label objects for en, ar-EG, and ar-SA', () => {
    const bag = { en: 'Metals', ar: 'معادن', 'ar-EG': 'معادن مصر', 'ar-SA': 'معادن السعودية' };
    expect(resolveClientTagLabel(bag, 'en')).toBe('Metals');
    expect(resolveClientTagLabel(bag, 'ar-EG')).toBe('معادن مصر');
    expect(resolveClientTagLabel(bag, 'ar-SA')).toBe('معادن السعودية');
    expect(resolveClientTagLabel({ en: 'Copper', ar: 'نحاس' }, 'ar-EG')).toBe('نحاس');
  });

  it('handles plain strings and missing values', () => {
    expect(resolveClientTagLabel('Scrap Iron', 'en')).toBe('Scrap Iron');
    expect(resolveClientTagLabel(null, 'en')).toBe('');
  });
});

describe('resolveClientPrimaryInterest', () => {
  it('prefers main_tag with extra labels and falls back to category_fallback', () => {
    const withTags = resolveClientPrimaryInterest(
      {
        main_tag: { id: 1, name: { en: 'Metals', ar: 'معادن' }, is_primary: true, type: 1 },
        tags: [
          { id: 1, name: { en: 'Metals', ar: 'معادن' }, is_primary: true, type: 1 },
          { id: 2, name: { en: 'Paper', ar: 'ورق' }, is_primary: false, type: 3 },
        ],
        category_fallback: { id: 9, name: { en: 'Other', ar: 'أخرى' } },
      },
      'en'
    );
    expect(withTags).toEqual({
      label: 'Metals',
      extraLabels: ['Paper'],
      isFallback: false,
      tagType: 1,
    });

    const fallback = resolveClientPrimaryInterest(
      {
        main_tag: null,
        tags: [],
        category_fallback: { id: 9, name: { en: 'Industrial', ar: 'صناعي' } },
      },
      'en'
    );
    expect(fallback).toEqual({
      label: 'Industrial',
      extraLabels: [],
      isFallback: true,
      tagType: null,
    });
  });
});

describe('getTagTypeGroupKey & filterAndSortTagGroups', () => {
  const sampleTags = [
    { id: 10, name: { en: 'Unknown', ar: 'غير معروف' }, type: undefined },
    { id: 2, name: { en: 'Plus', ar: 'بلس' }, type: 2 },
    { id: 3, name: { en: 'Stagnant', ar: 'رواكد' }, type: 3 },
    { id: 1, name: { en: 'Scrap Metals', ar: 'معادن' }, type: 1 },
    { id: 4, name: { en: 'Stagnant B', ar: 'رواكد ب' }, type: 3 },
    { id: 5, name: { en: 'Wood Scrap', ar: 'أخشاب' }, type: 1 },
  ];

  it('maps tag types to translation keys', () => {
    expect(getTagTypeGroupKey(1)).toBe('scrap');
    expect(getTagTypeGroupKey(3)).toBe('stagnant');
    expect(getTagTypeGroupKey(2)).toBe('mrkoonPlus');
    expect(getTagTypeGroupKey(null)).toBe('other');
  });

  it('sorts tag groups by type order when showing all', () => {
    const sorted = filterAndSortTagGroups(sampleTags, null);
    expect(sorted.map((t) => t.id)).toEqual([1, 5, 3, 4, 2, 10]);
  });

  it('filters strictly to scrap or stagnant when selected', () => {
    expect(filterAndSortTagGroups(sampleTags, 1).map((t) => t.id)).toEqual([1, 5]);
    expect(filterAndSortTagGroups(sampleTags, 3).map((t) => t.id)).toEqual([3, 4]);
  });
});

describe('isValidClientsDateRange', () => {
  it('allows non-custom periods without dates', () => {
    expect(
      isValidClientsDateRange({ period: DATE_PERIODS.ALL_TIME, startDate: null, endDate: null })
    ).toBe(true);
    expect(
      isValidClientsDateRange({ period: DATE_PERIODS.MONTHLY, startDate: null, endDate: null })
    ).toBe(true);
  });

  it('rejects partial or reversed custom ranges and accepts valid ones', () => {
    expect(
      isValidClientsDateRange({
        period: DATE_PERIODS.CUSTOM,
        startDate: dayjs('2026-12-01'),
        endDate: null,
      })
    ).toBe(false);
    expect(
      isValidClientsDateRange({
        period: DATE_PERIODS.CUSTOM,
        startDate: null,
        endDate: dayjs('2026-12-10'),
      })
    ).toBe(false);
    expect(
      isValidClientsDateRange({
        period: DATE_PERIODS.CUSTOM,
        startDate: dayjs('2026-12-20'),
        endDate: dayjs('2026-12-01'),
      })
    ).toBe(false);
    expect(
      isValidClientsDateRange({
        period: DATE_PERIODS.CUSTOM,
        startDate: dayjs('2026-12-01'),
        endDate: dayjs('2026-12-20'),
      })
    ).toBe(true);
  });
});
