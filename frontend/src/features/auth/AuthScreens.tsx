import { ArrowLeft, FileText, KeyRound, Lock, UserPlus } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-canvas px-4 py-8 text-ink">
      <div className="mx-auto max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            <span>Back</span>
          </Link>
          <div className="flex items-center gap-1.5 font-bold text-ink">
            <FileText className="h-5 w-5 text-primary" aria-hidden />
            <span>PressPoint</span>
          </div>
        </div>

        <section className="ticket-card overflow-hidden">
          <div className="p-5">
            <h1 className="text-2xl font-bold text-ink">{title}</h1>
            <p className="mt-1 text-base text-ink-muted">{subtitle}</p>
          </div>
          <div className="ticket-divider" />
          <div className="p-5">{children}</div>
        </section>
      </div>
    </div>
  );
}

export function LoginScreen() {
  return (
    <AuthShell title="Sign in" subtitle="Use your phone number (or email) and password.">
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="login-identifier" className="field-label">Phone number or email</label>
          <input id="login-identifier" className="field-input" type="text" placeholder="080..." autoComplete="username" />
        </div>
        <div>
          <label htmlFor="login-password" className="field-label">Password</label>
          <input id="login-password" className="field-input" type="password" autoComplete="current-password" />
        </div>
        <button type="submit" className="btn-primary w-full">
          <Lock className="h-4 w-4" aria-hidden />
          <span>Sign in</span>
        </button>
        <p className="text-sm text-ink-muted">
          Phase 1 layout preview. Live authentication connects in Phase 2 (Argon2 + secure HTTP-only cookies + CSRF + rate limiting).
        </p>
      </form>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border-ticket pt-4 text-sm">
        <Link to="/signup" className="font-medium text-primary hover:underline">Create student account</Link>
        <Link to="/reset-password" className="font-medium text-ink-muted hover:text-ink hover:underline">Reset with code</Link>
      </div>
    </AuthShell>
  );
}

export function SignupScreen() {
  return (
    <AuthShell title="Student sign up" subtitle="Operator and admin accounts are invite-only.">
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="signup-name" className="field-label">Full name</label>
          <input id="signup-name" className="field-input" type="text" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="signup-phone" className="field-label">Phone number</label>
          <input id="signup-phone" className="field-input" type="tel" placeholder="080..." autoComplete="tel" />
        </div>
        <div>
          <label htmlFor="signup-hostel" className="field-label">Hostel</label>
          <select id="signup-hostel" className="field-input" defaultValue="">
            <option value="" disabled>Select your hostel</option>
          </select>
        </div>
        <div>
          <label htmlFor="signup-email" className="field-label">Email (optional)</label>
          <input id="signup-email" className="field-input" type="email" autoComplete="email" />
        </div>
        <div>
          <label htmlFor="signup-password" className="field-label">Password</label>
          <input id="signup-password" className="field-input" type="password" autoComplete="new-password" />
        </div>
        <div>
          <label htmlFor="signup-pin" className="field-label">4-digit confirmation PIN</label>
          <input id="signup-pin" className="field-input mono-code" type="password" inputMode="numeric" maxLength={4} placeholder="••••" />
          <p className="mt-1 text-sm text-ink-muted">Used to approve your item count on an operator&apos;s device.</p>
        </div>
        <button type="submit" className="btn-primary w-full">
          <UserPlus className="h-4 w-4" aria-hidden />
          <span>Create account</span>
        </button>
      </form>
      <p className="mt-4 text-sm text-ink-muted">
        See our <Link to="/terms" className="font-medium text-primary hover:underline">Privacy notice &amp; liability terms</Link>.
      </p>
    </AuthShell>
  );
}

export function AcceptInviteScreen() {
  return (
    <AuthShell title="Accept invite" subtitle="Set up an invited operator or admin account.">
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="invite-token" className="field-label">Invite code</label>
          <input id="invite-token" className="field-input mono-code" type="text" placeholder="INV-..." />
        </div>
        <div>
          <label htmlFor="invite-name" className="field-label">Full name</label>
          <input id="invite-name" className="field-input" type="text" />
        </div>
        <div>
          <label htmlFor="invite-phone" className="field-label">Phone number</label>
          <input id="invite-phone" className="field-input" type="tel" />
        </div>
        <div>
          <label htmlFor="invite-password" className="field-label">Choose password</label>
          <input id="invite-password" className="field-input" type="password" />
        </div>
        <button type="submit" className="btn-primary w-full">
          <KeyRound className="h-4 w-4" aria-hidden />
          <span>Activate account</span>
        </button>
      </form>
    </AuthShell>
  );
}

export function ResetPasswordScreen() {
  return (
    <AuthShell title="Reset password" subtitle="Enter the single-use code issued by an admin.">
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="reset-phone" className="field-label">Phone number</label>
          <input id="reset-phone" className="field-input" type="tel" />
        </div>
        <div>
          <label htmlFor="reset-code" className="field-label">One-time reset code</label>
          <input id="reset-code" className="field-input mono-code" type="text" placeholder="000000" />
        </div>
        <div>
          <label htmlFor="reset-new-password" className="field-label">New password</label>
          <input id="reset-new-password" className="field-input" type="password" />
        </div>
        <button type="submit" className="btn-primary w-full">
          <Lock className="h-4 w-4" aria-hidden />
          <span>Set new password</span>
        </button>
      </form>
    </AuthShell>
  );
}

export function TermsPrivacyScreen() {
  return (
    <AuthShell title="Privacy notice &amp; liability terms" subtitle="Placeholder wording pending final review before launch.">
      <div className="space-y-5 text-base">
        <section className="rounded border border-warning/40 bg-warning-soft p-4">
          <h2 className="font-semibold text-warning">Liability terms [PLACEHOLDER]</h2>
          <p className="mt-1 text-sm text-ink">
            Replace this text in Admin Settings before accepting live student bookings. Students will
            be required to accept the current version before their first booking, and acceptance is
            stored with a timestamp.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-ink">Privacy notice (NDPA 2023)</h2>
          <p className="text-ink-muted">
            PressPoint collects only the minimum personal data needed to track laundry orders: name,
            phone number, hostel, optional email, and order item photos.
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-ink-muted">
            <li>Your phone number is visible only to the operator handling your order.</li>
            <li>Device location is requested only when you tap &ldquo;Show distance&rdquo; and is never stored.</li>
            <li>Item photos are protected behind sign-in and deleted automatically after the configured retention period.</li>
            <li>Order history and audit logs are append-only so records cannot be silently altered.</li>
          </ul>
        </section>
      </div>
    </AuthShell>
  );
}
