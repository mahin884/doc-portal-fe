'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import {
  Building2,
  FileText,
  Code,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  Users
} from 'lucide-react'
import { useAdmin } from './AdminProvider'

const navigationItems = [
  {
    id: 'tenants',
    label: 'Tenants',
    icon: Building2,
    description: 'Manage tenant accounts'
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: FileText,
    description: 'Manage documentation'
  },
  {
    id: 'openapi',
    label: 'OpenAPI Specs',
    icon: Code,
    description: 'Manage API specifications'
  }
]

const AdminSidebar = ({ counts = {} }) => {
  const {
    activeSection,
    setActiveSection,
    sidebarCollapsed,
    setSidebarCollapsed
  } = useAdmin()

  const SidebarContent = ({ isMobile = false }) => (
    <div className={cn(
      'flex flex-col h-full bg-card border-r',
      sidebarCollapsed && !isMobile && 'w-16',
      !sidebarCollapsed && 'w-64'
    )}>
      {/* Header */}
      <div className={cn(
        'flex items-center justify-between p-4 border-b',
        sidebarCollapsed && !isMobile && 'px-2 justify-center'
      )}>
        {(!sidebarCollapsed || isMobile) && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
              <Users className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-semibold text-lg">Admin Panel</h2>
              <p className="text-xs text-muted-foreground">Documentation Portal</p>
            </div>
          </div>
        )}

        {!isMobile && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 h-auto"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </Button>
        )}
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id
            const count = counts[item.id]

            return (
              <Button
                key={item.id}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3 h-10",
                  sidebarCollapsed && !isMobile && "px-2 justify-center",
                  isActive && "bg-secondary/80"
                )}
                onClick={() => setActiveSection(item.id)}
              >
                <Icon className={cn(
                  "w-5 h-5 flex-shrink-0",
                  isActive ? "text-secondary-foreground" : "text-muted-foreground"
                )} />

                {(!sidebarCollapsed || isMobile) && (
                  <>
                    <span className="flex-1 text-left">{item.label}</span>
                    {count !== undefined && count > 0 && (
                      <Badge
                        variant="secondary"
                        className="h-5 min-w-5 text-xs px-1.5"
                      >
                        {count}
                      </Badge>
                    )}
                  </>
                )}
              </Button>
            )
          })}
        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="p-3 border-t">
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3 h-10",
            sidebarCollapsed && !isMobile && "px-2 justify-center"
          )}
        >
          <Settings className="w-5 h-5 text-muted-foreground" />
          {(!sidebarCollapsed || isMobile) && (
            <span>Settings</span>
          )}
        </Button>
      </div>
    </div>
  )

  // Mobile sidebar
  const MobileSidebar = () => (
    <Sheet>
      <Button variant="ghost" size="sm" className="md:hidden">
        <Menu className="w-5 h-5" />
      </Button>
      <SheetContent side="left" className="p-0 w-64">
        <SidebarContent isMobile={true} />
      </SheetContent>
    </Sheet>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <SidebarContent />
      </div>

      {/* Mobile Menu Trigger */}
      <div className="md:hidden">
        <MobileSidebar />
      </div>
    </>
  )
}

export default AdminSidebar