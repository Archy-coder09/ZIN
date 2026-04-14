import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Loader2, Globe, Send, Bot, User, ArrowLeft, Trash2 } from "lucide-react";
import { searchGoogle } from "@/src/lib/gemini";
import { useAuth } from "@/src/lib/AuthContext";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AISearchAgent() {
  const { profile } = useAuth();
  const themeColor = profile?.themeColor || '#2563eb';
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: query };
    setMessages(prev => [...prev, userMessage]);
    setQuery("");
    setLoading(true);

    try {
      const result = await searchGoogle(query);
      const assistantMessage: Message = { role: 'assistant', content: result };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = { role: 'assistant', content: "Désolé, une erreur est survenue lors de la recherche." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 flex flex-col h-[calc(100vh-12rem)]">
      <div className="space-y-2 text-center relative">
        {messages.length > 0 && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setMessages([])}
            className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full"
            title="Nouvelle recherche"
          >
            <ArrowLeft className="w-5 h-5" style={{ color: themeColor }} />
          </Button>
        )}
        <h3 className="text-2xl font-bold flex items-center justify-center gap-2">
          <Globe className="w-6 h-6" style={{ color: themeColor }} />
          Recherche IA Connectée
        </h3>
        <p className="text-gray-500">Posez vos questions et obtenez des réponses basées sur les dernières informations de Google Search.</p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-gray-200 shadow-sm">
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
              <Bot className="w-12 h-12 opacity-20" />
              <p className="text-sm">Comment puis-je vous aider aujourd'hui ?</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-w-md w-full">
                {[
                  "Quelles sont les meilleures formations en IA en 2024 ?",
                  "Comment devenir expert en cybersécurité ?",
                  "Tendances du marché de l'emploi en Afrique",
                  "Guide pour apprendre le développement mobile"
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setQuery(suggestion)}
                    className="text-xs p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: `${themeColor}1A` }}>
                    <Bot className="w-4 h-4" style={{ color: themeColor }} />
                  </div>
                )}
                <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                  msg.role === 'user' 
                    ? 'text-white rounded-tr-none' 
                    : 'bg-gray-100 text-gray-800 rounded-tl-none'
                }`}
                style={msg.role === 'user' ? { backgroundColor: themeColor } : {}}
                >
                  <div className="markdown-body prose prose-sm max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-gray-500" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {loading && (
            <div className="flex gap-4 justify-start">
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: `${themeColor}1A` }}>
                <Bot className="w-4 h-4" style={{ color: themeColor }} />
              </div>
              <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" style={{ color: themeColor }} />
                <span className="text-xs text-gray-500">Recherche en cours sur Google...</span>
              </div>
            </div>
          )}
        </CardContent>

        <div className="p-4 border-t border-gray-100 bg-white">
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              placeholder="Posez votre question ici..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1"
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !query.trim()} className="gap-2" style={{ backgroundColor: themeColor }}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="hidden md:inline">Envoyer</span>
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
