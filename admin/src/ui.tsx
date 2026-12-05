import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, ActivityIndicator, BackHandler, Image, KeyboardAvoidingView,
  Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  useWindowDimensions, type KeyboardTypeOptions, type StyleProp, type TextStyle,
} from 'react-native';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVideoPlayer, VideoView } from 'expo-video';
import tokens from './tokens.json';

export const colors = tokens.color;
export const number = (value: string | number) => new Intl.NumberFormat('ar-YE').format(BigInt(value));
export type Mode = 'ready' | 'loading' | 'empty' | 'offline' | 'error' | 'expired' | 'conflict' | 'forbidden';
export type Campaign = { id: string; number: string; title: string; location: string; story: string; target: string; confirmed: string; remaining: string; surplus: string; funding: string; fulfillment: string; count: number };

export function Copy({ children, style, muted = false, heading = false, ltr = false, testID }: {
  children: React.ReactNode; style?: StyleProp<TextStyle>; muted?: boolean; heading?: boolean; ltr?: boolean; testID?: string;
}) {
  return <Text testID={testID} accessibilityRole={heading ? 'header' : undefined} allowFontScaling
    style={[styles.text, muted && styles.muted, heading && styles.heading, ltr && styles.ltr, style]}>{children}</Text>;
}

export function Button({ title, onPress, disabled = false, secondary = false, danger = false, testID }: {
  title: string; onPress: () => void; disabled?: boolean; secondary?: boolean; danger?: boolean; testID?: string;
}) {
  return <Pressable testID={testID} onPress={onPress} disabled={disabled} accessibilityRole="button"
    accessibilityLabel={title} accessibilityState={{ disabled }}
    style={({ pressed }) => [styles.button, secondary && styles.secondary, danger && styles.danger,
      disabled && styles.disabled, pressed && !disabled && styles.pressed]}>
    <Copy style={[styles.buttonText, secondary && { color: colors.accent }, danger && { color: colors.error }, disabled && styles.muted]}>{title}</Copy>
  </Pressable>;
}

export function Field({ id, label, value, onChange, hint, error, keyboard = 'default', multiline = false, secure = false, ltr = false }: {
  id: string; label: string; value: string; onChange: (value: string) => void; hint?: string; error?: string;
  keyboard?: KeyboardTypeOptions; multiline?: boolean; secure?: boolean; ltr?: boolean;
}) {
  return <View style={styles.field}>
    <Text nativeID={`${id}-label`} style={[styles.text, styles.label]}>{label}</Text>
    <TextInput testID={id} value={value} onChangeText={onChange} accessibilityLabel={label}
      accessibilityLabelledBy={`${id}-label`} accessibilityHint={error || hint} keyboardType={keyboard}
      multiline={multiline} secureTextEntry={secure} autoCapitalize="none" allowFontScaling
      textAlign={ltr ? 'left' : 'right'} style={[styles.input, multiline && styles.textarea, ltr && styles.ltr, !!error && styles.inputError]} />
    {!!hint && <Copy muted style={styles.small}>{hint}</Copy>}
    {!!error && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.text, styles.error]}>{error}</Text>}
  </View>;
}

export function Choice({ label, checked, onChange, radio = false, disabled = false }: {
  label: string; checked: boolean; onChange: (value: boolean) => void; radio?: boolean; disabled?: boolean;
}) {
  return <Pressable accessibilityRole={radio ? 'radio' : 'checkbox'} accessibilityLabel={label}
    accessibilityState={{ checked, disabled }} onPress={() => onChange(!checked)} disabled={disabled}
    style={[styles.choice, checked && styles.selected]}>
    <View style={[styles.choiceMark, radio && { borderRadius: 12 }, checked && { backgroundColor: colors.accent }]}>
      {checked && <Text accessible={false} style={styles.check}>✓</Text>}
    </View><Copy style={styles.choiceText}>{label}</Copy>
  </Pressable>;
}

