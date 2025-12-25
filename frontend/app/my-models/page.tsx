'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { modelsAPI, printsAPI } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface Model {
  id: number;
  title: string;
  description: string;
  file_name: string;
  file_size: number;
  file_type: string;
  created_at: string;
}

export default function MyModelsPage() {
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user } = useAuthStore();

  if (!user) {
    router.push('/login');
    return null;
  }

  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      const response = await modelsAPI.getMy();
      setModels(response.data);
    } catch (error) {
      console.error('Error loading models:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this model?')) return;

    try {
      await modelsAPI.delete(id);
      setModels(models.filter((m) => m.id !== id));
    } catch (error) {
      console.error('Error deleting model:', error);
    }
  };

  const handleCreatePrint = (modelId: number) => {
    router.push(`/create-print?modelId=${modelId}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My 3D Models</h1>
        <Button onClick={() => router.push('/upload')}>Upload New Model</Button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : models.length === 0 ? (
        <p className="text-muted-foreground">No models yet. Upload your first model!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {models.map((model) => (
            <Card key={model.id}>
              <CardHeader>
                <CardTitle>{model.title}</CardTitle>
                <CardDescription>{model.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-medium">File:</span> {model.file_name}
                  </p>
                  <p>
                    <span className="font-medium">Type:</span> {model.file_type}
                  </p>
                  <p>
                    <span className="font-medium">Size:</span>{' '}
                    {(model.file_size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <p>
                    <span className="font-medium">Uploaded:</span>{' '}
                    {new Date(model.created_at).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button
                  onClick={() => handleCreatePrint(model.id)}
                  className="flex-1"
                >
                  Create Print
                </Button>
                <Button
                  onClick={() => handleDelete(model.id)}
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
