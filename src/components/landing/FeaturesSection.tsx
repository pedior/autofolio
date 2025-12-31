import { useState } from 'react';
import { Palette, CheckCircle, BarChart3, Eye, Download, Percent, Monitor, Smartphone, Tablet } from 'lucide-react';
import { ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const features = [
  {
    id: 1,
    title: 'Thèmes personnalisables',
    icon: Palette,
  },
  {
    id: 2,
    title: 'Vérification workflows',
    icon: CheckCircle,
  },
  {
    id: 3,
    title: 'Suivi des vues & contacts',
    icon: BarChart3,
  },
];

export default function FeaturesSection() {
  const [activeTab, setActiveTab] = useState(1);

  return (
    <section id="fonctionnalites" className="py-20 px-4">
      <div className="container mx-auto max-w-5xl">
        {/* Title */}
        <h2 className="text-2xl md:text-3xl font-display font-bold text-center mb-12">
          3 principales fonctionnalités
        </h2>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {features.map((feature) => (
            <button
              key={feature.id}
              onClick={() => setActiveTab(feature.id)}
              className={`flex items-center gap-3 px-6 py-4 rounded-xl border-2 transition-all duration-300 ${activeTab === feature.id
                ? 'border-primary bg-primary/5 shadow-lg'
                : 'border-border bg-background hover:border-primary/30'
                }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${activeTab === feature.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-primary/20 text-primary'
                }`}>
                {feature.id}
              </div>
              <span className={`text-sm font-medium ${activeTab === feature.id ? 'text-primary' : 'text-muted-foreground'
                }`}>
                {feature.title}
              </span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="bg-muted/30 rounded-3xl p-8 md:p-12 border border-border">
          {activeTab === 1 && <ThemesContent />}
          {activeTab === 2 && <VerificationContent />}
          {activeTab === 3 && <AnalyticsContent />}
        </div>
      </div>
    </section>
  );
}

function ThemesContent() {
  return (
    <div className="space-y-6">
      <p className="text-center text-base md:text-lg px-4">
        Personnalise ton portfolio avec{' '}
        <span className="text-primary font-semibold">plus de 45 thèmes</span> et{' '}
        <span className="text-primary font-semibold">plus de 25 polices</span> pour un style vraiment unique.
      </p>

      {/* Mobile */}
      <div className="block md:hidden">
        <div className="flex gap-4 overflow-x-auto pb-4 px-4 snap-x snap-mandatory scrollbar-hide">
          <ThemeCard
            variant="orange"
            name="Thomas Leroy"
            role="Expert automatisation"
            location="Bordeaux, France"
          />
          <ThemeCard
            variant="blue"
            name="Sophie Durand"
            role="Développeuse"
            location="Paris, France"
          />
          <ThemeCard
            variant="purple"
            name="Marie Lambert"
            role="Automatrice"
            location="Toulouse, France"
          />
        </div>
        <div className="flex justify-center gap-8 mt-4">
          <div className="text-lg font-bold">
            <span className="text-primary">+ 45</span>{' '}
            <span className="text-foreground">Thèmes</span>
          </div>
          <div className="text-lg font-bold">
            <span className="text-primary">+ 25</span>{' '}
            <span className="text-foreground">Polices</span>
          </div>
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden md:block relative min-h-[420px]">
        <div className="relative w-full max-w-4xl mx-auto h-[380px]">

          {/* Card 1 - Dark theme */}
          <div className="absolute left-0 top-12 w-52 bg-slate-900 rounded-2xl p-4 shadow-2xl transform -rotate-6 z-10 overflow-hidden">
            <div className="text-[10px] text-slate-400 mb-3 text-center">Mes workflows les plus marquants</div>
            <div className="flex flex-col items-center mb-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-600 to-orange-700 mb-2" />
              <div className="text-white font-semibold text-sm">Alex Martin</div>
              <div className="flex items-center gap-1 text-[10px] text-emerald-400">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                Expert automation
              </div>
              <div className="text-[10px] text-slate-400 mt-1">📍 Lyon, France</div>
            </div>
            <button className="w-full bg-primary text-primary-foreground text-[10px] py-1.5 rounded-lg mb-3">
              Télécharger mon CV
            </button>
            <div className="text-[9px] text-slate-300 mb-2 line-clamp-2">
              Automatiseur passionné par le DevOps et la création de workflows...
            </div>
            <div className="flex flex-wrap gap-1 mb-3">
              <span className="px-1.5 py-0.5 bg-primary/20 text-primary text-[8px] rounded">Automation</span>
              <span className="px-1.5 py-0.5 bg-slate-700 text-slate-300 text-[8px] rounded">Make</span>
            </div>
            <div className="flex gap-2 justify-center">
              <div className="w-6 h-6 rounded-full bg-slate-700" />
              <div className="w-6 h-6 rounded-full bg-blue-600" />
              <div className="w-6 h-6 rounded-full bg-pink-600" />
            </div>
          </div>

          {/* Card 2 - Blue theme */}
          <div className="absolute left-[15%] top-6 w-52 bg-gradient-to-b from-blue-50 to-white rounded-2xl p-4 shadow-2xl transform -rotate-3 z-20 border border-blue-100 overflow-hidden">
            <div className="text-[10px] text-blue-600 mb-3 text-center font-medium">Mes workflows les plus marquants</div>
            <div className="flex flex-col items-center mb-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 mb-2" />
              <div className="text-slate-800 font-semibold text-sm">Sophie Durand</div>
              <div className="flex items-center gap-1 text-[10px] text-blue-600">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                Développeuse
              </div>
              <div className="text-[10px] text-slate-500 mt-1">📍 Paris, France</div>
            </div>
            <button className="w-full bg-blue-500 text-white text-[10px] py-1.5 rounded-lg mb-3">
              Télécharger mon CV
            </button>
            <div className="text-[9px] text-slate-600 mb-2 line-clamp-2">
              Spécialiste automatisation avec 5 ans d'expérience...
            </div>
            <div className="flex flex-wrap gap-1">
              <span className="px-1.5 py-0.5 bg-blue-100 text-blue-600 text-[8px] rounded">Automation</span>
              <span className="px-1.5 py-0.5 bg-blue-100 text-blue-600 text-[8px] rounded">Zapier</span>
            </div>
          </div>

          {/* Card 3 - White/Orange theme (center, front) */}
          <div className="absolute left-1/2 transform -translate-x-1/2 top-0 w-52 bg-white rounded-2xl p-4 shadow-2xl z-30 border border-border overflow-hidden">
            <div className="text-[10px] text-primary mb-3 text-center font-medium">Mes workflows les plus marquants</div>
            <div className="flex flex-col items-center mb-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-orange-500 mb-2" />
              <div className="text-foreground font-semibold text-sm">Thomas Leroy</div>
              <div className="flex items-center gap-1 text-[10px] text-primary">
                <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                Expert automatisation
              </div>
              <div className="text-[10px] text-muted-foreground mt-1">📍 Bordeaux, France</div>
            </div>
            <button className="w-full bg-primary text-primary-foreground text-[10px] py-1.5 rounded-lg mb-3">
              Télécharger mon CV
            </button>
            <div className="text-[9px] text-muted-foreground mb-2 line-clamp-2">
              Développeur full-stack passionné par le DevOps et la création d'outils...
            </div>
            <div className="flex flex-wrap gap-1 mb-3">
              <span className="px-1.5 py-0.5 bg-primary/10 text-primary text-[8px] rounded">Automation</span>
              <span className="px-1.5 py-0.5 bg-muted text-muted-foreground text-[8px] rounded">Make</span>
            </div>
            <div className="flex gap-2 justify-center">
              <div className="w-6 h-6 rounded-full bg-slate-800" />
              <div className="w-6 h-6 rounded-full bg-blue-600" />
              <div className="w-6 h-6 rounded-full bg-pink-500" />
            </div>
          </div>

          {/* Card 4 - Purple theme */}
          <div className="absolute right-[15%] top-6 w-52 bg-gradient-to-b from-purple-50 to-white rounded-2xl p-4 shadow-2xl transform rotate-3 z-20 border border-purple-100 overflow-hidden">
            <div className="text-[10px] text-purple-600 mb-3 text-center font-medium">Mes workflows les plus marquants</div>
            <div className="flex flex-col items-center mb-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-violet-600 mb-2" />
              <div className="text-slate-800 font-semibold text-sm">Marie Lambert</div>
              <div className="flex items-center gap-1 text-[10px] text-purple-600">
                <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                Automatrice
              </div>
              <div className="text-[10px] text-slate-500 mt-1">📍 Toulouse, France</div>
            </div>
            <button className="w-full bg-purple-500 text-white text-[10px] py-1.5 rounded-lg mb-3">
              Télécharger mon CV
            </button>
            <div className="text-[9px] text-slate-600 mb-2 line-clamp-2">
              Consultante automation et intégration d'outils...
            </div>
            <div className="flex flex-wrap gap-1">
              <span className="px-1.5 py-0.5 bg-purple-100 text-purple-600 text-[8px] rounded">Automation</span>
              <span className="px-1.5 py-0.5 bg-purple-100 text-purple-600 text-[8px] rounded">API</span>
            </div>
          </div>

          {/* Card 5 - Dark minimal theme */}
          <div className="absolute right-0 top-12 w-52 bg-slate-800 rounded-2xl p-4 shadow-2xl transform rotate-6 z-10 overflow-hidden">
            <div className="text-[10px] text-slate-400 mb-3 text-center">Mes workflows les plus marquants</div>
            <div className="flex gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex-shrink-0" />
              <div>
                <div className="text-white font-semibold text-sm">Lucas Bernard</div>
                <div className="text-[10px] text-slate-400">📍 Nantes, France</div>
              </div>
            </div>
            <div className="bg-slate-700/50 rounded-lg p-2 mb-2">
              <div className="text-[9px] text-white font-medium mb-1">Fitness Tracker Mobile</div>
              <div className="text-[8px] text-slate-400 line-clamp-2">
                Application mobile de suivi d'activité physique...
              </div>
            </div>
            <div className="text-[9px] text-slate-400 mb-2">Mes Expériences</div>
            <div className="flex items-center gap-2 bg-slate-700/30 rounded-lg p-1.5">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-green-600" />
              <div>
                <div className="text-[8px] text-white">Software Engineer</div>
                <div className="text-[7px] text-slate-400">Google</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ThemeCard({ variant, name, role, location }: { variant: 'orange' | 'blue' | 'purple'; name: string; role: string; location: string }) {
  const styles = {
    orange: {
      bg: 'bg-white border-border',
      text: 'text-primary',
      avatar: 'from-primary to-orange-500',
      button: 'bg-primary text-primary-foreground',
      badge: 'bg-primary/10 text-primary',
    },
    blue: {
      bg: 'bg-gradient-to-b from-blue-50 to-white border-blue-100',
      text: 'text-blue-600',
      avatar: 'from-blue-400 to-indigo-600',
      button: 'bg-blue-500 text-white',
      badge: 'bg-blue-100 text-blue-600',
    },
    purple: {
      bg: 'bg-gradient-to-b from-purple-50 to-white border-purple-100',
      text: 'text-purple-600',
      avatar: 'from-purple-400 to-violet-600',
      button: 'bg-purple-500 text-white',
      badge: 'bg-purple-100 text-purple-600',
    },
  };

  const s = styles[variant];

  return (
    <div className={`flex-shrink-0 w-48 ${s.bg} rounded-2xl p-4 shadow-lg border snap-center`}>
      <div className={`text-[10px] ${s.text} mb-3 text-center font-medium`}>Mes workflows les plus marquants</div>
      <div className="flex flex-col items-center mb-3">
        <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${s.avatar} mb-2`} />
        <div className="text-foreground font-semibold text-sm">{name}</div>
        <div className={`flex items-center gap-1 text-[10px] ${s.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${variant === 'orange' ? 'bg-primary' : variant === 'blue' ? 'bg-blue-500' : 'bg-purple-500'}`} />
          {role}
        </div>
        <div className="text-[10px] text-muted-foreground mt-1">📍 {location}</div>
      </div>
      <button className={`w-full ${s.button} text-[10px] py-1.5 rounded-lg mb-3`}>
        Télécharger mon CV
      </button>
      <div className="flex flex-wrap gap-1">
        <span className={`px-1.5 py-0.5 ${s.badge} text-[8px] rounded`}>Automation</span>
        <span className={`px-1.5 py-0.5 ${s.badge} text-[8px] rounded`}>Make</span>
      </div>
    </div>
  );
}

function VerificationContent() {
  return (
    <div className="space-y-8">
      <p className="text-center text-lg">
        Obtiens des <span className="text-primary font-semibold">badges de vérification</span> grâce à l'analyse de tes
        workflows, pour prouver leur <span className="text-primary font-semibold">validité</span> et leur{' '}
        <span className="text-primary font-semibold">fiabilité</span> aux recruteurs.
        <span className="text-primary font-semibold">fiabilité</span> aux recruteurs.
      </p>

      <div className="flex flex-col items-center gap-6">
        {/* Verification badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-emerald-500">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">vérifié</span>
          </div>
          <span className="px-3 py-1 bg-foreground text-background rounded-full text-sm font-medium">
            Par Autofolio
          </span>
        </div>

        {/* workflow card */}
        <div className="w-full max-w-2xl bg-background rounded-2xl p-6 border border-border shadow-lg">
          <div className="flex gap-6">
            <div className="w-32 h-24 bg-primary/10 rounded-xl flex items-center justify-center">
              <div className="w-12 h-12 rounded-lg bg-primary/20" />
            </div>
            <div className="flex-1 space-y-3">
              <div className="h-4 w-3/4 bg-primary/20 rounded" />
              <div className="h-3 w-full bg-muted rounded" />
              <div className="h-3 w-2/3 bg-muted rounded" />
              <div className="flex gap-2 mt-4">
                <div className="h-6 w-16 bg-primary/10 rounded" />
                <div className="h-6 w-16 bg-primary/10 rounded" />
                <div className="h-6 w-16 bg-primary/10 rounded" />
              </div>
            </div>
          </div>

          {/* Footer badge */}
          <div className="flex justify-end items-center gap-3 mt-6 pt-4 border-t border-border">
            <span className="px-3 py-1 border border-border rounded-full text-sm">
              par autofolion8n.netlify.app
            </span>
            <div className="flex items-center gap-1 text-primary text-sm">
              <CheckCircle className="w-4 h-4" />
              <span>Certifié</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnalyticsContent() {
  const [selectedPeriod, setSelectedPeriod] = useState<'7' | '15' | '30'>('7');

  const chartData = {
    '7': [
      { date: '05', fullDate: '05 décembre 2025', downloads: 34, views: 42, desktop: 22, mobile: 9, tablet: 11, trend: 60 },
      { date: '06', fullDate: '06 décembre 2025', downloads: 28, views: 38, desktop: 20, mobile: 10, tablet: 8, trend: 55 },
      { date: '07', fullDate: '07 décembre 2025', downloads: 12, views: 18, desktop: 8, mobile: 6, tablet: 4, trend: 75 },
      { date: '08', fullDate: '08 décembre 2025', downloads: 45, views: 62, desktop: 35, mobile: 15, tablet: 12, trend: 50 },
      { date: '09', fullDate: '09 décembre 2025', downloads: 52, views: 78, desktop: 42, mobile: 20, tablet: 16, trend: 35 },
      { date: '10', fullDate: '10 décembre 2025', downloads: 38, views: 55, desktop: 30, mobile: 14, tablet: 11, trend: 45 },
      { date: '11', fullDate: '11 décembre 2025', downloads: 15, views: 22, desktop: 12, mobile: 6, tablet: 4, trend: 70 },
    ],
    '15': [
      { date: '27/11', fullDate: '27 novembre 2025', downloads: 42, views: 58, desktop: 32, mobile: 14, tablet: 12, trend: 55 },
      { date: '28/11', fullDate: '28 novembre 2025', downloads: 35, views: 48, desktop: 26, mobile: 12, tablet: 10, trend: 58 },
      { date: '29/11', fullDate: '29 novembre 2025', downloads: 55, views: 72, desktop: 40, mobile: 18, tablet: 14, trend: 48 },
      { date: '30/11', fullDate: '30 novembre 2025', downloads: 48, views: 65, desktop: 36, mobile: 16, tablet: 13, trend: 52 },
      { date: '01/12', fullDate: '01 décembre 2025', downloads: 38, views: 48, desktop: 26, mobile: 12, tablet: 10, trend: 62 },
      { date: '02/12', fullDate: '02 décembre 2025', downloads: 52, views: 70, desktop: 38, mobile: 18, tablet: 14, trend: 45 },
      { date: '03/12', fullDate: '03 décembre 2025', downloads: 68, views: 95, desktop: 52, mobile: 25, tablet: 18, trend: 35 },
      { date: '04/12', fullDate: '04 décembre 2025', downloads: 45, views: 60, desktop: 32, mobile: 16, tablet: 12, trend: 55 },
      { date: '05/12', fullDate: '05 décembre 2025', downloads: 48, views: 65, desktop: 36, mobile: 16, tablet: 13, trend: 52 },
      { date: '06/12', fullDate: '06 décembre 2025', downloads: 58, views: 78, desktop: 42, mobile: 20, tablet: 16, trend: 42 },
      { date: '07/12', fullDate: '07 décembre 2025', downloads: 32, views: 42, desktop: 22, mobile: 12, tablet: 8, trend: 65 },
      { date: '08/12', fullDate: '08 décembre 2025', downloads: 72, views: 98, desktop: 55, mobile: 25, tablet: 18, trend: 30 },
      { date: '09/12', fullDate: '09 décembre 2025', downloads: 65, views: 88, desktop: 48, mobile: 22, tablet: 18, trend: 38 },
      { date: '10/12', fullDate: '10 décembre 2025', downloads: 42, views: 58, desktop: 32, mobile: 14, tablet: 12, trend: 55 },
      { date: '11/12', fullDate: '11 décembre 2025', downloads: 58, views: 82, desktop: 45, mobile: 22, tablet: 15, trend: 42 },
    ],
    '30': [
      { date: '12/11', fullDate: '12 novembre 2025', downloads: 45, views: 62, desktop: 35, mobile: 15, tablet: 12, trend: 50 },
      { date: '13/11', fullDate: '13 novembre 2025', downloads: 52, views: 70, desktop: 38, mobile: 18, tablet: 14, trend: 45 },
      { date: '14/11', fullDate: '14 novembre 2025', downloads: 38, views: 52, desktop: 28, mobile: 14, tablet: 10, trend: 55 },
      { date: '15/11', fullDate: '15 novembre 2025', downloads: 65, views: 88, desktop: 48, mobile: 22, tablet: 18, trend: 38 },
      { date: '16/11', fullDate: '16 novembre 2025', downloads: 72, views: 98, desktop: 55, mobile: 25, tablet: 18, trend: 32 },
      { date: '17/11', fullDate: '17 novembre 2025', downloads: 48, views: 65, desktop: 36, mobile: 16, tablet: 13, trend: 48 },
      { date: '18/11', fullDate: '18 novembre 2025', downloads: 55, views: 75, desktop: 42, mobile: 18, tablet: 15, trend: 42 },
      { date: '19/11', fullDate: '19 novembre 2025', downloads: 42, views: 58, desktop: 32, mobile: 14, tablet: 12, trend: 55 },
      { date: '20/11', fullDate: '20 novembre 2025', downloads: 68, views: 92, desktop: 52, mobile: 22, tablet: 18, trend: 35 },
      { date: '21/11', fullDate: '21 novembre 2025', downloads: 35, views: 48, desktop: 26, mobile: 12, tablet: 10, trend: 62 },
      { date: '22/11', fullDate: '22 novembre 2025', downloads: 58, views: 78, desktop: 42, mobile: 20, tablet: 16, trend: 42 },
      { date: '23/11', fullDate: '23 novembre 2025', downloads: 75, views: 102, desktop: 58, mobile: 25, tablet: 19, trend: 30 },
      { date: '24/11', fullDate: '24 novembre 2025', downloads: 62, views: 85, desktop: 48, mobile: 20, tablet: 17, trend: 38 },
      { date: '25/11', fullDate: '25 novembre 2025', downloads: 48, views: 65, desktop: 36, mobile: 16, tablet: 13, trend: 48 },
      { date: '26/11', fullDate: '26 novembre 2025', downloads: 82, views: 112, desktop: 65, mobile: 28, tablet: 19, trend: 25 },
      { date: '27/11', fullDate: '27 novembre 2025', downloads: 55, views: 75, desktop: 42, mobile: 18, tablet: 15, trend: 45 },
      { date: '28/11', fullDate: '28 novembre 2025', downloads: 45, views: 62, desktop: 35, mobile: 15, tablet: 12, trend: 52 },
      { date: '29/11', fullDate: '29 novembre 2025', downloads: 68, views: 92, desktop: 52, mobile: 22, tablet: 18, trend: 35 },
      { date: '30/11', fullDate: '30 novembre 2025', downloads: 72, views: 98, desktop: 55, mobile: 25, tablet: 18, trend: 32 },
      { date: '01/12', fullDate: '01 décembre 2025', downloads: 52, views: 70, desktop: 38, mobile: 18, tablet: 14, trend: 45 },
      { date: '02/12', fullDate: '02 décembre 2025', downloads: 65, views: 88, desktop: 48, mobile: 22, tablet: 18, trend: 38 },
      { date: '03/12', fullDate: '03 décembre 2025', downloads: 78, views: 105, desktop: 60, mobile: 25, tablet: 20, trend: 28 },
      { date: '04/12', fullDate: '04 décembre 2025', downloads: 55, views: 75, desktop: 42, mobile: 18, tablet: 15, trend: 45 },
      { date: '05/12', fullDate: '05 décembre 2025', downloads: 62, views: 85, desktop: 48, mobile: 20, tablet: 17, trend: 40 },
      { date: '06/12', fullDate: '06 décembre 2025', downloads: 85, views: 115, desktop: 65, mobile: 28, tablet: 22, trend: 22 },
      { date: '07/12', fullDate: '07 décembre 2025', downloads: 42, views: 58, desktop: 32, mobile: 14, tablet: 12, trend: 55 },
      { date: '08/12', fullDate: '08 décembre 2025', downloads: 72, views: 98, desktop: 55, mobile: 25, tablet: 18, trend: 32 },
      { date: '09/12', fullDate: '09 décembre 2025', downloads: 68, views: 92, desktop: 52, mobile: 22, tablet: 18, trend: 35 },
      { date: '10/12', fullDate: '10 décembre 2025', downloads: 55, views: 75, desktop: 42, mobile: 18, tablet: 15, trend: 45 },
      { date: '11/12', fullDate: '11 décembre 2025', downloads: 48, views: 65, desktop: 36, mobile: 16, tablet: 13, trend: 50 },
    ],
  };

  const data = chartData[selectedPeriod];

  const totalViews = data.reduce((sum, item) => sum + item.views, 0);
  const totalDownloads = data.reduce((sum, item) => sum + item.downloads, 0);
  const conversionRate = totalViews > 0 ? (totalDownloads / totalViews) * 100 : 0;

  const stats = {
    views: totalViews,
    downloads: totalDownloads,
    conversion: conversionRate
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-background border border-border rounded-xl p-4 shadow-xl min-w-[180px]">
          <div className="font-semibold text-foreground mb-3">{item.fullDate}</div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground text-sm">CV téléchargé</span>
              <span className="text-primary font-bold">{item.downloads}</span>
            </div>
            <div className="border-t border-border pt-2">
              <div className="flex justify-between items-center mb-1">
                <span className="text-foreground font-medium text-sm">VUES</span>
                <span className="font-bold">{item.views}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Monitor className="w-3 h-3" /> Ordinateur
                </span>
                <span>{item.desktop}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Smartphone className="w-3 h-3" /> Téléphone
                </span>
                <span>{item.mobile}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Tablet className="w-3 h-3" /> Tablette
                </span>
                <span>{item.tablet}</span>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <p className="text-center text-base md:text-lg px-4">
        Tu pourras voir le <span className="text-primary font-semibold">nombre de vues</span> sur ton portfolio ainsi que le{' '}
        <span className="text-primary font-semibold">nombre de téléchargements</span> de ton CV par jour, semaine et mois.
      </p>

      <div className="flex flex-col items-center gap-6">
        {/* Period selector */}
        <div className="flex items-center gap-2">
          {(['30', '15', '7'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-4 py-1.5 rounded-full text-sm transition-all duration-300 ${selectedPeriod === period
                ? 'bg-primary text-primary-foreground font-medium'
                : 'border border-border hover:bg-muted cursor-pointer'
                }`}
            >
              {period} jours
            </button>
          ))}
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-3xl">
          <div className="bg-background rounded-xl p-5 border border-border transition-all duration-300 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <Eye className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <div className="text-primary text-sm">Vues</div>
              <div className="text-3xl font-bold text-foreground">{stats.views.toLocaleString()}</div>
            </div>
          </div>
          <div className="bg-background rounded-xl p-5 border border-border transition-all duration-300 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <Download className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <div className="text-primary text-sm">CV téléchargés</div>
              <div className="text-3xl font-bold text-foreground">{stats.downloads.toLocaleString()}</div>
            </div>
          </div>
          <div className="bg-background rounded-xl p-5 border border-border transition-all duration-300 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <Percent className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <div className="text-primary text-sm">Ratio de téléchargement</div>
              <div className="text-3xl font-bold text-foreground">{stats.conversion.toFixed(1)}%</div>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="w-full max-w-3xl bg-background rounded-2xl p-6 border border-border">
          <div className="text-sm font-medium mb-4 text-foreground">Statistiques des vues et téléchargements de ton CV</div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                <Bar
                  dataKey="downloads"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                />
                <Line
                  type="monotone"
                  dataKey="views"
                  stroke="hsl(var(--foreground))"
                  strokeWidth={2.5}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
