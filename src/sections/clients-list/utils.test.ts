import dayjs from 'dayjs';
import { it, expect, describe } from 'vitest';

import { DATE_PERIODS } from 'src/utils/constants';

import {
  buildClientsListParams,
  buildClientsStatsParams,
  isValidClientsDateRange,
} from 'src/api/clients-audit';

import { resolveClientTagLabel, resolveClientPrimaryInterest } from './utils';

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
      tagId: null,
    });

    expect(params).toEqual({
      date_from: '2026-10-01',
      date_to: '2026-12-31',
    });
  });
});

describe('buildClientsListParams', () => {
  it('includes pagination, sort, stage, and trimmed search', () => {
    const params = buildClientsListParams({
      period: DATE_PERIODS.MONTHLY,
      startDate: dayjs('2026-12-01'),
      endDate: dayjs('2026-12-31'),
      country: '26',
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
        main_tag: { id: 1, name: { en: 'Metals', ar: 'معادن' }, is_primary: true },
        tags: [
          { id: 1, name: { en: 'Metals', ar: 'معادن' }, is_primary: true },
          { id: 2, name: { en: 'Paper', ar: 'ورق' }, is_primary: false },
        ],
        category_fallback: { id: 9, name: { en: 'Other', ar: 'أخرى' } },
      },
      'en'
    );
    expect(withTags).toEqual({
      label: 'Metals',
      extraLabels: ['Paper'],
      isFallback: false,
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
    });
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