export function Notice({ children, warning = false, error = false }: { children: React.ReactNode; warning?: boolean; error?: boolean }) {
  return <View accessibilityLiveRegion="polite" style={[styles.notice, warning && styles.warning, error && styles.errorNotice]}>
    <Copy style={error ? { color: colors.error } : warning ? { color: colors.warning } : undefined}>{children}</Copy>
  </View>;
}

export function Money({ value }: { value: string }) {
  return <View style={styles.moneyRow}><Copy ltr style={styles.money}>{number(value)}</Copy><Copy muted>ر.ي</Copy></View>;
}

export function Summary({ campaign }: { campaign: Campaign }) {
  const { fontScale } = useWindowDimensions();
  const percent = Math.min(100, Number(BigInt(campaign.confirmed) * 100n / BigInt(campaign.target)));
  const funding = campaign.funding === 'published' ? 'تستقبل المساهمات' : BigInt(campaign.confirmed) >= BigInt(campaign.target) ? 'اكتمل التمويل' : 'مغلقة';
  return <View style={styles.summary}>
    <Copy style={styles.status}>{funding}</Copy><Money value={campaign.confirmed} /><Copy muted style={styles.small}>الصافي المؤكد من التبرعات المعتمدة</Copy>
    <View accessibilityRole="progressbar" accessibilityLabel="التقدم نحو هدف التمويل" accessibilityValue={{ min: 0, max: 100, now: percent }} style={styles.progress}>
      <View style={[styles.progressFill, { width: `${percent}%` }]} />
    </View>
    <View style={styles.stats}>{[['الهدف', campaign.target], ['المتبقي', campaign.remaining], ['الفائض المخصص للحالة', campaign.surplus], ['تبرعات معتمدة', String(campaign.count)]].map(([label, value]) => <View key={label} style={[styles.stat, fontScale > 1.4 && { width: '100%' }]}><Copy muted style={styles.small}>{label}</Copy><Copy>{number(value || '0')}{label === 'تبرعات معتمدة' ? '' : ' ر.ي'}</Copy></View>)}</View>
  </View>;
}

export function Card({ campaign, onPress }: { campaign: Campaign; onPress: () => void }) {
  return <View style={styles.card}><View style={styles.media}><Copy muted>موضع صورة الحالة · بانتظار مواد مرخصة</Copy><Copy muted>{campaign.number}</Copy></View>
    <View style={styles.cardBody}><Copy muted style={styles.small}>{campaign.location}</Copy><Copy heading>{campaign.title}</Copy>
      <Summary campaign={campaign} /><Button title={`تفاصيل ${campaign.title}`} onPress={onPress} secondary /></View></View>;
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={styles.section}><Copy heading>{title}</Copy>{children}</View>;
}

export function KeyValue({ label, value, ltr = false }: { label: string; value: string; ltr?: boolean }) {
  return <View style={styles.keyValue}><Copy muted>{label}</Copy><Copy ltr={ltr}>{value}</Copy></View>;
}

export function IntroVideo() {
  const player = useVideoPlayer(require('../assets/intro.mp4'), video => { video.muted = true; });
  return <View><VideoView player={player} nativeControls style={styles.video} contentFit="contain" />
    <Copy muted>مقدمة شعار عطاء: يدان وقلب ونبتة ثم الشعار. التشغيل يدوي؛ ليست توثيق تنفيذ حالة.</Copy></View>;
}

export function PreviewRoot({ children }: { children: React.ReactNode }) {
  const [fontsLoaded, fontError] = useFonts({ NotoSansArabic: require('../assets/NotoSansArabic.ttf') });
  if (!fontsLoaded && !fontError) return <View style={styles.loading}><ActivityIndicator color={colors.accent} /><Text>تحميل الخط العربي…</Text></View>;
  return <SafeAreaProvider><StatusBar style="dark" />{children}</SafeAreaProvider>;
}

