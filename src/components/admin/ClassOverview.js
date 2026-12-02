'use client';

import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography,
} from '@mui/material';
import FileDownloadRounded from '@mui/icons-material/FileDownloadRounded';
import SchoolRounded from '@mui/icons-material/SchoolRounded';
import TrendingUpRounded from '@mui/icons-material/TrendingUpRounded';
import BoltRounded from '@mui/icons-material/BoltRounded';
import BedtimeRounded from '@mui/icons-material/BedtimeRounded';
import EmojiEventsRounded from '@mui/icons-material/EmojiEventsRounded';
import { UserAvatar } from '@/components/auth/UserMenu';
import { LevelMeter } from '@/components/common/Chips';
import { LEVELS, TOPICS } from '@/data/topics';
import { FONT_MONO } from '@/theme/theme';
import { buildCsv, daysSince, downloadText, fmtDate, heatColor, isInactive, relativeDay, summarize } from './adminUtils';

const SORTS = {
  solved: (a, b) => b.s.total - a.s.total || a.u.displayName.localeCompare(b.u.displayName, 'mn'),
  active: (a, b) => (daysSince(a.u.lastActiveAt) ?? 9999) - (daysSince(b.u.lastActiveAt) ?? 9999),
  name: (a, b) => a.u.displayName.localeCompare(b.u.displayName, 'mn'),
};

