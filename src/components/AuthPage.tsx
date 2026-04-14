import React, { useState } from 'react';
import { auth, googleProvider, saveUserProfile } from '@/src/lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/src/lib/AuthContext';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function AuthPage() {
  const { refreshProfile } = useAuth();
  const [step, setStep] = useState<'login' | 'profile'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    whatsapp: '',
  });

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        // Check if profile exists
        await refreshProfile();
        setStep('profile');
      }
    } catch (err: any) {
      console.error(err);
      setError("Erreur lors de la connexion Google. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    setLoading(true);
    setError(null);
    try {
      await saveUserProfile({
        uid: auth.currentUser.uid,
        email: auth.currentUser.email || '',
        firstName: formData.firstName,
        lastName: formData.lastName,
        whatsapp: formData.whatsapp,
        createdAt: new Date().toISOString(),
      });
      await refreshProfile();
    } catch (err: any) {
      console.error(err);
      try {
        const parsedError = JSON.parse(err.message);
        setError(`Erreur: ${parsedError.error || "Impossible de sauvegarder le profil."}`);
      } catch {
        setError("Une erreur est survenue lors de la validation. Vérifiez votre connexion.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center space-y-2">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-2">Z</div>
          <CardTitle className="text-3xl font-bold tracking-tight">Bienvenue sur ZIN</CardTitle>
          <CardDescription>
            {step === 'login' 
              ? 'Connectez-vous pour accéder à vos formations' 
              : 'Complétez votre profil pour continuer'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Erreur</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {step === 'login' ? (
            <Button 
              onClick={handleGoogleLogin} 
              className="w-full h-12 text-lg gap-3" 
              disabled={loading}
            >
              {loading ? <Loader2 className="animate-spin" /> : null}
              Continuer avec Google
            </Button>
          ) : (
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Prénom</Label>
                  <Input 
                    id="firstName" 
                    required 
                    value={formData.firstName}
                    onChange={e => setFormData({...formData, firstName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Nom</Label>
                  <Input 
                    id="lastName" 
                    required 
                    value={formData.lastName}
                    onChange={e => setFormData({...formData, lastName: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp">Numéro WhatsApp</Label>
                <Input 
                  id="whatsapp" 
                  placeholder="+242 06 000 00 00" 
                  required 
                  value={formData.whatsapp}
                  onChange={e => setFormData({...formData, whatsapp: e.target.value})}
                />
              </div>
              <Button type="submit" className="w-full h-12 text-lg" disabled={loading}>
                {loading ? <Loader2 className="animate-spin mr-2" /> : null}
                Finaliser l'inscription
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
