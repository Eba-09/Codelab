'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { EditorView, keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import PlayArrowRounded from '@mui/icons-material/PlayArrowRounded';
import FactCheckRounded from '@mui/icons-material/FactCheckRounded';
import RestartAltRounded from '@mui/icons-material/RestartAltRounded';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import CancelRounded from '@mui/icons-material/CancelRounded';
import TimerOffRounded from '@mui/icons-material/TimerOffRounded';
import ErrorRounded from '@mui/icons-material/ErrorRounded';
import { useAuth } from '@/context/AuthContext';
import useLocalSet, { STORAGE_KEYS } from '@/hooks/useLocalSet';
import { FONT_MONO } from '@/theme/theme';

const TEMPLATE = `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);



    return 0;
}
`;

const draftKey = (id) => `codelab:code:${id}`;
const loadDraft = (id) => {
  try {
    return window.localStorage.getItem(draftKey(id));
  } catch {
    return null;
  }
};
const saveDraft = (id, code) => {
  try {
    if (code === TEMPLATE) window.localStorage.removeItem(draftKey(id));
    else window.localStorage.setItem(draftKey(id), code);
  } catch {
    /* ignore */
  }
};

const VERDICT = {
  accepted: { severity: 'success', text: 'Зөв хариу. Бүх тест давлаа.' },
  wrong_answer: { severity: 'error', text: 'Буруу хариу (Wrong Answer)' },
  runtime_error: { severity: 'error', text: 'Ажиллах үеийн алдаа (Runtime Error)' },
  timeout: { severity: 'warning', text: 'Хугацаа хэтэрсэн (Time Limit Exceeded)' },
};

const STATUS = {
  pass: { label: 'Зөв', color: 'success', icon: <CheckCircleRounded /> },
  fail: { label: 'Буруу хариу', color: 'error', icon: <CancelRounded /> },
  timeout: { label: 'Хугацаа хэтэрсэн', color: 'warning', icon: <TimerOffRounded /> },
  runtime_error: { label: 'Ажиллах үеийн алдаа', color: 'error', icon: <ErrorRounded /> },
};

const editorTheme = EditorView.theme({
  '&': { fontSize: '14px', backgroundColor: '#fff' },
  '.cm-content': { fontFamily: FONT_MONO, padding: '12px 0' },
  '.cm-gutters': { backgroundColor: '#F8FAFF', borderRight: '1px solid #E3EAF7', color: '#94A3C4' },
  '.cm-activeLine': { backgroundColor: 'rgba(30,99,233,0.05)' },
  '.cm-activeLineGutter': { backgroundColor: 'rgba(30,99,233,0.08)' },
  '&.cm-focused': { outline: 'none' },
});

