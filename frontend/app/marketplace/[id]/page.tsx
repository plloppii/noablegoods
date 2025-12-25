'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { printsAPI, ordersAPI } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface Print {
  id: number;
  title: string;
  description: string;
  price: number;
  material: string;
  color: string;
  quantity_available: number;
  print_time: number;
}

export default function PrintDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [print, setPrint] = useState<Print | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [shippingAddress, setShippingAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { user } = useAuthStore();

  useEffect(() => {
    loadPrint();
  }, [id]);

  const loadPrint = async () => {
    try {
      const response = await printsAPI.getOne(parseInt(id));
      setPrint(response.data);
    } catch (error) {
      console.error('Error loading print:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOrder = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    if (!shippingAddress.trim()) {
      setError('Please enter a shipping address');
      return;
    }

    setOrdering(true);
    setError('');

    try {
      await ordersAPI.create({
        print_id: parseInt(id),
        quantity,
        shipping_address: shippingAddress,
      });
      router.push('/orders');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create order');
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return <div className="container mx-auto px-4 py-8">Loading...</div>;
  if (!print) return <div className="container mx-auto px-4 py-8">Print not found</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">{print.title}</CardTitle>
            <CardDescription>{print.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold mb-4">${print.price.toFixed(2)}</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Material</p>
                  <p className="font-medium">{print.material || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Color</p>
                  <p className="font-medium">{print.color || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Available Quantity</p>
                  <p className="font-medium">{print.quantity_available}</p>
                </div>
                {print.print_time && (
                  <div>
                    <p className="text-sm text-muted-foreground">Print Time</p>
                    <p className="font-medium">{print.print_time} minutes</p>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-xl font-semibold mb-4">Place Order</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    max={print.quantity_available}
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="shipping">Shipping Address</Label>
                  <Input
                    id="shipping"
                    type="text"
                    placeholder="Enter your shipping address"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                  />
                </div>
                <div className="bg-muted p-4 rounded-md">
                  <p className="text-sm">
                    <span className="font-medium">Total:</span> $
                    {(print.price * quantity).toFixed(2)}
                  </p>
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button
                  onClick={handleOrder}
                  disabled={ordering || !user}
                  className="w-full"
                >
                  {ordering ? 'Placing Order...' : user ? 'Place Order' : 'Login to Order'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