export function useNavigation(initial: string) {
  const [route, setRoute] = useState(initial);
  const history = useRef<string[]>([]);
  const go = (next: string) => { if (next !== route) { history.current.push(route); setRoute(next); } };
  const back = () => { const previous = history.current.pop(); if (previous) setRoute(previous); };
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!history.current.length) return false;
      const previous = history.current.pop(); if (previous) setRoute(previous); return true;
    });
    return () => listener.remove();
  }, []);
  return { route, go, back, canBack: history.current.length > 0 };
}

export function Shell({ app, title, children, footer, back, onScreens, mode, setMode, message }: {
  app: string; title: string; children: React.ReactNode; footer: React.ReactNode; back?: () => void; onScreens: () => void;
  mode: Mode; setMode: (value: Mode) => void; message?: string;
}) {
  const insets = useSafeAreaInsets();
  const [controls, setControls] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { setControls(false); scroll.current?.scrollTo({ y: 0, animated: false }); AccessibilityInfo.announceForAccessibility(title); }, [title]);
  return <KeyboardAvoidingView style={[styles.app, { paddingTop: insets.top, paddingBottom: insets.bottom }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <View style={styles.header}><Image source={require('../assets/icon.jpg')} style={styles.logo} accessible={false} /><Copy style={styles.brand}>عطاء</Copy><Copy muted>{app}</Copy></View>
    <View style={styles.demoBar}><Copy muted style={styles.small}>معاينة ببيانات مصطنعة</Copy><Pressable accessibilityRole="button" accessibilityLabel="أدوات المعاينة" onPress={() => setControls(!controls)} style={styles.labButton}><Copy style={styles.small}>أدوات المعاينة</Copy></Pressable></View>
    <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={styles.content}>
      {controls && <Section title="أدوات تجربة التصميم"><Button title="اختيار شاشة المعاينة" onPress={onScreens} secondary />
        {(['ready','loading','empty','offline','error','expired','conflict','forbidden'] as Mode[]).map((value, i) => <Choice key={value} label={['عادي','تحميل','لا بيانات','انقطاع الشبكة','فشل الطلب','انتهاء التفويض','تغير الحالة','سحب الصلاحية'][i] || value} checked={mode === value} onChange={() => setMode(value)} radio />)}</Section>}
      {!!back && <Button title="العودة" onPress={back} secondary />}
      <Copy heading style={styles.title}>{title}</Copy>
      {!!message && <Notice>{message}</Notice>}
      {['offline','error','conflict'].includes(mode) && <Notice warning>تعذر تأكيد أحدث نتيجة. احتفظنا بمدخلاتك؛ حدّث النتيجة قبل تكرار الإجراء أو تنفيذ تحويل آخر.</Notice>}
      {mode === 'loading' ? <View style={styles.loading}><ActivityIndicator color={colors.accent} /><Copy>جارٍ تحميل بيانات المعاينة…</Copy></View> : mode === 'empty' ? <Notice>لا بيانات لعرضها في حالة التجربة هذه.</Notice> : mode === 'expired' || mode === 'forbidden' ? <Notice warning>{mode === 'expired' ? 'انتهى الوصول الخاص. في التطبيق يلزم تجديد التفويض أو مسار دعم موثق؛ المرجع والهاتف وحدهما لا يكفيان.' : 'سُحبت صلاحية الوصول. لا يمكن عرض تفاصيل المورد أو اتخاذ قرار.'}</Notice> : children}
      {mode !== 'ready' && <Button title="محاكاة استعادة الاتصال وتحديث النتيجة" onPress={() => setMode('ready')} secondary />}
    </ScrollView><View style={styles.footer}>{footer}</View>
  </KeyboardAvoidingView>;
}

export function Tab({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.tab}><Copy style={styles.small}>{label}</Copy></Pressable>;
}

export const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors['bg-surface'], direction: 'rtl' },
  text: { fontFamily: 'NotoSansArabic', fontSize: 16, lineHeight: 28, color: colors['fg-primary'], textAlign: 'right', writingDirection: 'rtl', flexShrink: 1 },
  muted: { color: colors['fg-muted'] }, heading: { fontSize: 20, lineHeight: 34, fontWeight: '700', marginBottom: 12 },
  title: { fontSize: 26, lineHeight: 42, marginVertical: 16 }, small: { fontSize: 14, lineHeight: 25 }, ltr: { writingDirection: 'ltr', textAlign: 'left' },
  header: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: colors['border-hairline'] },
  logo: { width: 48, height: 48, borderRadius: 8 }, brand: { fontWeight: '700', fontSize: 24, flex: 1 },
  demoBar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, backgroundColor: colors['bg-subtle'] },
  labButton: { minWidth: 48, minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 },
  content: { padding: 16, paddingBottom: 32, width: '100%', maxWidth: 672, alignSelf: 'center' },
  footer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 8, borderTopWidth: 1, borderTopColor: colors['border-hairline'] },
  tab: { minHeight: 48, minWidth: 64, flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 8 },
  button: { minHeight: 48, minWidth: 48, backgroundColor: colors.accent, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, marginTop: 12, borderWidth: 1, borderColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors['accent-fg'], textAlign: 'center', fontWeight: '600' }, secondary: { backgroundColor: colors['bg-surface'], borderColor: colors['border-control'] },
  danger: { backgroundColor: colors['bg-surface'], borderColor: colors.error }, disabled: { backgroundColor: colors['bg-subtle'], borderColor: colors['border-control'] }, pressed: { opacity: 0.8 },
  field: { marginVertical: 8, gap: 6 }, label: { fontWeight: '600' },
  input: { fontFamily: 'NotoSansArabic', fontSize: 16, color: colors['fg-primary'], minHeight: 52, borderWidth: 1, borderColor: colors['border-control'], borderRadius: 8, padding: 12, backgroundColor: colors['bg-surface'], writingDirection: 'rtl' },
  textarea: { minHeight: 120, textAlignVertical: 'top' }, inputError: { borderColor: colors.error, borderWidth: 2 }, error: { color: colors.error, fontSize: 14 },
  choice: { minHeight: 48, minWidth: 48, flexDirection: 'row', gap: 12, alignItems: 'center', borderWidth: 1, borderColor: colors['border-control'], padding: 12, borderRadius: 8, marginTop: 8 },
  selected: { backgroundColor: colors['bg-subtle'], borderColor: colors.accent }, choiceMark: { width: 24, height: 24, borderWidth: 1, borderColor: colors['border-control'], alignItems: 'center', justifyContent: 'center' },
  choiceText: { flex: 1 }, check: { color: colors['accent-fg'], fontWeight: '700' },
  notice: { backgroundColor: colors['bg-subtle'], padding: 16, marginVertical: 12, borderStartWidth: 3, borderStartColor: colors.accent, borderRadius: 8 },
  warning: { backgroundColor: colors['warning-bg'], borderStartColor: colors.warning }, errorNotice: { backgroundColor: colors['error-bg'], borderStartColor: colors.error },
  moneyRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }, money: { fontSize: 28, lineHeight: 48, fontWeight: '700' },
  summary: { marginTop: 8 }, status: { color: colors.accent, marginBottom: 8, fontSize: 14 },
  progress: { height: 8, backgroundColor: colors['bg-subtle'], borderRadius: 4, marginVertical: 16, overflow: 'hidden' }, progressFill: { height: 8, backgroundColor: colors.accent },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 }, stat: { width: '45%', flexGrow: 1 },
  card: { borderWidth: 1, borderColor: colors['border-hairline'], borderRadius: 16, overflow: 'hidden', marginVertical: 16 },
  cardBody: { padding: 16 }, media: { padding: 16, backgroundColor: colors['bg-subtle'], minHeight: 100, justifyContent: 'space-between' },
  section: { marginTop: 24 }, keyValue: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors['border-hairline'], gap: 4 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 }, video: { width: '100%', height: 380, backgroundColor: colors['fg-primary'] },
});
