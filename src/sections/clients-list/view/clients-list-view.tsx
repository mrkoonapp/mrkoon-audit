import type { DashboardFilters } from 'src/components/dashboard';
import type {
  ClientStage,
  ClientSortBy,
  ClientTagType,
  ClientAuditItem,
} from 'src/api/clients-audit';

import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Tabs from '@mui/material/Tabs';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Autocomplete from '@mui/material/Autocomplete';
import ToggleButton from '@mui/material/ToggleButton';
import InputAdornment from '@mui/material/InputAdornment';
import TableSortLabel from '@mui/material/TableSortLabel';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { useCustomFilter } from 'src/hooks/use-custom-filters';

import { fNumber } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetTagGroupsList, type TagGroupOption } from 'src/api/tag-analytics';
import {
  useGetClientsAuditList,
  isValidClientsDateRange,
  useGetClientsAuditStats,
} from 'src/api/clients-audit';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { EmptyContent } from 'src/components/empty-content';
import {
  TableNoData,
  TableSkeleton,
  TablePaginationCustom,
} from 'src/components/table';

import {
  OverviewCountryTabs,
  OverviewPeriodFilter,
} from 'src/sections/dashboard/components';

import { ClientStatCard } from '../components/client-stat-card';
import {
  getTagTypeGroupKey,
  formatClientDateCell,
  resolveClientTagLabel,
  filterAndSortTagGroups,
  resolveClientPrimaryInterest,
} from '../utils';
import {
  CLIENT_STAGES,
  CLIENT_KPI_CONFIG,
  CLIENT_SORT_OPTIONS,
  CLIENT_TAG_TYPE_OPTIONS,
  getClientsDefaultFilters,
  CLIENT_DEFAULT_ROWS_PER_PAGE,
  CLIENT_ROWS_PER_PAGE_OPTIONS,
} from '../constants';

// ----------------------------------------------------------------------

type ColumnDef = {
  id: ClientSortBy | 'phone' | 'tag';
  labelKey: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  minWidth?: number;
};

const COLUMNS: ColumnDef[] = [
  { id: 'id', labelKey: 'dashboard.clientsList.columns.id', sortable: true, minWidth: 88 },
  { id: 'name', labelKey: 'dashboard.clientsList.columns.name', sortable: true, minWidth: 220 },
  { id: 'phone', labelKey: 'dashboard.clientsList.columns.phone', minWidth: 145 },
  {
    id: 'register_date',
    labelKey: 'dashboard.clientsList.columns.registerDate',
    sortable: true,
    minWidth: 140,
  },
  {
    id: 'first_action_date',
    labelKey: 'dashboard.clientsList.columns.firstActionDate',
    sortable: true,
    minWidth: 150,
  },
  {
    id: 'insurance_date',
    labelKey: 'dashboard.clientsList.columns.insuranceDate',
    sortable: true,
    minWidth: 145,
  },
  {
    id: 'transaction_date',
    labelKey: 'dashboard.clientsList.columns.transactionDate',
    sortable: true,
    minWidth: 150,
  },
  { id: 'tag', labelKey: 'dashboard.clientsList.columns.tag', minWidth: 180 },
];

// ----------------------------------------------------------------------

function renderDateCell(value: string | null | undefined, emptyValue: string) {
  const formatted = formatClientDateCell(value);
  if (!formatted) {
    return (
      <Typography variant="body2" sx={{ color: 'text.disabled' }}>
        {emptyValue}
      </Typography>
    );
  }

  return (
    <Tooltip title={formatted.fullDateTime} arrow placement="top">
      <Typography variant="body2" noWrap sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {formatted.date}
      </Typography>
    </Tooltip>
  );
}

// ----------------------------------------------------------------------

