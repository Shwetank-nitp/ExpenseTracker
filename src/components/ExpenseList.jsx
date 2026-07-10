import React, { useState } from 'react';
import { Search, Edit2, Trash2, ArrowUpDown, Filter } from 'lucide-react';

export function ExpenseList({ expenses, categories, onEdit, onDelete }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc'); // date-desc, date-asc, amount-desc, amount-asc

  // 1. Filter
  const filteredExpenses = expenses.filter((exp) => {
    const matchesSearch =
      exp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exp.description && exp.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'All' || exp.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // 2. Sort
  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    if (sortBy === 'date-desc') {
      return new Date(b.date) - new Date(a.date);
    }
    if (sortBy === 'date-asc') {
      return new Date(a.date) - new Date(b.date);
    }
    if (sortBy === 'amount-desc') {
      return b.amount - a.amount;
    }
    if (sortBy === 'amount-asc') {
      return a.amount - b.amount;
    }
    return 0;
  });

  // Format currency helper
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  // Get status badge class for categories
  const getCategoryBadgeClass = (cat) => {
    const clean = cat.toLowerCase();
    if (clean.includes('food') || clean.includes('grocer')) return 'badge-green';
    if (clean.includes('rent') || clean.includes('bills') || clean.includes('util')) return 'badge-red';
    if (clean.includes('entert') || clean.includes('movie') || clean.includes('fun')) return 'badge-purple';
    if (clean.includes('trans') || clean.includes('fuel') || clean.includes('cab')) return 'badge-blue';
    return 'badge-yellow';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Search & Filter Bar */}
      <div className="glass-card" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Search */}
        <div style={{ position: 'relative', flexGrow: 1, minWidth: '240px' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
            <Search size={18} />
          </span>
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: '2.5rem', width: '100%' }}
            placeholder="Search expenses by title or details..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Filters & Sorting */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', flexGrow: 1, justifyContent: 'flex-end' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '160px' }}>
            <span style={{ color: 'var(--text-muted)' }}><Filter size={16} /></span>
            <select
              className="form-control"
              style={{ width: '100%', padding: '0.6rem 1rem' }}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '160px' }}>
            <span style={{ color: 'var(--text-muted)' }}><ArrowUpDown size={16} /></span>
            <select
              className="form-control"
              style={{ width: '100%', padding: '0.6rem 1rem' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>

        </div>
      </div>

      {/* Expenses Table/List */}
      <div className="glass-card" style={{ overflowX: 'auto', padding: '1rem' }}>
        {sortedExpenses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-secondary)' }}>
            No expenses found matching the criteria.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <th style={{ padding: '1rem' }}>Expense</th>
                <th style={{ padding: '1rem' }}>Category</th>
                <th style={{ padding: '1rem' }}>Date</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>Amount</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedExpenses.map((exp) => (
                <tr 
                  key={exp.id} 
                  style={{ borderBottom: '1px solid var(--border-color)', transition: 'background-color 0.2s' }}
                  className="expense-row"
                >
                  <td style={{ padding: '1.25rem 1rem' }}>
                    <div style={{ fontWeight: '600', color: '#fff' }}>{exp.title}</div>
                    {exp.description && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {exp.description}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '1.25rem 1rem' }}>
                    <span className={`badge ${getCategoryBadgeClass(exp.category)}`}>
                      {exp.category}
                    </span>
                  </td>
                  <td style={{ padding: '1.25rem 1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {new Date(exp.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </td>
                  <td style={{ padding: '1.25rem 1rem', textAlign: 'right', fontWeight: '700', color: '#fff', fontSize: '1rem' }}>
                    {formatCurrency(exp.amount)}
                  </td>
                  <td style={{ padding: '1.25rem 1rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '0.5rem', borderRadius: '6px' }}
                        title="Edit Expense"
                        onClick={() => onEdit(exp)}
                      >
                        <Edit2 size={15} />
                      </button>
                      <button 
                        className="btn btn-danger" 
                        style={{ padding: '0.5rem', borderRadius: '6px' }}
                        title="Delete Expense"
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete "${exp.title}"?`)) {
                            onDelete(exp.id);
                          }
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
