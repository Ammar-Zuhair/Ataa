import { LinearGradient } from 'expo-linear-gradient';
import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from './Button';
import { Choice } from './Choice';
import { ActiveRoute, Motion } from './contexts';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { Notice } from './Notice';
import { Section } from './Section';
import { styles } from './styles';
import { palette, type Mode } from './theme';

export function Shell({
  app,
  title,
  route,
  children,
  footer,
  back,
  onScreens,
  mode,
  setMode,
  message,
  landing = false,
}: {
  app: 'public' | 'admin';
  title: string;
  route: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  back?: () => void;
  onScreens: () => void;
  mode: Mode;
  setMode: (value: Mode) => void;
  message?: string;
  landing?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const [controls, setControls] = useState(false);
  const motion = useContext(Motion);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    setControls(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
    AccessibilityInfo.announceForAccessibility(title);
  }, [title]);
  return (
    <ActiveRoute.Provider value={route}>
      <KeyboardAvoidingView
        style={[
          styles.app,
          { paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <LinearGradient
          pointerEvents="none"
          colors={[palette.cream, palette.sky, '#F4EBDD']}
          locations={[0, 0.65, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View
          accessible={false}
          pointerEvents="none"
          style={styles.backgroundRing}
        />
        <View style={styles.header}>
          <Image
            source={require('../../assets/icon.jpg')}
            style={styles.logo}
            accessible={false}
          />
          <View style={{ flex: 1 }}>
            <Copy style={styles.brand}>عطاء</Copy>
            <Copy muted style={styles.tagline}>
              {app === 'public' ? 'من القلب… إلى الأثر' : 'مساحة الإدارة'}
            </Copy>
          </View>
          <View style={styles.headerBadge}>
            <Icon
              name={
                app === 'public' ? 'heart-outline' : 'shield-checkmark-outline'
              }
              size={23}
            />
          </View>
        </View>
        <View style={styles.demoBar}>
          <Copy muted style={styles.demoText}>
            معاينة ببيانات مصطنعة
          </Copy>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="أدوات المعاينة"
            onPress={() => setControls(!controls)}
            style={styles.labButton}
          >
            <Icon name="options-outline" size={18} />
            <Copy style={styles.demoText}>أدوات المعاينة</Copy>
          </Pressable>
        </View>
        <ScrollView
          ref={scroll}
          style={{ flex: 1, minHeight: 0 }}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={styles.content}
        >
          {controls && (
            <Section title="أدوات تجربة التصميم">
              <Button
                title="اختيار شاشة المعاينة"
                onPress={onScreens}
                secondary
              />
              <Choice
                label="إيقاف الحركة الزخرفية"
                checked={motion.paused || motion.systemReduced}
                onChange={motion.toggle}
                disabled={motion.systemReduced}
              />
              <Copy muted style={styles.small}>
                {motion.systemReduced
                  ? 'تقليل الحركة مفعّل في إعدادات جهازك.'
                  : 'النبض ناعم ومحدود بثلاث دورات، ويمكن إيقافه هنا.'}
              </Copy>
              {(
                [
                  'ready',
                  'loading',
                  'empty',
                  'offline',
                  'error',
                  'expired',
                  'conflict',
                  'forbidden',
                ] as Mode[]
              ).map((value, i) => (
                <Choice
                  key={value}
                  label={
                    [
                      'عادي',
                      'تحميل',
                      'لا بيانات',
                      'انقطاع الشبكة',
                      'فشل الطلب',
                      'انتهاء التفويض',
                      'تغير الحالة',
                      'سحب الصلاحية',
                    ][i] || value
                  }
                  checked={mode === value}
                  onChange={() => setMode(value)}
                  radio
                />
              ))}
            </Section>
          )}
          {!!back && !landing && (
            <Button title="العودة" onPress={back} secondary />
          )}
          {!landing && (
            <View style={styles.pageHeading}>
              <Copy muted style={styles.small}>
                {app === 'public' ? 'رحلة العطاء' : 'متابعة العمل'}
              </Copy>
              <Copy heading style={styles.title}>
                {title}
              </Copy>
            </View>
          )}
          {!!message && <Notice>{message}</Notice>}
          {['offline', 'error', 'conflict'].includes(mode) && (
            <Notice warning>
              تعذر تأكيد أحدث نتيجة. احتفظنا بمدخلاتك؛ حدّث النتيجة قبل تكرار
              الإجراء أو تنفيذ تحويل آخر.
            </Notice>
          )}
          {mode === 'loading' ? (
            <View style={styles.loading}>
              <ActivityIndicator color={palette.emerald} />
              <Copy>جارٍ تحميل بيانات المعاينة…</Copy>
            </View>
          ) : mode === 'empty' ? (
            <Notice>لا بيانات لعرضها في حالة التجربة هذه.</Notice>
          ) : mode === 'expired' || mode === 'forbidden' ? (
            <Notice warning>
              {mode === 'expired'
                ? 'انتهى الوصول الخاص. في التطبيق يلزم تجديد التفويض أو مسار دعم موثق؛ المرجع والهاتف وحدهما لا يكفيان.'
                : 'سُحبت صلاحية الوصول. لا يمكن عرض تفاصيل المورد أو اتخاذ قرار.'}
            </Notice>
          ) : (
            children
          )}
          {mode !== 'ready' && (
            <Button
              title="محاكاة استعادة الاتصال وتحديث النتيجة"
              onPress={() => setMode('ready')}
              secondary
            />
          )}
          <Copy muted style={styles.endNote}>
            {app === 'public'
              ? 'عطاء · مساحةٌ يجتمع فيها الخير'
              : 'عطاء · الدقة تحفظ الأمانة'}
          </Copy>
        </ScrollView>
        <View style={styles.footer}>{footer}</View>
      </KeyboardAvoidingView>
    </ActiveRoute.Provider>
  );
}
