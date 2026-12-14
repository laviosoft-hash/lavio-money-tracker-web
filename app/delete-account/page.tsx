
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
  Trash2,
  Mail,
  LockKeyhole,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  LogOut,
  UserRound,
} from "lucide-react";

import { createClient } from "../../lib/supabase/client";

export default function DeleteAccountPage() {
  const [supabase] = useState(() => createClient());
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Restore existing Supabase session
  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (mounted) {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    };

    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Sign in
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoginLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      setUser(data.user);
      setPassword("");
    } catch (err: any) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };
  
  // Request permanent account deletion
  const handleDeleteAccount = async () => {
    if (deleteLoading) return;

    setDeleteLoading(true);
    setError("");

    try {
      // Get the current authenticated session
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw new Error(sessionError.message);
      }

      if (!session?.access_token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      // Call the Supabase Edge Function
      const { data, error: functionError } =
        await supabase.functions.invoke("delete-account", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        });

      if (functionError) {
        console.error("Edge Function error:", functionError);

        let message = functionError.message ||
          "Unable to connect to the account deletion service.";

        if (
          "context" in functionError &&
          functionError.context instanceof Response
        ) {
          try {
            const responseBody = await functionError.context.clone().json();
            message =
              responseBody.error ||
              responseBody.message ||
              message;
          } catch {
            // Keep the original error message.
          }
        }

        throw new Error(message);
      }

      if (!data?.success) {
        throw new Error(
          data?.error || "The server did not confirm account deletion."
        );
      }

      // Account deletion succeeded.
      // Clear the local session without treating sign-out errors as deletion errors.
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch (signOutError) {
        console.warn("Local sign-out warning:", signOutError);
      }

      setShowConfirmation(false);
      setUser(null);
      setSuccess(true);
      setPassword("");
      setEmail("");

    } catch (err: unknown) {
      console.error("Account deletion error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );

    } finally {
      setDeleteLoading(false);
    }
  };


  // Sign out
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setError("");
  };

  return (
    <main className="delete-page">
      {/* Header */}
      <header className="delete-header">
        <Link href="/" className="brand">
          <Image
            src="/lavio-logo.png"
            alt="LAVIO Logo"
            width={42}
            height={42}
            priority
          />
          <span>
            LAVIO <small>Money Tracker</small>
          </span>
        </Link>

        <Link href="/" className="back-link">
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </header>

      {/* Hero */}
      <section className="delete-hero">
        <div className="hero-badge">
          <span className="status-dot" />
          ACCOUNT MANAGEMENT
        </div>

        <h1>
          Your account,
          <br />
          <em>your decision.</em>
        </h1>

        <p>
          We're sorry to see you go. If you decide to leave LAVIO, you can
          securely request the permanent deletion of your account and
          associated personal data below.
        </p>

        <div className="hero-decoration">
          <span />
          <span />
          <span />
        </div>
      </section>

      {/* Main content */}
      <section className="delete-section">
        <div className="section-heading">
          <span>ACCOUNT DELETION</span>
          <h2>Manage your account</h2>
          <p>
            Sign in to verify your identity before requesting account
            deletion.
          </p>
        </div>

        <div className="delete-card">
          {loading ? (
            <div className="state-message">
              <Loader2 className="spin" size={30} />
              <p>Checking your account...</p>
            </div>
          ) : success ? (
            <div className="state-message success-state">
              <div className="state-icon success-icon">
                <CheckCircle2 size={30} />
              </div>

              <span className="card-label">REQUEST COMPLETED</span>
              <h3>Your account has been deleted.</h3>
              <p>
                Your LAVIO account deletion has been processed. Thank you for
                being part of our journey.
              </p>

              <Link href="/" className="primary-button">
                Back to Home <ArrowUpRight size={17} />
              </Link>
            </div>
          ) : user ? (
            <div className="account-state">
              <div className="card-top">
                <div className="main-icon">
                  <UserRound size={25} />
                </div>

                <button className="logout-button" onClick={handleLogout}>
                  <LogOut size={15} />
                  Sign out
                </button>
              </div>

              <span className="card-label">VERIFIED ACCOUNT</span>
              <h3>You're signed in.</h3>
              <p className="card-description">
                Confirm that this is the account you want to permanently
                delete.
              </p>

              <div className="account-info">
                <div className="info-icon">
                  <Mail size={19} />
                </div>
                <div>
                  <span>REGISTERED EMAIL</span>
                  <strong>{user.email}</strong>
                </div>
              </div>

              {error && (
                <div className="error-message">
                  <AlertTriangle size={17} />
                  <span>{error}</span>
                </div>
              )}

              <div className="warning-panel">
                <AlertTriangle size={19} />
                <div>
                  <strong>Before you continue</strong>
                  <p>
                    Account deletion is permanent. Your account and associated
                    personal data will be deleted and cannot be recovered.
                  </p>
                </div>
              </div>

              <button
                className="delete-button"
                onClick={() => {
                  setError("");
                  setShowConfirmation(true);
                }}
              >
                <Trash2 size={17} />
                Delete My Account
              </button>

              <p className="security-note">
                <ShieldCheck size={15} />
                Your identity has been verified through Supabase.
              </p>
            </div>
          ) : (
            <div className="login-state">
              <div className="card-top">
                <div className="main-icon">
                  <LockKeyhole size={25} />
                </div>
                <ShieldCheck size={22} className="verified-icon" />
              </div>

              <span className="card-label">SECURE VERIFICATION</span>
              <h3>Sign in to continue.</h3>
              <p className="card-description">
                Please sign in using your LAVIO account credentials to verify
                your identity and access the account deletion process.
              </p>

              <form onSubmit={handleLogin}>
                <label htmlFor="email">Email Address</label>
                <div className="input-wrapper">
                  <Mail size={18} />
                  <input
                    id="email"
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>

                <label htmlFor="password">Password</label>
                <div className="input-wrapper">
                  <LockKeyhole size={18} />
                  <input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </div>

                {error && (
                  <div className="error-message">
                    <AlertTriangle size={17} />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="primary-button login-button"
                  disabled={loginLoading}
                >
                  {loginLoading ? (
                    <>
                      <Loader2 className="spin" size={17} />
                      Verifying...
                    </>
                  ) : (
                    <>
                      Sign In Securely
                      <ArrowUpRight size={17} />
                    </>
                  )}
                </button>
              </form>

              <p className="security-note">
                <ShieldCheck size={15} />
                Your credentials are securely handled by Supabase.
              </p>
            </div>
          )}
        </div>

        {/* Information */}
        <div className="deletion-info">
          <div className="info-heading">
            <div className="info-heading-icon">
              <ShieldCheck size={22} />
            </div>
            <div>
              <span>YOUR PRIVACY MATTERS</span>
              <h3>What happens when you delete your account?</h3>
            </div>
          </div>

          <div className="info-list">
            <div className="info-row">
              <span className="info-number">01</span>
              <div>
                <strong>Account deletion</strong>
                <p>
                  Your LAVIO authentication account will be permanently
                  deleted.
                </p>
              </div>
            </div>

            <div className="info-row">
              <span className="info-number">02</span>
              <div>
                <strong>Personal data removal</strong>
                <p>
                  Associated profile information and personal data will be
                  deleted according to our data retention policy.
                </p>
              </div>
            </div>

            <div className="info-row">
              <span className="info-number">03</span>
              <div>
                <strong>Permanent action</strong>
                <p>
                  Once deleted, your account cannot be restored.
                </p>
              </div>
            </div>
          </div>

          <div className="support-note">
            <Mail size={18} />
            <p>
              Need help? Contact us at{" "}
              <a href="mailto:laviosoft@gmail.com">
                laviosoft@gmail.com
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* Closing banner */}
      <section className="closing-banner">
        <div>
          <span>THANK YOU FOR BEING WITH US.</span>
          <h2>Every financial journey matters.</h2>
          <p>We appreciate the time you've spent with LAVIO.</p>
        </div>

        <Link href="/" className="home-button">
          Explore LAVIO
          <ArrowUpRight size={17} />
        </Link>
      </section>

      {/* Confirmation dialog */}
      {showConfirmation && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleteLoading) {
              setShowConfirmation(false);
            }
          }}
        >
          <div
            className="confirmation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <div className="modal-icon">
              <Trash2 size={27} />
            </div>

            <span className="card-label">FINAL CONFIRMATION</span>

            <h2 id="confirm-title">Are you absolutely sure?</h2>

            <p>
              You are about to permanently delete your LAVIO account
              associated with:
            </p>

            <div className="modal-email">
              <Mail size={16} />
              <strong>{user?.email}</strong>
            </div>

            <p className="modal-warning">
              This action cannot be undone. Your account and associated
              personal data will be permanently deleted.
            </p>

            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => setShowConfirmation(false)}
                disabled={deleteLoading}
              >
                Cancel
              </button>

              <button
                className="confirm-delete-button"
                onClick={handleDeleteAccount}
                disabled={deleteLoading}
              >
                {deleteLoading ? (
                  <>
                    <Loader2 className="spin" size={17} />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Yes, Delete My Account
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="delete-footer">
        <Link href="/" className="footer-brand">
          <Image src="/lavio-logo.png" alt="LAVIO" width={28} height={28} />
          <strong>LAVIO</strong>
        </Link>

        <span>© {new Date().getFullYear()} LAVIO. All rights reserved.</span>

        <Link href="/" className="footer-link">
          Back to Home
        </Link>
      </footer>

      <style jsx>{`
        .delete-page {
          --ink: #193b40;
          --green: #287d83;
          --green-light: #55a5a3;
          --sage: #d5e9e6;
          --cream: #f5f8f8;
          --surface: #ffffff;
          --soft: #e5f1ef;
          --border: #dfe9e7;
          --muted: #788b8b;
          min-height: 100vh;
          background: var(--cream);
          color: var(--ink);
          padding: 0 7%;
          overflow: hidden;
        }

        .delete-header {
          height: 78px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--border);
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--ink);
          text-decoration: none;
          font-size: 18px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .brand :global(img),
        .footer-brand :global(img) {
          object-fit: contain;
        }

        .brand small {
          font-size: inherit;
          font-weight: 500;
          color: var(--muted);
        }

        .back-link {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--muted);
          text-decoration: none;
          font-size: 13px;
          font-weight: 650;
          transition: color 0.2s;
        }

        .back-link:hover,
        .footer-link:hover {
          color: var(--green);
        }

        .delete-hero {
          max-width: 760px;
          margin: 68px auto 48px;
          text-align: center;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          border: 1px solid var(--border);
          border-radius: 30px;
          background: var(--soft);
          color: var(--green);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          background: var(--green-light);
          border-radius: 50%;
        }

        .delete-hero h1 {
          margin: 23px 0 15px;
          font-size: clamp(39px, 5.5vw, 64px);
          line-height: 1.12;
          letter-spacing: -2.7px;
          font-weight: 800;
        }

        .delete-hero h1 em {
          color: var(--green-light);
          font-family: Georgia, serif;
          font-weight: 400;
        }

        .delete-hero > p {
          max-width: 570px;
          margin: 0 auto;
          color: var(--muted);
          font-size: 15px;
          line-height: 1.75;
        }

        .hero-decoration {
          display: flex;
          justify-content: center;
          gap: 5px;
          margin-top: 25px;
        }

        .hero-decoration span {
          width: 20px;
          height: 4px;
          border-radius: 5px;
          background: var(--sage);
        }

        .hero-decoration span:nth-child(2) {
          width: 35px;
          background: var(--green);
        }

        .delete-section {
          max-width: 680px;
          margin: 0 auto;
        }

        .section-heading {
          text-align: center;
          margin-bottom: 25px;
        }

        .section-heading > span,
        .info-heading > div:last-child > span {
          color: var(--green);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.8px;
        }

        .section-heading h2 {
          margin: 8px 0 6px;
          font-size: 26px;
          letter-spacing: -0.8px;
        }

        .section-heading p {
          margin: 0;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.6;
        }

        .delete-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 18px;
          padding: 32px;
          box-shadow: 0 10px 35px rgba(25, 59, 45, 0.045);
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 23px;
        }

        .main-icon,
        .state-icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          border-radius: 15px;
          background: var(--soft);
          color: var(--green);
        }

        .verified-icon {
          color: var(--green);
        }

        .card-label {
          color: var(--green-light);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .delete-card h3 {
          margin: 8px 0;
          font-size: 25px;
          letter-spacing: -0.8px;
        }

        .card-description {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.7;
          margin: 0 0 25px;
        }

        .login-state form {
          display: flex;
          flex-direction: column;
        }

        .login-state label {
          color: var(--ink);
          font-size: 12px;
          font-weight: 750;
          margin: 0 0 9px;
        }

        .input-wrapper {
          height: 49px;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 0 14px;
          margin-bottom: 19px;
          border: 1px solid var(--border);
          border-radius: 10px;
          background: #fbfdfd;
          color: var(--muted);
          transition: border 0.2s;
        }

        .input-wrapper:focus-within {
          border-color: var(--green-light);
        }

        .input-wrapper input {
          flex: 1;
          min-width: 0;
          height: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: var(--ink);
          font-size: 13px;
          font-family: inherit;
        }

        .input-wrapper input::placeholder {
          color: #a3b0af;
        }

        .primary-button,
        .home-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 14px 18px;
          color: white;
          background: var(--green);
          border: none;
          border-radius: 9px;
          text-decoration: none;
          font-family: inherit;
          font-size: 13px;
          font-weight: 750;
          cursor: pointer;
          transition: all 0.2s;
        }

        .primary-button:hover,
        .home-button:hover {
          background: #194f54;
          transform: translateY(-2px);
        }

        .primary-button:disabled,
        .confirm-delete-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .login-button {
          width: 100%;
          margin-top: 5px;
        }

        .account-info {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 16px;
          margin: 22px 0;
          background: #f7faf9;
          border: 1px solid var(--border);
          border-radius: 11px;
          min-width: 0;
        }

        .account-info .info-icon {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          color: var(--green);
          background: var(--soft);
          border-radius: 10px;
        }

        .account-info > div:last-child {
          min-width: 0;
        }

        .account-info span {
          display: block;
          color: var(--muted);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
          margin-bottom: 5px;
        }

        .account-info strong {
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .warning-panel {
          display: flex;
          gap: 12px;
          padding: 16px;
          background: #fff8ed;
          border: 1px solid #f0e4cf;
          border-radius: 11px;
          color: #9a7036;
          margin: 20px 0;
        }

        .warning-panel > svg {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .warning-panel strong {
          display: block;
          font-size: 12px;
          margin-bottom: 5px;
        }

        .warning-panel p {
          margin: 0;
          color: #987e5b;
          font-size: 12px;
          line-height: 1.65;
        }

        .delete-button {
          width: 100%;
          min-height: 48px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          color: white;
          background: #b94d4d;
          border: none;
          border-radius: 9px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 750;
          cursor: pointer;
          transition: background 0.2s;
        }

        .delete-button:hover,
        .confirm-delete-button:hover {
          background: #963b3b;
        }

        .logout-button {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 9px 12px;
          color: var(--muted);
          background: var(--cream);
          border: 1px solid var(--border);
          border-radius: 8px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .logout-button:hover {
          color: var(--green);
        }

        .security-note {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 7px;
          margin: 19px 0 0;
          color: var(--muted);
          font-size: 11px;
          line-height: 1.6;
          text-align: center;
        }

        .security-note svg {
          flex-shrink: 0;
          color: var(--green);
        }

        .error-message {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 12px;
          margin: 12px 0;
          color: #a33f3f;
          background: #fff0f0;
          border: 1px solid #f2dada;
          border-radius: 9px;
          font-size: 12px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .error-message svg {
          flex-shrink: 0;
        }

        .deletion-info {
          margin-top: 25px;
          padding: 27px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 17px;
        }

        .info-heading {
          display: flex;
          align-items: center;
          gap: 13px;
          padding-bottom: 20px;
          border-bottom: 1px solid var(--border);
        }

        .info-heading-icon {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          color: var(--green);
          background: var(--soft);
          border-radius: 12px;
        }

        .info-heading h3 {
          margin: 5px 0 0;
          font-size: 16px;
          line-height: 1.5;
        }

        .info-list {
          padding-top: 20px;
        }

        .info-row {
          display: flex;
          gap: 14px;
          padding: 12px 0;
        }

        .info-number {
          color: var(--green-light);
          font-size: 12px;
          font-weight: 850;
        }

        .info-row strong {
          font-size: 12px;
        }

        .info-row p {
          margin: 5px 0 0;
          color: var(--muted);
          font-size: 12px;
          line-height: 1.65;
        }

        .support-note {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px;
          margin-top: 15px;
          background: #f4f8f7;
          border-radius: 9px;
          color: var(--green);
        }

        .support-note svg {
          flex-shrink: 0;
        }

        .support-note p {
          margin: 0;
          color: var(--muted);
          font-size: 11px;
          line-height: 1.6;
        }

        .support-note a {
          color: var(--green);
          font-weight: 750;
          text-decoration: none;
        }

        .state-message {
          min-height: 220px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          gap: 13px;
        }

        .state-message > p {
          margin: 0;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.7;
        }

        .state-message h3 {
          margin: 0;
        }

        .success-icon {
          color: #287d5c;
          background: #e5f2e9;
        }

        .success-state .primary-button {
          margin-top: 10px;
        }

        .closing-banner {
          max-width: 1120px;
          margin: 55px auto;
          padding: 34px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          background: #eaf0e7;
          border: 1px solid #dce6d8;
          border-radius: 17px;
        }

        .closing-banner > div > span {
          color: var(--green);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .closing-banner h2 {
          margin: 7px 0 5px;
          font-size: 20px;
          letter-spacing: -0.5px;
        }

        .closing-banner p {
          margin: 0;
          color: var(--muted);
          font-size: 12px;
        }

        .home-button {
          flex-shrink: 0;
        }

        .delete-footer {
          min-height: 70px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          border-top: 1px solid var(--border);
          color: var(--muted);
          font-size: 11px;
        }

        .footer-brand {
          display: flex;
          align-items: center;
          gap: 7px;
          color: var(--green);
          text-decoration: none;
          font-size: 14px;
        }

        .footer-link {
          color: var(--green);
          text-decoration: none;
          font-weight: 700;
        }

        /* Confirmation modal */

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          background: rgba(14, 35, 37, 0.58);
          backdrop-filter: blur(5px);
        }

        .confirmation-modal {
          width: 100%;
          max-width: 455px;
          padding: 30px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 19px;
          box-shadow: 0 25px 80px rgba(0, 0, 0, 0.2);
          animation: modal-in 0.2s ease;
        }

        @keyframes modal-in {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .modal-icon {
          width: 54px;
          height: 54px;
          display: grid;
          place-items: center;
          margin-bottom: 21px;
          color: #b94d4d;
          background: #fceeee;
          border-radius: 15px;
        }

        .confirmation-modal h2 {
          margin: 9px 0 12px;
          color: var(--ink);
          font-size: 25px;
          letter-spacing: -0.8px;
        }

        .confirmation-modal > p {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.7;
        }

        .modal-email {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px;
          margin: 16px 0;
          color: var(--green);
          background: var(--soft);
          border-radius: 9px;
          min-width: 0;
        }

        .modal-email strong {
          overflow-wrap: anywhere;
          font-size: 12px;
        }

        .modal-warning {
          padding: 12px;
          color: #a34b4b !important;
          background: #fff4f1;
          border-radius: 9px;
          font-size: 12px !important;
        }

        .modal-actions {
          display: flex;
          gap: 10px;
          margin-top: 22px;
        }

        .cancel-button,
        .confirm-delete-button {
          min-height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 15px;
          border-radius: 9px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
        }

        .cancel-button {
          flex: 1;
          color: var(--ink);
          background: #f1f5f4;
          border: 1px solid var(--border);
        }

        .cancel-button:hover {
          background: #e6efed;
        }

        .confirm-delete-button {
          flex: 1.5;
          color: white;
          background: #b94d4d;
          border: none;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 600px) {
          .delete-page {
            padding: 0 17px;
          }

          .delete-header {
            height: 68px;
          }

          .brand {
            font-size: 15px;
            gap: 7px;
          }

          .brand :global(img) {
            width: 35px;
            height: 35px;
          }

          .back-link {
            font-size: 11px;
            gap: 5px;
          }

          .delete-hero {
            margin: 43px auto 35px;
          }

          .delete-hero h1 {
            margin: 18px 0 12px;
            font-size: 39px;
            letter-spacing: -1.8px;
          }

          .delete-hero > p {
            font-size: 13px;
            line-height: 1.65;
          }

          .section-heading h2 {
            font-size: 22px;
          }

          .delete-card {
            padding: 23px 19px;
          }

          .delete-card h3 {
            font-size: 22px;
          }

          .deletion-info {
            padding: 20px 17px;
          }

          .info-heading h3 {
            font-size: 14px;
          }

          .closing-banner {
            flex-direction: column;
            align-items: flex-start;
            padding: 23px;
            margin: 35px auto;
          }

          .closing-banner h2 {
            font-size: 19px;
            line-height: 1.4;
          }

          .home-button {
            width: 100%;
          }

          .delete-footer {
            min-height: auto;
            padding: 18px 0;
            flex-direction: column;
            justify-content: center;
            gap: 12px;
          }

          .confirmation-modal {
            padding: 23px 19px;
          }

          .confirmation-modal h2 {
            font-size: 22px;
          }

          .modal-actions {
            flex-direction: column-reverse;
          }

          .cancel-button,
          .confirm-delete-button {
            width: 100%;
            flex: auto;
          }
        }
      `}</style>
    </main>
  );
}
