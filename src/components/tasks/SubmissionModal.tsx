import React, { useState } from 'react';
import { Task } from '../../types';
import { Modal } from '../ui/Modal';
import { useToast } from '../../context/NotificationContext';
import { api } from '../../lib/api';
import { uploadProofFileToStorage } from '../../lib/storage';
import { Send, Upload, Link, FileText, CheckCircle2, Loader2 } from 'lucide-react';

interface SubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task;
  onSubmitted: () => void;
}

export const SubmissionModal: React.FC<SubmissionModalProps> = ({
  isOpen,
  onClose,
  task,
  onSubmitted,
}) => {
  const { showToast } = useToast();
  const [proofText, setProofText] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [proofFileUrl, setProofFileUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadProofFileToStorage(file, task.id);
      setProofFileUrl(result.url);
      showToast('File Uploaded', 'Proof asset saved to Supabase Storage', 'success');
    } catch (err: any) {
      showToast('Upload Failed', err.message, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (task.proofType === 'text' && !proofText.trim()) {
      showToast('Validation Error', 'Please paste or write your text proof', 'error');
      return;
    }
    if (task.proofType === 'url' && !proofUrl.trim()) {
      showToast('Validation Error', 'Please enter a valid submission URL', 'error');
      return;
    }
    if ((task.proofType === 'screenshot' || task.proofType === 'document') && !proofFileUrl.trim()) {
      showToast('Validation Error', 'Please upload your proof file or paste a proof link', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.submitTaskProof(task.id, {
        proofText,
        proofUrl,
        proofFiles: proofFileUrl ? [proofFileUrl] : undefined
      });

      showToast('Submission Received!', 'Your work has been submitted for review. Earnings will be disbursed upon approval.', 'success');
      onSubmitted();
      onClose();
    } catch (err: any) {
      showToast('Submission Failed', err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Submit Proof: ${task.title}`} maxWidth="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Instructions banner */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs space-y-2">
          <div className="flex items-center text-emerald-400 font-semibold text-sm">
            <CheckCircle2 className="w-4 h-4 mr-1.5" />
            <span>Required Proof Format: {task.proofType.toUpperCase()}</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            {task.proofInstructions || 'Please follow task instructions carefully before submitting.'}
          </p>
        </div>

        {/* Dynamic Proof Inputs */}
        {(task.proofType === 'text' || task.proofType === 'mixed' || task.proofType === 'screenshot') && (
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5 flex items-center">
              <FileText className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
              Written Proof / Completed Content *
            </label>
            <textarea
              rows={5}
              value={proofText}
              onChange={(e) => setProofText(e.target.value)}
              placeholder="Paste your completed text, transcription, lead data, or survey answers here..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}

        {(task.proofType === 'url' || task.proofType === 'mixed') && (
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5 flex items-center">
              <Link className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
              Direct Link / Google Sheet URL *
            </label>
            <input
              type="url"
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/your-proof-id"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}

        {(task.proofType === 'screenshot' || task.proofType === 'document' || task.proofType === 'mixed') && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-200 mb-1 flex items-center">
              <Upload className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
              Upload Proof Screenshot or Document *
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <label className="flex-1 cursor-pointer bg-slate-950 hover:bg-slate-900 border border-dashed border-slate-700 hover:border-emerald-500 rounded-xl p-3 text-center transition-colors">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                  className="hidden"
                />
                <span className="text-xs text-slate-300 flex items-center justify-center">
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin text-emerald-400" />
                      Uploading to Supabase Storage...
                    </>
                  ) : proofFileUrl ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-400" />
                      File Uploaded to Storage! Click to replace
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2 text-slate-400" />
                      Select Screenshot / Image from Device
                    </>
                  )}
                </span>
              </label>
            </div>
            {proofFileUrl && (
              <div className="bg-slate-950 border border-emerald-500/30 rounded-lg p-2 flex items-center justify-between text-[11px] text-emerald-300 break-all">
                <span className="truncate mr-2 font-mono">{proofFileUrl}</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded uppercase font-bold shrink-0">Saved</span>
              </div>
            )}
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="flex-shrink mx-2 text-[10px] text-slate-500 uppercase">Or provide direct URL</span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>
            <input
              type="text"
              value={proofFileUrl}
              onChange={(e) => setProofFileUrl(e.target.value)}
              placeholder="https://... or paste external link"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}

        <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl shadow-lg shadow-emerald-500/20 disabled:opacity-50 transition-all"
          >
            <Send className="w-3.5 h-3.5 mr-1.5" />
            <span>{isSubmitting ? 'Submitting Proof...' : 'Submit Proof Now'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
