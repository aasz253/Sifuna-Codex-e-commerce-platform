import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Home, Package, ShoppingCart, User, Settings } from 'lucide-react';

const Navigation = ({ variant = 'sidebar' }) => {
  const router = useRouter();

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/products', label: 'Products', icon: Package },
    { href: '/cart', label: 'Cart', icon: ShoppingCart },
    { href: '/profile', label: 'Profile', icon: User },
  ];

  const isActive = (href) => {
    if (href === '/') {
      return router.pathname === '/';
    }
    return router.pathname.startsWith(href);
  };

  if (variant === 'sidebar') {
    return (
      <nav className="bg-white rounded-lg shadow-sm p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Navigation</h2>
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
                    active
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  // Bottom navigation for mobile
  if (variant === 'bottom') {
    return (
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden z-50">
        <ul className="flex justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex flex-col items-center py-2 px-4 ${
                    active ? 'text-primary-600' : 'text-gray-600'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-xs mt-1">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  // Breadcrumb navigation
  if (variant === 'breadcrumb') {
    const pathnames = router.pathname.split('/').filter((x) => x);
    
    return (
      <nav className="flex items-center text-sm text-gray-500 mb-4">
        <Link href="/" className="hover:text-primary-600">
          Home
        </Link>
        {pathnames.map((name, index) => {
          const href = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;
          
          return (
            <React.Fragment key={href}>
              <span className="mx-2">/</span>
              {isLast ? (
                <span className="text-gray-900 capitalize">{name}</span>
              ) : (
                <Link href={href} className="hover:text-primary-600 capitalize">
                  {name}
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    );
  }

  return null;
};

export default Navigation;
