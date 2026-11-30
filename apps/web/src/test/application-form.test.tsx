import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return {
    ...actual,
    api: {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
  };
});

import { CompanyCombobox } from '../components/CompanyCombobox';
import { SuggestionCombobox } from '../components/SuggestionCombobox';
import { ApplicationFormPage } from '../pages/ApplicationFormPage';
import { api } from '../lib/api';
import { ApplicationStatus, type Company } from '../types';

const companies: Company[] = [
  {
    id: 'co-acme',
    name: 'Acme Corporation',
    website: null,
    industry: null,
    notes: null,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'co-acacia',
    name: 'Acacia Labs',
    website: null,
    industry: null,
    notes: null,
    createdAt: '2026-01-02T00:00:00.000Z',
  },
  {
    id: 'co-globex',
    name: 'Globex',
    website: null,
    industry: null,
    notes: null,
    createdAt: '2026-01-03T00:00:00.000Z',
  },
];

const getMock = vi.mocked(api.get);
const postMock = vi.mocked(api.post);
const patchMock = vi.mocked(api.patch);

function renderCombobox(props: Partial<React.ComponentProps<typeof CompanyCombobox>> = {}) {
  const onChange = vi.fn();
  const onCreateCompany = vi.fn(async (name: string) => ({
    ...companies[0]!,
    id: 'co-new',
    name,
  }));

  render(
    <CompanyCombobox
      companies={companies}
      value=""
      onChange={onChange}
      onCreateCompany={onCreateCompany}
      {...props}
    />,
  );

  return { onChange, onCreateCompany };
}

describe('CompanyCombobox', () => {
  it('filters existing companies case-insensitively', async () => {
    const user = userEvent.setup();
    renderCombobox();

    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'acme');

    const options = screen.getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(['Acme Corporation', 'Create "acme"']);
  });

  it('matches regardless of the casing typed', async () => {
    const user = userEvent.setup();
    renderCombobox();

    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'ACME');

    const options = screen.getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(['Acme Corporation', 'Create "ACME"']);
  });

  it('offers to create a company when the typed text matches nothing', async () => {
    const user = userEvent.setup();
    renderCombobox();

    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'Initech');

    expect(screen.getByRole('option', { name: 'Create "Initech"' })).toBeInTheDocument();
  });

  it('does not offer to create a company that already exists', async () => {
    const user = userEvent.setup();
    renderCombobox();

    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'Globex');

    expect(screen.queryByRole('option', { name: /Create/ })).not.toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Globex' })).toBeInTheDocument();
  });

  it('selects an existing company with the keyboard', async () => {
    const user = userEvent.setup();
    const { onChange } = renderCombobox();

    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'globex');
    await user.keyboard('{ArrowDown}{Enter}');

    expect(onChange).toHaveBeenCalledWith('co-globex');
    expect(input).toHaveValue('Globex');
  });

  it('creates a company inline when the create option is chosen', async () => {
    const user = userEvent.setup();
    const { onChange, onCreateCompany } = renderCombobox();

    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'Initech');
    await user.keyboard('{Enter}');

    await waitFor(() => expect(onCreateCompany).toHaveBeenCalledWith('Initech'));
    expect(onChange).toHaveBeenCalledWith('co-new');
    await waitFor(() => expect(input).toHaveValue('Initech'));
  });

  it('closes the list on Escape without selecting', async () => {
    const user = userEvent.setup();
    const { onChange } = renderCombobox();

    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'glob');
    expect(screen.getAllByRole('option').length).toBeGreaterThan(0);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});

function SuggestionHarness({
  initial = '',
  suggestions,
}: {
  initial?: string;
  suggestions: string[];
}) {
  const [value, setValue] = useState(initial);
  return (
    <SuggestionCombobox
      id="roleTitle"
      name="roleTitle"
      label="Role title"
      value={value}
      onChange={setValue}
      suggestions={suggestions}
    />
  );
}

