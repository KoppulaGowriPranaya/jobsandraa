import React, { useState } from 'react';
import { Icons } from './Icons.jsx';

const list = (v) => (Array.isArray(v) ? v : []);
const title = (k) => k.replaceAll('_', ' ').replace(/\b\w/g, (x) => x.toUpperCase());
const field = (key, label, type = 'text', options) => ({ key, label, type, options });
const select = (key, label, options) => field(key, label, 'select', options);
const currency = ['INR', 'USD', 'EUR', 'GBP', 'AED'];

const sections = [
  [
    'Basic details',
    [
      field('name', 'Full name'),
      field('headline', 'Resume headline'),
      select('career_stage', 'Work status', ['Fresher', 'Experienced']),
      field('experience_years', 'Experience (years)', 'number'),
      field('experience_months', 'Experience (months)', 'number'),
      field('location', 'Current city'),
      field('current_area', 'Current area / town'),
      field('outside_india', 'Outside India', 'checkbox'),
      field('current_salary', 'Annual salary', 'number'),
      select('salary_currency', 'Salary currency', currency),
      select('salary_breakdown', 'Salary breakdown', ['Fixed Salary', 'Fixed + Variable']),
      field('fixed_salary', 'Fixed annual salary', 'number'),
      field('variable_salary', 'Variable annual salary', 'number'),
      field('phone', 'Mobile number'),
      field('notice_period', 'Notice period'),
      field('searchable', 'Allow recruiters to discover my professional profile', 'checkbox'),
    ],
  ],
  [
    'Career preferences',
    [
      field('preferred_roles', 'Preferred job roles (up to 3)', 'tags'),
      field('preferred_cities', 'Preferred cities', 'tags'),
      field('expected_annual_salary', 'Expected annual salary', 'number'),
      select('expected_salary_currency', 'Currency', currency),
      field('job_types', 'Job type', 'choices', ['Permanent', 'Contractual']),
      field('employment_types', 'Employment type', 'choices', ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance']),
      select('preferred_shift', 'Preferred shift', ['Day', 'Night', 'Flexible']),
    ],
  ],
  ['Profile summary', [field('bio', 'Profile summary', 'textarea')]],
  [
    'Professional details',
    [
      field('industry', 'Current industry'),
      field('department', 'Current department'),
      field('role_category', 'Current role category'),
      field('current_job_role', 'Current job role'),
      field('category', 'Preferred job category'),
    ],
  ],
  ['Key skills', [field('skills', 'Skills / software name', 'tags')]],
  [
    'Personal details',
    [
      select('gender', 'Gender', ['Male', 'Female', 'Non-binary', 'Other', 'Prefer not to say']),
      select('marital_status', 'Marital status', ['Single / unmarried', 'Married', 'Other', 'Prefer not to say']),
      field('date_of_birth', 'Date of birth', 'date'),
      field('address', 'Address', 'textarea'),
      field('postal_code', 'Postal code'),
      field('more_personal_info', 'More info', 'textarea'),
      field('personal_category', 'Category (optional)'),
      field('work_permit', 'Work permit / work authorization'),
    ],
  ],
  [
    'Diversity & inclusion',
    [
      select('disability_status', 'Disability status', ['Do not have disability', 'Have disability', 'Prefer not to say']),
      field('military_experience', 'Military experience', 'textarea'),
      field('career_break', 'Career break', 'textarea'),
    ],
  ],
];

const records = [
  [
    'Employment',
    'employment_history',
    'employment',
    [
      field('designation', 'Designation'),
      field('company', 'Company'),
      select('employment_type', 'Employment type', ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance']),
      field('start_month', 'Start month', 'month'),
      field('end_month', 'End month', 'month'),
      field('current', 'Currently working here', 'checkbox'),
      field('location', 'Location'),
      field('notice_period', 'Notice period'),
      field('description', 'Job profile', 'textarea'),
    ],
  ],
  [
    'Projects',
    'project_history',
    'projects',
    [
      field('title', 'Project title'),
      field('client', 'Client / organization'),
      field('role', 'Role'),
      field('start_month', 'Start month', 'month'),
      field('end_month', 'End month', 'month'),
      select('status', 'Status', ['Ongoing', 'Completed']),
      field('skills', 'Skills used'),
      field('url', 'Project link', 'url'),
      field('description', 'Project details', 'textarea'),
    ],
  ],
  [
    'IT skills',
    'it_skills',
    null,
    [
      field('name', 'Software / tool name'),
      field('version', 'Version'),
      field('last_used', 'Last used (year)'),
      field('years', 'Experience years', 'number'),
      field('months', 'Experience months', 'number'),
    ],
  ],
  [
    'Education',
    'education_history',
    'education',
    [
      field('qualification', 'Qualification'),
      field('specialization', 'Specialization'),
      field('institution', 'College / university'),
      field('start_year', 'Start year'),
      field('end_year', 'End year'),
      select('course_type', 'Course type', ['Full Time', 'Part Time', 'Distance Learning']),
      field('grade', 'Grade / percentage'),
      field('description', 'Details', 'textarea'),
    ],
  ],
  [
    'Accomplishments',
    'accomplishments',
    'certifications',
    [
      select('kind', 'Accomplishment type', ['Research publication', 'Patent', 'Certification', 'Work sample', 'Online profile', 'Presentation']),
      field('title', 'Title'),
      field('issuer', 'Issuer / organization'),
      field('credential_id', 'Credential / reference ID'),
      field('issued_on', 'Issued on', 'date'),
      field('expires_on', 'Expires on', 'date'),
      field('url', 'Reference link', 'url'),
      field('description', 'Description', 'textarea'),
    ],
  ],
  [
    'Languages',
    'languages',
    null,
    [
      field('name', 'Language'),
      select('proficiency', 'Proficiency', ['Beginner', 'Intermediate', 'Advanced', 'Native / bilingual']),
      field('read', 'Read', 'checkbox'),
      field('write', 'Write', 'checkbox'),
      field('speak', 'Speak', 'checkbox'),
    ],
  ],
];

const sectionIcons = {
  'Basic details': Icons.User,
  'Career preferences': Icons.Sparkles,
  'Profile summary': Icons.FileText,
  'Professional details': Icons.Briefcase,
  'Key skills': Icons.Layers,
  'Personal details': Icons.ShieldCheck,
  'Diversity & inclusion': Icons.Users,
  Employment: Icons.Building,
  Projects: Icons.Layers,
  'IT skills': Icons.Settings,
  Education: Icons.Award,
  Accomplishments: Icons.Award,
  Languages: Icons.Globe,
  'Profile photo': Icons.Camera,
  Resume: Icons.FileText,
  'Certificates & documents': Icons.Award,
  'Video profile': Icons.Video,
};

function valText(v) {
  return Array.isArray(v)
    ? v.join(', ')
    : typeof v === 'boolean'
      ? v
        ? 'Yes'
        : 'No'
      : v === null || v === undefined || v === ''
        ? 'Not provided'
        : String(v);
}

function Summary({ fields, values }) {
  const filled = fields.filter(
    (f) => values[f.key] !== undefined && values[f.key] !== null && values[f.key] !== '' && (!Array.isArray(values[f.key]) || values[f.key].length)
  );
  if (!filled.length) {
    return <p className="muted" style={{ marginTop: 14 }}>No details added in this section yet.</p>;
  }
  return (
    <dl className={`cp-summary ${filled.length === 1 ? 'single-col' : ''}`}>
      {filled.map((f) => {
        const val = values[f.key];
        const isArray = Array.isArray(val);
        const isLong = f.type === 'textarea' || (typeof val === 'string' && val.length > 75);
        return (
          <div key={f.key} className={isLong || (isArray && val.length > 3) ? 'wide' : ''}>
            <dt>{f.label}</dt>
            <dd>
              {isArray ? (
                <span className="cp-val-pills">
                  {val.map((item, idx) => (
                    <span key={idx} className="cp-val-pill">
                      {item}
                    </span>
                  ))}
                </span>
              ) : (
                valText(val)
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

const skillSuggestions = (p) => {
  const s = [...list(p.skills), p.current_job_role, p.headline, p.category, p.industry].join(' ').toLowerCase();
  return [
    ...new Set([
      ...(/python|data|machine learning|analytics/.test(s)
        ? ['Data Analysis', 'Data Visualization', 'SQL', 'Pandas', 'Machine Learning', 'Statistics', 'Python']
        : []),
      ...(/software|developer|java|react|web|python/.test(s)
        ? ['Git', 'REST APIs', 'Object-Oriented Programming', 'JavaScript', 'Cloud Computing', 'Software Development']
        : []),
      'Problem Solving',
      'Communication',
      'Technical Documentation',
      'Project Management',
    ]),
  ].filter((x) => !list(p.skills).some((k) => k.toLowerCase() === x.toLowerCase()));
};

function Tags({ value, onChange, max = 100, suggestions = [] }) {
  const [text, T] = useState('');
  function add(s) {
    const next = [...list(value)];
    for (const x of s.split(',').map((x) => x.trim()).filter(Boolean)) {
      if (next.length < max && !next.some((k) => k.toLowerCase() === x.toLowerCase())) next.push(x);
    }
    onChange(next);
    T('');
  }
  return (
    <div>
      <div className="cp-tag-input">
        <input
          value={text}
          placeholder="Type and press Enter or comma"
          onChange={(e) => T(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add(text);
            }
          }}
        />
        <button type="button" className="secondary" disabled={!text.trim() || list(value).length >= max} onClick={() => add(text)}>
          <Icons.Plus size={15} /> Add
        </button>
      </div>
      <div className="cp-chips">
        {list(value).map((v, i) => (
          <button type="button" className="cp-chip selected" key={i} onClick={() => onChange(value.filter((_, j) => i !== j))}>
            {v} ×
          </button>
        ))}
      </div>
      {suggestions.length > 0 && (
        <>
          <p className="muted" style={{ marginTop: 8, marginBottom: 4 }}>Suggested skills (based on your profile)</p>
          <div className="cp-chips">
            {suggestions
              .filter((s) => !list(value).some((v) => v.toLowerCase() === s.toLowerCase()))
              .map((s) => (
                <button type="button" key={s} className="cp-chip" onClick={() => add(s)}>
                  {s} +
                </button>
              ))}
          </div>
        </>
      )}
    </div>
  );
}

function Input({ f, v, set, profile }) {
  let el;
  const update = (e) => set(e.target.value);
  switch (f.type) {
    case 'tags':
      el = (
        <Tags
          value={v}
          onChange={set}
          max={f.key === 'preferred_roles' ? 3 : f.key === 'preferred_cities' ? 20 : 100}
          suggestions={f.key === 'skills' ? skillSuggestions(profile) : []}
        />
      );
      break;
    case 'choices':
      el = (
        <div className="cp-chips">
          {f.options.map((o) => (
            <button
              type="button"
              key={o}
              className={'cp-chip ' + (list(v).includes(o) ? 'selected' : '')}
              aria-pressed={list(v).includes(o)}
              onClick={() => set(list(v).includes(o) ? v.filter((x) => x !== o) : [...list(v), o])}
            >
              {o} {list(v).includes(o) ? '×' : '+'}
            </button>
          ))}
        </div>
      );
      break;
    case 'select':
      el = (
        <select value={v ?? ''} onChange={update}>
          <option value="">Choose / not provided</option>
          {f.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      );
      break;
    case 'checkbox':
      el = <input type="checkbox" checked={!!v} onChange={(e) => set(e.target.checked)} />;
      break;
    case 'textarea':
      el = <textarea rows={4} value={v ?? ''} onChange={update} />;
      break;
    default:
      el = (
        <input
          type={f.type}
          value={v ?? ''}
          min={f.type === 'number' ? 0 : undefined}
          max={f.key === 'experience_months' || f.key === 'months' ? 11 : undefined}
          step={f.type === 'number' && f.key.includes('salary') ? '0.01' : f.key === 'experience_years' ? 'any' : undefined}
          onChange={(e) => set(f.type === 'number' ? (e.target.value === '' ? null : Number(e.target.value)) : e.target.value)}
        />
      );
  }
  return (
    <div className={'field cp-field ' + (f.type === 'checkbox' ? 'cp-check' : '')}>
      <span>{f.label}</span>
      {el}
    </div>
  );
}

function EditForm({ fields, initial, profile, onSave, onCancel }) {
  const [v, V] = useState(() => ({ ...initial }));
  const [busy, B] = useState(false);
  const [error, E] = useState('');
  return (
    <form
      className="cp-form"
      onSubmit={async (e) => {
        e.preventDefault();
        B(true);
        E('');
        try {
          await onSave(v);
        } catch (err) {
          E(err.message);
        } finally {
          B(false);
        }
      }}
    >
      <div className="cp-fields">
        {fields
          .filter(
            (f) =>
              !(v.career_stage === 'Fresher' && ['experience_years', 'experience_months'].includes(f.key)) &&
              !(v.current && f.key === 'end_month') &&
              !(v.salary_breakdown !== 'Fixed + Variable' && ['fixed_salary', 'variable_salary'].includes(f.key))
          )
          .map((f) => (
            <Input key={f.key} f={f} v={v[f.key]} profile={profile} set={(x) => V((old) => ({ ...old, [f.key]: x }))} />
          ))}
      </div>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <div className="actions cp-actions">
        <button type="button" disabled={busy} className="secondary" onClick={onCancel}>
          Cancel
        </button>
        <button className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}

function normalized(p) {
  return {
    ...p,
    preferred_roles: list(p.preferred_roles).length ? p.preferred_roles : p.preferred_role ? [p.preferred_role] : [],
    preferred_cities: list(p.preferred_cities).length ? p.preferred_cities : p.preferred_location ? [p.preferred_location] : [],
    employment_types: list(p.employment_types).length ? p.employment_types : p.employment_type ? [p.employment_type] : [],
    searchable: p.searchable !== false,
  };
}

const slug = (s) => 'sec-' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function Section({ name, fields, p, save }) {
  const [edit, E] = useState(false);
  const priv = ['Personal details', 'Diversity & inclusion'].includes(name);
  const SecIcon = sectionIcons[name] || Icons.User;
  return (
    <section id={slug(name)} className="panel cp-section">
      <div className="line">
        <div className="cp-section-head">
          <span className="teal-badge soft" style={{ width: 34, height: 34, borderRadius: 9 }}>
            <SecIcon size={17} />
          </span>
          <h2>{name}</h2>
        </div>
        {!edit && (
          <button className="secondary" onClick={() => E(true)}>
            <Icons.Edit size={14} /> Edit
          </button>
        )}
      </div>
      {priv && <p className="muted" style={{ marginTop: 8 }}>Optional. Personal and diversity details are private; work authorization is professional information.</p>}
      {name === 'Basic details' && <p className="muted" style={{ marginTop: 8 }}>Verified login email: <strong>{p.email}</strong>. Mobile is a contact number, not OTP verified.</p>}
      {edit ? (
        <EditForm
          fields={fields}
          initial={Object.fromEntries(fields.filter((f) => p[f.key] !== undefined).map((f) => [f.key, p[f.key]]))}
          profile={p}
          onCancel={() => E(false)}
          onSave={async (v) => {
            if (name === 'Basic details') {
              if (v.experience_years === null) v.experience_years = 0;
              if (v.salary_breakdown === 'Fixed Salary') {
                v.fixed_salary = v.current_salary ?? null;
                v.variable_salary = 0;
              }
            }
            if (v.date_of_birth === '') v.date_of_birth = null;
            await save(v);
            E(false);
          }}
        />
      ) : (
        <Summary fields={fields} values={p} />
      )}
    </section>
  );
}

function RecordSection({ def, p, save }) {
  const [name, key, legacy, fields] = def;
  const [edit, E] = useState(null);
  const [error, Err] = useState('');
  const [busy, B] = useState(false);
  const rows = list(p[key]);
  const SecIcon = sectionIcons[name] || Icons.Layers;
  return (
    <section id={slug(name)} className="panel cp-section">
      <div className="line">
        <div className="cp-section-head">
          <span className="teal-badge soft" style={{ width: 34, height: 34, borderRadius: 9 }}>
            <SecIcon size={17} />
          </span>
          <h2>{name}</h2>
        </div>
        {edit === null && (
          <button className="secondary" onClick={() => E(-1)}>
            <Icons.Plus size={14} /> Add {name.toLowerCase()}
          </button>
        )}
      </div>
      {legacy && p[legacy] && (
        <details className="cp-legacy">
          <summary>Previously entered details</summary>
          <p>{p[legacy]}</p>
        </details>
      )}
      {rows.length === 0 && edit === null && <p className="muted" style={{ marginTop: 10 }}>Add {name.toLowerCase()} to strengthen your profile.</p>}
      {rows.map((r, i) => (
        <div className="cp-record" key={i}>
          <h3>{r.title || r.name || r.designation || r.qualification || name}</h3>
          <Summary fields={fields} values={r} />
          {edit === null && (
            <div className="actions">
              <button className="secondary" onClick={() => E(i)}>
                <Icons.Edit size={14} /> Edit
              </button>
              <button
                className="secondary"
                disabled={busy}
                onClick={async () => {
                  if (!window.confirm('Remove this entry?')) return;
                  B(true);
                  Err('');
                  try {
                    await save({ [key]: rows.filter((_, j) => j !== i) });
                  } catch (e) {
                    Err(e.message);
                  } finally {
                    B(false);
                  }
                }}
              >
                <Icons.Trash size={14} /> Remove
              </button>
            </div>
          )}
        </div>
      ))}
      {error && <div className="error">{error}</div>}
      {edit !== null && (
        <EditForm
          fields={fields}
          initial={edit < 0 ? (key === 'accomplishments' ? { kind: 'Certification' } : {}) : rows[edit]}
          profile={p}
          onCancel={() => E(null)}
          onSave={async (v) => {
            const first = key === 'accomplishments' ? 'title' : fields[0].key;
            if (!String(v[first] || '').trim()) throw Error('Enter ' + title(first));
            for (const k of ['years', 'months']) if (v[k] === null) v[k] = 0;
            if (v.current) v.end_month = '';
            await save({ [key]: edit < 0 ? [...rows, v] : rows.map((r, i) => (i === edit ? v : r)) });
            E(null);
          }}
        />
      )}
    </section>
  );
}

function Media({ kind, name, p, docs, api, save, refresh }) {
  const [file, F] = useState(null);
  const [busy, B] = useState(false);
  const [error, E] = useState('');
  const [inputKey, K] = useState(0);
  const filtered = docs.filter((x) => x.kind === kind);
  const key = kind === 'profile_image' ? 'profile_image_id' : kind === 'profile_video' ? 'profile_video_id' : null;
  const accept = {
    resume: '.pdf,.doc,.docx',
    profile_image: '.jpg,.jpeg,.png,.webp',
    profile_video: '.mp4,.webm',
    certificate: '.pdf,.jpg,.jpeg,.png',
  }[kind];
  const SecIcon = sectionIcons[name] || Icons.FileText;

  return (
    <section id={slug(name)} className="panel cp-section">
      <div className="line">
        <div className="cp-section-head">
          <span className="teal-badge soft" style={{ width: 34, height: 34, borderRadius: 9 }}>
            <SecIcon size={17} />
          </span>
          <div>
            <h2>{name}</h2>
            <p className="muted" style={{ margin: 0 }}>Stored privately in OneDrive · Accepted: {accept}</p>
          </div>
        </div>
      </div>

      <div className="cp-upload-box">
        <label className="cp-file-drop">
          <input
            key={inputKey}
            type="file"
            accept={accept}
            onChange={(e) => F(e.target.files[0])}
          />
          <span className="cp-file-ic">
            <Icons.Upload size={16} />
          </span>
          <span className="cp-file-meta">
            <strong>{file ? file.name : 'Choose a file to upload'}</strong>
            <small>{file ? `${(file.size / 1024).toFixed(0)} KB ready` : `Supported formats: ${accept}`}</small>
          </span>
        </label>
        <button
          className="dark-cta"
          disabled={!file || busy}
          onClick={async () => {
            B(true);
            E('');
            try {
              const form = new FormData();
              form.append('file', file);
              form.append('kind', kind);
              const doc = await api('/documents', 'POST', form);
              refresh();
              F(null);
              K((x) => x + 1);
              if (key) await save({ [key]: doc.id });
            } catch (e) {
              E(e.message);
            } finally {
              B(false);
            }
          }}
        >
          <Icons.Upload size={15} /> {busy ? 'Uploading…' : 'Upload file'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}
      {filtered.map((d) => (
        <div className="cp-record" key={d.id}>
          <div className="line">
            <div>
              <strong>{d.filename}</strong>
              <p className="muted">{d.created_at ? new Date(d.created_at).toLocaleDateString() : ''}</p>
            </div>
            {((key && p[key] === d.id) || (kind === 'certificate' && list(p.certificate_ids).includes(d.id))) && (
              <span className="tag tag--success">Selected on profile</span>
            )}
          </div>
          {key && p[key] === d.id &&
            (kind === 'profile_image' ? (
              <img className="cp-avatar" alt="Selected profile" src={'/api/documents/' + d.id + '/download?preview=true'} />
            ) : (
              <video className="cp-video" controls preload="metadata" src={'/api/documents/' + d.id + '/download?preview=true'} />
            ))}
          <div className="actions">
            <a className="secondary" href={'/api/documents/' + d.id + '/download'}>
              <Icons.Download size={14} /> Download
            </a>
            {key && (
              <button
                className="secondary"
                disabled={busy}
                onClick={async () => {
                  B(true);
                  E('');
                  try {
                    await save({ [key]: p[key] === d.id ? '' : d.id });
                  } catch (e) {
                    E(e.message);
                  } finally {
                    B(false);
                  }
                }}
              >
                {p[key] === d.id ? 'Remove from profile' : 'Use on profile'}
              </button>
            )}
            {kind === 'certificate' && (
              <button
                className="secondary"
                disabled={busy}
                onClick={async () => {
                  B(true);
                  E('');
                  try {
                    await save({
                      certificate_ids: list(p.certificate_ids).includes(d.id)
                        ? p.certificate_ids.filter((x) => x !== d.id)
                        : [...list(p.certificate_ids), d.id],
                    });
                  } catch (e) {
                    E(e.message);
                  } finally {
                    B(false);
                  }
                }}
              >
                {list(p.certificate_ids).includes(d.id) ? 'Unselect certificate' : 'Select certificate'}
              </button>
            )}
          </div>
        </div>
      ))}
      {!filtered.length && <p className="muted">No files uploaded yet.</p>}
    </section>
  );
}

export default function CandidateProfile({ initial, api, docs, refreshDocs, toast }) {
  const [raw, R] = useState(initial);
  const [mediaBusy, MB] = useState(false);
  const p = normalized(raw);
  const save = async (v) => {
    const result = await api('/candidate/profile', 'PATCH', v);
    R(result);
    toast('Profile updated');
  };
  const filled = [
    p.name,
    p.headline,
    p.location,
    p.bio,
    list(p.skills).length,
    p.industry,
    list(p.preferred_roles).length,
    list(p.preferred_cities).length,
    list(p.education_history).length || p.education,
    list(p.employment_history).length || p.employment || p.career_stage === 'Fresher',
    docs.some((x) => x.kind === 'resume'),
  ];
  const percent = Math.round((100 * filled.filter(Boolean).length) / filled.length);
  const sec = (i) => <Section key={sections[i][0]} name={sections[i][0]} fields={sections[i][1]} p={p} save={save} />;
  const rec = (i) => <RecordSection key={records[i][1]} def={records[i]} p={p} save={save} />;
  const media = (kind, name) => <Media key={kind} kind={kind} name={name} p={p} docs={docs} api={api} save={save} refresh={refreshDocs} />;
  const quickLinks = [
    ['Basic details', 'Basic'],
    ['Career preferences', 'Preferences'],
    ['Resume', 'Resume'],
    ['Key skills', 'Skills'],
    ['Employment', 'Employment'],
    ['Projects', 'Projects'],
    ['Education', 'Education'],
    ['Personal details', 'Privacy'],
  ];

  return (
    <div className="cp-layout">
      <section className="panel cp-hero">
        <div className="cp-hero-left">
          <div className="cp-avatar-wrap">
            <svg className="cp-mob-ring" width="80" height="80" viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r="36" fill="none" stroke="#E7E7F1" strokeWidth="4.5" />
              <circle
                cx="40"
                cy="40"
                r="36"
                fill="none"
                stroke={percent >= 80 ? '#16A34A' : '#7C3AED'}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={226.19}
                strokeDashoffset={226.19 - (226.19 * percent) / 100}
                transform="rotate(-90 40 40)"
              />
            </svg>
            <div className="cp-hero-avatar">
              {p.profile_image_id ? (
                <img src={'/api/documents/' + p.profile_image_id + '/download?preview=true'} alt={p.name || 'Profile'} />
              ) : (
                (p.name || 'C')[0].toUpperCase()
              )}
            </div>
            <span className={'cp-mob-pct ' + (percent >= 80 ? 'high' : '')}>{percent}%</span>
          </div>
          <div style={{ minWidth: 0 }}>
            <h2>{p.name || 'Your profile'}</h2>
            <p>
              {p.headline || 'Add a resume headline'} · {p.location || 'Add city'}
            </p>
            <div className="actions" style={{ marginTop: 8, marginBottom: 0 }}>
              {p.career_stage && <span className="pill-highlight">{p.career_stage}</span>}
              {p.searchable && (
                <span className="tag tag--success">
                  <Icons.Eye size={12} /> Discoverable by recruiters
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="ring-box">
          <svg className="ring-svg" width="64" height="64" viewBox="0 0 64 64" aria-label={`Profile ${percent}% complete`}>
            <circle cx="32" cy="32" r="26" fill="none" stroke="#E7E3F3" strokeWidth="6" />
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke={percent >= 80 ? '#16A34A' : '#6D28D9'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={163.36}
              strokeDashoffset={163.36 - (163.36 * percent) / 100}
            />
          </svg>
          <div>
            <strong style={{ fontSize: 18, display: 'block', lineHeight: 1.1 }}>{percent}% complete</strong>
            <small className="muted">
              {percent === 100 ? 'All key sections ready' : 'Add details for higher matches'}
            </small>
          </div>
        </div>
      </section>

      <nav className="cp-nav-pills" aria-label="Profile sections">
        {quickLinks.map(([target, label]) => (
          <a key={target} href={'#' + slug(target)} onClick={(e) => { e.preventDefault(); document.getElementById(slug(target))?.scrollIntoView({ behavior: 'smooth' }); }}>
            {label}
          </a>
        ))}
      </nav>

      {sec(0)}
      {sec(1)}
      {media('profile_image', 'Profile photo')}
      {media('resume', 'Resume')}
      {sec(2)}
      {sec(3)}
      {sec(4)}
      {rec(0)}
      {rec(1)}
      {rec(2)}
      {rec(3)}
      {rec(4)}
      {media('certificate', 'Certificates & documents')}
      {sec(5)}
      {sec(6)}
      {rec(5)}
      {media('profile_video', 'Video profile')}

      <section className="panel cp-section">
        <div className="cp-section-head">
          <span className="teal-badge soft" style={{ width: 34, height: 34, borderRadius: 9 }}>
            <Icons.ShieldCheck size={17} />
          </span>
          <h2>Application media sharing</h2>
        </div>
        <p className="muted" style={{ marginTop: 8 }}>
          Your selected photo, video and certificates are shared only with companies you apply to, if enabled. Previously submitted applications keep their original documents.
        </p>
        <label className="cp-sharing">
          <input
            type="checkbox"
            disabled={mediaBusy}
            checked={!!p.share_profile_media}
            onChange={async (e) => {
              MB(true);
              try {
                await save({ share_profile_media: e.target.checked });
              } catch (err) {
                toast(err.message, true);
              } finally {
                MB(false);
              }
            }}
          />
          Share selected profile media with my future applications
        </label>
      </section>
    </div>
  );
}

export function ProfessionalDetails({ profile, media = [] }) {
  const privateKeys = new Set([
    'current_area',
    'outside_india',
    'searchable',
    'gender',
    'marital_status',
    'date_of_birth',
    'address',
    'postal_code',
    'more_personal_info',
    'personal_category',
    'disability_status',
    'military_experience',
    'career_break',
  ]);
  const p = normalized(profile || {});
  return (
    <div className="cp-review">
      {p.email && (
        <p>
          <strong>Email:</strong> {p.email}
        </p>
      )}
      {sections.map(([name, fields]) => {
        const f = fields.filter((x) => !privateKeys.has(x.key));
        return f.some((x) => p[x.key] !== undefined && p[x.key] !== '' && p[x.key] !== null && (!Array.isArray(p[x.key]) || p[x.key].length)) ? (
          <section key={name} style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12, marginTop: 12 }}>
            <h3>{name === 'Personal details' ? 'Work authorization' : name}</h3>
            <Summary fields={f} values={p} />
          </section>
        ) : null;
      })}
      {records.map(([name, key, legacy, fields]) =>
        list(p[key]).length || (legacy && p[legacy]) ? (
          <section key={key} style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12, marginTop: 12 }}>
            <h3>{name}</h3>
            {list(p[key]).map((r, i) => (
              <div className="cp-record" key={i}>
                <Summary fields={fields} values={r} />
              </div>
            ))}
            {legacy && p[legacy] && <p>{p[legacy]}</p>}
          </section>
        ) : null
      )}
      {p.expected_salary && !p.expected_annual_salary && <p>Expected salary: {p.expected_salary}</p>}
      {media.length > 0 && (
        <section style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12, marginTop: 12 }}>
          <h3>Shared profile media</h3>
          {media.map((d) => (
            <div key={d.id} className="cp-record">
              <strong>{d.filename}</strong>
              {d.kind === 'profile_image' && (
                <img className="cp-avatar" src={'/api/documents/' + d.id + '/download?preview=true'} alt="Shared profile" />
              )}
              {d.kind === 'profile_video' && (
                <video className="cp-video" controls preload="none" src={'/api/documents/' + d.id + '/download?preview=true'} />
              )}
              <a className="secondary" href={'/api/documents/' + d.id + '/download'}>
                <Icons.Download size={14} /> Download {title(d.kind)}
              </a>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
