import { useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { IconBriefcase, IconEdit, IconExternalLink, IconPlus, IconTrash } from '../components/Icons';
import { PageLoader } from '../components/Spinner';
import { useCompanies, useDeleteCompany } from '../hooks/useCompanies';
import { useApplications } from '../hooks/useApplications';
import { getErrorMessage } from '../lib/api';
import { STATUS_LABELS, formatDate } from '../lib/utils';
import { ApplicationStatus } from '../types';

const STAGE_SWATCH: Record<ApplicationStatus, string> = {
  [ApplicationStatus.WISHLIST]: 'var(--gray)',
  [ApplicationStatus.APPLIED]: 'var(--s1)',
  [ApplicationStatus.ASSESSMENT]: 'var(--s2)',
  [ApplicationStatus.INTERVIEW]: 'var(--s3)',
  [ApplicationStatus.OFFER]: 'var(--good)',
  [ApplicationStatus.REJECTED]: 'var(--crit)',
  [ApplicationStatus.WITHDRAWN]: 'var(--gray)',
};

const secondaryButton: CSSProperties = {
  height: '46px',
  padding: '0 20px',
  borderRadius: '23px',
  border: '2px solid var(--ink)',
  background: 'var(--card)',
  boxShadow: '3px 3px 0 var(--ink)',
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

const primaryButton: CSSProperties = {
  '--sh': 'var(--marker)',
  height: '46px',
  padding: '0 22px',
  borderRadius: '23px',
  border: '2px solid var(--ink)',
  background: 'var(--ink)',
  color: 'var(--card)',
  boxShadow: '4px 4px 0 var(--sh)',
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
} as CSSProperties;

function StagePill({ status }: { status: ApplicationStatus }) {
  return (
    <span style={{ flex: '0 0 auto', display: 'inline-flex', alignItems: 'center', gap: '8px', height: '30px', padding: '0 12px', border: '2px solid var(--ink)', borderRadius: '999px', background: 'var(--paper)', fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap' }}>
      <span aria-hidden="true" style={{ width: '10px', height: '10px', borderRadius: '50%', border: '2px solid var(--ink)', background: STAGE_SWATCH[status], flex: '0 0 auto' }} />
      {STATUS_LABELS[status]}
    </span>
  );
}

export function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: companies = [], isLoading, isError, error } = useCompanies();
  const { data: applications = [] } = useApplications();
  const deleteCompany = useDeleteCompany();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const company = companies.find((c) => c.id === id);

  if (isLoading) return <PageLoader label="Loading company…" />;

  if (isError || !company) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Link className="back" to="/companies" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '10px', height: '44px', padding: '0 20px 0 16px', borderRadius: '22px', border: '2px solid var(--ink)', background: 'var(--card)', fontWeight: 700, fontSize: '14px' }}>
          <span className="arr" style={{ display: 'flex' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M12 19l-7-7 7-7"></path></svg>
          </span>
          <span>Back to companies</span>
        </Link>
        <ErrorMessage message={getErrorMessage(error)} />
      </div>
    );
  }

  const companyApplications = applications
    .filter((application) => application.companyId === company.id)
    .sort(
      (a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime(),
    );

  const handleDelete = async () => {
    await deleteCompany.mutateAsync(company.id);
    navigate('/companies', { replace: true });
  };

  return (
    <div>
      <header style={{ padding: '22px 0 20px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 16px' }}>
        <Link className="back" to="/companies" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', height: '44px', padding: '0 20px 0 16px', borderRadius: '22px', border: '2px solid var(--ink)', background: 'var(--card)', fontWeight: 700, fontSize: '14px' }}>
          <span className="arr" style={{ display: 'flex' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M12 19l-7-7 7-7"></path></svg>
          </span>
          <span>Back to companies</span>
        </Link>
      </header>

      <section className="jt-companies-detail-hero" style={{ position: 'relative', background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: '28px', boxShadow: '6px 6px 0 var(--ink)', padding: '28px 32px 30px' }}>
        <span aria-hidden="true" style={{ position: 'absolute', width: '48px', height: '48px', right: '28px', top: '-30px', transform: 'rotate(8deg)', borderRadius: '14px', border: '2px solid var(--ink)', background: 'var(--card)', boxShadow: '3px 3px 0 var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
          <svg width="28" height="28" viewBox="0 0 48 48" fill="none" stroke="#1D1A16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="6" width="22" height="36" rx="2" style={{ fill: 'var(--s1)' }} />
            <path d="M31 18h8a2 2 0 0 1 2 2v22H31" style={{ fill: 'var(--marker)' }} />
            <path d="M15 14h4M21 14h4M15 22h4M21 22h4M15 30h4M21 30h4" />
            <path d="M16 42v-6h8v6" />
          </svg>
        </span>
        <div className="jt-companies-detail-head" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px 24px' }}>
          <div style={{ flex: '1 1 420px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 18px' }}>
              <h1 className="jt-companies-detail-h1" style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 800, fontSize: '48px', lineHeight: 1.02, letterSpacing: '-0.035em', textWrap: 'balance', overflowWrap: 'anywhere' }}>{company.name}</h1>
              {company.industry ? (
                <span style={{ display: 'inline-flex', padding: '4px 13px', border: '2px solid var(--ink)', borderRadius: '999px', background: 'var(--paper)', fontSize: '13.5px', fontWeight: 700, whiteSpace: 'nowrap' }}>{company.industry}</span>
              ) : null}
            </div>
            <p style={{ margin: 0, fontSize: '17px', lineHeight: 1.5, color: 'var(--ink2)', fontVariantNumeric: 'tabular-nums' }}>
              Added {formatDate(company.createdAt)} · {companyApplications.length} {companyApplications.length === 1 ? 'application' : 'applications'}
            </p>
            {company.notes ? (
              <p className="jt-companies-notes" style={{ margin: '8px 0 0', paddingTop: '16px', borderTop: '2px dashed var(--line)', fontSize: '15px', lineHeight: 1.6, color: 'var(--ink2)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{company.notes}</p>
            ) : null}
          </div>
          <div className="jt-companies-detail-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {company.website ? (
              <a className="hard" href={company.website} target="_blank" rel="noreferrer noopener" style={secondaryButton}>
                <IconExternalLink className="h-4 w-4" />
                <span>Website</span>
              </a>
            ) : null}
            <Link className="hard" to={`/companies/${company.id}/edit`} style={secondaryButton}>
              <IconEdit className="h-4 w-4" />
              <span>Edit</span>
            </Link>
            <button type="button" className="hard" onClick={() => setConfirmDelete(true)} style={{ '--sh': 'var(--crit)', height: '46px', padding: '0 20px', borderRadius: '23px', border: '2px solid var(--crit)', background: 'var(--card)', color: 'var(--crit)', boxShadow: '3px 3px 0 var(--crit)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' } as CSSProperties}>
              <IconTrash className="h-4 w-4" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </section>

      <section style={{ marginTop: '28px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px 16px', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 700, fontSize: '22px', letterSpacing: '-0.02em', lineHeight: 1.1, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto', width: '30px', height: '30px', borderRadius: '9px', border: '2px solid var(--ink)', background: 'var(--s1)', color: '#fff' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="7" width="20" height="14" rx="2" />
                <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
              </svg>
            </span>
            Applications
          </h2>
          <Link className="hard" to="/applications/new" state={{ companyId: company.id }} style={primaryButton}>
            <IconPlus className="h-4 w-4" />
            <span>Add application</span>
          </Link>
        </div>
        {companyApplications.length === 0 ? (
          <div style={{ background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: '24px', boxShadow: '4px 4px 0 var(--ink)', padding: '10px' }}>
            <EmptyState
              icon={<IconBriefcase className="h-8 w-8" />}
              title="No applications for this company"
              description="Log your first application and it will show up here."
              action={
                <Link className="hard" to="/applications/new" state={{ companyId: company.id }} style={primaryButton}>
                  <IconPlus className="h-4 w-4" />
                  <span>Log an application</span>
                </Link>
              }
            />
          </div>
        ) : (
          <ul className="jt-companies-apps" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {companyApplications.map((application) => (
              <li key={application.id}>
                <Link className="card-b" to={`/applications/${application.id}`} style={{ background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: '18px', boxShadow: '3px 3px 0 var(--ink)', padding: '16px 18px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <div style={{ flex: '1 1 220px', minWidth: 0, paddingRight: '16px', borderRight: '2px dashed var(--line)' }}>
                    <h3 style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 700, fontSize: '18px', letterSpacing: '-0.015em', lineHeight: 1.2, overflowWrap: 'anywhere' }}>{application.roleTitle}</h3>
                    <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--ink2)', fontVariantNumeric: 'tabular-nums' }}>Applied {formatDate(application.appliedAt)}</p>
                  </div>
                  <StagePill status={application.currentStatus} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete company?"
        message={`Are you sure you want to permanently delete "${company.name}"? Applications at this company will not be removed.`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