export default function CodeWorkspace({ problem }) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { getIdToken, notify } = useAuth();
  const solved = useLocalSet(STORAGE_KEYS.solved);

  const [code, setCode] = useState(TEMPLATE);
  const [tab, setTab] = useState('examples');
  const [customInput, setCustomInput] = useState(problem.examples[0]?.input ?? '');
  const [busy, setBusy] = useState(null); // 'examples' (илгээх) | 'custom'
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); // { kind: 'examples', verdict, cases, ... } | { kind: 'custom', run | compileError }
  const saveTimer = useRef(null);
  const runRef = useRef(null);

  // Ноорог сэргээх (бодлого бүрт тусдаа)
  useEffect(() => {
    setCode(loadDraft(problem.id) ?? TEMPLATE);
    setResult(null);
    setError('');
    setCustomInput(problem.examples[0]?.input ?? '');
  }, [problem.id, problem.examples]);

  const onChange = useCallback(
    (value) => {
      setCode(value);
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => saveDraft(problem.id, value), 500);
    },
    [problem.id],
  );

  const callApi = async (payload) => {
    const token = await getIdToken();
    let res;
    try {
      res = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ code, ...payload }),
      });
    } catch {
      throw new Error('Сервертэй холбогдож чадсангүй. Интернэт холболтоо шалгаад дахин илгээнэ үү.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Алдаа (${res.status})`);
    return data;
  };

  /** Илгээх: жишээ + нууц тестүүдээр серверт шалгуулна */
  const submit = async () => {
    if (busy) return;
    setBusy('examples');
    setError('');
    setTab('examples');
    try {
      const { judge } = await callApi({ problemId: problem.id });
      setResult({ kind: 'examples', ...judge });
      if (judge.verdict === 'accepted') {
        if (!solved.has(problem.id)) {
          solved.toggle(problem.id);
          notify(`Бүх ${judge.total} тест давлаа. Бодлого «Бодсон» гэж тэмдэглэгдлээ.`);
        } else {
          notify(`Бүх ${judge.total} тест давлаа.`);
        }
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };

  const runCustom = async () => {
    if (busy) return;
    setBusy('custom');
    setError('');
    setTab('custom');
    try {
      const {
        results: [r],
      } = await callApi({ inputs: [customInput] });
      setResult(r.status === 'compile_error' ? { kind: 'custom', compileError: r.compileOutput } : { kind: 'custom', run: r });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };

  runRef.current = submit;
  // Ctrl/Cmd + Enter → жишээгээр шалгах
  const extensions = useMemo(
    () => [
      cpp(),
      editorTheme,
      EditorView.lineWrapping,
      Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => (runRef.current?.(), true) }])),
    ],
    [],
  );

  const reset = () => {
    setCode(TEMPLATE);
    saveDraft(problem.id, TEMPLATE);
    setResult(null);
  };

  return (
    <Box>
      <Box sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
        <CodeMirror
          value={code}
          onChange={onChange}
          extensions={extensions}
          height={mobile ? '300px' : '380px'}
          basicSetup={{ tabSize: 4, foldGutter: false, highlightActiveLine: true, autocompletion: true }}
          indentWithTab
          aria-label="C++ код засварлагч"
        />
      </Box>

      {/* ───── Товчнууд ───── */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ sm: 'center' }} sx={{ px: { xs: 2, md: 3 }, py: 2 }}>
        <Button
          variant="contained"
          startIcon={busy === 'examples' ? <CircularProgress size={18} color="inherit" /> : <FactCheckRounded />}
          onClick={submit}
          disabled={Boolean(busy)}
          sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          {busy === 'examples' ? 'Шалгаж байна…' : 'Илгээх'}
        </Button>
        <Button
          variant="outlined"
          startIcon={busy === 'custom' ? <CircularProgress size={18} /> : <PlayArrowRounded />}
          onClick={runCustom}
          disabled={Boolean(busy)}
          sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          Ажиллуулах
        </Button>
        <Box sx={{ flex: 1 }} />
        <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', lg: 'block' }, whiteSpace: 'nowrap' }}>
          Ctrl + Enter — илгээх
        </Typography>
        <Tooltip title="Кодыг анхны загвар руу буцаана">
          <Button color="inherit" startIcon={<RestartAltRounded />} onClick={reset} disabled={Boolean(busy)} sx={{ color: 'text.secondary', whiteSpace: 'nowrap', flexShrink: 0 }}>
            Дахин эхлэх
          </Button>
        </Tooltip>
      </Stack>

      <Box sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: { xs: 1, md: 2 } }}>
          <Tab value="examples" label="Шалгалтын үр дүн" />
          <Tab value="custom" label="Өөрийн оролт" />
        </Tabs>
      </Box>

      <Box sx={{ px: { xs: 2, md: 3 }, pb: 3, pt: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>
            {error}
          </Alert>
        )}

        {tab === 'examples' && <JudgePanel result={result?.kind === 'examples' ? result : null} />}

        {tab === 'custom' && (
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Label>Оролт (stdin)</Label>
              <TextField
                multiline
                minRows={5}
                maxRows={14}
                fullWidth
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                InputProps={{ sx: { fontFamily: FONT_MONO, fontSize: 14 } }}
                placeholder="Оролтоо энд бичнэ үү"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Label>Гаралт (stdout)</Label>
              {result?.kind === 'custom' && result.compileError ? (
                <CompileError text={result.compileError} />
              ) : (
                <>
                  <Mono minHeight={142}>{result?.kind === 'custom' ? result.run.stdout || '(хоосон)' : 'Ажиллуулсны дараа энд гарна.'}</Mono>
                  {result?.kind === 'custom' && <RunMeta r={result.run} />}
                </>
              )}
            </Grid>
          </Grid>
        )}
      </Box>
    </Box>
  );
}

