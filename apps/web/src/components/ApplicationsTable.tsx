import { Link, useNavigate } from 'react-router-dom';
import type { CSSProperties, MouseEvent } from 'react';

import { STATUS_LABELS, formatDate } from '../lib/utils';
import { ApplicationStatus, type Application } from '../types';

const STATUS_DOT: Record<ApplicationStatus, string> = {
  [ApplicationStatus.WISHLIST]: 'var(--gray)',
  [ApplicationStatus.APPLIED]: 'var(--s1)',
  [ApplicationStatus.ASSESSMENT]: 'var(--s2)',
  [ApplicationStatus.INTERVIEW]: 'var(--s3)',
  [ApplicationStatus.OFFER]: 'var(--good)',
  [ApplicationStatus.REJECTED]: 'var(--crit)',
  [ApplicationStatus.WITHDRAWN]: 'var(--gray)',
};

const COLUMNS = ['Role', 'Company', 'Location', 'Status', 'Applied', 'Tags'];

const thStyle: CSSProperties = {
  height: '44px',
  padding: '0 16px',
  textAlign: 'left',
  fontSize: '12px',
  fontWeight: 800,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  color: 'var(--ink2)',
  borderBottom: '2px solid var(--ink)',
  whiteSpace: 'nowrap',
};

const tdStyle: CSSProperties = {
  padding: '12px 16px',
  fontSize: '14px',
  color: 'var(--ink)',
  verticalAlign: 'middle',
};

export function ApplicationsTable({
  applications,
  emptyMessage = 'Nothing matches the current search and filters.',
}: {
  applications: Application[];
  emptyMessage?: string;
}) {
  const navigate = useNavigate();

  if (applications.length === 0) {
    return (
      <div
        className="jt-table-empty"
        style={{
          border: '2px dashed var(--ink3)',
          borderRadius: '20px',
          padding: '40px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--display)',
            fontWeight: 700,
            fontSize: '20px',
            letterSpacing: '-0.02em',
          }}
        >
          No applications to show
        </div>
        <p style={{ margin: 0, maxWidth: '36ch', fontSize: '14px', color: 'var(--ink2)' }}>
          {emptyMessage}
        </p>
      </div>
    );
  }

  const openRow = (event: MouseEvent<HTMLTableRowElement>, id: string) => {
    if ((event.target as HTMLElement).closest('a')) return;
    navigate(`/applications/${id}`);
  };

  return (
    <div
      className="jt-table-wrap"
      style={{
        background: 'var(--card)',
        border: '2px solid var(--ink)',
        borderRadius: '20px',
        boxShadow: '3px 3px 0 var(--ink)',
        overflowX: 'auto',
      }}
    >
      <table
        className="jt-table"
        style={{ width: '100%', minWidth: '700px', borderCollapse: 'collapse' }}
      >
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} className="jt-table-th" scope="col" style={thStyle}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {applications.map((application, index) => {
            const isLast = index === applications.length - 1;
            const tags = application.tags ?? [];
            return (
              <tr
                key={application.id}
                className="jt-table-row"
                onClick={(event) => openRow(event, application.id)}
                style={{ cursor: 'pointer' }}
              >
                <td
                  className="jt-table-td jt-table-role"
                  data-label="Role"
                  style={{ ...tdStyle, borderBottom: isLast ? 0 : '1.5px dashed var(--line)' }}
                >
                  <Link
                    className="lnk"
                    to={`/applications/${application.id}`}
                    style={{
                      fontFamily: 'var(--display)',
                      fontWeight: 700,
                      fontSize: '16px',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {application.roleTitle}
                  </Link>
                </td>
                <td
                  className="jt-table-td"
                  data-label="Company"
                  style={{
                    ...tdStyle,
                    fontWeight: 600,
                    borderBottom: isLast ? 0 : '1.5px dashed var(--line)',
                  }}
                >
                  {application.company?.name ?? '—'}
                </td>
                <td
                  className="jt-table-td"
                  data-label="Location"
                  style={{
                    ...tdStyle,
                    color: 'var(--ink2)',
                    borderBottom: isLast ? 0 : '1.5px dashed var(--line)',
                  }}
                >
                  {application.location ?? '—'}
                </td>
                <td
                  className="jt-table-td"
                  data-label="Status"
                  style={{ ...tdStyle, borderBottom: isLast ? 0 : '1.5px dashed var(--line)' }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        border: '1.5px solid var(--ink)',
                        background: STATUS_DOT[application.currentStatus],
                        flex: '0 0 auto',
                      }}
                    />
                    {STATUS_LABELS[application.currentStatus]}
                  </span>
                </td>
                <td
                  className="jt-table-td"
                  data-label="Applied"
                  style={{
                    ...tdStyle,
                    fontSize: '13px',
                    fontWeight: 700,
                    fontVariantNumeric: 'tabular-nums',
                    whiteSpace: 'nowrap',
                    borderBottom: isLast ? 0 : '1.5px dashed var(--line)',
                  }}
                >
                  {formatDate(application.appliedAt)}
                </td>
                <td
                  className="jt-table-td jt-table-tags"
                  data-label="Tags"
                  style={{ ...tdStyle, borderBottom: isLast ? 0 : '1.5px dashed var(--line)' }}
                >
                  {tags.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {tags.map((tag) => (
                        <span
                          key={tag.id}
                          style={{
                            padding: '2px 9px',
                            border: '1.5px solid var(--ink)',
                            borderRadius: '999px',
                            background: 'var(--paper)',
                            fontSize: '12.5px',
                            fontWeight: 700,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          #{tag.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span style={{ color: 'var(--ink3)' }}>—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
