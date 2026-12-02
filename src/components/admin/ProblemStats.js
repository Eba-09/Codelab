'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Button,
  FormControl,
  Grid,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { LevelChip } from '@/components/common/Chips';
import { LEVELS, TOPICS } from '@/data/topics';
import { FONT_MONO } from '@/theme/theme';
import { problemStats } from './adminUtils';

const PAGE = 30;

export default function ProblemStats({ students, problems, topics }) {
  const [order, setOrder] = useState('asc'); // asc: хамгийн бага бодогдсон эхэндээ
  const [level, setLevel] = useState('all');
  const [topic, setTopic] = useState('all');
  const [showAll, setShowAll] = useState(false);

  const stats = useMemo(() => problemStats(students, problems), [students, problems]);

  const summary = useMemo(() => {
    const none = stats.filter((p) => p.solvedBy === 0).length;
    const all = students.length ? stats.filter((p) => p.solvedBy === students.length).length : 0;
    const most = [...stats].sort((a, b) => b.solvedBy - a.solvedBy || a.id - b.id).filter((p) => p.solvedBy > 0).slice(0, 5);
    return { none, all, most };
  }, [stats, students.length]);

  const list = useMemo(() => {
    const f = stats.filter((p) => (level === 'all' || p.level === level) && (topic === 'all' || p.topics.includes(topic)));
    f.sort((a, b) => (order === 'asc' ? a.solvedBy - b.solvedBy : b.solvedBy - a.solvedBy) || a.id - b.id);
    return f;
  }, [stats, level, topic, order]);

  if (students.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 5, textAlign: 'center' }}>
        <Typography color="text.secondary">Сурагч нэмэгдсэний дараа бодлогын статистик гарна.</Typography>
      </Paper>
    );
  }

  const visible = showAll ? list : list.slice(0, PAGE);

  return (
    <Stack spacing={3}>
      <Box>
      <Grid container spacing={{ xs: 1.25, sm: 2 }}>
        <Grid item xs={6} md={3}>
          <Card label="Сурагч" value={students.length} />
        </Grid>
        <Grid item xs={6} md={3}>
          <Card label="Нэг ч сурагч бодоогүй" value={summary.none} />
        </Grid>
        <Grid item xs={6} md={3}>
          <Card label="Бүх сурагч бодсон" value={summary.all} />
        </Grid>
        <Grid item xs={6} md={3}>
          <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
              Хамгийн их бодогдсон
            </Typography>
            <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
              {summary.most.length === 0 ? (
                <Typography variant="body2">—</Typography>
              ) : (
                summary.most.map((p) => (
                  <Box key={p.id} component={Link} href={`/problems/${p.id}`} title={p.title} sx={{ fontFamily: FONT_MONO, fontSize: 12.5, fontWeight: 700, color: 'primary.main', textDecoration: 'none', mr: 0.75 }}>
                    {p.code}
                  </Box>
                ))
              )}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
      </Box>

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }} sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ flex: 1 }}>
            <Typography fontWeight={700}>Бодлого бүрийн гүйцэтгэл</Typography>
            <Typography variant="body2" color="text.secondary">
              Анги хаана гацаж байгааг харж, хичээлээ тааруулаарай.
            </Typography>
          </Box>
          <ToggleButtonGroup size="small" exclusive value={order} onChange={(_, v) => v && setOrder(v)}>
            <ToggleButton value="asc" sx={{ textTransform: 'none' }}>
              Бага бодогдсон
            </ToggleButton>
            <ToggleButton value="desc" sx={{ textTransform: 'none' }}>
              Их бодогдсон
            </ToggleButton>
          </ToggleButtonGroup>
          <Stack direction="row" spacing={1}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel id="ps-level">Түвшин</InputLabel>
              <Select labelId="ps-level" label="Түвшин" value={level} onChange={(e) => setLevel(e.target.value)}>
                <MenuItem value="all">Бүгд</MenuItem>
                {Object.entries(LEVELS).map(([k, v]) => (
                  <MenuItem key={k} value={k}>
                    {v.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel id="ps-topic">Сэдэв</InputLabel>
              <Select labelId="ps-topic" label="Сэдэв" value={topic} onChange={(e) => setTopic(e.target.value)}>
                <MenuItem value="all">Бүх сэдэв</MenuItem>
                {topics.map((t) => (
                  <MenuItem key={t} value={t}>
                    {TOPICS[t].label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        <TableContainer>
          <Table size="small" sx={{ minWidth: 560 }}>
            <TableHead>
              <TableRow>
                <TableCell width={80}>Дугаар</TableCell>
                <TableCell>Бодлого</TableCell>
                <TableCell width={110}>Түвшин</TableCell>
                <TableCell width={260}>Бодсон сурагч</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell sx={{ fontFamily: FONT_MONO, color: 'text.secondary' }}>{p.code}</TableCell>
                  <TableCell>
                    <Box component={Link} href={`/problems/${p.id}`} sx={{ color: 'text.primary', textDecoration: 'none', fontWeight: 600, '&:hover': { color: 'primary.main' } }}>
                      {p.title}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <LevelChip level={p.level} />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <LinearProgress variant="determinate" value={p.pct} sx={{ flex: 1, height: 6, borderRadius: 6 }} />
                      <Typography variant="body2" sx={{ fontFamily: FONT_MONO, width: 74, textAlign: 'right' }}>
                        {p.solvedBy}/{students.length}
                      </Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {list.length > PAGE && (
          <Box sx={{ p: 1.5, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
            <Button onClick={() => setShowAll((v) => !v)}>{showAll ? 'Хураах' : `Бүгдийг харах (${list.length})`}</Button>
          </Box>
        )}
      </Paper>
    </Stack>
  );
}

function Card({ label, value }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
      <Typography sx={{ fontSize: 24, fontWeight: 800, lineHeight: 1.1 }}>{value}</Typography>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Paper>
  );
}
