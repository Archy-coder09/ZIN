import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Plus, Target, X, Loader2 } from "lucide-react";
import { db, auth, handleFirestoreError, OperationType, CalendarGoal } from "@/src/lib/firebase";
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Calendar({ themeColor }: { themeColor: string }) {
  const [today, setToday] = useState(new Date());
  const [goals, setGoals] = useState<CalendarGoal[]>([]);
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [newGoal, setNewGoal] = useState({ title: "", type: "study" as const });
  const [loading, setLoading] = useState(false);

  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
  
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const padding = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const monthNames = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'calendar_goals'),
      where('userId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedGoals = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CalendarGoal[];
      setGoals(fetchedGoals);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'calendar_goals');
    });

    return () => unsubscribe();
  }, []);

  const handleAddGoal = async () => {
    if (!auth.currentUser || !selectedDate || !newGoal.title.trim()) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'calendar_goals'), {
        userId: auth.currentUser.uid,
        date: selectedDate,
        title: newGoal.title,
        type: newGoal.type,
        createdAt: new Date().toISOString()
      });
      setIsAddingGoal(false);
      setNewGoal({ title: "", type: "study" });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const deleteGoal = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'calendar_goals', id));
    } catch (error) {
      console.error(error);
    }
  };

  const formatDate = (day: number) => {
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const d = day.toString().padStart(2, '0');
    return `${today.getFullYear()}-${month}-${d}`;
  };

  const getGoalsForDate = (dateStr: string) => {
    return goals.filter(g => g.date === dateStr);
  };

  const changeMonth = (offset: number) => {
    setToday(new Date(today.getFullYear(), today.getMonth() + offset, 1));
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-bold">
          {monthNames[today.getMonth()]} {today.getFullYear()}
        </CardTitle>
        <div className="flex gap-1">
          <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-gray-100 rounded-md transition-colors">
            <ChevronLeft className="w-4 h-4 text-gray-500" />
          </button>
          <button onClick={() => changeMonth(1)} className="p-1 hover:bg-gray-100 rounded-md transition-colors">
            <ChevronRight className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden flex flex-col">
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray-400 mb-2">
          {["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"].map(day => (
            <div key={day}>{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 mb-4">
          {padding.map(i => (
            <div key={`pad-${i}`} className="h-10" />
          ))}
          {days.map(day => {
            const dateStr = formatDate(day);
            const dateGoals = getGoalsForDate(dateStr);
            const isToday = day === new Date().getDate() && today.getMonth() === new Date().getMonth() && today.getFullYear() === new Date().getFullYear();
            
            return (
              <Dialog key={day} open={isAddingGoal && selectedDate === dateStr} onOpenChange={(open) => {
                if (!open) setIsAddingGoal(false);
              }}>
                <DialogTrigger render={
                  <button 
                    type="button"
                    onClick={() => {
                      setSelectedDate(dateStr);
                      setIsAddingGoal(true);
                    }}
                    className={`h-10 w-full relative flex flex-col items-center justify-center rounded-lg text-sm transition-all cursor-pointer border border-transparent outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                      isToday ? 'text-white font-bold shadow-sm' : 'hover:bg-gray-100 text-gray-700'
                    }`}
                    style={isToday ? { backgroundColor: themeColor } : {}}
                  >
                    <span>{day}</span>
                    {dateGoals.length > 0 && !isToday && (
                      <div className="absolute bottom-1 w-1 h-1 rounded-full" style={{ backgroundColor: themeColor }} />
                    )}
                  </button>
                } />
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Objectifs pour le {day} {monthNames[today.getMonth()]}</DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-4 py-4">
                    {dateGoals.length > 0 && (
                      <div className="space-y-2">
                        <Label>Objectifs existants</Label>
                        <div className="space-y-2">
                          {dateGoals.map(goal => (
                            <div key={goal.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
                              <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${goal.type === 'study' ? 'bg-blue-500' : goal.type === 'meeting' ? 'bg-orange-500' : 'bg-gray-500'}`} />
                                <span className="text-sm font-medium">{goal.title}</span>
                              </div>
                              <Button variant="ghost" size="icon" className="h-6 w-6 text-gray-400 hover:text-red-500" onClick={() => goal.id && deleteGoal(goal.id)}>
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-4 pt-4 border-t border-gray-100">
                      <div className="space-y-2">
                        <Label htmlFor="title">Nouvel objectif</Label>
                        <Input 
                          id="title" 
                          placeholder="Ex: Réviser le module 1" 
                          value={newGoal.title}
                          onChange={(e) => setNewGoal(prev => ({ ...prev, title: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Type</Label>
                        <Select value={newGoal.type} onValueChange={(v: any) => setNewGoal(prev => ({ ...prev, type: v }))}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="study">Étude</SelectItem>
                            <SelectItem value="meeting">Réunion</SelectItem>
                            <SelectItem value="other">Autre</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddingGoal(false)}>Annuler</Button>
                    <Button 
                      onClick={handleAddGoal} 
                      disabled={loading || !newGoal.title.trim()}
                      style={{ backgroundColor: themeColor }}
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                      Ajouter
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Objectifs à venir</p>
          {goals
            .filter(g => new Date(g.date) >= new Date(new Date().setHours(0,0,0,0)))
            .sort((a, b) => a.date.localeCompare(b.date))
            .slice(0, 5)
            .map(goal => (
              <div key={goal.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group">
                <div className={`w-2 h-2 rounded-full shrink-0 ${goal.type === 'study' ? 'bg-blue-500' : goal.type === 'meeting' ? 'bg-orange-500' : 'bg-gray-500'}`} style={goal.type === 'study' ? { backgroundColor: themeColor } : {}} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-900 font-bold truncate">{goal.title}</p>
                  <p className="text-[10px] text-gray-500">{new Date(goal.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</p>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500" onClick={() => goal.id && deleteGoal(goal.id)}>
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
          {goals.length === 0 && (
            <div className="text-center py-4">
              <Target className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <p className="text-xs text-gray-400 italic">Aucun objectif défini</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
