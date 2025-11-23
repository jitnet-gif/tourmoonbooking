import { useState, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/hooks/useI18n";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Moon, Globe, Menu, User, LogOut, Settings, BookOpen } from "lucide-react";
import LanguageSelector from "./language-selector";
import CurrencySelector from "./currency-selector";

export default function Header() {
  const { isAuthenticated, user } = useAuth();
  const { t } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = useMemo(() => [
    { href: "/search?cruiseType=Ocean", label: t('nav.ocean-cruise', '오션 크루즈') },
    { href: "/search?cruiseType=River", label: t('nav.river-cruise', '리버 크루즈') },
    { href: "/search?isSpecialOffer=true", label: t('nav.special-offers', '특가 상품') },
    { href: "/bookings", label: t('nav.my-bookings', '내 예약') },
    { href: "/blog", label: t('nav.blog', '블로그') },
  ], [t]);

  return (
    <header className="bg-white shadow-sm border-b border-border sticky top-0 z-50" data-testid="header">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <a href="/" className="flex items-center space-x-2" data-testid="link-logo">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <Moon className="text-white text-sm" />
            </div>
            <span className="text-xl font-bold text-primary">크루즈마켓</span>
            <span className="text-sm text-muted-foreground">(CruiseMarket)</span>
          </a>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8" data-testid="nav-desktop">
            {navItems.map((item) => (
              <a 
                key={item.href}
                href={item.href} 
                className="text-foreground hover:text-primary transition-colors"
                data-testid={`link-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {item.label}
              </a>
            ))}
          </nav>
          
          {/* Right Side Controls */}
          <div className="flex items-center space-x-4">
            {/* Language & Currency */}
            <div className="hidden md:flex items-center space-x-4">
              <LanguageSelector />
              <CurrencySelector />
              
              <a 
                href="/support" 
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-support"
              >
                Support
              </a>
            </div>
            
            {/* Auth Section */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full" data-testid="button-user-menu">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.profileImageUrl} alt={user?.firstName || 'User'} />
                      <AvatarFallback>
                        {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm font-medium leading-none" data-testid="text-user-name">
                      {user?.firstName && user?.lastName 
                        ? `${user.firstName} ${user.lastName}`
                        : user?.email || 'User'
                      }
                    </p>
                    <p className="text-xs leading-none text-muted-foreground" data-testid="text-user-email">
                      {user?.email}
                    </p>
                  </div>
                  <DropdownMenuItem asChild>
                    <a href="/bookings" className="cursor-pointer" data-testid="link-my-bookings">
                      <BookOpen className="mr-2 h-4 w-4" />
                      <span>{t('nav.my-bookings', '내 예약')}</span>
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/profile" className="cursor-pointer" data-testid="link-profile">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>{t('user.profile', '프로필')}</span>
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/api/logout" className="cursor-pointer" data-testid="link-logout">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>{t('user.logout', '로그아웃')}</span>
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden md:flex items-center space-x-2">
                <Button variant="ghost" asChild data-testid="button-login">
                  <a href="/api/login" className="flex items-center space-x-1">
                    <User className="w-4 h-4" />
                    <span>{t('user.login', '로그인')}</span>
                  </a>
                </Button>
                <Button asChild data-testid="button-signup">
                  <a href="/api/login">{t('user.signup', '회원가입')}</a>
                </Button>
              </div>
            )}
            
            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="md:hidden" data-testid="button-mobile-menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <div className="flex flex-col space-y-4 mt-4">
                  {/* Mobile Navigation */}
                  <nav className="flex flex-col space-y-4" data-testid="nav-mobile">
                    {navItems.map((item) => (
                      <a 
                        key={item.href}
                        href={item.href} 
                        className="text-foreground hover:text-primary transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                        data-testid={`link-mobile-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {item.label}
                      </a>
                    ))}
                  </nav>
                  
                  {/* Mobile Controls */}
                  <div className="border-t pt-4 space-y-4">
                    <LanguageSelector />
                    <CurrencySelector />
                    
                    <a 
                      href="/support" 
                      className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                      data-testid="link-mobile-support"
                    >
                      Support
                    </a>
                    
                    {!isAuthenticated && (
                      <div className="space-y-2">
                        <Button variant="outline" asChild className="w-full" data-testid="button-mobile-login">
                          <a href="/api/login">{t('user.login', '로그인')}</a>
                        </Button>
                        <Button asChild className="w-full" data-testid="button-mobile-signup">
                          <a href="/api/login">{t('user.signup', '회원가입')}</a>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
