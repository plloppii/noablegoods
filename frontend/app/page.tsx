'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { printsAPI } from '@/lib/api';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store';

interface Print {
  id: number;
  title: string;
  description: string;
  price: number;
  material: string;
  color: string;
  quantity_available: number;
}

export default function Home() {
  const [prints, setPrints] = useState<Print[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    loadPrints();
  }, []);

  const loadPrints = async () => {
    try {
      const response = await printsAPI.getAll();
      setPrints(response.data);
    } catch (error) {
      console.error('Error loading prints:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Welcome to Noable Goods</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Your marketplace for custom 3D printed items
        </p>
        {!user && (
          <div className="flex gap-4 justify-center">
            <Link href="/login">
              <Button variant="default">Login</Button>
            </Link>
            <Link href="/register">
              <Button variant="outline">Register</Button>
            </Link>
          </div>
        )}
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Available Prints</h2>
        {loading ? (
          <p>Loading...</p>
        ) : prints.length === 0 ? (
          <p className="text-muted-foreground">No prints available yet. Be the first to upload!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {prints.map((print) => (
              <Card key={print.id}>
                <CardHeader>
                  <CardTitle>{print.title}</CardTitle>
                  <CardDescription>{print.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-2xl font-bold">${print.price.toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground">
                      Material: {print.material || 'N/A'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Color: {print.color || 'N/A'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Available: {print.quantity_available}
                    </p>
                  </div>
                </CardContent>
                <CardFooter>
                  <Link href={`/marketplace/${print.id}`} className="w-full">
                    <Button className="w-full">View Details</Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
