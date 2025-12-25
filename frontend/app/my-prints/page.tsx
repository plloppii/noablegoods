'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { printsAPI } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface Print {
  id: number;
  title: string;
  description: string;
  price: number;
  material: string;
  color: string;
  quantity_available: number;
  is_available: boolean;
}

export default function MyPrintsPage() {
  const [prints, setPrints] = useState<Print[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user } = useAuthStore();

  if (!user) {
    router.push('/login');
    return null;
  }

  useEffect(() => {
    loadPrints();
  }, []);

  const loadPrints = async () => {
    try {
      const response = await printsAPI.getMy();
      setPrints(response.data);
    } catch (error) {
      console.error('Error loading prints:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this print listing?')) return;

    try {
      await printsAPI.delete(id);
      setPrints(prints.filter((p) => p.id !== id));
    } catch (error) {
      console.error('Error deleting print:', error);
    }
  };

  const toggleAvailability = async (id: number, currentStatus: boolean) => {
    try {
      await printsAPI.update(id, { is_available: !currentStatus });
      loadPrints();
    } catch (error) {
      console.error('Error updating print:', error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Print Listings</h1>

      {loading ? (
        <p>Loading...</p>
      ) : prints.length === 0 ? (
        <p className="text-muted-foreground">
          No print listings yet. Create a print from your models!
        </p>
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
                  <p className="text-sm">Material: {print.material || 'N/A'}</p>
                  <p className="text-sm">Color: {print.color || 'N/A'}</p>
                  <p className="text-sm">Available: {print.quantity_available}</p>
                  <p className="text-sm">
                    Status:{' '}
                    <span
                      className={print.is_available ? 'text-green-600' : 'text-red-600'}
                    >
                      {print.is_available ? 'Active' : 'Inactive'}
                    </span>
                  </p>
                </div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button
                  onClick={() => toggleAvailability(print.id, print.is_available)}
                  variant="outline"
                  className="flex-1"
                >
                  {print.is_available ? 'Deactivate' : 'Activate'}
                </Button>
                <Button
                  onClick={() => handleDelete(print.id)}
                  variant="destructive"
                  className="flex-1"
                >
                  Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
