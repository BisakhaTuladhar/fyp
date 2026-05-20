'use client';
import { useState, useEffect } from 'react';
import { 
  Settings, User, Lock, Palette, 
  Moon, Sun, ShieldCheck, CheckCircle2 
} from 'lucide-react';
import { useTheme } from '../../../../context/ThemeContext';
import useAuth from '../../../../hooks/useAuth';
import { useToast } from '../../../../context/ToastContext';
import api from '../../../../lib/api';
import Button from '../../../../components/ui/Button';
import Input from '../../../../components/ui/Input';

export default function AdminSettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('appearance');

  // Profile Form State
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || ''
  });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password Form State
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        bio: user.bio || ''
      });
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      // First update User details (name, email)
      const userRes = await api.put('/auth/updatedetails', {
        name: profileData.name,
        email: profileData.email
      });

      // Then update Profile details (bio)
      const profileRes = await api.put('/profiles/me', {
        bio: profileData.bio
      });

      // Merge and update context
      setUser({ ...userRes.data.data, ...profileRes.data.data });
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    
    setIsUpdatingPassword(true);
    try {
      await api.put('/auth/updatepassword', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const tabs = [
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
  ];

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center">
          <Settings className="w-8 h-8 mr-3 text-primary-600" />
          Settings
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your administrative preferences and account security.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Navigation Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all
                    ${isActive 
                      ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400 border-l-4 border-primary-600' 
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}
                  `}
                >
                  <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-subtle border border-gray-100 dark:border-gray-800 p-8">
            
            {/* Appearance Tab */}
            {activeTab === 'appearance' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Display Theme</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Choose how TreTies appears to you. Dark mode helps reduce eye strain in low-light environments.</p>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => theme === 'dark' && toggleTheme()}
                      className={`relative p-4 rounded-xl border-2 text-left transition-all ${theme === 'light' ? 'border-primary-600 bg-primary-50/50' : 'border-gray-200 dark:border-gray-700'}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Sun className={`w-6 h-6 ${theme === 'light' ? 'text-primary-600' : 'text-gray-400'}`} />
                        {theme === 'light' && <CheckCircle2 className="w-5 h-5 text-primary-600" />}
                      </div>
                      <span className="font-bold text-gray-900 dark:text-white">Light Mode</span>
                    </button>

                    <button 
                      onClick={() => theme === 'light' && toggleTheme()}
                      className={`relative p-4 rounded-xl border-2 text-left transition-all ${theme === 'dark' ? 'border-primary-600 bg-primary-900/10' : 'border-gray-200 dark:border-gray-700'}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Moon className={`w-6 h-6 ${theme === 'dark' ? 'text-primary-400' : 'text-gray-400'}`} />
                        {theme === 'dark' && <CheckCircle2 className="w-5 h-5 text-primary-400" />}
                      </div>
                      <span className="font-bold text-gray-900 dark:text-white">Dark Mode</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <form onSubmit={handleProfileUpdate} className="space-y-6 animate-in fade-in duration-300">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-3xl font-bold">
                    {user?.name?.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white">Profile Identity</h4>
                    <p className="text-sm text-gray-500">Update your administrative information.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <Input 
                    label="Display Name" 
                    value={profileData.name}
                    onChange={(e) => setProfileData(p => ({ ...p, name: e.target.value }))}
                  />
                  <Input 
                    label="Email Address" 
                    type="email" 
                    value={profileData.email}
                    onChange={(e) => setProfileData(p => ({ ...p, email: e.target.value }))}
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Administrative Bio</label>
                    <textarea 
                      className="block w-full rounded-xl border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-3"
                      rows={4}
                      value={profileData.bio}
                      onChange={(e) => setProfileData(p => ({ ...p, bio: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <Button type="submit" isLoading={isUpdatingProfile} className="w-full sm:w-auto">
                    Save Changes
                  </Button>
                </div>
              </form>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <form onSubmit={handlePasswordUpdate} className="space-y-6 animate-in fade-in duration-300">
                <div className="flex items-center text-amber-600 bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl border border-amber-100 dark:border-amber-900/50 mb-6">
                  <ShieldCheck className="w-6 h-6 mr-3 flex-shrink-0" />
                  <p className="text-sm">Changing your password will require you to log in again on all other sessions.</p>
                </div>

                <div className="space-y-4">
                    <Input 
                      label="Current Password" 
                      type="password" 
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData(p => ({ ...p, currentPassword: e.target.value }))}
                      showPasswordToggle={true}
                      required
                    />
                    <div className="border-t border-gray-100 dark:border-gray-800 pt-4 mt-4">
                      <Input 
                        label="New Password" 
                        type="password" 
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData(p => ({ ...p, newPassword: e.target.value }))}
                        showPasswordToggle={true}
                        required
                      />
                    </div>
                    <Input 
                      label="Confirm New Password" 
                      type="password" 
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData(p => ({ ...p, confirmPassword: e.target.value }))}
                      showPasswordToggle={true}
                      required
                    />
                </div>

                <div className="pt-4">
                  <Button type="submit" isLoading={isUpdatingPassword} className="w-full sm:w-auto">
                    Update Password
                  </Button>
                </div>
              </form>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
