import React, { useEffect, useState } from 'react';
import { Icons, GlassCluster } from './Icons.jsx';

const money = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format((n || 0) / 100);
const date = (s) => (s ? new Date(s).toLocaleString() : '—');
const title = (s) => String(s || '').replaceAll('_', ' ');
const terms = (p) =>
  `${p.quota == null ? 'Unlimited actions' : p.quota + ' ' + (p.audience === 'company' ? 'job posts' : 'job applications')} · ${p.duration_days == null ? 'No expiry' : p.duration_days + ' days'}`;
const reqAmount = (s) => {
  if (!/^\d+(\.\d{1,2})?$/.test(String(s))) throw Error('Enter a valid rupee amount (maximum two decimals)');
  const [a, b = ''] = String(s).split('.');
  const n = Number(a) * 100 + Number(b.padEnd(2, '0'));
  if (!Number.isSafeInteger(n)) throw Error('Invalid amount');
  return n;
};
const optionalInt = (s) => (s === '' || s == null ? null : Number(s));

const statusTone = (status) => {
  const s = String(status || '').toLowerCase();
  if (['success', 'active', 'manual_approved', 'usable'].includes(s)) return 'tag--success';
  if (['pending', 'authorized', 'creating', 'partially_refunded'].includes(s)) return 'tag--warning';
  if (['failed', 'order_creation_failed', 'revoked', 'expired', 'refunded'].includes(s)) return 'tag--danger';
  return 'tag--info';
};

function useLoad(api, path) {
  const [data, D] = useState(null);
  const [error, E] = useState('');
  const [version, V] = useState(0);
  useEffect(() => {
    let alive = true;
    E('');
    if (!path) {
      D(null);
      return;
    }
    api(path)
      .then((x) => alive && D(x))
      .catch((e) => alive && E(e.message));
    return () => {
      alive = false;
    };
  }, [path, version]);
  return { data, error, reload: () => V((x) => x + 1) };
}

function Load({ state, children }) {
  return state.error ? (
    <p className="error">{state.error}</p>
  ) : state.data == null ? (
    <div className="panel">
      <p className="muted" style={{ margin: 0 }}>Loading billing details…</p>
    </div>
  ) : (
    children(state.data)
  );
}

