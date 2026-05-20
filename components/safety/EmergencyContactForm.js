'use client';
import { useState } from 'react';
import Input from '../ui/Input';
import Button from '../ui/Button';

export default function EmergencyContactForm({ initialData = null, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(initialData || {
    name: '',
    relationship: '',
    phone: '',
    email: '',
    isPrimary: false
  });
  
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 border border-gray-200 p-5 rounded-xl">
      <h4 className="font-bold text-gray-900 mb-4">{initialData ? 'Edit Contact' : 'Add New Contact'}</h4>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <Input 
          label="Full Name" 
          name="name" 
          value={formData.name} 
          onChange={handleChange} 
          required 
          placeholder="e.g. Jane Doe"
        />
        <Input 
          label="Relationship" 
          name="relationship" 
          value={formData.relationship} 
          onChange={handleChange} 
          required 
          placeholder="e.g. Sister, Partner"
        />
        <Input 
          label="Phone Number" 
          type="tel"
          name="phone" 
          value={formData.phone} 
          onChange={handleChange} 
          required 
          placeholder="+977-9800000000"
        />
        <Input 
          label="Email Address (Optional)" 
          type="email"
          name="email" 
          value={formData.email} 
          onChange={handleChange} 
          placeholder="jane@example.com"
        />
      </div>

      <div className="flex items-center mb-6">
        <input 
          type="checkbox" 
          id="isPrimary" 
          name="isPrimary"
          checked={formData.isPrimary}
          onChange={handleChange}
          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
        />
        <label htmlFor="isPrimary" className="ml-2 block text-sm text-gray-700">
          Set as primary emergency contact
        </label>
      </div>

      <div className="flex justify-end space-x-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" isLoading={loading}>
          {initialData ? 'Save Changes' : 'Add Contact'}
        </Button>
      </div>
    </form>
  );
}