describe('SuggestionCombobox', () => {
  const suggestions = ['Staff Engineer', 'Senior Software Engineer', 'Engineering Manager'];

  it('shows matching suggestions as the user types', async () => {
    const user = userEvent.setup();
    render(<SuggestionHarness suggestions={suggestions} />);

    const input = screen.getByRole('combobox', { name: 'Role title' });
    await user.click(input);
    await user.type(input, 'engineer');

    const options = screen.getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(['Staff Engineer', 'Senior Software Engineer', 'Engineering Manager']);
  });

  it('fills the input with the picked suggestion and closes the list', async () => {
    const user = userEvent.setup();
    render(<SuggestionHarness suggestions={suggestions} />);

    const input = screen.getByRole('combobox', { name: 'Role title' });
    await user.click(input);
    await user.type(input, 'staff');
    await user.click(screen.getByRole('option', { name: 'Staff Engineer' }));

    expect(input).toHaveValue('Staff Engineer');
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('accepts free text that is not an existing suggestion', async () => {
    const user = userEvent.setup();
    render(<SuggestionHarness suggestions={suggestions} />);

    const input = screen.getByRole('combobox', { name: 'Role title' });
    await user.click(input);
    await user.type(input, 'Product Designer');

    expect(input).toHaveValue('Product Designer');
  });

  it('selects a suggestion with the keyboard', async () => {
    const user = userEvent.setup();
    render(<SuggestionHarness suggestions={suggestions} />);

    const input = screen.getByRole('combobox', { name: 'Role title' });
    await user.click(input);
    await user.type(input, 'staff');
    await user.keyboard('{Enter}');

    expect(input).toHaveValue('Staff Engineer');
  });
});

function renderFormPage(initialEntry = '/applications/new') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/applications/new" element={<ApplicationFormPage />} />
          <Route path="/applications/:id/edit" element={<ApplicationFormPage />} />
          <Route path="/applications/:id" element={<div>application detail</div>} />
          <Route path="/applications" element={<div>applications list</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

async function fillRequiredFields(user: ReturnType<typeof userEvent.setup>) {
  const company = screen.getByRole('combobox', { name: 'Company' });
  await user.click(company);
  await user.type(company, 'globex');
  await user.keyboard('{Enter}');

  await user.type(screen.getByLabelText(/role title/i), 'Staff Engineer');
  await user.type(screen.getByLabelText(/job description/i), 'We are hiring a staff engineer.');
}

async function addTag(user: ReturnType<typeof userEvent.setup>, name: string) {
  const tagInput = screen.getByLabelText('Add tag');
  await user.type(tagInput, `${name}{Enter}`);
  await waitFor(() =>
    expect(screen.getByRole('button', { name: `Remove tag ${name}` })).toBeInTheDocument(),
  );
}

/** Every per-application field, so a reset or a failure can be checked in full. */
async function fillEveryField(user: ReturnType<typeof userEvent.setup>) {
  await fillRequiredFields(user);

  await user.type(screen.getByLabelText(/posting url/i), 'https://globex.example/job/1');
  await user.type(screen.getByLabelText(/location/i), 'Jakarta');
  await user.type(screen.getByLabelText(/salary range/i), 'Rp 8-12 juta');
  await user.click(screen.getByLabelText(/this role is remote/i));
  await addTag(user, 'referral');
}

/** The payload the form hands to the API, as the user would see it round-trip. */
function createPayload() {
  const call = postMock.mock.calls.find(([url]) => url === '/api/applications');
  return call?.[1] as { tags?: string[] } | undefined;
}

function updatePayload() {
  const call = patchMock.mock.calls.find(([url]) => url === '/api/applications/app-1');
  return call?.[1] as { tags?: string[] } | undefined;
}

describe('ApplicationFormPage quick add', () => {
  // Stands in for the server: a company created inline shows up in the list on
  // the next fetch, which is what the invalidation triggers.
  let serverCompanies: Company[];

  beforeEach(() => {
    vi.clearAllMocks();
    serverCompanies = [...companies];
    // The hooks read `data` off the axios response, so the mock must return the
    // full response shape rather than the payload on its own.
    getMock.mockImplementation(async (url: string) => {
      const data = url === '/api/companies' ? serverCompanies : [];
      return { data } as never;
    });
    postMock.mockImplementation(async (url: string) => {
      if (url === '/api/companies') {
        const created: Company = { ...companies[2]!, id: 'co-initech', name: 'Initech' };
        serverCompanies = [...serverCompanies, created];
        return { data: created } as never;
      }
      return {
        data: { id: 'app-1', roleTitle: 'Staff Engineer', companyId: 'co-globex' },
      } as never;
    });
  });

  it('clears the per-application fields but keeps status, date and resume version', async () => {
    const user = userEvent.setup();
    renderFormPage();

    await screen.findByRole('combobox', { name: 'Company' });
    await fillEveryField(user);

    await user.type(screen.getByLabelText(/resume version/i), 'resume-2026-v2.pdf');
    await user.click(screen.getByRole('button', { name: 'Assessment' }));
    const appliedDate = screen.getByLabelText(/applied date/i) as HTMLInputElement;
    await user.clear(appliedDate);
    await user.type(appliedDate, '2026-09-29');

    await user.click(screen.getByRole('button', { name: /save & add another/i }));

    await screen.findByRole('status');

    // Reset
    expect(screen.getByRole('combobox', { name: 'Company' })).toHaveValue('');
    expect(screen.getByLabelText(/role title/i)).toHaveValue('');
    expect(screen.getByLabelText(/job description/i)).toHaveValue('');
    expect(screen.getByLabelText(/posting url/i)).toHaveValue('');
    expect(screen.getByLabelText(/location/i)).toHaveValue('');
    expect(screen.getByLabelText(/salary range/i)).toHaveValue('');
    expect(screen.getByLabelText(/this role is remote/i)).not.toBeChecked();
    expect(screen.queryByRole('button', { name: 'Remove tag referral' })).not.toBeInTheDocument();

    // Kept
    expect(screen.getByRole('button', { name: 'Assessment' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByLabelText(/applied date/i)).toHaveValue('2026-09-29');
    expect(screen.getByLabelText(/resume version/i)).toHaveValue('resume-2026-v2.pdf');
  }, 15_000);

  it('posts the application and stays on the form after "Save & add another"', async () => {
    const user = userEvent.setup();
    renderFormPage();

    await screen.findByRole('combobox', { name: 'Company' });
    await fillRequiredFields(user);

    await user.click(screen.getByRole('button', { name: /save & add another/i }));

    await screen.findByRole('status');
    expect(postMock).toHaveBeenCalledWith(
      '/api/applications',
      expect.objectContaining({ companyId: 'co-globex', roleTitle: 'Staff Engineer' }),
    );
    expect(screen.queryByText('application detail')).not.toBeInTheDocument();
  });

  it('navigates away after a normal save', async () => {
    const user = userEvent.setup();
    renderFormPage();

    await screen.findByRole('combobox', { name: 'Company' });
    await fillRequiredFields(user);

    await user.click(screen.getByRole('button', { name: /save application/i }));

    await screen.findByText('application detail');
  });

  it('creates a company inline, selects it and refreshes the company list', async () => {
    const user = userEvent.setup();
    renderFormPage();

    const company = await screen.findByRole('combobox', { name: 'Company' });
    await user.click(company);
    await user.type(company, 'Initech');
    await user.keyboard('{Enter}');

    await waitFor(() =>
      expect(postMock).toHaveBeenCalledWith('/api/companies', { name: 'Initech' }),
    );
    await waitFor(() => expect(company).toHaveValue('Initech'));

    // The company was POSTed, not matched against the seeded list, and the list
    // query was invalidated so a re-read picks the new company up as an existing
    // option instead of still offering to create it.
    expect(serverCompanies.map((entry) => entry.name)).toContain('Initech');
    await waitFor(() =>
      expect(getMock.mock.calls.filter(([url]) => url === '/api/companies').length).toBeGreaterThan(
        1,
      ),
    );

    await user.clear(company);
    await user.type(company, 'Initech');
    expect(screen.getByRole('option', { name: 'Initech' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /^Create/ })).not.toBeInTheDocument();
  });

  it('keeps every field and re-enables the buttons when the save fails', async () => {
    const user = userEvent.setup();
    postMock.mockRejectedValueOnce(new Error('boom'));

    renderFormPage();
    await screen.findByRole('combobox', { name: 'Company' });
    await fillEveryField(user);
    await user.type(screen.getByLabelText(/resume version/i), 'resume-2026-v2.pdf');
    await user.click(screen.getByRole('button', { name: 'Interview' }));

    const saveAndAddAnother = screen.getByRole('button', { name: /save & add another/i });
    await user.click(saveAndAddAnother);

    await screen.findByRole('alert');

    expect(screen.getByRole('combobox', { name: 'Company' })).toHaveValue('Globex');
    expect(screen.getByLabelText(/role title/i)).toHaveValue('Staff Engineer');
    expect(screen.getByLabelText(/job description/i)).toHaveValue(
      'We are hiring a staff engineer.',
    );
    expect(screen.getByLabelText(/posting url/i)).toHaveValue('https://globex.example/job/1');
    expect(screen.getByLabelText(/location/i)).toHaveValue('Jakarta');
    expect(screen.getByLabelText(/salary range/i)).toHaveValue('Rp 8-12 juta');
    expect(screen.getByLabelText(/resume version/i)).toHaveValue('resume-2026-v2.pdf');
    expect(screen.getByLabelText(/this role is remote/i)).toBeChecked();
    expect(screen.getByRole('button', { name: 'Interview' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Remove tag referral' })).toBeInTheDocument();

    // Usable again for a retry.
    expect(saveAndAddAnother).toBeEnabled();
    expect(screen.getByRole('button', { name: /save application/i })).toBeEnabled();
  });

  it('disables both save buttons while the save is in flight', async () => {
    const user = userEvent.setup();
    let releaseSave: (() => void) | undefined;
    postMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          releaseSave = () =>
            resolve({ data: { id: 'app-1', roleTitle: 'Staff Engineer', companyId: 'co-globex' } });
        }),
    );

    renderFormPage();
    await screen.findByRole('combobox', { name: 'Company' });
    await fillRequiredFields(user);

    const saveAndAddAnother = screen.getByRole('button', { name: /save & add another/i });
    const saveApplication = screen.getByRole('button', { name: /save application/i });

    await user.click(saveAndAddAnother);

    await waitFor(() => {
      expect(saveAndAddAnother).toBeDisabled();
      expect(saveApplication).toBeDisabled();
    });

    await act(async () => {
      releaseSave?.();
    });

    await screen.findByRole('status');
    // The successful save cleared the form, so readiness (and both buttons)
    // stay off until the next application is filled in.
    expect(saveAndAddAnother).toBeDisabled();
    expect(saveApplication).toBeDisabled();
    expect(screen.getByText('Role title and job description are required')).toBeInTheDocument();
  });

  it('still requires a company', async () => {
    const user = userEvent.setup();
    renderFormPage();

    await screen.findByRole('combobox', { name: 'Company' });
    await user.type(screen.getByLabelText(/role title/i), 'Staff Engineer');
    await user.type(screen.getByLabelText(/job description/i), 'We are hiring a staff engineer.');

    expect(screen.getByRole('button', { name: /save & add another/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /save application/i })).toBeDisabled();

    expect(await screen.findByText('Select a company')).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalledWith('/api/applications', expect.anything());
  });

  it('shows an inline error and does not POST when the form is submitted directly', async () => {
    const user = userEvent.setup();
    renderFormPage();

    await screen.findByRole('combobox', { name: 'Company' });
    await user.type(screen.getByLabelText(/role title/i), 'Staff Engineer');
    await user.type(screen.getByLabelText(/job description/i), 'We are hiring a staff engineer.');

    const form = screen.getByRole('button', { name: /save application/i }).closest('form');
    expect(form).not.toBeNull();
    fireEvent.submit(form as HTMLFormElement);

    const inlineError = await screen.findByRole('alert');
    expect(inlineError).toHaveTextContent('Select a company');
    expect(postMock).not.toHaveBeenCalledWith('/api/applications', expect.anything());
  });

  it('does not submit on Enter while the real validation is incomplete', async () => {
    const user = userEvent.setup();
    renderFormPage();

    await screen.findByRole('combobox', { name: 'Company' });
    await user.type(screen.getByLabelText(/role title/i), 'Staff Engineer');
    await user.type(screen.getByLabelText(/job description/i), 'We are hiring a staff engineer.');

    await user.type(screen.getByLabelText(/role title/i), '{Enter}');

    expect(screen.getByText('Select a company')).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalledWith('/api/applications', expect.anything());
  });

  it('becomes ready only once company, role and description all pass validation', async () => {
    const user = userEvent.setup();
    renderFormPage();

    const company = await screen.findByRole('combobox', { name: 'Company' });
    await user.type(screen.getByLabelText(/role title/i), 'Staff Engineer');
    expect(screen.getByText('1 of 2 required')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/job description/i), 'We are hiring a staff engineer.');
    expect(screen.getByText('2 of 2 required')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save application/i })).toBeDisabled();

    await user.click(company);
    await user.type(company, 'globex');
    await user.keyboard('{Enter}');

    await waitFor(() =>
      expect(screen.getByRole('button', { name: /save application/i })).toBeEnabled(),
    );
    expect(screen.getByText('Ready to save')).toBeInTheDocument();
  });

  it('previews the board card from the typed data', async () => {
    const user = userEvent.setup();
    renderFormPage();

    const company = await screen.findByRole('combobox', { name: 'Company' });
    await user.type(screen.getByLabelText(/role title/i), 'Staff Engineer');
    await user.click(company);
    await user.type(company, 'globex');
    await user.keyboard('{Enter}');
    await user.type(screen.getByLabelText(/location/i), 'Jakarta');
    await user.type(screen.getByLabelText(/salary range/i), 'Rp 8-12 juta');
    await user.click(screen.getByLabelText(/this role is remote/i));

    expect(screen.getByRole('heading', { name: 'Staff Engineer' })).toBeInTheDocument();
    expect(screen.getByText('Globex')).toBeInTheDocument();
    expect(screen.getByText('Jakarta')).toBeInTheDocument();
    expect(screen.getByText('Rp 8-12 juta')).toBeInTheDocument();
    expect(screen.getByText('Remote')).toBeInTheDocument();
    expect(screen.getByText(/Lands in the Applied lane/)).toBeInTheDocument();
  });

  it('sends the selected tags on a normal save', async () => {
    const user = userEvent.setup();
    renderFormPage();

    await screen.findByRole('combobox', { name: 'Company' });
    await fillRequiredFields(user);
    await addTag(user, 'referral');
    await addTag(user, 'priority');

    await user.click(screen.getByRole('button', { name: /save application/i }));

    await screen.findByText('application detail');
    expect(createPayload()?.tags).toEqual(['referral', 'priority']);
  });

  it('sends the selected tags on "Save & add another"', async () => {
    const user = userEvent.setup();
    renderFormPage();

    await screen.findByRole('combobox', { name: 'Company' });
    await fillRequiredFields(user);
    await addTag(user, 'referral');

    await user.click(screen.getByRole('button', { name: /save & add another/i }));

    await screen.findByRole('status');
    expect(createPayload()?.tags).toEqual(['referral']);
  });

  it('refreshes the tag list after creating an application', async () => {
    const user = userEvent.setup();
    renderFormPage();

    await screen.findByRole('combobox', { name: 'Company' });
    await fillRequiredFields(user);
    await addTag(user, 'brand-new-tag');

    const tagsFetchesBefore = getMock.mock.calls.filter(([url]) => url === '/api/tags').length;
    expect(tagsFetchesBefore).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /save application/i }));

    await screen.findByText('application detail');
    await waitFor(() =>
      expect(getMock.mock.calls.filter(([url]) => url === '/api/tags').length).toBeGreaterThan(
        tagsFetchesBefore,
      ),
    );
  });
  it('sources role and location suggestions from the distinct-values endpoint', async () => {
    const user = userEvent.setup();
    const baseImpl = getMock.getMockImplementation();
    getMock.mockImplementation(async (url: string) => {
      if (url === '/api/applications/distinct-values') {
        return { data: { roleTitles: ['Staff Engineer'], locations: ['Jakarta'] } } as never;
      }
      return baseImpl ? baseImpl(url) : ({ data: [] } as never);
    });

    renderFormPage();
    await screen.findByRole('combobox', { name: 'Company' });

    const role = screen.getByRole('combobox', { name: 'Role title' });
    await user.click(role);
    await user.type(role, 'staff');
    await user.click(await screen.findByRole('option', { name: 'Staff Engineer' }));
    expect(role).toHaveValue('Staff Engineer');

    const location = screen.getByRole('combobox', { name: 'Location' });
    await user.click(location);
    await user.type(location, 'jak');
    await user.click(await screen.findByRole('option', { name: 'Jakarta' }));
    expect(location).toHaveValue('Jakarta');

    expect(getMock).toHaveBeenCalledWith('/api/applications/distinct-values');
  });
});

