import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Send, MessageCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useCruiseTranslations } from '@/hooks/useCruiseTranslations';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export default function ChatbotPage() {
  const { toast } = useToast();
  const { translateUI } = useCruiseTranslations();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { isLoading: isLoadingHistory } = useQuery<ChatMessage[]>({
    queryKey: ['/api/chat/history'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/chat/history');
      const data: ChatMessage[] = await res.json();
      setMessages(data);
      return data;
    },
  });

  const chatMutation = useMutation<ChatMessage, Error, string>({
    mutationFn: async (msg: string) => {
      const res = await apiRequest('POST', '/api/chat', { message: msg });
      return res.json();
    },
    onSuccess: (response: ChatMessage) => {
      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), role: 'user', content: message, createdAt: new Date().toISOString() }
      ]);
      
      if (response) {
        setMessages((prev) => [...prev, response]);
      }
      
      setMessage('');
      queryClient.invalidateQueries({ queryKey: ['/api/chat/history'] });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to send message', variant: 'destructive' });
    }
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!message.trim()) return;
    chatMutation.mutate(message);
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <Card className="h-[600px] flex flex-col">
        <CardHeader className="border-b">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-primary" />
            <div>
              <CardTitle>{translateUI('24/7 Cruise Consultation Bot', '24시간 크루즈 상담봇')}</CardTitle>
              <CardDescription>{translateUI('Ask anything about your cruise journey', '크루즈 여행에 대해 무엇이든 물어보세요')}</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto py-4 space-y-4">
          {messages.length === 0 && !isLoadingHistory && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <MessageCircle className="w-12 h-12 text-muted-foreground mb-2" />
              <p className="text-muted-foreground">{translateUI('Start a conversation about cruise destinations, bookings, and more!', '크루즈 목적지, 예약 등에 대해 대화를 시작하세요!')}</p>
            </div>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              data-testid={`message-${index}`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-primary text-white rounded-br-none'
                    : 'bg-muted text-foreground rounded-bl-none'
                }`}
              >
                <p className="text-sm">{msg.content}</p>
                <span className="text-xs opacity-70">
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}

          {chatMutation.isPending && (
            <div className="flex justify-start">
              <div className="bg-muted px-4 py-2 rounded-lg rounded-bl-none">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </CardContent>

        <div className="border-t p-4">
          <div className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={translateUI('Ask about cruises...', '크루즈에 대해 물어보세요...')}
              disabled={chatMutation.isPending}
              data-testid="input-chat-message"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!message.trim() || chatMutation.isPending}
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
