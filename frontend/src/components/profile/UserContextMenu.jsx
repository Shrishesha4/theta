import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  User,
  ChevronDown,
  LogOut,
  Layers,
  ShieldAlert,
  LayoutDashboard,
  Target,
  Code2,
  Sun,
  Moon,
  Laptop
} from 'lucide-react';
import { cn } from '../ui/cn';

export function UserContextMenu({ onOpenProfile, onNavigateTab }) {
  const { user, isAdmin, logout } = useAuth();
  const { themeMode, setThemeMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  if (!user) return null;

  const initials = (user.username || user.email || 'U').slice(0, 2).toUpperCase();

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      {/* Trigger Button (Like in screenshot) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-full border transition-all select-none cursor-pointer",
          isOpen
            ? "border-border bg-muted shadow-xs"
            : "border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-stone-900/80 hover:bg-stone-100 dark:hover:bg-stone-800"
        )}
      >
        <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center text-xs shadow-2xs">
          {initials}
        </div>
        <div className="hidden sm:flex flex-col text-left leading-tight">
          <span className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate max-w-[130px]">
            {user.username || user.email?.split('@')[0]}
          </span>
          <span className="text-[10px] text-stone-500 font-mono">
            {user.role === 'admin' ? 'Administrator' : 'Member'}
          </span>
        </div>
        <ChevronDown className={cn("w-3.5 h-3.5 text-stone-400 transition-transform duration-200", isOpen && "rotate-180")} />
      </button>

      {/* Context Menu Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 origin-top-right rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xl z-50 overflow-hidden animate-fade-in font-sans">
          {/* Header info */}
          <div className="p-4 border-b border-stone-100 dark:border-stone-800/80 bg-stone-50/50 dark:bg-stone-950/40">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950 font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate">
                  {user.username || 'Member Account'}
                </div>
                <div className="text-xs text-stone-500 truncate font-mono">
                  {user.email || 'No email attached'}
                </div>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="p-2 space-y-1 text-xs text-stone-700 dark:text-stone-300">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                if (onOpenProfile) onOpenProfile();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100 transition-colors text-left font-medium cursor-pointer"
            >
              <User className="w-4 h-4 text-stone-500" />
              <span>Profile & Account</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                if (onNavigateTab) onNavigateTab('dashboard');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100 transition-colors text-left font-medium cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4 text-stone-500" />
              <span>Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                if (onNavigateTab) onNavigateTab('archive');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100 transition-colors text-left font-medium cursor-pointer"
            >
              <Layers className="w-4 h-4 text-stone-500" />
              <span>Problem Archive</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                if (onNavigateTab) onNavigateTab('strategy');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100 transition-colors text-left font-medium cursor-pointer"
            >
              <Target className="w-4 h-4 text-stone-500" />
              <span>Strategy Studio</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                if (onNavigateTab) onNavigateTab('sandbox');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100 transition-colors text-left font-medium cursor-pointer"
            >
              <Code2 className="w-4 h-4 text-stone-500" />
              <span>Sandbox library</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  if (onNavigateTab) onNavigateTab('admin');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100 transition-colors text-left font-medium cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4 text-stone-500" />
                <span>Admin Console</span>
              </button>
            )}
          </div>

          <div className="h-px bg-stone-200 dark:border-stone-800 my-1 mx-2" />

          {/* Theme Quick Switch */}
          <div className="px-3 py-2 flex items-center justify-between text-xs text-stone-500">
            <span className="font-medium">Theme</span>
            <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-0.5 rounded-lg border border-stone-200 dark:border-stone-700/60">
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                className={cn(
                  "p-1 rounded-md transition-colors cursor-pointer",
                  themeMode === 'light' ? "bg-white dark:bg-stone-900 text-stone-900 dark:text-white shadow-2xs" : "text-stone-400 hover:text-stone-700"
                )}
                title="Light Mode"
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                className={cn(
                  "p-1 rounded-md transition-colors cursor-pointer",
                  themeMode === 'dark' ? "bg-white dark:bg-stone-900 text-stone-900 dark:text-white shadow-2xs" : "text-stone-400 hover:text-stone-700"
                )}
                title="Dark Mode"
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('system')}
                className={cn(
                  "p-1 rounded-md transition-colors cursor-pointer",
                  themeMode === 'system' ? "bg-white dark:bg-stone-900 text-stone-900 dark:text-white shadow-2xs" : "text-stone-400 hover:text-stone-700"
                )}
                title="System Mode"
              >
                <Laptop className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="h-px bg-stone-200 dark:border-stone-800 my-1 mx-2" />

          {/* Logout button */}
          <div className="p-2">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                logout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors text-left font-medium cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
