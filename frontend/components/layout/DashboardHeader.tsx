'use client';

import { useAuth } from '@/lib/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, User, Settings } from 'lucide-react';

export function DashboardHeader() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const initials = user.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <header className="border-b bg-background">
      <div className="flex h-16 items-center px-6 justify-between">
        <div className="flex items-center gap-4">
          <p className="text-xl font-bold" aria-label="Enterprise AI Assistant">
            Enterprise AI Assistant
          </p>
          <p className="text-sm text-muted-foreground">
            {user.role === 'company_admin' ? 'Admin Dashboard' : 
             user.role === 'hr_manager' ? 'HR Dashboard' : 
             'Employee Dashboard'}
          </p>
        </div>

        <nav className="flex items-center gap-4" aria-label="Main navigation">
          <Button variant="ghost" asChild>
            <a href="/qa">Ask Questions</a>
          </Button>
          {user.role === 'company_admin' && (
            <Button variant="ghost" asChild>
              <a href="/admin">Admin</a>
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-10 w-10 rounded-full"
                aria-label={`Open account menu for ${user.full_name}`}
              >
                <Avatar>
                  <AvatarFallback aria-hidden="true">{initials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{user.full_name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>
    </header>
  );
}
