import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Send, Loader2, CheckCircle2, ArrowLeft } from "lucide-react";
import { generateLearningPath, LearningPath } from "@/src/lib/gemini";
import { useAuth } from "@/src/lib/AuthContext";
import { motion, AnimatePresence } from "motion/react";

export default function AIAssistant() {
  const { profile } = useAuth();
  const themeColor = profile?.themeColor || '#2563eb';
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const [path, setPath] = useState<LearningPath | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;
    
    setLoading(true);
    try {
      const result = await generateLearningPath(goal);
      setPath(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h3 className="text-3xl font-bold tracking-tight">Assistant de Carrière IA</h3>
        <p className="text-gray-500">Décrivez votre objectif professionnel et laissez ZIN tracer votre route.</p>
      </div>

      <Card className="shadow-xl" style={{ borderColor: `${themeColor}33` }}>
        <CardContent className="p-6">
          <form onSubmit={handleGenerate} className="flex gap-4">
            <div className="relative flex-1">
              <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: themeColor }} />
              <Input
                placeholder="Ex: Je veux devenir développeur Fullstack spécialisé en IA..."
                className="pl-10 h-12 text-base"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                disabled={loading}
              />
            </div>
            <Button type="submit" size="lg" disabled={loading || !goal.trim()} className="h-12 px-8" style={{ backgroundColor: themeColor }}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="ml-2">Générer</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      <AnimatePresence mode="wait">
        {path && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setPath(null)}
                  className="rounded-full"
                  title="Nouvelle recherche"
                >
                  <ArrowLeft className="w-5 h-5" style={{ color: themeColor }} />
                </Button>
                <h4 className="text-2xl font-bold">{path.title}</h4>
              </div>
              <Button variant="outline">Enregistrer le parcours</Button>
            </div>
            
            <p className="text-gray-600 italic">"{path.description}"</p>

            <div className="grid gap-4">
              {path.steps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="transition-colors hover:border-opacity-50" style={{ borderColor: `${themeColor}33` }}>
                    <CardContent className="p-6 flex gap-6">
                      <div className="flex flex-col items-center">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg" style={{ backgroundColor: `${themeColor}1A`, color: themeColor }}>
                          {i + 1}
                        </div>
                        {i < path.steps.length - 1 && (
                          <div className="w-0.5 flex-1 bg-gray-100 my-2" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h5 className="font-bold text-lg">{step.title}</h5>
                          <Badge variant="outline" className="text-gray-500">{step.duration}</Badge>
                        </div>
                        <p className="text-gray-600 mt-2">{step.description}</p>
                        <div className="mt-4 flex gap-2">
                          <Button size="sm" variant="secondary">Voir les ressources</Button>
                          <Button size="sm" variant="ghost">Marquer comme fait</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!path && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-12">
          {["Devenir Manager", "Apprendre le Cloud", "Maîtriser Python"].map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => setGoal(suggestion)}
              className="p-4 rounded-xl border border-gray-200 text-sm font-medium text-gray-500 hover:border-primary hover:text-primary transition-all text-left"
            >
              "{suggestion}"
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
