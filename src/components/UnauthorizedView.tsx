/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface UnauthorizedViewProps {
  onGoToDashboard: () => void;
  requiredRole?: string;
}

export const UnauthorizedView: React.FC<UnauthorizedViewProps> = ({
  onGoToDashboard,
  requiredRole,
}) => {
  const { role, user } = useAuth();

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl p-8 sm:p-10 max-w-lg w-full text-center border border-red-100 shadow-xl shadow-red-950/5">
        <div className="w-16 h-16 rounded-3xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center mx-auto mb-5 shadow-sm">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold mb-3 border border-red-100">
          <Lock className="w-3.5 h-3.5" />
          Access Restricted
        </span>

        <h2 className="text-2xl font-extrabold text-[#1E1B4B] mb-2">
          Unauthorized Access
        </h2>
        <p className="text-slate-500 text-sm leading-relaxed mb-6">
          You do not have permission to access this page. This section requires higher academic privileges
          {requiredRole ? ` (${requiredRole.toUpperCase()} role)` : ''}. Your active role is{' '}
          <span className="font-bold text-[#3531AB] uppercase">{role || 'guest'}</span>.
        </p>

        <div className="bg-slate-50 rounded-2xl p-4 mb-6 text-left border border-slate-200/80">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-500">Authenticated as:</span>
            <span className="font-bold text-[#1E1B4B]">{user?.displayName || user?.email}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Assigned Privilege:</span>
            <span className="font-bold text-indigo-700 uppercase">{role}</span>
          </div>
        </div>

        <button
          onClick={onGoToDashboard}
          className="w-full py-3 px-4 rounded-xl bg-[#3531AB] hover:bg-[#2B2793] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to My Dashboard</span>
        </button>
      </div>
    </div>
  );
};
