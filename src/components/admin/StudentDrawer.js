'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Box, Chip, Divider, Drawer, IconButton, LinearProgress, Paper, Stack, Switch, Tooltip, Typography } from '@mui/material';
import CloseRounded from '@mui/icons-material/CloseRounded';
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded';
import { UserAvatar } from '@/components/auth/UserMenu';
import { LevelMeter } from '@/components/common/Chips';
import { LEVELS, TOPICS } from '@/data/topics';
import { FONT_MONO } from '@/theme/theme';
import { fmtDate, isInactive, relativeDay, summarize } from './adminUtils';

export default function StudentDrawer({ user, problems, lessons, topics, onClose, onToggle, pending }) {
  const data = useMemo(() => {
    if (!user) return null;
    const s = summarize(user, problems, topics);
    const byId = new Map(problems.map((p) => [p.id, p]));

    // Сэдвүүд: сул нь эхэндээ
    const topicList = topics.map((t) => ({ key: t, ...s.byTopic[t] })).sort((a, b) => a.pct - b.pct || b.total - a.total);
    const weak = topicList.filter((t) => t.total >= 3 && t.pct < 30).slice(0, 3);

    // Түүх: огноогоор бүлэглэнэ
    const dated = [];
    const undated = [];
    for (const id of user.solved) {
      const p = byId.get(id);
      if (!p) continue;
      const d = user.solvedAt?.[id];
      if (d) dated.push({ p, d });
      else undated.push(p);
    }
    dated.sort((a, b) => b.d - a.d);
    const groups = [];
    for (const item of dated) {
      const key = fmtDate(item.d);
      const g = groups[groups.length - 1];
      if (g?.key === key) g.items.push(item.p);
      else groups.push({ key, items: [item.p] });
    }
    return { s, topicList, weak, groups, undated };
  }, [user, problems, topics]);

  return (
    <Drawer anchor="right" open={Boolean(user)} onClose={onClose} PaperProps={{ sx: { width: 'min(480px, 100vw)' } }}>
      {user && data && (
        <Box sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <UserAvatar user={{ photoURL: user.photoURL, email: user.email }} profile={{ displayName: user.displayName }} size={56} />
            <IconButton onClick={onClose} aria-label="Хаах">
              <CloseRounded />
            </IconButton>
          </Stack>
          <Typography variant="h6" sx={{ mt: 1.5 }}>
            {user.displayName || 'Нэргүй'}
          </Typography>
          <Typography color="text.secondary">{user.email}</Typography>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
            <Chip size="small" variant="outlined" label={`Бүртгүүлсэн: ${fmtDate(user.createdAt)}`} />
            <Chip
              size="small"
              variant="outlined"
              color={isInactive(user) ? 'warning' : 'default'}
              label={`Идэвхтэй: ${relativeDay(user.lastActiveAt)}`}
            />
          </Stack>

          <Paper variant="outlined" sx={{ p: 2, mt: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              <Typography fontWeight={700}>Сурагч эрх</Typography>
              <Typography variant="body2" color="text.secondary">
                Код ажиллуулах боломжтой
              </Typography>
            </Box>
            <Switch checked={user.student} disabled={pending} onChange={() => onToggle(user)} />
          </Paper>

          {/* ───── Нийт ───── */}
          <Section title={`Бодсон: ${data.s.total} / ${problems.length} · Хичээл: ${user.watched.length} / ${lessons.length}`}>
            <Stack spacing={1.25}>
              {Object.keys(LEVELS).map((k) => {
                const l = data.s.byLevel[k];
                return (
                  <Stack key={k} direction="row" alignItems="center" spacing={1.5}>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ width: 84 }}>
                      <LevelMeter level={k} size={12} />
                      <Typography variant="body2" color="text.secondary">
                        {LEVELS[k].label}
                      </Typography>
                    </Stack>
                    <LinearProgress variant="determinate" value={l.total ? (l.done / l.total) * 100 : 0} sx={{ flex: 1, height: 6, borderRadius: 6 }} />
                    <Typography variant="body2" sx={{ fontFamily: FONT_MONO, width: 56, textAlign: 'right' }}>
                      {l.done}/{l.total}
                    </Typography>
                  </Stack>
                );
              })}
            </Stack>
          </Section>

          {/* ───── Сэдвээр ───── */}
          <Section title="Сэдвээр (сул нь эхэндээ)">
            {data.weak.length > 0 && (
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5, p: 1.25, borderRadius: 2, bgcolor: '#FFF8EB' }}>
                <WarningAmberRounded sx={{ color: '#D97706', fontSize: 20 }} />
                <Typography variant="body2">
                  Анхаарах: <b>{data.weak.map((t) => TOPICS[t.key].label).join(', ')}</b>
                </Typography>
              </Stack>
            )}
            <Stack spacing={1}>
              {data.topicList.map((t) => (
                <Stack key={t.key} direction="row" alignItems="center" spacing={1.5}>
                  <Typography variant="body2" sx={{ width: 150, flexShrink: 0 }} noWrap>
                    {TOPICS[t.key].label}
                  </Typography>
                  <LinearProgress variant="determinate" value={t.pct} sx={{ flex: 1, height: 6, borderRadius: 6 }} />
                  <Typography variant="body2" color="text.secondary" sx={{ fontFamily: FONT_MONO, width: 48, textAlign: 'right' }}>
                    {t.done}/{t.total}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Section>

          {/* ───── Хичээл ───── */}
          <Section title="Үзсэн хичээл">
            <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
              {lessons.map((l) => {
                const done = user.watched.includes(l.id);
                return (
                  <Tooltip key={l.id} title={l.title}>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: 2,
                        display: 'grid',
                        placeItems: 'center',
                        fontFamily: FONT_MONO,
                        fontSize: 13,
                        fontWeight: 700,
                        border: '1px solid',
                        borderColor: done ? 'primary.main' : 'divider',
                        bgcolor: done ? 'primary.main' : '#fff',
                        color: done ? '#fff' : 'text.secondary',
                      }}
                    >
                      {String(l.id).padStart(2, '0')}
                    </Box>
                  </Tooltip>
                );
              })}
            </Stack>
          </Section>

          {/* ───── Түүх ───── */}
          <Section title="Бодсон түүх">
            {user.solved.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Одоогоор бодсон бодлого алга.
              </Typography>
            ) : (
              <Stack spacing={1.75}>
                {data.groups.map((g) => (
                  <Box key={g.key}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ fontFamily: FONT_MONO }}>
                      {g.key}
                    </Typography>
                    <Stack spacing={0.5} sx={{ mt: 0.5, pl: 1.5, borderLeft: '2px solid', borderColor: 'primary.light' }}>
                      {g.items.map((p) => (
                        <ProblemLine key={p.id} p={p} />
                      ))}
                    </Stack>
                  </Box>
                ))}
                {data.undated.length > 0 && (
                  <Box>
                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                      Огноо тодорхойгүй ({data.undated.length})
                    </Typography>
                    <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" sx={{ mt: 0.75 }}>
                      {data.undated.map((p) => (
                        <Chip key={p.id} size="small" component={Link} href={`/problems/${p.id}`} clickable label={p.code} title={p.title} sx={{ fontFamily: FONT_MONO }} />
                      ))}
                    </Stack>
                  </Box>
                )}
              </Stack>
            )}
          </Section>
        </Box>
      )}
    </Drawer>
  );
}

function Section({ title, children }) {
  return (
    <>
      <Divider sx={{ my: 2.5 }} />
      <Typography fontWeight={700} sx={{ mb: 1.5 }}>
        {title}
      </Typography>
      {children}
    </>
  );
}

function ProblemLine({ p }) {
  return (
    <Stack component={Link} href={`/problems/${p.id}`} direction="row" spacing={1} alignItems="center" sx={{ textDecoration: 'none', color: 'text.primary', '&:hover': { color: 'primary.main' } }}>
      <Typography variant="body2" sx={{ fontFamily: FONT_MONO, color: 'text.secondary', width: 44 }}>
        {p.code}
      </Typography>
      <Typography variant="body2" noWrap sx={{ flex: 1 }}>
        {p.title}
      </Typography>
      <LevelMeter level={p.level} size={11} />
    </Stack>
  );
}