describe('ApplicationFormPage edit', () => {
  const existingApplication = {
    id: 'app-1',
    userId: 'user-1',
    companyId: 'co-globex',
    roleTitle: 'Staff Engineer',
    jobDescription: 'Original JD snapshot',
    postingUrl: null,
    location: null,
    isRemote: false,
    salaryRange: null,
    resumeVersion: null,
    currentStatus: ApplicationStatus.APPLIED,
    appliedAt: '2026-09-29T00:00:00.000Z',
    createdAt: '2026-09-29T00:00:00.000Z',
    company: { id: 'co-globex', name: 'Globex' },
    tags: [
      { id: 'tag-1', name: 'referral' },
      { id: 'tag-2', name: 'priority' },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    getMock.mockImplementation(async (url: string) => {
      if (url === '/api/companies') return { data: companies } as never;
      if (url === '/api/applications/app-1') return { data: existingApplication } as never;
      return { data: [] } as never;
    });
    patchMock.mockImplementation(async () => ({ data: existingApplication }) as never);
  });

  it('shows the tags already attached to the application', async () => {
    const user = userEvent.setup();
    renderFormPage('/applications/app-1/edit');

    await screen.findByRole('button', { name: 'Remove tag referral' });
    expect(screen.getByRole('button', { name: 'Remove tag priority' })).toBeInTheDocument();
    expect(screen.getByLabelText(/role title/i)).toHaveValue('Staff Engineer');
    await user.clear(screen.getByLabelText(/role title/i));
  });

  it('keeps the existing tags when the user does not touch them', async () => {
    const user = userEvent.setup();
    renderFormPage('/applications/app-1/edit');

    await screen.findByRole('button', { name: 'Remove tag referral' });

    const roleTitle = screen.getByLabelText(/role title/i);
    await user.clear(roleTitle);
    await user.type(roleTitle, 'Senior Staff Engineer');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await screen.findByText('application detail');
    // The API replaces the whole tag set, so an untouched tag must still be sent.
    expect(updatePayload()?.tags).toEqual(['referral', 'priority']);
  });

  it('sends the reduced list after a chip is removed', async () => {
    const user = userEvent.setup();
    renderFormPage('/applications/app-1/edit');

    await screen.findByRole('button', { name: 'Remove tag priority' });
    await user.click(screen.getByRole('button', { name: 'Remove tag priority' }));

    expect(screen.queryByRole('button', { name: 'Remove tag priority' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await screen.findByText('application detail');
    expect(updatePayload()?.tags).toEqual(['referral']);
  });
});
