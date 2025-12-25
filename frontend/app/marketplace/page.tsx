'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { printsAPI } from '@/lib/api';
import Link from 'next/link';

interface Print {
  id: number;
  title: string;
  description: string;
  price: number;
  material: string;
  color: string;
  quantity_available: number;
}

export default function MarketplacePage() {
  const [prints, setPrints] = useState<Print[]>([]);
  const [loading, setLoading] = useState(true);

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
      <h1 className="text-3xl font-bold mb-8">3D Print Marketplace</h1>

      {loading ? (
        <p>Loading...</p>
      ) : prints.length === 0 ? (
        <p className="text-muted-foreground">No prints available yet.</p>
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
                  <Button className="w-full">View & Purchase</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
