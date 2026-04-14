import React, { useState } from 'react';
import { useAuth } from '@/src/lib/AuthContext';
import { updateUserTheme, updateUserPhoto } from '@/src/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Palette, Type, Check, Loader2, User as UserIcon, Mail, Phone, Camera, Trash2 } from "lucide-react";
import { motion } from "motion/react";

const COLORS = [
  { name: 'ZIN Blue', value: '#2563eb' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Slate', value: '#475569' },
];

const FONTS = [
  { name: 'Inter (Sans)', value: 'Inter, sans-serif' },
  { name: 'Playfair (Serif)', value: 'Playfair Display, serif' },
  { name: 'JetBrains (Mono)', value: 'JetBrains Mono, monospace' },
  { name: 'Outfit', value: 'Outfit, sans-serif' },
];

export default function Profile() {
  const { profile, refreshProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedColor, setSelectedColor] = useState(profile?.themeColor || '#2563eb');
  const [selectedFont, setSelectedFont] = useState(profile?.themeFont || 'Inter, sans-serif');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    // Limit size to 500KB to stay safe with Firestore 1MB limit
    if (file.size > 500 * 1024) {
      alert("La photo est trop lourde. Veuillez choisir une image de moins de 500 Ko.");
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        await updateUserPhoto(profile.uid, base64String);
        await refreshProfile();
      } catch (error) {
        console.error(error);
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = async () => {
    if (!profile) return;
    setUploading(true);
    try {
      await updateUserPhoto(profile.uid, "");
      await refreshProfile();
    } catch (error) {
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveTheme = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await updateUserTheme(profile.uid, selectedColor, selectedFont);
      await refreshProfile();
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8" style={{ fontFamily: selectedFont }}>
      {/* Profile Header Card */}
      <Card className="overflow-hidden border-none shadow-lg bg-white">
        <div className="h-32 w-full" style={{ backgroundColor: selectedColor }} />
        <CardContent className="relative pt-0 pb-8 px-8">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6 -mt-12">
            <div className="relative group">
              <Avatar className="w-24 h-24 border-4 border-white shadow-md overflow-hidden">
                <AvatarImage src={profile.photoURL} className="object-cover" />
                <AvatarFallback className="text-2xl font-bold bg-gray-100">
                  {profile.firstName[0]}{profile.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <label 
                className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-full"
                htmlFor="photo-upload"
              >
                {uploading ? <Loader2 className="w-6 h-6 text-white animate-spin" /> : <Camera className="w-6 h-6 text-white" />}
              </label>
              <input 
                id="photo-upload" 
                type="file" 
                className="hidden" 
                accept="image/*" 
                onChange={handlePhotoUpload}
                disabled={uploading}
              />
              {profile.photoURL && (
                <button 
                  onClick={removePhoto}
                  className="absolute -top-1 -right-1 bg-red-500 text-white p-1 rounded-full shadow-sm hover:bg-red-600 transition-colors"
                  title="Supprimer la photo"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
            <div className="flex-1 text-center md:text-left pb-2">
              <h3 className="text-3xl font-bold text-gray-900">
                {profile.firstName} {profile.lastName}
              </h3>
              <p className="text-gray-500">Membre depuis {new Date(profile.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="pb-2">
              <Button 
                onClick={handleSaveTheme} 
                disabled={saving || (selectedColor === profile.themeColor && selectedFont === profile.themeFont)}
                style={{ backgroundColor: selectedColor }}
                className="hover:opacity-90 text-white"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                Enregistrer le thème
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Info Section */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-gray-400" /> Informations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label className="text-xs text-gray-500 flex items-center gap-1">
                  <Mail className="w-3 h-3" /> Email
                </Label>
                <p className="text-sm font-medium">{profile.email}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-gray-500 flex items-center gap-1">
                  <Phone className="w-3 h-3" /> WhatsApp
                </Label>
                <p className="text-sm font-medium">{profile.whatsapp}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Customization Section */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Palette className="w-4 h-4 text-gray-400" /> Personnalisation du thème
              </CardTitle>
              <CardDescription>Personnalisez l'apparence de votre profil</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Color Picker */}
              <div className="space-y-4">
                <Label className="text-sm font-semibold">Couleur d'accentuation</Label>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                  {COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setSelectedColor(color.value)}
                      className={`h-12 rounded-lg border-2 transition-all relative flex items-center justify-center ${
                        selectedColor === color.value ? 'border-gray-900 scale-105' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    >
                      {selectedColor === color.value && <Check className="w-5 h-5 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Picker */}
              <div className="space-y-4">
                <Label className="text-sm font-semibold">Typographie</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {FONTS.map((font) => (
                    <button
                      key={font.value}
                      onClick={() => setSelectedFont(font.value)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        selectedFont === font.value 
                          ? 'border-gray-900 bg-gray-50' 
                          : 'border-gray-100 hover:border-gray-200'
                      }`}
                      style={{ fontFamily: font.value }}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{font.name}</span>
                        {selectedFont === font.value && <Check className="w-4 h-4 text-gray-900" />}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Le renard brun rapide saute par-dessus le chien paresseux.</p>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preview Card */}
          <Card className="bg-gray-50 border-dashed border-2">
            <CardHeader>
              <CardTitle className="text-sm text-gray-500 uppercase tracking-wider">Aperçu en direct</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-6 bg-white rounded-xl shadow-sm space-y-4" style={{ fontFamily: selectedFont }}>
                <h4 className="text-2xl font-bold" style={{ color: selectedColor }}>Titre de démonstration</h4>
                <p className="text-gray-600">
                  Ceci est un aperçu de la façon dont votre texte et vos couleurs apparaîtront sur votre page de profil. 
                  ZIN s'adapte à votre style professionnel.
                </p>
                <div className="flex gap-2">
                  <Badge style={{ backgroundColor: selectedColor }}>Badge</Badge>
                  <div className="h-2 flex-1 rounded-full bg-gray-100 overflow-hidden">
                    <div className="h-full" style={{ width: '65%', backgroundColor: selectedColor }} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Badge({ children, style }: { children: React.ReactNode, style?: React.CSSProperties }) {
  return (
    <span 
      className="px-2.5 py-0.5 rounded-full text-xs font-semibold text-white"
      style={style}
    >
      {children}
    </span>
  );
}
