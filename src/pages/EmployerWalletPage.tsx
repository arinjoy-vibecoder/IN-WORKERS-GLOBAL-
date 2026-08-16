import React, { useState } from 'react';
import { EmployerLayout } from '../components/layout/EmployerLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/NotificationContext';
import { api } from '../lib/api';
import { Wallet, PlusCircle, DollarSign, ShieldCheck, CreditCard } from 'lucide-react';

interface EmployerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerWalletPage: React.FC<EmployerPageProps> = ({ currentPath, navigate }) => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [depositAmount, setDepositAmount] = useState('100.00');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isDepositing, setIsDepositing] = useState(false);

  const profile = user?.employerProfile;

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(depositAmount);

    if (!num || num <= 0) {
      showToast('Validation Error', 'Enter a valid positive deposit amount.', 'error');
      return;
    }

    setIsDepositing(true);
    try {
      await api.depositWallet(num);
      showToast('Wallet Funded!', `Successfully added $${num.toFixed(2)} to your Employer Wallet.`, 'success');
      await refreshUser();
      setDepositAmount('100.00');
    } catch (err: any) {
      showToast('Deposit Failed', err.message, 'error');
    } finally {
      setIsDepositing(false);
    }
  };

  return (
    <EmployerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in max-w-4xl">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Employer Wallet & Escrow Funds</h1>
          <p className="text-xs text-slate-400 mt-1">Fund your wallet to publish tasks and lock reserved budget in escrow.</p>
        </div>

        {/* Balance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-slate-900 border border-blue-500/30 rounded-2xl p-5 shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Available Wallet Balance</p>
            <p className="text-3xl font-extrabold text-blue-400 mt-1">${profile?.walletBalance.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-400 mt-2">Ready to fund task campaigns</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Reserved Escrow Budget</p>
            <p className="text-3xl font-extrabold text-emerald-400 mt-1">${profile?.reservedFunds.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-400 mt-2">Locked for published tasks</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Lifetime Spent</p>
            <p className="text-3xl font-extrabold text-white mt-1">${profile?.totalSpent.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-400 mt-2">Approved worker disbursements</p>
          </div>
        </div>

        {/* Deposit Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <h3 className="text-base font-bold text-white flex items-center">
            <PlusCircle className="w-5 h-5 mr-2 text-blue-400" /> Instant Wallet Deposit
          </h3>

          <form onSubmit={handleDeposit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Deposit Amount ($ USD)</label>
                <input
                  type="number"
                  step="10"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-bold text-emerald-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                >
                  <option value="card">Credit / Debit Card (Visa, MasterCard, Amex)</option>
                  <option value="paypal">PayPal Instant Deposit</option>
                  <option value="bank">Corporate ACH / Wire Transfer</option>
                  <option value="crypto">USDT / USDC Crypto Payment</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isDepositing}
              className="w-full py-3 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl shadow-lg text-sm transition-all disabled:opacity-50"
            >
              {isDepositing ? 'Processing Deposit...' : `Confirm Deposit of $${parseFloat(depositAmount || '0').toFixed(2)}`}
            </button>
          </form>
        </div>
      </div>
    </EmployerLayout>
  );
};
