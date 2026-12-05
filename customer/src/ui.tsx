import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, ActivityIndicator, Animated, AppState, BackHandler, Easing, Image, KeyboardAvoidingView,
  Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  useWindowDimensions, type KeyboardTypeOptions, type StyleProp, type TextStyle,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVideoPlayer, VideoView } from 'expo-video';
import tokens from './tokens.json';

export const colors = tokens.color;
const palette = tokens.expressive;
export const number = (value: string | number) => new Intl.NumberFormat('ar-YE').format(BigInt(value));
export type Mode = 'ready' | 'loading' | 'empty' | 'offline' | 'error' | 'expired' | 'conflict' | 'forbidden';
export type Campaign = { id: string; number: string; title: string; location: string; story: string; target: string; confirmed: string; remaining: string; surplus: string; funding: string; fulfillment: string; count: number };
type IconName = React.ComponentProps<typeof Ionicons>['name'];
const Motion = createContext({ enabled: false, systemReduced: true, paused: false, toggle: () => {} });
const ActiveRoute = createContext('');

export function Copy({ children, style, muted = false, heading = false, ltr = false, testID }: {
  children: React.ReactNode; style?: StyleProp<TextStyle>; muted?: boolean; heading?: boolean; ltr?: boolean; testID?: string;
}) {
  return <Text testID={testID} accessibilityRole={heading ? 'header' : undefined} allowFontScaling
    style={[styles.text, muted && styles.muted, heading && styles.heading, ltr && styles.ltr, style]}>{children}</Text>;
}

export function Icon({ name, color = palette.forest, size = 22 }: { name: IconName; color?: string; size?: number }) {
  return <Ionicons name={name} color={color} size={size} accessible={false} importantForAccessibility="no" />;
}

function PulseDot() {
  const { enabled } = useContext(Motion);
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    value.setValue(0);
    if (!enabled) return;
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(value, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(value, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]), { iterations: 3 });
    animation.start();
    return () => { animation.stop(); value.setValue(0); };
  }, [enabled, value]);
  return <View testID="attention-pulse" accessible={false} pointerEvents="none" style={styles.dotContainer}>
    <Animated.View style={[styles.dotHalo, { opacity: value.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.5] }), transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }] }]} />
    <View style={styles.dot} />
  </View>;
}

export function Button({ title, onPress, disabled = false, secondary = false, danger = false, testID, gold = false }: {
  title: string; onPress: () => void; disabled?: boolean; secondary?: boolean; danger?: boolean; testID?: string; gold?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const ink = disabled ? colors['fg-muted'] : danger ? colors.error : secondary ? palette.forest : gold ? palette.goldInk : '#FFFFFF';
  return <Pressable testID={testID} onPress={onPress} disabled={disabled} accessibilityRole="button"
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} accessibilityLabel={title} accessibilityState={{ disabled }}
    style={({ pressed }) => [styles.button, secondary && styles.secondary, danger && styles.danger,
      gold && { borderColor: palette.gold }, disabled && styles.disabled, focused && styles.focused, pressed && !disabled && styles.pressed]}>
    {!secondary && !danger && !disabled && <LinearGradient pointerEvents="none" colors={gold ? ['#FADC9B', palette.gold] : [palette.emerald, palette.forest]} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />}
    <Copy style={[styles.buttonText, { color: ink }]}>{title}</Copy>
    {!disabled && !danger && <Icon name={secondary ? 'chevron-back' : 'arrow-back'} color={ink} size={20} />}
  </Pressable>;
}

export function Field({ id, label, value, onChange, hint, error, keyboard = 'default', multiline = false, secure = false, ltr = false }: {
  id: string; label: string; value: string; onChange: (value: string) => void; hint?: string; error?: string;
  keyboard?: KeyboardTypeOptions; multiline?: boolean; secure?: boolean; ltr?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return <View style={styles.field}>
    <Text nativeID={`${id}-label`} style={[styles.text, styles.label]}>{label}</Text>
    <TextInput testID={id} value={value} onChangeText={onChange} accessibilityLabel={label}
      accessibilityLabelledBy={`${id}-label`} accessibilityHint={error || hint} keyboardType={keyboard}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      multiline={multiline} secureTextEntry={secure} autoCapitalize="none" allowFontScaling
      textAlign={ltr ? 'left' : 'right'} style={[styles.input, multiline && styles.textarea, ltr && styles.ltr, focused && styles.focused, !!error && styles.inputError]} />
    {!!hint && <Copy muted style={styles.small}>{hint}</Copy>}
    {!!error && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.text, styles.error]}>{error}</Text>}
  </View>;
}

