import React from 'react';
import { LayoutDashboard, BookOpen, User, Sparkles, LogOut, Search, ArrowLeft, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { auth } from '@/src/lib/firebase';
import { signOut } from 'firebase/auth';
import { useAuth } from '@/src/lib/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const { profile } = useAuth();
  const themeColor = profile?.themeColor || '#2563eb';
  const themeFont = profile?.themeFont || 'Inter, sans-serif';

  const navItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'courses', label: 'Formations', icon: BookOpen },
    { id: 'ngos', label: 'Associations & ONG', icon: Building2 },
    { id: 'ai', label: 'Assistant IA', icon: Sparkles },
    { id: 'search', label: 'Recherche IA', icon: Search },
    { id: 'profile', label: 'Profil', icon: User },
  ];

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] text-[#1A1A1A]" style={{ fontFamily: themeFont }}>
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="relative w-10 h-10 flex items-center justify-center rounded-xl shadow-inner overflow-hidden" style={{ backgroundColor: themeColor }}>
              <BookOpen className="w-6 h-6 text-white" />
              <div className="absolute top-0 right-0 w-3 h-3 bg-white opacity-20 transform rotate-45 translate-x-1 -translate-y-1" />
            </div>
            <h1 className="text-2xl font-bold tracking-tighter" style={{ color: themeColor }}>
              ZIN
            </h1>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.id
                  ? 'bg-opacity-10'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
              }`}
              style={{ 
                backgroundColor: activeTab === item.id ? `${themeColor}1A` : undefined,
                color: activeTab === item.id ? themeColor : undefined
              }}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 px-3 py-2">
            <Avatar className="w-8 h-8">
              <AvatarImage src={profile?.photoURL} className="object-cover" />
              <AvatarFallback>{profile?.firstName[0]}{profile?.lastName[0]}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{profile?.firstName} {profile?.lastName}</p>
              <p className="text-xs text-gray-500 truncate">{profile?.email}</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="w-full justify-start gap-3 mt-2 text-gray-500 hover:text-red-600 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            {activeTab !== 'dashboard' && (
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setActiveTab('dashboard')}
                className="hover:bg-gray-100 rounded-full"
                title="Retour au tableau de bord"
              >
                <ArrowLeft className="w-5 h-5" style={{ color: themeColor }} />
              </Button>
            )}
            <div className="flex flex-col">
              <h2 className="text-xl font-bold text-gray-900">
                {navItems.find(i => i.id === activeTab)?.label}
              </h2>
              <p className="text-xs text-gray-500">
                {activeTab === 'dashboard' ? `Ravi de vous revoir, ${profile?.firstName} !` : 'Votre espace de réussite professionnelle'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setActiveTab('ai')}
            >
              Besoin d'aide ?
            </Button>
            <Button 
              size="sm"
              onClick={() => setActiveTab('courses')}
            >
              Nouveau cours
            </Button>
          </div>
        </header>
        
        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
