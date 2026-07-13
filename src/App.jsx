import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useRouter } from './hooks/useRouter';
import { Dashboard } from './components/Dashboard';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { appwriteService, isAppwriteConfigured } from './lib/appwrite';
import { LayoutDashboard, ReceiptText, PlusCircle, Wallet, Cloud, CloudOff, Loader2 } from 'lucide-react';

const INITIAL_CATEGORIES = [
  'Food & Dining',
  'Rent & Bills',
  'Entertainment',
  'Transportation',
  'Shopping',
  'Others'
];

const INITIAL_EXPENSES = [
  {
    id: '1',
    title: 'Monthly Apartment Rent',
    amount: 1200.00,
    date: new Date().toISOString().split('T')[0],
    category: 'Rent & Bills',
    description: 'Rent for downtown apartment'
  },
  {
    id: '2',
    title: 'Whole Foods Grocery',
    amount: 142.50,
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    category: 'Food & Dining',
    description: 'Weekly organic groceries'
  },
  {
    id: '3',
    title: 'Netflix Subscription',
    amount: 15.99,
    date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
    category: 'Rent & Bills',
    description: 'Premium Ultra HD plan'
  }
];

function App() {
  const { currentRoute, navigate } = useRouter('dashboard');
  const [localExpenses, setLocalExpenses] = useLocalStorage('expenses_data', INITIAL_EXPENSES);
  const [categories, setCategories] = useLocalStorage('expenses_categories', INITIAL_CATEGORIES);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingExpense, setEditingExpense] = useState(null);
  const [errorStatus, setErrorStatus] = useState(null);
  // Track whether we successfully connected to Appwrite this session
  const [appwriteLive, setAppwriteLive] = useState(false);

  // Load data exactly ONCE on mount — no dependency on localExpenses!
  useEffect(() => {
    async function loadData() {
      if (isAppwriteConfigured) {
        try {
          setLoading(true);
          const data = await appwriteService.getExpenses();
          setExpenses(data);
          setAppwriteLive(true);
          setErrorStatus(null);
        } catch (error) {
          console.error('Appwrite connection failed, falling back to localStorage:', error.message);
          setErrorStatus(`Appwrite error: ${error.message}. Using local storage.`);
          setAppwriteLive(false);
          setExpenses(localExpenses);
        } finally {
          setLoading(false);
        }
      } else {
        // Not configured — use localStorage directly
        setExpenses(localExpenses);
        setLoading(false);
      }
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  // Add category
  const handleAddCategory = (newCat) => {
    if (!categories.includes(newCat)) {
      setCategories([...categories, newCat]);
    }
  };

  // Add/Edit transaction submission
  const handleExpenseSubmit = async (expenseData) => {
    setLoading(true);
    try {
      if (appwriteLive) {
        if (expenseData.id) {
          // Edit in Appwrite
          const updated = await appwriteService.updateExpense(expenseData.id, expenseData);
          setExpenses(prev => prev.map(e => e.id === expenseData.id ? updated : e));
        } else {
          // Create in Appwrite
          const created = await appwriteService.createExpense(expenseData);
          setExpenses(prev => [created, ...prev]);
        }
      } else {
        // Local fallback CRUD
        if (expenseData.id) {
          const updated = { ...expenseData };
          setLocalExpenses(prev => prev.map(e => e.id === expenseData.id ? updated : e));
          setExpenses(prev => prev.map(e => e.id === expenseData.id ? updated : e));
        } else {
          const newExpense = { ...expenseData, id: Date.now().toString() };
          setLocalExpenses(prev => [newExpense, ...prev]);
          setExpenses(prev => [newExpense, ...prev]);
        }
      }
      setEditingExpense(null);
      navigate('expenses');
    } catch (err) {
      console.error('Submit failed:', err.message);
      // Graceful local save on error
      const newExpense = expenseData.id ? expenseData : { ...expenseData, id: Date.now().toString() };
      if (expenseData.id) {
        setLocalExpenses(prev => prev.map(e => e.id === expenseData.id ? newExpense : e));
        setExpenses(prev => prev.map(e => e.id === expenseData.id ? newExpense : e));
      } else {
        setLocalExpenses(prev => [newExpense, ...prev]);
        setExpenses(prev => [newExpense, ...prev]);
      }
      setErrorStatus(`Appwrite write failed (${err.message}). Saved locally.`);
      setEditingExpense(null);
      navigate('expenses');
    } finally {
      setLoading(false);
    }
  };

  // Delete transaction handler
  const handleDeleteExpense = async (id) => {
    // Optimistic UI update — remove from view instantly
    setExpenses(prev => prev.filter(e => e.id !== id));
    try {
      if (appwriteLive) {
        await appwriteService.deleteExpense(id);
      } else {
        setLocalExpenses(prev => prev.filter(e => e.id !== id));
      }
    } catch (err) {
      console.error('Delete failed:', err.message);
      // Restore the item if delete failed (re-fetch)
      try {
        const fresh = await appwriteService.getExpenses();
        setExpenses(fresh);
      } catch {
        // If re-fetch also fails, just remove from local too
        setLocalExpenses(prev => prev.filter(e => e.id !== id));
      }
      setErrorStatus(`Delete failed (${err.message}). Removed locally.`);
    }
  };

  const handleEditExpense = (expense) => {
    setEditingExpense(expense);
    navigate('add-expense');
  };

  const handleCancelEdit = () => {
    setEditingExpense(null);
    navigate('expenses');
  };

  const renderActiveView = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: '1rem' }}>
          <Loader2 size={40} style={{ animation: 'spin 1.5s linear infinite', color: 'var(--color-primary-light)' }} />
          <span style={{ color: 'var(--text-secondary)' }}>
            {isAppwriteConfigured ? 'Connecting to Appwrite cloud...' : 'Loading...'}
          </span>
        </div>
      );
    }

    switch (currentRoute) {
      case 'dashboard':
        return (
          <div>
            <h1>Dashboard Overview</h1>
            <p className="subtitle">Welcome to your personal financial hub.</p>
            <Dashboard expenses={expenses} categories={categories} onNavigate={navigate} />
          </div>
        );
      case 'expenses':
        return (
          <div>
            <h1>Manage Expenses</h1>
            <p className="subtitle">Search, filter, and track all your transactions.</p>
            <ExpenseList
              expenses={expenses}
              categories={categories}
              onEdit={handleEditExpense}
              onDelete={handleDeleteExpense}
            />
          </div>
        );
      case 'add-expense':
        return (
          <div>
            <h1>{editingExpense ? 'Edit Transaction' : 'Record Transaction'}</h1>
            <p className="subtitle">Input transaction details below.</p>
            <ExpenseForm
              onSubmit={handleExpenseSubmit}
              onCancel={handleCancelEdit}
              editExpense={editingExpense}
              categories={categories}
              onAddCategory={handleAddCategory}
            />
          </div>
        );
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar navigation */}
      <aside className="sidebar">
        <div className="logo-container">
          <div className="logo-icon">
            <Wallet size={20} />
          </div>
          <span className="logo-text">EXPENSE PRO</span>
        </div>

        <nav>
          <ul className="nav-links">
            <li className={`nav-item ${currentRoute === 'dashboard' ? 'active' : ''}`}>
              <button onClick={() => { setEditingExpense(null); navigate('dashboard'); }}>
                <LayoutDashboard size={18} />
                Dashboard
              </button>
            </li>
            <li className={`nav-item ${currentRoute === 'expenses' ? 'active' : ''}`}>
              <button onClick={() => { setEditingExpense(null); navigate('expenses'); }}>
                <ReceiptText size={18} />
                Expenses
              </button>
            </li>
            <li className={`nav-item ${currentRoute === 'add-expense' && !editingExpense ? 'active' : ''}`}>
              <button onClick={() => { setEditingExpense(null); navigate('add-expense'); }}>
                <PlusCircle size={18} />
                Add Expense
              </button>
            </li>
          </ul>
        </nav>

        {/* Database Status Widget */}
        <div style={{ marginTop: 'auto', padding: '1rem 0.5rem 0' }}>
          {appwriteLive ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--color-success-glow)', border: '1px solid var(--color-success)', padding: '0.6rem', borderRadius: '8px', fontSize: '0.75rem', color: '#fff' }}>
              <Cloud size={16} style={{ color: 'var(--color-success)' }} />
              <div>
                <div style={{ fontWeight: '600' }}>Appwrite Connected</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>Cloud Database Sync</div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid var(--color-danger)', padding: '0.6rem', borderRadius: '8px', fontSize: '0.75rem', color: '#fff' }}>
              <CloudOff size={16} style={{ color: 'var(--color-danger)' }} />
              <div>
                <div style={{ fontWeight: '600' }}>Local Offline Mode</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                  {isAppwriteConfigured ? 'Connection failed' : 'Configure .env'}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="sidebar-footer" style={{ marginTop: '1.5rem' }}>
          <p>© 2026 Expense Pro Inc.</p>
          <p style={{ marginTop: '0.25rem', fontSize: '0.7rem' }}>Premium Expense Management</p>
        </div>
      </aside>

      {/* Main viewport */}
      <main className="main-content">
        {/* Connection error banner */}
        {errorStatus && (
          <div style={{ background: 'var(--color-warning-glow)', border: '1px solid var(--color-warning)', padding: '0.75rem 1.25rem', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff' }}>
            <span><span style={{ fontWeight: '600', color: 'var(--color-warning)' }}>Notice:</span> {errorStatus}</span>
            <button onClick={() => setErrorStatus(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.1rem' }}>✕</button>
          </div>
        )}
        {!isAppwriteConfigured && (
          <div style={{ background: 'var(--color-warning-glow)', border: '1px solid var(--color-warning)', padding: '0.75rem 1.25rem', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1.5rem', color: '#fff' }}>
            <span style={{ fontWeight: '600', color: 'var(--color-warning)' }}>Offline Demo Mode:</span> Fill in your <code>.env</code> with Appwrite credentials to enable cloud sync.
          </div>
        )}

        {renderActiveView()}
      </main>
    </div>
  );
}

export default App;
