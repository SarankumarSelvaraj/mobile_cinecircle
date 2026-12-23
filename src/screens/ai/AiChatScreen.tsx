/*************************************************
 * CineCircle
 * AiChatScreen.tsx
 * Created by Sarankumar on 10/01/2025
 * Copyright ©
 *************************************************/

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { scale, moderateScale } from 'react-native-size-matters';
import { MainStackParamList } from '../../navigations/navigationParamsList';
import { COLOR, FONT_SIZE, FONT_WEIGHT, END_POINT } from '../../configs';
import { useAppSelector, useToast } from '../../hooks';
import { AiHistoryMessage } from '../../redux/services/aiService';

// ─── Types ───────────────────────────────────────────────────────────────────

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  pending?: boolean;
  error?: boolean;
  movieContextTitle?: string | null;
}

type PanelView = 'chat' | 'history';

type Props = NativeStackScreenProps<MainStackParamList, 'AiChat'>;

// ─── Suggestions ─────────────────────────────────────────────────────────────

const SUGGESTIONS = [
  'Recommend a mind-bending thriller',
  'Best Indian regional films to start with',
  "What's a great film for a Friday night?",
  'Underrated sci-fi films from the 2010s',
  'Films like Parasite',
];

const MOVIE_PAGE_SUGGESTIONS = (title: string) => [
  `Why is ${title} considered a classic?`,
  `Films similar to ${title}`,
  `What themes does ${title} explore?`,
  `Who else directed films like ${title}?`,
];

// ─── Date helpers ─────────────────────────────────────────────────────────────

function dateLabel(iso: string): string {
  if (!iso) { return 'Earlier'; }
  const d = new Date(iso);
  if (isNaN(d.getTime())) { return 'Earlier'; }
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86_400_000);
  if (diffDays === 0) { return 'Today'; }
  if (diffDays === 1) { return 'Yesterday'; }
  if (diffDays < 7) { return d.toLocaleDateString(undefined, { weekday: 'long' }); }
  if (diffDays < 365) { return d.toLocaleDateString(undefined, { month: 'long', day: 'numeric' }); }
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

function timeLabel(iso: string): string {
  if (!iso) { return ''; }
  const d = new Date(iso);
  if (isNaN(d.getTime())) { return ''; }
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function groupHistoryByDate(messages: AiHistoryMessage[]) {
  const pairs: Array<{ user: AiHistoryMessage; assistant: AiHistoryMessage | null }> = [];
  for (let i = 0; i < messages.length; i++) {
    if (messages[i].role === 'user') {
      const next = messages[i + 1];
      pairs.push({ user: messages[i], assistant: next?.role === 'assistant' ? next : null });
      if (next?.role === 'assistant') { i++; }
    }
  }
  const groups: Array<{ label: string; pairs: typeof pairs }> = [];
  for (const pair of pairs) {
    const label = dateLabel(pair.user.createdAt);
    const last = groups[groups.length - 1];
    if (last && last.label === label) { last.pairs.push(pair); }
    else { groups.push({ label, pairs: [pair] }); }
  }
  return groups;
}

// ─── Typing dots ─────────────────────────────────────────────────────────────

function TypingDots() {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setFrame(f => (f + 1) % 3), 400);
    return () => clearInterval(id);
  }, []);
  return (
    <View style={typingStyles.row}>
      {[0, 1, 2].map(i => (
        <View key={i} style={[typingStyles.dot, frame === i && typingStyles.dotActive]} />
      ))}
    </View>
  );
}

const typingStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: scale(5), paddingVertical: scale(4), paddingHorizontal: scale(2) },
  dot: { width: scale(7), height: scale(7), borderRadius: scale(4), backgroundColor: COLOR.grey700, opacity: 0.5 },
  dotActive: { backgroundColor: COLOR.primary1, opacity: 1 },
});

// ═══════════════════════════════════════════════════════════════════════════════
// ─── Markdown Renderer ────────────────────────────────────────────────────────
// Parses and renders the markdown that an LLM (Claude/Groq) typically produces:
//   • h1 / h2 / h3 headings
//   • **bold**, *italic*, `inline code`
//   • ``` fenced code blocks with optional language label
//   • - / * / + unordered lists  and  1. ordered lists
//   • > blockquotes
//   • --- horizontal rules
//   • plain paragraphs
// ═══════════════════════════════════════════════════════════════════════════════

type MdToken =
  | { type: 'h1' | 'h2' | 'h3'; text: string }
  | { type: 'hr' }
  | { type: 'code_block'; lang: string; code: string }
  | { type: 'blockquote'; lines: string[] }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'paragraph'; text: string }
  | { type: 'blank' };

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, '')   // strip leading/trailing pipes
    .split('|')
    .map(c => c.trim());
}

