import { useState, type CSSProperties } from 'react';
import type { FormEvent } from 'react';

import { ErrorMessage, InlineError } from '../components/ErrorMessage';
import { EmptyState } from '../components/EmptyState';
import { IconPlus, IconTag } from '../components/Icons';
import { Spinner } from '../components/Spinner';
import { useTags, useCreateTag } from '../hooks/useTags';
import { getErrorMessage } from '../lib/api';
import { tagSchema } from '../schemas';

const TAG_ROTATIONS = ['-2deg', '1.5deg', '-1deg', '2deg', '-1.5deg', '1deg'];

export function TagsPage() {
  const { data: tags = [], isLoading, isError, error } = useTags();
  const createTag = useCreateTag();
  const [name, setName] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [formError, setFormError] = useState('');

  const sorted = [...tags].sort((a, b) => a.name.localeCompare(b.name));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    const parsed = tagSchema.safeParse({ name });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setFieldError(issue?.message ?? 'Invalid tag name');
      return;
    }
    try {
      await createTag.mutateAsync(parsed.data.name);
      setName('');
      setFieldError('');
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <header className="jt-tags-header" style={{ padding: '22px 0 20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 18px' }}>
          <span aria-hidden="true" style={{ width: '56px', height: '56px', transform: 'rotate(-6deg)', borderRadius: '14px', border: '2px solid var(--ink)', background: 'var(--card)', boxShadow: '3px 3px 0 var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
            <svg width="34" height="34" viewBox="0 0 48 48" fill="none" stroke="#1D1A16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 6h16l18 18-16 16L8 22z" style={{ fill: 'var(--marker)' }} />
              <circle cx="17" cy="15" r="3" style={{ fill: 'var(--card)' }} />
            </svg>
          </span>
          <h1 className="jt-tags-h1" style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 800, fontSize: '48px', lineHeight: 1.02, letterSpacing: '-0.035em' }}>Tags</h1>
        </div>
        <p style={{ margin: 0, fontSize: '17px', lineHeight: 1.5, color: 'var(--ink2)', maxWidth: '56ch' }}>Custom labels you can attach to any application</p>
      </header>

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="jt-tags-form"
        style={{ position: 'relative', maxWidth: '720px', background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: '24px', boxShadow: '4px 4px 0 var(--ink)', padding: '22px 24px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}
      >
        <span aria-hidden="true" style={{ position: 'absolute', width: '48px', height: '48px', right: '28px', top: '-26px', transform: 'rotate(8deg)', borderRadius: '14px', border: '2px solid var(--ink)', background: 'var(--card)', boxShadow: '3px 3px 0 var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
          <svg width="28" height="28" viewBox="0 0 48 48" fill="none" stroke="#1D1A16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M24 5l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" style={{ fill: 'var(--marker)' }} />
          </svg>
        </span>
        <label htmlFor="tag-name" style={{ fontSize: '14px', fontWeight: 700, color: 'var(--ink2)' }}>New tag</label>
        <div className="jt-tags-form-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <label className="field" style={{ flex: '1 1 240px', minWidth: 0, height: '50px', display: 'flex', alignItems: 'center', padding: '0 16px', background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: '16px' }}>
            <input
              id="tag-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setFieldError('');
              }}
              placeholder="e.g. referral"
              style={{ width: '100%', height: '100%', background: 'transparent', border: 0, fontSize: '15px', color: 'var(--ink)' }}
            />
          </label>
          <button type="submit" className="hard" disabled={createTag.isPending} style={{ '--sh': 'var(--marker)', flex: '0 0 auto', height: '50px', padding: '0 22px', borderRadius: '999px', border: '2px solid var(--ink)', background: 'var(--ink)', color: 'var(--card)', boxShadow: '4px 4px 0 var(--sh)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' } as CSSProperties}>
            {createTag.isPending ? <Spinner className="h-4 w-4" /> : <IconPlus className="h-4 w-4" />}
            Add tag
          </button>
        </div>
        {fieldError ? <InlineError message={fieldError} /> : null}
        <ErrorMessage message={formError} />
      </form>

      {isLoading ? (
        <p style={{ padding: '32px 0', textAlign: 'center', fontSize: '15px', color: 'var(--ink2)' }}>Loading tags…</p>
      ) : null}
      {!isLoading && isError ? <ErrorMessage message={getErrorMessage(error)} /> : null}

      {!isLoading && !isError && sorted.length === 0 ? (
        <div style={{ marginTop: '24px', background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: '24px', boxShadow: '4px 4px 0 var(--ink)', padding: '10px' }}>
          <EmptyState
            icon={<IconTag className="h-10 w-10" />}
            title="No tags yet"
            description="Tags like “referral” or “priority” make filtering your search easy. Create the first one above."
          />
        </div>
      ) : null}

      {!isLoading && !isError && sorted.length > 0 ? (
        <ul className="jt-tags-list" style={{ listStyle: 'none', margin: '24px 0 0', padding: 0, display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {sorted.map((tag, index) => (
            <li key={tag.id} className="sticker" style={{ '--r': TAG_ROTATIONS[index % TAG_ROTATIONS.length], '--d': `${index * 40}ms`, display: 'inline-flex', alignItems: 'center', height: '36px', padding: '0 14px', border: '2px solid var(--ink)', borderRadius: '999px', background: 'var(--paper)', fontSize: '14px', fontWeight: 700 } as CSSProperties}>
              #{tag.name}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
