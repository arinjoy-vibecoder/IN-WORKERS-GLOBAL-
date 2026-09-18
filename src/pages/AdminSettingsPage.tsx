import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useToast } from '../context/NotificationContext';
import { useSettings } from '../context/SettingsContext';
import { uploadBrandingAssetToStorage, validateLogoFile, validateFaviconFile } from '../lib/storage';
import { Settings, Image, Upload, ShieldCheck, Mail, Phone, Globe, Layers, AlertTriangle, Save, RefreshCw, CheckCircle2, Loader2 } from 'lucide-react';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminSettingsPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const { showToast } = useToast();
  const { settings, refreshSettings, updateSettings } = useSettings();
  const [activeTab, setActiveTab] = useState<'branding' | 'rules'>('branding');
  const [isSaving, setIsSaving] = useState(false);

  // Upload state trackers
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingFavicon, setIsUploadingFavicon] = useState(false);
  const [logoUploadSuccess, setLogoUploadSuccess] = useState(false);
  const [faviconUploadSuccess, setFaviconUploadSuccess] = useState(false);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [faviconPreviewUrl, setFaviconPreviewUrl] = useState<string | null>(null);

  // Form States
  const [formData, setFormData] = useState({
    platformName: '',
    logoUrl: '',
    faviconUrl: '',
    mainTagline: '',
    secondaryTagline: '',
    description: '',
    footerText: '',
    supportEmail: '',
    contactPhone: '',
    contactInformation: '',
    platformFeePercent: 10,
    minWithdrawalAmount: 10,
    maxWithdrawalAmount: 1000,
    maintenanceMode: false,
    autoApproveEmployerTasks: false
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        platformName: settings.platformName || 'IN Workers Global',
        logoUrl: settings.logoUrl || '',
        faviconUrl: settings.faviconUrl || '',
        mainTagline: settings.mainTagline || 'Global Digital Work & Micro-Opportunity Platform',
        secondaryTagline: settings.secondaryTagline || 'Empowering workers worldwide with instant micro-task earning opportunities.',
        description: settings.description || 'Global digital workforce and micro-opportunity platform connecting workers, employers, and administrators.',
        footerText: settings.footerText || 'IN Workers Global. All rights reserved.',
        supportEmail: settings.supportEmail || 'support@inworkersglobal.com',
        contactPhone: settings.contactPhone || '+1 (800) 555-TASK',
        contactInformation: settings.contactInformation || 'San Francisco, CA, United States',
        platformFeePercent: settings.platformFeePercent ?? 10,
        minWithdrawalAmount: settings.minWithdrawalAmount ?? 10,
        maxWithdrawalAmount: settings.maxWithdrawalAmount ?? 1000,
        maintenanceMode: !!settings.maintenanceMode,
        autoApproveEmployerTasks: !!settings.autoApproveEmployerTasks
      });
    }
  }, [settings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileUpload = async (type: 'logo' | 'favicon', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset file input value so user can re-select if needed
    e.target.value = '';

    // 1. Client-Side Validation BEFORE upload
    const validation = type === 'logo' ? validateLogoFile(file) : validateFaviconFile(file);
    if (!validation.valid) {
      showToast('File Rejected', validation.error || 'Invalid file selected.', 'error');
      return;
    }

    // 2. Immediate Local Preview
    const localObjectUrl = URL.createObjectURL(file);
    if (type === 'logo') {
      setLogoPreviewUrl(localObjectUrl);
      setIsUploadingLogo(true);
      setLogoUploadSuccess(false);
    } else {
      setFaviconPreviewUrl(localObjectUrl);
      setIsUploadingFavicon(true);
      setFaviconUploadSuccess(false);
    }

    // 3. Direct Storage Upload
    try {
      const result = await uploadBrandingAssetToStorage(file, type);
      const isDataUrl = result.url.startsWith('data:');

      // Save returned storage path/URL to state
      setFormData(prev => ({
        ...prev,
        [type === 'logo' ? 'logoUrl' : 'faviconUrl']: result.url
      }));

      // Automatically persist immediately to platform settings
      await updateSettings({
        [type === 'logo' ? 'logoUrl' : 'faviconUrl']: result.url
      });

      if (type === 'logo') {
        setLogoUploadSuccess(true);
        showToast(
          'Logo Applied & Saved', 
          isDataUrl 
            ? '✓ Logo optimized and saved directly to platform branding.' 
            : '✓ Logo uploaded successfully to cloud storage.', 
          'success'
        );
      } else {
        setFaviconUploadSuccess(true);
        showToast(
          'Favicon Applied & Saved', 
          isDataUrl 
            ? '✓ Favicon optimized and saved directly to platform branding.' 
            : '✓ Favicon uploaded successfully to cloud storage.', 
          'success'
        );
      }
    } catch (err: any) {
      // Revert preview on failure, preserve old working logo URL
      if (type === 'logo') {
        setLogoPreviewUrl(null);
      } else {
        setFaviconPreviewUrl(null);
      }

      const friendlyMsg = err.message?.includes('too large')
        ? `${type === 'logo' ? 'Logo' : 'Favicon'} is too large. Please select a smaller file.`
        : err.message || `${type === 'logo' ? 'Logo' : 'Favicon'} upload failed. Please try again.`;

      showToast('Upload Notice', friendlyMsg, 'error');
    } finally {
      if (type === 'logo') {
        setIsUploadingLogo(false);
      } else {
        setIsUploadingFavicon(false);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateSettings(formData);
      showToast('System Settings Saved', 'Global platform configuration and branding references saved successfully.', 'success');
    } catch (err: any) {
      showToast('Save Failed', err.message || 'Error updating system settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in max-w-4xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
              <Settings className="w-6 h-6 text-rose-500" />
              Central System Settings & Dynamic Branding
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Customize platform identity, tags, logos, support contacts, and financial governance rules.
            </p>
          </div>

          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('branding')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'branding'
                  ? 'bg-rose-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Branding & Identity
            </button>
            <button
              onClick={() => setActiveTab('rules')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'rules'
                  ? 'bg-rose-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Fees & Governance
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          {activeTab === 'branding' ? (
            <div className="space-y-6">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-3 flex items-center gap-2">
                <Globe className="w-4 h-4 text-rose-400" /> Platform Brand & Visual Identity
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Platform Name</label>
                  <input
                    type="text"
                    name="platformName"
                    value={formData.platformName}
                    onChange={handleChange}
                    placeholder="e.g. IN Workers Global"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-bold focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Support Email</label>
                  <input
                    type="email"
                    name="supportEmail"
                    value={formData.supportEmail}
                    onChange={handleChange}
                    placeholder="support@inworkersglobal.com"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-bold focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* Logo & Favicon Upload Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-950/80 p-5 rounded-2xl border border-slate-800">
                {/* Custom Logo Upload */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
                    <span>Platform Header Logo</span>
                    <span className="text-[10px] text-slate-500">(PNG, SVG, JPG, WEBP up to 5MB)</span>
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-16 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center p-1 overflow-hidden shrink-0 relative">
                      {logoPreviewUrl || formData.logoUrl ? (
                        <img src={logoPreviewUrl || formData.logoUrl} alt="Logo Preview" className="max-h-full max-w-full object-contain" />
                      ) : (
                        <Image className="w-6 h-6 text-slate-600" />
                      )}
                      {isUploadingLogo && (
                        <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center">
                          <Loader2 className="w-5 h-5 text-rose-500 animate-spin" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={`cursor-pointer border text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 transition-colors ${
                        isUploadingLogo
                          ? 'bg-slate-800 border-slate-700 opacity-60 pointer-events-none'
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-700'
                      }`}>
                        <Upload className="w-4 h-4 text-rose-400" />
                        <span>{isUploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
                          onChange={(e) => handleFileUpload('logo', e)}
                          disabled={isUploadingLogo}
                          className="hidden"
                        />
                      </label>
                      {logoUploadSuccess && (
                        <span className="text-[10px] font-medium text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Logo uploaded successfully
                        </span>
                      )}
                    </div>
                  </div>
                  <input
                    type="text"
                    name="logoUrl"
                    value={formData.logoUrl}
                    onChange={handleChange}
                    placeholder="Or enter storage URL"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-[11px] text-slate-300 mt-2 focus:outline-none focus:border-rose-500"
                  />
                </div>

                {/* Custom Favicon Upload */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
                    <span>Browser Favicon</span>
                    <span className="text-[10px] text-slate-500">(PNG, ICO, JPG, WEBP up to 2MB)</span>
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center p-1 overflow-hidden shrink-0 relative">
                      {faviconPreviewUrl || formData.faviconUrl ? (
                        <img src={faviconPreviewUrl || formData.faviconUrl} alt="Favicon Preview" className="w-8 h-8 object-contain" />
                      ) : (
                        <Image className="w-6 h-6 text-slate-600" />
                      )}
                      {isUploadingFavicon && (
                        <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center">
                          <Loader2 className="w-5 h-5 text-rose-500 animate-spin" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={`cursor-pointer border text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 transition-colors ${
                        isUploadingFavicon
                          ? 'bg-slate-800 border-slate-700 opacity-60 pointer-events-none'
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-700'
                      }`}>
                        <Upload className="w-4 h-4 text-rose-400" />
                        <span>{isUploadingFavicon ? 'Uploading...' : 'Upload Favicon'}</span>
                        <input
                          type="file"
                          accept=".png,.ico,.jpg,.jpeg,.webp,image/png,image/x-icon,image/jpeg,image/webp"
                          onChange={(e) => handleFileUpload('favicon', e)}
                          disabled={isUploadingFavicon}
                          className="hidden"
                        />
                      </label>
                      {faviconUploadSuccess && (
                        <span className="text-[10px] font-medium text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Favicon uploaded successfully
                        </span>
                      )}
                    </div>
                  </div>
                  <input
                    type="text"
                    name="faviconUrl"
                    value={formData.faviconUrl}
                    onChange={handleChange}
                    placeholder="Or enter favicon URL"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-[11px] text-slate-300 mt-2 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* Storage Architecture Notice */}
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-slate-300 font-semibold text-xs">
                    <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>Asset Storage Architecture & Hosting Compatibility</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Auto-Optimized & Persistent
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Brand assets are automatically client-optimized and saved directly to your platform settings. On static hosting environments (like Netlify), assets persist reliably without requiring backend API server routing or manual Supabase bucket policies.
                </p>
              </div>

              {/* Taglines & Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Main Landing Tagline</label>
                <input
                  type="text"
                  name="mainTagline"
                  value={formData.mainTagline}
                  onChange={handleChange}
                  placeholder="Turn Small Tasks Into Big Income"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-bold focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Secondary Sub-Tagline</label>
                <input
                  type="text"
                  name="secondaryTagline"
                  value={formData.secondaryTagline}
                  onChange={handleChange}
                  placeholder="Empowering workers worldwide..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Platform Short Description</label>
                <textarea
                  name="description"
                  rows={2}
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Footer Copyright Text</label>
                  <input
                    type="text"
                    name="footerText"
                    value={formData.footerText}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    name="contactPhone"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    placeholder="+1 (800) 555-TASK"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Contact / Headquarters Information</label>
                <input
                  type="text"
                  name="contactInformation"
                  value={formData.contactInformation}
                  onChange={handleChange}
                  placeholder="San Francisco, CA, United States"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-rose-400" /> Platform Financials & Task Moderation Rules
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Employer Fee (%)</label>
                  <input
                    type="number"
                    name="platformFeePercent"
                    value={formData.platformFeePercent}
                    onChange={handleChange}
                    min="0"
                    max="50"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-bold focus:outline-none focus:border-rose-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Platform cut deducted on task publishing</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Min Worker Payout ($)</label>
                  <input
                    type="number"
                    name="minWithdrawalAmount"
                    value={formData.minWithdrawalAmount}
                    onChange={handleChange}
                    min="1"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-bold focus:outline-none focus:border-rose-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Minimum balance to request cashout</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Max Worker Payout ($)</label>
                  <input
                    type="number"
                    name="maxWithdrawalAmount"
                    value={formData.maxWithdrawalAmount}
                    onChange={handleChange}
                    min="10"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-bold focus:outline-none focus:border-rose-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Maximum single withdrawal limit</p>
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div>
                    <p className="text-xs font-semibold text-slate-200">Bypass Employer Task Moderation Queue</p>
                    <p className="text-[11px] text-slate-400">Auto-publish employer tasks without requiring manual admin approval</p>
                  </div>
                  <input
                    type="checkbox"
                    name="autoApproveEmployerTasks"
                    checked={formData.autoApproveEmployerTasks}
                    onChange={handleChange}
                    className="w-4 h-4 text-rose-500 bg-slate-900 border-slate-700 rounded focus:ring-rose-500 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between bg-rose-950/20 p-4 rounded-xl border border-rose-900/40">
                  <div>
                    <p className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-400" /> Platform Maintenance Mode
                    </p>
                    <p className="text-[11px] text-slate-400">Temporarily restrict new user registration and new task creations</p>
                  </div>
                  <input
                    type="checkbox"
                    name="maintenanceMode"
                    checked={formData.maintenanceMode}
                    onChange={handleChange}
                    className="w-4 h-4 text-rose-500 bg-slate-900 border-slate-700 rounded focus:ring-rose-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-3 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-rose-500/20 flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save System Settings</span>
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};