export function Choice({ label, checked, onChange, radio = false, disabled = false }: {
  label: string; checked: boolean; onChange: (value: boolean) => void; radio?: boolean; disabled?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return <Pressable accessibilityRole={radio ? 'radio' : 'checkbox'} accessibilityLabel={label}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    accessibilityState={{ checked, disabled }} aria-checked={checked} onPress={() => onChange(!checked)} disabled={disabled}
    style={[styles.choice, checked && styles.selected, focused && styles.focused]}>
    <View style={[styles.choiceMark, radio && { borderRadius: 12 }, checked && { backgroundColor: palette.emerald }]}>
      {checked && <Icon name="checkmark" color="#FFFFFF" size={18} />}
    </View><Copy style={styles.choiceText}>{label}</Copy>
  </Pressable>;
}

export function Notice({ children, warning = false, error = false }: { children: React.ReactNode; warning?: boolean; error?: boolean }) {
  return <View accessibilityLiveRegion="polite" style={[styles.notice, warning && styles.warning, error && styles.errorNotice]}>
    <View style={styles.noticeHeading}><Icon name={error ? 'alert-circle-outline' : warning ? 'information-circle-outline' : 'shield-checkmark-outline'} color={error ? colors.error : warning ? colors.warning : palette.emerald} size={20} />
      <Copy style={error ? { color: colors.error } : warning ? { color: colors.warning } : undefined}>{children}</Copy></View>
  </View>;
}

export function Money({ value }: { value: string }) {
  return <View style={styles.moneyRow}><Copy ltr style={styles.money}>{number(value)}</Copy><Copy muted>ر.ي</Copy></View>;
}

function Progress({ campaign }: { campaign: Campaign }) {
  const percent = Math.min(100, Number(BigInt(campaign.confirmed) * 100n / BigInt(campaign.target)));
  return <View style={styles.progressGroup}><View style={styles.progressLabels}><Copy muted style={styles.small}>من هدف التمويل</Copy><Copy style={styles.percentage}>{number(percent)}٪</Copy></View>
    <View accessibilityRole="progressbar" accessibilityLabel="التقدم نحو هدف التمويل" accessibilityValue={{ min: 0, max: 100, now: percent }} style={styles.progress}>
      <LinearGradient colors={[palette.teal, palette.emerald]} start={{ x: 1, y: 0 }} end={{ x: 0, y: 0 }} style={[styles.progressFill, { width: `${percent}%` }]} />
    </View></View>;
}

export function Summary({ campaign }: { campaign: Campaign }) {
  const { fontScale } = useWindowDimensions();
  const funding = campaign.funding === 'published' ? 'تستقبل المساهمات' : campaign.funding === 'paused' ? 'الاستقبال متوقف' : BigInt(campaign.confirmed) >= BigInt(campaign.target) ? 'اكتمل التمويل' : 'مغلقة';
  return <View style={styles.summary}>
    <View style={styles.statusPill}><Icon name={campaign.funding === 'published' ? 'heart-outline' : 'lock-closed-outline'} size={17} /><Copy style={styles.status}>{funding}</Copy></View>
    <Copy muted style={styles.small}>الصافي المؤكد من التبرعات المعتمدة</Copy><Money value={campaign.confirmed} />
    <Progress campaign={campaign} />
    <View style={styles.stats}>{[['الهدف', campaign.target], ['المتبقي', campaign.remaining], ['الفائض المخصص للحالة', campaign.surplus], ['تبرعات معتمدة', String(campaign.count)]].map(([label, value]) => <View key={label} style={[styles.stat, label === 'المتبقي' && styles.remainingStat, fontScale > 1.4 && { width: '100%' }]}><Copy muted style={styles.small}>{label}</Copy><Copy style={styles.statValue}>{number(value || '0')}{label === 'تبرعات معتمدة' ? '' : ' ر.ي'}</Copy></View>)}</View>
  </View>;
}

export function CampaignArt({ campaign, compact = false }: { campaign: Campaign; compact?: boolean }) {
  const theme: { gradient: [string, string]; icon: IconName; line: string } = campaign.id === 'water'
    ? { gradient: ['#075B61', '#073F39'], icon: 'water-outline', line: 'قطرةُ خير… تقرّب الماء' }
    : campaign.id === 'care' ? { gradient: ['#974B38', '#643127'], icon: 'medkit-outline', line: 'وقفةٌ مع رحلة العلاج' }
    : campaign.id === 'school' ? { gradient: ['#356958', '#204B42'], icon: 'book-outline', line: 'للغد مساحةٌ نتشاركها' }
    : { gradient: ['#435F74', '#2A4050'], icon: 'heart-outline', line: 'لكل مساهمة حكاية' };
  return <LinearGradient colors={theme.gradient} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={[styles.art, compact && { minHeight: 80 }]}>
    <View pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}><View style={styles.artRing} /><View style={styles.artBand} /><View style={styles.artIcon}><Icon name={theme.icon} size={70} color={palette.gold} /></View></View>
    <View style={styles.artMeta}><Copy style={styles.onDarkSmall}>رسم تعبيري</Copy><Copy style={styles.artNumber}>{campaign.number}</Copy></View>
    <Copy style={styles.artLine}>{theme.line}</Copy>
  </LinearGradient>;
}