function isTableSeparator(line: string): boolean {
  return /^\|?[\s\-|:]+\|?$/.test(line.trim()) && line.includes('-');
}

function tokenize(raw: string): MdToken[] {
  const lines = raw.split('\n');
  const tokens: MdToken[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Fenced code block
    if (/^```/.test(trimmed)) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i++;
      }
      tokens.push({ type: 'code_block', lang, code: codeLines.join('\n') });
      i++;
      continue;
    }

    // Horizontal rule (must check before table, --- is ambiguous)
    if (/^(\*{3,}|_{3,})$/.test(trimmed) || /^-{3,}$/.test(trimmed)) {
      // Only treat as HR if the next line is NOT a table separator context
      tokens.push({ type: 'hr' });
      i++;
      continue;
    }

    // Headings
    const hMatch = trimmed.match(/^(#{1,3}) (.+)/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      tokens.push({ type: level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3', text });
      i++;
      continue;
    }

    // Table — a line starting with | and followed by a separator row
    if (/^\|/.test(trimmed) || (trimmed.includes('|') && !trimmed.startsWith('>'))) {
      // Look ahead: if next non-empty line is a separator, treat as table
      const nextLine = lines[i + 1]?.trim() ?? '';
      if (isTableSeparator(nextLine)) {
        const headers = splitTableRow(trimmed);
        i += 2; // skip header + separator
        const rows: string[][] = [];
        while (i < lines.length && /\|/.test(lines[i])) {
          const r = lines[i].trim();
          if (r !== '' && !isTableSeparator(r)) {
            rows.push(splitTableRow(r));
          }
          i++;
        }
        tokens.push({ type: 'table', headers, rows });
        continue;
      }
    }

    // Blockquote
    if (/^>/.test(trimmed)) {
      const bqLines: string[] = [];
      while (i < lines.length && /^>/.test(lines[i].trim())) {
        bqLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      tokens.push({ type: 'blockquote', lines: bqLines });
      continue;
    }

    // Unordered list
    if (/^[-*+] /.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+] /.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+] /, ''));
        i++;
      }
      tokens.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+\. /.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\. /, ''));
        i++;
      }
      tokens.push({ type: 'ol', items });
      continue;
    }

    // Blank line
    if (trimmed === '') {
      tokens.push({ type: 'blank' });
      i++;
      continue;
    }

    // Paragraph — stop at any structural element
    const paraLines: string[] = [];
    while (i < lines.length) {
      const l = lines[i].trim();
      if (l === '') { break; }
      if (/^#{1,3} /.test(l)) { break; }
      if (/^>/.test(l)) { break; }
      if (/^[-*+] /.test(l)) { break; }
      if (/^\d+\. /.test(l)) { break; }
      if (/^```/.test(l)) { break; }
      if (/^(\*{3,}|-{3,}|_{3,})$/.test(l)) { break; }
      // Stop on table rows so they don't get swallowed into paragraphs
      if (/\|/.test(l) && isTableSeparator(lines[i + 1]?.trim() ?? '')) { break; }
      if (/^\|/.test(l) && /\|/.test(l)) { break; }
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      tokens.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return tokens;
}

// ─── Inline styles: **bold**, *italic*, `code` ────────────────────────────────

type InlineSpan =
  | { kind: 'text'; value: string }
  | { kind: 'bold'; value: string }
  | { kind: 'italic'; value: string }
  | { kind: 'code'; value: string }
  | { kind: 'bold_italic'; value: string };

function parseInline(text: string): InlineSpan[] {
  const spans: InlineSpan[] = [];
  // Pattern: bold-italic (***) > bold (**) > italic (*/_) > inline code (`)
  const re = /(\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|__(.+?)__|_(.+?)_|\*(.+?)\*|`(.+?)`)/gs;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      spans.push({ kind: 'text', value: text.slice(last, m.index) });
    }
    if (m[2] !== undefined) { spans.push({ kind: 'bold_italic', value: m[2] }); }
    else if (m[3] !== undefined) { spans.push({ kind: 'bold', value: m[3] }); }
    else if (m[4] !== undefined) { spans.push({ kind: 'bold', value: m[4] }); }
    else if (m[5] !== undefined) { spans.push({ kind: 'italic', value: m[5] }); }
    else if (m[6] !== undefined) { spans.push({ kind: 'italic', value: m[6] }); }
    else if (m[7] !== undefined) { spans.push({ kind: 'code', value: m[7] }); }
    last = m.index + m[0].length;
  }
  if (last < text.length) {
    spans.push({ kind: 'text', value: text.slice(last) });
  }
  return spans;
}

