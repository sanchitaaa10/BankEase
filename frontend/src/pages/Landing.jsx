import React from 'react';
import { Link } from 'react-router-dom';
import {
  Landmark,
  ShieldCheck,
  SendHorizontal,
  Activity,
  Lock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export default function Landing() {
  return (
    <div className="landing-page page-fade">
      <header className="landing-nav">
        <Link to="/" className="brand-mark">
          <div className="brand-icon">
            <Landmark size={18} />
          </div>
          <span>BankEase</span>
        </Link>

        <nav className="landing-nav-actions">
          <Link to="/login" className="btn btn-secondary">
            Login
          </Link>
          <Link to="/register" className="btn btn-primary">
            Get Started
          </Link>
        </nav>
      </header>

      <section className="hero-section corner-pattern-tr corner-pattern-bl">
        <div className="hero-content">
          <div className="hero-pill">
            <CheckCircle2 size={14} />
            <span>Educational Banking Simulation</span>
          </div>
          <h1 className="hero-title">Banking, made simpler.</h1>
          <p className="hero-subtitle">
            A calm, modern digital banking workspace to check balances, transfer
            simulated funds atomically, and monitor transaction history with
            clarity.
          </p>
          <div className="hero-cta">
            <Link to="/register" className="btn btn-primary">
              Get Started <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Login to Account
            </Link>
          </div>
        </div>
      </section>

      <section className="landing-section">
        <div className="section-header">
          <h2 className="section-title">Everything you need in one workspace</h2>
          <p className="section-desc">
            Designed with clear typography, real-time MySQL ledger integrity, and
            role-based access.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div
              className="feature-icon"
              style={{ background: 'var(--pastel-mint)', color: 'var(--muted-green)' }}
            >
              <SendHorizontal size={20} />
            </div>
            <h3>Atomic Fund Transfers</h3>
            <p>
              Simulated transfers run inside MySQL transactions with row locking
              and idempotency keys to prevent race conditions.
            </p>
          </div>

          <div className="feature-card">
            <div
              className="feature-icon"
              style={{ background: 'var(--pastel-lavender)', color: 'var(--muted-lavender)' }}
            >
              <Activity size={20} />
            </div>
            <h3>Live Transaction Ledger</h3>
            <p>
              Search by reference ID, filter by credit or debit, inspect status
              badges, and paginate through full account history.
            </p>
          </div>

          <div className="feature-card">
            <div
              className="feature-icon"
              style={{ background: 'var(--pastel-blue)', color: 'var(--muted-blue)' }}
            >
              <ShieldCheck size={20} />
            </div>
            <h3>Admin Oversight</h3>
            <p>
              Dedicated administrator dashboard with live analytics charts,
              customer account management, and transaction monitoring.
            </p>
          </div>
        </div>
      </section>

      <section className="landing-section">
        <div className="security-banner corner-pattern-tr">
          <div style={{ maxWidth: 640, position: 'relative', zIndex: 1 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--muted-lavender)',
                marginBottom: 8,
              }}
            >
              <Lock size={15} />
              <span>Security &amp; Simulation Notice</span>
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>
              Built with industry-standard security patterns
            </h3>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Passwords are hashed with bcrypt, sessions are authenticated via
              signed JWTs, and all SQL queries are parameterized. Note: BankEase
              is an educational simulation using mock accounts only.
            </p>
          </div>
          <Link
            to="/register"
            className="btn btn-pastel-lavender"
            style={{ position: 'relative', zIndex: 1 }}
          >
            Create Demo Account
          </Link>
        </div>
      </section>

      <footer className="landing-footer">
        BankEase Banking Management System — Educational Full-Stack Simulation
      </footer>
    </div>
  );
}
