import { createContext, useContext, useState } from 'react';
import fixtures from '../../fixtures.json';
import { useNavigation, type Campaign, type Mode } from '../../ui';
import { type Review, type Role } from './model';

function useFlowState() {
  const nav = useNavigation('dashboard');
  const [mode, setMode] = useState<Mode>('ready');
  const [role, setRole] = useState<Role>('platform_manager');
  const [review, setReview] = useState<Review>('under_review');
  const [account, setAccount] = useState<'proposed' | 'approved' | 'suspended'>(
    'proposed',
  );
  const [proof, setProof] = useState<'draft' | 'published' | 'withdrawn'>(
    'draft',
  );
  const [waterPaused, setWaterPaused] = useState(false);
  const [closedReopened, setClosedReopened] = useState(false);
  const [closedArchived, setClosedArchived] = useState(false);
  const [staffDisabled, setStaffDisabled] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({
    evidence: 'DEMO-EVIDENCE-02',
    proofDate: '2026-12-03',
    newEnd: '2027-01-01',
    campaignTarget: '100000',
    newTarget: '120000',
    newBeneficiary: 'مستفيد تجريبي',
    campaignTitle: 'حالة تجريبية جديدة',
  });
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const manager = role === 'platform_manager';
  const canReview = manager || role === 'financial_reviewer';
  const canCampaign = manager || role === 'campaign_manager';
  const canReports =
    manager || role === 'financial_reviewer' || role === 'report_reader';
  const blocked = mode !== 'ready';
  const receipt = fixtures.review;
  const baseCampaign = fixtures.campaigns.find((c) => c.id === 'care')!;
  const totals: Campaign = {
    ...baseCampaign,
    ...(review === 'approved'
      ? fixtures.reviewResults.approved
      : review === 'reversed'
        ? fixtures.reviewResults.reversed
        : {}),
    count: review === 'approved' ? baseCampaign.count + 1 : baseCampaign.count,
  };
  const go = (route: string) => {
    setErrors({});
    setMessage('');
    nav.go(route);
  };
  return {
    nav,
    mode,
    setMode,
    role,
    setRole,
    review,
    setReview,
    account,
    setAccount,
    proof,
    setProof,
    waterPaused,
    setWaterPaused,
    closedReopened,
    setClosedReopened,
    closedArchived,
    setClosedArchived,
    staffDisabled,
    setStaffDisabled,
    values,
    setValues,
    checks,
    setChecks,
    errors,
    setErrors,
    message,
    setMessage,
    manager,
    canReview,
    canCampaign,
    canReports,
    blocked,
    receipt,
    baseCampaign,
    totals,
    go,
  };
}
const FlowContext = createContext<ReturnType<typeof useFlowState> | null>(null);
export function AdminPreviewProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = useFlowState();
  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>;
}
export function useAdminPreview() {
  const value = useContext(FlowContext);
  if (!value)
    throw new Error('useAdminPreview must be used inside AdminPreviewProvider');
  return value;
}
