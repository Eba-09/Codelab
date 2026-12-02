'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Grid,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import EditRounded from '@mui/icons-material/EditRounded';
import CheckRounded from '@mui/icons-material/CheckRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import LoginRounded from '@mui/icons-material/LoginRounded';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import SchoolRounded from '@mui/icons-material/SchoolRounded';
import CodeRounded from '@mui/icons-material/CodeRounded';
import OndemandVideoRounded from '@mui/icons-material/OndemandVideoRounded';
import { useAuth } from '@/context/AuthContext';
import { UserAvatar } from './UserMenu';
import Reveal from '@/components/common/Reveal';
import { LevelMeter } from '@/components/common/Chips';
import { LEVELS, TOPICS } from '@/data/topics';
import { FONT_MONO } from '@/theme/theme';

export default function ProfileView({ problems, lessons }) {
  const { enabled, user, profile, loading, progress, progressReady, openAuth, signOut, updateName, notify } = useAuth();

  const stats = useMemo(() => {
    const solved = progress.solved;
    const byLevel = Object.keys(LEVELS).map((k) => {
      const all = problems.filter((p) => p.level === k);
      return { key: k, total: all.length, done: all.filter((p) => solved.has(p.id)).length };
    });
    const topicKeys = Object.keys(TOPICS).filter((t) => problems.some((p) => p.topics.includes(t)));
    const byTopic = topicKeys.map((t) => {
      const all = problems.filter((p) => p.topics.includes(t));
      return { key: t, total: all.length, done: all.filter((p) => solved.has(p.id)).length };
    });
    const solvedList = problems.filter((p) => solved.has(p.id));
    const watchedCount = lessons.filter((l) => progress.watched.has(l.id)).length;
    return { byLevel, byTopic, solvedList, watchedCount };
  }, [problems, lessons, progress]);

  if (!enabled) {
    return (
      <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center' }}>
        <Typography color="text.secondary">Бүртгэлийн систем идэвхжээгүй байна.</Typography>
      </Container>
    );
  }

  if (loading || (user && !progressReady)) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 16 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 8, md: 12 } }}>
        <Paper variant="outlined" sx={{ p: { xs: 4, sm: 6 }, textAlign: 'center' }}>
          <Box sx={{ width: 64, height: 64, mx: 'auto', mb: 2, borderRadius: 4, display: 'grid', placeItems: 'center', bgcolor: 'rgba(30,99,233,0.1)', color: 'primary.main' }}>
            <SchoolRounded sx={{ fontSize: 34 }} />
          </Box>
          <Typography variant="h5" fontWeight={800}>
            Профайлаа харахын тулд нэвтэрнэ үү
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
            Нэвтэрсэн үед таны ахиц бүх төхөөрөмж дээр хадгалагдана.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
            <Button variant="contained" size="large" startIcon={<LoginRounded />} onClick={() => openAuth('signin')}>
              Нэвтрэх
            </Button>
            <Button variant="outlined" size="large" onClick={() => openAuth('signup')}>
              Бүртгүүлэх
            </Button>
          </Stack>
        </Paper>
      </Container>
    );
  }

  const solvedCount = progress.solved.size;
  const joined = profile?.createdAt?.toDate?.();

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      {/* ───── Толгой ───── */}
      <Reveal>
        <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 3.5 }, mb: 3 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5} alignItems={{ sm: 'center' }}>
            <UserAvatar user={user} profile={profile} size={72} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <NameEditor
                name={profile?.displayName || user.displayName || ''}
                onSave={async (name) => {
                  await updateName(name);
                  notify('Нэр шинэчлэгдлээ.');
                }}
              />
              <Typography color="text.secondary" noWrap>
                {user.email}
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
                {profile?.student && <Chip size="small" icon={<SchoolRounded />} label="Сургалтын сурагч" color="primary" />}
                {joined && <Chip size="small" variant="outlined" label={`Бүртгүүлсэн: ${joined.getFullYear()}.${String(joined.getMonth() + 1).padStart(2, '0')}.${String(joined.getDate()).padStart(2, '0')}`} />}
              </Stack>
            </Box>
            <Button color="inherit" startIcon={<LogoutRounded />} onClick={signOut} sx={{ color: 'text.secondary', alignSelf: { xs: 'flex-start', sm: 'center' } }}>
              Гарах
            </Button>
          </Stack>
        </Paper>
      </Reveal>

      {/* ───── Тоон үзүүлэлт ───── */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <StatCard
            icon={<CodeRounded />}
            label="Бодсон бодлого"
            value={solvedCount}
            total={problems.length}
            action={<Button component={Link} href="/problems" size="small">Бодлогын сан</Button>}
          >
            <Stack spacing={1.25} sx={{ mt: 2 }}>
              {stats.byLevel.map((l) => (
                <Stack key={l.key} direction="row" alignItems="center" spacing={1.5}>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ width: 84 }}>
                    <LevelMeter level={l.key} size={12} />
                    <Typography variant="body2" color="text.secondary">
                      {LEVELS[l.key].label}
                    </Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={l.total ? (l.done / l.total) * 100 : 0} sx={{ flex: 1, height: 6, borderRadius: 6 }} />
                  <Typography variant="body2" sx={{ fontFamily: FONT_MONO, width: 64, textAlign: 'right' }}>
                    {l.done}/{l.total}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </StatCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <StatCard
            icon={<OndemandVideoRounded />}
            label="Үзсэн хичээл"
            value={stats.watchedCount}
            total={lessons.length}
            action={<Button component={Link} href="/lessons" size="small">Хичээлүүд</Button>}
          >
            <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" sx={{ mt: 2 }}>
              {lessons.map((l) => {
                const done = progress.watched.has(l.id);
                return (
                  <Tooltip key={l.id} title={l.title}>
                    <Box
                      component={Link}
                      href={`/lessons/${l.id}`}
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2.5,
                        display: 'grid',
                        placeItems: 'center',
                        fontWeight: 700,
                        fontFamily: FONT_MONO,
                        fontSize: 14,
                        textDecoration: 'none',
                        border: '1px solid',
                        borderColor: done ? 'primary.main' : 'divider',
                        bgcolor: done ? 'primary.main' : '#fff',
                        color: done ? '#fff' : 'text.secondary',
                        transition: 'all .2s',
                        '&:hover': { borderColor: 'primary.main' },
                      }}
                    >
                      {String(l.id).padStart(2, '0')}
                    </Box>
                  </Tooltip>
                );
              })}
            </Stack>
          </StatCard>
        </Grid>
      </Grid>

      {/* ───── Сэдвээр ───── */}
      <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 3 }, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Сэдвээр
        </Typography>
        <Grid container spacing={2}>
          {stats.byTopic.map((t) => (
            <Grid item xs={12} sm={6} md={4} key={t.key}>
              <Box component={Link} href={`/problems?topic=${t.key}`} sx={{ display: 'block', textDecoration: 'none', color: 'text.primary', '&:hover .lbl': { color: 'primary.main' } }}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography className="lbl" variant="body2" fontWeight={600}>
                    {TOPICS[t.key].label}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontFamily: FONT_MONO }}>
                    {t.done}/{t.total}
                  </Typography>
                </Stack>
                <LinearProgress variant="determinate" value={(t.done / t.total) * 100} sx={{ height: 6, borderRadius: 6 }} />
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* ───── Бодсон бодлогууд ───── */}
      <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 3 } }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Бодсон бодлогууд
        </Typography>
        {stats.solvedList.length === 0 ? (
          <Typography color="text.secondary">
            Одоогоор бодсон бодлого алга.{' '}
            <Box component={Link} href="/problems" sx={{ color: 'primary.main', fontWeight: 600 }}>
              Эхний бодлогоо сонгох →
            </Box>
          </Typography>
        ) : (
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {stats.solvedList.map((p) => (
              <Chip
                key={p.id}
                component={Link}
                href={`/problems/${p.id}`}
                clickable
                label={`${p.code} · ${p.title}`}
                sx={{ bgcolor: '#F1F5FC', border: '1px solid #E1E8F5', fontWeight: 500, '&:hover': { bgcolor: '#E6EEFD', color: 'primary.main' } }}
              />
            ))}
          </Stack>
        )}
      </Paper>
    </Container>
  );
}

