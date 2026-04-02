import React from 'react';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../src/store/authSlice';
import { Header, LoginPage } from '../src/components';

const Login = () => {
  const router = useRouter();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <LoginPage />
    </div>
  );
};

export default Login;
