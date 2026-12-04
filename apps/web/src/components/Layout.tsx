import { useState, type CSSProperties, type ReactElement } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/auth-context';
import { useDashboard } from '../hooks/useDashboard';
import { IconClose, IconLogout, IconMenu } from './Icons';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/applications', label: 'Applications' },
  { to: '/companies', label: 'Companies' },
  { to: '/tags', label: 'Tags' },
];

const NAV_ICONS: Record<string, ReactElement> = {
  '/dashboard': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1.5"></rect><rect x="14" y="3" width="7" height="5" rx="1.5"></rect><rect x="14" y="12" width="7" height="9" rx="1.5"></rect><rect x="3" y="16" width="7" height="5" rx="1.5"></rect></svg>
  ),
  '/applications': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path></svg>
  ),
  '/companies': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21h18"></path><path d="M5 21V7l8-4v18"></path><path d="M19 21V11l-6-4"></path><path d="M9 9v.01"></path><path d="M9 12v.01"></path><path d="M9 15v.01"></path><path d="M9 18v.01"></path></svg>
  ),
  '/tags': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><path d="M7 7h.01"></path></svg>
  ),
};

function displayName(email: string | undefined, capitalizeFirst = false): string {
  if (!email) return '?';
  const local = email.split('@')[0] ?? email;
  if (!local) return '?';
  return capitalizeFirst ? local.charAt(0).toUpperCase() + local.slice(1) : local;
}

function BrandMark() {
  return (
    <div className="jt-shell-brand" style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
      <div className="sticker" style={{ '--r': '-4deg', width: '38px', height: '38px', borderRadius: '13px', background: 'var(--marker)', border: '2px solid var(--ink)', boxShadow: '3px 3px 0 var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' } as CSSProperties}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D1A16" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path></svg>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', minWidth: 0 }}>
        <span style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '18px', letterSpacing: '-0.02em', lineHeight: 1.1 }}>Job Tracker</span>
        <span style={{ fontSize: '12px', color: 'var(--ink2)' }}>Application manager</span>
      </div>
    </div>
  );
}

