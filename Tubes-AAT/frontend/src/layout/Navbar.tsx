import {
  Building2,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Tag,
  User,
  Users,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { NotificationDropdown } from '../components/shared/NotificationDropdown';
import { Button } from '../components/ui/button';
import { Small, Typography } from '../components/ui/typography';
import { cn } from '../lib/utils';
import { logout } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { resetNotifications } from '../store/notificationsSlice';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface NavbarProps {
  variant?: 'transparent' | 'solid';
  className?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  variant = 'solid',
  className,
}) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isTransparent = variant === 'transparent';
  const isLoggedIn = !!user;

  const handleLogout = () => {
    dispatch(logout());
    dispatch(resetNotifications());
    setIsMenuOpen(false);
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const navItems = useMemo<NavItem[]>(() => {
    const items: NavItem[] = [];
    if (user?.role === 'citizen') {
      items.push(
        {
          label: 'Explore',
          href: '/citizen/reports',
          icon: <FileText className="w-4 h-4" />,
        },
        {
          label: 'My Reports',
          href: '/citizen/my-reports',
          icon: <User className="w-4 h-4" />,
        }
      );
    } else if (user?.role === 'officer') {
      items.push(
        {
          label: 'Assigned',
          href: '/officer/assigned',
          icon: <FileText className="w-4 h-4" />,
        },
        {
          label: 'Categories',
          href: '/officer/categories',
          icon: <Tag className="w-4 h-4" />,
        }
      );
    } else if (user?.role === 'admin') {
      items.push(
        {
          label: 'Dashboard',
          href: '/admin',
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          label: 'Departments',
          href: '/admin/departments',
          icon: <Building2 className="w-4 h-4" />,
        },
        {
          label: 'Categories',
          href: '/admin/categories',
          icon: <Tag className="w-4 h-4" />,
        },
        {
          label: 'Users',
          href: '/admin/users',
          icon: <Users className="w-4 h-4" />,
        },
        {
          label: 'Reports',
          href: '/admin/reports',
          icon: <FileText className="w-4 h-4" />,
        }
      );
    }
    return items;
  }, [user?.role]);

  const textColor = isTransparent ? 'text-white' : 'text-[#242565]';
  const hoverColor = isTransparent
    ? 'hover:text-pink-300'
    : 'hover:text-[#F5167E]';

  return (
    <header
      className={cn(
        'w-full px-4 md:px-16 py-4 flex justify-between items-center z-50 transition-all duration-300',
        isTransparent
          ? 'absolute top-0 left-0 bg-transparent'
          : 'bg-white shadow-sm sticky top-0',
        className
      )}
    >
      <Link to="/" className="flex items-center gap-2">
        <Typography
          level="2xl"
          weight="bold"
          className={cn('font-poppins tracking-tight', textColor)}
        >
          LAPOR-KU
        </Typography>
      </Link>

      <nav className="hidden md:flex gap-8 font-medium">
        {navItems.map(item => (
          <NavLink
            key={item.href}
            to={item.href}
            end={item.href === '/admin' || item.href === '/citizen/reports'}
            className={({ isActive }) =>
              cn(
                'transition-colors font-poppins text-base flex items-center gap-2',
                textColor,
                hoverColor,
                isActive &&
                  (isTransparent
                    ? 'text-pink-300 font-bold underline underline-offset-8 transition-all'
                    : 'text-[#F5167E] font-bold')
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex gap-4 items-center">
        {isLoggedIn ? (
          <>
            <Link
              to="/profile"
              className={cn(
                'hidden lg:flex items-center gap-2 bg-muted/20 px-3 py-1 rounded-full border border-border/10 transition-all hover:bg-muted/40 cursor-pointer',
                hoverColor
              )}
            >
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <Small
                className={cn('font-medium truncate max-w-[100px]', textColor)}
              >
                {user?.fullName}
              </Small>
            </Link>
            <div className="hidden md:block">
              <NotificationDropdown
                className={cn(textColor, hoverColor)}
                iconClassName={textColor}
              />
            </div>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className={cn(
                'hidden md:block transition-colors font-medium font-poppins',
                textColor,
                hoverColor
              )}
            >
              Logout
            </Button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className={cn(
                'hidden md:block transition-colors font-medium font-poppins',
                textColor,
                hoverColor
              )}
            >
              <Typography level="base" className="text-inherit">
                Login
              </Typography>
            </Link>
            <Link to="/register">
              <Button
                className={cn(
                  'rounded-full px-6 transition-all font-poppins font-semibold h-10',
                  isTransparent
                    ? 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
                    : 'bg-[#3337BF] hover:bg-[#2b2fa3] text-white shadow-lg shadow-blue-500/20'
                )}
              >
                Sign Up
              </Button>
            </Link>
          </>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={cn('md:hidden', textColor, hoverColor)}
          onClick={() => setIsMenuOpen(true)}
        >
          <Menu className="w-6 h-6" />
        </Button>
      </div>

      {isMenuOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsMenuOpen(false)}
          />
          <nav className="absolute top-0 right-0 w-[80%] max-w-[320px] h-full bg-white shadow-2xl flex flex-col p-6 animate-in slide-in-from-right duration-300">
            <div className="flex justify-between items-center mb-10">
              <Typography level="xl" weight="bold" className="text-[#242565]">
                Menu
              </Typography>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMenuOpen(false)}
              >
                <X className="w-6 h-6 text-[#242565]" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {user && (
                <div className="mb-6 p-4 rounded-2xl bg-[#0A075F]/5 border border-[#0A075F]/10 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#0A075F] flex items-center justify-center text-white font-bold text-lg">
                    {user.fullName?.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <Typography
                      level="base"
                      weight="bold"
                      className="text-[#242565] leading-tight"
                    >
                      {user.fullName}
                    </Typography>
                    <Small className="text-muted-foreground capitalize text-xs">
                      {user.role}
                    </Small>
                  </div>
                </div>
              )}
              {navItems.map(item => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-4 p-4 rounded-xl transition-all font-medium',
                      isActive
                        ? 'bg-[#F5167E]/10 text-[#F5167E]'
                        : 'text-[#242565] hover:bg-[#F5167E]/5 hover:text-[#F5167E]'
                    )
                  }
                >
                  {item.icon}
                  <Typography
                    level="base"
                    className="text-inherit font-semibold"
                  >
                    {item.label}
                  </Typography>
                </NavLink>
              ))}
              {/* Profile Link for mobile menu */}
              {user && (
                <NavLink
                  to="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-4 p-4 rounded-xl transition-all font-medium',
                      isActive
                        ? 'bg-[#F5167E]/10 text-[#F5167E]'
                        : 'text-[#242565] hover:bg-[#F5167E]/5 hover:text-[#F5167E]'
                    )
                  }
                >
                  <User className="w-4 h-4" />
                  <Typography
                    level="base"
                    className="text-inherit font-semibold"
                  >
                    Profile
                  </Typography>
                </NavLink>
              )}
            </div>
            <div className="pt-6 mt-auto border-t border-gray-100 flex flex-col gap-3">
              {isLoggedIn ? (
                <Button
                  className="w-full h-12 rounded-xl bg-[#F5167E] hover:bg-[#D90B68] text-white font-bold text-base shadow-xl shadow-pink-500/20 flex items-center justify-center gap-3"
                  onClick={handleLogout}
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="w-full h-12 rounded-xl border-[#242565] text-[#242565] font-bold"
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate('/login');
                    }}
                  >
                    Login
                  </Button>
                  <Button
                    className="w-full h-12 rounded-xl bg-[#3337BF] hover:bg-[#2b2fa3] text-white font-bold shadow-lg shadow-blue-500/20"
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate('/register');
                    }}
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
