import React, { useState, useEffect } from 'react';
import { Plus, Save, X, PlusCircle, Calendar, DollarSign, Type, Tag, AlignLeft } from 'lucide-react';

export function ExpenseForm({ onSubmit, onCancel, editExpense, categories, onAddCategory }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  // If in edit mode, populate fields
  useEffect(() => {
    if (editExpense) {
      setTitle(editExpense.title || '');
      setAmount(editExpense.amount || '');
      setDate(editExpense.date || new Date().toISOString().split('T')[0]);
      setCategory(editExpense.category || '');
      setDescription(editExpense.description || '');
    } else {
      resetForm();
    }
  }, [editExpense]);

  // Set default category if categories change and none is selected
  useEffect(() => {
    if (categories && categories.length > 0 && !category) {
      setCategory(categories[0]);
    }
  }, [categories, category]);

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setCategory(categories[0] || '');
    setDescription('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !amount || !date || !category) {
      alert('Please fill out all required fields.');
      return;
    }

    const payload = {
      title: title.trim(),
      amount: parseFloat(amount),
      date,
      category,
      description: description.trim(),
    };

    if (editExpense) {
      payload.id = editExpense.id;
    }

    onSubmit(payload);
    resetForm();
  };

  const handleAddNewCategory = (e) => {
    e.preventDefault();
    const cleanCat = newCategoryName.trim();
    if (!cleanCat) return;

    if (categories.some(c => c.toLowerCase() === cleanCat.toLowerCase())) {
      alert('Category already exists!');
      return;
    }

    onAddCategory(cleanCat);
    setCategory(cleanCat);
    setNewCategoryName('');
    setShowNewCatInput(false);
  };

  return (
    <div className="glass-card" style={{ maxWidth: '620px', margin: '0 auto', padding: '2rem' }}>
      <h2 style={{ marginBottom: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
        {editExpense ? 'Edit Transaction Details' : 'Add New Expense'}
      </h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Title Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label htmlFor="title" style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Type size={14} /> Title <span style={{ color: 'var(--color-danger)' }}>*</span>
          </label>
          <input
            id="title"
            type="text"
            className="form-control"
            placeholder="e.g. Weekly Groceries"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ width: '100%' }}
          />
        </div>

        {/* Amount & Date Input Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label htmlFor="amount" style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <DollarSign size={14} /> Amount ($) <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              className="form-control"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label htmlFor="date" style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Calendar size={14} /> Date <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <input
              id="date"
              type="date"
              className="form-control"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              style={{ width: '100%' }}
            />
          </div>

        </div>

        {/* Category Selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label htmlFor="category" style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Tag size={14} /> Category <span style={{ color: 'var(--color-danger)' }}>*</span>
          </label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <select
              id="category"
              className="form-control"
              style={{ flexGrow: 1, cursor: 'pointer' }}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-secondary"
              title="Add new category"
              onClick={() => setShowNewCatInput(!showNewCatInput)}
              style={{ padding: '0 0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <PlusCircle size={18} />
            </button>
          </div>
        </div>

        {/* Dynamic Category Creator Panel */}
        {showNewCatInput && (
          <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px dashed var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--color-primary-light)' }}>Create Custom Category</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                className="form-control"
                style={{ flexGrow: 1 }}
                placeholder="e.g. Subscriptions"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
              />
              <button type="button" className="btn btn-primary" onClick={handleAddNewCategory} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                Add
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => { setShowNewCatInput(false); setNewCategoryName(''); }} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Description Field */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label htmlFor="description" style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <AlignLeft size={14} /> Description (Optional)
          </label>
          <textarea
            id="description"
            className="form-control"
            placeholder="Add extra transaction details..."
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ width: '100%', resize: 'vertical' }}
          />
        </div>

        {/* Footer Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
          {onCancel && (
            <button type="button" className="btn btn-secondary" onClick={onCancel} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.65rem 1.25rem' }}>
              <X size={16} /> Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.65rem 1.5rem' }}>
            {editExpense ? <Save size={16} /> : <Plus size={16} />}
            {editExpense ? 'Save Changes' : 'Add Expense'}
          </button>
        </div>
      </form>
    </div>
  );
}