export function ClientsListView() {
  const { t, currentLang } = useTranslate('dashboard');

  const initialDashboardFilters = useMemo(() => getClientsDefaultFilters(), []);

  const { filters, setFilterHandler } = useCustomFilter<DashboardFilters>(initialDashboardFilters);

  const [tagType, setTagType] = useState<ClientTagType | null>(null);
  const [selectedTag, setSelectedTag] = useState<TagGroupOption | null>(null);
  const [stage, setStage] = useState<ClientStage>('registered');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<ClientSortBy>('register_date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0); // 0-based for MUI TablePagination
  const [rowsPerPage, setRowsPerPage] = useState(CLIENT_DEFAULT_ROWS_PER_PAGE);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedSearch) return undefined;

    const timer = window.setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(0);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const { data: tagGroups = [], isLoading: isTagsLoading } = useGetTagGroupsList();
  const filteredTagGroups = useMemo(
    () => filterAndSortTagGroups(tagGroups, tagType),
    [tagGroups, tagType]
  );
  const isDateRangeValid = isValidClientsDateRange(filters);

  const statsQuery = useGetClientsAuditStats(
    {
      period: filters.period,
      startDate: filters.startDate,
      endDate: filters.endDate,
      country: filters.country,
      tagType,
      tagId: selectedTag?.id ?? null,
    },
    { enabled: isDateRangeValid }
  );

  const listQuery = useGetClientsAuditList(
    {
      period: filters.period,
      startDate: filters.startDate,
      endDate: filters.endDate,
      country: filters.country,
      tagType,
      tagId: selectedTag?.id ?? null,
      stage,
      search: debouncedSearch,
      sortBy,
      sortDir,
      page: page + 1, // 1-based for backend
      perPage: rowsPerPage,
    },
    { enabled: isDateRangeValid }
  );

  const stats = statsQuery.data;
  const rows: ClientAuditItem[] = listQuery.data?.data ?? [];
  const totalRows = listQuery.data?.total ?? 0;
  const isError = statsQuery.isError && !stats && listQuery.isError && !listQuery.data;
  const notFound = !listQuery.isLoading && !listQuery.isError && rows.length === 0;
  const emptyValue = t('dashboard.clientsList.emptyValue');

  const hasActiveFilters = useMemo(
    () =>
      Boolean(
        filters.country ||
          tagType !== null ||
          selectedTag ||
          stage !== 'registered' ||
          searchInput.trim() ||
          filters.period !== initialDashboardFilters.period ||
          filters.startDate?.format('YYYY-MM-DD') !==
            initialDashboardFilters.startDate?.format('YYYY-MM-DD') ||
          filters.endDate?.format('YYYY-MM-DD') !==
            initialDashboardFilters.endDate?.format('YYYY-MM-DD')
      ),
    [filters, tagType, selectedTag, stage, searchInput, initialDashboardFilters]
  );

  const handlePeriodChange = useCallback(
    (update: Partial<DashboardFilters>) => {
      setFilterHandler(update);
      setPage(0);
    },
    [setFilterHandler]
  );

  const handleCountryChange = useCallback(
    (country: string) => {
      setFilterHandler({ country });
      setPage(0);
    },
    [setFilterHandler]
  );

  const refetchStats = statsQuery.refetch;

  const handleStageToggle = useCallback(
    (nextStage: ClientStage) => {
      setStage((prev) =>
        prev === nextStage && nextStage !== 'registered' ? 'registered' : nextStage
      );
      setPage(0);
      refetchStats();
    },
    [refetchStats]
  );

  const handleSort = useCallback(
    (columnId: ClientSortBy) => {
      if (sortBy === columnId) {
        setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortBy(columnId);
        setSortDir(columnId === 'name' || columnId === 'id' ? 'asc' : 'desc');
      }
      setPage(0);
    },
    [sortBy]
  );

  const handleTagTypeChange = useCallback(
    (_event: React.MouseEvent<HTMLElement>, value: 'all' | ClientTagType | null) => {
      if (value === null) return;
      const nextType = value === 'all' ? null : value;
      setTagType(nextType);
      if (selectedTag && nextType !== null && Number(selectedTag.type) !== nextType) {
        setSelectedTag(null);
      }
      setPage(0);
    },
    [selectedTag]
  );

  const handleResetFilters = useCallback(() => {
    setFilterHandler(initialDashboardFilters);
    setTagType(null);
    setSelectedTag(null);
    setStage('registered');
    setSearchInput('');
    setDebouncedSearch('');
    setSortBy('register_date');
    setSortDir('desc');
    setPage(0);
  }, [setFilterHandler, initialDashboardFilters]);

  const handleRetry = useCallback(() => {
    statsQuery.refetch();
    listQuery.refetch();
  }, [statsQuery, listQuery]);

  const stageCounts: Record<ClientStage, number | undefined> = {
    all: undefined,
    registered: stats?.registered_users,
    verified: stats?.verified_users,
    paid_insurance: stats?.paid_insurance_users,
    transacted: stats?.transacted_users,
  };

  const renderTagCell = (row: ClientAuditItem) => {
    const interest = resolveClientPrimaryInterest(row, currentLang.value);

    if (!interest) {
      return (
        <Typography variant="body2" sx={{ color: 'text.disabled' }}>
          {emptyValue}
        </Typography>
      );
    }

    const tagTooltip =
      !interest.isFallback && interest.tagType
        ? `${interest.label} · ${t(`dashboard.clientsList.tagTypes.${getTagTypeGroupKey(interest.tagType)}`)}`
        : interest.label;

    const labelColor = interest.isFallback
      ? 'default'
      : interest.tagType === 3
        ? 'info'
        : 'primary';

    return (
      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexWrap: 'nowrap' }}>
        <Tooltip title={tagTooltip} arrow placement="top">
          <Label variant="soft" color={labelColor} sx={{ maxWidth: 160 }}>
            <Box
              component="span"
              sx={{
                display: 'block',
                lineHeight: 1.4,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {interest.label}
            </Box>
          </Label>
        </Tooltip>

        {interest.extraLabels.length > 0 && (
          <Tooltip title={interest.extraLabels.join(', ')} arrow placement="top">
            <Label variant="soft" color="default" sx={{ flexShrink: 0, cursor: 'help' }}>
              {t('dashboard.clientsList.moreTags', { count: interest.extraLabels.length })}
            </Label>
          </Tooltip>
        )}
      </Stack>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      {/* Header — title + country tabs */}
      <Box
        sx={{
          mb: 3,
          gap: 2,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Typography variant="h4">{t('dashboard.clientsList.title')}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('dashboard.clientsList.subtitle')}
          </Typography>
        </Box>

        <OverviewCountryTabs value={filters.country} onChange={handleCountryChange} />
      </Box>

      {/* Global Filters — Period + Main Tag (level 0) */}
      <Card sx={{ p: 2, mb: 3 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
          flexWrap="wrap"
          useFlexGap
        >
          <OverviewPeriodFilter filters={filters} onChange={handlePeriodChange} />

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            flexWrap="wrap"
            useFlexGap
          >
            <ToggleButtonGroup
              size="small"
              exclusive
              value={tagType ?? 'all'}
              onChange={handleTagTypeChange}
              sx={{ flexShrink: 0 }}
            >
              {CLIENT_TAG_TYPE_OPTIONS.map((option) => (
                <ToggleButton key={String(option.value)} value={option.value} sx={{ px: 1.75 }}>
                  {t(`dashboard.clientsList.tagTypes.${option.key}`)}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>

            <Autocomplete
              size="small"
              options={filteredTagGroups}
              loading={isTagsLoading}
              value={selectedTag}
              onChange={(_event, newValue) => {
                setSelectedTag(newValue);
                setPage(0);
              }}
              groupBy={
                tagType === null
                  ? (option) =>
                      t(`dashboard.clientsList.tagTypes.${getTagTypeGroupKey(option.type)}`)
                  : undefined
              }
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option) =>
                resolveClientTagLabel(option.name, currentLang.value) || String(option.id)
              }
              sx={{ width: { xs: 1, sm: 260 } }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t('dashboard.clientsList.filters.tagLabel')}
                  placeholder={t('dashboard.clientsList.filters.tagPlaceholder')}
                  slotProps={{
                    input: {
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <InputAdornment position="start">
                            <Iconify
                              icon="solar:tag-horizontal-bold-duotone"
                              width={18}
                              sx={{ color: 'text.disabled' }}
                            />
                          </InputAdornment>
                          {params.InputProps.startAdornment}
                        </>
                      ),
                    },
                  }}
                />
              )}
            />

            {hasActiveFilters && (
              <Button
                color="inherit"
                variant="soft"
                onClick={handleResetFilters}
                startIcon={<Iconify icon="solar:restart-bold" width={18} />}
                sx={{ flexShrink: 0 }}
              >
                {t('dashboard.clientsList.filters.reset')}
              </Button>
            )}
          </Stack>
        </Stack>
      </Card>

      {isError ? (
        <EmptyContent
          filled
          title={t('dashboard.clientsList.error.title')}
          description={t('dashboard.clientsList.error.description')}
          action={
            <Button
              variant="outlined"
              color="inherit"
              onClick={handleRetry}
              startIcon={<Iconify icon="solar:restart-bold" />}
              sx={{ mt: 2 }}
            >
              {t('dashboard.clientsList.error.retry')}
            </Button>
          }
          sx={{ py: 10 }}
        />
      ) : (
        <>
          {/* 4 Main KPI Cards */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            {CLIENT_KPI_CONFIG.map((kpi) => (
              <Grid key={kpi.key} size={{ xs: 12, sm: 6, md: 3 }}>
                <ClientStatCard
                  label={t(`dashboard.clientsList.stats.${kpi.key}`)}
                  hint={t(`dashboard.clientsList.stats.${kpi.key}Hint`)}
                  value={stats?.[kpi.responseField] ?? 0}
                  icon={kpi.icon}
                  color={kpi.color}
                  active={stage === kpi.stage}
                  loading={statsQuery.isLoading}
                  onClick={() => handleStageToggle(kpi.stage)}
                />
              </Grid>
            ))}
          </Grid>

          {/* Paginated & Sortable Clients Table */}
          <Card>
            <Tabs
              value={stage}
              onChange={(_event, value: ClientStage) => {
                setStage(value);
                setPage(0);
                refetchStats();
              }}
              sx={(theme) => ({
                px: 2.5,
                boxShadow: `inset 0 -2px 0 0 ${theme.vars.palette.divider}`,
              })}
            >
              {CLIENT_STAGES.map((stageValue) => {
                const count = stageCounts[stageValue];
                return (
                  <Tab
                    key={stageValue}
                    value={stageValue}
                    label={
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                        {t(`dashboard.clientsList.stages.${stageValue}`)}
                        {count !== undefined && (
                          <Label
                            variant={stage === stageValue ? 'filled' : 'soft'}
                            color={stage === stageValue ? 'primary' : 'default'}
                          >
                            {fNumber(count)}
                          </Label>
                        )}
                      </Box>
                    }
                  />
                );
              })}
            </Tabs>

            {/* Table toolbar: search + sort selector */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              alignItems={{ xs: 'stretch', sm: 'center' }}
              justifyContent="space-between"
              sx={{ p: 2.5 }}
            >
              <TextField
                size="small"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder={t('dashboard.clientsList.filters.searchPlaceholder')}
                sx={{ width: { xs: 1, sm: 320 } }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <Stack direction="row" spacing={1} alignItems="center">
                <TextField
                  select
                  size="small"
                  label={t('dashboard.clientsList.filters.sortBy')}
                  value={sortBy}
                  onChange={(event) => {
                    setSortBy(event.target.value as ClientSortBy);
                    setPage(0);
                  }}
                  sx={{ minWidth: 190 }}
                >
                  {CLIENT_SORT_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {t(option.labelKey)}
                    </MenuItem>
                  ))}
                </TextField>

                <Tooltip
                  arrow
                  placement="top"
                  title={
                    sortDir === 'asc'
                      ? t('dashboard.clientsList.filters.sortAsc')
                      : t('dashboard.clientsList.filters.sortDesc')
                  }
                >
                  <IconButton
                    color="default"
                    onClick={() => {
                      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
                      setPage(0);
                    }}
                    sx={(theme) => ({
                      border: `1px solid ${theme.vars.palette.divider}`,
                      borderRadius: 1,
                    })}
                  >
                    <Iconify
                      icon={sortDir === 'asc' ? 'eva:arrow-upward-fill' : 'eva:arrow-downward-fill'}
                      width={20}
                    />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>

            <Scrollbar>
              <Table
                sx={{
                  minWidth: 1080,
                  opacity: listQuery.isPlaceholderData ? 0.6 : 1,
                  transition: 'opacity 0.2s',
                }}
              >
                <TableHead>
                  <TableRow>
                    {COLUMNS.map((col) => {
                      const isActive = col.sortable && sortBy === col.id;
                      return (
                        <TableCell
                          key={col.id}
                          align={col.align ?? 'left'}
                          sortDirection={isActive ? sortDir : false}
                          sx={{ minWidth: col.minWidth, whiteSpace: 'nowrap' }}
                        >
                          {col.sortable ? (
                            <TableSortLabel
                              active={isActive}
                              direction={isActive ? sortDir : 'desc'}
                              onClick={() => handleSort(col.id as ClientSortBy)}
                            >
                              {t(col.labelKey)}
                            </TableSortLabel>
                          ) : (
                            t(col.labelKey)
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {listQuery.isLoading ? (
                    <TableSkeleton rowCount={rowsPerPage} cellCount={COLUMNS.length} />
                  ) : listQuery.isError ? (
                    <TableRow>
                      <TableCell colSpan={COLUMNS.length}>
                        <EmptyContent
                          title={t('dashboard.clientsList.error.title')}
                          description={t('dashboard.clientsList.error.description')}
                          action={
                            <Button
                              variant="outlined"
                              color="inherit"
                              onClick={() => listQuery.refetch()}
                              startIcon={<Iconify icon="solar:restart-bold" />}
                              sx={{ mt: 2 }}
                            >
                              {t('dashboard.clientsList.error.retry')}
                            </Button>
                          }
                          sx={{ py: 6 }}
                        />
                      </TableCell>
                    </TableRow>
                  ) : (
                    rows.map((row) => (
                      <TableRow key={row.id} hover>
                        <TableCell sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                          #{row.id}
                        </TableCell>

                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar
                              alt={row.name ?? undefined}
                              src={row.image ?? undefined}
                              sx={{ width: 36, height: 36, flexShrink: 0 }}
                            />
                            <Typography variant="subtitle2" noWrap sx={{ maxWidth: 200 }}>
                              {row.name || emptyValue}
                            </Typography>
                          </Box>
                        </TableCell>

                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          {row.phone ? (
                            <Typography
                              variant="body2"
                              component="span"
                              dir="ltr"
                              sx={{
                                display: 'inline-block',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {row.phone}
                            </Typography>
                          ) : (
                            <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                              {emptyValue}
                            </Typography>
                          )}
                        </TableCell>

                        <TableCell>{renderDateCell(row.register_date, emptyValue)}</TableCell>
                        <TableCell>{renderDateCell(row.first_action_date, emptyValue)}</TableCell>
                        <TableCell>{renderDateCell(row.insurance_date, emptyValue)}</TableCell>
                        <TableCell>{renderDateCell(row.transaction_date, emptyValue)}</TableCell>
                        <TableCell>{renderTagCell(row)}</TableCell>
                      </TableRow>
                    ))
                  )}

                  {!listQuery.isLoading && !listQuery.isError && <TableNoData notFound={notFound} />}
                </TableBody>
              </Table>
            </Scrollbar>

            <TablePaginationCustom
              page={page}
              count={totalRows}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={CLIENT_ROWS_PER_PAGE_OPTIONS}
              onPageChange={(_event, newPage) => setPage(newPage)}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(parseInt(event.target.value, 10));
                setPage(0);
              }}
            />
          </Card>
        </>
      )}
    </DashboardContent>
  );
}
