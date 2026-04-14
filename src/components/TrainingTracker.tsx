import React, { useState, useEffect } from 'react';
import { db, auth, TrainingProgress, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { useAuth } from '@/src/lib/AuthContext';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { BookOpen, Clock, Target, Bell, Plus, Loader2, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function TrainingTracker() {
  const { profile } = useAuth();
  const themeColor = profile?.themeColor || '#2563eb';
  const [progressList, setProgressList] = useState<TrainingProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddGoal, setShowAddGoal] = useState<string | null>(null);
  const [newGoal, setNewGoal] = useState("");

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'progress'),
      where('userId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TrainingProgress[];
      setProgressList(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'progress');
    });

    return () => unsubscribe();
  }, []);

  const updateProgress = async (id: string, newProgress: number) => {
    try {
      const docRef = doc(db, 'progress', id);
      await updateDoc(docRef, {
        progress: newProgress,
        status: newProgress === 100 ? 'completed' : 'in_progress',
        lastUpdated: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `progress/${id}`);
    }
  };

  const addGoal = async (id: string) => {
    if (!newGoal.trim()) return;
    const item = progressList.find(p => p.id === id);
    if (!item) return;

    const docRef = doc(db, 'progress', id);
    await updateDoc(docRef, {
      goals: [...(item.goals || []), newGoal],
      lastUpdated: new Date().toISOString()
    });
    setNewGoal("");
    setShowAddGoal(null);
  };

  const toggleReminders = async (id: string, current: boolean) => {
    const docRef = doc(db, 'progress', id);
    await updateDoc(docRef, {
      reminders: !current,
      lastUpdated: new Date().toISOString()
    });
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold">Mon Suivi de Formation</h3>
        <Badge variant="secondary" className="px-4 py-1">
          {progressList.length} Formations suivies
        </Badge>
      </div>

      {progressList.length === 0 ? (
        <Card className="p-12 text-center space-y-4 border-dashed border-2">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto" />
          <div>
            <p className="text-lg font-medium">Aucune formation en cours</p>
            <p className="text-sm text-gray-500">Allez dans le catalogue pour commencer votre apprentissage.</p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6">
          {progressList.map((item) => (
            <Card key={item.id} className="overflow-hidden border-l-4 border-l-primary">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-8">
                  {/* Info & Progress */}
                  <div className="flex-1 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-xl font-bold">{item.courseTitle}</h4>
                        <p className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                          <Clock className="w-3 h-3" />
                          Dernière mise à jour: {new Date(item.lastUpdated).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge className={item.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'}>
                        {item.status === 'completed' ? 'Terminé' : 'En cours'}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span>Progression</span>
                        <span>{item.progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full transition-all duration-500" 
                          style={{ width: `${item.progress}%`, backgroundColor: themeColor }} 
                        />
                      </div>
                      <div className="flex gap-2 mt-2">
                        {[0, 25, 50, 75, 100].map((val) => (
                          <Button 
                            key={val} 
                            variant="outline" 
                            size="sm" 
                            className="h-7 px-2 text-[10px]"
                            onClick={() => updateProgress(item.id!, val)}
                            style={{ 
                              borderColor: item.progress === val ? themeColor : undefined,
                              color: item.progress === val ? themeColor : undefined,
                              backgroundColor: item.progress === val ? `${themeColor}0D` : undefined
                            }}
                          >
                            {val}%
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-6 pt-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id={`reminders-${item.id}`} 
                          checked={item.reminders} 
                          onCheckedChange={() => toggleReminders(item.id!, item.reminders)}
                        />
                        <Label htmlFor={`reminders-${item.id}`} className="text-sm flex items-center gap-1 cursor-pointer">
                          <Bell className="w-3 h-3" /> Rappels WhatsApp
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Goals Section */}
                  <div className="w-full lg:w-80 bg-gray-50 rounded-xl p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-bold flex items-center gap-2">
                        <Target className="w-4 h-4 text-primary" /> Objectifs
                      </h5>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setShowAddGoal(item.id!)}>
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {item.goals?.map((goal, idx) => (
                        <div key={idx} className="flex items-start gap-2 bg-white p-2 rounded border border-gray-100 text-xs">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                          <span>{goal}</span>
                        </div>
                      ))}
                      
                      {showAddGoal === item.id && (
                        <div className="space-y-2 pt-2">
                          <Input 
                            placeholder="Nouvel objectif..." 
                            value={newGoal}
                            onChange={e => setNewGoal(e.target.value)}
                            className="text-xs h-8"
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <Button size="sm" className="h-7 flex-1 text-[10px]" onClick={() => addGoal(item.id!)}>Ajouter</Button>
                            <Button size="sm" variant="ghost" className="h-7 flex-1 text-[10px]" onClick={() => setShowAddGoal(null)}>Annuler</Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
