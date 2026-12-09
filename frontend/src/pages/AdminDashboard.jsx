import React, { useEffect, useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  ArrowLeftRight,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { accountService } from '../services/accountService';
import DashboardCard from '../components/DashboardCard';
import { formatCurrency } from '../components/TransactionTable';
import { SkeletonCards } from '../components/LoadingSpinner';

const PIE_COLORS = ['#1D8A56', '#B84A39'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await accountService.getAdminDashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load admin analytics.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div>
        <SkeletonCards count={5} />
        <div className="skeleton" style={{ height: 280, borderRadius: 12 }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <AlertCircle size={18} />
        <span>{error}</span>
      </div>
    );
  }

  const { stats, charts } = data;

  return (
    <div className="page-fade">
      <div className="welcome-banner corner-pattern-tr">
        <div className="welcome-banner-text">
          <h2>Administrator Overview</h2>
          <p>Live platform metrics, customer account health, and simulated transfer volume.</p>
        </div>
        <span className="badge badge-lavender" style={{ position: 'relative', zIndex: 1 }}>
          BankEase Admin
        </span>
      </div>

      <div className="cards-grid">
        <DashboardCard
          label="Total Customers"
          value={stats.totalCustomers}
          icon={Users}
          tone="blue"
        />
        <DashboardCard
          label="Active Accounts"
          value={stats.activeAccounts}
          icon={UserCheck}
          tone="mint"
        />
        <DashboardCard
          label="Inactive Accounts"
          value={stats.inactiveAccounts}
          icon={UserX}
          tone="peach"
        />
        <DashboardCard
          label="Total Transactions"
          value={stats.totalTransactions}
          icon={ArrowLeftRight}
          tone="lavender"
        />
        <DashboardCard
          label="Simulated Transfer Volume"
          value={formatCurrency(stats.totalTransferVolume)}
          icon={DollarSign}
          tone="yellow"
        />
      </div>

      <div className="charts-grid">
        <div className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">Transactions Over Time</h3>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={charts.transactionsOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEEF1" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#858B95' }} />
                <YAxis tick={{ fontSize: 12, fill: '#858B95' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Transactions"
                  stroke="#1D8A56"
                  fill="#E2F5EB"
                  strokeWidth={2.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">Credit vs Debit Distribution</h3>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={charts.typeDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEEF1" />
                <XAxis dataKey="type" tick={{ fontSize: 12, fill: '#858B95' }} />
                <YAxis tick={{ fontSize: 12, fill: '#858B95' }} />
                <Tooltip />
                <Bar dataKey="count" name="Count" fill="#08291E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">Customer Account Status</h3>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={charts.accountStatusDistribution}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {charts.accountStatusDistribution.map((entry, index) => (
                    <Cell key={entry.status} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
