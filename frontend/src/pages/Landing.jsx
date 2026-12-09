import React from 'react';
import { Link } from 'react-router-dom';
import {
  Landmark,
  ShieldCheck,
  SendHorizontal,
  Activity,
  Lock,
  ArrowRight,
  Check,
} from 'lucide-react';
import '../styles/landing.css';

export default function Landing() {
  return (
    <div className="be-landing be-landing-grid-bg">
      <div className="be-nav-wrap">
        <header className="be-nav">
          <Link to="/" className="be-brand">
            <div className="be-brand-badge">
              <Landmark size={18} />
            </div>
            <span>BankEase</span>
          </Link>

          <nav className="be-nav-links" aria-label="Landing navigation">
            <a href="#features">Features</a>
            <a href="#security">Security</a>
            <a href="#how-it-works">How it works</a>
          </nav>

          <div className="be-nav-actions">
            <Link to="/login" className="be-login-link">
              Log in
            </Link>
            <Link to="/register" className="be-gold-pill">
              Get Started
            </Link>
          </div>
        </header>
      </div>

      <section className="be-hero">
        <div>
          <span className="be-eyebrow">Digital Banking &bull; Atomic Transfers</span>
          <h1 className="be-hero-title">
            Banking,
            <br />
            made simpler.
          </h1>
          <p className="be-hero-subtitle">
            BankEase is the modern banking workspace that moves at your speed —
            instant atomic transfers, live balance clarity, and a transaction
            ledger you can actually read.
          </p>

          <div className="be-hero-cta">
            <Link to="/register" className="be-gold-pill">
              Get Started <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="be-dark-pill">
              Login to Account
            </Link>
          </div>

          <div className="be-hero-checks">
            <span className="be-check-item">
              <Check size={15} /> Instant transfers
            </span>
            <span className="be-check-item">
              <Check size={15} /> ACID MySQL ledger
            </span>
            <span className="be-check-item">
              <Check size={15} /> Open in 2 minutes
            </span>
          </div>
        </div>

        <div className="be-mockup-stage" aria-hidden="true">
          <div className="be-floating-card">
            <div className="be-card-top">
              <div className="be-card-chip" />
              <span className="be-card-brand">BankEase</span>
            </div>
            <div className="be-card-num">4010 &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 1001</div>
            <div className="be-card-bottom">
              <span>AARAV SHARMA</span>
              <span>SAVINGS</span>
            </div>
          </div>

          <div className="be-phone-frame">
            <div className="be-phone-notch">
              <span>9:41</span>
              <span>&bull;&bull;&bull;</span>
            </div>
            <div className="be-phone-greeting">Good morning, Aarav</div>
            <div className="be-phone-balance">
              $12,480<span>.65</span>
            </div>
            <div className="be-phone-acct">Savings account &bull; &bull;&bull;&bull;&bull; 1001</div>

            <div className="be-phone-pills">
              <div className="be-phone-pill-btn">Send</div>
              <div className="be-phone-pill-btn">History</div>
              <div className="be-phone-pill-btn">Details</div>
            </div>

            <div className="be-phone-sheet">
              <div className="be-phone-sheet-title">Recent Activity</div>
              <div className="be-phone-tx-row">
                <div>
                  <div className="be-phone-tx-name">Opening Deposit</div>
                  <div className="be-phone-tx-time">Today &bull; 09:12</div>
                </div>
                <div className="be-phone-tx-amt be-amt-pos">+$2,940.00</div>
              </div>
              <div className="be-phone-tx-row">
                <div>
                  <div className="be-phone-tx-name">Shared Utilities</div>
                  <div className="be-phone-tx-time">Yesterday &bull; 18:40</div>
                </div>
                <div className="be-phone-tx-amt">-$145.00</div>
              </div>
              <div className="be-phone-tx-row">
                <div>
                  <div className="be-phone-tx-name">Coffee &amp; Lunch</div>
                  <div className="be-phone-tx-time">Yesterday &bull; 12:15</div>
                </div>
                <div className="be-phone-tx-amt">-$49.50</div>
              </div>
              <div className="be-phone-tx-row">
                <div>
                  <div className="be-phone-tx-name">Cloud Subscription</div>
                  <div className="be-phone-tx-time">Dec 7 &bull; 08:30</div>
                </div>
                <div className="be-phone-tx-amt">-$19.00</div>
              </div>
              <div className="be-phone-tx-row">
                <div>
                  <div className="be-phone-tx-name">Liam OConnor</div>
                  <div className="be-phone-tx-time">Dec 6 &bull; 16:05</div>
                </div>
                <div className="be-phone-tx-amt be-amt-pos">+$320.00</div>
              </div>
            </div>
          </div>

          <div className="be-floating-toast">
            <span className="be-toast-dot" />
            <span>Instant transfer &bull; $200 to Maya</span>
          </div>
        </div>
      </section>

      <section id="features" className="be-section">
        <div className="be-section-head">
          <h2 className="be-section-title">Everything you need in one workspace</h2>
          <p className="be-section-desc">
            Designed with clear typography, real-time MySQL ledger integrity, and
            role-based access.
          </p>
        </div>

        <div className="be-features-grid">
          <div className="be-feature-card">
            <div className="be-feature-icon">
              <SendHorizontal size={20} />
            </div>
            <h3>Atomic Fund Transfers</h3>
            <p>
              Transfers run inside MySQL transactions with row-level locking
              and idempotency keys to prevent race conditions and double sends.
            </p>
          </div>

          <div className="be-feature-card">
            <div className="be-feature-icon">
              <Activity size={20} />
            </div>
            <h3>Live Transaction Ledger</h3>
            <p>
              Search by reference ID, filter by credit or debit, inspect status
              badges, and paginate through your full account history.
            </p>
          </div>

          <div id="how-it-works" className="be-feature-card">
            <div className="be-feature-icon">
              <ShieldCheck size={20} />
            </div>
            <h3>Admin Oversight</h3>
            <p>
              Dedicated administrator dashboard with live analytics charts,
              customer account management, and audit-only transaction monitoring.
            </p>
          </div>
        </div>
      </section>

      <section id="security" className="be-section" style={{ paddingTop: 12 }}>
        <div className="be-security-card">
          <div style={{ maxWidth: 640 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#5CE09B',
                marginBottom: 10,
              }}
            >
              <Lock size={14} />
              <span>Security Architecture</span>
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: 22, color: '#FFFFFF' }}>
              Built with industry-standard security patterns
            </h3>
            <p style={{ margin: 0, fontSize: 14.5, color: '#B4C8BE', lineHeight: 1.6 }}>
              Passwords are hashed with bcrypt, sessions are authenticated via
              signed JWTs, and all SQL queries are parameterized. BankEase runs as
              an educational banking simulation with mock accounts.
            </p>
          </div>
          <Link to="/register" className="be-gold-pill">
            Create Demo Account <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="be-footer">
        BankEase Banking Management System — Full-Stack Fintech Simulation
      </footer>
    </div>
  );
}
