import 'server-only';
import path from 'node:path';
import { Document, Font, Image, Link, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer';
import { firstSteps, ratiosByNeed } from '@/app/financial-health-check/lib/calculations';
import type { Lead } from '@/app/financial-health-check/lib/schema';
import { STRINGS, fullRupiah, ratioNote, ratioValue, stepText } from '@/app/financial-health-check/lib/strings';
import type { HealthCheckResults, RatioStatus } from '@/app/financial-health-check/lib/types';
import { SITE_URL } from './structured-data';

// Read from disk at request time, so next.config.ts lists both under outputFileTracingIncludes.
const FONT_DIR = path.join(process.cwd(), 'src/assets/fonts/plus-jakarta-sans');
const LOGO_PATH = path.join(process.cwd(), 'src/app/icon1.png');

const font = (file: string) => path.join(FONT_DIR, `PlusJakartaSans-${file}.ttf`);
Font.register({
  family: 'Plus Jakarta Sans',
  fonts: [
    { src: font('Regular'), fontWeight: 400 },
    { src: font('SemiBold'), fontWeight: 600 },
    { src: font('Bold'), fontWeight: 700 },
    { src: font('ExtraBold'), fontWeight: 800 },
  ],
});
// Indonesian words must not be broken with English hyphenation rules.
Font.registerHyphenationCallback((word) => [word]);

const C = {
  navy: '#153A56', primary: '#205781', amber: '#f79d35', dark: '#1A1918',
  muted: '#666666', line: '#E0EBF5', bg: '#F0F7FA', white: '#FFFFFF',
};
const STATUS: Record<RatioStatus, { bg: string; text: string }> = {
  green: { bg: '#E8F5EE', text: '#1B7A3F' },
  yellow: { bg: '#FFF8E1', text: '#7A6000' },
  red: { bg: '#FFF0EB', text: '#8C1C00' },
};

const s = StyleSheet.create({
  page: {
    fontFamily: 'Plus Jakarta Sans', fontSize: 10, color: C.dark, lineHeight: 1.4,
    paddingHorizontal: 42, paddingTop: 32, paddingBottom: 60,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  logo: { width: 26, height: 26, borderRadius: 5, marginRight: 8 },
  h1: { fontSize: 22, fontWeight: 800, letterSpacing: -0.5, color: C.navy, lineHeight: 1.2 },
  sub: { color: C.muted, marginTop: 4, marginBottom: 14 },
  hero: { backgroundColor: C.navy, borderRadius: 12, padding: 18, flexDirection: 'row', alignItems: 'center' },
  bar: { height: 7, borderRadius: 4 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  small: { fontSize: 8.5, color: C.muted },
  step: { border: `1pt solid ${C.line}`, borderRadius: 12, padding: 14, marginBottom: 12, flexDirection: 'row' },
  number: {
    width: 26, height: 26, borderRadius: 13, marginRight: 12, backgroundColor: C.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  footer: {
    position: 'absolute', bottom: 26, left: 42, right: 42, paddingTop: 8,
    flexDirection: 'row', justifyContent: 'space-between', borderTop: `1pt solid ${C.line}`,
  },
  button: {
    backgroundColor: C.white, borderRadius: 16, paddingVertical: 9, paddingHorizontal: 14,
    fontSize: 10, fontWeight: 700, color: C.primary, textDecoration: 'none',
  },
  colName: { width: '39%', paddingRight: 10 },
  colValue: { width: '17%', paddingRight: 6 },
  colTarget: { width: '25%', paddingRight: 8 },
  colStatus: { width: '19%', alignItems: 'flex-end' },
});

/**
 * Anyone can type any name next to any email address. A name that looks like a
 * link is left out, so the report can't carry someone else's message.
 */
export function printableName(name: string): string | null {
  return name.length <= 60 && /^[\p{Script=Latin}'’\-., ]+$/u.test(name) && !/\.\p{L}{2,}/u.test(name) ? name : null;
}

/** "Target di bawah 30%" becomes "Di bawah 30%": the column is already called Target. */
const withoutTargetWord = (text: string) => text.replace(/^Target (.)/, (_, first: string) => first.toUpperCase());

function PageFrame({ lang, page, children }: { lang: Lead['lang']; page: 1 | 2; children: React.ReactNode }) {
  return (
    <Page size="A4" style={s.page}>
      <View style={s.header}>
        {/* eslint-disable-next-line jsx-a11y/alt-text -- a PDF image has no alt attribute */}
        <Image src={LOGO_PATH} style={s.logo} />
        <Text style={{ fontSize: 14, fontWeight: 700 }}>Teman Tumbuh</Text>
      </View>
      {children}
      <View style={s.footer} fixed>
        <Text style={s.small}>temantumbuh.com</Text>
        {/* Written out, because a `render` callback here makes the whole footer disappear. */}
        <Text style={s.small}>{STRINGS[lang].report.page(page, 2)}</Text>
      </View>
    </Page>
  );
}

interface ReportInput {
  lead: Pick<Lead, 'contact' | 'lang' | 'answers'>;
  results: HealthCheckResults;
  startingPrice: number | null;
  now?: Date;
}

export function renderHealthCheckReport({ lead, results, startingPrice, now = new Date() }: ReportInput): Promise<Buffer> {
  const { lang, answers } = lead;
  const t = STRINGS[lang];
  const score = Math.round(results.overallScore);
  const [level, message] = t.results.level[results.overallLevel];
  const steps = firstSteps(answers, results).map((step) => stepText(step, answers, lang));
  const name = printableName(lead.contact.name);
  const date = now.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta',
  });
  const counts = (['red', 'yellow', 'green'] as const)
    .map((status) => ({ status, n: Object.values(results.ratios).filter((r) => r.status === status).length }))
    .filter(({ n }) => n > 0)
    .map(({ status, n }) => `${n} ${t.results.status[status].toLowerCase()}`)
    .join(', ');

  return renderToBuffer(
    <Document title={t.report.title} author="Teman Tumbuh" language={lang}>
      <PageFrame lang={lang} page={1}>
        <Text style={s.h1}>{t.report.title}</Text>
        <Text style={s.sub}>{name ? `${t.report.for(name)}  |  ${date}` : date}</Text>

        <View style={s.hero}>
          <View style={{ width: 122 }}>
            <Text style={{ fontSize: 54, fontWeight: 800, color: C.amber, lineHeight: 1, letterSpacing: -2 }}>{score}</Text>
            <Text style={{ color: C.line, marginTop: 8 }}>{t.results.outOf}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: 700, color: C.white }}>{level}</Text>
            <Text style={{ fontSize: 10.5, color: C.line, marginTop: 7, marginBottom: 10 }}>{message}</Text>
            <View style={[s.bar, { backgroundColor: '#3D627C' }]}>
              <View style={[s.bar, { width: `${score}%`, backgroundColor: C.amber }]} />
            </View>
            <Text style={{ fontSize: 9, color: C.line, marginTop: 8 }}>{counts}</Text>
          </View>
        </View>

        <Text style={{ fontSize: 15, fontWeight: 800, color: C.navy, marginTop: 20, marginBottom: 8 }}>
          {t.results.ratiosTitle}
        </Text>
        <View style={[s.row, { backgroundColor: C.bg, borderRadius: 6, paddingVertical: 6 }]}>
          {([s.colName, s.colValue, s.colTarget, s.colStatus]).map((col, i) => (
            <View key={i} style={col}>
              <Text style={{ fontSize: 9, fontWeight: 700, color: C.navy }}>{t.report.columns[i]}</Text>
            </View>
          ))}
        </View>
        {ratiosByNeed(results).map((key) => {
          const ratio = results.ratios[key];
          const color = STATUS[ratio.status];
          return (
            <View key={key} wrap={false} style={[s.row, { paddingVertical: 8.5, borderBottom: `1pt solid ${C.line}` }]}>
              <View style={s.colName}>
                <Text style={{ fontSize: 10.5, fontWeight: 700 }}>{t.ratio[key].name}</Text>
                <Text style={s.small}>{t.report.about[key]}</Text>
              </View>
              <View style={s.colValue}>
                <Text style={{ fontSize: key === 'insuranceCoverage' || ratio.value === null ? 10 : 11.5, fontWeight: 700, color: color.text }}>
                  {ratioValue(key, answers, ratio, lang)}
                </Text>
              </View>
              <View style={s.colTarget}>
                <Text style={{ fontSize: 9.5 }}>{withoutTargetWord(t.ratio[key].target(answers))}</Text>
                <Text style={s.small}>{ratioNote(key, answers, ratio, lang)}</Text>
              </View>
              <View style={s.colStatus}>
                <View style={{ backgroundColor: color.bg, borderRadius: 9, paddingVertical: 3, paddingHorizontal: 8 }}>
                  <Text style={{ fontSize: 8.5, fontWeight: 700, color: color.text }}>{t.results.status[ratio.status]}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </PageFrame>

      <PageFrame lang={lang} page={2}>
        <Text style={s.h1}>{t.plan.title}</Text>
        <Text style={s.sub}>{steps.length > 0 ? t.plan.body : t.plan.allGood}</Text>
        {steps.map((step, i) => (
          <View key={step.title} wrap={false} style={s.step}>
            <View style={s.number}>
              <Text style={{ color: C.white, fontWeight: 700, fontSize: 12, lineHeight: 1.2 }}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>{step.title}</Text>
              <Text>{step.body}</Text>
              <View style={{ flexDirection: 'row', backgroundColor: C.bg, borderRadius: 8, padding: 10, marginVertical: 9 }}>
                {step.facts.map(([label, value]) => (
                  <View key={label} style={{ flex: 1 }}>
                    <Text style={s.small}>{label}</Text>
                    <Text style={{ fontSize: 12, fontWeight: 700, color: C.primary }}>{value}</Text>
                  </View>
                ))}
              </View>
              <Text style={{ fontWeight: 600 }}>{step.tip}</Text>
            </View>
          </View>
        ))}
        <View wrap={false} style={[s.hero, { padding: 16, marginTop: 4 }]}>
          <View style={{ flex: 1, paddingRight: 14 }}>
            <Text style={{ fontSize: 13, fontWeight: 700, color: C.white }}>{t.consult.title}</Text>
            <Text style={{ fontSize: 9.5, color: C.line, marginTop: 3 }}>
              {t.consult.body}
              {startingPrice !== null && ` ${t.consult.from(fullRupiah(startingPrice, lang))}`}
            </Text>
          </View>
          <Link src={`${SITE_URL}/konsultasi/booking`} style={s.button}>{t.consult.cta}</Link>
        </View>
        <Text style={[s.small, { marginTop: 14 }]}>{t.plan.disclaimer}</Text>
      </PageFrame>
    </Document>,
  );
}
