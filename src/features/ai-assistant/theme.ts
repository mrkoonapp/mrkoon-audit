import { useTheme } from '@mui/material/styles';

// ----------------------------------------------------------------------

export interface FahimPalette {
  page: string;
  ink: string;
  muted: string;
  status: string;
  onMain: string;
  link: string;
  main: string;
  mainSoft: string;
  mainTile: string;
  mainEdge: string;
  glass: string;
  glassEdge: string;
  bubble: string;
  bubbleEdge: string;
  card: string;
  chip: string;
  chipEdge: string;
  input: string;
  inputEdge: string;
  send: string;
  onSend: string;
  cta: string;
  onCta: string;
  error: string;
  warning: string;
  fab: string;
  nudge: string;
  nudgeEdge: string;
  glowTop: string;
  glowTopOpacity: number;
  glowBottom: string;
  glowBottomOpacity: number;
}

const LIGHT_PALETTE: FahimPalette = {
  page: '#F8F8FA',
  ink: '#102935',
  muted: '#8C929E',
  status: '#5B6B73',
  onMain: '#06231A',
  link: '#2E8A4A',
  main: '#4AB969',
  mainSoft: 'rgba(74,185,105,0.08)',
  mainTile: 'rgba(74,185,105,0.16)',
  mainEdge: 'rgba(74,185,105,0.7)',
  glass: '#FFFFFF',
  glassEdge: '#E6E8EC',
  bubble: '#FFFFFF',
  bubbleEdge: '#E6E8EC',
  card: '#FFFFFF',
  chip: '#FFFFFF',
  chipEdge: '#E6E8EC',
  input: '#FFFFFF',
  inputEdge: '#E6E8EC',
  send: '#102935',
  onSend: '#FFFFFF',
  cta: '#102935',
  onCta: '#FFFFFF',
  error: '#EE3427',
  warning: '#FFAB00',
  fab: 'rgba(0,0,0,0.4)',
  nudge: 'rgba(0,0,0,0.75)',
  nudgeEdge: 'rgba(74,185,105,0.4)',
  glowTop: '#83FFA6',
  glowTopOpacity: 0.18,
  glowBottom: '#9AD3B7',
  glowBottomOpacity: 0.28,
};

const DARK_PALETTE: FahimPalette = {
  page: '#0A1C24',
  ink: '#FFFFFF',
  muted: '#9FB3B8',
  status: '#BFD3D8',
  onMain: '#FFFFFF',
  link: '#7FE0A0',
  main: '#4AB969',
  mainSoft: 'rgba(74,185,105,0.08)',
  mainTile: 'rgba(74,185,105,0.16)',
  mainEdge: 'rgba(74,185,105,0.7)',
  glass: 'rgba(255,255,255,0.08)',
  glassEdge: 'rgba(255,255,255,0.10)',
  bubble: 'rgba(255,255,255,0.07)',
  bubbleEdge: 'rgba(255,255,255,0.10)',
  card: 'rgba(255,255,255,0.06)',
  chip: 'rgba(255,255,255,0.06)',
  chipEdge: 'rgba(255,255,255,0.12)',
  input: '#0E2630',
  inputEdge: 'rgba(255,255,255,0.12)',
  send: '#F8F8F8',
  onSend: '#102935',
  cta: '#FFFFFF',
  onCta: '#06231A',
  error: '#FF6B5B',
  warning: '#FFAB00',
  fab: 'rgba(0,0,0,0.4)',
  nudge: 'rgba(0,0,0,0.75)',
  nudgeEdge: 'rgba(74,185,105,0.4)',
  glowTop: '#4AB969',
  glowTopOpacity: 0.35,
  glowBottom: '#1E6E8A',
  glowBottomOpacity: 0.25,
};

export function useFahimTheme(): { palette: FahimPalette; isDark: boolean } {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return {
    palette: isDark ? DARK_PALETTE : LIGHT_PALETTE,
    isDark,
  };
}
