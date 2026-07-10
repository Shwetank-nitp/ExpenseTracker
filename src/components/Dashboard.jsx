import React from 'react';
import { DollarSign, Calendar, TrendingUp, ArrowRight, Tag } from 'lucide-react';
import { StatsCard } from './StatsCard';

export function Dashboard({ expenses, categories, onNavigate }) {
  // 1. Calculate Total Expenses
  const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  // 2. Calculate Current Month Expenses
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const thisMonthExpenses = expenses.reduce((acc, curr) => {
    const expDate = new Date(curr.date);
    if (expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear) {
      return acc + curr.amount;
    }
    return acc;
  }, 0);

  // 3. Category distribution calculations
  const categoryTotals = expenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {});

  const categoryBreakdown = Object.entries(categoryTotals)
    .map(([cat, total]) => ({
      name: cat,
      total,
      percentage: totalExpenses > 0 ? (total / totalExpenses) * 100 : 0
    }))
    .sort((a, b) => b.total - a.total);

  // 4. Recent transactions (max 5)
  const recentTransactions = [...expenses]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  const getCategoryColor = (cat) => {
    const clean = cat.toLowerCase();
    if (clean.includes('food') || clean.includes('grocer')) return '#10b981'; // green
    if (clean.includes('rent') || clean.includes('bills') || clean.includes('util')) return '#ef4444'; // red
    if (clean.includes('entert') || clean.includes('movie') || clean.includes('fun')) return '#8b5cf6'; // purple
    if (clean.includes('trans') || clean.includes('fuel') || clean.includes('cab')) return '#3b82f6'; // blue
    return '#f59e0b'; // warning yellow/orange
  };

  return (
    <div style={{ display: 'flex', flexType: 'column', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Cards Row */}
      <div className="stats-grid">
        <StatsCard 
          title="Total Expenses"
          value={formatCurrency(totalExpenses)}
          icon={DollarSign}
          colorClass="var(--text-primary)"
          gradient="linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(124, 58, 237, 0.05))"
        />
        <StatsCard 
          title="This Month"
          value={formatCurrency(thisMonthExpenses)}
          icon={Calendar}
          colorClass="var(--color-success)"
          gradient="linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(16, 185, 129, 0.05))"
        />
        <StatsCard 
          title="Avg. Transaction"
          value={expenses.length > 0 ? formatCurrency(totalExpenses / expenses.length) : '$0.00'}
          icon={TrendingUp}
          colorClass="var(--color-warning)"
          gradient="linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(245, 158, 11, 0.05))"
        />
      </div>

      {/* Grid: Charts/Breakdown & Recent Transactions */}
      <div className="dashboard-grid">
        
        {/* Recent Transactions */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyItems: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem' }}>Recent Expenses</h3>
            <button 
              onClick={() => onNavigate('expenses')} 
              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'none', border: 'none', color: 'var(--color-primary-light)', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer' }}
            >
              View All <ArrowRight size={14} />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-secondary)', flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              No expenses recorded yet. Start by adding one!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flexGrow: 1 }}>
              {recentTransactions.map((exp) => (
                <div 
                  key={exp.id} 
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}
                >
                  <div>
                    <div style={{ fontWeight: '600', color: '#fff', fontSize: '0.95rem' }}>{exp.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span>{new Date(exp.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      <span>•</span>
                      <span>{exp.category}</span>
                    </div>
                  </div>
                  <div style={{ fontWeight: '700', color: '#fff', fontSize: '0.95rem' }}>
                    {formatCurrency(exp.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category breakdown */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Tag size={18} className="text-gradient-purple" /> Category Breakdown
          </h3>

          {categoryBreakdown.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-secondary)' }}>
              No data available.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {categoryBreakdown.map((item) => (
                <div key={item.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{item.name}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {formatCurrency(item.total)} ({item.percentage.toFixed(0)}%)
                    </span>
                  </div>
                  {/* Progress bar background */}
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '9999px', overflow: 'hidden' }}>
                    {/* Progress bar value */}
                    <div 
                      style={{ 
                        height: '100%', 
                        width: `${item.percentage}%`, 
                        background: getCategoryColor(item.name),
                        borderRadius: '9999px' 
                      }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