export default function ClassOverview({ students, loading, problems, lessons, topics, onOpen }) {
  const [sort, setSort] = useState('solved');

  const rows = useMemo(() => students.map((u) => ({ u, s: summarize(u, problems, topics) })), [students, problems, topics]);
  const sorted = useMemo(() => [...rows].sort(SORTS[sort]), [rows, sort]);
  const rankById = useMemo(() => new Map([...rows].sort(SORTS.solved).map((r, i) => [r.u.id, i + 1])), [rows]);

  const kpi = useMemo(() => {
    const n = rows.length;
    const totalSolved = rows.reduce((a, r) => a + r.s.total, 0);
    const active = rows.filter((r) => !isInactive(r.u)).length;
    return { n, avg: n ? Math.round((totalSolved / n) * 10) / 10 : 0, active, inactive: n - active };
  }, [rows]);

  // Ангийн дундаж сэдэв бүрээр
  const classTopic = useMemo(
    () =>
      Object.fromEntries(
        topics.map((t) => [t, rows.length ? Math.round(rows.reduce((a, r) => a + r.s.byTopic[t].pct, 0) / rows.length) : 0]),
      ),
    [rows, topics],
  );

  const exportCsv = () => {
    const d = new Date();
    const name = `codelab-angi-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.csv`;
    downloadText(name, buildCsv(sorted.map((r) => r.u), problems, lessons, topics));
  };

  if (loading && students.length === 0) {
    return (
      <Stack spacing={2}>
        <Skeleton variant="rounded" height={90} />
        <Skeleton variant="rounded" height={320} />
      </Stack>
    );
  }

  if (students.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 5, textAlign: 'center' }}>
        <SchoolRounded sx={{ fontSize: 44, color: 'text.disabled' }} />
        <Typography fontWeight={700} sx={{ mt: 1 }}>
          Одоогоор сурагч алга
        </Typography>
        <Typography color="text.secondary" variant="body2">
          «Бүх хэрэглэгч» таб дээрээс сурагчдаа хайж олоод «Сурагч» унтраалгыг асаана уу.
        </Typography>
      </Paper>
    );
  }

  return (
    <Stack spacing={3}>
      {/* ───── Тоон үзүүлэлт ───── */}
      <Box>
      <Grid container spacing={{ xs: 1.25, sm: 2 }}>
        <Kpi icon={<SchoolRounded />} label="Сурагч" value={kpi.n} />
        <Kpi icon={<TrendingUpRounded />} label="Дунджаар бодсон" value={kpi.avg} />
        <Kpi icon={<BoltRounded />} label={`${7} хоногт идэвхтэй`} value={`${kpi.active}/${kpi.n}`} />
        <Kpi icon={<BedtimeRounded />} label="Идэвхгүй (7+ хоног)" value={kpi.inactive} warn={kpi.inactive > 0} />
      </Grid>
      </Box>

      {/* ───── Чансаа ───── */}
      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ flex: 1 }}>
            <EmojiEventsRounded color="primary" />
            <Typography fontWeight={700}>Ангийн чансаа</Typography>
          </Stack>
          <Button variant="outlined" size="small" startIcon={<FileDownloadRounded />} onClick={exportCsv}>
            Excel (CSV) татах
          </Button>
        </Stack>
        <TableContainer>
          <Table size="small" sx={{ minWidth: 720 }}>
            <TableHead>
              <TableRow>
                <TableCell width={48}>#</TableCell>
                <TableCell>
                  <TableSortLabel active={sort === 'name'} direction="asc" onClick={() => setSort('name')}>
                    Сурагч
                  </TableSortLabel>
                </TableCell>
                <TableCell align="right">
                  <TableSortLabel active={sort === 'solved'} direction="desc" onClick={() => setSort('solved')}>
                    Бодсон
                  </TableSortLabel>
                </TableCell>
                {Object.keys(LEVELS).map((k) => (
                  <TableCell key={k} align="right">
                    <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="flex-end">
                      <LevelMeter level={k} size={11} />
                      <span>{LEVELS[k].label}</span>
                    </Stack>
                  </TableCell>
                ))}
                <TableCell align="right">Хичээл</TableCell>
                <TableCell>
                  <TableSortLabel active={sort === 'active'} direction="asc" onClick={() => setSort('active')}>
                    Сүүлд идэвхтэй
                  </TableSortLabel>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sorted.map(({ u, s }) => {
                const rank = rankById.get(u.id);
                const inactive = isInactive(u);
                return (
                  <TableRow key={u.id} hover onClick={() => onOpen(u)} sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}>
                    <TableCell sx={{ fontFamily: FONT_MONO, fontWeight: 700, color: rank <= 3 ? 'primary.main' : 'text.secondary' }}>{rank}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1.25} alignItems="center">
                        <UserAvatar user={{ photoURL: u.photoURL, email: u.email }} profile={{ displayName: u.displayName }} size={30} />
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {u.displayName || 'Нэргүй'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                            {u.email}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: FONT_MONO, fontWeight: 700 }}>
                      {s.total}
                    </TableCell>
                    {Object.keys(LEVELS).map((k) => (
                      <TableCell key={k} align="right" sx={{ fontFamily: FONT_MONO, color: 'text.secondary' }}>
                        {s.byLevel[k].done}
                      </TableCell>
                    ))}
                    <TableCell align="right" sx={{ fontFamily: FONT_MONO, color: 'text.secondary' }}>
                      {u.watched.length}/{lessons.length}
                    </TableCell>
                    <TableCell>
                      {inactive ? (
                        <Tooltip title={fmtDate(u.lastActiveAt)}>
                          <Chip size="small" color="warning" variant="outlined" icon={<BedtimeRounded />} label={relativeDay(u.lastActiveAt)} />
                        </Tooltip>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          {relativeDay(u.lastActiveAt)}
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* ───── Heatmap ───── */}
      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography fontWeight={700}>Сэдвээрх гүйцэтгэл</Typography>
          <Typography variant="body2" color="text.secondary">
            Нүд бүр — тухайн сурагч сэдвийн бодлогуудын хэдэн хувийг бодсон. Цайвар багана — анги бүхэлдээ сул сэдэв.
          </Typography>
        </Box>
        <Box sx={{ overflowX: 'auto' }}>
          <Box component="table" sx={{ borderCollapse: 'separate', borderSpacing: '3px', p: 1.5, minWidth: '100%' }}>
            <thead>
              <tr>
                <Box component="th" sx={{ position: 'sticky', left: 0, bgcolor: '#fff', zIndex: 1, minWidth: 140 }} />
                {topics.map((t) => (
                  <Box component="th" key={t} sx={{ verticalAlign: 'bottom', p: 0, pb: 0.5 }}>
                    <Tooltip title={TOPICS[t].label}>
                      <Box
                        sx={{
                          writingMode: 'vertical-rl',
                          transform: 'rotate(180deg)',
                          fontSize: 12,
                          fontWeight: 600,
                          color: 'text.secondary',
                          maxHeight: 130,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          mx: 'auto',
                        }}
                      >
                        {TOPICS[t].label}
                      </Box>
                    </Tooltip>
                  </Box>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map(({ u, s }) => (
                <tr key={u.id}>
                  <Box
                    component="td"
                    onClick={() => onOpen(u)}
                    sx={{ position: 'sticky', left: 0, bgcolor: '#fff', zIndex: 1, pr: 1, cursor: 'pointer', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', '&:hover': { color: 'primary.main' } }}
                  >
                    {u.displayName || u.email}
                  </Box>
                  {topics.map((t) => (
                    <HeatCell key={t} pct={s.byTopic[t].pct} title={`${u.displayName}: ${TOPICS[t].label} — ${s.byTopic[t].done}/${s.byTopic[t].total}`} />
                  ))}
                </tr>
              ))}
              <tr>
                <Box component="td" sx={{ position: 'sticky', left: 0, bgcolor: '#fff', zIndex: 1, pr: 1, pt: 1, fontSize: 13, fontWeight: 800 }}>
                  Ангийн дундаж
                </Box>
                {topics.map((t) => (
                  <HeatCell key={t} pct={classTopic[t]} title={`Анги: ${TOPICS[t].label} — дунджаар ${classTopic[t]}%`} strong />
                ))}
              </tr>
            </tbody>
          </Box>
        </Box>
      </Paper>
    </Stack>
  );
}

function HeatCell({ pct, title, strong }) {
  const c = heatColor(pct);
  return (
    <Tooltip title={title}>
      <Box
        component="td"
        sx={{
          width: 40,
          minWidth: 40,
          height: 30,
          textAlign: 'center',
          borderRadius: 1.5,
          bgcolor: c.bg,
          color: c.fg,
          fontFamily: FONT_MONO,
          fontSize: 11.5,
          fontWeight: strong ? 800 : 600,
          outline: strong ? '1px solid #C9D8F8' : 'none',
        }}
      >
        {pct}
      </Box>
    </Tooltip>
  );
}

function Kpi({ icon, label, value, warn }) {
  return (
    <Grid item xs={6} md={3}>
      <Paper variant="outlined" sx={{ p: { xs: 1.75, sm: 2.25 }, display: 'flex', alignItems: 'center', gap: 1.5, height: '100%' }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            flexShrink: 0,
            borderRadius: 2.5,
            display: 'grid',
            placeItems: 'center',
            bgcolor: warn ? '#FFF4E0' : 'rgba(30,99,233,0.1)',
            color: warn ? '#D97706' : 'primary.main',
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: { xs: 20, sm: 24 }, fontWeight: 800, lineHeight: 1.1 }}>{value}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: 12, sm: 13.5 } }} noWrap>
            {label}
          </Typography>
        </Box>
      </Paper>
    </Grid>
  );
}
