import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  Download,
  Loader2,
  Lock,
  Save,
  Sliders,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { PRESET_AVATARS, UserAvatar } from '../components/BrandMark.tsx';
import { apiRequest, getAuthToken } from '../lib/api.ts';
import { getCopy } from '../lib/i18n.ts';
import type { LanguageCode, ThemeMode, UserProfile } from '../types/climate.ts';

export function SettingsPage({
  user,
  onUserUpdated,
  onAccountDeleted,
  onNotify,
}: {
  user: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
  onAccountDeleted: () => void;
  onNotify: (msg: string) => void;
}) {
  const copy = getCopy(user.language);

  // Profile state
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Preferences state
  const [theme, setTheme] = useState<ThemeMode>(user.theme);
  const [language, setLanguage] = useState<LanguageCode>(user.language);
  const [notificationsEnabled, setNotificationsEnabled] = useState(user.notificationsEnabled);
  const [dailyReminderEnabled, setDailyReminderEnabled] = useState(user.dailyReminderEnabled);
  const [dailyReminderTime, setDailyReminderTime] = useState(user.dailyReminderTime);
  const [privacyProfilePublic, setPrivacyProfilePublic] = useState(user.privacyProfilePublic);
  const [privacyAnalytics, setPrivacyAnalytics] = useState(user.privacyAnalytics);
  const [prefsSaving, setPrefsSaving] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  // Delete account modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setProfileError('Please choose a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 300 * 1024) {
      setProfileError('Profile image must be smaller than 300 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfileError(null);
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    if (fullName.trim().length < 2) {
      setProfileError('Name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setProfileError('Please enter a valid email address.');
      return;
    }

    setProfileSaving(true);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/settings/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          avatarUrl,
        }),
      });
      onUserUpdated(res.user);
      onNotify('Profile settings saved.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePreferencesSave = async (e: FormEvent) => {
    e.preventDefault();
    setPrefsSaving(true);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/settings/preferences', {
        method: 'PUT',
        body: JSON.stringify({
          theme,
          language,
          notificationsEnabled,
          dailyReminderEnabled,
          dailyReminderTime,
          privacyProfilePublic,
          privacyAnalytics,
        }),
      });
      onUserUpdated(res.user);
      onNotify('Preferences and privacy settings saved.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to save preferences.');
    } finally {
      setPrefsSaving(false);
    }
  };

  const handlePasswordSave = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);
    if (!currentPassword) {
      setPwError('Enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    setPwSaving(true);
    try {
      await apiRequest<{ ok: boolean }>('/api/settings/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify('Password updated successfully.');
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Failed to update password.');
    } finally {
      setPwSaving(false);
    }
  };

  const handleDownloadData = async () => {
    try {
      const token = getAuthToken();
      const headers: Record<string, string> = { 'X-Requested-With': 'XMLHttpRequest' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/settings/export', {
        headers,
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'climatebuddy-personal-data.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onNotify('Personal data export downloaded.');
    } catch {
      onNotify('Could not download personal data.');
    }
  };

  const handleDeleteAccount = async (e: FormEvent) => {
    e.preventDefault();
    setDeleteError(null);
    if (!deletePassword) {
      setDeleteError('Please enter your password to confirm deletion.');
      return;
    }
    setDeleting(true);
    try {
      await apiRequest<{ ok: boolean }>('/api/settings/account', {
        method: 'DELETE',
        body: JSON.stringify({ password: deletePassword }),
      });
      onAccountDeleted();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete account.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-emerald-50">
          {copy.settings.title}
        </h1>
        <p className="text-sm text-emerald-800/80 dark:text-emerald-200/80 mt-1">
          Manage your personal profile, appearance, reminders, privacy, and account data.
        </p>
      </div>

      {/* 1. Profile Settings */}
      <form
        onSubmit={handleProfileSave}
        className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5">
          <User className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
            {copy.settings.profile}
          </h2>
        </div>

        {profileError && (
          <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-800 dark:text-rose-200">
            {profileError}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <UserAvatar avatarUrl={avatarUrl} fullName={fullName} size="lg" />
          <div className="space-y-2 flex-1">
            <p className="text-xs font-medium text-emerald-900 dark:text-emerald-200">
              Profile Picture (choose an icon or upload PNG/JPG under 300 KB)
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {PRESET_AVATARS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  title={label}
                  onClick={() => setAvatarUrl(id)}
                  className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                    avatarUrl === id
                      ? 'border-emerald-700 dark:border-emerald-400 bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-100'
                      : 'border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-800 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-900/40 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-xs font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="settings-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm text-emerald-950 dark:text-emerald-50"
            />
          </div>
          <div>
            <label
              htmlFor="settings-email"
              className="block text-xs font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="settings-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm text-emerald-950 dark:text-emerald-50"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={profileSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-sm font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 disabled:opacity-60 cursor-pointer"
          >
            {profileSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{copy.settings.saveChanges}</span>
          </button>
        </div>
      </form>

      {/* 2. Preferences & Privacy */}
      <form
        onSubmit={handlePreferencesSave}
        className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5">
          <Sliders className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
            {copy.settings.preferences}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-emerald-950 dark:text-emerald-100 mb-1.5">
              Appearance Mode
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-emerald-50 dark:bg-[#09130e] border border-emerald-200 dark:border-emerald-800">
              {(['light', 'dark'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTheme(mode)}
                  className={`py-2 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    theme === mode
                      ? 'bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950'
                      : 'text-emerald-800 dark:text-emerald-200'
                  }`}
                >
                  {mode} Mode
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-language"
              className="block text-xs font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
            >
              Language
            </label>
            <select
              id="settings-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm text-emerald-950 dark:text-emerald-50"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-emerald-100 dark:divide-emerald-900 text-sm">
          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-medium text-emerald-950 dark:text-emerald-50">
                Notification preferences
              </p>
              <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75">
                Receive weekly footprint milestone alerts and badge updates.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
              className="w-4.5 h-4.5 accent-emerald-700"
            />
          </label>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-center gap-3 cursor-pointer flex-1">
              <input
                type="checkbox"
                checked={dailyReminderEnabled}
                onChange={(e) => setDailyReminderEnabled(e.target.checked)}
                className="w-4.5 h-4.5 accent-emerald-700"
              />
              <div>
                <p className="font-medium text-emerald-950 dark:text-emerald-50">
                  Daily eco reminder
                </p>
                <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75">
                  Daily nudge to log your carbon footprint and check today&apos;s eco tip.
                </p>
              </div>
            </label>
            <input
              type="time"
              aria-label="Daily reminder time"
              disabled={!dailyReminderEnabled}
              value={dailyReminderTime}
              onChange={(e) => setDailyReminderTime(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-xs font-mono-num disabled:opacity-50"
            />
          </div>

          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-medium text-emerald-950 dark:text-emerald-50">
                Privacy: Private dashboard mode
              </p>
              <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75">
                Keep your Eco Score and milestone summaries visible only to you.
              </p>
            </div>
            <input
              type="checkbox"
              checked={!privacyProfilePublic}
              onChange={(e) => setPrivacyProfilePublic(!e.target.checked)}
              className="w-4.5 h-4.5 accent-emerald-700"
            />
          </label>

          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-medium text-emerald-950 dark:text-emerald-50">
                Personalized tip recommendations
              </p>
              <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75">
                Use your saved calculation categories to prioritize eco tips.
              </p>
            </div>
            <input
              type="checkbox"
              checked={privacyAnalytics}
              onChange={(e) => setPrivacyAnalytics(e.target.checked)}
              className="w-4.5 h-4.5 accent-emerald-700"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={prefsSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-sm font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 disabled:opacity-60 cursor-pointer"
          >
            {prefsSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{copy.settings.saveChanges}</span>
          </button>
        </div>
      </form>

      {/* 3. Account & Security */}
      <section className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6 space-y-6">
        <div className="flex items-center gap-2.5">
          <Lock className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
            {copy.settings.account}
          </h2>
        </div>

        <form onSubmit={handlePasswordSave} className="space-y-4">
          <h3 className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">
            Change Password
          </h3>

          {pwError && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-800 dark:text-rose-200">
              {pwError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="pw-current"
                className="block text-xs font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
              >
                Current Password
              </label>
              <input
                id="pw-current"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="pw-new"
                className="block text-xs font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
              >
                New Password
              </label>
              <input
                id="pw-new"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="pw-confirm"
                className="block text-xs font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
              >
                Confirm New Password
              </label>
              <input
                id="pw-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pwSaving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-emerald-300 dark:border-emerald-700 text-xs sm:text-sm font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-900/40 cursor-pointer"
            >
              {pwSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Update Password</span>
            </button>
          </div>
        </form>

        <div className="pt-5 border-t border-emerald-100 dark:border-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-50">
              Download Personal Data
            </p>
            <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75">
              Export your profile, saved carbon calculations, and eco tip completions as JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-900/40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Personal Data</span>
          </button>
        </div>

        <div className="pt-5 border-t border-rose-200/80 dark:border-rose-900/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-rose-700 dark:text-rose-400">
              Delete Account
            </p>
            <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75">
              Permanently erase your account and all saved carbon history from the database.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeleteError(null);
              setDeletePassword('');
              setDeleteModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs sm:text-sm font-semibold hover:bg-rose-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Account</span>
          </button>
        </div>
      </section>

      {/* Delete Account Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleDeleteAccount}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#101f17] border border-rose-200 dark:border-rose-900 p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-display text-lg font-bold">Confirm Account Deletion</h3>
            </div>
            <p className="text-sm text-emerald-900/80 dark:text-emerald-200/80">
              Enter your current password to permanently delete your ClimateBuddy account and all
              associated records.
            </p>

            {deleteError && (
              <p className="text-xs text-rose-700 dark:text-rose-300">{deleteError}</p>
            )}

            <input
              type="password"
              required
              placeholder="Current password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm"
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={deleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
