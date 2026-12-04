import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { FormEvent } from 'react';

import { ErrorMessage, InlineError } from '../components/ErrorMessage';
import { PageLoader, Spinner } from '../components/Spinner';
import { useCompanies, useCreateCompany, useUpdateCompany } from '../hooks/useCompanies';
import { getErrorMessage } from '../lib/api';
import { emptyToUndefined } from '../schemas';
import { companySchema } from '../schemas';
import type { CompanyValues } from '../schemas';

function blank(): CompanyValues {
  return { name: '', website: '', industry: '', notes: '' };
}

const fieldBoxStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  height: '50px',
  padding: '0 16px',
  background: 'var(--card)',
  border: '2px solid var(--ink)',
  borderRadius: '16px',
};

const inputStyle: CSSProperties = {
  width: '100%',
  height: '100%',
  background: 'transparent',
  border: 0,
  fontSize: '15px',
  color: 'var(--ink)',
};

const fieldLabelStyle: CSSProperties = { display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 };
const labelTextStyle: CSSProperties = { fontSize: '14px', fontWeight: 700, color: 'var(--ink2)' };

function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link className="back" to={to} style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', height: '44px', padding: '0 20px 0 16px', borderRadius: '22px', border: '2px solid var(--ink)', background: 'var(--card)', fontWeight: 700, fontSize: '14px' }}>
      <span className="arr" style={{ display: 'flex' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M12 19l-7-7 7-7"></path></svg>
      </span>
      <span>{label}</span>
    </Link>
  );
}