export function Card({ campaign, onPress }: { campaign: Campaign; onPress: () => void }) {
  const open = campaign.funding === 'published';
  return <View style={styles.card}><CampaignArt campaign={campaign} compact />
    <View style={styles.cardBody}><View style={styles.cardLocation}><Icon name="location-outline" size={16} /><Copy muted style={styles.small}>{campaign.location}</Copy></View><Copy heading style={styles.cardTitle}>{campaign.title}</Copy>
      <View style={styles.cardFunding}><View style={{ flex: 1 }}><Copy muted style={styles.small}>{open ? 'المتبقي لإكمال الهدف' : 'الصافي المؤكد'}</Copy><Money value={open ? campaign.remaining : campaign.confirmed} /></View>
        <View style={[styles.statusPill, open && { backgroundColor: palette.peach }]}>{open && <PulseDot />}<Copy style={styles.status}>{open ? 'باب العطاء مفتوح' : 'التحويل الجديد مغلق'}</Copy></View></View>
      <Progress campaign={campaign} />
      {BigInt(campaign.surplus) > 0n && <Copy style={styles.small}>الفائض للحالة نفسها: {number(campaign.surplus)} ر.ي</Copy>}
      <Button title={`تفاصيل ${campaign.title}`} onPress={onPress} gold={open} secondary={!open} />
    </View></View>;
}

export function HumanNote({ children }: { children: React.ReactNode }) {
  return <View style={styles.humanNote}><Icon name="heart-outline" color={palette.coral} size={26} /><Copy style={styles.humanText}>{children}</Copy></View>;
}

export function CustomerWelcome() {
  return <LinearGradient colors={[palette.forest, palette.emerald]} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={styles.welcome}>
    <View pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}><View style={styles.welcomeRing} /><View style={styles.welcomePetal} /></View>
    <Copy style={styles.welcomeEyebrow}>الخير يبدأ بقلبٍ قريب</Copy>
    <Copy heading style={styles.welcomeTitle}>بعضُ عطائك،{ '\n' }كثيرٌ من الأمل.</Copy>
    <View accessible={false} style={{ position: 'absolute', left: 22, bottom: 21 }}><Icon name="heart" size={27} color={palette.gold} /></View>
  </LinearGradient>;
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={styles.section}><View style={styles.sectionHeading}><View style={styles.sectionMark} /><Copy heading style={{ marginBottom: 0 }}>{title}</Copy></View>{children}</View>;
}