function Btn({ run, children, toast, secondary = false, dark = false }) {
  const [busy, B] = useState(false);
  return (
    <button
      type="button"
      className={dark ? 'dark-cta' : secondary ? 'secondary' : 'primary'}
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

function Field({ label, value, set, type = 'text', options, placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      {options ? (
        <select value={value} onChange={(e) => set(e.target.value)}>
          {options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      ) : type === 'checkbox' ? (
        <input type="checkbox" checked={!!value} onChange={(e) => set(e.target.checked)} />
      ) : (
        <input
          type={type}
          value={value ?? ''}
          onChange={(e) => set(e.target.value)}
          placeholder={placeholder}
          min={type === 'number' ? '0' : undefined}
          step={type === 'number' ? 'any' : undefined}
        />
      )}
    </label>
  );
}

function Grants({ items, api, toast, reload, admin = false }) {
  const [notes, N] = useState({});
  return (
    <div>
      {items.length === 0 && <p className="muted">No credit grants or packages yet.</p>}
      {items.map((g) => {
        const badgeLabel = g.revoked_at ? 'Revoked' : !g.active ? 'Expired' : g.usable ? 'Active' : 'Quota exhausted';
        const pct = g.quota ? Math.min(100, Math.round((Math.max(0, g.quota - g.used) / g.quota) * 100)) : 100;
        return (
          <div className="billing-grant" key={g.id}>
            <div className="line">
              <strong>{g.name}</strong>
              <span className={'tag ' + statusTone(badgeLabel)}>{badgeLabel}</span>
            </div>
            <p style={{ marginTop: 4 }}>
              {g.quota == null ? 'Unlimited credits' : `${Math.max(0, g.quota - g.used)} / ${g.quota} remaining`} · {g.used} used · Expires{' '}
              {g.expires_at ? date(g.expires_at) : 'Never'}
            </p>
            {g.quota != null && (
              <div className="grant-progress" aria-hidden="true">
                <div className="grant-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            )}
            <small className="muted">
              Grant: {g.id} · Transaction: {g.transaction_id}
            </small>
            {g.revoke_note && <p style={{ marginTop: 6 }}>{g.revoke_note}</p>}
            {admin && !g.revoked_at && (
              <div className="actions">
                <input
                  aria-label="Revocation reason"
                  placeholder="Reason for revocation"
                  value={notes[g.id] || ''}
                  onChange={(e) => N({ ...notes, [g.id]: e.target.value })}
                />
                <Btn
                  secondary
                  toast={toast}
                  run={async () => {
                    await api('/billing/admin/grants/' + g.id + '/revoke', 'POST', { note: notes[g.id] || '' });
                    toast('Access grant revoked');
                    reload();
                  }}
                >
                  Revoke grant
                </Btn>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Summary({ s }) {
  const unit = s.audience === 'company' ? 'posting' : 'application';
  const free = s.mode === 'unlimited_free';
  const trial = s.mode === 'free_quota';
  return (
    <>
      <div className="billing-summary">
        <div className="billing-stat-card">
          <small>Access mode</small>
          <h2>{free ? 'Unlimited free' : trial ? 'Free quota + paid' : 'Paid access'}</h2>
          {s.policy.free_for_all && <span className="pill-highlight">Global free override</span>}
        </div>
        <div className="billing-stat-card">
          <small>New job {unit}</small>
          <h2 style={{ color: s.can_use ? '#15803d' : '#b45309' }}>{s.can_use ? 'Enabled' : 'Plan required'}</h2>
        </div>
        <div className="billing-stat-card">
          <small>Total {unit} credits</small>
          <h2>{s.remaining == null ? 'Unlimited' : s.remaining}</h2>
        </div>
        <div className="billing-stat-card">
          <small>Free credits remaining</small>
          <h2>{free ? 'Unlimited' : s.free_remaining ?? 0}</h2>
          <small>
            {s.free_used ?? 0} trial used · limit {s.free_limit ?? 0}
          </small>
        </div>
        <div className="billing-stat-card">
          <small>Paid / manual remaining</small>
          <h2>{s.paid_remaining == null ? 'Unlimited' : s.paid_remaining}</h2>
        </div>
      </div>
      {free ? (
        <p className="muted">No payment is needed. Free actions do not deduct paid credits or limited trial credits.</p>
      ) : trial ? (
        <p className="muted">
          Free credits are used first. When they run out, a valid paid or manually granted package is required for new{' '}
          {unit === 'posting' ? 'job postings' : 'applications'}.
          {s.audience === 'company' ? ' Existing jobs and applications remain accessible under this free-quota policy. All company HR members share the allowance.' : ''}
        </p>
      ) : null}
    </>
  );
}

let checkoutPromise;
function checkout() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!checkoutPromise)
    checkoutPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(Error('Razorpay checkout unavailable')));
      script.onerror = () => reject(Error('Could not load Razorpay checkout'));
      document.head.appendChild(script);
    }).catch((e) => {
      checkoutPromise = null;
      throw e;
    });
  return checkoutPromise;
}

export function Billing({ api, user, toast, go }) {
  const s = useLoad(api, '/billing/status');
  const [busy, B] = useState('');
  async function pay(p) {
    B(p.id);
    let opened = false;
    try {
      const R = await checkout();
      const order = await api('/billing/orders', 'POST', { plan_id: p.id });
      let ended = false;
      const finish = () => {
        if (!ended) {
          ended = true;
          B('');
          s.reload();
        }
      };
      const report = async (status, note, close = true) => {
        try {
          await api('/billing/orders/' + order.transaction_id + '/client-event', 'POST', { status, note: note || '' });
        } catch {}
        finally {
          if (close) finish();
        }
      };
      const r = new R({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: 'Jobsandraa',
        description: order.name,
        order_id: order.order_id,
        prefill: { email: order.email },
        handler: async (response) => {
          try {
            const t = await api('/billing/orders/' + order.transaction_id + '/verify', 'POST', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast(t.status === 'success' ? 'Payment verified. Plan activated.' : 'Payment pending verification. Check Transactions.');
            go('transactions');
          } catch (e) {
            toast(e.message + ' — check Transactions before paying again.', true);
            go('transactions');
          } finally {
            finish();
          }
        },
        modal: {
          ondismiss: () => {
            report('dismissed', 'Checkout closed');
            toast('Checkout closed. Check Transactions for final payment status.');
          },
        },
        theme: { color: '#6d28d9' },
      });
      r.on('payment.failed', (response) => {
        report('checkout_failed', String(response.error?.description || 'Checkout failed').slice(0, 500), false);
        toast('Payment attempt failed. Check Transactions for verified status.', true);
      });
      r.open();
      opened = true;
    } catch (e) {
      toast(e.message, true);
    } finally {
      if (!opened) B('');
    }
  }

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Plans & billing</h1>
          <p>{user.role === 'hr' ? 'Company access is managed by your Company Admin.' : 'Choose a package, activate access and track usage.'}</p>
        </div>
        {user.role !== 'hr' && (
          <div className="actions" style={{ margin: 0 }}>
            <button className="secondary" onClick={() => go('transactions')}>
              <Icons.Receipt size={15} /> View transactions
            </button>
            <button className="secondary" onClick={s.reload}>
              Refresh access
            </button>
          </div>
        )}
      </div>

      <Load state={s}>
        {(d) => (
          <>
            <Summary s={d} />
            {user.role !== 'hr' && (
              <>
                {d.mode === 'unlimited_free' ? (
                  <div className="showcase-band">
                    <div className="showcase-header" style={{ marginBottom: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <span className="teal-badge">
                          <Icons.Sparkles size={20} />
                        </span>
                        <div>
                          <h2>Free access is enabled</h2>
                          <p>No purchase is needed. You can continue using Jobsandraa without payment.</p>
                        </div>
                      </div>
                      <span className="tag tag--success">Active</span>
                    </div>
                  </div>
                ) : (
                  <section className="showcase-band">
                    <div className="showcase-header">
                      <div>
                        <h2>More ways to grow</h2>
                        <p>One-time payment. Instant activation after verification with no automatic renewal.</p>
                      </div>
                      {d.audience === 'company' && <span className="tag tag--info">Shared across company HR</span>}
                    </div>

                    {!d.razorpay_enabled && (
                      <p className="error">Online payment is not configured. Contact support for manual activation.</p>
                    )}
                    {d.razorpay_enabled && d.razorpay_webhook_configured === false && (
                      <p className="muted" style={{ marginBottom: 14 }}>
                        Checkout is available. If payment is interrupted or remains pending, open Transactions and select Verify with Razorpay before paying again.
                      </p>
                    )}

                    <div className="billing-grid">
                      {d.plans.map((p, idx) => {
                        const PlanIcon = idx % 3 === 0 ? Icons.Sparkles : idx % 3 === 1 ? Icons.Briefcase : Icons.TrendingUp;
                        return (
                          <div className="billing-plan" key={p.id}>
                            <div className="billing-plan-head">
                              <span className="teal-badge">
                                <PlanIcon size={20} />
                              </span>
                              <span className="pill-highlight">{p.quota == null ? 'Unlimited' : `${p.quota} credits`}</span>
                            </div>
                            <div>
                              <h2>{p.name}</h2>
                              <p className="billing-plan-desc">{p.description || terms(p)}</p>
                            </div>
                            <div className="billing-plan-footer">
                              <div className="billing-price-block">
                                <span className="pill-highlight">One-time</span>
                                <strong className="billing-price">{money(p.amount_paise)}</strong>
                                <span className="billing-terms">{terms(p)}</span>
                              </div>
                              <button className="dark-cta" disabled={!!busy || !d.razorpay_enabled} onClick={() => pay(p)}>
                                {busy === p.id ? 'Checkout…' : 'Pay now'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {!d.plans.length && <p className="muted">No plans assigned. Contact support or your administrator.</p>}
                  </section>
                )}
              </>
            )}

            <div className="panel">
              <h2 style={{ marginBottom: 12 }}>Access & credit history</h2>
              <Grants items={d.grants} />
            </div>
          </>
        )}
      </Load>
    </>
  );
}

function PlanEditor({ initial, api, toast, reload, cancel }) {
  const [v, V] = useState(() => ({
    ...initial,
    price: initial.amount_paise == null ? '' : String(initial.amount_paise / 100),
    quota: initial.quota ?? '',
    duration_days: initial.duration_days ?? '',
  }));
  const set = (k) => (x) => V((old) => ({ ...old, [k]: x }));
  return (
    <div className="panel">
      <h2>{initial.id ? 'Edit plan' : 'Create plan'}</h2>
      <div className="fields">
        <Field
          label="Audience"
          value={v.audience}
          set={set('audience')}
          options={initial.id ? [[v.audience, v.audience]] : [['company', 'Company'], ['candidate', 'Candidate']]}
        />
        <Field label="Plan name" value={v.name} set={set('name')} />
        <Field label="Price in INR" value={v.price} set={set('price')} />
        <Field label="Duration (days; blank = no expiry)" type="number" value={v.duration_days} set={set('duration_days')} />
        <Field label="Quota (blank = unlimited)" type="number" value={v.quota} set={set('quota')} />
        <Field label="Description" value={v.description} set={set('description')} />
        <Field label="Available for purchase" type="checkbox" value={v.active} set={set('active')} />
      </div>
      <div className="actions">
        <Btn
          toast={toast}
          run={async () => {
            await api('/billing/admin/plans' + (initial.id ? '/' + initial.id : ''), initial.id ? 'PUT' : 'POST', {
              audience: v.audience,
              name: v.name,
              description: v.description || '',
              amount_paise: reqAmount(v.price),
              duration_days: optionalInt(v.duration_days),
              quota: optionalInt(v.quota),
              active: v.active,
            });
            toast('Plan saved');
            reload();
            cancel();
          }}
        >
          Save plan
        </Btn>
        <button className="secondary" onClick={cancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function PolicyEditor({ initial, plans, audience, save, toast, reset }) {
  const [mode, M] = useState(!initial.required ? 'free' : initial.free_quota > 0 ? 'trial' : 'paid');
  const [quota, Q] = useState(String(initial.free_quota || 10));
  const [force, F] = useState(!!initial.free_for_all);
  const [all, A] = useState(initial.allowed_plan_ids == null);
  const [ids, I] = useState(initial.allowed_plan_ids || []);
  const global = !reset;
  const noun = audience === 'company' ? 'job postings' : 'job applications';
  return (
    <div className="billing-policy">
      {global && <Field label="Force unlimited free access for every account (including individual overrides)" type="checkbox" value={force} set={F} />}
      {!global && initial.free_for_all && (
        <p className="muted">Unlimited free access is currently enforced globally. This account's saved policy will resume when that override is disabled.</p>
      )}
      <Field
        label="Access mode"
        value={mode}
        set={M}
        options={[
          ['free', 'Unlimited free — no payment required'],
          ['trial', 'Limited free quota, then paid'],
          ['paid', 'Paid or manually approved access only'],
        ]}
      />
      {mode === 'trial' && (
        <Field label={'Free ' + noun + ' per ' + (audience === 'company' ? 'company (shared with HR)' : 'candidate')} type="number" value={quota} set={Q} />
      )}
      <Field label="Allow all active plans for this audience" type="checkbox" value={all} set={A} />
      {!all && (
        <div className="billing-checks">
          {plans
            .filter((p) => p.audience === audience)
            .map((p) => (
              <label key={p.id}>
                <input
                  type="checkbox"
                  checked={ids.includes(p.id)}
                  onChange={(e) => I(e.target.checked ? [...ids, p.id] : ids.filter((x) => x !== p.id))}
                />
                {p.name} ({money(p.amount_paise)}) {!p.active ? '— inactive' : ''}
              </label>
            ))}
        </div>
      )}
      <p className="muted">
        Limited free credits are a one-time allowance per account, not a monthly renewal. Changing the limit or switching modes does not reset used credits. Unlimited free access does not consume trial or paid credits. Existing paid grants are preserved; expiry dates continue to run.
      </p>
      <div className="actions">
        <Btn
          toast={toast}
          run={() => {
            const n = Number(quota);
            if (mode === 'trial' && (!Number.isInteger(n) || n < 1 || n > 1000000)) throw Error('Enter a whole free quota between 1 and 1,000,000');
            return save({
              required: mode !== 'free',
              free_quota: mode === 'trial' ? n : 0,
              allowed_plan_ids: all ? null : ids,
              ...(global ? { free_for_all: force } : {}),
            });
          }}
        >
          Save access policy
        </Btn>
        {reset && (
          <Btn secondary toast={toast} run={reset}>
            Use global default
          </Btn>
        )}
      </div>
    </div>
  );
}

function ManualGrant({ api, toast, account, plans, reload }) {
  const [v, V] = useState({
    plan_id: '',
    name: 'Manual access grant',
    duration_days: '30',
    quota: '',
    amount: '0',
    reference: '',
    note: '',
  });
  const set = (k) => (x) => V((old) => ({ ...old, [k]: x }));
  return (
    <div className="panel">
      <h3>Manually approve / add access</h3>
      <p className="muted">Grant immediately without Razorpay. Record external payment if applicable. No gateway payment ID is fabricated.</p>
      <div className="fields">
        <Field
          label="Use existing plan or custom grant"
          value={v.plan_id}
          set={set('plan_id')}
          options={[['', 'Custom grant'], ...plans.filter((p) => p.audience === account.audience).map((p) => [p.id, p.name])]}
        />
        {!v.plan_id && (
          <>
            <Field label="Grant name" value={v.name} set={set('name')} />
            <Field label="Duration days (blank = no expiry)" type="number" value={v.duration_days} set={set('duration_days')} />
            <Field label="Credits (blank = unlimited)" type="number" value={v.quota} set={set('quota')} />
          </>
        )}
        <Field label="Amount received externally (INR)" value={v.amount} set={set('amount')} />
        <Field label="Payment / approval reference" value={v.reference} set={set('reference')} />
        <Field label="Reason / review note (required)" value={v.note} set={set('note')} />
      </div>
      <Btn
        toast={toast}
        run={async () => {
          if (!window.confirm('Activate this manual grant now?')) return;
          await api(`/billing/admin/accounts/${account.audience}/${account.id}/grant`, 'POST', {
            plan_id: v.plan_id || null,
            name: v.name,
            duration_days: optionalInt(v.duration_days),
            quota: optionalInt(v.quota),
            amount_paise: reqAmount(v.amount),
            reference: v.reference,
            note: v.note,
          });
          toast('Access granted');
          set('reference')('');
          set('note')('');
          reload();
        }}
      >
        Approve & activate access
      </Btn>
    </div>
  );
}

function AccountPanel({ api, toast, account, plans, reload }) {
  const path = `/billing/admin/accounts/${account.audience}/${account.id}`;
  const s = useLoad(api, path);
  return (
    <Load state={s}>
      {(d) => (
        <>
          <Summary s={d} />
          <div className="panel">
            <h3>
              {account.name} — {d.policy.override ? 'Account-specific policy' : 'Global default policy'}
            </h3>
            <PolicyEditor
              key={JSON.stringify(d.policy)}
              initial={d.policy}
              audience={account.audience}
              plans={plans}
              toast={toast}
              save={async (p) => {
                await api(path + '/policy', 'PUT', p);
                toast('Account policy saved');
                s.reload();
                reload();
              }}
              reset={async () => {
                await api(path + '/policy', 'DELETE');
                toast('Global policy restored');
                s.reload();
              }}
            />
          </div>
          <ManualGrant api={api} toast={toast} account={account} plans={plans} reload={s.reload} />
          <div className="panel">
            <h3>Existing grants</h3>
            <Grants items={d.grants} api={api} toast={toast} reload={s.reload} admin />
          </div>
        </>
      )}
    </Load>
  );
}

export function AdminBilling({ api, toast, go }) {
  const p = useLoad(api, '/billing/admin/plans');
  const a = useLoad(api, '/billing/admin/accounts');
  const [edit, E] = useState(null);
  const [aud, A] = useState('company');
  const [query, Q] = useState('');
  const [selected, S] = useState('');
  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Billing management</h1>
          <p>Configure paid posting and application access, plan options and manual approvals.</p>
        </div>
        <div className="actions" style={{ margin: 0 }}>
          <button className="secondary" onClick={() => go('transactions')}>
            <Icons.Receipt size={15} /> All payment transactions
          </button>
          <button className="primary" onClick={() => E({ audience: aud, name: '', description: '', active: true })}>
            <Icons.Plus size={15} /> Create plan
          </button>
        </div>
      </div>

      {edit && <PlanEditor key={edit.id || 'new'} initial={edit} api={api} toast={toast} reload={p.reload} cancel={() => E(null)} />}

      <Load state={p}>
        {(plans) => (
          <>
            <section className="showcase-band">
              <div className="showcase-header">
                <div>
                  <h2>Plan catalogue</h2>
                  <p>Active packages visible to companies and candidates.</p>
                </div>
              </div>
              <div className="billing-grid">
                {plans.map((x) => (
                  <div className="billing-plan" key={x.id}>
                    <div className="billing-plan-head">
                      <span className="teal-badge soft">
                        <Icons.CreditCard size={18} />
                      </span>
                      <span className={'tag ' + (x.active ? 'tag--success' : 'tag--neutral')}>{x.active ? 'Active' : 'Inactive'}</span>
                    </div>
                    <div>
                      <h2>{x.name}</h2>
                      <p className="billing-plan-desc">
                        {title(x.audience)} · {terms(x)}
                      </p>
                    </div>
                    <div className="billing-plan-footer">
                      <div className="billing-price-block">
                        <strong className="billing-price">{money(x.amount_paise)}</strong>
                      </div>
                      <button className="secondary" onClick={() => E(x)}>
                        <Icons.Edit size={14} /> Edit plan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <Load state={a}>
              {(data) => (
                <>
                  <h2 className="sectiontitle">Free access for everyone</h2>
                  <div className="panel">
                    <h3>
                      {data.defaults.company.free_for_all && data.defaults.candidate.free_for_all
                        ? 'Unlimited free access enabled for everyone'
                        : 'Global free-access override'}
                    </h3>
                    <p className="muted">
                      Company Admin and HR can publish without limits, and all candidates can apply without payment. This overrides every individual billing policy but does not bypass company approval, account suspension or other security checks. Disabling restores the saved policies and existing credit balances.
                    </p>
                    <div className="actions">
                      <Btn
                        toast={toast}
                        run={async () => {
                          await api('/billing/admin/free-for-all', 'PUT', { enabled: true });
                          toast('Unlimited free access enabled for everyone');
                          a.reload();
                        }}
                      >
                        Enable free access for all
                      </Btn>
                      <Btn
                        secondary
                        toast={toast}
                        run={async () => {
                          await api('/billing/admin/free-for-all', 'PUT', { enabled: false });
                          toast('Saved billing policies restored');
                          a.reload();
                        }}
                      >
                        Disable global free access
                      </Btn>
                    </div>
                  </div>

                  <h2 className="sectiontitle">Default controls</h2>
                  {['company', 'candidate'].map((x) => (
                    <div className="panel" key={x}>
                      <h3>{x === 'company' ? 'Company recruitment' : 'Candidate job applications'}</h3>
                      <PolicyEditor
                        key={JSON.stringify(data.defaults[x])}
                        initial={data.defaults[x]}
                        plans={plans}
                        audience={x}
                        toast={toast}
                        save={async (v) => {
                          await api('/billing/admin/defaults/' + x, 'PUT', v);
                          toast('Default policy updated');
                          a.reload();
                        }}
                      />
                    </div>
                  ))}

                  <h2 className="sectiontitle">Individual account controls</h2>
                  <div className="panel">
                    <div className="fields">
                      <Field
                        label="Account type"
                        value={aud}
                        set={(x) => {
                          A(x);
                          S('');
                        }}
                        options={[
                          ['company', 'Company'],
                          ['candidate', 'Candidate'],
                        ]}
                      />
                      <Field label="Search name / email" value={query} set={Q} />
                      <Field
                        label="Select account"
                        value={selected}
                        set={S}
                        options={[
                          ['', 'Select account'],
                          ...data.accounts
                            .filter((x) => x.audience === aud && (x.id === selected || `${x.name} ${x.email}`.toLowerCase().includes(query.toLowerCase())))
                            .map((x) => [x.id, `${x.name} · ${x.email || ''} · ${x.status}`]),
                        ]}
                      />
                    </div>
                  </div>
                  {data.accounts.find((x) => x.audience === aud && x.id === selected) && (
                    <AccountPanel
                      key={aud + selected + JSON.stringify(data.defaults)}
                      api={api}
                      toast={toast}
                      account={data.accounts.find((x) => x.audience === aud && x.id === selected)}
                      plans={plans}
                      reload={a.reload}
                    />
                  )}
                </>
              )}
            </Load>
          </>
        )}
      </Load>
    </>
  );
}

export function Transactions({ api, toast, go, user }) {
  const s = useLoad(api, '/billing/transactions');
  const [filter, F] = useState('all');
  const [q, Q] = useState('');
  const quickStatuses = ['all', 'success', 'pending', 'failed', 'manual_approved', 'refunded'];

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Payment transactions</h1>
          <p>Track orders, captured payments, failed attempts, refunds and manual approvals.</p>
        </div>
        <div className="actions" style={{ margin: 0 }}>
          <button className="secondary" onClick={() => go(user.role === 'master_admin' ? 'billing-admin' : 'billing')}>
            Back to billing
          </button>
          <button className="dark-cta" onClick={s.reload}>
            Refresh ledger
          </button>
        </div>
      </div>

      <Load state={s}>
        {(rows) => {
          const verified = rows.filter((t) => ['success', 'manual_approved'].includes(t.status));
          const pending = rows.filter((t) => ['pending', 'authorized', 'creating'].includes(t.status));
          const volume = verified.reduce((acc, t) => acc + (t.amount_paise || 0), 0);
          const list = rows.filter(
            (t) =>
              (filter === 'all' || t.status === filter) &&
              [t.id, t.account_name, t.razorpay_order_id, t.razorpay_payment_id, t.reference, ...(t.attempts || []).map((a) => a.payment_id)]
                .join(' ')
                .toLowerCase()
                .includes(q.toLowerCase())
          );

          return (
            <>
              <section className="showcase-band" style={{ marginTop: 0, marginBottom: 18 }}>
                <div className="showcase-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <GlassCluster className="showcase-art" />
                    <div>
                      <h2>Billing & Payment Ledger</h2>
                      <p>Real-time Razorpay reconciliation, manual grants, and audit receipts.</p>
                    </div>
                  </div>
                  <span className="pill-highlight">INR Ledger</span>
                </div>

                <div className="billing-summary" style={{ margin: 0 }}>
                  <div className="billing-stat-card">
                    <small>Total transactions</small>
                    <h2>{rows.length}</h2>
                  </div>
                  <div className="billing-stat-card">
                    <small>Verified / approved</small>
                    <h2 style={{ color: '#15803d' }}>{verified.length}</h2>
                  </div>
                  <div className="billing-stat-card">
                    <small>Pending verification</small>
                    <h2 style={{ color: pending.length ? '#b45309' : 'var(--ink-strong)' }}>{pending.length}</h2>
                  </div>
                  <div className="billing-stat-card">
                    <small>Verified volume</small>
                    <h2>{money(volume)}</h2>
                  </div>
                </div>
              </section>

              <div className="status-pills-row" role="tablist" aria-label="Filter by payment status">
                {quickStatuses.map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={'filter-pill ' + (filter === st ? 'active' : '')}
                    onClick={() => F(st)}
                  >
                    {st === 'all' ? 'All orders' : title(st)}
                  </button>
                ))}
              </div>

              <div className="filter">
                <Field
                  label="Payment status"
                  value={filter}
                  set={F}
                  options={['all', 'success', 'pending', 'authorized', 'creating', 'failed', 'order_creation_failed', 'manual_approved', 'refunded', 'partially_refunded'].map(
                    (x) => [x, title(x)]
                  )}
                />
                <Field label="Search transaction / payment / order ID or account" value={q} set={Q} />
              </div>

              {!list.length && (
                <div className="showcase-band" style={{ textAlign: 'center' }}>
                  <div style={{ display: 'inline-flex', marginBottom: 12 }}>
                    <span className="teal-badge">
                      <Icons.Receipt size={20} />
                    </span>
                  </div>
                  <h2 style={{ marginBottom: 6 }}>No transactions recorded yet</h2>
                  <p className="muted" style={{ maxWidth: 440, margin: '0 auto 16px' }}>
                    {rows.length
                      ? 'No transactions match your current filter or search query.'
                      : 'Once you purchase a plan or receive a manual credit grant, every receipt and payment attempt will appear here.'}
                  </p>
                  {rows.length ? (
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        F('all');
                        Q('');
                      }}
                    >
                      Reset filters
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="dark-cta"
                      onClick={() => go(user.role === 'master_admin' ? 'billing-admin' : 'billing')}
                    >
                      Explore Plans & Billing
                    </button>
                  )}
                </div>
              )}

              {list.map((t) => (
                <div className="panel billing-transaction" key={t.id}>
                  <div className="line">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <span className="teal-badge soft">
                        <Icons.Receipt size={19} />
                      </span>
                      <div>
                        <h3 style={{ margin: 0 }}>{t.plan_snapshot.name}</h3>
                        <p style={{ margin: '2px 0 0' }}>
                          {t.account_name} · {title(t.audience)} · {date(t.created_at)}
                        </p>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong className="billing-price" style={{ display: 'block' }}>{money(t.amount_paise)}</strong>
                      <span className={'tag ' + statusTone(t.status)}>{title(t.status)}</span>
                    </div>
                  </div>
                  <dl>
                    <div>
                      <dt>Transaction ID</dt>
                      <dd>{t.id}</dd>
                    </div>
                    <div>
                      <dt>Payment provider</dt>
                      <dd>{t.provider}</dd>
                    </div>
                    <div>
                      <dt>Razorpay order ID</dt>
                      <dd>{t.razorpay_order_id || '—'}</dd>
                    </div>
                    <div>
                      <dt>Razorpay payment ID</dt>
                      <dd>{t.razorpay_payment_id || '—'}</dd>
                    </div>
                    <div>
                      <dt>Manual reference</dt>
                      <dd>{t.reference || '—'}</dd>
                    </div>
                    <div>
                      <dt>Paid at</dt>
                      <dd>{date(t.paid_at)}</dd>
                    </div>
                    <div>
                      <dt>Refunded amount</dt>
                      <dd>{money(t.amount_refunded)}</dd>
                    </div>
                  </dl>
                  {t.note && <p>{t.note}</p>}
                  {t.review_required && <p className="error">Review required in Razorpay dashboard.</p>}
                  {t.client_status && (
                    <p className="muted">
                      Checkout report (unverified): {title(t.client_status)} · {t.client_note}
                    </p>
                  )}
                  {t.attempts?.length > 0 && (
                    <details>
                      <summary>Payment attempts ({t.attempts.length})</summary>
                      {t.attempts.map((a) => (
                        <div className="billing-grant" key={a.payment_id}>
                          <strong>{a.payment_id}</strong> · <span className={'tag ' + statusTone(a.status)}>{title(a.status)}</span>
                          <p>
                            {a.error_code || ''} {a.error_description || ''}
                          </p>
                          <small className="muted">{date(a.updated_at)}</small>
                        </div>
                      ))}
                    </details>
                  )}
                  {t.provider === 'razorpay' && t.razorpay_order_id && (
                    <div className="actions">
                      <Btn
                        dark
                        toast={toast}
                        run={async () => {
                          const latest = await api('/billing/orders/' + t.id + '/reconcile', 'POST');
                          toast('Verified status: ' + title(latest.status));
                          s.reload();
                        }}
                      >
                        Verify with Razorpay
                      </Btn>
                    </div>
                  )}
                </div>
              ))}
            </>
          );
        }}
      </Load>
    </>
  );
}
