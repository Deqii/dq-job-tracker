import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';

import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { IconBuilding, IconClose, IconEdit, IconExternalLink, IconPlus, IconSearch, IconTrash } from '../components/Icons';
import { PageLoader } from '../components/Spinner';
import { useCompanies, useDeleteCompany } from '../hooks/useCompanies';
import { getErrorMessage } from '../lib/api';
import { formatDate } from '../lib/utils';

const cardSurface: CSSProperties = {
  background: 'var(--card)',
  border: '2px solid var(--ink)',
  borderRadius: '18px',
  boxShadow: '3px 3px 0 var(--ink)',
  padding: '18px 20px',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
};

const iconButtonStyle: CSSProperties = {
  width: '38px',
  height: '38px',
  borderRadius: '11px',
  border: '2px solid var(--ink)',
  background: 'var(--card)',
  boxShadow: '1px 1px 0 var(--ink)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--ink)',
};

export function CompanyListPage() {
  const { data: companies = [], isLoading, isError, error } = useCompanies();
  const deleteCompany = useDeleteCompany();
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const sorted = [...companies].sort((a, b) => a.name.localeCompare(b.name));
  const pendingCompany = sorted.find((company) => company.id === pendingDelete) ?? null;

  const trimmedQuery = query.trim();
  const isSearching = trimmedQuery.length > 0;
  const filtered = isSearching
    ? sorted.filter((company) => company.name.toLowerCase().includes(trimmedQuery.toLowerCase()))
    : sorted;

  const subtitle = isSearching
    ? `${filtered.length} of ${companies.length} companies`
    : `${companies.length} ${companies.length === 1 ? 'company' : 'companies'} tracked`;

  return (
    <div>
      <header className="jt-companies-header" style={{ padding: '22px 0 20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="jt-companies-titlebar" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px 24px' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 18px' }}>
              <span aria-hidden="true" style={{ width: '56px', height: '56px', transform: 'rotate(-6deg)', borderRadius: '14px', border: '2px solid var(--ink)', background: 'var(--card)', boxShadow: '3px 3px 0 var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                <svg width="34" height="34" viewBox="0 0 48 48" fill="none" stroke="#1D1A16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="9" y="6" width="22" height="36" rx="2" style={{ fill: 'var(--s1)' }} />
                  <path d="M31 18h8a2 2 0 0 1 2 2v22H31" style={{ fill: 'var(--marker)' }} />
                  <path d="M15 14h4M21 14h4M15 22h4M21 22h4M15 30h4M21 30h4" />
                  <path d="M16 42v-6h8v6" />
                </svg>
              </span>
              <h1 className="jt-companies-h1" style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 800, fontSize: '48px', lineHeight: 1, letterSpacing: '-0.035em' }}>Companies</h1>
              <span className="sticker" style={{ '--r': '-5deg', '--d': '0ms', padding: '5px 14px', border: '2px solid var(--ink)', borderRadius: '999px', background: 'var(--marker)', boxShadow: '3px 3px 0 var(--ink)', fontSize: '14px', fontWeight: 800, whiteSpace: 'nowrap' } as CSSProperties}>{companies.length} total</span>
            </div>
            <p style={{ margin: '12px 0 0', fontSize: '17px', lineHeight: 1.5, color: 'var(--ink2)' }}>{subtitle}</p>
          </div>
          <div className="jt-companies-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
            <Link className="hard" to="/companies/new" style={{ '--sh': 'var(--marker)', height: '48px', padding: '0 22px', borderRadius: '24px', border: '2px solid var(--ink)', background: 'var(--ink)', color: 'var(--card)', boxShadow: '4px 4px 0 var(--sh)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' } as CSSProperties}>
              <IconPlus className="h-4 w-4" />
              <span>New company</span>
            </Link>
          </div>
        </div>

        {!isLoading && !isError && companies.length > 0 ? (
          <label className="field jt-companies-search" style={{ flex: '1 1 280px', maxWidth: '520px', height: '48px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 18px', background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: '24px', color: 'var(--ink3)' }}>
            <IconSearch className="h-4 w-4" />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setQuery('');
              }}
              placeholder="Search companies..."
              aria-label="Search companies"
              style={{ flex: '1 1 auto', minWidth: 0, height: '100%', background: 'transparent', border: 0, fontSize: '15px', color: 'var(--ink)' }}
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                style={{ width: '30px', height: '30px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink3)' }}
              >
                <IconClose className="h-4 w-4" />
              </button>
            ) : null}
          </label>
        ) : null}
      </header>

      {isLoading ? <PageLoader label="Loading companies…" /> : null}
      {!isLoading && isError ? <ErrorMessage message={getErrorMessage(error)} /> : null}

      {!isLoading && !isError && companies.length === 0 ? (
        <div style={{ background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: '24px', boxShadow: '4px 4px 0 var(--ink)', padding: '10px' }}>
          <EmptyState
            icon={<IconBuilding className="h-10 w-10" />}
            title="No companies yet"
            description="Add the companies you’ve applied to, or create one on the fly while logging an application."
            action={
              <Link className="hard" to="/companies/new" style={{ '--sh': 'var(--marker)', height: '46px', padding: '0 20px', borderRadius: '23px', border: '2px solid var(--ink)', background: 'var(--ink)', color: 'var(--card)', boxShadow: '4px 4px 0 var(--sh)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '8px' } as CSSProperties}>
                <IconPlus className="h-4 w-4" />
                <span>Add a company</span>
              </Link>
            }
          />
        </div>
      ) : null}

      {!isLoading && !isError && companies.length > 0 && filtered.length === 0 ? (
        <div style={{ background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: '24px', boxShadow: '4px 4px 0 var(--ink)', padding: '10px' }}>
          <EmptyState
            icon={<IconBuilding className="h-10 w-10" />}
            title={`No companies match "${trimmedQuery}"`}
            action={
              <button type="button" className="hard" onClick={() => setQuery('')} style={{ height: '46px', padding: '0 22px', borderRadius: '23px', border: '2px solid var(--ink)', background: 'var(--card)', boxShadow: '3px 3px 0 var(--ink)', fontWeight: 700 }}>
                Clear
              </button>
            }
          />
        </div>
      ) : null}

      {!isLoading && !isError && filtered.length > 0 ? (
        <ul className="jt-companies-grid" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '20px' }}>
          {filtered.map((company, index) => {
            const count = company.applicationCount ?? 0;
            const initial = company.name.trim().charAt(0).toUpperCase();
            const avatarBg = ['var(--s1)', 'var(--card)', 'var(--marker)'][index % 3];
            return (
              <li key={company.id} style={{ minWidth: 0 }}>
                <article className="card-b card-in" style={{ ...cardSurface, height: '100%', '--i': index } as CSSProperties}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', minWidth: 0 }}>
                      <span aria-hidden="true" style={{ flex: '0 0 auto', width: '40px', height: '40px', borderRadius: '11px', border: '2px solid var(--ink)', background: avatarBg, color: 'var(--ink)', boxShadow: '1px 1px 0 var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--display)', fontWeight: 800, fontSize: '18px' }}>{initial}</span>
                      <div style={{ minWidth: 0 }}>
                        <h3 style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 700, fontSize: '18px', letterSpacing: '-0.015em', lineHeight: 1.2 }}>
                          <Link className="lnk" to={`/companies/${company.id}`} style={{ overflowWrap: 'anywhere' }}>{company.name}</Link>
                        </h3>
                        {company.industry ? (
                          <span style={{ display: 'inline-flex', marginTop: '8px', padding: '3px 11px', border: '1.5px solid var(--ink)', borderRadius: '999px', fontSize: '12.5px', fontWeight: 600 }}>{company.industry}</span>
                        ) : null}
                      </div>
                    </div>
                    <span style={{ flex: '0 0 auto', padding: '3px 11px', border: '1.5px solid var(--ink)', borderRadius: '999px', background: 'var(--paper)', fontSize: '12.5px', fontWeight: 700, whiteSpace: 'nowrap' }}>{count} {count === 1 ? 'application' : 'applications'}</span>
                  </div>

                  {company.notes ? (
                    <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.5, color: 'var(--ink2)', overflowWrap: 'anywhere' }}>{company.notes}</p>
                  ) : null}

                  <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px 12px', paddingTop: '12px', borderTop: '2px dashed var(--line)' }}>
                    <span style={{ fontSize: '13px', color: 'var(--ink2)', fontVariantNumeric: 'tabular-nums' }}>Added {formatDate(company.createdAt)}</span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {company.website ? (
                        <a className="hard" href={company.website} target="_blank" rel="noreferrer noopener" aria-label={`Visit ${company.name} website`} title="Visit website" style={iconButtonStyle}>
                          <IconExternalLink className="h-4 w-4" />
                        </a>
                      ) : null}
                      <Link className="hard" to={`/companies/${company.id}/edit`} aria-label={`Edit ${company.name}`} title="Edit company" style={iconButtonStyle}>
                        <IconEdit className="h-4 w-4" />
                      </Link>
                      <button type="button" className="hard" onClick={() => setPendingDelete(company.id)} aria-label={`Delete ${company.name}`} title="Delete company" style={{ ...iconButtonStyle, '--sh': 'var(--crit)', color: 'var(--crit)', borderColor: 'var(--crit)', boxShadow: '1px 1px 0 var(--ink)' } as CSSProperties}>
                        <IconTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingCompany)}
        onClose={() => setPendingDelete(null)}
        title="Delete company?"
        message={`Are you sure you want to permanently delete "${pendingCompany?.name ?? ''}"? This cannot be undone.`}
        onConfirm={async () => {
          if (pendingDelete) await deleteCompany.mutateAsync(pendingDelete);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