export function ActionTile({ title, subtitle, icon, onPress, warm = false }: { title: string; subtitle: string; icon: IconName; onPress: () => void; warm?: boolean }) {
  const [focused, setFocused] = useState(false);
  const { fontScale } = useWindowDimensions();
  return <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={({ pressed }) => [styles.actionTile, warm && { backgroundColor: palette.peach }, fontScale > 1.4 && { width: '100%' }, focused && styles.focused, pressed && styles.pressed]}>
    <Icon name={icon} size={27} /><Copy style={styles.tileTitle}>{title}</Copy><Copy muted style={styles.small}>{subtitle}</Copy><Icon name="arrow-back" size={18} />
  </Pressable>;
}

export function AdminOverview({ pending, campaigns, onReview, canReview }: { pending: number; campaigns: number; onReview: () => void; canReview: boolean }) {
  return <LinearGradient colors={[palette.forest, '#135B52']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={styles.adminHero}>
    <View accessible={false} pointerEvents="none" style={styles.adminRing} />
    <View style={styles.welcomeBottom}><Copy style={styles.welcomeEyebrow}>أمانة العطاء</Copy><Icon name="shield-checkmark-outline" color={palette.gold} size={30} /></View>
    <Copy heading style={styles.adminHeroTitle}>كل مراجعة دقيقة،{ '\n' }تحفظ أثرَ العطاء.</Copy>
    <View style={styles.adminMetrics}><View style={styles.adminMetric}><Copy style={styles.metricValue}>{number(pending)}</Copy><Copy style={styles.onDarkSmall}>إيصالات تنتظر المراجعة</Copy></View><View style={styles.adminMetric}><Copy style={styles.metricValue}>{number(campaigns)}</Copy><Copy style={styles.onDarkSmall}>حالات في المثال</Copy></View></View>
    {canReview && <Button title="مراجعة الإيصالات" onPress={onReview} gold />}
  </LinearGradient>;
}

export function JourneySteps({ current }: { current: number }) {
  const { fontScale } = useWindowDimensions();
  return <View accessibilityLabel={`الخطوة ${current} من 3`} style={styles.journey}>{['المبلغ', 'التحويل', 'الإيصال'].map((label, i) => <View key={label} style={[styles.journeyStep, i + 1 === current && styles.journeyActive, fontScale > 1.4 && { flexBasis: '100%' }]}><View style={[styles.journeyNumber, i + 1 <= current && { backgroundColor: palette.emerald }]}><Copy style={{ color: i + 1 <= current ? '#FFFFFF' : palette.forest, fontSize: 14 }}>{number(i + 1)}</Copy></View><Copy style={[styles.small, { textAlign: 'center', alignSelf: 'stretch' }]}>{label}</Copy></View>)}</View>;
}

export function KeyValue({ label, value, ltr = false }: { label: string; value: string; ltr?: boolean }) {
  return <View style={styles.keyValue}><Copy muted style={styles.small}>{label}</Copy><Copy ltr={ltr} style={{ fontWeight: '600' }}>{value}</Copy></View>;
}

export function IntroVideo() {
  const player = useVideoPlayer(require('../assets/intro.mp4'), video => { video.muted = true; });
  return <View><VideoView player={player} nativeControls style={styles.video} contentFit="contain" />
    <Copy muted>مقدمة شعار عطاء: يدان وقلب ونبتة ثم الشعار. التشغيل يدوي؛ ليست توثيق تنفيذ حالة.</Copy></View>;
}

export function PreviewRoot({ children }: { children: React.ReactNode }) {
  const [fontsLoaded, fontError] = useFonts({ NotoSansArabic: require('../assets/NotoSansArabic.ttf') });
  const [systemReduced, setSystemReduced] = useState(true);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setSystemReduced).catch(() => setSystemReduced(true));
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystemReduced);
    const state = AppState.addEventListener('change', next => setActive(next === 'active'));
    return () => { motion.remove(); state.remove(); };
  }, []);
  if (!fontsLoaded && !fontError) return <View style={styles.loading}><ActivityIndicator color={palette.emerald} /><Text>تحميل الخط العربي…</Text></View>;
  return <Motion.Provider value={{ enabled: !systemReduced && !paused && active, systemReduced, paused, toggle: () => setPaused(value => !value) }}><SafeAreaProvider><StatusBar style="dark" />{children}</SafeAreaProvider></Motion.Provider>;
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

