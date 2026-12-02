import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCog, Mail, ShieldCheck, AlertCircle, Plus, X, Building2, Edit3, Power } from 'lucide-react';
import useAppStore, { normalizeRoleKey } from '../store/useStore';
import { resolveScopedCustomerId } from '../lib/crmUtils';
import { toast } from '../components/ui/Toast';

const Users = () => {
    const {
        role,
        user,
        selectedAccount,
        customers,
        users = [],
        addUser,
        updateUserRecord,
        toggleUserStatus,
    } = useAppStore();
    const roleKey = normalizeRoleKey(role);
    const isSuperAdmin = roleKey === 'SUPER_ADMIN';
    const isCustomerAdmin = ['ADMIN', 'CUSTOMER_ADMIN'].includes(roleKey);
    const canView = isSuperAdmin || isCustomerAdmin;

    const activeCustomerId = resolveScopedCustomerId(role, selectedAccount, 'cust-001', user);

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'AGENT',
        customerId: activeCustomerId,
    });

    const getWorkspaceName = (accountId) => {
        if (accountId === 'platform') return 'Platform Global';
        const match = (customers || []).find((c) => c.id === accountId);
        return match?.companyName || 'Workspace';
    };

    const handleAddSubmit = (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const assignedRole = isCustomerAdmin ? 'AGENT' : (formData.role === 'ADMIN' ? 'ADMIN' : 'AGENT');
        const assignedCustomerId = isCustomerAdmin
            ? activeCustomerId
            : (formData.customerId || activeCustomerId);

        if (editingUser) {
            updateUserRecord(editingUser.id, {
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                role: assignedRole,
                customerId: assignedCustomerId,
            });
            toast.success('Updated user details!');
        } else {
            addUser({
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                role: assignedRole,
                status: 'Active',
                country: 'Global',
                customerId: assignedCustomerId,
            });
            toast.success(isCustomerAdmin ? 'Agent added to workspace!' : 'User added successfully!');
        }

        setIsSubmitting(false);
        setIsAddModalOpen(false);
        setEditingUser(null);
        setFormData({
            name: '',
            email: '',
            password: '',
            role: 'AGENT',
            customerId: activeCustomerId,
        });
    };

    if (!canView) {
        return (
            <div className="flex-1 p-6 md:p-8 flex items-center justify-center bg-[#111318] min-h-full text-white">
                <div className="text-center p-8 bg-[#1C1F26] rounded-3xl border border-[#2D333B] max-w-md w-full">
                    <div className="w-16 h-16 bg-rose-500/10 text-rose-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <AlertCircle size={32} />
                    </div>
                    <h2 className="text-xl font-black text-white tracking-tight mb-2">Access Denied</h2>
                    <p className="text-sm font-medium text-slate-400">You do not have the required permissions to view users management.</p>
                </div>
            </div>
        );
    }

    // Apply role & workspace restrictions:
    // - Super Admin: Customer Admins and Agents across workspaces (exclude Super Admins)
    // - Customer Admin: Only Agents belonging to the current customer workspace
    const visibleUsers = useMemo(() => {
        if (isSuperAdmin) {
            return users.filter((u) => ['ADMIN', 'CUSTOMER_ADMIN', 'AGENT'].includes(normalizeRoleKey(u.role)));
        }
        return users.filter(
            (u) => normalizeRoleKey(u.role) === 'AGENT' && (u.customerId || u.accountId) === activeCustomerId
        );
    }, [users, isSuperAdmin, activeCustomerId]);

    const pageTitle = isCustomerAdmin ? 'Agent Management' : 'Users & Access Management';
    const pageSubtitle = isCustomerAdmin
        ? `${getWorkspaceName(activeCustomerId)} • Workspace Agents & Access Control`
        : 'Customer Admins & Agents Across Customer Workspaces';
    const cardHeading = isCustomerAdmin ? 'Workspace Agents' : 'Workspace Admins & Agents';
    const addButtonLabel = isCustomerAdmin ? 'Add Agent' : 'Add User';

    return (
        <div className="flex-1 w-full min-w-0 overflow-x-hidden p-4 sm:p-6 md:p-8 bg-[#111318] min-h-full text-white pb-20">
            <div className={`max-w-[1600px] mx-auto ${isCustomerAdmin ? 'space-y-4 sm:space-y-6' : 'space-y-6'} w-full min-w-0`}>
                <div className={`flex flex-col sm:flex-row sm:items-end justify-between ${isCustomerAdmin ? 'gap-3.5 sm:gap-4' : 'gap-4'}`}>
                    <div>
                        <h1 className="text-2xl font-bold text-white tracking-tight mb-1">{pageTitle}</h1>
                        <p className={`${isCustomerAdmin ? 'text-xs leading-snug tracking-wider sm:tracking-widest' : 'text-xs tracking-widest'} font-bold uppercase text-slate-400`}>{pageSubtitle}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setEditingUser(null);
                            setFormData({
                                name: '',
                                email: '',
                                password: '',
                                role: 'AGENT',
                                customerId: activeCustomerId,
                            });
                            setIsAddModalOpen(true);
                        }}
                        className="flex items-center justify-center gap-2 min-h-[44px] bg-[#8B5CF6] hover:bg-[#7C3AED] text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-colors shadow-lg w-full sm:w-auto"
                    >
                        <Plus size={16} /> {addButtonLabel}
                    </button>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className={`bg-[#1C1F26] ${isCustomerAdmin ? 'rounded-2xl sm:rounded-3xl' : 'rounded-3xl'} border border-[#2D333B] overflow-hidden w-full min-w-0`}
                >
                    <div className={`${isCustomerAdmin ? 'px-4 py-3.5 sm:p-6' : 'p-5 sm:p-6'} border-b border-[#2D333B] bg-[#16181D] flex flex-wrap justify-between items-center gap-2`}>
                        <h2 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
                            <UserCog size={16} className="text-[#8B5CF6] shrink-0" /> {cardHeading}
                        </h2>
                        <div className="flex items-center gap-2.5">
                            {isCustomerAdmin && visibleUsers.length > 0 && (
                                <span className="md:hidden text-[11px] font-semibold text-slate-400">
                                    Swipe &rarr;
                                </span>
                            )}
                            <span className="text-xs text-slate-400 font-semibold">
                                {visibleUsers.length} {isCustomerAdmin ? 'agents' : 'users'}
                            </span>
                        </div>
                    </div>

                    <div className="overflow-x-auto overscroll-x-contain custom-scrollbar">
                        <table className={`w-full text-left border-collapse whitespace-nowrap ${isCustomerAdmin ? 'min-w-[760px] sm:min-w-[680px]' : 'min-w-[680px]'}`}>
                            <thead>
                                <tr className="bg-[#111318] border-b border-[#2D333B]">
                                    <th className={`${isCustomerAdmin ? 'px-3.5 py-3 sm:p-4 text-[11px] sm:text-[10px] tracking-wider sm:tracking-widest' : 'p-4 text-[10px] tracking-widest'} font-black uppercase text-slate-400`}>User Details</th>
                                    <th className={`${isCustomerAdmin ? 'px-3.5 py-3 sm:p-4 text-[11px] sm:text-[10px] tracking-wider sm:tracking-widest' : 'p-4 text-[10px] tracking-widest'} font-black uppercase text-slate-400`}>Access Level</th>
                                    <th className={`${isCustomerAdmin ? 'px-3.5 py-3 sm:p-4 text-[11px] sm:text-[10px] tracking-wider sm:tracking-widest' : 'p-4 text-[10px] tracking-widest'} font-black uppercase text-slate-400`}>Workspace</th>
                                    <th className={`${isCustomerAdmin ? 'px-3.5 py-3 sm:p-4 text-[11px] sm:text-[10px] tracking-wider sm:tracking-widest' : 'p-4 text-[10px] tracking-widest'} font-black uppercase text-slate-400`}>Email</th>
                                    <th className={`${isCustomerAdmin ? 'px-3.5 py-3 sm:p-4 text-[11px] sm:text-[10px] tracking-wider sm:tracking-widest' : 'p-4 text-[10px] tracking-widest'} font-black uppercase text-slate-400 text-center`}>Status</th>
                                    <th className={`${isCustomerAdmin ? 'px-3.5 py-3 sm:p-4 text-[11px] sm:text-[10px] tracking-wider sm:tracking-widest' : 'p-4 text-[10px] tracking-widest'} font-black uppercase text-slate-400 text-right`}>Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#2D333B]/60">
                                {visibleUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center text-slate-400">
                                            <p className="text-xs font-black uppercase tracking-widest">
                                                No {isCustomerAdmin ? 'agents' : 'users'} found in this workspace.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    visibleUsers.map((usr) => (
                                        <tr key={usr.id} className="hover:bg-[#111318]/80 transition-colors group">
                                            <td className={isCustomerAdmin ? 'px-3.5 py-3 sm:p-4' : 'p-4'}>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-300 flex items-center justify-center font-black text-sm border border-indigo-500/20 shrink-0">
                                                        {(usr?.name || 'U').charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-white leading-snug">{usr?.name}</p>
                                                        <p className={`${isCustomerAdmin ? 'text-[11px] sm:text-[10px] tracking-wider sm:tracking-widest' : 'text-[10px] tracking-widest'} font-black uppercase text-slate-400 mt-0.5`}>ID: {usr?.id}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className={isCustomerAdmin ? 'px-3.5 py-3 sm:p-4' : 'p-4'}>
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md ${isCustomerAdmin ? 'text-[11px] sm:text-[10px] tracking-wider sm:tracking-widest' : 'text-[10px] tracking-widest'} font-black uppercase border ${
                                                    normalizeRoleKey(usr?.role) === 'ADMIN'
                                                        ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                                                        : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                                                }`}>
                                                    {normalizeRoleKey(usr?.role) === 'ADMIN' ? 'Customer Admin' : 'Agent'}
                                                </span>
                                            </td>
                                            <td className={isCustomerAdmin ? 'px-3.5 py-3 sm:p-4' : 'p-4'}>
                                                <div className={`inline-flex items-center gap-1.5 ${isCustomerAdmin ? 'text-[13px] sm:text-xs' : 'text-xs'} font-semibold text-slate-300`}>
                                                    <Building2 size={13} className="text-slate-400 shrink-0" />
                                                    <span className={isCustomerAdmin ? 'text-[13px] sm:text-xs' : undefined}>{getWorkspaceName(usr.customerId || usr.accountId)}</span>
                                                </div>
                                            </td>
                                            <td className={isCustomerAdmin ? 'px-3.5 py-3 sm:p-4' : 'p-4'}>
                                                <div className={`flex items-center gap-2 ${isCustomerAdmin ? 'text-[13px] sm:text-xs' : 'text-xs'} font-semibold text-slate-300`}>
                                                    <Mail size={13} className="text-slate-500 shrink-0" /> {usr?.email}
                                                </div>
                                            </td>
                                            <td className={`${isCustomerAdmin ? 'px-3.5 py-3 sm:p-4' : 'p-4'} text-center`}>
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md ${isCustomerAdmin ? 'text-[11px] sm:text-[10px] tracking-wider sm:tracking-widest' : 'text-[10px] tracking-widest'} font-black uppercase border ${
                                                    usr?.status === 'Active'
                                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                                }`}>
                                                    <div className={`w-1.5 h-1.5 rounded-full ${usr?.status === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                                                    {usr?.status || 'Unknown'}
                                                </span>
                                            </td>
                                            <td className={`${isCustomerAdmin ? 'px-3.5 py-3 sm:p-4' : 'p-4'} text-right`}>
                                                <div className={`inline-flex items-center justify-end ${isCustomerAdmin ? 'gap-2 sm:gap-1.5' : 'gap-1.5'}`}>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingUser(usr);
                                                            setFormData({
                                                                name: usr.name || '',
                                                                email: usr.email || '',
                                                                password: '',
                                                                role: normalizeRoleKey(usr.role) === 'ADMIN' ? 'ADMIN' : 'AGENT',
                                                                customerId: usr.customerId || usr.accountId || activeCustomerId,
                                                            });
                                                            setIsAddModalOpen(true);
                                                        }}
                                                        aria-label={`Edit ${usr.name}`}
                                                        className={`${isCustomerAdmin ? 'min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 p-2.5 sm:p-2 rounded-xl sm:rounded-lg inline-flex items-center justify-center' : 'p-2 rounded-lg'} bg-[#111318] border border-[#2D333B] text-slate-300 hover:text-white hover:border-[#8B5CF6] transition-all`}
                                                        title="Edit User"
                                                    >
                                                        <Edit3 size={isCustomerAdmin ? 16 : 14} className={isCustomerAdmin ? 'sm:w-[14px] sm:h-[14px]' : undefined} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            toggleUserStatus(usr.id);
                                                            toast.info(`${usr.name} status updated.`);
                                                        }}
                                                        aria-label={`Toggle status for ${usr.name}`}
                                                        className={`${isCustomerAdmin ? 'min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 p-2.5 sm:p-2 rounded-xl sm:rounded-lg inline-flex items-center justify-center' : 'p-2 rounded-lg'} border transition-all ${
                                                            usr.status === 'Active'
                                                                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                                                                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                                                        }`}
                                                        title={usr.status === 'Active' ? 'Deactivate' : 'Activate'}
                                                    >
                                                        <Power size={isCustomerAdmin ? 16 : 14} className={isCustomerAdmin ? 'sm:w-[14px] sm:h-[14px]' : undefined} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            </div>

            {/* Add User / Agent Modal */}
            {isCustomerAdmin ? (
                createPortal(
                    <AnimatePresence>
                        {isAddModalOpen && (
                            <div
                                className="glassmorphism-admin-root fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#0F2A4A]/40 backdrop-blur-md overflow-y-auto"
                                onClick={() => {
                                    setIsAddModalOpen(false);
                                    setEditingUser(null);
                                }}
                            >
                                <motion.div
                                    role="dialog"
                                    aria-modal="true"
                                    aria-labelledby="add-user-modal-title"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    onClick={(e) => e.stopPropagation()}
                                    style={{ background: 'linear-gradient(180deg, #FFFFFF 0%, #EDF5FD 100%)' }}
                                    className="glass-modal-dialog bg-white border border-sky-200/90 rounded-2xl sm:rounded-3xl w-full max-w-md max-h-[88dvh] sm:max-h-[92vh] flex flex-col overflow-hidden shadow-2xl my-auto"
                                >
                                    <div className="px-4 py-3.5 sm:p-6 border-b border-sky-100 flex justify-between items-center bg-[#F0F7FF] shrink-0">
                                        <h3
                                            id="add-user-modal-title"
                                            className="text-sm font-black uppercase tracking-widest text-[#182B36]"
                                        >
                                            {editingUser ? 'Edit Workspace User' : 'Add Workspace Agent'}
                                        </h3>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsAddModalOpen(false);
                                                setEditingUser(null);
                                            }}
                                            aria-label="Close modal"
                                            className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 -mr-2 sm:mr-0 inline-flex items-center justify-center rounded-xl text-[#486581] hover:text-[#182B36] hover:bg-sky-100/70 sm:hover:bg-transparent transition-colors"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                    <form
                                        onSubmit={handleAddSubmit}
                                        className="p-4 sm:p-6 space-y-3.5 sm:space-y-4 overflow-y-auto"
                                    >
                                        <div>
                                            <label className="text-xs sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-[#486581] block mb-1.5 sm:mb-2">Full Name</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.name}
                                                onChange={e => setFormData({...formData, name: e.target.value})}
                                                className="w-full min-h-[44px] sm:min-h-[42px] bg-white border border-sky-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-sm font-semibold text-[#182B36] focus:border-[#0085F5] outline-none transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-[#486581] block mb-1.5 sm:mb-2">Email Address</label>
                                            <input
                                                type="email"
                                                required
                                                value={formData.email}
                                                onChange={e => setFormData({...formData, email: e.target.value})}
                                                className="w-full min-h-[44px] sm:min-h-[42px] bg-white border border-sky-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-sm font-semibold text-[#182B36] focus:border-[#0085F5] outline-none transition-all"
                                            />
                                        </div>
                                        {!editingUser && (
                                            <div>
                                                <label className="text-xs sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-[#486581] block mb-1.5 sm:mb-2">Initial Password (Demo)</label>
                                                <input
                                                    type="password"
                                                    required
                                                    minLength={6}
                                                    value={formData.password}
                                                    onChange={e => setFormData({...formData, password: e.target.value})}
                                                    className="w-full min-h-[44px] sm:min-h-[42px] bg-white border border-sky-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-sm font-semibold text-[#182B36] focus:border-[#0085F5] outline-none transition-all"
                                                />
                                            </div>
                                        )}
                                        <div>
                                            <label className="text-xs sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest text-[#486581] block mb-1.5 sm:mb-2">Role</label>
                                            <select
                                                value="AGENT"
                                                onChange={e => setFormData({...formData, role: e.target.value})}
                                                disabled
                                                className="w-full min-h-[44px] sm:min-h-[42px] bg-[#F4F9FF] border border-sky-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-sm font-semibold text-[#182B36] focus:border-[#0085F5] outline-none transition-all cursor-not-allowed disabled:opacity-100"
                                            >
                                                <option value="AGENT">Agent</option>
                                            </select>
                                        </div>
                                        <div className="pt-3.5 sm:pt-4 mt-3.5 sm:mt-4 border-t border-sky-100">
                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="w-full min-h-[44px] bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-xl py-3 text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                            >
                                                {isSubmitting ? 'Saving...' : editingUser ? 'Save Changes' : 'Create Agent'}
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>,
                    document.body
                )
            ) : (
                <AnimatePresence>
                    {isAddModalOpen && (
                        <div
                            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto"
                            onClick={() => setIsAddModalOpen(false)}
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-[#1C1F26] border border-[#2D333B] rounded-3xl w-full max-w-md max-h-[92vh] overflow-y-auto shadow-2xl my-auto"
                            >
                                <div className="p-6 border-b border-[#2D333B] flex justify-between items-center bg-[#16181D]">
                                    <h3 className="text-sm font-black uppercase tracking-widest text-white">
                                        {editingUser ? 'Edit Workspace User' : 'Add Workspace User'}
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={() => setIsAddModalOpen(false)}
                                        aria-label="Close add user modal"
                                        className="text-slate-400 hover:text-white transition-colors"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                                <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
                                    <div>
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Full Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={e => setFormData({...formData, name: e.target.value})}
                                            className="w-full min-h-[42px] bg-[#111318] border border-[#2D333B] rounded-xl px-4 py-2.5 text-sm font-semibold text-white focus:border-[#8B5CF6] outline-none transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Email Address</label>
                                        <input
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={e => setFormData({...formData, email: e.target.value})}
                                            className="w-full min-h-[42px] bg-[#111318] border border-[#2D333B] rounded-xl px-4 py-2.5 text-sm font-semibold text-white focus:border-[#8B5CF6] outline-none transition-all"
                                        />
                                    </div>
                                    {!editingUser && (
                                        <div>
                                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Initial Password (Demo)</label>
                                            <input
                                                type="password"
                                                required
                                                minLength={6}
                                                value={formData.password}
                                                onChange={e => setFormData({...formData, password: e.target.value})}
                                                className="w-full min-h-[42px] bg-[#111318] border border-[#2D333B] rounded-xl px-4 py-2.5 text-sm font-semibold text-white focus:border-[#8B5CF6] outline-none transition-all"
                                            />
                                        </div>
                                    )}
                                    {isSuperAdmin && (
                                        <div>
                                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Customer Workspace</label>
                                            <select
                                                value={formData.customerId}
                                                onChange={e => setFormData({...formData, customerId: e.target.value})}
                                                className="w-full min-h-[42px] bg-[#111318] border border-[#2D333B] rounded-xl px-4 py-2.5 text-sm font-semibold text-white focus:border-[#8B5CF6] outline-none transition-all cursor-pointer"
                                            >
                                                {(customers || []).map((c) => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.companyName} ({c.workspaceCode})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                    <div>
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Role</label>
                                        <select
                                            value={formData.role}
                                            onChange={e => setFormData({...formData, role: e.target.value})}
                                            className="w-full min-h-[42px] bg-[#111318] border border-[#2D333B] rounded-xl px-4 py-2.5 text-sm font-semibold text-white focus:border-[#8B5CF6] outline-none transition-all cursor-pointer"
                                        >
                                            <option value="ADMIN">Customer Admin</option>
                                            <option value="AGENT">Agent</option>
                                        </select>
                                    </div>
                                    <div className="pt-4 mt-4 border-t border-[#2D333B]">
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="w-full min-h-[44px] bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-xl py-3 text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            {isSubmitting ? 'Saving...' : editingUser ? 'Save Changes' : 'Create User'}
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            )}
        </div>
    );
};

class UsersErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    render() {
        if (this.state.hasError) {
            return (
                <div className="p-8 text-rose-300 bg-rose-500/10 m-8 rounded-xl font-mono text-sm border border-rose-500/30">
                    <h2 className="font-bold text-lg mb-2">Users Component Crashed:</h2>
                    <p>{this.state.error?.toString()}</p>
                </div>
            );
        }
        return <Users />;
    }
}

export default UsersErrorBoundary;