function NavItems({ onNavigate, total }: { onNavigate?: () => void; total: number }) {
  return (
    <nav className="jt-shell-nav" aria-label="Main" style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) => (isActive ? '' : 'nav-b')}
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            height: '44px',
            padding: '0 16px',
            borderRadius: '22px',
            border: isActive ? '2px solid var(--ink)' : '2px solid transparent',
            background: isActive ? 'var(--ink)' : undefined,
            color: isActive ? 'var(--card)' : 'var(--ink2)',
            fontWeight: isActive ? 700 : 600,
          })}
        >
          {({ isActive }) => (
            <>
              <span style={{ display: 'flex', color: isActive ? 'var(--marker)' : undefined }}>{NAV_ICONS[item.to]}</span>
              <span style={{ flex: '1 1 auto' }}>{item.label}</span>
              {item.to === '/applications' ? (
                <span className="sticker" style={{ '--r': '-4deg', '--d': '0ms', minWidth: '28px', height: '22px', padding: '0 8px', borderRadius: '11px', border: '2px solid var(--ink)', background: 'var(--marker)', color: 'var(--ink)', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' } as CSSProperties}>{total}</span>
              ) : null}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function UserFooter() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="jt-shell-footer" style={{ borderTop: '2px dashed var(--ink3)', padding: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid var(--ink)', background: 'var(--marker)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--display)', fontWeight: 800, fontSize: '16px', flex: '0 0 auto' }}>
          {(user?.email[0] ?? '?').toUpperCase()}
        </div>
        <div style={{ minWidth: 0, flex: '1 1 auto' }}>
          <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="nav-b"
          style={{ width: '44px', height: '44px', borderRadius: '50%', border: '2px solid transparent', color: 'var(--ink2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}
          aria-label="Log out"
          title="Log out"
        >
          <IconLogout className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { data: dashboard } = useDashboard();
  const location = useLocation();
  const total = dashboard?.total ?? 0;
  const isDashboard = location.pathname === '/dashboard' || location.pathname === '/dashboard/';
  const name = displayName(user?.email, true);
  const isApplicationsList =
    location.pathname === '/applications' || location.pathname === '/applications/';
  const stickerBase = isDashboard ? '500ms' : isApplicationsList ? '400ms' : '300ms';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen">
      {/* Mobile shell only. Hidden from lg up. */}
      <div className="lg:hidden" style={{ position: 'sticky', top: 0, zIndex: 20 }}>
        <header className="jt-shell-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '14px 18px', background: 'var(--side)', borderBottom: '2px solid var(--ink)', fontFamily: "'Instrument Sans', 'Segoe UI', system-ui, sans-serif", color: 'var(--ink)' }}>
          <BrandMark />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="jt-shell-iconbtn"
            style={{ width: '44px', height: '44px', borderRadius: '50%', border: '2px solid var(--ink)', background: 'var(--card)', boxShadow: '3px 3px 0 var(--ink)', color: 'var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}
            aria-label="Open menu"
          >
            <IconMenu className="h-5 w-5" />
          </button>
        </header>
      </div>

      <div className="ed" style={{ '--sticker-base': stickerBase } as CSSProperties}>
        <div className="hidden lg:flex">
          <aside style={{ flex: '0 0 248px', background: 'var(--side)', borderRight: '2px solid var(--ink)', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '0 6px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '13px', background: 'var(--marker)', border: '2px solid var(--ink)', boxShadow: '3px 3px 0 var(--ink)', transform: 'rotate(-4deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D1A16" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path></svg>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', minWidth: 0 }}>
                <span style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '20px', letterSpacing: '-0.02em', lineHeight: 1.1 }}>Job Tracker</span>
                <span style={{ fontSize: '12.5px', color: 'var(--ink2)' }}>Application manager</span>
              </div>
            </div>

            <nav aria-label="Main" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {NAV_ITEMS.map((item) => {
                const isApplications = item.to === '/applications';
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => (isActive ? '' : 'nav-b')}
                    style={({ isActive }) => ({
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      height: '46px',
                      padding: '0 16px',
                      borderRadius: '23px',
                      border: isActive ? '2px solid var(--ink)' : '2px solid transparent',
                      background: isActive ? 'var(--ink)' : undefined,
                      color: isActive ? 'var(--card)' : 'var(--ink2)',
                      fontWeight: isActive ? 700 : 600,
                    })}
                  >
                    {({ isActive }) => (
                      <>
                        <span style={{ display: 'flex', color: isActive ? 'var(--marker)' : undefined }}>{NAV_ICONS[item.to]}</span>
                        <span style={{ flex: '1 1 auto' }}>{item.label}</span>
                        {isApplications ? (
                          <span className="sticker" style={{ '--r': '-4deg', '--d': '0ms', minWidth: '28px', height: '22px', padding: '0 8px', borderRadius: '11px', border: '2px solid var(--ink)', background: 'var(--marker)', color: 'var(--ink)', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' } as CSSProperties}>{total}</span>
                        ) : null}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div style={{ flex: '1 1 auto' }}></div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 6px 0', borderTop: '2px dashed var(--ink3)' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid var(--ink)', background: 'var(--marker)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--display)', fontWeight: 800, fontSize: '16px', flex: '0 0 auto' }}>{name[0]?.toUpperCase()}</div>
              <span style={{ flex: '1 1 auto', fontWeight: 600 }}>{name}</span>
              <button type="button" className="nav-b" aria-label="Sign out" onClick={handleLogout} style={{ width: '44px', height: '44px', borderRadius: '50%', border: '2px solid transparent', color: 'var(--ink2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><path d="M16 17l5-5-5-5"></path><path d="M21 12H9"></path></svg>
              </button>
            </div>
          </aside>
        </div>

        <main className="jt-shell-main" style={{ flex: '999 1 560px', minWidth: 0, padding: '0 32px 48px' }}>
          <Outlet />
        </main>
      </div>

      {/* Mobile slide-over only. Hidden from lg up. */}
      {mobileOpen ? (
        <div className="lg:hidden">
          <div className="jt-shell-overlay" style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'var(--ink)' }} onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <aside className="jt-shell-panel" style={{ position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 51, width: '280px', maxWidth: '85vw', display: 'flex', flexDirection: 'column', background: 'var(--side)', borderRight: '2px solid var(--ink)', fontFamily: "'Instrument Sans', 'Segoe UI', system-ui, sans-serif", color: 'var(--ink)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '18px 18px 0' }}>
              <BrandMark />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="jt-shell-iconbtn"
                style={{ width: '44px', height: '44px', borderRadius: '50%', border: '2px solid var(--ink)', background: 'var(--card)', boxShadow: '3px 3px 0 var(--ink)', color: 'var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}
                aria-label="Close menu"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>
            <div style={{ flex: '1 1 auto', overflowY: 'auto', padding: '0 14px 16px' }}>
              <NavItems onNavigate={() => setMobileOpen(false)} total={total} />
            </div>
            <UserFooter />
          </aside>
        </div>
      ) : null}
    </div>
  );
}