export function CompanyFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: companies = [], isLoading, isError } = useCompanies();
  const createCompany = useCreateCompany();
  const updateCompany = useUpdateCompany();

  const editingCompany = id ? companies.find((company) => company.id === id) : undefined;

  const [values, setValues] = useState<CompanyValues>(blank);
  const [errors, setErrors] = useState<Partial<Record<keyof CompanyValues, string>>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!editingCompany) return;
    setValues({
      name: editingCompany.name,
      website: editingCompany.website ?? '',
      industry: editingCompany.industry ?? '',
      notes: editingCompany.notes ?? '',
    });
  }, [editingCompany]);

  const setField = <K extends keyof CompanyValues>(key: K, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    const parsed = companySchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<keyof CompanyValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof CompanyValues;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setSubmitting(true);
    try {
      const input = {
        name: parsed.data.name,
        website: emptyToUndefined(parsed.data.website),
        industry: emptyToUndefined(parsed.data.industry),
        notes: emptyToUndefined(parsed.data.notes),
      };
      if (isEdit && id) {
        await updateCompany.mutateAsync({ id, input });
        navigate(`/companies/${id}`, { replace: true });
      } else {
        const created = await createCompany.mutateAsync(input);
        navigate(`/companies/${created.id}`, { replace: true });
      }
    } catch (err) {
      setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  if (isEdit && isLoading) return <PageLoader label="Loading company…" />;
  if (isEdit && (isError || !editingCompany)) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <BackLink to="/companies" label="Back to companies" />
        <ErrorMessage message="This company could not be found." />
      </div>
    );
  }

  return (
    <div>
      <header style={{ padding: '22px 0 20px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 16px' }}>
        <BackLink to={isEdit && id ? `/companies/${id}` : '/companies'} label={isEdit ? 'Back to company' : 'Back to companies'} />
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h1 className="jt-companies-form-h1" style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 800, fontSize: '48px', lineHeight: 1.02, letterSpacing: '-0.035em', textWrap: 'balance' }}>
          {isEdit ? 'Edit company' : 'New company'}
        </h1>
        <p style={{ margin: 0, fontSize: '17px', lineHeight: 1.5, color: 'var(--ink2)', maxWidth: '56ch' }}>
          Keep basic details about the companies you’re targeting.
        </p>
      </div>

      <form
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
        className="jt-companies-form-card"
        style={{ position: 'relative', marginTop: '28px', maxWidth: '720px', background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: '28px', boxShadow: '6px 6px 0 var(--ink)', padding: '30px 32px 34px', display: 'flex', flexDirection: 'column', gap: '24px' }}
      >
        <span aria-hidden="true" style={{ position: 'absolute', width: '48px', height: '48px', right: '28px', top: '-26px', transform: 'rotate(8deg)', borderRadius: '14px', border: '2px solid var(--ink)', background: 'var(--card)', boxShadow: '3px 3px 0 var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
          <svg width="28" height="28" viewBox="0 0 48 48" fill="none" stroke="#1D1A16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="6" width="22" height="36" rx="2" style={{ fill: 'var(--s1)' }} />
            <path d="M31 18h8a2 2 0 0 1 2 2v22H31" style={{ fill: 'var(--marker)' }} />
            <path d="M15 14h4M21 14h4M15 22h4M21 22h4M15 30h4M21 30h4" />
            <path d="M16 42v-6h8v6" />
          </svg>
        </span>
        <label style={fieldLabelStyle}>
          <span style={labelTextStyle}>Company name <span style={{ color: 'var(--crit)' }}>*</span></span>
          <span className="field" style={fieldBoxStyle}>
            <input
              id="name"
              value={values.name}
              onChange={(event) => setField('name', event.target.value)}
              placeholder="e.g. Acme Corporation"
              style={inputStyle}
            />
          </span>
          {errors.name ? <InlineError message={errors.name} /> : null}
        </label>

        <div className="jt-companies-form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '18px 20px' }}>
          <label style={fieldLabelStyle}>
            <span style={labelTextStyle}>Website</span>
            <span className="field" style={fieldBoxStyle}>
              <input
                id="website"
                type="url"
                value={values.website ?? ''}
                onChange={(event) => setField('website', event.target.value)}
                placeholder="https://acme.example.com"
                style={inputStyle}
              />
            </span>
            {errors.website ? <InlineError message={errors.website} /> : null}
          </label>
          <label style={fieldLabelStyle}>
            <span style={labelTextStyle}>Industry</span>
            <span className="field" style={fieldBoxStyle}>
              <input
                id="industry"
                value={values.industry ?? ''}
                onChange={(event) => setField('industry', event.target.value)}
                placeholder="e.g. Fintech"
                style={inputStyle}
              />
            </span>
            {errors.industry ? <InlineError message={errors.industry} /> : null}
          </label>
        </div>

        <label style={fieldLabelStyle}>
          <span style={labelTextStyle}>Notes</span>
          <span className="field" style={{ display: 'flex', padding: '14px 16px', background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: '18px' }}>
            <textarea
              id="notes"
              value={values.notes ?? ''}
              onChange={(event) => setField('notes', event.target.value)}
              placeholder="Contacts, hiring process quirks, anything you want to remember…"
              style={{ width: '100%', minHeight: '120px', resize: 'vertical', background: 'transparent', border: 0, fontSize: '15px', lineHeight: 1.6, color: 'var(--ink)' }}
            />
          </span>
          {errors.notes ? <InlineError message={errors.notes} /> : null}
        </label>

        <ErrorMessage message={formError} />

        <div className="jt-companies-form-footer" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '12px', paddingTop: '20px', borderTop: '2px dashed var(--line)' }}>
          <Link className="hard" to={isEdit && id ? `/companies/${id}` : '/companies'} style={{ height: '46px', padding: '0 22px', borderRadius: '23px', border: '2px solid var(--ink)', background: 'var(--card)', boxShadow: '3px 3px 0 var(--ink)', fontWeight: 700, display: 'flex', alignItems: 'center' }}>
            Cancel
          </Link>
          <button type="submit" className="hard" disabled={submitting} style={{ '--sh': 'var(--marker)', height: '46px', padding: '0 26px', borderRadius: '23px', border: '2px solid var(--ink)', background: 'var(--ink)', color: 'var(--card)', boxShadow: '4px 4px 0 var(--sh)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '8px' } as CSSProperties}>
            {submitting ? <Spinner className="h-4 w-4" /> : null}
            {isEdit ? 'Save changes' : 'Add company'}
          </button>
        </div>
      </form>
    </div>
  );
}
