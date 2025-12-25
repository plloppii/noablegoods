'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ordersAPI, printsAPI, modelsAPI } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface Order {
  id: number;
  buyer_id: number;
  print_id: number;
  quantity: number;
  total_price: number;
  status: string;
  tracking_number: string | null;
  created_at: string;
}

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [models, setModels] = useState<any[]>([]);
  const [selectedModelId, setSelectedModelId] = useState('');
  const [printForm, setPrintForm] = useState({
    title: '',
    description: '',
    price: '',
    material: '',
    color: '',
    quantity_available: '1',
  });
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user } = useAuthStore();

  if (!user || !user.is_admin) {
    router.push('/');
    return null;
  }

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ordersRes, modelsRes] = await Promise.all([
        ordersAPI.getAll(),
        modelsAPI.getAll(),
      ]);
      setOrders(ordersRes.data);
      setModels(modelsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: number, status: string, trackingNumber?: string) => {
    try {
      const updateData: any = { status };
      if (trackingNumber) {
        updateData.tracking_number = trackingNumber;
      }
      await ordersAPI.update(orderId, updateData);
      loadData();
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const handleReuploadPrint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModelId) return;

    try {
      await printsAPI.adminReupload({
        ...printForm,
        model_id: parseInt(selectedModelId),
        price: parseFloat(printForm.price),
        quantity_available: parseInt(printForm.quantity_available),
      });
      alert('Print re-uploaded successfully!');
      setPrintForm({
        title: '',
        description: '',
        price: '',
        material: '',
        color: '',
        quantity_available: '1',
      });
      setSelectedModelId('');
    } catch (error) {
      console.error('Error re-uploading print:', error);
      alert('Failed to re-upload print');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Re-upload Print Section */}
        <Card>
          <CardHeader>
            <CardTitle>Re-upload Print from Existing Model</CardTitle>
            <CardDescription>
              As admin, you can create prints from any uploaded model
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleReuploadPrint} className="space-y-4">
              <div>
                <Label htmlFor="model">Select Model</Label>
                <select
                  id="model"
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
                  value={selectedModelId}
                  onChange={(e) => setSelectedModelId(e.target.value)}
                  required
                >
                  <option value="">Choose a model...</option>
                  {models.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.title} - {model.file_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={printForm.title}
                  onChange={(e) => setPrintForm({ ...printForm, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="price">Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={printForm.price}
                  onChange={(e) => setPrintForm({ ...printForm, price: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="material">Material</Label>
                <Input
                  id="material"
                  value={printForm.material}
                  onChange={(e) => setPrintForm({ ...printForm, material: e.target.value })}
                />
              </div>
              <Button type="submit" className="w-full">
                Re-upload as Print
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Orders Management */}
        <Card>
          <CardHeader>
            <CardTitle>Order Management</CardTitle>
            <CardDescription>View and manage all orders</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Loading...</p>
            ) : orders.length === 0 ? (
              <p className="text-muted-foreground">No orders yet</p>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {orders.map((order) => (
                  <div key={order.id} className="border p-4 rounded-lg">
                    <p className="font-semibold">Order #{order.id}</p>
                    <p className="text-sm">Status: {order.status}</p>
                    <p className="text-sm">Total: ${order.total_price.toFixed(2)}</p>
                    <div className="mt-2 flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => updateOrderStatus(order.id, 'processing')}
                      >
                        Processing
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => updateOrderStatus(order.id, 'shipped')}
                      >
                        Shipped
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => updateOrderStatus(order.id, 'delivered')}
                      >
                        Delivered
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