function JudgePanel({ result }) {
  if (!result) {
    return (
      <Typography variant="body2" color="text.secondary">
        «Илгээх» дарвал таны код жишээ болон нууц тестүүд дээр ажиллана. Бүх тестийг давбал бодлого «Бодсон» гэж тэмдэглэгдэнэ.
      </Typography>
    );
  }
  if (result.verdict === 'compile_error') return <CompileError text={result.compileError} />;

  const v = VERDICT[result.verdict] ?? VERDICT.wrong_answer;
  const examples = result.cases.filter((c) => c.kind === 'example');
  const hidden = result.cases.filter((c) => c.kind === 'hidden');

  return (
    <Stack spacing={2}>
      <Alert severity={v.severity} icon={result.verdict === 'accepted' ? <CheckCircleRounded /> : undefined} sx={{ borderRadius: 3 }}>
        <b>{v.text}</b> — {result.passed} / {result.total} тест зөв.
      </Alert>

      {hidden.length > 0 && (
        <Box>
          <Label>Нууц тестүүд</Label>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {hidden.map((c) => {
              const s = STATUS[c.status] ?? STATUS.runtime_error;
              return (
                <Tooltip key={c.index} title={`${s.label} · ${c.timeMs} ms`}>
                  <Chip size="small" color={s.color} icon={s.icon} label={`Тест ${c.index}`} variant={c.status === 'pass' ? 'outlined' : 'filled'} />
                </Tooltip>
              );
            })}
          </Stack>
          {hidden.some((c) => c.status !== 'pass') && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Нууц тестийн оролтыг харуулахгүй. Хязгаарын утгууд (хамгийн бага, хамгийн их тоо, n = 1, long long хэрэгтэй эсэх) дээр кодоо «Өөрийн оролт» хэсэгт туршаарай.
            </Typography>
          )}
        </Box>
      )}

      {examples.map((c) => {
        const s = STATUS[c.status] ?? STATUS.runtime_error;
        return (
          <Box key={c.index} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, p: 2 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: c.status === 'pass' ? 0 : 1.5 }}>
              <Typography fontWeight={700}>Жишээ {c.index}</Typography>
              <Chip size="small" color={s.color} icon={s.icon} label={s.label} variant="outlined" />
              <Box sx={{ flex: 1 }} />
              <Typography variant="caption" color="text.secondary" sx={{ fontFamily: FONT_MONO }}>
                {c.timeMs} ms
              </Typography>
            </Stack>
            {c.status !== 'pass' && (
              <Grid container spacing={1.5}>
                <Grid item xs={12} md={4}>
                  <Label>Оролт</Label>
                  <Mono>{c.input || '(хоосон)'}</Mono>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <Label>Хүлээгдэж буй</Label>
                  <Mono>{c.expected}</Mono>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <Label>Таны гаралт</Label>
                  <Mono error>{c.got || '(хоосон)'}</Mono>
                </Grid>
                {c.stderr && (
                  <Grid item xs={12}>
                    <Label>Алдааны мэдээлэл (stderr)</Label>
                    <Mono error>{c.stderr}</Mono>
                  </Grid>
                )}
              </Grid>
            )}
          </Box>
        );
      })}
    </Stack>
  );
}

function RunMeta({ r }) {
  const s = r.status === 'ok' ? null : STATUS[r.status] ?? STATUS.runtime_error;
  return (
    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
      {s && <Chip size="small" color={s.color} icon={s.icon} label={s.label} variant="outlined" />}
      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: FONT_MONO }}>
        {r.timeMs} ms
      </Typography>
      {r.stderr && (
        <Typography variant="caption" color="error.main" sx={{ fontFamily: FONT_MONO, whiteSpace: 'pre-wrap' }}>
          {r.stderr}
        </Typography>
      )}
    </Stack>
  );
}

function CompileError({ text }) {
  return (
    <Box>
      <Alert severity="error" sx={{ borderRadius: 3, mb: 1.5 }}>
        <b>Хөрвүүлэлтийн алдаа (Compile Error)</b> — доорх мөрийг засаад дахин илгээнэ үү.
      </Alert>
      <Mono error>{text}</Mono>
    </Box>
  );
}

function Label({ children }) {
  return (
    <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
      {children}
    </Typography>
  );
}

function Mono({ children, error, minHeight }) {
  return (
    <Box
      component="pre"
      sx={{
        m: 0,
        p: 1.5,
        minHeight,
        maxHeight: 260,
        overflow: 'auto',
        borderRadius: 2,
        border: '1px solid',
        borderColor: error ? '#F5C2CF' : 'divider',
        bgcolor: error ? '#FFF6F8' : '#F8FAFF',
        fontFamily: FONT_MONO,
        fontSize: 13.5,
        lineHeight: 1.6,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}
    >
      {children}
    </Box>
  );
}
