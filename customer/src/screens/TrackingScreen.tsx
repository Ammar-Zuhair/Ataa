import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import { statusLabels, type RequestStatus } from '../features/donations/model';
import fixtures from '../fixtures.json';
import { Button, Copy, KeyValue, Money, Notice, Section } from '../ui';

export function TrackingScreen() {
  const { request, go, setReceipt, blocked, setRequest } = useDonationFlow();

  if (!request)
    return (
      <>
        <Notice>
          لا يوجد طلب محفوظ في ذاكرة هذه المعاينة. المرجع أو الهاتف وحدهما لا
          يكشفان مساهمة.
        </Notice>
        <Button title="تصفح الحالات" onPress={() => go('home')} />
        <Button
          title="فقدت إمكانية التتبع"
          onPress={() => go('support')}
          secondary
        />
      </>
    );
  return (
    <>
      <Copy ltr>{request.reference}</Copy>
      <Money value={request.amount} />
      <Notice>{statusLabels[request.status]}</Notice>
      <KeyValue
        label="الحالة"
        value={
          fixtures.campaigns.find((c) => c.id === request.campaignId)?.title ||
          ''
        }
      />
      {request.status === 'under_review' && (
        <Notice>لم يحتسب المبلغ بعد. لا تحول مرة أخرى عند تأخر النتيجة.</Notice>
      )}
      {['awaiting_receipt', 'rejected'].includes(request.status) && (
        <Button
          title={
            request.status === 'rejected'
              ? 'إرفاق صورة مصححة بنفس المرجع'
              : 'إرفاق صورة الإيصال'
          }
          onPress={() => {
            setReceipt(null);
            go('receipt');
          }}
          disabled={blocked}
        />
      )}
      {request.status === 'rejected' && (
        <Copy>
          السبب: الصورة غير واضحة. قرار الرفض السابق محفوظ في مسار المنتج، ولا
          يغيّر استبدال الصورة المبلغ أو الطريقة.
        </Copy>
      )}
      {request.status === 'awaiting_receipt' && (
        <Button
          title="إلغاء الطلب قبل إرسال الإيصال"
          onPress={() => {
            if (!blocked) setRequest({ ...request, status: 'cancelled' });
          }}
          secondary
          disabled={blocked}
        />
      )}
      <Section title="تجربة نتائج المتابعة">
        <Copy muted>الأزرار التالية خاصة بالمعاينة؛ لا تنفذ مراجعة مالية.</Copy>
        {(['under_review', 'rejected', 'approved'] as RequestStatus[]).map(
          (status) => (
            <Button
              key={status}
              title={statusLabels[status]}
              onPress={() => {
                if (!blocked) setRequest({ ...request, status });
              }}
              secondary
              disabled={blocked}
            />
          ),
        )}
      </Section>
      <Notice>
        في التطبيق يحفظ سر متابعة المورد بأمان. هذه النسخة لا تصدر سراً أو تثبت
        تفويضاً، وتُمسح حالتها بإعادة التحميل.
      </Notice>
      <Button
        title="مساعدة في التتبع"
        onPress={() => go('support')}
        secondary
      />
    </>
  );
}
