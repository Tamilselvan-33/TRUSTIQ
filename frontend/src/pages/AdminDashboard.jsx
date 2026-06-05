import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldAlert, Users, Layers, Activity, FileText } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 4,
    totalProfiles: 2,
    totalInvoices: 8,
    modelThreshold: 550
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-outfit font-extrabold text-3xl text-zinc-100 flex items-center gap-2.5">
          <ShieldAlert className="h-7 w-7 text-accent-cyan" />
          System Administration Console
        </h1>
        <p className="text-zinc-500 text-sm mt-1 font-light">
          Monitor system performance, audit credit scoring engines, and manage general parameters.
        </p>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card rounded-xl p-5 border-zinc-800 flex items-center gap-4">
          <div className="bg-zinc-900 p-3 rounded-lg text-accent-cyan border border-zinc-800">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Total Users</span>
            <span className="text-xl font-bold text-zinc-200">{stats.totalUsers}</span>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 border-zinc-800 flex items-center gap-4">
          <div className="bg-zinc-900 p-3 rounded-lg text-accent-teal border border-zinc-800">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">MSME Profiles</span>
            <span className="text-xl font-bold text-zinc-200">{stats.totalProfiles}</span>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 border-zinc-800 flex items-center gap-4">
          <div className="bg-zinc-900 p-3 rounded-lg text-accent-indigo border border-zinc-800">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Invoices Parsed</span>
            <span className="text-xl font-bold text-zinc-200">{stats.totalInvoices}</span>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 border-zinc-800 flex items-center gap-4">
          <div className="bg-zinc-900 p-3 rounded-lg text-accent-violet border border-zinc-800">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Model Threshold</span>
            <span className="text-xl font-bold text-zinc-200">{stats.modelThreshold}</span>
          </div>
        </div>
      </div>

      {/* Settings Panel Mockup */}
      <div className="glass-card rounded-2xl p-6 border-zinc-800">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">ML Score Weight Constants</h3>
        <div className="space-y-4 max-w-lg">
          <div className="flex justify-between items-center text-sm py-2 border-b border-zinc-900">
            <span className="text-zinc-400">GST Compliance Weight</span>
            <span className="font-semibold text-accent-cyan">25% (250 pts)</span>
          </div>
          <div className="flex justify-between items-center text-sm py-2 border-b border-zinc-900">
            <span className="text-zinc-400">Invoice Consistency Weight</span>
            <span className="font-semibold text-accent-cyan">20% (200 pts)</span>
          </div>
          <div className="flex justify-between items-center text-sm py-2 border-b border-zinc-900">
            <span className="text-zinc-400">Transaction Behavior Weight</span>
            <span className="font-semibold text-accent-cyan">20% (200 pts)</span>
          </div>
          <div className="flex justify-between items-center text-sm py-2 border-b border-zinc-900">
            <span className="text-zinc-400">Payment Discipline Max Penalty</span>
            <span className="font-semibold text-accent-rose">-150 pts</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