function StatCard({ icon, label, value, total, action, children }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 3 }, height: '100%' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Box sx={{ width: 40, height: 40, borderRadius: 2.5, display: 'grid', placeItems: 'center', bgcolor: 'rgba(30,99,233,0.1)', color: 'primary.main' }}>{icon}</Box>
          <Typography fontWeight={700}>{label}</Typography>
        </Stack>
        {action}
      </Stack>
      <Stack direction="row" alignItems="baseline" spacing={1} sx={{ mt: 2 }}>
        <Typography sx={{ fontSize: 36, fontWeight: 800, lineHeight: 1 }}>{value}</Typography>
        <Typography color="text.secondary">/ {total}</Typography>
      </Stack>
      <LinearProgress variant="determinate" value={total ? (value / total) * 100 : 0} sx={{ mt: 1.5, height: 8, borderRadius: 8 }} />
      {children}
    </Paper>
  );
}

function NameEditor({ name, onSave }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [saving, setSaving] = useState(false);

  if (!editing) {
    return (
      <Stack direction="row" alignItems="center" spacing={0.5}>
        <Typography variant="h5" fontWeight={800} noWrap>
          {name || 'Нэргүй хэрэглэгч'}
        </Typography>
        <Tooltip title="Нэр засах">
          <IconButton
            size="small"
            onClick={() => {
              setValue(name);
              setEditing(true);
            }}
          >
            <EditRounded fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    );
  }

  const save = async () => {
    const v = value.trim();
    if (!v || v === name) return setEditing(false);
    setSaving(true);
    try {
      await onSave(v);
      setEditing(false);
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  return (
    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.5 }}>
      <TextField
        size="small"
        value={value}
        autoFocus
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') save();
          if (e.key === 'Escape') setEditing(false);
        }}
        inputProps={{ maxLength: 40, 'aria-label': 'Нэр' }}
        disabled={saving}
      />
      <IconButton color="primary" onClick={save} disabled={saving} aria-label="Хадгалах">
        <CheckRounded />
      </IconButton>
      <IconButton onClick={() => setEditing(false)} disabled={saving} aria-label="Болих">
        <CloseRounded />
      </IconButton>
    </Stack>
  );
}
