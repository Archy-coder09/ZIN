import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Users, Briefcase, Loader2, AlertCircle, Building2, Globe, Heart } from "lucide-react";
import { motion } from "motion/react";
import { db, auth } from "@/src/lib/firebase";
import { useAuth } from "@/src/lib/AuthContext";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { useState, useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface NGO {
  id: string;
  name: string;
  description: string;
  location: string;
  category: string;
  image: string;
  website: string;
  opportunities: string[];
}

const CONGO_NGOS: NGO[] = [
  {
    id: "croix-rouge",
    name: "Croix-Rouge Congolaise",
    description: "Organisation humanitaire majeure intervenant dans la santé, les secours d'urgence et le développement communautaire au Congo.",
    location: "Brazzaville & National",
    category: "Humanitaire / Santé",
    image: "https://picsum.photos/seed/redcross/400/250",
    website: "https://www.ifrc.org/fr/node/4462",
    opportunities: ["Secourisme", "Assistance Sociale", "Logistique"]
  },
  {
    id: "renatura",
    name: "Renatura Congo",
    description: "Association dédiée à la protection de la biodiversité marine, notamment les tortues marines, et au développement durable.",
    location: "Pointe-Noire",
    category: "Environnement",
    image: "https://picsum.photos/seed/renatura/400/250",
    website: "https://www.renatura.org",
    opportunities: ["Protection Faune", "Éducation Environnementale", "Recherche"]
  },
  {
    id: "afjc",
    name: "AFJC (Assoc. des Femmes Juristes du Congo)",
    description: "Promotion et protection des droits des femmes et des enfants en République du Congo.",
    location: "Brazzaville",
    category: "Droits Humains",
    image: "https://picsum.photos/seed/afjc/400/250",
    website: "#",
    opportunities: ["Assistance Juridique", "Sensibilisation", "Plaiodoyer"]
  },
  {
    id: "azur-dev",
    name: "Azur Développement",
    description: "ONG travaillant sur les droits des femmes, la santé, et l'accès aux technologies de l'information.",
    location: "Brazzaville / Pointe-Noire",
    category: "Développement Social",
    image: "https://picsum.photos/seed/azur/400/250",
    website: "https://www.azurdev.org",
    opportunities: ["Formation Numérique", "Gestion de Projet", "Communication"]
  },
  {
    id: "fjec",
    name: "FJEC (Forum des Jeunes Entreprises du Congo)",
    description: "Accompagnement des jeunes entrepreneurs et promotion de l'auto-emploi en République du Congo.",
    location: "National",
    category: "Entreprenariat",
    image: "https://picsum.photos/seed/fjec/400/250",
    website: "#",
    opportunities: ["Mentorat", "Gestion Administrative", "Marketing"]
  },
  {
    id: "essor",
    name: "ESSOR Congo",
    description: "Appui au développement local, formation professionnelle et insertion des jeunes.",
    location: "Brazzaville",
    category: "Éducation / Emploi",
    image: "https://picsum.photos/seed/essor/400/250",
    website: "https://www.essor-ong.org",
    opportunities: ["Formation Pro", "Orientation", "Suivi Social"]
  }
];

export default function NGOList() {
  const { profile } = useAuth();
  const themeColor = profile?.themeColor || '#2563eb';
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tous");
  const [joining, setJoining] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [appliedNgos, setAppliedNgos] = useState<string[]>([]);

  useEffect(() => {
    const fetchApplications = async () => {
      if (!auth.currentUser) return;
      try {
        const q = query(
          collection(db, 'ngo_applications'),
          where('userId', '==', auth.currentUser.uid)
        );
        const snapshot = await getDocs(q);
        const ids = snapshot.docs.map(doc => doc.data().ngoId);
        setAppliedNgos(ids);
      } catch (err) {
        console.error("Error fetching applications:", err);
      }
    };
    fetchApplications();
  }, []);

  const joinNGO = async (ngo: NGO) => {
    if (!auth.currentUser) return;
    setJoining(ngo.id);
    setError(null);
    setSuccess(null);

    try {
      await addDoc(collection(db, 'ngo_applications'), {
        userId: auth.currentUser.uid,
        ngoId: ngo.id,
        ngoName: ngo.name,
        status: 'pending',
        appliedAt: new Date().toISOString()
      });
      setSuccess(`Votre demande pour rejoindre ${ngo.name} a été envoyée avec succès !`);
      setAppliedNgos(prev => [...prev, ngo.id]);
    } catch (err: any) {
      console.error(err);
      setError("Impossible d'envoyer votre demande. Veuillez réessayer.");
    } finally {
      setJoining(null);
    }
  };

  const categories = ["Tous", ...Array.from(new Set(CONGO_NGOS.map(ngo => ngo.category.split(' / ')[0])))];

  const filteredNGOs = CONGO_NGOS.filter(ngo => {
    const matchesSearch = ngo.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         ngo.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "Tous" || ngo.category.includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">Associations & ONG au Congo</h2>
        <p className="text-gray-500">
          Découvrez des opportunités de bénévolat et de stages pour acquérir une expérience professionnelle concrète en République du Congo.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Erreur</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="bg-green-50 border-green-200 text-green-800">
          <Heart className="h-4 w-4 text-green-600" />
          <AlertTitle>Succès</AlertTitle>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            placeholder="Rechercher une association..." 
            className="pl-10" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto">
          {categories.map((cat) => (
            <Badge 
              key={cat} 
              variant="outline" 
              onClick={() => setSelectedCategory(cat)}
              className={`cursor-pointer transition-colors px-4 py-1 whitespace-nowrap ${selectedCategory === cat ? 'ring-2 ring-offset-2' : ''}`}
              style={{ 
                borderColor: themeColor,
                color: selectedCategory === cat ? 'white' : themeColor,
                backgroundColor: selectedCategory === cat ? themeColor : `${themeColor}0D`,
                boxShadow: selectedCategory === cat ? `0 0 0 2px white, 0 0 0 4px ${themeColor}` : 'none'
              }}
            >
              {cat}
            </Badge>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredNGOs.length > 0 ? (
          filteredNGOs.map((ngo, i) => (
            <motion.div
              key={ngo.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="overflow-hidden group hover:shadow-lg transition-all border-gray-200 h-full flex flex-col">
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={ngo.image}
                    alt={ngo.name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-white/90 text-gray-900 backdrop-blur-sm border-none">
                      {ngo.category}
                    </Badge>
                  </div>
                </div>
                <CardHeader className="p-4">
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                    <MapPin className="w-3 h-3" />
                    {ngo.location}
                  </div>
                  <CardTitle className="text-lg line-clamp-1">{ngo.name}</CardTitle>
                  <CardDescription className="text-sm line-clamp-2 mt-2">
                    {ngo.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-4 py-0 pb-4 flex-1">
                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Opportunités :</p>
                    <div className="flex flex-wrap gap-1">
                      {ngo.opportunities.map(opp => (
                        <Badge key={opp} variant="secondary" className="text-[10px] px-2 py-0">
                          {opp}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0 gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1 text-xs"
                    onClick={() => window.open(ngo.website, '_blank')}
                    disabled={ngo.website === "#"}
                  >
                    <Globe className="w-3 h-3 mr-2" />
                    Site Web
                  </Button>
                  <Button 
                    className="flex-1 text-xs gap-2" 
                    disabled={joining === ngo.id || appliedNgos.includes(ngo.id)}
                    onClick={() => joinNGO(ngo)}
                    style={{ backgroundColor: themeColor }}
                  >
                    {joining === ngo.id ? (
                      <Loader2 className="animate-spin w-3 h-3" />
                    ) : appliedNgos.includes(ngo.id) ? (
                      "Déjà postulé"
                    ) : (
                      <>
                        <Users className="w-3 h-3" />
                        Rejoindre
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center space-y-4">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
              <Building2 className="w-8 h-8 text-gray-400" />
            </div>
            <div>
              <p className="text-xl font-bold">Aucune organisation trouvée</p>
              <p className="text-gray-500">Essayez de modifier vos filtres ou votre recherche.</p>
            </div>
            <Button variant="outline" onClick={() => { setSearchQuery(""); setSelectedCategory("Tous"); }}>
              Réinitialiser les filtres
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