export function Shell({ app, title, route, children, footer, back, onScreens, mode, setMode, message, landing = false }: {
  app: string; title: string; route: string; children: React.ReactNode; footer: React.ReactNode; back?: () => void; onScreens: () => void;
  mode: Mode; setMode: (value: Mode) => void; message?: string; landing?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const [controls, setControls] = useState(false);
  const motion = useContext(Motion);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { setControls(false); scroll.current?.scrollTo({ y: 0, animated: false }); AccessibilityInfo.announceForAccessibility(title); }, [title]);
  return <ActiveRoute.Provider value={route}><KeyboardAvoidingView style={[styles.app, { paddingTop: insets.top, paddingBottom: insets.bottom }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <LinearGradient pointerEvents="none" colors={[palette.cream, palette.sky, '#F4EBDD']} locations={[0, 0.65, 1]} style={StyleSheet.absoluteFill} />
    <View accessible={false} pointerEvents="none" style={styles.backgroundRing} />
    <View style={styles.header}><Image source={require('../assets/icon.jpg')} style={styles.logo} accessible={false} /><View style={{ flex: 1 }}><Copy style={styles.brand}>عطاء</Copy><Copy muted style={styles.tagline}>{app === 'العميل' ? 'من القلب… إلى الأثر' : 'مساحة الإدارة'}</Copy></View><View style={styles.headerBadge}><Icon name={app === 'العميل' ? 'heart-outline' : 'shield-checkmark-outline'} size={23} /></View></View>
    <View style={styles.demoBar}><Copy muted style={styles.demoText}>معاينة ببيانات مصطنعة</Copy><Pressable accessibilityRole="button" accessibilityLabel="أدوات المعاينة" onPress={() => setControls(!controls)} style={styles.labButton}><Icon name="options-outline" size={18} /><Copy style={styles.demoText}>أدوات المعاينة</Copy></Pressable></View>
    <ScrollView ref={scroll} style={{ flex: 1, minHeight: 0 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={styles.content}>
      {controls && <Section title="أدوات تجربة التصميم"><Button title="اختيار شاشة المعاينة" onPress={onScreens} secondary />
        <Choice label="إيقاف الحركة الزخرفية" checked={motion.paused || motion.systemReduced} onChange={motion.toggle} disabled={motion.systemReduced} /><Copy muted style={styles.small}>{motion.systemReduced ? 'تقليل الحركة مفعّل في إعدادات جهازك.' : 'النبض ناعم ومحدود بثلاث دورات، ويمكن إيقافه هنا.'}</Copy>
        {(['ready','loading','empty','offline','error','expired','conflict','forbidden'] as Mode[]).map((value, i) => <Choice key={value} label={['عادي','تحميل','لا بيانات','انقطاع الشبكة','فشل الطلب','انتهاء التفويض','تغير الحالة','سحب الصلاحية'][i] || value} checked={mode === value} onChange={() => setMode(value)} radio />)}</Section>}
      {!!back && !landing && <Button title="العودة" onPress={back} secondary />}
      {!landing && <View style={styles.pageHeading}><Copy muted style={styles.small}>{app === 'العميل' ? 'رحلة العطاء' : 'متابعة العمل'}</Copy><Copy heading style={styles.title}>{title}</Copy></View>}
      {!!message && <Notice>{message}</Notice>}
      {['offline','error','conflict'].includes(mode) && <Notice warning>تعذر تأكيد أحدث نتيجة. احتفظنا بمدخلاتك؛ حدّث النتيجة قبل تكرار الإجراء أو تنفيذ تحويل آخر.</Notice>}
      {mode === 'loading' ? <View style={styles.loading}><ActivityIndicator color={palette.emerald} /><Copy>جارٍ تحميل بيانات المعاينة…</Copy></View> : mode === 'empty' ? <Notice>لا بيانات لعرضها في حالة التجربة هذه.</Notice> : mode === 'expired' || mode === 'forbidden' ? <Notice warning>{mode === 'expired' ? 'انتهى الوصول الخاص. في التطبيق يلزم تجديد التفويض أو مسار دعم موثق؛ المرجع والهاتف وحدهما لا يكفيان.' : 'سُحبت صلاحية الوصول. لا يمكن عرض تفاصيل المورد أو اتخاذ قرار.'}</Notice> : children}
      {mode !== 'ready' && <Button title="محاكاة استعادة الاتصال وتحديث النتيجة" onPress={() => setMode('ready')} secondary />}
      <Copy muted style={styles.endNote}>{app === 'العميل' ? 'عطاء · مساحةٌ يجتمع فيها الخير' : 'عطاء · الدقة تحفظ الأمانة'}</Copy>
    </ScrollView><View style={styles.footer}>{footer}</View>
  </KeyboardAvoidingView></ActiveRoute.Provider>;
}

export function Tab({ label, onPress, routes }: { label: string; onPress: () => void; routes: string[] }) {
  const active = routes.includes(useContext(ActiveRoute));
  const [focused, setFocused] = useState(false);
  const icons: Record<string, IconName> = { 'الحالات': 'grid-outline', 'متابعتي': 'receipt-outline', 'حسابي': 'person-outline', 'الرئيسية': 'home-outline', 'المراجعة': 'documents-outline', 'التقارير': 'bar-chart-outline' };
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active }} aria-selected={active} onPress={onPress} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={[styles.tab, active && styles.activeTab, focused && styles.focused]}><Icon name={icons[label] || 'ellipse-outline'} color={active ? palette.emerald : colors['fg-muted']} size={23} /><Copy style={[styles.tabLabel, active && { color: palette.emerald, fontWeight: '700' }]}>{label}</Copy>{active && <View style={styles.tabMarker} />}</Pressable>;
}

export const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: palette.cream, direction: 'rtl', overflow: 'hidden' },
  text: { fontFamily: 'NotoSansArabic', fontSize: 16, lineHeight: 28, color: colors['fg-primary'], textAlign: 'right', writingDirection: 'rtl', flexShrink: 1 },
  muted: { color: colors['fg-muted'] }, heading: { fontSize: 21, lineHeight: 35, fontWeight: '700', marginBottom: 12 },
  title: { fontSize: 29, lineHeight: 46, marginBottom: 0 }, small: { fontSize: 14, lineHeight: 25 }, ltr: { writingDirection: 'ltr', textAlign: 'left' },
  header: { flexShrink: 0, flexDirection: 'row', gap: 12, alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 },
  logo: { width: 46, height: 46, borderRadius: 15 }, brand: { fontWeight: '700', fontSize: 28, lineHeight: 38, color: palette.forest }, tagline: { fontSize: 12, lineHeight: 22 },
  headerBadge: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: '#B7CFC2', alignItems: 'center', justifyContent: 'center', backgroundColor: palette.cream },
  demoBar: { flexShrink: 0, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#D3E3D9' },
  demoText: { fontSize: 12, lineHeight: 22 }, labButton: { minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 6, paddingHorizontal: 4 },
  backgroundRing: { position: 'absolute', width: 500, height: 500, borderRadius: 250, borderWidth: 75, borderColor: '#E7EEDC', left: -340, top: 230, opacity: 0.55 },
  content: { padding: 16, paddingBottom: 24, width: '100%', maxWidth: 672, alignSelf: 'center' },
  pageHeading: { paddingTop: 22, paddingBottom: 10 }, footer: { flexShrink: 0, flexDirection: 'row', flexWrap: 'wrap', gap: 2, padding: 7, borderTopWidth: 1, borderTopColor: '#C7D9CE', backgroundColor: '#FFFCF6' },
  tab: { minHeight: 62, minWidth: 60, flexGrow: 1, flexBasis: 0, alignItems: 'center', justifyContent: 'center', padding: 6, gap: 2, borderRadius: 17, borderWidth: 2, borderColor: 'transparent' },
  activeTab: { backgroundColor: '#E0EFE7' }, tabLabel: { fontSize: 12, lineHeight: 22, textAlign: 'center' }, tabMarker: { height: 3, width: 18, backgroundColor: palette.emerald, borderRadius: 3 },
  button: { minHeight: 54, minWidth: 48, backgroundColor: palette.emerald, paddingHorizontal: 16, paddingVertical: 11, borderRadius: 17, marginTop: 12, borderWidth: 2, borderColor: palette.emerald, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  buttonText: { color: '#FFFFFF', textAlign: 'center', fontWeight: '700', flexShrink: 1, flexGrow: 1 }, secondary: { backgroundColor: '#FFFCF6', borderColor: palette.control },
  danger: { backgroundColor: colors['error-bg'], borderColor: colors.error }, disabled: { backgroundColor: colors['bg-subtle'], borderColor: colors['border-control'] }, pressed: { opacity: 0.78 }, focused: { borderColor: '#995115', borderWidth: 2 },
  field: { marginVertical: 10, gap: 6 }, label: { fontWeight: '600' },
  input: { fontFamily: 'NotoSansArabic', fontSize: 17, color: colors['fg-primary'], minHeight: 56, borderWidth: 2, borderColor: palette.control, borderRadius: 14, padding: 13, backgroundColor: '#FFFEFA', writingDirection: 'rtl' },
  textarea: { minHeight: 120, textAlignVertical: 'top' }, inputError: { borderColor: colors.error }, error: { color: colors.error, fontSize: 14 },
  choice: { minHeight: 52, minWidth: 48, flexDirection: 'row', gap: 12, alignItems: 'center', borderWidth: 2, borderColor: palette.control, backgroundColor: '#FFFCF6', padding: 12, borderRadius: 14, marginTop: 8 },
  selected: { backgroundColor: '#DFEEE5', borderColor: palette.emerald }, choiceMark: { width: 24, height: 24, borderRadius: 6, borderWidth: 1, borderColor: palette.control, alignItems: 'center', justifyContent: 'center' }, choiceText: { flex: 1 },
  notice: { backgroundColor: '#E5F1E9', padding: 15, marginVertical: 12, borderStartWidth: 4, borderStartColor: palette.emerald, borderRadius: 15 }, noticeHeading: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  warning: { backgroundColor: colors['warning-bg'], borderStartColor: colors.warning }, errorNotice: { backgroundColor: colors['error-bg'], borderStartColor: colors.error },
  moneyRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }, money: { fontSize: 29, lineHeight: 46, fontWeight: '700', color: palette.forest, fontVariant: ['tabular-nums'] },
  summary: { marginTop: 12, padding: 18, backgroundColor: '#FFFCF6', borderRadius: 23, borderWidth: 1, borderColor: '#CDDDD2' }, status: { color: palette.forest, fontSize: 12, lineHeight: 22, fontWeight: '600' },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#DFEEE5', borderRadius: 14, alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 4, marginBottom: 8 },
  progressGroup: { marginVertical: 9 }, progressLabels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, percentage: { fontWeight: '700', color: palette.emerald, fontSize: 16 },
  progress: { height: 9, backgroundColor: '#D4E4DA', borderRadius: 6, marginTop: 7, overflow: 'hidden' }, progressFill: { height: 9, borderRadius: 6 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }, stat: { width: '45%', flexGrow: 1, padding: 10, backgroundColor: '#F0F5EF', borderRadius: 13 }, remainingStat: { backgroundColor: '#FBE9C5' }, statValue: { fontWeight: '700', fontVariant: ['tabular-nums'] },
  card: { borderWidth: 1, borderColor: '#BCD2C5', backgroundColor: '#FFFCF6', borderRadius: 25, overflow: 'hidden', marginTop: 16, marginBottom: 4, elevation: 2, shadowColor: palette.forest, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.07, shadowRadius: 14 },
  cardBody: { padding: 15 }, cardTitle: { fontSize: 21, lineHeight: 33, marginBottom: 9 }, cardLocation: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 }, cardFunding: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
  art: { minHeight: 135, overflow: 'hidden', padding: 16, justifyContent: 'space-between' }, artMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, artNumber: { color: '#FFFFFF', fontSize: 14 }, artLine: { color: '#FFFFFF', fontWeight: '600', fontSize: 17, lineHeight: 29, maxWidth: '70%' },
  artRing: { position: 'absolute', left: -45, top: -72, width: 230, height: 230, borderRadius: 115, borderWidth: 30, borderColor: '#FFFFFF', opacity: 0.1 }, artBand: { position: 'absolute', left: -40, bottom: -22, width: 290, height: 58, backgroundColor: '#FFFFFF', opacity: 0.08, transform: [{ rotate: '-16deg' }] }, artIcon: { position: 'absolute', left: 25, bottom: 9, opacity: 0.9 },
  welcome: { borderRadius: 27, padding: 16, overflow: 'hidden', marginTop: 2 }, welcomeEyebrow: { color: palette.gold, fontSize: 14, lineHeight: 25, fontWeight: '600' }, welcomeTitle: { color: '#FFFFFF', fontSize: 28, lineHeight: 40, marginTop: 5, marginBottom: 0 },
  welcomeBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }, onDarkSmall: { color: palette.onDarkMuted, fontSize: 13, lineHeight: 24 }, welcomeRing: { position: 'absolute', left: -60, top: -55, width: 230, height: 230, borderRadius: 115, borderWidth: 34, borderColor: '#2D8B71', opacity: 0.4 }, welcomePetal: { position: 'absolute', left: 10, bottom: -30, width: 135, height: 100, borderTopLeftRadius: 100, borderBottomRightRadius: 100, backgroundColor: '#E9C877', opacity: 0.1, transform: [{ rotate: '-32deg' }] },
  humanNote: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 18, marginVertical: 19, backgroundColor: palette.peach, borderRadius: 21, borderStartWidth: 4, borderStartColor: palette.coral }, humanText: { color: '#703B2A', fontSize: 16, lineHeight: 29, flex: 1 },
  section: { marginTop: 25 }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }, sectionMark: { width: 5, height: 25, borderRadius: 3, backgroundColor: '#A66B20' },
  keyValue: { padding: 15, backgroundColor: '#FFFCF6', borderBottomWidth: 1, borderBottomColor: '#DAE5DC', borderRadius: 12, marginTop: 5, gap: 4 },
  actionTile: { width: '46%', flexGrow: 1, padding: 16, minHeight: 164, gap: 7, backgroundColor: '#E1EFEB', borderRadius: 22, borderWidth: 2, borderColor: '#6E8E80' }, tileTitle: { fontWeight: '700', fontSize: 17, lineHeight: 28 },
  adminHero: { padding: 21, borderRadius: 27, overflow: 'hidden' }, adminHeroTitle: { fontSize: 26, lineHeight: 41, color: '#FFFFFF', marginVertical: 12 }, adminRing: { position: 'absolute', width: 270, height: 270, borderRadius: 135, borderWidth: 44, borderColor: '#247F6C', opacity: 0.4, left: -160, top: -90 },
  adminMetrics: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', paddingVertical: 9 }, adminMetric: { flex: 1, minWidth: 100, borderStartWidth: 2, borderStartColor: '#629780', paddingStart: 12 }, metricValue: { color: palette.gold, fontSize: 33, lineHeight: 49, fontWeight: '700' },
  journey: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginVertical: 18 }, journeyStep: { flex: 1, minWidth: 100, padding: 8, alignItems: 'center', gap: 6, borderRadius: 17, backgroundColor: '#E8EEE3' }, journeyActive: { backgroundColor: '#F7E3B8', borderBottomWidth: 3, borderBottomColor: '#94601C' }, journeyNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#CEDDD4', alignItems: 'center', justifyContent: 'center' },
  dotContainer: { width: 14, height: 14, alignItems: 'center', justifyContent: 'center' }, dotHalo: { position: 'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: palette.emerald }, dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: palette.emerald },
  endNote: { textAlign: 'center', marginTop: 28, fontSize: 12, lineHeight: 23 }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16, backgroundColor: palette.cream }, video: { width: '100%', height: 380, backgroundColor: palette.forest, borderRadius: 20 },
});
