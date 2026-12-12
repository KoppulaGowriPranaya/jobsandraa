import React, { useState, useEffect, createContext, useContext } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import CandidateProfile, { ProfessionalDetails } from './CandidateProfile.jsx';
import { Billing, AdminBilling, Transactions } from './Billing.jsx';
import { Icons, GlassCluster, BrandLogo, HeroPortalVisual } from './Icons.jsx';
import dreamJobHero from './assets/modern-job-search-workspace.png';

const C = createContext();

async function api(path, method = 'GET', body) {
  const opt = { method, credentials: 'include', headers: { 'X-Requested-With': 'Jobsandraa' } };
  if (body instanceof FormData) opt.body = body;
  else if (body !== undefined) {
    opt.headers['Content-Type'] = 'application/json';
    opt.body = JSON.stringify(body);
  }
  const r = await fetch('/api' + path, opt);
  const data = await r.json().catch(() => ({}));
  if (!r.ok)
    throw Error(
      typeof data.detail === 'string'
        ? data.detail
        : Array.isArray(data.detail)
          ? data.detail.map((x) => x.loc.slice(1).join('.') + ': ' + x.msg).join('; ')
          : 'Request failed (' + r.status + ')'
    );
  return data;
}

const recruiter = (u) => ['company_admin', 'hr'].includes(u?.role);
const jobLink = (id) => `${location.origin}${location.pathname}#job/${id}`;
const label = (s) => (s === 'hr' ? 'HR' : String(s || '').replaceAll('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()));
const date = (s) => (s ? new Date(s).toLocaleString() : '');
const arr = (x) => (Array.isArray(x) ? x : []);

const formatSalary = (min, max) => {
  const fmt = (n) => new Intl.NumberFormat('en-IN').format(Number(n) || 0);
  if (min > 0 && max > 0) return `₹${fmt(min)} – ₹${fmt(max)}`;
  if (max > 0) return `Up to ₹${fmt(max)}`;
  return `₹${fmt(min)}`;
};

const tagTone = (val) => {
  const s = String(val || '').toLowerCase();
  if (['approved', 'published', 'active', 'hired', 'offered', 'shortlisted', 'accepted', 'resolved'].includes(s)) return 'tag--success';
  if (['pending', 'submitted', 'reviewed', 'interview', 'in_progress', 'draft'].includes(s)) return 'tag--warning';
  if (['rejected', 'suspended', 'closed', 'inactive', 'declined'].includes(s)) return 'tag--danger';
  return 'tag--info';
};

const iconColor = (name) => {
  let hash = 0;
  for (let i = 0; i < (name || '').length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return 'v' + ((Math.abs(hash) % 5) + 1);
};

const links = {
  candidate: [
    ['home', 'Overview'],
    ['jobs', 'Recommended jobs'],
    ['applied', 'Applied jobs'],
    ['saved', 'Saved jobs'],
    ['invitations', 'Invitations'],
    ['profile', 'My profile'],
    ['performance', 'Profile performance'],
    ['billing', 'Plans & billing'],
    ['transactions', 'Transactions'],
  ],
  company_admin: [
    ['home', 'Overview'],
    ['company-profile', 'Company & KYC'],
    ['manage-jobs', 'Manage jobs'],
    ['applications', 'Applications'],
    ['candidates', 'Find candidates'],
    ['invitations', 'Invitations'],
    ['hr-team', 'HR team'],
    ['billing', 'Plans & billing'],
    ['transactions', 'Transactions'],
  ],
  hr: [
    ['home', 'Overview'],
    ['manage-jobs', 'Manage jobs'],
    ['applications', 'Applications'],
    ['candidates', 'Find candidates'],
    ['invitations', 'Invitations'],
    ['billing', 'Company access'],
  ],
  master_admin: [
    ['home', 'Overview'],
    ['companies', 'Company approvals'],
    ['users', 'Users & support team'],
    ['manage-jobs', 'All jobs'],
    ['site-settings', 'Site management'],
    ['billing-admin', 'Billing management'],
    ['transactions', 'Transactions'],
  ],
  support: [['home', 'Overview']],
};

const navIcons = {
  home: Icons.Home,
  jobs: Icons.Briefcase,
  applied: Icons.Send,
  saved: Icons.Bookmark,
  invitations: Icons.Mail,
  profile: Icons.User,
  performance: Icons.TrendingUp,
  billing: Icons.CreditCard,
  'billing-admin': Icons.CreditCard,
  transactions: Icons.Receipt,
  'company-profile': Icons.Building,
  'manage-jobs': Icons.Briefcase,
  applications: Icons.FileText,
  candidates: Icons.Users,
  'hr-team': Icons.Users,
  companies: Icons.ShieldCheck,
  users: Icons.Users,
  'site-settings': Icons.Settings,
  'companies-directory': Icons.Building,
  services: Icons.Sparkles,
  notifications: Icons.Bell,
  support: Icons.LifeBuoy,
  settings: Icons.Settings,
  contact: Icons.Mail,
  complaint: Icons.Alert,
};

function useData(path) {
  const [data, set] = useState(null);
  const [error, E] = useState('');
  const reload = () => {
    E('');
    if (path) api(path).then(set).catch((e) => E(e.message));
  };
  useEffect(() => {
    let live = true;
    set(null);
    E('');
    if (path)
      api(path)
        .then((x) => live && set(x))
        .catch((e) => live && E(e.message));
    return () => {
      live = false;
    };
  }, [path]);
  return { data, error, reload };
}

function Loading({ state, children }) {
  return state.error ? (
    <div className="error">{state.error}</div>
  ) : state.data === null ? (
    <div className="panel">
      <p className="muted" style={{ margin: 0 }}>Loading…</p>
    </div>
  ) : (
    children(state.data)
  );
}

function Empty({ children = 'Nothing to show yet.' }) {
  return <div className="empty">{children}</div>;
}

function Page({ title, sub, right, headClass = '', children }) {
  return (
    <>
      <div className={`pagehead ${headClass}`.trim()}>
        <div>
          <h1>{title}</h1>
          {sub && <p>{sub}</p>}
        </div>
        {right && <div className="actions" style={{ margin: 0 }}>{right}</div>}
      </div>
      {children}
    </>
  );
}

function Tag({ children }) {
  return <span className={'tag ' + tagTone(children)}>{label(children)}</span>;
}

function Field({ name, value, onChange, type = 'text', required = false, options, placeholder }) {
  return (
    <label className="field">
      <span>{label(name)}</span>
      {options ? (
        <select required={required} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          {options.map((x) => (
            <option key={x} value={x}>
              {label(x)}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea required={required} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      ) : type === 'checkbox' ? (
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
      ) : (
        <input
          required={required}
          type={type}
          value={value ?? ''}
          onChange={(e) => onChange(type === 'number' ? Number(e.target.value) : e.target.value)}
          placeholder={placeholder}
          min={type === 'number' ? 0 : undefined}
        />
      )}
    </label>
  );
}

function FormFields({ fields, values, set }) {
  return (
    <div className="fields">
      {fields.map((f) => {
        const [name, type = 'text', opts, required = false] = typeof f === 'string' ? [f] : f;
        return (
          <Field
            key={name}
            name={name}
            type={type}
            options={opts}
            required={required}
            value={name === 'skills' ? arr(values[name]).join(', ') : values[name]}
            onChange={(v) =>
              set((s) => ({
                ...s,
                [name]: name === 'skills' ? v.split(',').map((x) => x.trimStart()) : v,
              }))
            }
          />
        );
      })}
    </div>
  );
}

function Action({ children, run, kind = 'primary' }) {
  const [busy, B] = useState(false);
  const { toast } = useContext(C);
  return (
    <button
      className={kind}
      disabled={busy}
      onClick={async () => {
        B(true);
        try {
          await run();
        } catch (e) {
          toast(e.message, true);
        } finally {
          B(false);
        }
      }}
    >
      {busy ? 'Working…' : children}
    </button>
  );
}

const statMeta = [
  { icon: Icons.Send, tone: 'blue' },
  { icon: Icons.Eye, tone: 'teal' },
  { icon: Icons.Heart, tone: 'amber' },
  { icon: Icons.Mail, tone: 'emerald' },
];

function Stats({ items }) {
  return (
    <div className="stats">
      {Object.entries(items).map(([k, v], idx) => {
        const meta = statMeta[idx % statMeta.length];
        const StatIcon = meta.icon;
        return (
          <div className={`stat tone-${meta.tone}`} key={k}>
            <div className="stat-text">
              <span>{label(k)}</span>
              <strong>{v}</strong>
            </div>
            <div className={`stat-icon ${meta.tone}`}>
              <StatIcon size={20} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Auth({ initialMode = 'login' }) {
  const { setUser, go, toast } = useContext(C);
  const [mode, M] = useState(initialMode);
  const [sent, S] = useState(false);
  const [busy, B] = useState(false);
  const [v, V] = useState({ email: '', name: '', role: 'candidate', company_name: '', code: '' });

  useEffect(() => {
    M(initialMode);
    S(false);
  }, [initialMode]);

  async function submit(e) {
    e.preventDefault();
    B(true);
    try {
      if (!sent) {
        await api('/auth/request-otp', 'POST', { email: v.email, purpose: mode });
        S(true);
        toast('Verification code requested');
      } else {
        const u = await api('/auth/verify-otp', 'POST', { ...v, purpose: mode });
        setUser(u);
        const target = sessionStorage.getItem('jobsandraa-return-job');
        sessionStorage.removeItem('jobsandraa-return-job');
        go(u.role === 'candidate' && target?.startsWith('job/') ? target : 'home');
        toast('Welcome to Jobsandraa');
      }
    } catch (err) {
      toast(err.message, true);
    } finally {
      B(false);
    }
  }

  const isEmployerSignup = mode === 'register' && v.role === 'company_admin';
  const benefits =
    mode === 'login'
      ? [
          '1-click apply to verified roles',
          'Direct recruiter invites & updates',
          'Real-time application tracking',
        ]
      : isEmployerSignup
        ? [
            'Fast company KYC verification',
            'Custom screening questions',
            'Collaborate across your HR team',
          ]
        : [
            'Smart profile & skill matching',
            'Verified companies across India',
            'Live interview & offer alerts',
          ];

  return (
    <div className="authwrap naukri-auth clean-auth">
      <aside className="authstory naukri-auth-side">
        <div className="naukri-auth-badge">
          <BrandLogo size={38} />
        </div>
        <div>
          <h2>
            {mode === 'login'
              ? 'Welcome back.'
              : isEmployerSignup
                ? 'Hire verified talent.'
                : 'Find your next role.'}
          </h2>
          <ul className="naukri-check-list">
            {benefits.map((item) => (
              <li key={item}>
                <span className="naukri-check-ic">
                  <Icons.Check size={13} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <form className="panel authform naukri-auth-card" onSubmit={submit}>
        <div className="auth-mode-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'active' : ''}
            onClick={() => {
              S(false);
              go('login');
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={mode === 'register' ? 'active' : ''}
            onClick={() => {
              S(false);
              go('register');
            }}
          >
            Create account
          </button>
        </div>

        <div className="auth-form-head">
          <div className="auth-mobile-brand">
            <BrandLogo size={32} />
          </div>
          <div>
            <h2>{mode === 'login' ? 'Sign in to Jobsandraa' : 'Create your account'}</h2>
            <p className="muted">
              {mode === 'login' ? 'Quick passwordless email sign-in' : 'Set up your profile in under a minute'}
            </p>
          </div>
        </div>

        {!sent && mode === 'register' && (
          <>
            <div className="role-cards">
              <button
                type="button"
                className={'role-card candidate ' + (v.role === 'candidate' ? 'selected' : '')}
                onClick={() => V({ ...v, role: 'candidate' })}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Icons.User size={15} />
                  <strong>Candidate</strong>
                </div>
                <span>Finding a job</span>
              </button>
              <button
                type="button"
                className={'role-card employer ' + (v.role === 'company_admin' ? 'selected' : '')}
                onClick={() => V({ ...v, role: 'company_admin' })}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Icons.Building size={15} />
                  <strong>Employer</strong>
                </div>
                <span>Hiring talent</span>
              </button>
            </div>
            <Field name="name" placeholder="Full name" required value={v.name} onChange={(x) => V({ ...v, name: x })} />
            {v.role === 'company_admin' && (
              <Field name="company_name" placeholder="Company name" required value={v.company_name} onChange={(x) => V({ ...v, company_name: x })} />
            )}
          </>
        )}

        <Field
          name="email"
          type="email"
          required
          value={v.email}
          placeholder="you@example.com"
          onChange={(x) => {
            V({ ...v, email: x });
            S(false);
          }}
        />
        {sent && <Field name="code" required value={v.code} placeholder="Enter 6-digit OTP code" onChange={(x) => V({ ...v, code: x })} />}

        <button className="primary auth-submit-btn" disabled={busy}>
          {busy ? 'Please wait…' : sent ? 'Verify & continue' : mode === 'login' ? 'Send verification code' : 'Continue'}
        </button>

        {sent ? (
          <button type="button" className="link" style={{ justifyContent: 'center', marginTop: 10 }} onClick={() => S(false)}>
            Change email / resend code
          </button>
        ) : (
          <p className="auth-clean-hint">One-time verification code sent straight to your email.</p>
        )}
      </form>
    </div>
  );
}

function JobCard({ j, saved = [], refresh, application, publicMode = false, expanded = false, solo = false, compact = false }) {
  const { user, go, toast } = useContext(C);
  const [open, O] = useState(expanded);
  const [quickApplyOpen, setQuickApplyOpen] = useState(false);
  const [resume, R] = useState('');
  const [cover, CC] = useState('');
  const [answers, A] = useState({});
  const [consent, Co] = useState(false);
  const [justApplied, setJustApplied] = useState(false);

  useEffect(() => {
    A({});
    Co(false);
    setJustApplied(false);
  }, [j.id, j.form_version]);

  const docs = useData(quickApplyOpen && user?.role === 'candidate' ? '/documents' : null);
  const isSaved = saved.includes(j.id);
  const skills = arr(j.skills);
  const hasApplied = Boolean(application || justApplied);

  if (compact) {
    return (
      <article
        className="jobcard naukri-compact-card"
        onClick={() => go('job/' + j.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            go('job/' + j.id);
          }
        }}
        role="button"
        tabIndex={0}
      >
        <div className="naukri-compact-top">
          <div className={`companyicon ${iconColor(j.company)}`}>{(j.company || 'J')[0].toUpperCase()}</div>
          <div className="naukri-compact-badges" onClick={(e) => e.stopPropagation()}>
            {j.match_score !== undefined ? (
              <span className="match">{j.match_score}% match</span>
            ) : (
              <span className="naukri-new-tag">New</span>
            )}
            {user?.role === 'candidate' && (
              <Action
                kind={'icon-btn ' + (isSaved ? 'saved' : '')}
                run={async () => {
                  await api('/candidate/saved/' + j.id, 'POST');
                  refresh?.();
                  toast('Saved jobs updated');
                }}
              >
                <Icons.Bookmark size={15} filled={isSaved} />
              </Action>
            )}
          </div>
        </div>
        <h3 className="naukri-compact-title">{j.title}</h3>
        <p className="naukri-compact-comp">
          <span className="naukri-comp-name">{j.company}</span>
          <span className="naukri-star">★ KYC Verified</span>
        </p>
        <div className="naukri-compact-loc">
          <Icons.MapPin size={13} />
          <span>{j.location || j.work_arrangement || 'India'}</span>
        </div>
        <div className="naukri-compact-foot">
          <span className="naukri-new-pill">{j.work_arrangement || j.employment_type || 'Active'}</span>
          <span className="naukri-compact-go">View details ›</span>
        </div>
      </article>
    );
  }

  return (
    <article className={`jobcard ${publicMode ? 'public-jobcard' : ''} ${open ? 'is-open' : ''} ${quickApplyOpen ? 'quick-apply-active' : ''} ${solo ? 'jobcard-solo' : ''}`}>
      <div className="jobtop">
        <div className={`companyicon ${iconColor(j.company)}`}>{(j.company || 'J')[0].toUpperCase()}</div>
        <div className="grow">
          <h3>{j.title}</h3>
          <p>
            {j.company} · {j.category || j.sector || 'General'}
          </p>
        </div>
        <div className="jobtop-right">
          {j.match_score !== undefined && (
            <span className="match">
              <Icons.Sparkles size={12} /> {j.match_score}% match
            </span>
          )}
          {publicMode && !user && (
            <span className="match">
              <Icons.ShieldCheck size={13} /> KYC verified
            </span>
          )}
          {user?.role === 'candidate' && (
            <Action
              kind={'icon-btn ' + (isSaved ? 'saved' : '')}
              run={async () => {
                await api('/candidate/saved/' + j.id, 'POST');
                refresh?.();
                toast('Saved jobs updated');
              }}
            >
              <Icons.Bookmark size={16} filled={isSaved} />
            </Action>
          )}
        </div>
      </div>

      <div className="jobmeta">
        {j.location && (
          <span>
            <Icons.MapPin size={14} /> {j.location}
          </span>
        )}
        {j.work_arrangement && (
          <span>
            <Icons.Globe size={14} /> {j.work_arrangement}
          </span>
        )}
        {j.employment_type && (
          <span>
            <Icons.Briefcase size={14} /> {j.employment_type}
          </span>
        )}
        {j.experience_min !== undefined && (
          <span>
            <Icons.Clock size={14} /> {j.experience_min}–{j.experience_max} yrs
          </span>
        )}
      </div>

      {j.salary_max > 0 && (
        <div className="salary-strip">
          {formatSalary(j.salary_min, j.salary_max)} / {label(j.salary_unit)}
        </div>
      )}

      {skills.length > 0 && (
        <div className="skills">
          {skills.slice(0, 6).map((x, i) => (
            <span key={i}>{x}</span>
          ))}
          {skills.length > 6 && <span>+{skills.length - 6} more</span>}
        </div>
      )}

      {j.match_reasons?.length > 0 && <div className="match-reasons">{j.match_reasons.join(' · ')}</div>}

      <p className={open ? 'description' : 'excerpt'}>{j.description}</p>

      <div className="job-footer">
        <button className="secondary" onClick={() => O(!open)}>
          {open ? 'Hide details' : 'View details'}
        </button>
        {!user && (
          <button
            className="dark-cta"
            onClick={() => {
              sessionStorage.setItem('jobsandraa-return-job', 'job/' + j.id);
              go('login');
            }}
          >
            Sign in to apply
          </button>
        )}
        {user?.role === 'candidate' && j.available !== false && !hasApplied && (
          <button className="primary" onClick={() => setQuickApplyOpen(true)}>
            Quick apply
          </button>
        )}
        {user?.role === 'candidate' && hasApplied && (
          <span className="job-applied-badge">
            <Icons.CheckCircle size={14} /> Applied · {label(application?.status || 'submitted')}
          </span>
        )}
      </div>
      {quickApplyOpen && user?.role === 'candidate' && j.available !== false && !hasApplied && (
        <div className="applybox quick-apply-inline">
          <div className="quick-apply-inline-head">
            <div>
              <span className="quick-apply-kicker">QUICK APPLICATION</span>
              <h3>Apply to {j.company}</h3>
              <p>{j.title}</p>
            </div>
            <button type="button" className="link" onClick={() => setQuickApplyOpen(false)}>
              Cancel
            </button>
          </div>
          <Loading state={docs}>
            {(d) => (
              <>
                <div className="quick-apply-links">
                  <strong>Select your resume</strong>
                  <div className="actions" style={{ margin: 0 }}>
                    <button type="button" className="link" onClick={() => go('profile')}>
                      Manage resumes
                    </button>
                    <button type="button" className="link" onClick={() => go('billing')}>
                      Check application credits
                    </button>
                  </div>
                </div>
                <label className="field">
                  <span>Select your uploaded resume</span>
                  <select aria-label="Select resume" value={resume} onChange={(e) => R(e.target.value)}>
                    <option value="">Choose resume</option>
                    {d
                      .filter((x) => x.kind === 'resume')
                      .map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.filename}
                        </option>
                      ))}
                  </select>
                </label>
                <Field name="cover_letter" type="textarea" value={cover} onChange={CC} placeholder="Optional note to the hiring team…" />
                <ApplicationQuestions questions={arr(j.application_form)} answers={answers} setAnswers={A} />
                <label className="share-consent">
                  <input type="checkbox" checked={consent} onChange={(e) => Co(e.target.checked)} /> I agree to share my professional profile, email, phone,
                  selected resume, opted-in profile media and form answers with this company's recruitment team. Private personal and diversity details are
                  excluded.
                </label>
                <Action
                  kind="primary quick-apply-submit"
                  run={async () => {
                    if (!resume) throw Error('Upload or select a file first');
                    if (!consent) throw Error('Confirm the profile sharing agreement');
                    await api('/candidate/apply/' + j.id, 'POST', {
                      resume_id: resume,
                      cover_letter: cover,
                      form_version: j.form_version || '',
                      form_answers: answers,
                    });
                    toast('Application submitted');
                    setJustApplied(true);
                    refresh?.();
                    Co(false);
                    setQuickApplyOpen(false);
                  }}
                >
                  <Icons.Send size={15} /> Submit application
                </Action>
              </>
            )}
          </Loading>
        </div>
      )}
    </article>
  );
}

function ApplicationQuestions({ questions, answers, setAnswers }) {
  return questions.length ? (
    <div className="form-section">
      <h3>Company application form</h3>
      <p className="muted">Complete the employer's screening questions. Fields marked * are required.</p>
      {questions.map((q) => {
        const v = answers[q.id] ?? '';
        const change = (x) => setAnswers((a) => ({ ...a, [q.id]: x }));
        return (
          <label className="field" key={q.id}>
            <span>
              {q.label}
              {q.required ? ' *' : ''}
            </span>
            {q.type === 'select' || q.type === 'yes_no' ? (
              <select
                value={String(v)}
                onChange={(e) => change(q.type === 'yes_no' && e.target.value !== '' ? e.target.value === 'true' : e.target.value)}
              >
                <option value="">Choose an answer</option>
                {q.type === 'yes_no' ? (
                  <>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </>
                ) : (
                  q.options.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))
                )}
              </select>
            ) : q.type === 'textarea' ? (
              <textarea value={v} maxLength={5000} onChange={(e) => change(e.target.value)} />
            ) : (
              <input
                type={q.type === 'number' ? 'number' : q.type === 'date' ? 'date' : 'text'}
                step={q.type === 'number' ? 'any' : undefined}
                maxLength={q.type === 'text' ? 500 : undefined}
                value={v}
                onChange={(e) => change(q.type === 'number' && e.target.value !== '' ? Number(e.target.value) : e.target.value)}
              />
            )}
          </label>
        );
      })}
    </div>
  ) : null;
}

function SharedJob({ id }) {
  const { user, go, toast, setBrowseFilter } = useContext(C);
  const [tab, setTab] = useState('details');
  const [showApply, setShowApply] = useState(false);
  const [resume, setResume] = useState('');
  const [cover, setCover] = useState('');
  const [answers, setAnswers] = useState({});
  const [consent, setConsent] = useState(false);
  const [justApplied, setJustApplied] = useState(false);
  const s = useData('/jobs/' + encodeURIComponent(id));
  const activity = useData(user?.role === 'candidate' ? '/candidate/home' : null);
  const applications = useData(user?.role === 'candidate' ? '/candidate/applied' : null);
  const docs = useData(user?.role === 'candidate' ? '/documents' : null);

  useEffect(() => {
    setAnswers({});
    setConsent(false);
    setShowApply(false);
    setJustApplied(false);
    setTab('details');
  }, [id]);

  return (
    <Loading state={s}>
      {(j) => {
        const savedList = activity.data?.saved || [];
        const isSaved = savedList.includes(j.id);
        const application = arr(applications.data).find((a) => String(a.job?.id) === String(j.id));
        const hasApplied = Boolean(application || justApplied);
        const applicationStatusKnown = Array.isArray(applications.data);
        const skills = arr(j.skills);

        return (
          <div className="naukri-detail-wrap">
            <div className="naukri-detail-topbar">
              <button
                type="button"
                className="link"
                style={{ padding: '4px 0', color: 'var(--ink-strong)' }}
                onClick={() => go('jobs')}
              >
                ← Back to jobs
              </button>
              <div className="actions" style={{ margin: 0 }}>
                {user?.role === 'candidate' && (
                  <Action
                    kind={'icon-btn ' + (isSaved ? 'saved' : '')}
                    run={async () => {
                      await api('/candidate/saved/' + j.id, 'POST');
                      activity.reload();
                      toast('Saved jobs updated');
                    }}
                  >
                    <Icons.Bookmark size={16} filled={isSaved} />
                  </Action>
                )}
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Share job link"
                  onClick={async () => {
                    try {
                      await navigator.clipboard?.writeText(jobLink(j.id));
                      toast('Job link copied');
                    } catch {
                      toast('Copy link from address bar');
                    }
                  }}
                >
                  <Icons.Copy size={15} />
                </button>
              </div>
            </div>

            <div className="panel naukri-detail-hero">
              <div className="naukri-detail-head">
                <div className={`companyicon ${iconColor(j.company)}`} style={{ width: 54, height: 54, fontSize: 22 }}>
                  {(j.company || 'J')[0].toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h1 style={{ fontSize: 21, margin: '0 0 4px' }}>{j.title}</h1>
                  <button
                    type="button"
                    className="naukri-detail-complink"
                    onClick={() => {
                      setBrowseFilter({ q: j.company, loc: '', mode: '', type: '' });
                      go('jobs');
                    }}
                  >
                    {j.company} <Icons.ChevronRight size={14} />
                  </button>
                  <span className="naukri-comp-rating" style={{ display: 'inline-flex', alignItems: 'center', marginLeft: 8 }}>
                    <span className="star">★</span> KYC Verified
                  </span>
                </div>
              </div>

              <div className="naukri-detail-meta">
                {j.experience_min !== undefined && (
                  <span>
                    <Icons.Briefcase size={14} /> {j.experience_min}–{j.experience_max} Years
                  </span>
                )}
                {j.salary_max > 0 && (
                  <span>
                    <Icons.CreditCard size={14} /> {formatSalary(j.salary_min, j.salary_max)} / {label(j.salary_unit)}
                  </span>
                )}
                {j.location && (
                  <span>
                    <Icons.MapPin size={14} /> {j.location}
                  </span>
                )}
                {j.work_arrangement && (
                  <span>
                    <Icons.Globe size={14} /> {j.work_arrangement} · {j.employment_type}
                  </span>
                )}
              </div>

              <div className="naukri-tabs" style={{ marginTop: 14 }}>
                <button type="button" className={'naukri-tab ' + (tab === 'details' ? 'active' : '')} onClick={() => setTab('details')}>
                  Job details
                </button>
                <button type="button" className={'naukri-tab ' + (tab === 'company' ? 'active' : '')} onClick={() => setTab('company')}>
                  About company
                </button>
              </div>
            </div>

            {tab === 'details' ? (
              <>
                <div className="panel naukri-detail-matchbox">
                  <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>Job highlights &amp; match fit</h3>
                  <p className="muted" style={{ margin: '0 0 12px', fontSize: 13 }}>
                    {j.category || j.sector || 'General'} opportunity · {j.work_arrangement || 'On-site'} ({j.employment_type || 'Full-time'})
                  </p>
                  <div className="naukri-match-checks">
                    <span>
                      <Icons.CheckCircle size={15} /> {j.location || 'Verified location'}
                    </span>
                    <span>
                      <Icons.CheckCircle size={15} /> {j.experience_min !== undefined ? `${j.experience_min}–${j.experience_max} yrs experience` : 'Open experience'}
                    </span>
                    <span>
                      <Icons.CheckCircle size={15} /> {skills.length ? `${skills.slice(0, 3).join(', ')}` : 'Skill-based screening'}
                    </span>
                    <span>
                      <Icons.CheckCircle size={15} /> KYC-Verified Employer
                    </span>
                  </div>
                </div>

                <div className="panel naukri-detail-body">
                  {skills.length > 0 && (
                    <div style={{ marginBottom: 18 }}>
                      <small className="naukri-field-kicker">Key skills</small>
                      <div className="skills" style={{ margin: '6px 0 0' }}>
                        {skills.map((x, idx) => (
                          <span key={idx}>{x}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>Job description</h3>
                  <p className="description" style={{ marginBottom: 18 }}>
                    {j.description}
                  </p>

                  <div className="naukri-detail-specs">
                    <div>
                      <small>Category</small>
                      <strong>{j.category || 'General'}</strong>
                    </div>
                    <div>
                      <small>Employment type</small>
                      <strong>{j.employment_type || 'Full-time'}</strong>
                    </div>
                    <div>
                      <small>Work mode</small>
                      <strong>{j.work_arrangement || 'On-site'}</strong>
                    </div>
                    <div>
                      <small>Company</small>
                      <strong>{j.company}</strong>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="panel naukri-detail-body">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                  <div className={`companyicon ${iconColor(j.company)}`} style={{ width: 48, height: 48, fontSize: 20 }}>
                    {(j.company || 'J')[0].toUpperCase()}
                  </div>
                  <div>
                    <h3 style={{ margin: 0 }}>{j.company}</h3>
                    <span className="naukri-comp-rating">
                      <span className="star">★</span> KYC Verified Employer on Jobsandraa
                    </span>
                  </div>
                </div>
                <p className="muted" style={{ marginBottom: 14 }}>
                  {j.company} passes manual verification before publishing active openings on Jobsandraa.
                </p>
                <button
                  type="button"
                  className="naukri-outline-btn"
                  onClick={() => {
                    setBrowseFilter({ q: j.company, loc: '', mode: '', type: '' });
                    go('jobs');
                  }}
                >
                  View all openings at {j.company}
                </button>
              </div>
            )}

            {showApply && user?.role === 'candidate' && j.available !== false && !hasApplied && applicationStatusKnown && (
              <div id="naukri-apply-box" className="panel applybox" style={{ background: '#ffffff' }}>
                <Loading state={docs}>
                  {(d) => (
                    <>
                      <div className="line" style={{ marginBottom: 10 }}>
                        <strong>Submit your application</strong>
                        <div className="actions" style={{ margin: 0 }}>
                          <button className="link" onClick={() => go('profile')}>
                            Manage resumes
                          </button>
                          <button className="link" onClick={() => go('billing')}>
                            Check credits
                          </button>
                        </div>
                      </div>
                      <label className="field">
                        <span>Select your uploaded resume</span>
                        <select aria-label="Select resume" value={resume} onChange={(e) => setResume(e.target.value)}>
                          <option value="">Choose resume</option>
                          {d
                            .filter((x) => x.kind === 'resume')
                            .map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.filename}
                              </option>
                            ))}
                        </select>
                      </label>
                      <Field name="cover_letter" type="textarea" value={cover} onChange={setCover} placeholder="Optional note to the hiring team…" />
                      <ApplicationQuestions questions={arr(j.application_form)} answers={answers} setAnswers={setAnswers} />
                      <label className="share-consent">
                        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I agree to share my professional profile, email, phone,
                        selected resume, opted-in profile media and form answers with this company&apos;s recruitment team. Private personal and diversity details are excluded.
                      </label>
                      <Action
                        kind="primary"
                        run={async () => {
                          if (!resume) throw Error('Upload or select a resume first');
                          if (!consent) throw Error('Confirm the profile sharing agreement');
                          await api('/candidate/apply/' + j.id, 'POST', {
                            resume_id: resume,
                            cover_letter: cover,
                            form_version: j.form_version || '',
                            form_answers: answers,
                          });
                          toast('Application submitted');
                          setJustApplied(true);
                          s.reload();
                          activity.reload();
                          applications.reload();
                          setShowApply(false);
                        }}
                      >
                        <Icons.Send size={15} /> Submit application
                      </Action>
                    </>
                  )}
                </Loading>
              </div>
            )}

            <div className="naukri-detail-cta-bar">
              <button type="button" className="naukri-outline-btn" onClick={() => go('jobs')}>
                Similar jobs
              </button>
              {!user ? (
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    sessionStorage.setItem('jobsandraa-return-job', 'job/' + j.id);
                    go('login');
                  }}
                >
                  Sign in to apply
                </button>
              ) : user.role === 'candidate' && j.available !== false ? (
                hasApplied ? (
                  <span className="job-applied-badge">
                    <Icons.CheckCircle size={14} /> Applied · {label(application?.status || 'submitted')}
                  </span>
                ) : applications.error ? (
                  <span className="error" role="alert">{applications.error}</span>
                ) : !applicationStatusKnown ? (
                  <span className="muted">Checking application status…</span>
                ) : (
                  <button
                    type="button"
                    className="primary"
                    onClick={() => {
                      setShowApply(true);
                      setTimeout(() => document.getElementById('naukri-apply-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
                    }}
                  >
                    Apply
                  </button>
                )
              ) : null}
            </div>
          </div>
        );
      }}
    </Loading>
  );
}

function CandidateJobs({ home = false, savedOnly = false }) {
  const state = useData('/candidate/home');
  const applications = useData(home ? null : '/candidate/applied');
  const { go, user, browseFilter } = useContext(C);
  const [q, Q] = useState(browseFilter?.q || '');
  const [cat, Cat] = useState('');
  const [loc, L] = useState('');
  const [mode, setMode] = useState('');

  useEffect(() => {
    if (browseFilter?.q !== undefined) Q(browseFilter.q);
  }, [browseFilter]);

  return (
    <Page
      headClass={home ? 'cand-home-head' : ''}
      title={home ? `Welcome back, ${user.name.split(' ')[0]}` : savedOnly ? 'Saved jobs' : 'Recommended jobs'}
      sub={home ? 'Your personalized career feed, saved roles, and live match scores.' : 'Discover roles tailored to your skills and preferences.'}
    >
      <Loading state={state}>
        {(d) => {
          const list = d.jobs.filter(
            (j) =>
              (!savedOnly || d.saved.includes(j.id)) &&
              (!cat || j.category === cat) &&
              (!mode || j.work_arrangement === mode) &&
              (!loc || j.location?.toLowerCase().includes(loc.toLowerCase())) &&
              (!q || [j.title, j.company, ...arr(j.skills)].join(' ').toLowerCase().includes(q.toLowerCase()))
          );
          const companies = groupCompanies(d.jobs);

          if (home) {
            return (
              <div className="naukri-dash-layout">
                <div className="naukri-dash-main">
                  <div className="mob-home-top">
                    <form
                      className="mob-search-pill"
                      onSubmit={(e) => {
                        e.preventDefault();
                      }}
                    >
                      <Icons.Search size={17} />
                      <input
                        aria-label="Search recommended jobs"
                        placeholder="Search roles, skills, or companies"
                        value={q}
                        onChange={(e) => Q(e.target.value)}
                      />
                    </form>
                    <div className="mob-chip-scroll">
                      <button
                        type="button"
                        className={'mob-scroll-chip ' + (!mode && !q ? 'active' : '')}
                        onClick={() => {
                          setMode('');
                          Q('');
                        }}
                      >
                        <span>All roles</span>
                        <Icons.ArrowUpRight size={13} />
                      </button>
                      {['Remote', 'Hybrid', 'On-site'].map((w) => (
                        <button
                          key={w}
                          type="button"
                          className={'mob-scroll-chip ' + (mode === w ? 'active' : '')}
                          onClick={() => setMode(mode === w ? '' : w)}
                        >
                          <span>{w}</span>
                          <Icons.ArrowUpRight size={13} />
                        </button>
                      ))}
                      {['Software', 'Data', 'Marketing', 'Fresher'].map((term) => (
                        <button
                          key={term}
                          type="button"
                          className={'mob-scroll-chip ' + (q.toLowerCase() === term.toLowerCase() ? 'active' : '')}
                          onClick={() => Q(q.toLowerCase() === term.toLowerCase() ? '' : term)}
                        >
                          <span>{term}</span>
                          <Icons.ArrowUpRight size={13} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mob-toolkit-wrap">
                    <h3>Career toolkit</h3>
                    <div className="mob-toolkit-row">
                      {[
                        ['jobs', 'All jobs', Icons.Briefcase, 'cat-indigo'],
                        ['applied', 'Applied', Icons.Send, 'cat-amber'],
                        ['saved', 'Saved', Icons.Bookmark, 'cat-emerald'],
                        ['invitations', 'Invites', Icons.Mail, 'cat-rose'],
                        ['performance', 'Insights', Icons.TrendingUp, 'cat-cyan'],
                      ].map(([target, text, ToolIcon, tone]) => (
                        <button key={target} type="button" className="mob-tool-item" onClick={() => go(target)}>
                          <span className={`mob-tool-ic ${tone}`}>
                            <ToolIcon size={18} />
                          </span>
                          <span>{text}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <section className="naukri-dash-promo">
                    <div>
                      <h2>Stand out to top recruiters</h2>
                      <ul className="naukri-promo-points">
                        <li>1-click apply to verified companies</li>
                        <li>Receive direct HR invitations</li>
                        <li>Track every hiring stage live</li>
                      </ul>
                      <div className="gd-cta-row">
                        <button className="primary" onClick={() => go('profile')}>
                          Update profile
                        </button>
                        <button className="secondary" onClick={() => go('performance')}>
                          Insights
                        </button>
                      </div>
                    </div>
                  </section>

                  <section className="panel naukri-rec-card" style={{ marginTop: 0 }}>
                    <div className="line" style={{ marginBottom: 10 }}>
                      <h2 style={{ margin: 0, fontSize: 18 }}>Recommended jobs for you</h2>
                      <button type="button" className="link" style={{ padding: '2px 6px' }} onClick={() => go('jobs')}>
                        View all <Icons.ChevronRight size={14} />
                      </button>
                    </div>

                    <div className="naukri-tabs" role="tablist" aria-label="Filter recommended jobs">
                      {[
                        ['', `All roles (${d.jobs.length})`],
                        ['Remote', 'Remote'],
                        ['Hybrid', 'Hybrid'],
                        ['On-site', 'On-site'],
                      ].map(([val, text]) => (
                        <button
                          key={val || 'all'}
                          type="button"
                          className={'naukri-tab ' + (mode === val ? 'active' : '')}
                          onClick={() => setMode(val)}
                        >
                          {text}
                        </button>
                      ))}
                    </div>

                    <div className="filter" style={{ marginTop: 14, marginBottom: 14 }}>
                      <input placeholder="Search job title, skill, company" value={q} onChange={(e) => Q(e.target.value)} />
                      <select value={cat} onChange={(e) => Cat(e.target.value)}>
                        <option value="">All categories</option>
                        {Object.keys(d.categories).map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                      <input placeholder="Location" value={loc} onChange={(e) => L(e.target.value)} />
                    </div>

                    {list.length ? (
                      <div className="jobs-grid">
                        {list.slice(0, 6).map((j) => (
                          <JobCard key={j.id} j={j} saved={d.saved} refresh={state.reload} compact />
                        ))}
                      </div>
                    ) : (
                      <Empty>No matching jobs found.</Empty>
                    )}

                    {list.length > 6 && (
                      <div className="actions" style={{ justifyContent: 'center', marginTop: 14 }}>
                        <button type="button" className="naukri-outline-btn" onClick={() => go('jobs')}>
                          Explore all {list.length} jobs <Icons.ChevronRight size={14} />
                        </button>
                      </div>
                    )}
                  </section>

                  {companies.length > 0 && (
                    <section className="panel naukri-rec-card">
                      <div className="line" style={{ marginBottom: 14 }}>
                        <h2 style={{ margin: 0, fontSize: 18 }}>Explore jobs by top companies</h2>
                        <button type="button" className="link" style={{ padding: '2px 6px' }} onClick={() => go('companies-directory')}>
                          View all <Icons.ChevronRight size={14} />
                        </button>
                      </div>
                      <div className="naukri-dash-comp-row">
                        {companies.slice(0, 4).map((c) => (
                          <div className="naukri-mint-comp" key={c.name}>
                            <div className={`companyicon ${iconColor(c.name)}`} style={{ width: 46, height: 46, fontSize: 19 }}>
                              {c.name[0].toUpperCase()}
                            </div>
                            <div className="naukri-mint-box">
                              <strong>{c.name}</strong>
                              <span className="naukri-comp-rating">
                                <span className="star">★</span> KYC Verified · {c.count} {c.count === 1 ? 'role' : 'roles'}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="naukri-outline-btn compact"
                              onClick={() => {
                                setBrowseFilter({ q: c.name, loc: '', mode: '', type: '' });
                                go('jobs');
                              }}
                            >
                              View jobs
                            </button>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                <aside className="naukri-dash-rail">
                  <div className="panel naukri-rail-card" style={{ marginTop: 0 }}>
                    <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Your activity summary</h3>
                    <div className="naukri-perf-box">
                      <button type="button" className="naukri-perf-row" onClick={() => go('performance')}>
                        <span>Profile views</span>
                        <strong>
                          {d.views ?? 0} <Icons.ChevronRight size={13} />
                        </strong>
                      </button>
                      <button type="button" className="naukri-perf-row" onClick={() => go('performance')}>
                        <span>Profile reactions</span>
                        <strong>
                          {d.reactions ?? 0} <Icons.ChevronRight size={13} />
                        </strong>
                      </button>
                      <button type="button" className="naukri-perf-row" onClick={() => go('applied')}>
                        <span>Applied jobs</span>
                        <strong>
                          {d.applied ?? 0} <Icons.ChevronRight size={13} />
                        </strong>
                      </button>
                      <button type="button" className="naukri-perf-row" onClick={() => go('saved')}>
                        <span>Saved roles</span>
                        <strong>
                          {d.saved?.length ?? 0} <Icons.ChevronRight size={13} />
                        </strong>
                      </button>
                      <button type="button" className="naukri-perf-row" onClick={() => go('invitations')}>
                        <span>Recruiter invites</span>
                        <strong>
                          {d.invitations ?? 0} <Icons.ChevronRight size={13} />
                        </strong>
                      </button>
                    </div>
                  </div>

                  <div className="panel naukri-rail-card">
                    <span className="pill-highlight" style={{ marginBottom: 8 }}>
                      PRO TIP
                    </span>
                    <h3 style={{ margin: '0 0 6px', fontSize: 15 }}>Boost recruiter responses</h3>
                    <p className="muted" style={{ fontSize: 12.5, marginBottom: 12 }}>
                      Profiles with an uploaded PDF resume and 5+ verified skills appear higher in recruiter searches.
                    </p>
                    <button type="button" className="naukri-soft-btn full" onClick={() => go('profile')}>
                      Go to My profile
                    </button>
                  </div>
                </aside>
              </div>
            );
          }

          return (
            <>
              <section className="showcase-band" style={{ marginTop: 0, marginBottom: 16 }}>
                <div className="showcase-header" style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <GlassCluster className="showcase-art" />
                    <div>
                      <h2>Curated for your profile</h2>
                      <p>
                        Showing {list.length} matched {list.length === 1 ? 'role' : 'roles'} based on your skills and preferences.
                      </p>
                    </div>
                  </div>
                  <button className="dark-cta" onClick={() => go('profile')}>
                    Refine preferences
                  </button>
                </div>
                <div className="status-pills-row" style={{ margin: 0 }}>
                  {['', 'Remote', 'Hybrid', 'On-site'].map((w) => (
                    <button
                      key={w || 'all'}
                      type="button"
                      className={'filter-pill ' + (mode === w ? 'active' : '')}
                      onClick={() => setMode(w)}
                    >
                      {w || 'All work modes'}
                    </button>
                  ))}
                </div>
              </section>
              <div className="filter">
                <input placeholder="Search job title, skill, company" value={q} onChange={(e) => Q(e.target.value)} />
                <select value={cat} onChange={(e) => Cat(e.target.value)}>
                  <option value="">All categories</option>
                  {Object.keys(d.categories).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <input placeholder="Location" value={loc} onChange={(e) => L(e.target.value)} />
              </div>

              {list.length ? (
                <Loading state={applications}>
                  {(appliedJobs) => (
                    <div className={`jobs-grid recommended-jobs-grid ${list.length === 1 ? 'single-wide' : ''}`}>
                      {list.map((j) => {
                        const application = appliedJobs.find((a) => String(a.job?.id) === String(j.id));
                        return (
                          <JobCard
                            key={j.id}
                            j={j}
                            saved={d.saved}
                            application={application}
                            refresh={() => {
                              state.reload();
                              applications.reload();
                            }}
                          />
                        );
                      })}
                    </div>
                  )}
                </Loading>
              ) : (
                <Empty>No jobs found.</Empty>
              )}
            </>
          );
        }}
      </Loading>
    </Page>
  );
}

const categoryShortcuts = [
  { label: 'Remote', mode: 'Remote', icon: Icons.Globe, tone: 'cat-emerald' },
  { label: 'Software & IT', q: 'Software', icon: Icons.Layers, tone: 'cat-indigo' },
  { label: 'Data & AI', q: 'Data', icon: Icons.TrendingUp, tone: 'cat-cyan' },
  { label: 'Marketing', q: 'Marketing', icon: Icons.Sparkles, tone: 'cat-amber' },
  { label: 'HR & People', q: 'HR', icon: Icons.Users, tone: 'cat-rose' },
  { label: 'Sales', q: 'Sales', icon: Icons.Briefcase, tone: 'cat-blue' },
  { label: 'Engineering', q: 'Engineer', icon: Icons.Settings, tone: 'cat-indigo' },
  { label: 'Freshers', q: 'Fresher', icon: Icons.Award, tone: 'cat-emerald' },
  { label: 'Internship', type: 'Internship', icon: Icons.Clock, tone: 'cat-amber' },
  { label: 'Design', q: 'Design', icon: Icons.Heart, tone: 'cat-rose' },
];

function groupCompanies(jobs) {
  const map = new Map();
  for (const j of arr(jobs)) {
    const name = j.company || 'Employer';
    if (!map.has(name)) {
      map.set(name, {
        name,
        category: j.category || j.industry || 'Hiring',
        locations: new Set(),
        modes: new Set(),
        titles: [],
        skills: new Set(),
        count: 0,
      });
    }
    const item = map.get(name);
    item.count += 1;
    if (j.location) item.locations.add(j.location);
    if (j.work_arrangement) item.modes.add(j.work_arrangement);
    if (j.title && item.titles.length < 3 && !item.titles.includes(j.title)) item.titles.push(j.title);
    for (const sk of arr(j.skills)) {
      if (item.skills.size < 6) item.skills.add(sk);
    }
  }
  return [...map.values()].map((x) => ({
    ...x,
    locations: [...x.locations],
    modes: [...x.modes],
    skills: [...x.skills],
  }));
}

function PublicHome() {
  const { go, setBrowseFilter } = useContext(C);
  const [q, Q] = useState('');
  const [loc, L] = useState('');
  const [mode, M] = useState('');
  const [compCat, setCompCat] = useState('');
  const s = useData('/jobs');

  function runSearch(e) {
    e.preventDefault();
    setBrowseFilter({ q, loc, mode, type: '' });
    go('jobs');
  }

  function openShortcut(sc) {
    setBrowseFilter({ q: sc.q || '', loc: '', mode: sc.mode || '', type: sc.type || '' });
    go('jobs');
  }

  const companies = groupCompanies(s.data);
  const compCategories = [...new Set(companies.map((c) => c.category).filter(Boolean))];
  const visibleCompanies = companies.filter((company) => !compCat || company.category === compCat);

  const popularRoleTiles = [
    { label: 'Software & Full Stack', count: 'Tech & Product', q: 'Software' },
    { label: 'Data & Analytics', count: 'AI & ML Roles', q: 'Data' },
    { label: 'Engineering & QA', count: 'Core Engineering', q: 'Engineer' },
    { label: 'Remote Positions', count: 'Work from home', mode: 'Remote' },
    { label: 'Marketing & Growth', count: 'Brand & Sales', q: 'Marketing' },
    { label: 'Freshers & Interns', count: 'Entry Level', type: 'Internship' },
  ];

  return (
    <>
      <section className="naukri-home-hero">
        <div className="naukri-home-hero-grid">
          <div className="naukri-home-hero-copy">
            <div className="naukri-home-kicker">
              <Icons.ShieldCheck size={15} />
              KYC-verified opportunities
            </div>
            <h1>
              Find your <span>dream job</span> now
            </h1>
            <p>
              {s.data?.length
                ? `${s.data.length} verified ${s.data.length === 1 ? 'role' : 'roles'} across ${companies.length} hiring ${companies.length === 1 ? 'company' : 'companies'} for you to explore`
                : 'Verified jobs from KYC-approved companies for you to explore'}
              . Find opportunities that match your skills and career goals.
            </p>
          </div>
          <div className="naukri-home-hero-art" aria-hidden="true">
            <img src={dreamJobHero} alt="" />
          </div>
        </div>

        <form className="naukri-search-bar full" onSubmit={runSearch}>
          <div className="search-field">
            <Icons.Search size={17} />
            <input placeholder="Enter skills / designations / companies" value={q} onChange={(e) => Q(e.target.value)} />
          </div>
          <div className="search-divider" />
          <div className="search-field small">
            <Icons.Globe size={16} />
            <select aria-label="Work mode" value={mode} onChange={(e) => M(e.target.value)}>
              <option value="">Select work mode</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
          <div className="search-divider" />
          <div className="search-field small">
            <Icons.MapPin size={17} />
            <input placeholder="Enter location" value={loc} onChange={(e) => L(e.target.value)} />
          </div>
          <button type="submit" className="naukri-search-btn">
            Search
          </button>
        </form>

        <div className="naukri-cat-chips" aria-label="Popular job categories">
          {categoryShortcuts.map((sc) => {
            const CatIcon = sc.icon;
            return (
              <button key={sc.label} type="button" className="category-pill-card naukri-chip" onClick={() => openShortcut(sc)}>
                <span className={`category-pill-icon ${sc.tone || ''}`}>
                  <CatIcon size={16} />
                </span>
                <span>{sc.label}</span>
                <span className="arrow">
                  <Icons.ChevronRight size={14} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="naukri-section centered">
        <div className="naukri-section-head">
          <h2>Featured companies actively hiring</h2>
          {compCategories.length > 0 && (
            <div className="naukri-filter-pills">
              <button type="button" className={'naukri-filter-pill ' + (!compCat ? 'active' : '')} onClick={() => setCompCat('')}>
                All
              </button>
              {compCategories.map((category) => (
                <button
                  type="button"
                  className={'naukri-filter-pill ' + (compCat === category ? 'active' : '')}
                  key={category}
                  onClick={() => setCompCat(compCat === category ? '' : category)}
                >
                  {category}
                </button>
              ))}
            </div>
          )}
        </div>

        <Loading state={s}>
          {() =>
            visibleCompanies.length ? (
              <>
                <div className="naukri-companies-grid">
                  {visibleCompanies.slice(0, 4).map((company) => (
                    <div className="naukri-comp-card" key={company.name}>
                      <div className={`companyicon ${iconColor(company.name)}`}>{company.name[0].toUpperCase()}</div>
                      <div className="naukri-comp-box">
                        <h3>{company.name}</h3>
                        <span className="naukri-comp-rating">
                          <span className="star">★</span> KYC Verified · {company.count} {company.count === 1 ? 'role' : 'roles'}
                        </span>
                      </div>
                      <p className="naukri-comp-desc">
                        {company.category} {company.locations.length ? `· ${company.locations.slice(0, 2).join(', ')}` : '· Actively hiring'}
                      </p>
                      <button
                        type="button"
                        className="naukri-soft-btn"
                        onClick={() => {
                          setBrowseFilter({ q: company.name, loc: '', mode: '', type: '' });
                          go('jobs');
                        }}
                      >
                        View jobs
                      </button>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 20 }}>
                  <button type="button" className="naukri-outline-btn" onClick={() => go('companies-directory')}>
                    View all companies
                  </button>
                </div>
              </>
            ) : (
              <Empty>No active employers published yet. Check back soon or sign in as an employer to post a job.</Empty>
            )
          }
        </Loading>
      </section>

      <section className="naukri-roles-stage">
        <div className="naukri-roles-copy">
          <div className="naukri-roles-illus" aria-hidden="true">
            <HeroPortalVisual className="naukri-roles-svg" />
          </div>
          <h2>Discover jobs across popular roles</h2>
          <p>Select a role and we&apos;ll show you relevant verified jobs for it!</p>
        </div>

        <div className="naukri-roles-panel">
          <div className="naukri-roles-grid">
            {popularRoleTiles.map((rt) => (
              <button key={rt.label} type="button" className="naukri-role-tile" onClick={() => openShortcut(rt)}>
                <div>
                  <strong>{rt.label}</strong>
                  <span>{rt.count}</span>
                </div>
                <Icons.ChevronRight size={15} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="naukri-section">
        <div className="naukri-section-head row">
          <div>
            <h2>Latest open positions</h2>
            <p className="muted" style={{ margin: 0 }}>
              Freshly published roles across categories and work modes
            </p>
          </div>
          <button className="showcase-all-btn" onClick={() => go('jobs')}>
            See all jobs <Icons.ChevronRight size={15} />
          </button>
        </div>

        <Loading state={s}>
          {(d) =>
            d.length ? (
              <div className="jobs-grid public-jobs-grid">
                {d.slice(0, 4).map((j) => (
                  <JobCard key={j.id} j={j} publicMode />
                ))}
              </div>
            ) : (
              <Empty>No published jobs yet.</Empty>
            )
          }
        </Loading>
      </section>

      <section className="naukri-pro-banner">
        <div className="naukri-pro-left">
          <div className="naukri-pro-emblem">
            <BrandLogo size={38} />
          </div>
          <div>
            <h2>Accelerate your job search &amp; verified hiring</h2>
            <p className="muted" style={{ margin: '2px 0 12px' }}>
              Build your Jobsandraa profile, get direct recruiter invitations, or hire KYC-verified talent.
            </p>
            <div className="naukri-pro-pills">
              <button type="button" onClick={() => go('register')}>
                <Icons.FileText size={14} /> Smart Resume Profile <Icons.ChevronRight size={13} />
              </button>
              <button type="button" onClick={() => go('jobs')}>
                <Icons.Sparkles size={14} /> Skill Match Feed <Icons.ChevronRight size={13} />
              </button>
              <button type="button" onClick={() => go('services')}>
                <Icons.Building size={14} /> Employer Hiring Suite <Icons.ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
        <button type="button" className="primary naukri-pro-cta" onClick={() => go('register')}>
          Get started free
        </button>
      </section>
    </>
  );
}

function JobsBoard() {
  const { go, browseFilter, setBrowseFilter } = useContext(C);
  const [q, Q] = useState(browseFilter?.q || '');
  const [loc, L] = useState(browseFilter?.loc || '');
  const [mode, M] = useState(browseFilter?.mode || '');
  const [type, T] = useState(browseFilter?.type || '');
  const s = useData('/jobs?q=' + encodeURIComponent(q) + '&location=' + encodeURIComponent(loc));

  useEffect(() => {
    if (!browseFilter) return;
    if (browseFilter.q !== undefined) Q(browseFilter.q);
    if (browseFilter.loc !== undefined) L(browseFilter.loc);
    if (browseFilter.mode !== undefined) M(browseFilter.mode);
    if (browseFilter.type !== undefined) T(browseFilter.type);
  }, [browseFilter]);

  function clearAll() {
    Q('');
    L('');
    M('');
    T('');
    setBrowseFilter({ q: '', loc: '', mode: '', type: '' });
  }

  const appliedCount = [q, loc, mode, type].filter(Boolean).length;
  const quickRoles = [
    ['Software Jobs', { q: 'Software' }],
    ['Data Science Jobs', { q: 'Data' }],
    ['Remote Jobs', { mode: 'Remote' }],
    ['Engineering Jobs', { q: 'Engineer' }],
    ['Full-time Jobs', { type: 'Full-time' }],
    ['Internship Jobs', { type: 'Internship' }],
  ];

  return (
    <>
      <div className="naukri-jobs-chipbar">
        {quickRoles.map(([labelText, patch]) => (
          <button
            key={labelText}
            type="button"
            className="naukri-jobs-qchip"
            onClick={() => {
              if (patch.q !== undefined) Q(patch.q);
              if (patch.mode !== undefined) M(patch.mode);
              if (patch.type !== undefined) T(patch.type);
            }}
          >
            {labelText}
          </button>
        ))}
      </div>

      <div className="jobs-board naukri-jobs-3col">
        <div className="jobs-sidebar">
          <div className="line">
            <h3 style={{ margin: 0 }}>All Filters</h3>
            {appliedCount > 0 && (
              <button type="button" className="link" style={{ padding: 0, fontSize: 12.5 }} onClick={clearAll}>
                Applied ({appliedCount}) · Reset
              </button>
            )}
          </div>

          <div className="filter-group">
            <h4>Search keyword</h4>
            <input placeholder="Role, skill, company" value={q} onChange={(e) => Q(e.target.value)} style={{ width: '100%' }} />
          </div>

          <div className="filter-group">
            <h4>Location</h4>
            <input placeholder="City or region" value={loc} onChange={(e) => L(e.target.value)} style={{ width: '100%' }} />
          </div>

          <div className="filter-group">
            <h4>Work mode</h4>
            <div className="filter-pills">
              {['', 'On-site', 'Hybrid', 'Remote'].map((w) => (
                <button key={w || 'all'} type="button" className={'filter-pill ' + (mode === w ? 'active' : '')} onClick={() => M(w)}>
                  {w || 'All'}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Employment type</h4>
            <div className="filter-pills">
              {['', 'Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'].map((t) => (
                <button key={t || 'all'} type="button" className={'filter-pill ' + (type === t ? 'active' : '')} onClick={() => T(t)}>
                  {t || 'All'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ minWidth: 0 }}>
          <Loading state={s}>
            {(d) => {
              const filtered = d.filter((j) => (!mode || j.work_arrangement === mode) && (!type || j.employment_type === type));
              const companies = groupCompanies(d);
              return (
                <>
                  <div className="panel line" style={{ marginTop: 0, padding: '13px 18px' }}>
                    <strong>
                      1 - {filtered.length} {filtered.length === 1 ? 'Job' : 'Jobs'} found
                    </strong>
                    <span className="muted">Verified roles across employers</span>
                  </div>

                  {filtered.length ? (
                    <div className="jobs-stack">
                      {filtered.map((j) => (
                        <JobCard key={j.id} j={j} publicMode solo />
                      ))}
                    </div>
                  ) : (
                    <Empty>No jobs match your selected filters.</Empty>
                  )}

                  <div className="naukri-feed-cta">
                    <div>
                      <strong>Make the most out of Jobsandraa by registering for free!</strong>
                      <div className="naukri-feed-checks">
                        <span>
                          <Icons.Check size={13} /> Personalised job recommendations
                        </span>
                        <span>
                          <Icons.Check size={13} /> Real-time application updates
                        </span>
                        <span>
                          <Icons.Check size={13} /> Direct recruiter invitations
                        </span>
                      </div>
                    </div>
                    <button type="button" className="naukri-coral-btn" onClick={() => go('register')}>
                      Register for free
                    </button>
                  </div>

                  {companies.length > 0 && (
                    <div className="naukri-mob-featured-note">
                      <span className="muted">{companies.length} KYC-verified hiring companies active now</span>
                    </div>
                  )}
                </>
              );
            }}
          </Loading>
        </div>

        <aside className="naukri-jobs-right">
          <Loading state={s}>
            {(d) => {
              const featured = groupCompanies(d).slice(0, 4);
              return (
                <>
                  {featured.length > 0 && (
                    <div className="panel naukri-side-card" style={{ marginTop: 0 }}>
                      <h4 style={{ margin: '0 0 10px', fontSize: 14 }}>See jobs in Featured Companies</h4>
                      <div className="naukri-side-logos">
                        {featured.map((c) => (
                          <button
                            key={c.name}
                            type="button"
                            className="naukri-side-logo-tile"
                            onClick={() => Q(c.name)}
                            title={c.name}
                          >
                            <div className={`companyicon ${iconColor(c.name)}`} style={{ width: 30, height: 30, fontSize: 13 }}>
                              {c.name[0].toUpperCase()}
                            </div>
                            <span>{c.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="panel naukri-side-card">
                    <span className="pill-highlight" style={{ marginBottom: 8 }}>
                      BOOST PROFILE
                    </span>
                    <h4 style={{ margin: '0 0 6px', fontSize: 14.5 }}>Increase recruiter visibility</h4>
                    <p className="muted" style={{ fontSize: 12.5, marginBottom: 12 }}>
                      Add your key skills, uploaded resume, and work preferences to rank higher in recruiter searches.
                    </p>
                    <button type="button" className="link" style={{ padding: 0, fontSize: 13 }} onClick={() => go('register')}>
                      Get started free <Icons.ChevronRight size={14} />
                    </button>
                  </div>
                </>
              );
            }}
          </Loading>
        </aside>
      </div>
    </>
  );
}

function CompaniesPage() {
  const { go, setBrowseFilter } = useContext(C);
  const [q, Q] = useState('');
  const [cat, Cat] = useState('');
  const [selected, setSelected] = useState('');
  const [tab, setTab] = useState('overview');
  const s = useData('/jobs');

  return (
    <Page title="Top companies hiring now" sub="Explore KYC-verified organizations actively recruiting across roles and locations.">
      <Loading state={s}>
        {(d) => {
          const allCompanies = groupCompanies(d);
          const categories = [...new Set(allCompanies.map((c) => c.category).filter(Boolean))];
          const companies = allCompanies.filter(
            (c) =>
              (!cat || c.category === cat) &&
              [c.name, c.category, ...c.locations, ...c.titles, ...c.skills]
                .join(' ')
                .toLowerCase()
                .includes(q.trim().toLowerCase())
          );

          const activeComp = selected ? allCompanies.find((c) => c.name === selected) : null;
          if (activeComp) {
            const compJobs = arr(d).filter((j) => (j.company || 'Employer') === activeComp.name);
            return (
              <div className="naukri-comp-profile">
                <button type="button" className="link" style={{ padding: '4px 0', marginBottom: 10 }} onClick={() => setSelected('')}>
                  ← Back to all companies
                </button>
                <div className="naukri-comp-cover">
                  <div>
                    <h2>Discover opportunities at {activeComp.name}.</h2>
                    <span>Managed by KYC-verified employer</span>
                  </div>
                </div>
                <div className="naukri-comp-headcard">
                  <div className="naukri-comp-headrow">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
                      <div className={`companyicon ${iconColor(activeComp.name)}`} style={{ width: 64, height: 64, fontSize: 26 }}>
                        {activeComp.name[0].toUpperCase()}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h2 style={{ margin: '0 0 4px', fontSize: 22 }}>{activeComp.name}</h2>
                        <span className="naukri-comp-rating">
                          <span className="star">★</span> KYC Verified · {activeComp.count} active {activeComp.count === 1 ? 'opening' : 'openings'}
                        </span>
                        <div className="naukri-comp-tags">
                          <span>{activeComp.category}</span>
                          {activeComp.locations.map((l) => (
                            <span key={l}>{l}</span>
                          ))}
                          {activeComp.modes.map((m) => (
                            <span key={m}>{m}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="primary"
                      onClick={() => {
                        setBrowseFilter({ q: activeComp.name, loc: '', mode: '', type: '' });
                        go('jobs');
                      }}
                    >
                      View all jobs
                    </button>
                  </div>

                  <div className="naukri-tabs" style={{ marginTop: 18 }}>
                    <button type="button" className={'naukri-tab ' + (tab === 'overview' ? 'active' : '')} onClick={() => setTab('overview')}>
                      Overview
                    </button>
                    <button type="button" className={'naukri-tab ' + (tab === 'jobs' ? 'active' : '')} onClick={() => setTab('jobs')}>
                      Jobs ({compJobs.length})
                    </button>
                  </div>

                  <div style={{ marginTop: 18 }}>
                    {tab === 'overview' ? (
                      <div className="naukri-comp-depts">
                        <h3>Roles hiring at {activeComp.name}</h3>
                        <div className="naukri-dept-grid">
                          {activeComp.titles.map((t) => (
                            <button
                              key={t}
                              type="button"
                              className="naukri-dept-box"
                              onClick={() => {
                                setBrowseFilter({ q: t, loc: '', mode: '', type: '' });
                                go('jobs');
                              }}
                            >
                              <strong>{t}</strong>
                              <span>Explore opening ›</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    <h3 style={{ margin: '18px 0 12px', fontSize: 16 }}>
                      {compJobs.length} Job {compJobs.length === 1 ? 'opening' : 'openings'} at {activeComp.name}
                    </h3>
                    <div className="jobs-stack">
                      {compJobs.map((j) => (
                        <JobCard key={j.id} j={j} publicMode solo />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <>
              <div className="naukri-comp-topband">
                <button type="button" className={'naukri-col-tile ' + (!cat ? 'active' : '')} onClick={() => Cat('')}>
                  <strong>All Companies</strong>
                  <span>{allCompanies.length} Verified ›</span>
                </button>
                {categories.map((cName) => {
                  const cnt = allCompanies.filter((x) => x.category === cName).length;
                  return (
                    <button
                      key={cName}
                      type="button"
                      className={'naukri-col-tile ' + (cat === cName ? 'active' : '')}
                      onClick={() => Cat(cat === cName ? '' : cName)}
                    >
                      <strong>{cName}</strong>
                      <span>
                        {cnt} {cnt === 1 ? 'Company' : 'Companies'} ›
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="naukri-comp-board">
                <aside className="jobs-sidebar">
                  <div className="line">
                    <h3 style={{ margin: 0 }}>All Filters</h3>
                    {(q || cat) && (
                      <button
                        type="button"
                        className="link"
                        style={{ padding: 0, fontSize: 12.5 }}
                        onClick={() => {
                          Q('');
                          Cat('');
                        }}
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="filter-group">
                    <h4>Company or city</h4>
                    <input
                      placeholder="Search company, role, skill, city"
                      value={q}
                      onChange={(e) => Q(e.target.value)}
                      style={{ width: '100%' }}
                    />
                  </div>

                  {categories.length > 0 && (
                    <div className="filter-group">
                      <h4>Industry</h4>
                      <div className="filter-pills">
                        <button type="button" className={'filter-pill ' + (!cat ? 'active' : '')} onClick={() => Cat('')}>
                          All ({allCompanies.length})
                        </button>
                        {categories.map((cName) => (
                          <button
                            key={cName}
                            type="button"
                            className={'filter-pill ' + (cat === cName ? 'active' : '')}
                            onClick={() => Cat(cat === cName ? '' : cName)}
                          >
                            {cName}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </aside>

                <div style={{ minWidth: 0 }}>
                  <div style={{ marginBottom: 12, fontSize: 13.5, fontWeight: 700, color: 'var(--ink-strong)' }}>
                    Showing {companies.length} verified {companies.length === 1 ? 'company' : 'companies'}
                  </div>

                  {companies.length ? (
                    <div className="naukri-dir-grid">
                      {companies.map((c) => (
                        <button type="button" className="naukri-dir-comp" key={c.name} onClick={() => setSelected(c.name)}>
                          <div className={`companyicon ${iconColor(c.name)}`} style={{ width: 44, height: 44, fontSize: 18 }}>
                            {c.name[0].toUpperCase()}
                          </div>
                          <div className="naukri-dir-body">
                            <strong>{c.name}</strong>
                            <span className="naukri-comp-rating">
                              <span className="star">★</span> KYC Verified · {c.count} open {c.count === 1 ? 'role' : 'roles'}
                            </span>
                            <div className="naukri-dir-tags">
                              <span>{c.category}</span>
                              {c.locations[0] && <span>{c.locations[0]}</span>}
                            </div>
                          </div>
                          <Icons.ChevronRight size={17} />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <Empty>No matching hiring companies found.</Empty>
                  )}

                  <div className="naukri-comp-reg-strip">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span className="teal-badge">
                        <Icons.Briefcase size={18} />
                      </span>
                      <span>
                        Create your job profile for free on Jobsandraa to explore top verified jobs and apply with one click.
                      </span>
                    </div>
                    <button type="button" className="naukri-coral-btn" onClick={() => go('register')}>
                      Register now
                    </button>
                  </div>
                </div>
              </div>
            </>
          );
        }}
      </Loading>
    </Page>
  );
}

function ServicesPage() {
  const { go } = useContext(C);
  return (
    <Page title="Career & hiring services" sub="Tools built for modern job seekers and KYC-verified recruitment teams.">
      <section className="naukri-360-hero">
        <div>
          <span className="naukri-360-kicker">ELEVATE YOUR CAREER</span>
          <h2>Unlock Smart Profile, Skill Insights &amp; Verified Hiring</h2>
          <p>Stand out to verified recruiters or build your organization&apos;s hiring pipeline with zero clutter.</p>
        </div>
        <button type="button" className="naukri-gold-cta" onClick={() => go('register')}>
          Get started free
        </button>
      </section>

      <div className="naukri-360-tools">
        {[
          ['Smart Profile', 'Structure resume & skills', Icons.FileText, 'cat-amber', () => go('login')],
          ['Profile Performance', 'Track recruiter views', Icons.TrendingUp, 'cat-blue', () => go('login')],
          ['Matched Jobs', 'Explore curated roles', Icons.Briefcase, 'cat-indigo', () => go('jobs')],
          ['Employer Suite', 'Verify KYC & post jobs', Icons.Building, 'cat-emerald', () => go('register')],
        ].map(([titleText, subText, ToolIcon, tone, action]) => (
          <button key={titleText} type="button" className="naukri-360-tool" onClick={action}>
            <span className={`category-pill-icon ${tone}`}>
              <ToolIcon size={19} />
            </span>
            <strong>{titleText}</strong>
            <span>{subText}</span>
          </button>
        ))}
      </div>

      <div className="naukri-360-rows">
        <div className="naukri-360-row cream">
          <div className="naukri-360-row-copy">
            <span className="pill-highlight">For Job Seekers</span>
            <h3>Build a career-ready professional profile in minutes</h3>
            <p>Showcase employment timelines, IT skills, certifications, video profiles, OneDrive resumes, and career preferences.</p>
          </div>
          <button type="button" className="primary" onClick={() => go('login')}>
            Build profile
          </button>
        </div>

        <div className="naukri-360-row lavender">
          <div className="naukri-360-row-copy">
            <span className="pill-highlight">Analytics &amp; Invites</span>
            <h3>Track profile views, reactions &amp; direct HR invitations</h3>
            <p>See live recruiter interactions alongside opt-in privacy controls that keep personal details protected.</p>
          </div>
          <button type="button" className="primary" onClick={() => go('login')}>
            View insights
          </button>
        </div>

        <div className="naukri-360-row sky">
          <div className="naukri-360-row-copy">
            <span className="pill-highlight">For Employers &amp; HR</span>
            <h3>Custom application forms &amp; verified HR team pipelines</h3>
            <p>Verify company KYC fast, attach up to 30 custom screening prompts per role, invite candidates, and manage HR recruiters.</p>
          </div>
          <button type="button" className="primary" onClick={() => go('register')}>
            Register company
          </button>
        </div>
      </div>
    </Page>
  );
}

const companyFields = ['name', 'website', 'industry', ['address', 'textarea'], 'registration_number', 'gstin', 'pan', ['description', 'textarea'], 'contact_name', 'contact_phone'];
const jobFields = [
  ['title', 'text', null, true],
  ['category', 'text', null, true],
  'industry',
  'location',
  ['employment_type', 'text', ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance']],
  ['work_arrangement', 'text', ['On-site', 'Hybrid', 'Remote']],
  ['salary_min', 'number'],
  ['salary_max', 'number'],
  ['salary_unit', 'text', ['per_year', 'per_month', 'per_hour']],
  ['experience_min', 'number'],
  ['experience_max', 'number'],
  'skills',
  ['description', 'textarea', null, true],
  ['vacancies', 'number'],
  ['status', 'text', ['published', 'draft', 'closed']],
];
const jobDefault = {
  title: '',
  category: '',
  industry: '',
  location: '',
  employment_type: 'Full-time',
  work_arrangement: 'On-site',
  salary_min: 0,
  salary_max: 0,
  salary_unit: 'per_year',
  experience_min: 0,
  experience_max: 50,
  skills: [],
  description: '',
  vacancies: 1,
  status: 'published',
};

function pick(v, fields) {
  return Object.fromEntries(
    fields
      .map((f) => (typeof f === 'string' ? f : f[0]))
      .filter((k) => v[k] !== undefined)
      .map((k) => [k, k === 'skills' ? arr(v[k]).map((x) => x.trim()).filter(Boolean) : v[k]])
  );
}

function Editor({ initial, fields, save, text = 'Save changes', header = null }) {
  const [v, V] = useState(initial);
  const [busy, B] = useState(false);
  const { toast } = useContext(C);
  return (
    <form
      className="panel"
      style={header ? { marginTop: 0 } : undefined}
      onSubmit={async (e) => {
        e.preventDefault();
        B(true);
        try {
          await save(pick(v, fields));
          toast('Changes saved');
        } catch (err) {
          toast(err.message, true);
        } finally {
          B(false);
        }
      }}
    >
      {header}
      <FormFields fields={fields} values={v} set={V} />
      <button className="dark-cta" disabled={busy}>
        {busy ? 'Saving…' : text}
      </button>
    </form>
  );
}

function Documents({ kinds }) {
  const s = useData('/documents');
  const [kind, K] = useState(kinds[0]);
  const [file, F] = useState(null);
  const { toast } = useContext(C);
  return (
    <div className="panel">
      <h2>Documents & media</h2>
      <p className="muted">Files are stored privately in OneDrive. Maximum size is configured by your administrator.</p>
      <div className="filter">
        <select value={kind} onChange={(e) => K(e.target.value)}>
          {kinds.map((k) => (
            <option key={k} value={k}>
              {label(k)}
            </option>
          ))}
        </select>
        <input type="file" onChange={(e) => F(e.target.files[0])} />
        <Action
          run={async () => {
            if (!file) throw Error('Choose a file');
            const f = new FormData();
            f.append('kind', kind);
            f.append('file', file);
            await api('/documents', 'POST', f);
            toast('Uploaded to OneDrive');
            s.reload();
          }}
        >
          <Icons.Upload size={15} /> Upload
        </Action>
      </div>
      <Loading state={s}>
        {(d) =>
          d
            .filter((x) => kinds.includes(x.kind))
            .map((x) => (
              <div className="line" key={x.id}>
                <div>
                  {['profile_image', 'company_logo'].includes(x.kind) && (
                    <img className="media-preview" src={'/api/documents/' + x.id + '/download?preview=true'} alt={x.filename} />
                  )}
                  {x.kind === 'profile_video' && (
                    <video className="media-preview" controls preload="none" src={'/api/documents/' + x.id + '/download?preview=true'} />
                  )}
                  <strong>{x.filename}</strong>
                  <p className="muted">
                    {label(x.kind)} · {Math.ceil(x.size / 1024)} KB
                  </p>
                </div>
                <a className="secondary" href={'/api/documents/' + x.id + '/download'}>
                  <Icons.Download size={14} /> Download
                </a>
              </div>
            ))
        }
      </Loading>
    </div>
  );
}

function Profile() {
  const s = useData('/candidate/profile');
  const docs = useData('/documents');
  const { toast } = useContext(C);
  return (
    <Page title="My profile" sub="Build your professional identity and improve job recommendations.">
      <Loading state={s}>
        {(d) => (
          <Loading state={docs}>
            {(files) => <CandidateProfile initial={d} api={api} docs={files} refreshDocs={docs.reload} toast={toast} />}
          </Loading>
        )}
      </Loading>
    </Page>
  );
}

function SavedJobs() {
  const s = useData('/candidate/saved');
  const applications = useData('/candidate/applied');
  const { go } = useContext(C);
  return (
    <Page title="Saved jobs" sub="Keep track of opportunities you want to revisit and compare.">
      <Loading state={s}>
        {(d) => (
          <Loading state={applications}>
            {(appliedJobs) =>
              d.length ? (
                <>
                  <div className="showcase-band" style={{ marginTop: 0, marginBottom: 18 }}>
                    <div className="showcase-header" style={{ marginBottom: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <span className="teal-badge">
                          <Icons.Bookmark size={20} />
                        </span>
                        <div>
                          <h2 style={{ marginBottom: 2 }}>
                            {d.length} Saved {d.length === 1 ? 'Opportunity' : 'Opportunities'}
                          </h2>
                          <p>Review requirements and apply before positions close.</p>
                        </div>
                      </div>
                      <button className="dark-cta" onClick={() => go('jobs')}>
                        Explore more jobs
                      </button>
                    </div>
                  </div>
                  <div className={`jobs-grid ${d.length === 1 ? 'single-wide' : ''}`}>
                    {d.map((j) => {
                      const application = appliedJobs.find((a) => String(a.job?.id) === String(j.id));
                      return (
                        <div key={j.id} className="saved-job-slot">
                          {!j.available && <span className="tag tag--danger">No longer available</span>}
                          <JobCard
                            j={j}
                            saved={d.map((x) => x.id)}
                            application={application}
                            refresh={() => {
                              s.reload();
                              applications.reload();
                            }}
                            solo={d.length === 1}
                          />
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="showcase-band" style={{ textAlign: 'center', marginTop: 0 }}>
                  <div style={{ display: 'inline-flex', marginBottom: 12 }}>
                    <span className="teal-badge">
                      <Icons.Bookmark size={20} />
                    </span>
                  </div>
                  <h2 style={{ marginBottom: 6 }}>No saved jobs yet</h2>
                  <p className="muted" style={{ maxWidth: 420, margin: '0 auto 16px' }}>
                    Bookmark interesting roles while browsing so you can review details and apply later.
                  </p>
                  <button className="dark-cta" onClick={() => go('jobs')}>
                    Discover open roles
                  </button>
                </div>
              )
            }
          </Loading>
        )}
      </Loading>
    </Page>
  );
}

const applicationStages = [
  ['submitted', 'Submitted'],
  ['reviewed', 'Reviewed'],
  ['shortlisted', 'Shortlisted'],
  ['interview', 'Interview'],
  ['offered', 'Offer / Hired'],
];

function stageIndex(status) {
  if (status === 'hired' || status === 'offered') return 4;
  return applicationStages.findIndex(([k]) => k === status);
}

function Applied() {
  const s = useData('/candidate/applied');
  const { go } = useContext(C);
  return (
    <Page title="Applied jobs" sub="Track the real-time hiring progress of every application.">
      <Loading state={s}>
        {(d) => {
          const active = d.filter((a) => ['reviewed', 'shortlisted', 'interview'].includes(a.status)).length;
          const offers = d.filter((a) => ['offered', 'hired'].includes(a.status)).length;
          return d.length ? (
            <>
              <section className="showcase-band" style={{ marginTop: 0, marginBottom: 18 }}>
                <div className="showcase-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <GlassCluster className="showcase-art" />
                    <div>
                      <h2>Application Pipeline</h2>
                      <p>Live hiring status synced directly from employer review boards.</p>
                    </div>
                  </div>
                  <span className="pill-highlight">Live Tracking</span>
                </div>
                <div className="billing-summary" style={{ margin: 0 }}>
                  <div className="billing-stat-card">
                    <small>Total applied</small>
                    <h2>{d.length}</h2>
                  </div>
                  <div className="billing-stat-card">
                    <small>In review / interview</small>
                    <h2 style={{ color: 'var(--brand)' }}>{active}</h2>
                  </div>
                  <div className="billing-stat-card">
                    <small>Offers / hired</small>
                    <h2 style={{ color: '#15803d' }}>{offers}</h2>
                  </div>
                </div>
              </section>

              <div className="applied-jobs-grid">
                {d.map((a) => {
                  const idx = stageIndex(a.status);
                  const rejected = a.status === 'rejected';
                  return (
                    <article className="panel applied-job-card" key={a.id}>
                      <div className="applied-job-head">
                        <div className="applied-job-identity">
                          <div className={`companyicon ${iconColor(a.job.company)}`}>{(a.job.company || 'J')[0].toUpperCase()}</div>
                          <div className="applied-job-title">
                            <h3>{a.job.title}</h3>
                            <p>{a.job.company} · Applied {date(a.created_at)}</p>
                          </div>
                        </div>
                        <Tag>{a.status}</Tag>
                      </div>

                      {a.note && <div className="quote-note">{a.note}</div>}

                      {!rejected && (
                        <div className="pipeline-stepper" aria-label="Application status pipeline">
                          {applicationStages.map(([key, labelText], stepIdx) => (
                            <div
                              key={key}
                              className={'pipeline-step ' + (stepIdx < idx ? 'done' : stepIdx === idx ? 'current' : '')}
                            >
                              <div className="pipeline-node">
                                {stepIdx < idx ? <Icons.Check size={13} /> : stepIdx + 1}
                              </div>
                              <span>{labelText}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {a.form_snapshot?.length > 0 && (
                        <details className="applied-answers">
                          <summary>Submitted form answers</summary>
                          <AnswerList a={a} />
                        </details>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="showcase-band" style={{ textAlign: 'center', marginTop: 0 }}>
              <div style={{ display: 'inline-flex', marginBottom: 12 }}>
                <span className="teal-badge">
                  <Icons.Send size={20} />
                </span>
              </div>
              <h2 style={{ marginBottom: 6 }}>No applications submitted yet</h2>
              <p className="muted" style={{ maxWidth: 430, margin: '0 auto 16px' }}>
                Explore curated roles matching your skills and submit your first application in seconds.
              </p>
              <button className="dark-cta" onClick={() => go('jobs')}>
                Browse recommended jobs
              </button>
            </div>
          );
        }}
      </Loading>
    </Page>
  );
}

function Invitations({ company = false }) {
  const { go } = useContext(C);
  const s = useData(company ? '/company/invitations' : '/candidate/invitations');
  return (
    <Page title="Invitations" sub={company ? 'Track invitations sent to candidates.' : 'Direct outreach from hiring teams interested in your profile.'}>
      <Loading state={s}>
        {(d) => {
          const pending = d.filter((i) => i.status === 'pending').length;
          const accepted = d.filter((i) => i.status === 'accepted').length;
          return d.length ? (
            <>
              <section className="showcase-band" style={{ marginTop: 0, marginBottom: 18 }}>
                <div className="showcase-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <GlassCluster className="showcase-art" />
                    <div>
                      <h2>{company ? 'Outreach Tracker' : 'Recruiter Invitations'}</h2>
                      <p>
                        {company
                          ? 'Monitor candidate responses to your direct job invitations.'
                          : 'Respond quickly to showcase your availability to recruiters.'}
                      </p>
                    </div>
                  </div>
                  <span className="pill-highlight">{pending ? `${pending} Pending` : 'Up to date'}</span>
                </div>
                <div className="billing-summary" style={{ margin: 0 }}>
                  <div className="billing-stat-card">
                    <small>Total invitations</small>
                    <h2>{d.length}</h2>
                  </div>
                  <div className="billing-stat-card">
                    <small>Pending response</small>
                    <h2 style={{ color: '#b45309' }}>{pending}</h2>
                  </div>
                  <div className="billing-stat-card">
                    <small>Accepted</small>
                    <h2 style={{ color: '#15803d' }}>{accepted}</h2>
                  </div>
                </div>
              </section>

              {d.map((i) => (
                <div className="panel" key={i.id}>
                  <div className="line">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div className={`companyicon ${iconColor(company ? i.candidate_name : i.company)}`}>
                        {((company ? i.candidate_name : i.company) || 'J')[0].toUpperCase()}
                      </div>
                      <div>
                        <h3 style={{ margin: 0 }}>{i.job.title}</h3>
                        <p style={{ margin: 0 }}>{company ? i.candidate_name : i.company}</p>
                      </div>
                    </div>
                    <Tag>{i.status}</Tag>
                  </div>
                  {i.message && <div className="quote-note">{i.message}</div>}
                  <div className="actions">
                    {!company && i.job?.id && i.status !== 'declined' && (
                      <button className="dark-cta" onClick={() => go('job/' + i.job.id)}>
                        View job & apply
                      </button>
                    )}
                    {!company &&
                      i.status === 'pending' &&
                      ['accepted', 'declined'].map((status) => (
                        <Action
                          key={status}
                          kind={status === 'accepted' ? 'primary' : 'secondary'}
                          run={async () => {
                            await api('/candidate/invitations/' + i.id, 'PATCH', { status });
                            s.reload();
                          }}
                        >
                          {label(status)}
                        </Action>
                      ))}
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="showcase-band" style={{ textAlign: 'center', marginTop: 0 }}>
              <div style={{ display: 'inline-flex', marginBottom: 12 }}>
                <span className="teal-badge">
                  <Icons.Mail size={20} />
                </span>
              </div>
              <h2 style={{ marginBottom: 6 }}>No invitations yet</h2>
              <p className="muted" style={{ maxWidth: 440, margin: '0 auto 16px' }}>
                {company
                  ? 'Search candidates and send direct invitations to your published job posts.'
                  : 'Complete your skills, resume, and career preferences to attract direct recruiter invitations.'}
              </p>
              <button className="dark-cta" onClick={() => go(company ? 'candidates' : 'profile')}>
                {company ? 'Find candidates' : 'Boost my profile'}
              </button>
            </div>
          );
        }}
      </Loading>
    </Page>
  );
}

function ActivityGauge({ score }) {
  const level = score >= 10 ? 'HIGH' : score >= 3 ? 'MEDIUM' : 'LOW';
  const color = score >= 10 ? '#16a34a' : score >= 3 ? '#f59e0b' : '#94a3b8';
  const ratio = Math.min(1, Math.max(0.18, score / 12));
  const arcLen = 157;
  return (
    <div className="gauge-wrap">
      <svg width="160" height="92" viewBox="0 0 160 92" aria-label={`Activity level ${level}`}>
        <path d="M 20 82 A 60 60 0 0 1 140 82" fill="none" stroke="#e2e8f0" strokeWidth="12" strokeLinecap="round" />
        <path
          d="M 20 82 A 60 60 0 0 1 140 82"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${arcLen * ratio} ${arcLen}`}
        />
        <text x="80" y="74" textAnchor="middle" fill={color} fontSize="14" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
          {level}
        </text>
      </svg>
      <p className="muted" style={{ margin: '4px 0 0' }}>
        Higher profile activity helps recruiters discover your profile faster.
      </p>
    </div>
  );
}

function Performance() {
  const s = useData('/candidate/performance');
  const { go } = useContext(C);
  return (
    <Page title="Profile performance" sub="Summary of how your profile performed in recruiter searches and actions.">
      <Loading state={s}>
        {(d) => {
          const totalScore = (d.views || 0) + (d.reactions || 0) * 2 + (d.companies || 0);
          return (
            <div className="perf-grid">
              <div>
                <div className="panel" style={{ marginTop: 0 }}>
                  <div className="line" style={{ marginBottom: 14 }}>
                    <span className="muted">Performance summary</span>
                    <span className="tag tag--info">Live metrics</span>
                  </div>
                  <div className="perf-hero-metrics">
                    <div className="perf-metric">
                      <strong>{d.views}</strong>
                      <span>Profile views</span>
                    </div>
                    <div className="perf-metric">
                      <strong>{d.reactions}</strong>
                      <span>Recruiter reactions</span>
                    </div>
                    <div className="perf-metric">
                      <strong>{d.companies}</strong>
                      <span>Unique companies</span>
                    </div>
                  </div>
                </div>

                <div className="panel">
                  <h2>Recent recruiter activity</h2>
                  {d.events.length ? (
                    d.events.map((e) => (
                      <div className="line" key={e.id}>
                        <strong>
                          {e.company} · {label(e.kind)}
                        </strong>
                        <span className="muted">{date(e.created_at)}</span>
                      </div>
                    ))
                  ) : (
                    <Empty>No recruiter activity yet. Keep your skills and resume updated to appear in more searches.</Empty>
                  )}
                </div>
              </div>

              <div>
                <div className="panel" style={{ marginTop: 0 }}>
                  <h2 style={{ marginBottom: 4 }}>Activity level</h2>
                  <ActivityGauge score={totalScore} />

                  <h3 style={{ marginTop: 18, marginBottom: 8 }}>Tips to improve visibility</h3>
                  <div className="tip-row">
                    <Icons.CheckCircle size={16} className="ic" />
                    <div>
                      <strong style={{ fontSize: 13 }}>Keep your key skills & headline fresh</strong>
                      <p className="muted" style={{ margin: '2px 0 4px' }}>
                        Updated profiles rank higher in recruiter keyword searches.
                      </p>
                      <button className="link" style={{ padding: 0, fontSize: 12.5 }} onClick={() => go('profile')}>
                        Update profile now
                      </button>
                    </div>
                  </div>
                  <div className="tip-row">
                    <Icons.CheckCircle size={16} className="ic" />
                    <div>
                      <strong style={{ fontSize: 13 }}>Respond to recruiter invitations</strong>
                      <p className="muted" style={{ margin: '2px 0 4px' }}>
                        Quick responses signal active availability to hiring teams.
                      </p>
                      <button className="link" style={{ padding: 0, fontSize: 12.5 }} onClick={() => go('invitations')}>
                        Check invitations
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }}
      </Loading>
    </Page>
  );
}

function Notifications() {
  const s = useData('/notifications');
  const { go } = useContext(C);
  return (
    <Page
      title="Notifications"
      sub="Stay updated on application progress, invitations, and account alerts."
      right={
        <Action
          kind="dark-cta"
          run={async () => {
            await api('/notifications/read', 'POST');
            s.reload();
          }}
        >
          <Icons.CheckCircle size={15} /> Mark all as read
        </Action>
      }
    >
      <Loading state={s}>
        {(d) => {
          const unread = d.filter((n) => !n.read).length;
          return (
            <>
              <div className="showcase-band" style={{ marginTop: 0, marginBottom: 18 }}>
                <div className="showcase-header" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span className="teal-badge">
                      <Icons.Bell size={20} />
                    </span>
                    <div>
                      <h2 style={{ marginBottom: 2 }}>Activity Inbox</h2>
                      <p>
                        {d.length} total notifications · {unread} unread
                      </p>
                    </div>
                  </div>
                  <span className={'tag ' + (unread ? 'tag--warning' : 'tag--success')}>
                    {unread ? `${unread} Unread` : 'All caught up'}
                  </span>
                </div>
              </div>

              {d.length ? (
                d.map((n) => (
                  <div className={'panel notice ' + (!n.read ? 'unread' : '')} key={n.id}>
                    <div className="line">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className={'teal-badge ' + (n.read ? 'soft' : '')} style={{ width: 32, height: 32, borderRadius: 9 }}>
                          <Icons.Bell size={15} />
                        </span>
                        <div>
                          <strong style={{ display: 'block' }}>{n.title}</strong>
                          <span className="muted">{date(n.created_at)}</span>
                        </div>
                      </div>
                      <div className="actions" style={{ margin: 0 }}>
                        {!n.read && <span className="pill-highlight">New</span>}
                        <button className="dark-cta" style={{ padding: '7px 13px', fontSize: 12.5 }} onClick={() => go(n.link)}>
                          Open <Icons.ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                    <p style={{ marginTop: 10, marginBottom: 0 }}>{n.message}</p>
                  </div>
                ))
              ) : (
                <Empty>No notifications yet. Recruiter actions and application updates will appear here.</Empty>
              )}
            </>
          );
        }}
      </Loading>
    </Page>
  );
}

function CompanyProfile() {
  const s = useData('/company/profile');
  return (
    <Page title="Company registration & KYC" sub="Submit your company information and proof of registration for manual verification.">
      <Loading state={s}>
        {(d) => (
          <>
            <div className="panel line">
              <div>
                <strong>Approval status</strong>
                <p style={{ margin: '4px 0 0' }}>{d.review_note || 'Pending review or ready to submit.'}</p>
              </div>
              <Tag>{d.status}</Tag>
            </div>
            <Editor
              key={d.updated_at || d.status}
              initial={d}
              fields={companyFields}
              save={async (v) => {
                await api('/company/profile', 'PUT', v);
                s.reload();
              }}
            />
            <Documents kinds={['company_kyc', 'company_logo']} />
            <div className="actions">
              <Action
                kind="dark-cta"
                run={async () => {
                  await api('/company/submit', 'POST');
                  s.reload();
                }}
              >
                <Icons.ShieldCheck size={16} /> Submit for approval
              </Action>
            </div>
          </>
        )}
      </Loading>
    </Page>
  );
}

const questionTypes = ['text', 'textarea', 'number', 'select', 'yes_no', 'date'];
function newQuestion() {
  return {
    id: globalThis.crypto?.randomUUID?.() || 'q_' + Date.now() + '_' + Math.random().toString(36).slice(2),
    label: '',
    type: 'text',
    required: false,
    options: [],
    optionText: '',
  };
}

function FormBuilder({ questions, setQuestions }) {
  function update(i, patch) {
    setQuestions((q) => q.map((x, n) => (n === i ? { ...x, ...patch } : x)));
  }
  return (
    <div className="form-section">
      <div className="line">
        <div>
          <h2>Custom application form</h2>
          <p className="muted">Add screening questions that candidates must complete when applying. Existing submitted answers remain unchanged.</p>
        </div>
        <button type="button" className="secondary" disabled={questions.length >= 30} onClick={() => setQuestions((q) => [...q, newQuestion()])}>
          <Icons.Plus size={14} /> Add question
        </button>
      </div>
      {questions.map((q, i) => (
        <div className="question-editor" key={q.id}>
          <div className="line">
            <strong>Question {i + 1}</strong>
            <button type="button" className="link" onClick={() => setQuestions((list) => list.filter((_, n) => n !== i))}>
              Remove
            </button>
          </div>
          <label className="field">
            <span>Question label</span>
            <input required maxLength={250} value={q.label} onChange={(e) => update(i, { label: e.target.value })} />
          </label>
          <Field name="answer_type" options={questionTypes} value={q.type} onChange={(v) => update(i, { type: v })} />
          {q.type === 'select' && (
            <label className="field">
              <span>Options (one per line, at least two)</span>
              <textarea required value={q.optionText ?? arr(q.options).join('\n')} onChange={(e) => update(i, { optionText: e.target.value })} />
            </label>
          )}
          <Field name="required" type="checkbox" value={q.required} onChange={(v) => update(i, { required: v })} />
        </div>
      ))}
      {!questions.length && <p className="muted">No additional questions. Candidates will submit their profile and resume only.</p>}
    </div>
  );
}

function JobEditor({ job, save, cancel }) {
  const [v, V] = useState(job);
  const [questions, Q] = useState(arr(job.application_form));
  const [busy, B] = useState(false);
  const { toast } = useContext(C);
  return (
    <form
      className="panel"
      onSubmit={async (e) => {
        e.preventDefault();
        B(true);
        try {
          const application_form = questions.map((q) => ({
            id: q.id,
            label: q.label.trim(),
            type: q.type,
            required: !!q.required,
            options: q.type === 'select' ? (q.optionText ?? arr(q.options).join('\n')).split('\n').map((x) => x.trim()).filter(Boolean) : [],
          }));
          await save({ ...pick(v, jobFields), application_form });
          toast('Job saved');
        } catch (err) {
          toast(err.message, true);
        } finally {
          B(false);
        }
      }}
    >
      <FormFields fields={jobFields} values={v} set={V} />
      <FormBuilder questions={questions} setQuestions={Q} />
      <div className="actions">
        <button className="primary" disabled={busy}>
          {busy ? 'Saving…' : job.id ? 'Update job' : 'Create job'}
        </button>
        <button type="button" className="secondary" onClick={cancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ManageJobs({ admin = false }) {
  const s = useData(admin ? '/admin/jobs' : '/company/jobs');
  const [edit, E] = useState(null);
  const [share, S] = useState('');
  const { toast, go } = useContext(C);
  return (
    <Page
      title={admin ? 'All jobs' : 'Manage jobs'}
      sub="Post, update and manage recruitment opportunities."
      right={
        !admin && (
          <>
            <button className="secondary" onClick={() => go('billing')}>
              Check posting credits
            </button>
            <button className="primary" onClick={() => E({ ...jobDefault, application_form: [] })}>
              <Icons.Plus size={15} /> Post a job
            </button>
          </>
        )
      }
    >
      {edit && (
        <JobEditor
          key={edit.id || 'new'}
          job={edit}
          cancel={() => E(null)}
          save={async (v) => {
            await api('/company/jobs' + (edit.id ? '/' + edit.id : ''), edit.id ? 'PUT' : 'POST', v);
            E(null);
            s.reload();
          }}
        />
      )}
      <Loading state={s}>
        {(d) =>
          d.length ? (
            d.map((j) => (
              <div className="panel" key={j.id}>
                <div className="line">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div className={`companyicon ${iconColor(j.company)}`}>{(j.company || 'J')[0].toUpperCase()}</div>
                    <div>
                      <h3 style={{ margin: 0 }}>{j.title}</h3>
                      <p style={{ margin: 0 }}>
                        {j.company} · {j.location || 'Remote'} · {arr(j.application_form).length} custom questions
                      </p>
                    </div>
                  </div>
                  <Tag>{j.status}</Tag>
                </div>
                <div className="actions">
                  {admin ? (
                    <Action
                      kind="secondary"
                      run={async () => {
                        await api('/admin/jobs/' + j.id, 'PATCH', { status: j.status === 'closed' ? 'published' : 'closed' });
                        s.reload();
                      }}
                    >
                      {j.status === 'closed' ? 'Reopen' : 'Close job'}
                    </Action>
                  ) : (
                    <>
                      <button className="secondary" onClick={() => E({ ...jobDefault, ...j })}>
                        <Icons.Edit size={14} /> Edit job & form
                      </button>
                      {j.status === 'published' && (
                        <button className="secondary" onClick={() => S(share === j.id ? '' : j.id)}>
                          <Icons.Copy size={14} /> Share application link
                        </button>
                      )}
                    </>
                  )}
                </div>
                {share === j.id && (
                  <div className="applybox">
                    <label className="field">
                      <span>Share this job and application form with candidates</span>
                      <input readOnly value={jobLink(j.id)} onFocus={(e) => e.target.select()} />
                    </label>
                    <Action
                      kind="secondary"
                      run={async () => {
                        if (!navigator.clipboard) throw Error('Select and copy the displayed link manually');
                        await navigator.clipboard.writeText(jobLink(j.id));
                        toast('Application link copied');
                      }}
                    >
                      <Icons.Copy size={14} /> Copy link
                    </Action>
                  </div>
                )}
              </div>
            ))
          ) : (
            <Empty>No jobs posted yet.</Empty>
          )
        }
      </Loading>
    </Page>
  );
}

function ChangeStatus({ value, options, run, note = false }) {
  const [v, V] = useState(value);
  const [n, N] = useState('');
  return (
    <div className="actions">
      <select value={v} onChange={(e) => V(e.target.value)}>
        {[...new Set([value, ...options])].map((x) => (
          <option key={x} value={x}>
            {label(x)}
          </option>
        ))}
      </select>
      {note && <input placeholder="Review note" value={n} onChange={(e) => N(e.target.value)} />}
      <Action kind="secondary" run={() => run(v, n)}>
        Update
      </Action>
    </div>
  );
}

function AnswerList({ a }) {
  return arr(a.form_snapshot).length ? (
    <dl className="profile-detail-grid">
      {a.form_snapshot.map((q) => {
        const v = a.form_answers?.[q.id];
        return (
          <div key={q.id}>
            <dt>{q.label}</dt>
            <dd>{v === undefined || v === null || v === '' ? 'Not answered' : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v)}</dd>
          </div>
        );
      })}
    </dl>
  ) : (
    <p className="muted">No custom form was submitted with this application.</p>
  );
}

function ApplicantCard({ a, reload }) {
  const [detail, D] = useState(null);
  const candidate = detail?.candidate || a.candidate || {};
  return (
    <div className="panel" key={a.id}>
      <div className="line">
        <div>
          <h3 style={{ margin: 0 }}>{candidate.name || 'Candidate'}</h3>
          <p style={{ margin: '2px 0 0' }}>
            {a.job.title} · Applied {date(a.created_at)}
          </p>
        </div>
        <Tag>{a.status}</Tag>
      </div>
      <p style={{ marginTop: 10 }}>
        {candidate.headline}
        {arr(candidate.skills).length ? ' · ' + arr(candidate.skills).join(', ') : ''}
      </p>
      {a.cover_letter && <p className="muted">{a.cover_letter}</p>}
      <div className="actions">
        <Action
          kind="secondary"
          run={async () => {
            if (detail) {
              D(null);
              return;
            }
            D(await api('/company/applications/' + a.id + '/view', 'POST'));
          }}
        >
          <Icons.Eye size={14} /> {detail ? 'Hide application details' : 'View full application'}
        </Action>
        {a.resume_id && (
          <a className="secondary" href={'/api/documents/' + a.resume_id + '/download'}>
            <Icons.Download size={14} /> Download resume
          </a>
        )}
      </div>
      {detail && (
        <div className="form-section">
          <h3>Candidate profile</h3>
          <p className="muted">
            {detail.profile_source === 'submitted'
              ? 'Profile as submitted with this application.'
              : 'Current profile (older application without a saved snapshot).'}
          </p>
          <ProfessionalDetails profile={candidate} media={arr(detail.profile_media_snapshot)} />
          <h3>Resume</h3>
          <p>{detail.resume?.filename || 'Resume file unavailable'}</p>
          {detail.resume && (
            <a className="secondary" href={'/api/documents/' + detail.resume.id + '/download'}>
              <Icons.Download size={14} /> Download submitted resume
            </a>
          )}
          <h3 style={{ marginTop: 16 }}>Custom form answers</h3>
          <AnswerList a={detail} />
        </div>
      )}
      <ChangeStatus
        key={a.id + a.status}
        value={a.status}
        options={['reviewed', 'shortlisted', 'interview', 'offered', 'hired', 'rejected']}
        note
        run={async (status, note) => {
          await api('/company/applications/' + a.id, 'PATCH', { status, note });
          reload();
        }}
      />
    </div>
  );
}

function CompanyApplications() {
  const s = useData('/company/applications');
  const [job, J] = useState('');
  const [status, S] = useState('');
  const [q, Q] = useState('');
  return (
    <Page title="Applications" sub="Review candidate profiles, resumes, screening answers and manage the hiring pipeline.">
      <Loading state={s}>
        {(d) => {
          const filtered = d.filter(
            (a) =>
              (!job || a.job.id === job) &&
              (!status || a.status === status) &&
              [a.candidate?.name, ...arr(a.candidate?.skills)].join(' ').toLowerCase().includes(q.toLowerCase())
          );
          return (
            <>
              <div className="filter">
                <input placeholder="Search applicant name or skills" value={q} onChange={(e) => Q(e.target.value)} />
                <select value={job} onChange={(e) => J(e.target.value)}>
                  <option value="">All jobs</option>
                  {[...new Map(d.map((a) => [a.job.id, a.job.title])).entries()].map(([id, title]) => (
                    <option key={id} value={id}>
                      {title}
                    </option>
                  ))}
                </select>
                <select value={status} onChange={(e) => S(e.target.value)}>
                  <option value="">All statuses</option>
                  {['submitted', 'reviewed', 'shortlisted', 'interview', 'offered', 'hired', 'rejected'].map((x) => (
                    <option key={x} value={x}>
                      {label(x)}
                    </option>
                  ))}
                </select>
              </div>
              {filtered.map((a) => (
                <ApplicantCard key={a.id} a={a} reload={s.reload} />
              ))}
              {!filtered.length && <Empty>No matching applications.</Empty>}
            </>
          );
        }}
      </Loading>
    </Page>
  );
}

function HRTeam() {
  const s = useData('/company/hr');
  const { toast } = useContext(C);
  return (
    <Page title="HR team" sub="Create recruitment accounts for your company. HR members sign in using their registered email and OTP.">
      <Editor
        initial={{ name: '', email: '' }}
        fields={[
          ['name', 'text', null, true],
          ['email', 'email', null, true],
        ]}
        text="Create HR account"
        save={async (v) => {
          await api('/company/hr', 'POST', v);
          s.reload();
        }}
      />
      <Loading state={s}>
        {(d) =>
          d.length ? (
            d.map((h) => (
              <div className="panel line" key={h.id}>
                <div>
                  <h3 style={{ margin: 0 }}>{h.name}</h3>
                  <p style={{ margin: 0 }}>{h.email} · HR</p>
                </div>
                <div className="actions" style={{ margin: 0 }}>
                  <Tag>{h.active ? 'active' : 'inactive'}</Tag>
                  <Action
                    kind="secondary"
                    run={async () => {
                      await api('/company/hr/' + h.id, 'PATCH', { status: h.active ? 'inactive' : 'active' });
                      toast('HR account updated');
                      s.reload();
                    }}
                  >
                    {h.active ? 'Deactivate' : 'Activate'}
                  </Action>
                </div>
              </div>
            ))
          ) : (
            <Empty>No HR accounts yet.</Empty>
          )
        }
      </Loading>
    </Page>
  );
}

function Candidates() {
  const jobs = useData('/company/jobs');
  const [q, Q] = useState('');
  const [cat, Ca] = useState('');
  const [job, J] = useState('');
  const [selected, S] = useState(null);
  const [msg, M] = useState('');
  const s = useData('/company/candidates?q=' + encodeURIComponent(q) + '&category=' + encodeURIComponent(cat) + '&job_id=' + encodeURIComponent(job));
  const { toast } = useContext(C);

  return (
    <Page title="Find candidates" sub="Search profiles by category, skills or matching job.">
      <div className="filter">
        <input placeholder="Name, skill, headline" value={q} onChange={(e) => Q(e.target.value)} />
        <input placeholder="Category" value={cat} onChange={(e) => Ca(e.target.value)} />
        <Loading state={jobs}>
          {(d) => (
            <select value={job} onChange={(e) => J(e.target.value)}>
              <option value="">Match against a job</option>
              {d
                .filter((j) => j.status === 'published')
                .map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
            </select>
          )}
        </Loading>
      </div>
      <Loading state={s}>
        {(d) =>
          d.length ? (
            d.map((p) => (
              <div className="panel" key={p.user_id}>
                <div className="line">
                  <div>
                    <h3 style={{ margin: 0 }}>{p.name}</h3>
                    <p style={{ margin: '2px 0 0' }}>
                      {p.headline || 'Candidate'} · {p.category || 'General'} · {p.experience_years} years
                    </p>
                  </div>
                  {p.match_score !== null && (
                    <span className="match">
                      <Icons.Sparkles size={12} /> {p.match_score}% match
                    </span>
                  )}
                </div>
                {arr(p.skills).length > 0 && (
                  <div className="skills" style={{ marginTop: 10 }}>
                    {arr(p.skills).slice(0, 10).map((sk, i) => (
                      <span key={i}>{sk}</span>
                    ))}
                  </div>
                )}
                <div className="actions">
                  <Action kind="secondary" run={async () => S(await api('/company/candidates/' + p.user_id + '/view', 'POST'))}>
                    <Icons.Eye size={14} /> View profile
                  </Action>
                  <Action
                    kind="secondary"
                    run={async () => {
                      await api('/company/candidates/' + p.user_id + '/reaction', 'POST');
                      toast('Reaction recorded');
                    }}
                  >
                    <Icons.Heart size={14} /> Like profile
                  </Action>
                </div>
                {selected?.user_id === p.user_id && (
                  <div className="applybox">
                    <ProfessionalDetails profile={selected} />
                    <Field name="invitation_message" type="textarea" value={msg} onChange={M} />
                    <Action
                      kind="dark-cta"
                      run={async () => {
                        if (!job) throw Error('Select a published job above');
                        await api('/company/invitations', 'POST', { job_id: job, candidate_id: p.user_id, message: msg });
                        M('');
                        toast('Invitation sent');
                      }}
                    >
                      <Icons.Send size={14} /> Send invitation
                    </Action>
                  </div>
                )}
              </div>
            ))
          ) : (
            <Empty>No matching candidates.</Empty>
          )
        }
      </Loading>
    </Page>
  );
}

function AdminCompanyCard({ company: c, reload }) {
  const { toast } = useContext(C);
  const [editing, E] = useState(false);
  const [status, S] = useState(c.status);
  const [note, N] = useState(c.review_note || '');
  const [busy, B] = useState(false);
  const [error, Err] = useState('');

  useEffect(() => {
    S(c.status);
    N(c.review_note || '');
  }, [c.status, c.reviewed_at]);

  async function updateStatus(e) {
    e.preventDefault();
    Err('');
    B(true);
    try {
      await api('/admin/companies/' + c.id, 'PATCH', { status, note });
      toast('Company status updated to ' + label(status));
      reload();
    } catch (err) {
      Err(err.message);
      toast(err.message, true);
    } finally {
      B(false);
    }
  }

  return (
    <div className="panel">
      <div className="line">
        <h3 style={{ margin: 0 }}>{c.name}</h3>
        <div className="actions" style={{ margin: 0 }}>
          <Tag>{c.status}</Tag>
          <button type="button" className="secondary" disabled={busy} onClick={() => E(!editing)}>
            {editing ? 'Cancel edit' : 'Edit company'}
          </button>
        </div>
      </div>
      {editing ? (
        <>
          <h3 style={{ marginTop: 14 }}>Edit company details</h3>
          <p className="muted">Changes update the company profile without changing its approval status.</p>
          <Editor
            key={c.id}
            initial={c}
            fields={companyFields}
            text="Save company details"
            save={async (v) => {
              await api('/admin/companies/' + c.id, 'PUT', v);
              E(false);
              reload();
            }}
          />
        </>
      ) : (
        <dl className="profile-detail-grid" style={{ marginTop: 14 }}>
          {companyFields
            .filter((k) => typeof k === 'string' && k !== 'name')
            .map((k) => (
              <div key={k}>
                <dt>{label(k)}</dt>
                <dd>{c[k] || '—'}</dd>
              </div>
            ))}
          <div>
            <dt>Address</dt>
            <dd>{c.address || '—'}</dd>
          </div>
          {c.description && (
            <div style={{ gridColumn: '1/-1' }}>
              <dt>Description</dt>
              <dd>{c.description}</dd>
            </div>
          )}
        </dl>
      )}
      <h3>KYC documents</h3>
      <div className="actions">
        {arr(c.documents).map((x) => (
          <a className="secondary" key={x.id} href={'/api/documents/' + x.id + '/download'}>
            <Icons.Download size={14} /> {x.filename}
          </a>
        ))}
        {!arr(c.documents).length && <p className="muted">No KYC documents uploaded.</p>}
      </div>
      <hr />
      <h3>Approval status</h3>
      {c.reviewed_at && (
        <p className="muted">
          Last reviewed: {date(c.reviewed_at)}
          {c.review_note ? ' · ' + c.review_note : ''}
        </p>
      )}
      <form onSubmit={updateStatus}>
        <div className="fields">
          <Field
            name="approval_status"
            options={['draft', 'pending', 'approved', 'rejected', 'suspended']}
            value={status}
            onChange={(v) => {
              S(v);
              Err('');
            }}
          />
          <Field
            name="review_note"
            type="textarea"
            required={['rejected', 'suspended'].includes(status)}
            value={note}
            onChange={N}
            placeholder="Reason or verification notes"
          />
        </div>
        <p className="muted">Approve only after checking the registration details and KYC documents. A note is required for rejection or suspension.</p>
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
        <button className="primary" disabled={busy || editing}>
          {busy ? 'Updating…' : 'Update approval status'}
        </button>
      </form>
    </div>
  );
}

function AdminCompanies() {
  const s = useData('/admin/companies');
  const [filter, F] = useState('all');
  const [query, Q] = useState('');
  return (
    <Page title="Company approvals" sub="Review KYC, edit company details and manage approval status.">
      <div className="filter">
        <input aria-label="Search companies" placeholder="Search company name or registration" value={query} onChange={(e) => Q(e.target.value)} />
        <select aria-label="Filter company status" value={filter} onChange={(e) => F(e.target.value)}>
          {['all', 'draft', 'pending', 'approved', 'rejected', 'suspended'].map((x) => (
            <option key={x} value={x}>
              {x === 'all' ? 'All statuses' : label(x)}
            </option>
          ))}
        </select>
      </div>
      <Loading state={s}>
        {(d) => {
          const list = d.filter(
            (c) =>
              (filter === 'all' || c.status === filter) &&
              [c.name, c.registration_number, c.gstin].join(' ').toLowerCase().includes(query.trim().toLowerCase())
          );
          return list.length ? list.map((c) => <AdminCompanyCard key={c.id} company={c} reload={s.reload} />) : <Empty>No matching companies.</Empty>;
        }}
      </Loading>
    </Page>
  );
}

function AdminUsers() {
  const s = useData('/admin/users');
  return (
    <Page title="Users & support team" sub="Manage platform accounts and create support representatives.">
      <h2 className="sectiontitle">Create support account</h2>
      <Editor
        initial={{ name: '', email: '' }}
        fields={['name', ['email', 'email', null, true]]}
        text="Create support member"
        save={async (v) => {
          await api('/admin/support', 'POST', v);
          s.reload();
        }}
      />
      <Loading state={s}>
        {(d) =>
          d.map((u) => (
            <div className="panel line" key={u.id}>
              <div>
                <strong>{u.name}</strong>
                <p style={{ margin: 0 }}>
                  {u.email} · {label(u.role)}
                </p>
              </div>
              <div className="actions" style={{ margin: 0 }}>
                <Tag>{u.active ? 'active' : 'inactive'}</Tag>
                {u.role !== 'master_admin' && (
                  <Action
                    kind="secondary"
                    run={async () => {
                      await api('/admin/users/' + u.id, 'PATCH', { status: u.active ? 'inactive' : 'active' });
                      s.reload();
                    }}
                  >
                    {u.active ? 'Deactivate' : 'Activate'}
                  </Action>
                )}
              </div>
            </div>
          ))
        }
      </Loading>
    </Page>
  );
}

function Support() {
  const { user, toast } = useContext(C);
  const staff = ['master_admin', 'support'].includes(user.role);
  const s = useData('/tickets');
  const [id, I] = useState('');
  const [msg, M] = useState('');
  const [draftKind, setDraftKind] = useState('help');
  const chat = useData(id ? '/tickets/' + id + '/messages' : null);
  const ticket = s.data?.find((x) => x.id === id);

  useEffect(() => {
    if (!id) return;
    const t = setInterval(() => {
      chat.reload();
      s.reload();
    }, 8000);
    return () => clearInterval(t);
  }, [id]);

  return (
    <Page title={staff ? 'Support inbox' : 'Help & support'} sub="Dedicated help desk, account assistance, and live ticket conversations.">
      <div className="action-first-stack">
        <div className="action-primary" style={{ display: 'grid', gap: 18 }}>
          {!staff && (
            <div id="support-ticket-form">
              <Editor
                key={draftKind}
                initial={{ kind: draftKind, subject: '', message: '' }}
                fields={[
                  ['kind', 'text', ['help', 'contact', 'complaint']],
                  ['subject', 'text', null, true],
                  ['message', 'textarea', null, true],
                ]}
                text="Open support ticket"
                save={async (v) => {
                  const t = await api('/tickets', 'POST', v);
                  I(t.id);
                  s.reload();
                }}
              />
            </div>
          )}

          <div className="chatgrid">
            <div className="panel ticketlist" style={{ marginTop: 0 }}>
              <div className="line" style={{ marginBottom: 12 }}>
                <h2 style={{ margin: 0 }}>Conversations</h2>
                {s.data && <span className="tag tag--info">{s.data.length}</span>}
              </div>
              <Loading state={s}>
                {(d) =>
                  d.length ? (
                    d.map((t) => (
                      <button className={'ticket ' + (id === t.id ? 'selected' : '')} key={t.id} onClick={() => I(t.id)}>
                        <strong>{t.subject}</strong>
                        <span>
                          {label(t.kind)} · {label(t.status)}
                        </span>
                        {staff && <span>{t.name}</span>}
                      </button>
                    ))
                  ) : (
                    <Empty>No support tickets yet.</Empty>
                  )
                }
              </Loading>
            </div>

            <div className="panel" style={{ marginTop: 0 }}>
              <div className="line" style={{ marginBottom: 12 }}>
                <h2 style={{ margin: 0 }}>{ticket?.subject || 'Select a conversation'}</h2>
                {ticket && <Tag>{ticket.status}</Tag>}
              </div>
              {!id && <p className="muted">Choose a ticket on the left to view replies and send updates.</p>}
              {id && (
                <>
                  <Loading state={chat}>
                    {(d) => (
                      <div className="messages">
                        {d.map((m) => (
                          <div key={m.id} className={'bubble ' + (m.sender_id === user.id ? 'mine' : '')}>
                            <strong>{m.sender_name}</strong>
                            <p>{m.message}</p>
                            <small>{date(m.created_at)}</small>
                          </div>
                        ))}
                      </div>
                    )}
                  </Loading>
                  {ticket?.status !== 'closed' && (
                    <>
                      <Field name="message" type="textarea" value={msg} onChange={M} />
                      <Action
                        kind="dark-cta"
                        run={async () => {
                          await api('/tickets/' + id + '/messages', 'POST', { message: msg });
                          M('');
                          chat.reload();
                          toast('Message sent');
                        }}
                      >
                        <Icons.Send size={14} /> Send message
                      </Action>
                    </>
                  )}
                  {staff && ticket && (
                    <ChangeStatus
                      key={ticket.id + ticket.status}
                      value={ticket.status}
                      options={['open', 'in_progress', 'resolved', 'closed']}
                      run={async (status) => {
                        await api('/tickets/' + id, 'PATCH', { status });
                        s.reload();
                      }}
                    />
                  )}
                  {staff && ticket && !ticket.user_id && (
                    <p style={{ marginTop: 10 }}>
                      Guest email: <a href={'mailto:' + ticket.email}>{ticket.email}</a>. Guest replies must be sent externally.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {!staff && (
          <section className="showcase-band action-showcase support-desk-band">
            <div className="showcase-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <GlassCluster className="showcase-art" />
                <div>
                  <h2>How can we help today?</h2>
                  <p>Select a category to pre-fill the ticket form.</p>
                </div>
              </div>
              <span className="pill-highlight">Live Desk</span>
            </div>

            <div className="billing-grid compact-3up">
              {[
                ['help', 'Account & Profile Help', 'Questions about profile visibility, resumes, applications, or account access.', 'GUIDANCE', Icons.LifeBuoy],
                ['contact', 'General Inquiries', 'Reach our team regarding company onboarding, billing plans, or partnerships.', 'SUPPORT', Icons.Mail],
                ['complaint', 'Report an Issue', 'Flag suspicious job listings, payment issues, or policy concerns for priority review.', 'PRIORITY', Icons.Alert],
              ].map(([k, heading, desc, badge, CardIcon]) => (
                <div className="billing-plan" key={k} style={draftKind === k ? { borderColor: 'var(--brand)', boxShadow: 'var(--shadow-md)' } : undefined}>
                  <div className="billing-plan-head">
                    <span className="teal-badge">
                      <CardIcon size={19} />
                    </span>
                    <span className="pill-highlight">{badge}</span>
                  </div>
                  <div>
                    <h2>{heading}</h2>
                    <p className="billing-plan-desc">{desc}</p>
                  </div>
                  <div className="billing-plan-footer">
                    <span className="billing-terms">{draftKind === k ? 'Selected in form' : 'Direct ticket'}</span>
                    <button
                      type="button"
                      className={draftKind === k ? 'primary' : 'dark-cta'}
                      onClick={() => {
                        setDraftKind(k);
                        document.getElementById('support-ticket-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                    >
                      {draftKind === k ? 'Selected' : 'Start ticket'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </Page>
  );
}

function Contact({ kind }) {
  const { user, go } = useContext(C);
  const isContact = kind === 'contact';
  return (
    <Page
      title={isContact ? 'Contact us' : 'Submit a complaint'}
      sub={
        isContact
          ? 'Connect with our administration, onboarding, and billing support desk.'
          : 'Report safety, job authenticity, or billing issues directly to our review team.'
      }
    >
      <div className="action-first-stack">
        <div className="action-primary">
          <Editor
            key={kind}
            header={
              <div className="line" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className="teal-badge soft">
                    {isContact ? <Icons.Mail size={19} /> : <Icons.Alert size={19} />}
                  </span>
                  <div>
                    <h2 style={{ margin: 0 }}>{isContact ? 'Send us a message' : 'Submit your complaint details'}</h2>
                    <p className="muted" style={{ margin: 0 }}>
                      Provide a clear subject and description so our team can respond quickly.
                    </p>
                  </div>
                </div>
              </div>
            }
            initial={{ name: user?.name || '', email: user?.email || '', subject: '', message: '' }}
            fields={[...(!user ? ['name', ['email', 'email', null, true]] : []), ['subject', 'text', null, true], ['message', 'textarea', null, true]]}
            text="Submit message"
            save={async (v) => {
              await api(user ? '/tickets' : '/public/contact', 'POST', { ...v, kind });
              if (user) go('support');
            }}
          />
        </div>

        <section className={`showcase-band action-showcase ${isContact ? 'contact-desk-band' : 'complaint-desk-band'}`}>
        <div className="showcase-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <GlassCluster className="showcase-art" />
            <div>
              <h2>{isContact ? 'Direct support channels' : 'Trust & safety escalation'}</h2>
              <p>Every message is logged and routed directly to Jobsandraa administrators.</p>
            </div>
          </div>
          <span className={`suite-pill ${isContact ? 'contact-pill' : 'complaint-pill'}`}>
            {isContact ? 'Support Desk' : 'Priority Review'}
          </span>
        </div>

        <div className="billing-grid compact-3up">
          <div className="billing-plan channel-card ch-blue">
            <div className="billing-plan-head">
              <span className="ch-badge blue">
                <Icons.Send size={19} />
              </span>
              <span className="ch-tag blue">Direct Routing</span>
            </div>
            <div>
              <h2>Admin & Support Desk</h2>
              <p className="billing-plan-desc">Messages route straight to our review queue with zero third-party middlemen.</p>
            </div>
            <div className="billing-plan-footer">
              <div className="billing-price-block">
                <strong className="billing-price">Tracked</strong>
                <span className="billing-terms">{user ? 'Viewable in Help & Support' : 'Email follow-up'}</span>
              </div>
              <button className="ch-btn blue" onClick={() => go(user ? 'support' : 'services')}>
                {user ? 'Open inbox' : 'Explore services'}
              </button>
            </div>
          </div>

          <div className="billing-plan channel-card ch-emerald">
            <div className="billing-plan-head">
              <span className="ch-badge emerald">
                <Icons.ShieldCheck size={19} />
              </span>
              <span className="ch-tag emerald">Verification</span>
            </div>
            <div>
              <h2>KYC & Account Help</h2>
              <p className="billing-plan-desc">Need help with company KYC approval, HR access, or Razorpay payment verification?</p>
            </div>
            <div className="billing-plan-footer">
              <div className="billing-price-block">
                <strong className="billing-price">Dedicated</strong>
                <span className="billing-terms">Company & candidate support</span>
              </div>
              <button className="ch-btn emerald" onClick={() => go(user ? 'billing' : 'login')}>
                {user ? 'Plans & billing' : 'Sign in'}
              </button>
            </div>
          </div>

          <div className="billing-plan channel-card ch-amber">
            <div className="billing-plan-head">
              <span className="ch-badge amber">
                <Icons.Alert size={19} />
              </span>
              <span className="ch-tag amber">Policy Safety</span>
            </div>
            <div>
              <h2>{isContact ? 'Need to report an issue?' : 'Confidential Review'}</h2>
              <p className="billing-plan-desc">
                {isContact
                  ? 'Flag suspicious listings or recruiter behavior for immediate moderation review.'
                  : 'All complaints are inspected by Master Admin & Support staff with full audit trails.'}
              </p>
            </div>
            <div className="billing-plan-footer">
              <div className="billing-price-block">
                <strong className="billing-price">Protected</strong>
                <span className="billing-terms">Safe escalation channel</span>
              </div>
              <button className="ch-btn amber" onClick={() => go(isContact ? 'complaint' : 'contact')}>
                {isContact ? 'Report issue' : 'Contact us'}
              </button>
            </div>
          </div>
        </div>
      </section>
      </div>
    </Page>
  );
}

function Settings() {
  const { user, setUser, go, toast } = useContext(C);
  const [prefs, setPrefs] = useState({
    email_alerts: true,
    job_alerts: true,
    ...(user.preferences || {}),
  });
  const [busy, setBusy] = useState(false);

  async function savePrefs() {
    setBusy(true);
    try {
      await api('/settings', 'PUT', prefs);
      setUser({ ...user, preferences: prefs });
      toast('Preferences saved');
    } catch (e) {
      toast(e.message, true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page title="Settings" sub="Manage your account identity, email alerts, and opportunity notifications.">
      <section className="showcase-band" style={{ marginTop: 0 }}>
        <div className="showcase-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <GlassCluster className="showcase-art" />
            <div>
              <h2>Account & preferences</h2>
              <p>Control how Jobsandraa keeps you informed about roles and recruiter activity.</p>
            </div>
          </div>
          <button type="button" className="dark-cta" disabled={busy} onClick={savePrefs}>
            {busy ? 'Saving…' : 'Save preferences'}
          </button>
        </div>

        <div className="billing-grid">
          <div className="billing-plan">
            <div className="billing-plan-head">
              <span className="teal-badge">
                <Icons.User size={20} />
              </span>
              <Tag>{label(user.role)}</Tag>
            </div>
            <div>
              <h2>{user.name}</h2>
              <p className="billing-plan-desc">Verified email: {user.email}</p>
            </div>
            <div className="billing-plan-footer">
              <div className="billing-price-block">
                <span className="pill-highlight">Active Account</span>
                <strong className="billing-price">Verified</strong>
                <span className="billing-terms">Passwordless OTP</span>
              </div>
              {user.role === 'candidate' ? (
                <button type="button" className="dark-cta" onClick={() => go('profile')}>
                  Edit profile
                </button>
              ) : user.role === 'company_admin' ? (
                <button type="button" className="dark-cta" onClick={() => go('company-profile')}>
                  Company KYC
                </button>
              ) : (
                <button type="button" className="dark-cta" onClick={() => go('home')}>
                  Overview
                </button>
              )}
            </div>
          </div>

          <div className="billing-plan">
            <div className="billing-plan-head">
              <span className="teal-badge">
                <Icons.Mail size={20} />
              </span>
              <span className="pill-highlight">Email</span>
            </div>
            <div>
              <h2>Email Alerts</h2>
              <p className="billing-plan-desc">Receive important account notices, application updates, and support replies via email.</p>
            </div>
            <div className="billing-plan-footer">
              <div className="billing-price-block">
                <strong className="billing-price">{prefs.email_alerts ? 'Enabled' : 'Paused'}</strong>
                <span className="billing-terms">Email campaign updates</span>
              </div>
              <label className="toggle-switch" aria-label="Toggle email alerts">
                <input
                  type="checkbox"
                  checked={!!prefs.email_alerts}
                  onChange={(e) => setPrefs((p) => ({ ...p, email_alerts: e.target.checked }))}
                />
                <span className="toggle-track" />
              </label>
            </div>
          </div>

          <div className="billing-plan">
            <div className="billing-plan-head">
              <span className="teal-badge">
                <Icons.Sparkles size={20} />
              </span>
              <span className="pill-highlight">Opportunities</span>
            </div>
            <div>
              <h2>Job Alerts</h2>
              <p className="billing-plan-desc">Stay notified about newly published matching jobs and direct recruiter invitations.</p>
            </div>
            <div className="billing-plan-footer">
              <div className="billing-price-block">
                <strong className="billing-price">{prefs.job_alerts ? 'Enabled' : 'Paused'}</strong>
                <span className="billing-terms">Skill-matched roles</span>
              </div>
              <label className="toggle-switch" aria-label="Toggle job alerts">
                <input
                  type="checkbox"
                  checked={!!prefs.job_alerts}
                  onChange={(e) => setPrefs((p) => ({ ...p, job_alerts: e.target.checked }))}
                />
                <span className="toggle-track" />
              </label>
            </div>
          </div>
        </div>

        <p className="muted" style={{ marginTop: 14, marginBottom: 0 }}>
          Preferences are saved for future email campaigns. In-app notifications remain active.
        </p>
      </section>
    </Page>
  );
}

function SiteSettings() {
  const s = useData('/site');
  return (
    <Page title="Site management" sub="Configure portal identity, description, contact email and registration access.">
      <Loading state={s}>
        {(d) => <Editor initial={d} fields={['name', ['about', 'textarea'], 'contact_email', ['registration_open', 'checkbox']]} save={(v) => api('/admin/site', 'PUT', v)} />}
      </Loading>
    </Page>
  );
}

function Dashboard() {
  const { user, go } = useContext(C);
  const a = useData(user.role === 'master_admin' ? '/admin/overview' : recruiter(user) ? '/company/profile' : '/tickets');
  const jobs = useData(recruiter(user) ? '/company/jobs' : null);
  const apps = useData(recruiter(user) ? '/company/applications' : null);

  return (
    <Page title={`Welcome, ${user.name}`} sub={label(user.role) + ' workspace'}>
      <Loading state={a}>
        {(d) =>
          user.role === 'master_admin' ? (
            <Stats items={d} />
          ) : recruiter(user) ? (
            <>
              <section className="workspace-banner single">
                <div className="ws-banner-copy">
                  <span className="gd-eyebrow" style={{ marginBottom: 10 }}>
                    EMPLOYER WORKSPACE · {label(d.status).toUpperCase()}
                  </span>
                  <h2>{d.name}</h2>
                  <p>Manage open requisitions, review candidate pipelines, and keep KYC verification details current.</p>
                </div>
                <div className="gd-cta-row">
                  <button className="gd-white-cta" onClick={() => go('manage-jobs')}>
                    Manage jobs <Icons.ArrowRight size={15} />
                  </button>
                  {user.role === 'company_admin' && (
                    <button className="gd-ghost-cta" onClick={() => go('company-profile')}>
                      Manage KYC
                    </button>
                  )}
                </div>
              </section>
              <Stats items={{ jobs: jobs.data?.length ?? 0, applications: apps.data?.length ?? 0 }} />
            </>
          ) : (
            <Stats
              items={{
                'total tickets': d.length,
                open: d.filter((t) => t.status === 'open').length,
                resolved: d.filter((t) => t.status === 'resolved').length,
              }}
            />
          )
        }
      </Loading>
      <div className="dashboardlinks">
        {[...(links[user.role] || []), ['support', 'Support']]
          .filter((x) => x[0] !== 'home')
          .map(([p, n]) => {
            const NavIcon = navIcons[p] || Icons.ChevronRight;
            return (
              <button className="panel" key={p} onClick={() => go(p)}>
                <span className="dashlink-left">
                  <NavIcon size={17} />
                  <span>{n}</span>
                </span>
                <Icons.ChevronRight size={16} />
              </button>
            );
          })}
      </div>
    </Page>
  );
}

function App() {
  const [user, U] = useState(null);
  const [ready, R] = useState(false);
  const [page, P] = useState(location.hash.slice(1) || 'home');
  const [notice, N] = useState(null);
  const [menu, M] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [navQuery, setNavQuery] = useState('');
  const [openNavMenu, setOpenNavMenu] = useState('');
  const [footerOpen, setFooterOpen] = useState('');
  const [browseFilter, setBrowseFilter] = useState({ q: '', loc: '', mode: '', type: '' });
  const candProfile = useData(user?.role === 'candidate' ? '/candidate/profile' : null);
  const candDocs = useData(user?.role === 'candidate' ? '/documents' : null);

  const cp = candProfile.data || {};
  const cd = arr(candDocs.data);
  const candChecks = [
    cp.name || user?.name,
    cp.headline,
    cp.location,
    cp.bio,
    arr(cp.skills).length,
    cp.industry,
    arr(cp.preferred_roles).length,
    arr(cp.preferred_cities).length,
    arr(cp.education_history).length || cp.education,
    arr(cp.employment_history).length || cp.employment || cp.career_stage === 'Fresher',
    cd.some((x) => x.kind === 'resume'),
  ];
  const candPercent = Math.round((100 * candChecks.filter(Boolean).length) / candChecks.length);

  const go = (p) => {
    location.hash = p;
    P(p);
    window.scrollTo(0, 0);
  };
  const toast = (text, error = false) => N({ text, error });

  useEffect(() => {
    api('/auth/me')
      .then(U)
      .catch(() => {})
      .finally(() => R(true));
    const f = () => P(location.hash.slice(1) || 'home');
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => N(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  const common = [
    ['notifications', 'Notifications'],
    ['support', 'Help & support'],
    ['settings', 'Settings'],
    ['contact', 'Contact us'],
    ['complaint', 'Complaint us'],
  ];
  const publicNav = [
    ['home', 'Home'],
    ['jobs', 'Jobs'],
    ['companies-directory', 'Companies'],
    ['services', 'Services'],
    ['contact', 'Contact'],
  ];
  const primaryNav = user ? links[user.role] || [] : publicNav;

  let content;
  if (!ready)
    content = (
      <div className="panel">
        <p className="muted" style={{ margin: 0 }}>Loading Jobsandraa…</p>
      </div>
    );
  else if (['contact', 'complaint'].includes(page)) content = <Contact kind={page} />;
  else if (page === 'services') content = <ServicesPage />;
  else if (page === 'companies-directory') content = <CompaniesPage />;
  else if (page.startsWith('job/') && (!user || user.role === 'candidate')) content = <SharedJob key={page} id={page.slice(4)} />;
  else if (!user)
    content = page === 'login' || page === 'register' ? <Auth key={page} initialMode={page === 'register' ? 'register' : 'login'} /> : page === 'jobs' ? <JobsBoard /> : <PublicHome />;
  else if (page === 'notifications') content = <Notifications />;
  else if (page === 'support') content = <Support />;
  else if (page === 'settings') content = <Settings />;
  else if (page === 'billing' && ['candidate', 'company_admin', 'hr'].includes(user.role))
    content = <Billing api={api} user={user} toast={toast} go={go} />;
  else if (page === 'billing-admin' && user.role === 'master_admin') content = <AdminBilling api={api} toast={toast} go={go} />;
  else if (page === 'transactions' && ['candidate', 'company_admin', 'master_admin'].includes(user.role))
    content = <Transactions api={api} user={user} toast={toast} go={go} />;
  else if (user.role === 'candidate')
    content =
      {
        home: <CandidateJobs home />,
        jobs: <CandidateJobs />,
        saved: <SavedJobs />,
        applied: <Applied />,
        profile: <Profile />,
        performance: <Performance />,
        invitations: <Invitations />,
      }[page] || <CandidateJobs home />;
  else if (recruiter(user))
    content =
      {
        ...(user.role === 'company_admin' ? { 'company-profile': <CompanyProfile />, 'hr-team': <HRTeam /> } : {}),
        'manage-jobs': <ManageJobs />,
        applications: <CompanyApplications />,
        candidates: <Candidates />,
        invitations: <Invitations company />,
      }[page] || <Dashboard />;
  else if (user.role === 'master_admin')
    content =
      {
        companies: <AdminCompanies />,
        users: <AdminUsers />,
        'manage-jobs': <ManageJobs admin />,
        'site-settings': <SiteSettings />,
      }[page] || <Dashboard />;
  else content = <Dashboard />;

  return (
    <C.Provider value={{ user, setUser: U, go, toast, browseFilter, setBrowseFilter }}>
      <header>
        <div className={'header-inner ' + (!user ? 'public' : '') + (!user && page === 'home' ? ' is-home' : '') + (menu ? ' menu-open' : '')}>
          <button
            className="hamburger"
            onClick={() => M(!menu)}
            aria-label={menu ? 'Close menu' : 'Open menu'}
            aria-expanded={menu}
          >
            {menu ? <Icons.X size={20} /> : <Icons.Menu size={20} />}
          </button>
          <button className="brand" onClick={() => go('home')}>
            <BrandLogo size={34} />
            <span>
              jobsandraa<span className="dot">.</span>
            </span>
          </button>

          <div className="header-center-group">
          {!user ? (
            <nav className="head-nav" aria-label="Primary navigation">
              {publicNav
                .filter(([p]) => p !== 'home')
                .map(([p, n]) =>
                  p === 'jobs' ? (
                    <div
                      className={`nav-dd-wrap ${openNavMenu === p ? 'open' : ''}`}
                      key={p}
                      onMouseEnter={() => setOpenNavMenu(p)}
                      onMouseLeave={() => setOpenNavMenu('')}
                      onFocus={() => setOpenNavMenu(p)}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget)) setOpenNavMenu('');
                      }}
                    >
                      <button className={page === p ? 'active' : ''} onClick={() => go(p)}>
                        {n}
                      </button>
                      <div className="nav-mega-menu" role="menu" aria-label="Jobs menu" onClick={() => setOpenNavMenu('')}>
                        <div>
                          <h5>Popular categories</h5>
                          {['Software & IT', 'Data Science', 'Marketing', 'Engineering', 'Sales'].map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => {
                                setBrowseFilter({ q: term, loc: '', mode: '', type: '' });
                                go('jobs');
                              }}
                            >
                              {term} jobs
                            </button>
                          ))}
                        </div>
                        <div>
                          <h5>Jobs in demand</h5>
                          {[
                            ['Fresher jobs', { q: 'Fresher' }],
                            ['Remote jobs', { mode: 'Remote' }],
                            ['Hybrid roles', { mode: 'Hybrid' }],
                            ['Full-time roles', { type: 'Full-time' }],
                            ['Internships', { type: 'Internship' }],
                          ].map(([lbl, patch]) => (
                            <button
                              key={lbl}
                              type="button"
                              onClick={() => {
                                setBrowseFilter({ q: '', loc: '', mode: '', type: '', ...patch });
                                go('jobs');
                              }}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                        <div>
                          <h5>Jobs by location</h5>
                          {['Hyderabad', 'Bengaluru', 'Chennai', 'Mumbai', 'Pune'].map((city) => (
                            <button
                              key={city}
                              type="button"
                              onClick={() => {
                                setBrowseFilter({ q: '', loc: city, mode: '', type: '' });
                                go('jobs');
                              }}
                            >
                              Jobs in {city}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : p === 'companies-directory' ? (
                    <div
                      className={`nav-dd-wrap ${openNavMenu === p ? 'open' : ''}`}
                      key={p}
                      onMouseEnter={() => setOpenNavMenu(p)}
                      onMouseLeave={() => setOpenNavMenu('')}
                      onFocus={() => setOpenNavMenu(p)}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget)) setOpenNavMenu('');
                      }}
                    >
                      <button className={page === p ? 'active' : ''} onClick={() => go(p)}>
                        {n}
                      </button>
                      <div className="nav-mega-menu two-col" role="menu" aria-label="Companies menu" onClick={() => setOpenNavMenu('')}>
                        <div>
                          <h5>Explore companies</h5>
                          <button type="button" onClick={() => go('companies-directory')}>
                            All hiring companies
                          </button>
                          <button type="button" onClick={() => go('companies-directory')}>
                            KYC verified employers
                          </button>
                          <button type="button" onClick={() => go('jobs')}>
                            Explore open positions
                          </button>
                        </div>
                        <div>
                          <h5>For employers</h5>
                          <button type="button" onClick={() => go('register')}>
                            Register hiring company
                          </button>
                          <button type="button" onClick={() => go('services')}>
                            Employer ATS &amp; screening
                          </button>
                          <button type="button" onClick={() => go('login')}>
                            Recruiter login
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button key={p} className={page === p ? 'active' : ''} onClick={() => go(p)}>
                      {n}
                    </button>
                  )
                )}
            </nav>
          ) : (
            <nav className="head-nav signed-in" aria-label="Workspace navigation">
              {(user.role === 'candidate'
                ? [
                    ['home', 'Home'],
                    ['jobs', 'Jobs'],
                    ['applied', 'Applies'],
                    ['profile', 'Profile'],
                  ]
                : primaryNav.slice(0, 4)
              ).map(([p, n]) => (
                <button key={p} className={page === p ? 'active' : ''} onClick={() => go(p)}>
                  {n}
                </button>
              ))}
            </nav>
          )}

          {user?.role === 'candidate' || (!user && !['home', 'login', 'register'].includes(page)) ? (
            <form
              className="nav-search-pill"
              onSubmit={(e) => {
                e.preventDefault();
                setBrowseFilter((old) => ({ ...old, q: navQuery }));
                go('jobs');
              }}
            >
              <input
                aria-label="Search jobs"
                placeholder="Search jobs here"
                value={navQuery}
                onChange={(e) => setNavQuery(e.target.value)}
              />
              <button type="submit" className="nav-search-go" aria-label="Search">
                <Icons.Search size={14} />
              </button>
            </form>
          ) : null}
          </div>

          <div className="headright">
            {user?.role === 'candidate' && page !== 'home' && (
              <button
                type="button"
                className="nav-bell-btn nav-search-toggle"
                onClick={() => setMobileSearch((x) => !x)}
                aria-label="Toggle job search"
                title="Search jobs"
              >
                {mobileSearch ? <Icons.X size={16} /> : <Icons.Search size={16} />}
              </button>
            )}
            {user ? (
              <>
                <button className="nav-bell-btn" onClick={() => go('notifications')} aria-label="Notifications" title="Notifications">
                  <Icons.Bell size={17} />
                </button>
                <div className="user-pill">
                  <span className="user-avatar">{(user.name || user.email || 'U')[0].toUpperCase()}</span>
                  <div className="user-meta">
                    <strong>{user.name || user.email}</strong>
                    <span className="rolebadge">{label(user.role)}</span>
                  </div>
                </div>
                {user.role === 'candidate' && (
                  <button
                    type="button"
                    className="mob-header-avatar"
                    onClick={() => go('profile')}
                    aria-label={`My profile ${candPercent}% complete`}
                  >
                    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
                      <circle cx="17" cy="17" r="13.5" fill="none" stroke="#E7E3F3" strokeWidth="2.5" />
                      <circle
                        cx="17"
                        cy="17"
                        r="13.5"
                        fill="none"
                        stroke={candPercent >= 80 ? '#16A34A' : '#7C3AED'}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={84.82}
                        strokeDashoffset={84.82 - (84.82 * candPercent) / 100}
                        transform="rotate(-90 17 17)"
                      />
                    </svg>
                    <span>{(cp.name || user.name || 'U')[0].toUpperCase()}</span>
                  </button>
                )}
                <Action
                  kind="secondary signout-btn"
                  run={async () => {
                    await api('/auth/logout', 'POST');
                    U(null);
                    go('home');
                  }}
                >
                  <Icons.LogOut size={15} /> <span className="hide-mobile">Sign out</span>
                </Action>
              </>
            ) : (
              <>
                <button className="nav-login-btn" onClick={() => go('login')}>
                  Login
                </button>
                <button className="dark-cta nav-register-btn" onClick={() => go('register')}>
                  Register
                </button>
                <span className="nav-emp-sep hide-mobile" />
                <button type="button" className="nav-emp-link hide-mobile" onClick={() => go('register')}>
                  For employers
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {mobileSearch && user?.role === 'candidate' && (
        <div className="mobile-search-bar">
          <form
            className="nav-search-pill shown-mobile"
            onSubmit={(e) => {
              e.preventDefault();
              setBrowseFilter((old) => ({ ...old, q: navQuery }));
              setMobileSearch(false);
              go('jobs');
            }}
          >
            <input
              autoFocus
              aria-label="Search jobs"
              placeholder="Search jobs here"
              value={navQuery}
              onChange={(e) => setNavQuery(e.target.value)}
            />
            <button type="submit" className="nav-search-go" aria-label="Search">
              <Icons.Search size={14} />
            </button>
          </form>
        </div>
      )}

      <div className={'layout ' + (!user ? 'public' : '')}>
        <div className={'drawer-backdrop ' + (menu ? 'shown' : '')} onClick={() => M(false)} />
        <aside className={'app-aside ' + (menu ? 'shown' : '')}>
          <div className="app-aside-head">
            <button
              className="brand"
              style={{ fontSize: 18, padding: 0 }}
              onClick={() => {
                go('home');
                M(false);
              }}
            >
              <BrandLogo size={28} />
              <span>
                jobsandraa<span className="dot">.</span>
              </span>
            </button>
            <button type="button" className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => M(false)} aria-label="Close menu">
              <Icons.X size={16} />
            </button>
          </div>
          {!user && (
            <div className="app-aside-auth">
              <button
                type="button"
                className="nav-login-btn"
                onClick={() => {
                  go('login');
                  M(false);
                }}
              >
                Login
              </button>
              <button
                type="button"
                className="nav-register-btn"
                onClick={() => {
                  go('register');
                  M(false);
                }}
              >
                Register
              </button>
            </div>
          )}
          {user?.role === 'candidate' && (
            <div className="naukri-aside-profile">
              <div className="naukri-avatar-ring">
                <svg width="68" height="68" viewBox="0 0 68 68" aria-label={`Profile ${candPercent}% complete`}>
                  <circle cx="34" cy="34" r="30" fill="none" stroke="#E7E3F3" strokeWidth="4" />
                  <circle
                    cx="34"
                    cy="34"
                    r="30"
                    fill="none"
                    stroke={candPercent >= 80 ? '#16A34A' : '#7C3AED'}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={188.5}
                    strokeDashoffset={188.5 - (188.5 * candPercent) / 100}
                    transform="rotate(-90 34 34)"
                  />
                </svg>
                <div className="naukri-avatar-inner">
                  {cp.profile_image_id ? (
                    <img src={'/api/documents/' + cp.profile_image_id + '/download?preview=true'} alt={cp.name || user.name} />
                  ) : (
                    (cp.name || user.name || 'C')[0].toUpperCase()
                  )}
                </div>
                <span className="naukri-pct-pill">{candPercent}%</span>
              </div>
              <strong className="naukri-aside-name">{cp.name || user.name}</strong>
              <span className="naukri-aside-sub">{cp.headline || cp.location || 'Complete your resume headline'}</span>
              <button
                type="button"
                className="primary naukri-aside-btn"
                onClick={() => {
                  go('profile');
                  M(false);
                }}
              >
                {candPercent === 100 ? 'View profile' : 'Complete profile'}
              </button>
            </div>
          )}
          <div className="navtitle">{user ? 'Workspace' : 'Explore'}</div>
          {primaryNav.map(([p, n]) => {
            const NavIcon = navIcons[p] || Icons.Briefcase;
            return (
              <button
                key={p}
                className={page === p ? 'active' : ''}
                onClick={() => {
                  go(p);
                  M(false);
                }}
              >
                <NavIcon size={17} />
                <span>{n}</span>
              </button>
            );
          })}
          {user && (
            <>
              <div className="navtitle">Account & Support</div>
              {common.map(([p, n]) => {
                const NavIcon = navIcons[p] || Icons.Info;
                return (
                  <button
                    key={p}
                    className={page === p ? 'active' : ''}
                    onClick={() => {
                      go(p);
                      M(false);
                    }}
                  >
                    <NavIcon size={17} />
                    <span>{n}</span>
                  </button>
                );
              })}
              <div className="mob-aside-signout">
                <Action
                  kind="secondary"
                  run={async () => {
                    await api('/auth/logout', 'POST');
                    U(null);
                    M(false);
                    go('home');
                  }}
                >
                  <Icons.LogOut size={15} /> Sign out
                </Action>
              </div>
            </>
          )}
        </aside>

        <main key={user?.id || 'guest'}>{content}</main>
      </div>

      <footer className={'site-footer-band ' + (user ? 'has-bottom-nav' : '')}>
        <div className={'site-footer-wrap ' + (!user ? 'public' : '')}>
          <div className="site-footer">
            <div>
              <button className="brand" onClick={() => go('home')} style={{ marginBottom: 10, width: 'auto' }}>
                <BrandLogo size={30} />
                <span>
                  jobsandraa<span className="dot">.</span>
                </span>
              </button>
              <p className="muted" style={{ maxWidth: 240, lineHeight: 1.6 }}>
                Connecting ambitious talent with KYC-verified companies across India and remote teams.
              </p>
            </div>
            <div className={'footer-col ' + (footerOpen === 'explore' ? 'open' : '')}>
              <h4>
                <button type="button" className="footer-acc-btn" onClick={() => setFooterOpen(footerOpen === 'explore' ? '' : 'explore')}>
                  <span>{user ? 'Workspace' : 'Explore'}</span>
                  <span className="footer-acc-plus">{footerOpen === 'explore' ? '−' : '+'}</span>
                </button>
              </h4>
              <div className="site-footer-links">
                {user ? (
                  (links[user.role] || []).slice(0, 4).map(([p, n]) => (
                    <button key={p} onClick={() => go(p)}>
                      {n}
                    </button>
                  ))
                ) : (
                  <>
                    <button onClick={() => go('home')}>Home</button>
                    <button onClick={() => go('jobs')}>Browse jobs</button>
                    <button onClick={() => go('companies-directory')}>Hiring companies</button>
                    <button onClick={() => go('services')}>Career services</button>
                  </>
                )}
              </div>
            </div>
            <div className={'footer-col ' + (footerOpen === 'company' ? 'open' : '')}>
              <h4>
                <button type="button" className="footer-acc-btn" onClick={() => setFooterOpen(footerOpen === 'company' ? '' : 'company')}>
                  <span>Company</span>
                  <span className="footer-acc-plus">{footerOpen === 'company' ? '−' : '+'}</span>
                </button>
              </h4>
              <div className="site-footer-links">
                <button onClick={() => go('contact')}>Contact us</button>
                <button onClick={() => go('complaint')}>Submit a complaint</button>
                {user && <button onClick={() => go('support')}>Help & support</button>}
              </div>
            </div>
            <div className={'footer-col ' + (footerOpen === 'account' ? 'open' : '')}>
              <h4>
                <button type="button" className="footer-acc-btn" onClick={() => setFooterOpen(footerOpen === 'account' ? '' : 'account')}>
                  <span>{user ? 'Account' : 'Get started'}</span>
                  <span className="footer-acc-plus">{footerOpen === 'account' ? '−' : '+'}</span>
                </button>
              </h4>
              <div className="site-footer-links">
                {user ? (
                  <>
                    <button onClick={() => go('notifications')}>Notifications</button>
                    <button onClick={() => go('settings')}>Settings</button>
                    {['candidate', 'company_admin', 'hr'].includes(user.role) && (
                      <button onClick={() => go('billing')}>Plans & billing</button>
                    )}
                    {['candidate', 'company_admin', 'master_admin'].includes(user.role) && (
                      <button onClick={() => go('transactions')}>Transactions</button>
                    )}
                  </>
                ) : (
                  <>
                    <button onClick={() => go('login')}>Candidate login</button>
                    <button onClick={() => go('register')}>Employer register</button>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Jobsandraa · Find your next opportunity.</span>
            <span>Built for verified hiring & modern careers</span>
          </div>
        </div>
      </footer>

      {user && (
        <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
          {(user.role === 'candidate'
            ? [
                ['home', 'Home', Icons.Home || Icons.Sparkles],
                ['jobs', 'Jobs', Icons.Briefcase],
                ['applied', 'Applies', Icons.Send],
                ['profile', 'Profile', Icons.User],
              ]
            : primaryNav.slice(0, 4).map(([p, n]) => [p, n.split(' ')[0], navIcons[p] || Icons.Briefcase])
          ).map(([p, n, TabIcon]) => (
            <button key={p} type="button" className={page === p ? 'active' : ''} onClick={() => go(p)}>
              <TabIcon size={19} />
              <span>{n}</span>
            </button>
          ))}
        </nav>
      )}

      {notice && (
        <div role="status" className={'toast ' + (notice.error ? 'bad' : '')}>
          <span>{notice.text}</span>
          <button onClick={() => N(null)} aria-label="Dismiss notification">
            <Icons.X size={14} />
          </button>
        </div>
      )}
    </C.Provider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
