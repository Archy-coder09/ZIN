import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, Award, TrendingUp, Sparkles, Quote } from "lucide-react";
import { motion } from "motion/react";
import TrainingTracker from "./TrainingTracker";
import Calendar from "./Calendar";
import { useAuth } from "@/src/lib/AuthContext";

const ENCOURAGEMENTS = [
  "Chaque pas vers la connaissance est un pas vers le succès.",
  "Le succès n'est pas final, l'échec n'est pas fatal : c'est le courage de continuer qui compte.",
  "L'éducation est l'arme la plus puissante pour changer le monde.",
  "Croyez en vous et en tout ce que vous êtes. Sachez qu'il y a quelque chose en vous qui est plus grand que n'importe quel obstacle.",
  "Le seul endroit où le succès vient avant le travail, c'est dans le dictionnaire.",
  "Votre avenir est créé par ce que vous faites aujourd'hui, pas demain.",
  "La persévérance est la clé de toutes les réussites.",
  "Apprendre, c'est s'ouvrir les portes d'un avenir meilleur."
];

export default function Dashboard() {
  const { profile } = useAuth();
  const themeColor = profile?.themeColor || '#2563eb';
  const quote = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];

  const stats = [
    { label: "Cours en cours", value: "3", icon: BookOpen, color: themeColor, bg: `${themeColor}1A` },
    { label: "Heures apprises", value: "24h", icon: Clock, color: "#ea580c", bg: "#fff7ed" },
    { label: "Certifications", value: "5", icon: Award, color: "#9333ea", bg: "#faf5ff" },
    { label: "Score de progression", value: "85%", icon: TrendingUp, color: "#16a34a", bg: "#f0fdf4" },
  ];

  return (
    <div className="space-y-12">
      {/* Welcome Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
      >
        <div className="space-y-1">
          <h3 className="text-3xl font-bold tracking-tight">
            Bienvenue, <span style={{ color: themeColor }}>{profile?.firstName}</span> ! 👋
          </h3>
          <p className="text-gray-500 font-medium">Prêt pour une nouvelle session d'apprentissage ?</p>
        </div>
        <Card className="bg-opacity-5 border-none shadow-sm flex-1 max-w-md" style={{ backgroundColor: `${themeColor}0D` }}>
          <CardContent className="p-4 flex items-start gap-3 italic text-sm text-gray-600">
            <Quote className="w-5 h-5 shrink-0 opacity-20" style={{ color: themeColor }} />
            <p>"{quote}"</p>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card>
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="p-3 rounded-xl" style={{ backgroundColor: stat.bg, color: stat.color }}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <TrainingTracker />
        </div>

        <div className="lg:col-span-1">
          <Calendar themeColor={themeColor} />
        </div>
      </div>
    </div>
  );
}
