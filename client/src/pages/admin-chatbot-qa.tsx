import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { Pencil, Trash2, Plus, Brain, Tag } from 'lucide-react';

const qaSchema = z.object({
  question: z.string().min(5, 'Question must be at least 5 characters'),
  answer: z.string().min(10, 'Answer must be at least 10 characters'),
  category: z.string().min(1, 'Category is required'),
  priority: z.number().default(0),
  keywords: z.array(z.string()).optional(),
});

type QAFormData = z.infer<typeof qaSchema>;

interface ChatbotQA {
  id: string;
  question: string;
  answer: string;
  category: string;
  priority: number;
  keywords?: string[];
  isActive: boolean;
}

const CATEGORIES = ['booking', 'schedule', 'amenities', 'pricing', 'general', 'policies'];

export default function AdminChatbotQAPage() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [keywordInput, setKeywordInput] = useState('');

  const form = useForm<QAFormData>({
    resolver: zodResolver(qaSchema),
    defaultValues: {
      question: '',
      answer: '',
      category: 'general',
      priority: 0,
      keywords: [],
    }
  });

  const { data: qaList = [], isLoading } = useQuery({
    queryKey: ['/api/admin/chatbot-qa'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/admin/chatbot-qa');
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: QAFormData) => {
      const res = await apiRequest('POST', '/api/admin/chatbot-qa', data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'Q&A added successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chatbot-qa'] });
      setIsDialogOpen(false);
      form.reset();
      setKeywordInput('');
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to add Q&A', variant: 'destructive' });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (data: QAFormData) => {
      if (!editingId) return;
      const res = await apiRequest('PATCH', `/api/admin/chatbot-qa/${editingId}`, data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'Q&A updated successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chatbot-qa'] });
      setIsDialogOpen(false);
      setEditingId(null);
      form.reset();
      setKeywordInput('');
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to update Q&A', variant: 'destructive' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest('DELETE', `/api/admin/chatbot-qa/${id}`);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'Q&A deleted successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chatbot-qa'] });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to delete Q&A', variant: 'destructive' });
    }
  });

  const handleEdit = (qa: ChatbotQA) => {
    form.reset({
      question: qa.question,
      answer: qa.answer,
      category: qa.category,
      priority: qa.priority,
      keywords: qa.keywords || [],
    });
    setKeywordInput((qa.keywords || []).join(', '));
    setEditingId(qa.id);
    setIsDialogOpen(true);
  };

  const onSubmit = (data: QAFormData) => {
    const keywords = keywordInput.split(',').map(k => k.trim()).filter(Boolean);
    const submitData = { ...data, keywords };

    if (editingId) {
      updateMutation.mutate(submitData);
    } else {
      createMutation.mutate(submitData);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Brain className="w-8 h-8" />
          Chatbot Q&A Management
        </h1>
        <p className="text-muted-foreground mt-2">Add and manage AI chatbot knowledge base</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Knowledge Base</CardTitle>
            <CardDescription>Train the chatbot with common questions and answers</CardDescription>
          </div>
          <Button onClick={() => { setEditingId(null); form.reset(); setIsDialogOpen(true); }} data-testid="button-add-qa">
            <Plus className="w-4 h-4 mr-2" />
            Add Q&A
          </Button>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading...</div>
          ) : qaList.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No Q&A entries yet</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Question</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Keywords</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {qaList.map((qa: ChatbotQA) => (
                  <TableRow key={qa.id} data-testid={`row-qa-${qa.id}`}>
                    <TableCell className="max-w-xs truncate">{qa.question}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 bg-secondary rounded text-xs">{qa.category}</span>
                    </TableCell>
                    <TableCell>{qa.priority}</TableCell>
                    <TableCell className="flex flex-wrap gap-1">
                      {qa.keywords?.slice(0, 2).map((kw, idx) => (
                        <span key={idx} className="text-xs bg-muted px-2 py-1 rounded flex items-center gap-1">
                          <Tag className="w-3 h-3" />
                          {kw}
                        </span>
                      ))}
                      {qa.keywords && qa.keywords.length > 2 && (
                        <span className="text-xs text-muted-foreground">+{qa.keywords.length - 2}</span>
                      )}
                    </TableCell>
                    <TableCell className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(qa)}
                        data-testid={`button-edit-qa-${qa.id}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteMutation.mutate(qa.id)}
                        data-testid={`button-delete-qa-${qa.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Q&A' : 'Add New Q&A'}</DialogTitle>
            <DialogDescription>
              {editingId ? 'Update the chatbot Q&A' : 'Add a new question and answer to the chatbot knowledge base'}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="question"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Question</FormLabel>
                    <FormControl>
                      <Input placeholder="What would users ask?" {...field} data-testid="input-question" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="answer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Answer</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Provide a detailed answer" {...field} className="min-h-24" data-testid="input-answer" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <select {...field} className="w-full px-3 py-2 border rounded-md" data-testid="select-category">
                          {CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority (0-10)</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" max="10" {...field} data-testid="input-priority" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormItem>
                <FormLabel>Keywords (comma-separated)</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g., schedule, dates, departure"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    data-testid="input-keywords"
                  />
                </FormControl>
              </FormItem>

              <div className="flex gap-2 justify-end pt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel">
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-qa">
                  {editingId ? 'Update' : 'Add'} Q&A
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
