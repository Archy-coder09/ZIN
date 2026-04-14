import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Star, Users, PlayCircle, Loader2, AlertCircle } from "lucide-react";
import { motion } from "motion/react";
import { db, auth, handleFirestoreError, OperationType } from "@/src/lib/firebase";
import { useAuth } from "@/src/lib/AuthContext";
import { collection, addDoc } from "firebase/firestore";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function CourseCatalog() {
  const { profile } = useAuth();
  const themeColor = profile?.themeColor || '#2563eb';
  const [enrolling, setEnrolling] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tous");

  const enrollInCourse = async (course: any) => {
    if (!auth.currentUser) return;
    
    setEnrolling(course.id);
    setError(null);
    try {
      await addDoc(collection(db, 'progress'), {
        userId: auth.currentUser.uid,
        courseId: course.id,
        courseTitle: course.title,
        status: 'not_started',
        progress: 0,
        goals: [],
        reminders: true,
        lastUpdated: new Date().toISOString()
      });
      window.open(course.url, '_blank');
    } catch (err: any) {
      console.error(err);
      try {
        const parsed = JSON.parse(err.message);
        setError(`Erreur d'inscription: ${parsed.error || "Vérifiez vos permissions."}`);
      } catch {
        setError("Impossible de s'inscrire. Veuillez réessayer.");
      }
    } finally {
      setEnrolling(null);
    }
  };
  const courses = [
    {
      id: 1,
      title: "Alison",
      instructor: "Plateforme Mondiale",
      rating: 4.8,
      students: 20000,
      duration: "Variable",
      category: "Tous les cours",
      image: "https://picsum.photos/seed/alison/400/250",
      price: "Gratuit",
      url: "https://alison.com"
    },
    {
      id: 2,
      title: "Atingi",
      instructor: "GIZ",
      rating: 4.7,
      students: 5000,
      duration: "Variable",
      category: "Numérique",
      image: "https://picsum.photos/seed/atingi/400/250",
      price: "Gratuit",
      url: "https://www.atingi.org/"
    },
    {
      id: 3,
      title: "Bioforce",
      instructor: "Institut Bioforce",
      rating: 4.9,
      students: 1200,
      duration: "Variable",
      category: "Humanitaire",
      image: "https://picsum.photos/seed/bioforce/400/250",
      price: "Gratuit",
      url: "https://www.bioforce.org/"
    },
    {
      id: 4,
      title: "CISCO Network Academy",
      instructor: "Cisco",
      rating: 4.9,
      students: 15000,
      duration: "Variable",
      category: "Numérique",
      image: "https://picsum.photos/seed/cisco/400/250",
      price: "Gratuit",
      url: "https://www.netacad.com/"
    },
    {
      id: 5,
      title: "Coursera",
      instructor: "Universités Partenaires",
      rating: 4.8,
      students: 50000,
      duration: "Variable",
      category: "Tous les cours",
      image: "https://picsum.photos/seed/coursera/400/250",
      price: "Gratuit",
      url: "https://www.coursera.org/"
    },
    {
      id: 6,
      title: "Cursa",
      instructor: "Cursa App",
      rating: 4.6,
      students: 8000,
      duration: "Variable",
      category: "Tous les cours",
      image: "https://picsum.photos/seed/cursa/400/250",
      price: "Gratuit",
      url: "https://cursa.app/fr"
    },
    {
      id: 7,
      title: "DisasterReady",
      instructor: "Cornerstone OnDemand",
      rating: 4.7,
      students: 3000,
      duration: "Variable",
      category: "Tous les cours",
      image: "https://picsum.photos/seed/disaster/400/250",
      price: "Gratuit",
      url: "https://fr.disasterready.org/"
    },
    {
      id: 8,
      title: "Elvify",
      instructor: "Elvify Team",
      rating: 4.5,
      students: 500,
      duration: "Variable",
      category: "Humanitaire",
      image: "https://picsum.photos/seed/elvify/400/250",
      price: "Gratuit",
      url: "https://elvify.com"
    },
    {
      id: 9,
      title: "FAO",
      instructor: "FAO Academy",
      rating: 4.8,
      students: 4000,
      duration: "Variable",
      category: "Numérique",
      image: "https://picsum.photos/seed/fao/400/250",
      price: "Gratuit",
      url: "https://elearning.fao.org/"
    },
    {
      id: 10,
      title: "Fun MOOC",
      instructor: "Universités Françaises",
      rating: 4.7,
      students: 12000,
      duration: "Variable",
      category: "Tous les cours",
      image: "https://picsum.photos/seed/funmooc/400/250",
      price: "Gratuit",
      url: "http://www.fun-mooc.fr/fr/"
    },
    {
      id: 11,
      title: "Google Ateliers Numériques",
      instructor: "Google",
      rating: 4.9,
      students: 25000,
      duration: "Variable",
      category: "Numérique",
      image: "https://picsum.photos/seed/google/400/250",
      price: "Gratuit",
      url: "https://grow.google/intl/fr_fr/"
    },
    {
      id: 12,
      title: "HLA",
      instructor: "Humanitarian Leadership Academy",
      rating: 4.8,
      students: 2000,
      duration: "Variable",
      category: "Humanitaire",
      image: "https://picsum.photos/seed/hla/400/250",
      price: "Gratuit",
      url: "https://www.humanitarianleadershipacademy.org/"
    },
    {
      id: 13,
      title: "HP Life",
      instructor: "HP Foundation",
      rating: 4.7,
      students: 6000,
      duration: "Variable",
      category: "Numérique",
      image: "https://picsum.photos/seed/hplife/400/250",
      price: "Gratuit",
      url: "https://www.life-global.org/"
    },
    {
      id: 14,
      title: "Humanitarian U",
      instructor: "Humanitarian U Team",
      rating: 4.6,
      students: 1500,
      duration: "Variable",
      category: "Humanitaire",
      image: "https://picsum.photos/seed/humanitarianu/400/250",
      price: "Gratuit",
      url: "https://humanitarianu.org/"
    },
    {
      id: 15,
      title: "ITCILO",
      instructor: "OIT",
      rating: 4.8,
      students: 3500,
      duration: "Variable",
      category: "Tous les cours",
      image: "https://picsum.photos/seed/itcilo/400/250",
      price: "Gratuit",
      url: "https://www.itcilo.org/fr"
    },
    {
      id: 16,
      title: "MTN Skills Academy",
      instructor: "MTN",
      rating: 4.5,
      students: 4500,
      duration: "Variable",
      category: "Numérique",
      image: "https://picsum.photos/seed/mtn/400/250",
      price: "Gratuit",
      url: "https://skillsacademy.mtn.com/fr"
    },
    {
      id: 17,
      title: "OIM E-campus",
      instructor: "OIM",
      rating: 4.7,
      students: 2500,
      duration: "Variable",
      category: "Migration",
      image: "https://picsum.photos/seed/oim/400/250",
      price: "Gratuit",
      url: "https://www.ecampus.iom.int/"
    },
    {
      id: 18,
      title: "UNHCR",
      instructor: "HCR",
      rating: 4.8,
      students: 1800,
      duration: "Variable",
      category: "Humanitaire",
      image: "https://picsum.photos/seed/unhcr/400/250",
      price: "Gratuit",
      url: "https://help.unhcr.org/"
    },
    {
      id: 19,
      title: "Unicef Agora",
      instructor: "UNICEF",
      rating: 4.9,
      students: 7000,
      duration: "Variable",
      category: "Enfance",
      image: "https://picsum.photos/seed/unicef/400/250",
      price: "Gratuit",
      url: "https://agora.unicef.org/"
    },
    {
      id: 20,
      title: "Unicongo",
      instructor: "Unicongo / ITCILO",
      rating: 4.6,
      students: 1000,
      duration: "Variable",
      category: "Tous les cours",
      image: "https://picsum.photos/seed/unicongo/400/250",
      price: "Gratuit",
      url: "https://ecampusunicongo.itcilo.org/"
    },
    {
      id: 21,
      title: "WHO Campus",
      instructor: "OMS",
      rating: 4.9,
      students: 9000,
      duration: "Variable",
      category: "Santé",
      image: "https://picsum.photos/seed/who/400/250",
      price: "Gratuit",
      url: "https://whoacademy.org/"
    },
    {
      id: 22,
      title: "World English Institute",
      instructor: "WEI",
      rating: 4.7,
      students: 5500,
      duration: "Variable",
      category: "Anglais",
      image: "https://picsum.photos/seed/english/400/250",
      price: "Gratuit",
      url: "https://www.world-english-institute.org/"
    },
    {
      id: 23,
      title: "My Mooc",
      instructor: "My Mooc Team",
      rating: 4.8,
      students: 15000,
      duration: "Variable",
      category: "Tous les cours",
      image: "https://picsum.photos/seed/mymooc/400/250",
      price: "Gratuit",
      url: "https://www.my-mooc.com/fr/"
    },
    {
      id: 24,
      title: "Université Laval",
      instructor: "U. Laval",
      rating: 4.8,
      students: 4000,
      duration: "Variable",
      category: "Tous les cours",
      image: "https://picsum.photos/seed/laval/400/250",
      price: "Gratuit",
      url: "https://www.ulaval.ca/etudes/mooc"
    }
  ];

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         course.instructor.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "Tous" || course.category === selectedCategory || (selectedCategory === "Tous les cours" && course.category === "Tous les cours");
    
    // Special handling for "Tous les cours" category in the data vs "Tous" filter
    const isAllFilter = selectedCategory === "Tous";
    const categoryMatch = isAllFilter || course.category === selectedCategory;

    return matchesSearch && categoryMatch;
  });

  return (
    <div className="space-y-8">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Erreur</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            placeholder="Rechercher une plateforme ou formation..." 
            className="pl-10" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto">
          {["Tous", "Numérique", "Humanitaire", "Santé", "Anglais", "Migration", "Enfance", "Tous les cours"].map((cat) => (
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
        {filteredCourses.length > 0 ? (
          filteredCourses.map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="overflow-hidden group hover:shadow-lg transition-all border-gray-200 h-full flex flex-col">
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge 
                      className={course.price === "Gratuit" ? "bg-green-500" : ""}
                      style={course.price !== "Gratuit" ? { backgroundColor: themeColor } : {}}
                    >
                      {course.price}
                    </Badge>
                  </div>
                </div>
                <CardHeader className="p-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: themeColor }}>{course.category}</span>
                    <div className="flex items-center gap-1 text-xs font-medium text-gray-500">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      {course.rating}
                    </div>
                  </div>
                  <CardTitle className="text-lg line-clamp-1">{course.title}</CardTitle>
                  <CardDescription className="text-sm">Par {course.instructor}</CardDescription>
                </CardHeader>
                <CardContent className="px-4 py-0 pb-4 flex-1">
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {course.students} élèves
                    </div>
                    <div className="flex items-center gap-1">
                      <PlayCircle className="w-3 h-3" />
                      {course.duration}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button 
                    className="w-full gap-2" 
                    disabled={enrolling === course.id}
                    onClick={() => enrollInCourse(course)}
                    style={{ backgroundColor: themeColor }}
                  >
                    {enrolling === course.id ? <Loader2 className="animate-spin w-4 h-4" /> : "S'inscrire & Accéder"}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center space-y-4">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <div>
              <p className="text-xl font-bold">Aucun résultat trouvé</p>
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
