import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { MessageCircle, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function FloatingChatbot() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [isVisible, setIsVisible] = useState(true);

  // Don't show if not authenticated
  if (!isAuthenticated) return null;

  return (
    <>
      {/* Floating Chatbot Button - Fixed on right side */}
      {isVisible && (
        <div 
          className="fixed right-6 top-1/2 transform -translate-y-1/2 z-50 animate-in fade-in slide-in-from-right duration-300"
          data-testid="floating-chatbot-container"
        >
          <div className="flex flex-col items-center gap-2">
            {/* Close button */}
            <button
              onClick={() => setIsVisible(false)}
              className="w-8 h-8 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
              data-testid="button-close-chatbot"
              aria-label="Close chatbot"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Main Chat Button */}
            <Button
              onClick={() => navigate('/chatbot')}
              className="rounded-full h-14 w-14 p-0 shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
              data-testid="button-floating-chatbot"
              title="Open chatbot"
            >
              <MessageCircle className="w-6 h-6" />
            </Button>

            {/* Tooltip */}
            <div className="absolute right-16 top-1/2 transform -translate-y-1/2 bg-foreground text-background px-3 py-1 rounded-md text-xs whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity pointer-events-none group-hover:opacity-100">
              24/7 크루즈 상담
            </div>
          </div>
        </div>
      )}

      {/* Show button when hidden */}
      {!isVisible && (
        <button
          onClick={() => setIsVisible(true)}
          className="fixed right-6 top-1/2 transform -translate-y-1/2 z-50 w-12 h-12 rounded-full bg-gradient-to-r from-primary to-secondary shadow-lg hover:shadow-xl flex items-center justify-center animate-pulse hover:animate-none transition-all duration-300"
          data-testid="button-show-chatbot"
          title="Open chatbot"
        >
          <MessageCircle className="w-5 h-5 text-white" />
        </button>
      )}
    </>
  );
}
