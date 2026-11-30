import React from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import useAppStore, { normalizeRoleKey } from '../../store/useStore'
import { cn } from '../../lib/utils'
import { Outlet } from 'react-router-dom'
import '../../styles/glassmorphismLanding.css'
import '../../styles/glassmorphismAdmin.css'

const PageLayout = () => {
    const { sidebarCollapsed, mobileMenuOpen, role } = useAppStore()
    const normalizedRole = normalizeRoleKey(role)
    const isSuperAdmin = normalizedRole === 'SUPER_ADMIN'
    const isAdminView = ['ADMIN', 'CUSTOMER_ADMIN', 'AGENT', 'CUSTOMER_SUPPORT', 'SUPPORT', 'MANAGER', 'COUNSELOR', 'TEAM_LEADER'].includes(normalizedRole)
    const isGlassView = isSuperAdmin || isAdminView

    return (
        <div className={cn(
            "flex h-[100dvh] w-full overflow-hidden pt-safe pb-safe relative transition-colors",
            isSuperAdmin
                ? "super-admin-glass-root text-[#182B36]"
                : isAdminView
                    ? "glassmorphism-admin-root glassmorphism-admin-bg text-[#182B36] selection:bg-[#0085F5]/20"
                    : "bg-[#111318] text-white"
        )}>
            {/* Ambient luminous glow shapes for Glassmorphism Theme (matching Landing Page) */}
            {isGlassView && (
                <>
                    <div className="fixed -top-32 -left-24 w-[650px] h-[550px] bg-gradient-to-br from-white/80 via-white/45 to-transparent rounded-[80px] rotate-[-12deg] blur-[90px] pointer-events-none -z-10" />
                    <div className="fixed top-24 -right-28 w-[720px] h-[650px] bg-gradient-to-bl from-[#4BACF7]/25 via-[#82CCFC]/20 to-transparent rounded-[100px] rotate-[16deg] blur-[120px] pointer-events-none -z-10" />
                    <div className="fixed top-1/2 -left-16 w-[550px] h-[450px] bg-white/55 rounded-full blur-[110px] pointer-events-none -z-10" />
                    <div className="fixed -bottom-24 right-1/4 w-[550px] h-[450px] bg-[#0085F5]/12 rounded-full blur-[130px] pointer-events-none -z-10" />
                </>
            )}

            <Sidebar />

            <div
                className={cn(
                    "flex-1 flex flex-col min-w-0 w-full transition-all duration-300",
                    sidebarCollapsed ? "lg:ml-20" : "lg:ml-72"
                )}
            >
                <Topbar />

                <main
                    className={cn(
                        "flex-1 min-w-0 h-full overflow-x-hidden relative",
                        mobileMenuOpen ? "overflow-hidden lg:overflow-y-auto" : "overflow-y-auto"
                    )}
                >
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default PageLayout
