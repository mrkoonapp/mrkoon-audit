import remarkGfm from 'remark-gfm';
import ReactMarkdown from 'react-markdown';
import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import { alpha, useTheme } from '@mui/material/styles';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { useFahimTheme } from '../theme';
import { FahimAvatar } from './fahim-avatar';
import { FahimWelcome } from './fahim-welcome';
import { FahimMessageRating } from './fahim-message-rating';
import { FahimThinkingIndicator } from './fahim-thinking-indicator';
import {
  fetchBrainToolModules,
  getRuntimeAdminContext,
  submitAssistantFeedback,
  loadSmartAssistantConfig,
  saveSmartAssistantConfig,
  sendAssistantMessageStream,
  DEFAULT_SMART_ASSISTANT_CONFIG,
} from '../services/fahim-assistant.api';

import type {
  ChatMessageItem,
  ToolModuleSummary,
  AssistantStatusEvent,
  SmartAssistantConfig,
} from '../services/fahim-assistant.api';

// ----------------------------------------------------------------------

const STORAGE_PREFIX = 'mrkoon_audit_fahim_';
const MAX_PERSISTED_MESSAGES = 40;

function createSessionId(adminKey: string): string {
  return `mrkoon-audit-${adminKey}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadStoredMessages(key: string): ChatMessageItem[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredMessages(key: string, items: ChatMessageItem[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items.slice(-MAX_PERSISTED_MESSAGES)));
  } catch {
    // Ignore storage quota errors
  }
}

function CopyIconSvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export interface FahimChatPanelProps {
  variant?: 'drawer' | 'page';
  onClose?: () => void;
}

export function FahimChatPanel({ variant = 'page', onClose }: FahimChatPanelProps) {
  const theme = useTheme();
  const router = useRouter();
  const { t, currentLang } = useTranslate();
  const { palette, isDark } = useFahimTheme();
  const isArabic = currentLang.value.startsWith('ar');
  const isDrawer = variant === 'drawer';

  const [config, setConfig] = useState<SmartAssistantConfig>(() => loadSmartAssistantConfig());
  const [draftConfig, setDraftConfig] = useState<SmartAssistantConfig>(config);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const runtimeRef = useRef(getRuntimeAdminContext(config));
  const adminKey = runtimeRef.current.adminId || 'admin';
  const sessionKey = `${STORAGE_PREFIX}sid_${adminKey}`;
  const messagesKey = `${STORAGE_PREFIX}msgs_${adminKey}`;

  const [sessionId, setSessionId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(sessionKey);
      if (saved) return saved;
      const next = createSessionId(adminKey);
      localStorage.setItem(sessionKey, next);
      return next;
    } catch {
      return createSessionId(adminKey);
    }
  });

  const [messages, setMessages] = useState<ChatMessageItem[]>(() => loadStoredMessages(messagesKey));
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [liveStatus, setLiveStatus] = useState<AssistantStatusEvent | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [modules, setModules] = useState<ToolModuleSummary[]>([]);
  const [totalEndpoints, setTotalEndpoints] = useState<number>(0);
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'offline'>(
    'checking'
  );

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const checkConnection = useCallback(async (activeConfig: SmartAssistantConfig) => {
    setConnectionStatus('checking');
    try {
      const res = await fetchBrainToolModules(activeConfig);
      setModules(res.modules);
      setTotalEndpoints(res.totalEndpoints);
      setConnectionStatus('connected');
    } catch {
      setConnectionStatus('offline');
    }
  }, []);

  useEffect(() => {
    checkConnection(config);
  }, [checkConnection, config]);

  useEffect(() => {
    saveStoredMessages(messagesKey, messages);
  }, [messages, messagesKey]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, liveStatus]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    []
  );

  const handleSend = useCallback(
    async (textOverride?: string) => {
      const text = (textOverride ?? input).trim();
      if (!text || loading) return;

      const userMsg: ChatMessageItem = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setLoading(true);
      setLiveStatus(null);

      const abortController = new AbortController();
      abortRef.current = abortController;

      try {
        const res = await sendAssistantMessageStream(
          text,
          sessionId,
          config,
          (status) => setLiveStatus(status),
          abortController.signal
        );

        const assistantMsg: ChatMessageItem = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content:
            res.reply ||
            (isArabic ? 'تم تنفيذ الطلب بنجاح.' : 'Request completed.'),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          conversationId: res.conversationId,
          messageId: res.messageId,
          toolCalls: res.toolCallsExecuted,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err: any) {
        if (abortController.signal.aborted) return;
        const errorMsg: ChatMessageItem = {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: t('fahim.errorReply', {
            defaultValue: isArabic
              ? `تعذر الاتصال بفهيم: ${err?.message || 'خطأ غير متوقع'}. تأكد من إعدادات الاتصال.`
              : `Could not reach Fahim: ${err?.message || 'Unexpected error'}. Check connection settings.`,
          }),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          error: true,
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setLoading(false);
        setLiveStatus(null);
      }
    },
    [config, input, isArabic, loading, sessionId, t]
  );

  const handleNewChat = () => {
    abortRef.current?.abort();
    const nextSid = createSessionId(adminKey);
    setSessionId(nextSid);
    setMessages([]);
    setLoading(false);
    setLiveStatus(null);
    try {
      localStorage.setItem(sessionKey, nextSid);
      localStorage.removeItem(messagesKey);
    } catch {
      // Ignore storage errors
    }
  };

  const handleRateMessage = async (msg: ChatMessageItem, rating: 'up' | 'down') => {
    const nextRating = msg.rating === rating ? null : rating;
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, rating: nextRating } : m)));
    try {
      await submitAssistantFeedback(
        {
          sessionId,
          conversationId: msg.conversationId,
          messageId: msg.messageId ?? undefined,
          rating: nextRating,
        },
        config
      );
    } catch {
      // Silently ignore feedback network errors
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

  const handleOpenSettings = () => {
    setDraftConfig(config);
    setSettingsOpen(true);
  };

  const handleSaveSettings = () => {
    saveSmartAssistantConfig(draftConfig);
    setConfig(draftConfig);
    setSettingsOpen(false);
  };

  const handleExpandToPage = () => {
    onClose?.();
    router.push(paths.dashboard.aiAssistant);
  };

  const adminName = getRuntimeAdminContext(config).userName;

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        height: isDrawer ? '100%' : 'calc(100vh - 136px)',
        minHeight: isDrawer ? '100%' : 580,
        overflow: 'hidden',
        bgcolor: palette.page,
        borderRadius: isDrawer ? 0 : 2.5,
        border: isDrawer ? 'none' : `1px solid ${palette.bubbleEdge}`,
      }}
    >
      {/* Ambient background glow matching mobile Fahim */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          zIndex: 0,
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: -180,
            right: -180,
            width: 480,
            height: 480,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${palette.glowTop} 0%, transparent 70%)`,
            opacity: palette.glowTopOpacity,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -160,
            left: -160,
            width: 420,
            height: 420,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${palette.glowBottom} 0%, transparent 70%)`,
            opacity: palette.glowBottomOpacity,
          }}
        />
      </Box>

      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          position: 'relative',
          zIndex: 1,
          px: isDrawer ? 2 : 3,
          py: 1.5,
          borderBottom: `1px solid ${palette.bubbleEdge}`,
          bgcolor: palette.glass,
          backdropFilter: 'blur(12px)',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ minWidth: 0 }}>
          <FahimAvatar size={34} />
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" useFlexGap>
              <Typography variant="subtitle1" sx={{ color: palette.ink, fontWeight: 700 }} noWrap>
                {t('fahim.name', { defaultValue: 'Fahim' })}
              </Typography>
              <Chip
                size="small"
                variant="outlined"
                label={t('fahim.betaBadge', { defaultValue: 'Beta · Under Testing' })}
                sx={{
                  height: 20,
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  bgcolor: isDark ? 'rgba(255,171,0,0.16)' : 'rgba(255,171,0,0.14)',
                  color: isDark ? '#FFD666' : '#B76E00',
                  borderColor: isDark ? 'rgba(255,214,102,0.45)' : 'rgba(255,171,0,0.45)',
                  '& .MuiChip-label': {
                    color: 'inherit',
                  },
                }}
              />
              {connectionStatus === 'connected' && (
                <Chip
                  size="small"
                  variant="outlined"
                  label={
                    totalEndpoints > 0
                      ? isArabic
                        ? `${totalEndpoints} API`
                        : `${totalEndpoints} APIs`
                      : isArabic
                        ? 'متصل'
                        : 'Online'
                  }
                  sx={{
                    height: 20,
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    bgcolor: isDark ? 'rgba(74,185,105,0.18)' : palette.mainTile,
                    color: isDark ? '#86EFAC' : palette.link,
                    borderColor: isDark ? 'rgba(134,239,172,0.35)' : 'transparent',
                    '& .MuiChip-label': {
                      color: 'inherit',
                    },
                  }}
                />
              )}
              {connectionStatus === 'checking' && (
                <Chip
                  size="small"
                  variant="outlined"
                  label={isArabic ? '...' : 'Connecting'}
                  sx={{
                    height: 20,
                    fontSize: '0.7rem',
                    color: palette.muted,
                    borderColor: palette.chipEdge,
                    '& .MuiChip-label': {
                      color: 'inherit',
                    },
                  }}
                />
              )}
              {connectionStatus === 'offline' && (
                <Chip
                  size="small"
                  color="error"
                  variant="soft"
                  label={isArabic ? 'غير متصل' : 'Offline'}
                  sx={{ height: 20, fontSize: '0.7rem' }}
                />
              )}
              <Chip
                size="small"
                variant="outlined"
                label={isArabic ? 'الإنتاج · للقراءة فقط' : 'Production · Read-Only'}
                sx={{
                  height: 20,
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  color: isDark ? '#A7F3C0' : palette.link,
                  borderColor: isDark ? 'rgba(127,224,160,0.4)' : alpha(palette.main, 0.35),
                }}
              />
            </Stack>
            {!isDrawer && (
              <Typography variant="caption" sx={{ color: palette.muted }} noWrap>
                {t('fahim.subtitle', {
                  defaultValue: 'Smart Assistant for Mrkoon Audit & Admin Dashboard',
                })}
              </Typography>
            )}
          </Box>
        </Stack>

        <Stack direction="row" alignItems="center" spacing={0.5}>
          <Tooltip title={t('fahim.newChat', { defaultValue: 'New chat' })}>
            <IconButton size="small" onClick={handleNewChat} sx={{ color: palette.ink }}>
              <Iconify icon="solar:restart-bold" width={19} />
            </IconButton>
          </Tooltip>
          <Tooltip title={t('fahim.settings', { defaultValue: 'Settings' })}>
            <IconButton size="small" onClick={handleOpenSettings} sx={{ color: palette.ink }}>
              <Iconify icon="solar:settings-bold-duotone" width={19} />
            </IconButton>
          </Tooltip>
          {isDrawer && (
            <Tooltip title={t('fahim.expand', { defaultValue: 'Open full page' })}>
              <IconButton size="small" onClick={handleExpandToPage} sx={{ color: palette.ink }}>
                <Iconify icon="eva:expand-fill" width={18} />
              </IconButton>
            </Tooltip>
          )}
          {isDrawer && onClose && (
            <Tooltip title={t('fahim.close', { defaultValue: 'Close' })}>
              <IconButton size="small" onClick={onClose} sx={{ color: palette.ink }}>
                <Iconify icon="solar:close-circle-bold" width={20} />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      </Stack>

      {connectionStatus === 'offline' && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={() => checkConnection(config)}>
              {isArabic ? 'إعادة' : 'Retry'}
            </Button>
          }
          sx={{ position: 'relative', zIndex: 1, borderRadius: 0 }}
        >
          {isArabic
            ? `تعذر الوصول إلى خادم فهيم (${config.brainUrl}).`
            : `Cannot reach Fahim server at ${config.brainUrl}.`}
        </Alert>
      )}

      {/* Messages Area */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          overflowY: 'auto',
          px: isDrawer ? 2 : { xs: 2, md: 4 },
          py: 2.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        {messages.length === 0 ? (
          <FahimWelcome
            adminName={adminName}
            disabled={loading}
            compact={isDrawer}
            onAsk={(q) => handleSend(q)}
          />
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <Stack
                key={msg.id}
                direction="row"
                justifyContent={isUser ? 'flex-end' : 'flex-start'}
                alignItems="flex-start"
                spacing={1.25}
              >
                {!isUser && (
                  <Box sx={{ mt: 0.25 }}>
                    <FahimAvatar size={28} />
                  </Box>
                )}

                <Box sx={{ maxWidth: isDrawer ? '86%' : { xs: '88%', md: '74%' }, minWidth: 0 }}>
                  <Box
                    sx={{
                      px: 2,
                      py: 1.35,
                      borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      bgcolor: isUser
                        ? isDark
                          ? alpha(palette.main, 0.22)
                          : '#102935'
                        : msg.error
                          ? alpha(palette.error, 0.1)
                          : palette.bubble,
                      border: `1px solid ${
                        isUser
                          ? isDark
                            ? palette.mainEdge
                            : '#102935'
                          : msg.error
                            ? alpha(palette.error, 0.35)
                            : palette.bubbleEdge
                      }`,
                      color: isUser ? '#FFFFFF' : palette.ink,
                      backdropFilter: 'blur(8px)',
                      '& table': {
                        width: '100%',
                        borderCollapse: 'collapse',
                        my: 1,
                        fontSize: '0.82rem',
                        display: 'block',
                        overflowX: 'auto',
                      },
                      '& th, & td': {
                        border: `1px solid ${palette.bubbleEdge}`,
                        px: 1.25,
                        py: 0.65,
                        textAlign: 'start',
                        whiteSpace: 'nowrap',
                      },
                      '& th': {
                        bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(16,41,53,0.05)',
                        fontWeight: 600,
                      },
                      '& pre': {
                        overflowX: 'auto',
                        p: 1.25,
                        borderRadius: 1,
                        bgcolor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(16,41,53,0.06)',
                        direction: 'ltr',
                        fontSize: '0.8rem',
                      },
                      '& code': {
                        fontSize: '0.82em',
                        px: 0.4,
                        borderRadius: 0.5,
                        bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(16,41,53,0.06)',
                      },
                      '& a': {
                        color: palette.link,
                        fontWeight: 600,
                      },
                      '& p': { my: 0.45 },
                      '& ul, & ol': { pl: 2.25, my: 0.5 },
                    }}
                  >
                    {isUser ? (
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>
                        {msg.content}
                      </Typography>
                    ) : (
                      <Box sx={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                      </Box>
                    )}

                    {msg.toolCalls && msg.toolCalls.length > 0 && (
                      <Stack
                        direction="row"
                        flexWrap="wrap"
                        gap={0.5}
                        sx={{
                          mt: 1,
                          pt: 0.75,
                          borderTop: `1px dashed ${palette.bubbleEdge}`,
                        }}
                      >
                        {msg.toolCalls.map((tc, idx) => {
                          const label =
                            tc.name === 'execute_admin_api' && tc.args?.tool_name
                              ? tc.args.tool_name
                              : tc.name;
                          return (
                            <Chip
                              key={`${tc.name}-${idx}`}
                              size="small"
                              variant="outlined"
                              label={label}
                              sx={{
                                height: 22,
                                fontSize: '0.7rem',
                                fontWeight: 500,
                                bgcolor: isDark ? 'rgba(74,185,105,0.16)' : palette.mainSoft,
                                color: isDark ? '#A7F3C0' : palette.link,
                                borderColor: isDark
                                  ? 'rgba(127,224,160,0.4)'
                                  : alpha(palette.main, 0.3),
                                '& .MuiChip-label': {
                                  color: 'inherit',
                                },
                              }}
                            />
                          );
                        })}
                      </Stack>
                    )}
                  </Box>

                  {/* Message footer */}
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent={isUser ? 'flex-end' : 'space-between'}
                    spacing={1}
                    sx={{ px: 0.5 }}
                  >
                    {!isUser && !msg.error ? (
                      <FahimMessageRating
                        rating={msg.rating}
                        onRate={(r) => handleRateMessage(msg, r)}
                      />
                    ) : (
                      <Box />
                    )}

                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.5 }}>
                      {!isUser && (
                        <Tooltip title={copiedId === msg.id ? 'Copied' : 'Copy'}>
                          <IconButton
                            size="small"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            sx={{ width: 22, height: 22, color: palette.muted }}
                          >
                            <CopyIconSvg />
                          </IconButton>
                        </Tooltip>
                      )}
                      <Typography variant="caption" sx={{ color: palette.muted, fontSize: '0.68rem' }}>
                        {msg.timestamp}
                      </Typography>
                    </Stack>
                  </Stack>
                </Box>
              </Stack>
            );
          })
        )}

        {loading && <FahimThinkingIndicator liveStatus={liveStatus} />}
        <div ref={scrollEndRef} />
      </Box>

      {/* Input Bar */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          px: isDrawer ? 1.5 : 3,
          py: 1.5,
          borderTop: `1px solid ${palette.bubbleEdge}`,
          bgcolor: palette.glass,
          backdropFilter: 'blur(12px)',
        }}
      >
        <Stack
          direction="row"
          alignItems="flex-end"
          spacing={1}
          sx={{
            p: 0.75,
            pl: 2,
            borderRadius: 3.5,
            bgcolor: palette.input,
            border: `1px solid ${palette.inputEdge}`,
            transition: 'border-color 150ms ease',
            '&:focus-within': {
              borderColor: palette.mainEdge,
            },
          }}
        >
          <TextField
            fullWidth
            multiline
            maxRows={4}
            variant="standard"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={t('fahim.placeholder', { defaultValue: 'Ask Fahim anything…' })}
            disabled={loading}
            slotProps={{
              input: {
                disableUnderline: true,
                sx: {
                  color: palette.ink,
                  fontSize: '0.92rem',
                  py: 0.75,
                  '& ::placeholder': { color: palette.muted, opacity: 1 },
                },
              },
            }}
          />
          <IconButton
            aria-label={t('fahim.send', { defaultValue: 'Send' })}
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            sx={{
              width: 38,
              height: 38,
              flexShrink: 0,
              bgcolor: input.trim() && !loading ? palette.send : alpha(theme.palette.grey[500], 0.25),
              color: palette.onSend,
              '&:hover': {
                bgcolor: palette.main,
                color: '#FFFFFF',
              },
              '&.Mui-disabled': {
                color: palette.muted,
              },
            }}
          >
            <Iconify icon="eva:arrow-upward-fill" width={20} />
          </IconButton>
        </Stack>

        {!isDrawer && modules.length > 0 && (
          <Stack direction="row" flexWrap="wrap" gap={0.5} sx={{ mt: 1 }}>
            {modules.slice(0, 8).map((mod) => (
              <Chip
                key={mod.module}
                size="small"
                variant="outlined"
                label={`${mod.module} (${mod.count})`}
                sx={{
                  height: 20,
                  fontSize: '0.68rem',
                  color: palette.muted,
                  borderColor: palette.chipEdge,
                }}
              />
            ))}
          </Stack>
        )}
      </Box>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {t('fahim.settingsTitle', { defaultValue: 'Fahim Connection Settings' })}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label={isArabic ? 'رابط خادم Kaizech Brain' : 'Kaizech Brain URL'}
              value={draftConfig.brainUrl}
              onChange={(e) => setDraftConfig({ ...draftConfig, brainUrl: e.target.value })}
            />
            <TextField
              fullWidth
              label={isArabic ? 'مفتاح API (x-api-key)' : 'API Key (x-api-key)'}
              value={draftConfig.apiKey}
              onChange={(e) => setDraftConfig({ ...draftConfig, apiKey: e.target.value })}
            />
            <TextField
              fullWidth
              label={isArabic ? 'معرف العميل (x-tenant-slug)' : 'Tenant Slug (x-tenant-slug)'}
              value={draftConfig.tenantSlug}
              onChange={(e) => setDraftConfig({ ...draftConfig, tenantSlug: e.target.value })}
            />
            <TextField
              select
              fullWidth
              label={isArabic ? 'مزود الذكاء الاصطناعي' : 'AI Provider'}
              value={draftConfig.aiProvider}
              onChange={(e) =>
                setDraftConfig({
                  ...draftConfig,
                  aiProvider: e.target.value as SmartAssistantConfig['aiProvider'],
                })
              }
            >
              <MenuItem value="default">
                {isArabic ? 'الافتراضي من إعدادات العميل' : 'Tenant Default'}
              </MenuItem>
              <MenuItem value="groq">Groq</MenuItem>
              <MenuItem value="openai">OpenAI</MenuItem>
            </TextField>

            {draftConfig.aiProvider === 'groq' && (
              <TextField
                fullWidth
                label="Groq Model"
                value={draftConfig.groqModel}
                onChange={(e) => setDraftConfig({ ...draftConfig, groqModel: e.target.value })}
              />
            )}

            <TextField
              fullWidth
              label={
                isArabic
                  ? 'رابط API لوحة التحكم المخصص (اختياري)'
                  : 'Custom Dashboard API Base URL (Optional)'
              }
              value={draftConfig.customApiBaseUrl || ''}
              onChange={(e) =>
                setDraftConfig({ ...draftConfig, customApiBaseUrl: e.target.value })
              }
              helperText={
                isArabic
                  ? 'اتركه فارغاً لاستخدام رابط لوحة التحكم تلقائياً (الإنتاج: https://api.mrkoonapp.com/apiAdmin)'
                  : 'Leave empty to use the dashboard API automatically (Production: https://api.mrkoonapp.com/apiAdmin)'
              }
            />

            <TextField
              fullWidth
              label={
                isArabic
                  ? 'توكن المشرف المخصص (اختياري)'
                  : 'Custom Admin Bearer Token (Optional)'
              }
              value={draftConfig.customAuthToken}
              onChange={(e) =>
                setDraftConfig({ ...draftConfig, customAuthToken: e.target.value })
              }
              helperText={
                isArabic
                  ? 'اتركه فارغاً لاستخدام توكن المشرف الحالي تلقائياً'
                  : 'Leave empty to automatically use your logged-in admin token'
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            color="inherit"
            onClick={() => setDraftConfig({ ...DEFAULT_SMART_ASSISTANT_CONFIG })}
          >
            {isArabic ? 'إعادة ضبط' : 'Reset'}
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button onClick={() => setSettingsOpen(false)}>
            {isArabic ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button variant="contained" onClick={handleSaveSettings}>
            {isArabic ? 'حفظ' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
