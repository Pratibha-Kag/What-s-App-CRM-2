import React from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import useAppStore, { normalizeRoleKey } from '../../store/useStore'
import { cn } from '../../lib/utils'
import { Outlet } from 'react-router-dom'
import '../../styles/glassmorphismLanding.css'

const PageLayout = () => {
    const { sidebarCollapsed, mobileMenuOpen, role } = useAppStore()
    const isSuperAdmin = normalizeRoleKey(role) === 'SUPER_ADMIN'

    return (
        <div
            className={cn(
                "flex h-[100dvh] w-full overflow-hidden pt-safe pb-safe transition-colors",
                isSuperAdmin
                    ? "super-admin-glass-root text-[#182B36]"
                    : "bg-[#111318] text-white"
            )}
        >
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