function InlineText({ text, baseStyle }: { text: string; baseStyle?: object }) {
  const spans = parseInline(text);
  return (
    <Text style={baseStyle}>
      {spans.map((s, idx) => {
        if (s.kind === 'bold') {
          return <Text key={idx} style={mdStyles.bold}>{s.value}</Text>;
        }
        if (s.kind === 'italic') {
          return <Text key={idx} style={mdStyles.italic}>{s.value}</Text>;
        }
        if (s.kind === 'bold_italic') {
          return <Text key={idx} style={[mdStyles.bold, mdStyles.italic]}>{s.value}</Text>;
        }
        if (s.kind === 'code') {
          return <Text key={idx} style={mdStyles.inlineCode}>{s.value}</Text>;
        }
        return <Text key={idx}>{s.value}</Text>;
      })}
    </Text>
  );
}

// ─── Token → View ─────────────────────────────────────────────────────────────

function renderToken(token: MdToken, idx: number): React.ReactNode {
  switch (token.type) {
    case 'blank':
      return null;

    case 'h1':
      return (
        <InlineText key={idx} text={token.text} baseStyle={mdStyles.h1} />
      );
    case 'h2':
      return (
        <InlineText key={idx} text={token.text} baseStyle={mdStyles.h2} />
      );
    case 'h3':
      return (
        <InlineText key={idx} text={token.text} baseStyle={mdStyles.h3} />
      );

    case 'hr':
      return <View key={idx} style={mdStyles.hr} />;

    case 'paragraph':
      return (
        <InlineText key={idx} text={token.text} baseStyle={mdStyles.paragraph} />
      );

    case 'blockquote':
      return (
        <View key={idx} style={mdStyles.blockquote}>
          {token.lines.map((line, li) => (
            <InlineText key={li} text={line} baseStyle={mdStyles.blockquoteText} />
          ))}
        </View>
      );

    case 'code_block':
      return (
        <View key={idx} style={mdStyles.codeBlock}>
          {token.lang !== '' && (
            <View style={mdStyles.codeHeader}>
              <Text style={mdStyles.codeLang}>{token.lang.toUpperCase()}</Text>
            </View>
          )}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={mdStyles.codeScroll}>
            <Text style={mdStyles.codeText}>{token.code}</Text>
          </ScrollView>
        </View>
      );

    case 'ul':
      return (
        <View key={idx} style={mdStyles.list}>
          {token.items.map((item, li) => (
            <View key={li} style={mdStyles.listRow}>
              <Text style={mdStyles.bullet}>•</Text>
              <InlineText text={item} baseStyle={mdStyles.listItem} />
            </View>
          ))}
        </View>
      );

    case 'ol':
      return (
        <View key={idx} style={mdStyles.list}>
          {token.items.map((item, li) => (
            <View key={li} style={mdStyles.listRow}>
              <Text style={mdStyles.bullet}>{li + 1}.</Text>
              <InlineText text={item} baseStyle={mdStyles.listItem} />
            </View>
          ))}
        </View>
      );

    case 'table': {
      const colCount = token.headers.length;
      return (
        <ScrollView key={idx} horizontal showsHorizontalScrollIndicator={false} style={mdStyles.tableScroll}>
          <View style={mdStyles.table}>
            {/* Header row */}
            <View style={[mdStyles.tableRow, mdStyles.tableHeaderRow]}>
              {token.headers.map((h, ci) => (
                <View key={ci} style={[mdStyles.tableCell, mdStyles.tableHeaderCell, { minWidth: scale(80) }]}>
                  <InlineText text={h} baseStyle={mdStyles.tableHeaderText} />
                </View>
              ))}
            </View>
            {/* Data rows */}
            {token.rows.map((row, ri) => (
              <View key={ri} style={[mdStyles.tableRow, ri % 2 === 1 && mdStyles.tableRowAlt]}>
                {Array.from({ length: colCount }, (_, ci) => (
                  <View key={ci} style={[mdStyles.tableCell, { minWidth: scale(80) }]}>
                    <InlineText text={row[ci] ?? ''} baseStyle={mdStyles.tableCellText} />
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      );
    }

    default:
      return null;
  }
}

function MarkdownRenderer({ content }: { content: string }) {
  const tokens = tokenize(content);
  return (
    <View style={mdStyles.container}>
      {tokens.map((t, i) => renderToken(t, i))}
    </View>
  );
}

const mdStyles = StyleSheet.create({
  container: {
    gap: scale(6),
  },
  paragraph: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.text,
    lineHeight: FONT_SIZE.sm * 1.75,
  },
  h1: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLOR.text,
    letterSpacing: -0.4,
    marginTop: scale(4),
    marginBottom: scale(2),
    lineHeight: FONT_SIZE.xl * 1.3,
  },
  h2: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLOR.text,
    letterSpacing: -0.3,
    marginTop: scale(4),
    marginBottom: scale(2),
    lineHeight: FONT_SIZE.lg * 1.3,
  },
  h3: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semiBold,
    color: '#d8f0e0',
    marginTop: scale(3),
    marginBottom: scale(1),
    lineHeight: FONT_SIZE.md * 1.3,
  },
  bold: {
    fontWeight: FONT_WEIGHT.bold,
    color: '#e8f5ec',
  },
  italic: {
    fontStyle: 'italic',
    color: '#c8dece',
  },
  inlineCode: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: FONT_SIZE.sm,
    color: '#70f593',
    backgroundColor: '#20282d',
    borderRadius: scale(4),
    paddingHorizontal: scale(4),
    paddingVertical: scale(1),
  },
  hr: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#2b353a',
    marginVertical: scale(6),
  },
  blockquote: {
    borderLeftWidth: scale(3),
    borderLeftColor: COLOR.primary1,
    backgroundColor: '#192820',
    borderRadius: scale(4),
    paddingHorizontal: scale(10),
    paddingVertical: scale(7),
    gap: scale(3),
  },
  blockquoteText: {
    fontSize: FONT_SIZE.sm,
    color: '#b8d4be',
    fontStyle: 'italic',
    lineHeight: FONT_SIZE.sm * 1.65,
  },
  codeBlock: {
    backgroundColor: '#111619',
    borderWidth: 1,
    borderColor: '#263830',
    borderRadius: scale(8),
    overflow: 'hidden',
    marginVertical: scale(2),
  },
  codeHeader: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(5),
    backgroundColor: '#161c1f',
    borderBottomWidth: 1,
    borderBottomColor: '#263830',
  },
  codeLang: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: FONT_SIZE.xs,
    color: '#7ba090',
    letterSpacing: 0.8,
  },
  codeScroll: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
  },
  codeText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: FONT_SIZE.sm,
    color: '#c5d8c8',
    lineHeight: FONT_SIZE.sm * 1.65,
  },
  list: {
    gap: scale(5),
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scale(7),
  },
  bullet: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: FONT_SIZE.sm * 1.75,
    minWidth: scale(14),
  },
  listItem: {
    flex: 1,
    fontSize: FONT_SIZE.sm,
    color: '#d2e8d8',
    lineHeight: FONT_SIZE.sm * 1.75,
  },
  // Table
  tableScroll: {
    marginVertical: scale(2),
  },
  table: {
    borderWidth: 1,
    borderColor: '#2b353a',
    borderRadius: scale(8),
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2b353a',
  },
  tableRowAlt: {
    backgroundColor: '#1a2226',
  },
  tableHeaderRow: {
    backgroundColor: '#192820',
  },
  tableCell: {
    paddingHorizontal: scale(10),
    paddingVertical: scale(8),
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: '#2b353a',
  },
  tableHeaderCell: {
    borderRightColor: '#2b4035',
  },
  tableHeaderText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semiBold,
    color: COLOR.primary1,
    letterSpacing: 0.2,
  },
  tableCellText: {
    fontSize: FONT_SIZE.sm,
    color: '#d2e8d8',
    lineHeight: FONT_SIZE.sm * 1.5,
  },
});

