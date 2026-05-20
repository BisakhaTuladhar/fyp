'use client';
import { useState } from 'react';
import { Phone, Mail, Star, Edit2, Trash2, Plus } from 'lucide-react';
import Button from '../ui/Button';
import EmergencyContactForm from './EmergencyContactForm';
import api from '../../lib/api';
import { useToast } from '../../context/ToastContext';

export default function EmergencyContactList({ initialContacts = [] }) {
  const [contacts, setContacts] = useState(initialContacts);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const toast = useToast();

  const handleAddSubmit = async (data) => {
    try {
      const res = await api.post('/safety/emergency-contacts', data);
      setContacts(res.data.data); // backend returns whole array or single
      toast.success('Contact added successfully');
      setIsAdding(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add contact');
    }
  };

  const handleEditSubmit = async (data) => {
    try {
      const res = await api.put(`/safety/emergency-contacts/${editingId}`, data);
      setContacts(res.data.data);
      toast.success('Contact updated');
      setEditingId(null);
    } catch (err) {
      toast.error('Failed to update contact');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this emergency contact?')) {
      try {
        const res = await api.delete(`/safety/emergency-contacts/${id}`);
        setContacts(res.data.data);
        toast.success('Contact removed');
      } catch (err) {
        toast.error('Failed to delete contact');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Saved Contacts</h3>
          <p className="text-sm text-gray-500">Add up to 3 emergency contacts.</p>
        </div>
        {!isAdding && contacts.length < 3 && (
          <Button size="sm" onClick={() => setIsAdding(true)} leftIcon={<Plus className="w-4 h-4" />}>
            Add Contact
          </Button>
        )}
      </div>

      {isAdding && (
        <EmergencyContactForm 
          onSubmit={handleAddSubmit} 
          onCancel={() => setIsAdding(false)} 
        />
      )}

      {contacts.length === 0 && !isAdding ? (
        <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-xl">
          <Phone className="w-8 h-8 mx-auto text-gray-300 mb-2" />
          <p className="text-gray-500 font-medium">No emergency contacts saved yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contacts.map(contact => (
            editingId === contact._id ? (
              <div key={contact._id} className="md:col-span-2 lg:col-span-3">
                 <EmergencyContactForm 
                   initialData={contact}
                   onSubmit={handleEditSubmit}
                   onCancel={() => setEditingId(null)}
                 />
              </div>
            ) : (
              <div key={contact._id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative overflow-hidden">
                {contact.isPrimary && (
                  <div className="absolute top-0 right-0 bg-primary-100 text-primary-700 text-[10px] font-bold px-2 py-1 rounded-bl-lg flex items-center">
                    <Star className="w-3 h-3 mr-1" /> Primary
                  </div>
                )}
                
                <h4 className="font-bold text-gray-900 text-lg mb-1">{contact.name}</h4>
                <Badge variant="secondary" className="mb-4">{contact.relationship}</Badge>

                <div className="space-y-2 mt-2">
                  <div className="flex items-center text-sm font-medium text-gray-700">
                    <Phone className="w-4 h-4 mr-2 text-gray-400" /> {contact.phone}
                  </div>
                  {contact.email && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Mail className="w-4 h-4 mr-2 text-gray-400" /> {contact.email}
                    </div>
                  )}
                </div>

                <div className="absolute bottom-4 right-4 flex space-x-2">
                  <button onClick={() => setEditingId(contact._id)} className="p-1.5 text-gray-400 hover:text-blue-600 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(contact._id)} className="p-1.5 text-gray-400 hover:text-red-600 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          ))}
        </div>
      )}
    </div>
  );
}

// Inline fallback since some earlier files might not export Badges generically globally cleanly
function Badge({ variant, children, className }) {
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${variant === 'secondary' ? 'bg-gray-100 text-gray-800' : ''} ${className || ''}`}>{children}</span>;
}
