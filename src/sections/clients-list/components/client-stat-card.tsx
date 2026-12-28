import type { IconifyName } from 'src/components/iconify';

import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Tooltip from '@mui/material/Tooltip';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';

import { fNumber } from 'src/utils/format-number';

import { Iconify } from 'src/components/iconify';

import type { ClientKpiColor } from '../constants';

// ----------------------------------------------------------------------

type ClientStatCardProps = {
  label: string;
  hint: string;
  value: number;
  icon: IconifyName;
  color: ClientKpiColor;
  active?: boolean;
  loading?: boolean;
  onClick: () => void;
};

export function ClientStatCard({
  label,
  hint,
  value,
  icon,
  color,
  active = false,
  loading = false,
  onClick,
}: ClientStatCardProps) {
  return (
    <Card
      sx={(theme) => ({
        height: 1,
        transition: theme.transitions.create(['border-color', 'box-shadow', 'background-color']),
        border: `1px solid ${
          active ? theme.vars.palette[color].main : 'transparent'
        }`,
        ...(active && {
          bgcolor: varAlpha(theme.vars.palette[color].mainChannel, 0.06),
          boxShadow: theme.vars.customShadows.z8,
        }),
      })}
    >
      <CardActionArea
        onClick={onClick}
        aria-pressed={active}
        sx={{
          p: 2.5,
          height: 1,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 2,
          textAlign: 'start',
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.5 }}>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary' }} noWrap>
              {label}
            </Typography>
            <Tooltip title={hint} arrow placement="top">
              <Box
                component="span"
                sx={{ display: 'inline-flex', color: 'text.disabled', flexShrink: 0 }}
                onClick={(event) => event.stopPropagation()}
              >
                <Iconify icon="solar:info-circle-bold" width={16} />
              </Box>
            </Tooltip>
          </Box>

          {loading ? (
            <Skeleton variant="text" sx={{ width: 96, typography: 'h3' }} />
          ) : (
            <Typography variant="h3" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
              {fNumber(value)}
            </Typography>
          )}
        </Box>

        <Box
          sx={(theme) => ({
            width: 48,
            height: 48,
            borderRadius: 1.5,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: theme.vars.palette[color].main,
            bgcolor: varAlpha(theme.vars.palette[color].mainChannel, 0.12),
          })}
        >
          <Iconify icon={icon} width={26} />
        </Box>
      </CardActionArea>
    </Card>
  );
}