// ─── Component ───────────────────────────────────────────────────────────────

export function AiChatScreen({ route, navigation }: Props) {
  const movieContext = route.params?.movieContext;
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const { showError } = useToast();

  const [view, setView] = useState<PanelView>('chat');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [isFetchingHistory, setIsFetchingHistory] = useState(false);
  const [serverHistory, setServerHistory] = useState<AiHistoryMessage[]>([]);
  const [historyFetchedAt, setHistoryFetchedAt] = useState<number | null>(null);
  const [expandedPairId, setExpandedPairId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  const flatListRef = useRef<FlatList>(null);
  const accessToken = useAppSelector(state => state.auth.accessToken);

  const suggestions = movieContext?.title
    ? MOVIE_PAGE_SUGGESTIONS(movieContext.title)
    : SUGGESTIONS;

  const authHeader: Record<string, string> = accessToken
    ? { Authorization: `Bearer ${accessToken}` }
    : {};

  // ── History load ─────────────────────────────────────────────────────────

  const loadHistory = useCallback(async () => {
    if (!isAuthenticated || isFetchingHistory) { return; }
    const now = Date.now();
    if (historyFetchedAt && now - historyFetchedAt < 30_000) { return; }
    setIsFetchingHistory(true);
    try {
      const res = await fetch(END_POINT.ai.history, {
        headers: { ...authHeader, 'Content-Type': 'application/json' },
      });
      const json = await res.json();
      const loaded: AiHistoryMessage[] = json?.data?.messages ?? [];
      setServerHistory(loaded);
      setMessages(loaded.map(m => ({
        id: m._id, role: m.role, content: m.content,
        movieContextTitle: m.movieContextTitle,
      })));
      setHistoryFetchedAt(Date.now());
    } catch {
      // non-critical
    } finally {
      setIsFetchingHistory(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, isFetchingHistory, historyFetchedAt, accessToken]);

  useEffect(() => {
    if (isAuthenticated && historyFetchedAt === null) { loadHistory(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  useEffect(() => {
    if (view === 'history' && isAuthenticated) { loadHistory(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  // ── Send ─────────────────────────────────────────────────────────────────

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) { return; }
    setView('chat');

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).slice(2),
      role: 'user',
      content: trimmed,
      movieContextTitle: movieContext?.title ?? null,
    };
    const pendingReply: ChatMessage = {
      id: Math.random().toString(36).slice(2),
      role: 'assistant',
      content: '',
      pending: true,
    };

    setMessages(prev => [...prev, userMsg, pendingReply]);
    setInput('');
    setLoading(true);

    const history = messages
      .filter(m => !m.pending && !m.error)
      .map(m => ({ role: m.role, content: m.content }));

    try {
      const payload: Record<string, unknown> = { message: trimmed, history };
      if (movieContext?.title) {
        payload.movieContext = {
          title: movieContext.title,
          year: movieContext.year,
          genres: movieContext.genres,
          director: movieContext.director,
          overview: movieContext.overview,
        };
      }

      const res = await fetch(END_POINT.ai.chat, {
        method: 'POST',
        headers: { ...authHeader, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) { throw new Error(`Server error ${res.status}`); }

      const json = await res.json();
      const reply: string = json?.reply ?? json?.data?.reply ?? 'No response received.';

      setMessages(prev =>
        prev.map(m => m.id === pendingReply.id ? { ...m, content: reply, pending: false } : m),
      );
      setServerHistory(prev => [
        ...prev,
        { _id: userMsg.id, role: 'user', content: trimmed, movieContextTitle: movieContext?.title ?? null, createdAt: new Date().toISOString() },
        { _id: pendingReply.id, role: 'assistant', content: reply, movieContextTitle: null, createdAt: new Date().toISOString() },
      ]);
    } catch (err) {
      const message = (err as Error).message ?? 'Something went wrong. Please try again.';
      setMessages(prev =>
        prev.map(m => m.id === pendingReply.id ? { ...m, content: message, pending: false, error: true } : m),
      );
      showError(message);
    } finally {
      setLoading(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const handleReset = async () => {
    setMessages([]);
    setServerHistory([]);
    setInput('');
    setExpandedPairId(null);
    setHistoryFetchedAt(null);
    if (isAuthenticated) {
      setClearing(true);
      try {
        await fetch(END_POINT.ai.history, { method: 'DELETE', headers: authHeader });
      } catch { /* non-critical */ }
      finally { setClearing(false); }
    }
  };

  // ── Sub-renders ───────────────────────────────────────────────────────────

  const render_header = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>
      <View style={styles.headerCenter}>
        <Text style={styles.headerTitle}>✦ CineCircle AI</Text>
        <Text style={styles.headerSub}>Powered by Groq</Text>
      </View>
      <View style={styles.headerTabs}>
        <TouchableOpacity
          style={[styles.tabBtn, view === 'chat' && styles.tabBtnActive]}
          onPress={() => setView('chat')}>
          <Text style={[styles.tabBtnText, view === 'chat' && styles.tabBtnTextActive]}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, view === 'history' && styles.tabBtnActive]}
          onPress={() => setView('history')}>
          <Text style={[styles.tabBtnText, view === 'history' && styles.tabBtnTextActive]}>History</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const render_movie_badge = () => {
    if (!movieContext?.title || view === 'history') { return null; }
    return (
      <View style={styles.movieBadge}>
        <Text style={styles.movieBadgeText}>
          🎬 Chatting about{' '}
          <Text style={styles.movieBadgeTitle}>{movieContext.title}</Text>
        </Text>
      </View>
    );
  };

  const render_empty_chat = () => (
    <View style={styles.emptyChat}>
      <Text style={styles.welcomeIcon}>✦</Text>
      <Text style={styles.welcomeTitle}>Your film companion</Text>
      <Text style={styles.welcomeSub}>
        Ask for recommendations, explore themes, compare directors, or discover hidden gems.
      </Text>
    </View>
  );

  const render_suggestions = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.suggestionsScroll}
      contentContainerStyle={styles.suggestionsContent}>
      {suggestions.map(s => (
        <TouchableOpacity
          key={s}
          style={styles.suggestionPill}
          onPress={() => sendMessage(s)}
          disabled={loading}
          activeOpacity={0.7}>
          <Text style={styles.suggestionPillText}>{s}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const render_message = ({ item: msg }: { item: ChatMessage }) => (
    <View style={[styles.messageRow, msg.role === 'user' ? styles.messageRowUser : styles.messageRowAssist]}>
      {msg.role === 'assistant' && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>✦</Text>
        </View>
      )}
      <View style={[
        styles.bubble,
        msg.role === 'user' ? styles.bubbleUser : styles.bubbleAssist,
        msg.error ? styles.bubbleError : null,
      ]}>
        {msg.pending ? (
          <TypingDots />
        ) : msg.role === 'assistant' && !msg.error ? (
          <MarkdownRenderer content={msg.content} />
        ) : (
          <>
            {msg.movieContextTitle && (
              <View style={styles.msgMovieBadge}>
                <Text style={styles.msgMovieBadgeText}>🎬 {msg.movieContextTitle}</Text>
              </View>
            )}
            <Text style={[
              styles.messageText,
              msg.error ? styles.messageTextError : styles.messageTextUser,
            ]}>
              {msg.content}
            </Text>
          </>
        )}
      </View>
    </View>
  );

  const render_chat = () => (
    <>
      {messages.length === 0 ? (
        <View style={styles.chatBody}>{render_empty_chat()}</View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={render_message}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          style={styles.chatBody}
          showsVerticalScrollIndicator={false}
        />
      )}
      {messages.length === 0 && render_suggestions()}
    </>
  );

  const render_history_item = ({
    item,
  }: { item: { user: AiHistoryMessage; assistant: AiHistoryMessage | null } }) => {
    const pairId = item.user._id;
    const isExpanded = expandedPairId === pairId;
    const preview = item.assistant?.content
      ? item.assistant.content.replace(/[#*`>]/g, '').slice(0, 90).trimEnd() +
      (item.assistant.content.length > 90 ? '…' : '')
      : null;

    return (
      <View style={styles.historyItem}>
        <TouchableOpacity
          style={styles.historyItemHeader}
          onPress={() => setExpandedPairId(isExpanded ? null : pairId)}
          activeOpacity={0.7}>
          <View style={styles.historyItemLeft}>
            {item.user.movieContextTitle && (
              <View style={styles.historyMovieBadge}>
                <Text style={styles.historyMovieBadgeText}>🎬 {item.user.movieContextTitle}</Text>
              </View>
            )}
            <Text style={styles.historyQuestion} numberOfLines={2}>{item.user.content}</Text>
            {preview && !isExpanded && (
              <Text style={styles.historyPreview} numberOfLines={1}>{preview}</Text>
            )}
          </View>
          <Text style={styles.historyTime}>{timeLabel(item.user.createdAt)}</Text>
        </TouchableOpacity>

        {isExpanded && item.assistant && (
          <View style={styles.historyReply}>
            <View style={styles.historyReplyIcon}>
              <Text style={styles.historyReplyIconText}>✦</Text>
            </View>
            <View style={styles.historyReplyBody}>
              <MarkdownRenderer content={item.assistant.content} />
            </View>
          </View>
        )}
      </View>
    );
  };

  const render_history = () => {
    if (!isAuthenticated) {
      return (
        <View style={styles.historyEmpty}>
          <Text style={styles.historyEmptyIcon}>🕐</Text>
          <Text style={styles.historyEmptyTitle}>Sign in to see history</Text>
          <Text style={styles.historyEmptySub}>Your conversations will appear here.</Text>
        </View>
      );
    }
    if (isFetchingHistory) {
      return (
        <View style={styles.historyEmpty}>
          <ActivityIndicator color={COLOR.primary1} />
          <Text style={styles.historyEmptySub}>Loading history…</Text>
        </View>
      );
    }
    const groups = groupHistoryByDate(serverHistory);
    if (groups.length === 0) {
      return (
        <View style={styles.historyEmpty}>
          <Text style={styles.historyEmptyIcon}>🕐</Text>
          <Text style={styles.historyEmptyTitle}>No chat history yet</Text>
          <Text style={styles.historyEmptySub}>Your conversations will appear here.</Text>
        </View>
      );
    }

    const flatData = groups.flatMap(group =>
      group.pairs.map(pair => ({ ...pair, groupLabel: group.label })),
    );

    return (
      <FlatList
        data={flatData}
        keyExtractor={item => item.user._id}
        style={styles.chatBody}
        ListHeaderComponent={
          <View style={styles.historyToolbar}>
            <Text style={styles.historyCount}>
              {serverHistory.filter(m => m.role === 'user').length} messages
            </Text>
            <TouchableOpacity
              style={styles.historyClearBtn}
              onPress={handleReset}
              disabled={clearing}
              activeOpacity={0.7}>
              <Text style={styles.historyClearBtnText}>
                {clearing ? 'Clearing…' : '🗑 Clear all'}
              </Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={item => {
          const idx = flatData.indexOf(item.item);
          const showLabel = idx === 0 || flatData[idx - 1].groupLabel !== item.item.groupLabel;
          return (
            <>
              {showLabel && (
                <Text style={styles.historyDateLabel}>{item.item.groupLabel}</Text>
              )}
              {render_history_item(item)}
            </>
          );
        }}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  const render_input = () => (
    <View style={styles.inputRow}>
      <TextInput
        style={styles.textInput}
        value={input}
        onChangeText={setInput}
        placeholder="Ask about any film…"
        placeholderTextColor={COLOR.grey700}
        multiline
        maxLength={1000}
        editable={!loading}
        returnKeyType="send"
        blurOnSubmit={false}
        onSubmitEditing={() => sendMessage(input)}
      />
      <TouchableOpacity
        style={[styles.sendButton, (!input.trim() || loading) && styles.sendButtonDisabled]}
        onPress={() => sendMessage(input)}
        disabled={!input.trim() || loading}
        activeOpacity={0.8}>
        {loading ? (
          <ActivityIndicator color={COLOR.bg} size="small" />
        ) : (
          <Text style={styles.sendIcon}>↑</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const render_new_conversation_btn = () => {
    if (view !== 'chat' || messages.length === 0) { return null; }
    return (
      <TouchableOpacity
        style={styles.newConvoBtn}
        onPress={handleReset}
        disabled={clearing}
        activeOpacity={0.7}>
        <Text style={styles.newConvoBtnText}>
          {clearing ? 'Clearing…' : '↺  New conversation'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {render_header()}
        {render_movie_badge()}
        {render_new_conversation_btn()}
        <View style={styles.flex}>
          {view === 'chat' ? render_chat() : render_history()}
        </View>
        {view === 'chat' && render_input()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Screen styles ────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLOR.bg },
  flex: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(14),
    paddingVertical: scale(10),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLOR.border,
    backgroundColor: COLOR.surface,
    gap: scale(10),
  },
  backButton: { width: scale(32), height: scale(32), alignItems: 'center', justifyContent: 'center' },
  backIcon: { fontSize: moderateScale(20), color: COLOR.text },
  headerCenter: { flex: 1 },
  headerTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLOR.text,
    letterSpacing: -0.2,
  },
  headerSub: { fontSize: FONT_SIZE.xs, color: COLOR.grey700, marginTop: scale(1) },
  headerTabs: { flexDirection: 'row', gap: scale(4) },
  tabBtn: {
    paddingHorizontal: scale(10),
    paddingVertical: scale(5),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabBtnActive: { backgroundColor: '#1a2e22', borderColor: '#1e6640' },
  tabBtnText: { fontSize: FONT_SIZE.xs, color: COLOR.grey600, fontWeight: FONT_WEIGHT.medium },
  tabBtnTextActive: { color: COLOR.primary1 },

  // Movie context badge
  movieBadge: {
    paddingHorizontal: scale(14),
    paddingVertical: scale(7),
    backgroundColor: '#191f23',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLOR.border,
  },
  movieBadgeText: { fontSize: FONT_SIZE.xs, color: COLOR.grey600 },
  movieBadgeTitle: { color: COLOR.primary1, fontWeight: FONT_WEIGHT.semiBold },

  // New conversation
  newConvoBtn: {
    alignSelf: 'flex-end',
    marginHorizontal: scale(14),
    marginTop: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: scale(5),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: COLOR.border,
    backgroundColor: COLOR.surface,
  },
  newConvoBtnText: { fontSize: FONT_SIZE.xs, color: COLOR.textMuted },

  // Chat body / message list
  chatBody: { flex: 1 },
  messageList: {
    paddingHorizontal: scale(14),
    paddingVertical: scale(16),
    gap: scale(16),
  },

  // Empty / welcome
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(32),
    gap: scale(10),
  },
  welcomeIcon: { fontSize: moderateScale(32), color: COLOR.primary1 },
  welcomeTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLOR.text,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  welcomeSub: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    textAlign: 'center',
    lineHeight: FONT_SIZE.sm * 1.65,
  },

  // Suggestions
  suggestionsScroll: { flexShrink: 0 },
  suggestionsContent: {
    paddingHorizontal: scale(14),
    paddingBottom: scale(14),
    gap: scale(8),
    flexDirection: 'row',
  },
  suggestionPill: {
    paddingHorizontal: scale(14),
    paddingVertical: scale(8),
    backgroundColor: '#182820',
    borderWidth: 1,
    borderColor: '#2b4035',
    borderRadius: scale(20),
  },
  suggestionPillText: { fontSize: FONT_SIZE.sm, color: COLOR.grey500 },

  // Message rows
  messageRow: { flexDirection: 'row', alignItems: 'flex-start', gap: scale(9) },
  messageRowUser: { flexDirection: 'row-reverse' },
  messageRowAssist: {},

  // AI avatar
  avatar: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: '#1a2e22',
    borderWidth: 1,
    borderColor: '#1e6640',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: scale(2),
    flexShrink: 0,
  },
  avatarText: { fontSize: moderateScale(11), color: COLOR.primary1 },

  // Bubbles
  bubble: { maxWidth: '80%', padding: scale(12), borderRadius: scale(16) },
  bubbleUser: {
    backgroundColor: '#0d2e1a',
    borderWidth: 1,
    borderColor: '#1e6640',
    borderTopRightRadius: scale(4),
  },
  bubbleAssist: {
    backgroundColor: '#191f23',
    borderWidth: 1,
    borderColor: '#2b353a',
    borderTopLeftRadius: scale(4),
  },
  bubbleError: { backgroundColor: '#221a1a', borderColor: '#6b3535' },

  // User / error plain text (assistant uses MarkdownRenderer)
  messageText: { fontSize: FONT_SIZE.sm, lineHeight: FONT_SIZE.sm * 1.65 },
  messageTextUser: { color: '#e6f9ed' },
  messageTextError: { color: COLOR.error100 },

  // Movie badge on user bubble
  msgMovieBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#102a1a',
    borderWidth: 1,
    borderColor: '#1e6640',
    borderRadius: scale(10),
    paddingHorizontal: scale(7),
    paddingVertical: scale(2),
    marginBottom: scale(5),
    alignSelf: 'flex-start',
  },
  msgMovieBadgeText: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.semiBold,
  },

  // Input area
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLOR.border,
    backgroundColor: COLOR.surface,
  },
  textInput: {
    flex: 1,
    minHeight: scale(40),
    maxHeight: scale(100),
    paddingHorizontal: scale(12),
    paddingVertical: scale(9),
    backgroundColor: '#1a2226',
    borderWidth: 1,
    borderColor: '#2b3f38',
    borderRadius: scale(10),
    color: COLOR.text,
    fontSize: FONT_SIZE.sm,
    lineHeight: FONT_SIZE.sm * 1.5,
  },
  sendButton: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(10),
    backgroundColor: COLOR.primary1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sendButtonDisabled: { opacity: 0.3 },
  sendIcon: { fontSize: moderateScale(18), color: COLOR.bg, fontWeight: FONT_WEIGHT.bold },

  // History
  historyEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(32),
    gap: scale(10),
  },
  historyEmptyIcon: { fontSize: moderateScale(32), color: COLOR.grey700 },
  historyEmptyTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLOR.grey600,
    textAlign: 'center',
  },
  historyEmptySub: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.grey700,
    textAlign: 'center',
    lineHeight: FONT_SIZE.sm * 1.6,
  },
  historyToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(14),
    paddingVertical: scale(10),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#232e2a',
  },
  historyCount: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.grey700,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  historyClearBtn: {
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    backgroundColor: '#182820',
    borderWidth: 1,
    borderColor: '#263830',
    borderRadius: scale(6),
  },
  historyClearBtnText: { fontSize: FONT_SIZE.xs, color: COLOR.grey500 },
  historyDateLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLOR.grey700,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: scale(14),
    paddingTop: scale(10),
    paddingBottom: scale(4),
  },
  historyItem: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#1a2226',
  },
  historyItemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: scale(14),
    paddingVertical: scale(10),
    gap: scale(10),
  },
  historyItemLeft: { flex: 1, gap: scale(3) },
  historyMovieBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#102a1a',
    borderWidth: 1,
    borderColor: '#1e6640',
    borderRadius: scale(10),
    paddingHorizontal: scale(7),
    paddingVertical: scale(2),
    alignSelf: 'flex-start',
    marginBottom: scale(2),
  },
  historyMovieBadgeText: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  historyQuestion: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semiBold,
    color: '#d4ead8',
    lineHeight: FONT_SIZE.sm * 1.4,
  },
  historyPreview: {
    fontSize: FONT_SIZE.xs,
    color: '#5e7a66',
    lineHeight: FONT_SIZE.xs * 1.4,
  },
  historyTime: { fontSize: FONT_SIZE.xs, color: COLOR.grey700, flexShrink: 0, marginTop: scale(2) },
  historyReply: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scale(9),
    paddingHorizontal: scale(14),
    paddingBottom: scale(12),
    paddingTop: scale(2),
  },
  historyReplyIcon: {
    width: scale(22),
    height: scale(22),
    borderRadius: scale(11),
    backgroundColor: '#1a2e22',
    borderWidth: 1,
    borderColor: '#1e6640',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: scale(2),
  },
  historyReplyIconText: { fontSize: moderateScale(10), color: COLOR.primary1 },
  historyReplyBody: {
    flex: 1,
    backgroundColor: '#182820',
    borderWidth: 1,
    borderColor: '#263830',
    borderRadius: scale(10),
    borderTopLeftRadius: scale(3),
    padding: scale(10),
  },
});
