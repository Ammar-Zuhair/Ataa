import { createContext, useContext, useState } from 'react';
import fixtures from '../../fixtures.json';
import { useNavigation, type Mode } from '../../ui';
import { type Request } from './model';

function useFlowState() {
  const nav = useNavigation('home');
  const [mode, setMode] = useState<Mode>('ready');
  const [selectedId, setSelectedId] = useState('water');
  const [request, setRequest] = useState<Request | null>(null);
  const [amount, setAmount] = useState('3000');
  const [method, setMethod] = useState('bank');
  const [goodwill, setGoodwill] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('DEMO-PHONE');
  const [recipient, setRecipient] = useState('مستفيد تجريبي');
  const [transferDate, setTransferDate] = useState('2026-12-03');
  const [lateConfirmed, setLateConfirmed] = useState(false);
  const [receipt, setReceipt] = useState<{ name: string; uri?: string } | null>(
    null,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [notifications, setNotifications] = useState(false);
  const campaign =
    fixtures.campaigns.find((c) => c.id === selectedId) ||
    fixtures.campaigns[0]!;
  const blocked = mode !== 'ready';
  const go = (route: string) => {
    setErrors({});
    setMessage('');
    nav.go(route);
  };
  return {
    nav,
    mode,
    setMode,
    selectedId,
    setSelectedId,
    request,
    setRequest,
    amount,
    setAmount,
    method,
    setMethod,
    goodwill,
    setGoodwill,
    name,
    setName,
    phone,
    setPhone,
    recipient,
    setRecipient,
    transferDate,
    setTransferDate,
    lateConfirmed,
    setLateConfirmed,
    receipt,
    setReceipt,
    errors,
    setErrors,
    message,
    setMessage,
    notifications,
    setNotifications,
    campaign,
    blocked,
    go,
  };
}
const FlowContext = createContext<ReturnType<typeof useFlowState> | null>(null);
export function DonationFlowProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = useFlowState();
  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>;
}
export function useDonationFlow() {
  const value = useContext(FlowContext);
  if (!value)
    throw new Error('useDonationFlow must be used inside DonationFlowProvider');
  return value;
}
