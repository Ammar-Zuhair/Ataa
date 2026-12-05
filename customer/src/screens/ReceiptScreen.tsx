import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image } from 'react-native';
import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import { Button, Copy, JourneySteps, Notice, Section } from '../ui';

export function ReceiptScreen() {
  const {
    request,
    go,
    blocked,
    setReceipt,
    setErrors,
    receipt,
    setRequest,
    setMessage,
    nav,
  } = useDonationFlow();
  const [receiptBusy, setReceiptBusy] = useState(false);
  async function pickReceipt() {
    if (blocked || receiptBusy) return;
    setReceiptBusy(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
        base64: false,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (
        !asset ||
        !asset.mimeType ||
        !['image/jpeg', 'image/png'].includes(asset.mimeType) ||
        !asset.fileSize ||
        asset.fileSize > 8 * 1024 * 1024
      ) {
        setReceipt(null);
        setErrors({
          receipt:
            'اختر JPEG أو PNG غير فارغة حتى 8MiB؛ تعذر تأكيد نوع أو حجم هذه الصورة محلياً.',
        });
        return;
      }
      setReceipt({
        name: asset.fileName || 'صورة إيصال محلية',
        uri: asset.uri,
      });
      setErrors({});
      setMessage('الصورة على جهازك فقط. لم تُرفع أو تُنشر.');
    } catch {
      setErrors({
        receipt:
          'تعذر فتح منتقي الصور. يمكنك إعادة المحاولة أو استخدام المثال الوصفي.',
      });
    } finally {
      setReceiptBusy(false);
    }
  }
  return !request ? (
    <Notice>أنشئ طلب معاينة أو بلاغ تحويل سابق أولاً.</Notice>
  ) : ['under_review', 'approved', 'cancelled'].includes(request.status) ? (
    <>
      <Notice>لا يقبل هذا الطلب إرسال صورة جديدة في حالته الحالية.</Notice>
      <Button title="متابعة الطلب" onPress={() => go('tracking')} />
    </>
  ) : (
    <>
      <JourneySteps current={3} />
      <Copy heading>أرفق الإيصال… وتابع خطوتك</Copy>
      <Copy ltr>{request.reference}</Copy>
      {request.status === 'rejected' && (
        <Notice warning>
          أرسل صورة أوضح؛ المرجع والمبلغ والطريقة لا تتغير وقرار الصورة السابقة
          لا يمحى.
        </Notice>
      )}
      <Notice>
        JPEG أو PNG حتى 8MiB. الإيصال خاص ولا يظهر في توثيق تنفيذ الحالة. فحص
        المحتوى والأمان على الخادم غير منفذ في المعاينة.
      </Notice>
      <Button
        title={receiptBusy ? 'فتح منتقي الصور…' : 'اختيار صورة من الجهاز'}
        onPress={() => void pickReceipt()}
        secondary
        disabled={blocked || receiptBusy}
      />
      <Button
        title="استخدام إيصال مصطنع وصفي دون صورة"
        onPress={() => {
          setReceipt({ name: 'إيصال تجريبي وصفي؛ ليس مستنداً بنكياً' });
          setErrors({});
        }}
        secondary
        disabled={blocked}
      />
      {receipt && (
        <Section title="المرفق المختار">
          <Copy>{receipt.name}</Copy>
          {receipt.uri && (
            <Image
              source={{ uri: receipt.uri }}
              accessibilityLabel="صورة الإيصال المختارة محلياً، غير منشورة"
              resizeMode="contain"
              style={{ width: '100%', height: 260 }}
            />
          )}
        </Section>
      )}
      <Button
        title={
          request.status === 'rejected'
            ? 'إرسال الصورة المصححة للمراجعة في المثال'
            : 'إرسال الإيصال للمراجعة في المثال'
        }
        onPress={() => {
          if (receipt && !blocked) {
            setRequest({ ...request, status: 'under_review' });
            setMessage(
              'انتقل الطلب التجريبي للمراجعة. لم يرفع ملف أو يحتسب مبلغ.',
            );
            nav.go('tracking');
          }
        }}
        disabled={blocked || !receipt}
      />
    </>
  );
}
