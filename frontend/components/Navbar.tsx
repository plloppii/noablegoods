'use client';

import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { Button } from './ui/button';
import { useRouter } from 'next/navigation';

export function Navbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className="border-b">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold">
          Noable Goods
        </Link>

        <div className="flex gap-4 items-center">
          {user ? (
            <>
              <Link href="/marketplace">
                <Button variant="ghost">Marketplace</Button>
              </Link>
              <Link href="/upload">
                <Button variant="ghost">Upload Model</Button>
              </Link>
              <Link href="/my-models">
                <Button variant="ghost">My Models</Button>
              </Link>
              <Link href="/my-prints">
                <Button variant="ghost">My Prints</Button>
              </Link>
              <Link href="/orders">
                <Button variant="ghost">Orders</Button>
              </Link>
              {user.is_admin && (
                <Link href="/admin">
                  <Button variant="ghost">Admin</Button>
                </Link>
              )}
              <span className="text-sm text-muted-foreground">
                {user.username}
              </span>
              <Button onClick={handleLogout} variant="outline">
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/marketplace">
                <Button variant="ghost">Marketplace</Button>
              </Link>
              <Link href="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link href="/register">
                <Button variant="default">Register</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
