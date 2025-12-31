import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Check, Palette, Type, Save } from 'lucide-react';
import { themes, themeCategories, getThemeById, Theme } from '@/config/themes';
import { fonts, fontCategories, getFontById, Font } from '@/config/fonts';
import { cn } from '@/lib/utils';

interface AppearanceTabProps {
  profileId: string | undefined;
  currentTheme: string;
  currentFont: string;
  onUpdate: () => void;
}

export function AppearanceTab({ profileId, currentTheme, currentFont, onUpdate }: AppearanceTabProps) {
  const { user } = useAuth();
  const [selectedTheme, setSelectedTheme] = useState(currentTheme || 'default');
  const [selectedFont, setSelectedFont] = useState(currentFont || 'inter');
  const [activeThemeCategory, setActiveThemeCategory] = useState<string>('classic');
  const [activeFontCategory, setActiveFontCategory] = useState<string>('sans');
  const [isLoading, setIsLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setSelectedTheme(currentTheme || 'default');
    setSelectedFont(currentFont || 'inter');
  }, [currentTheme, currentFont]);

  useEffect(() => {
    setHasChanges(selectedTheme !== currentTheme || selectedFont !== currentFont);
  }, [selectedTheme, selectedFont, currentTheme, currentFont]);

  const handleSave = async () => {
    if (!user) return;

    setIsLoading(true);

    const { error } = await supabase
      .from('profiles')
      .update({
        theme: selectedTheme,
        font: selectedFont,
      })
      .eq('user_id', user.id);

    if (error) {
      toast.error('Sauvegarde impossible', { description: 'Veuillez réessayer.' });
    } else {
      toast.success('Apparence mise à jour', { description: 'Votre thème et police ont été enregistrés.' });
      onUpdate();
    }

    setIsLoading(false);
  };

  const filteredThemes = themes.filter(t => t.category === activeThemeCategory);
  const filteredFonts = fonts.filter(f => f.category === activeFontCategory);

  const renderThemePreview = (theme: Theme) => {
    return (
      <div
        className={cn(
          "relative rounded-lg overflow-hidden cursor-pointer transition-all duration-200 border-2",
          selectedTheme === theme.id
            ? "border-primary ring-2 ring-primary ring-offset-2"
            : "border-border hover:border-primary/50"
        )}
        onClick={() => setSelectedTheme(theme.id)}
      >
        <div
          className="p-3 h-24"
          style={{ backgroundColor: `hsl(${theme.colors.background})` }}
        >
          <div
            className="h-2 w-12 rounded mb-2"
            style={{ backgroundColor: `hsl(${theme.colors.primary})` }}
          />
          <div
            className="h-1.5 w-16 rounded mb-1"
            style={{ backgroundColor: `hsl(${theme.colors.foreground})`, opacity: 0.8 }}
          />
          <div
            className="h-1.5 w-10 rounded"
            style={{ backgroundColor: `hsl(${theme.colors.mutedForeground})`, opacity: 0.5 }}
          />
          <div
            className="absolute bottom-2 right-2 w-6 h-6 rounded"
            style={{ backgroundColor: `hsl(${theme.colors.secondary})` }}
          />
        </div>
        {selectedTheme === theme.id && (
          <div className="absolute top-1 right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
            <Check className="w-3 h-3 text-primary-foreground" />
          </div>
        )}
        <div
          className="px-2 py-1.5 text-xs font-medium truncate text-center"
          style={{
            backgroundColor: `hsl(${theme.colors.card})`,
            color: `hsl(${theme.colors.cardForeground})`
          }}
        >
          {theme.name}
        </div>
      </div>
    );
  };

  const renderFontPreview = (font: Font) => {
    // Charger la police 
    const linkId = `font-preview-${font.id}`;
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${font.googleFont}&display=swap`;
      document.head.appendChild(link);
    }

    return (
      <div
        className={cn(
          "relative rounded-lg overflow-hidden cursor-pointer transition-all duration-200 border-2 p-4",
          selectedFont === font.id
            ? "border-primary ring-2 ring-primary ring-offset-2 bg-primary/5"
            : "border-border hover:border-primary/50 bg-card"
        )}
        onClick={() => setSelectedFont(font.id)}
      >
        <div
          className="text-2xl font-semibold mb-1"
          style={{ fontFamily: font.family }}
        >
          Aa
        </div>
        <div
          className="text-sm font-medium"
          style={{ fontFamily: font.family }}
        >
          {font.name}
        </div>
        <div
          className="text-xs text-muted-foreground mt-1"
          style={{ fontFamily: font.family }}
        >
          Expert n8n
        </div>
        {selectedFont === font.id && (
          <div className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
            <Check className="w-3 h-3 text-primary-foreground" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold">Apparence</h2>
          <p className="text-muted-foreground">Personnalisez le style de votre portfolio</p>
        </div>
        {hasChanges && (
          <Button onClick={handleSave} disabled={isLoading} className="gap-2">
            <Save className="w-4 h-4" />
            {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
          </Button>
        )}
      </div>

      {/* Thèmes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            Thème ({themes.length} disponibles)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Catégories */}
          <div className="flex flex-wrap gap-2">
            {themeCategories.map((category) => (
              <Button
                key={category.id}
                variant={activeThemeCategory === category.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveThemeCategory(category.id)}
              >
                {category.name}
              </Button>
            ))}
          </div>

          {/* Grille de thèmes */}
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {filteredThemes.map((theme) => (
              <div key={theme.id}>
                {renderThemePreview(theme)}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Polices */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Type className="w-5 h-5 text-primary" />
            Police ({fonts.length} disponibles)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Catégories */}
          <div className="flex flex-wrap gap-2">
            {fontCategories.map((category) => (
              <Button
                key={category.id}
                variant={activeFontCategory === category.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFontCategory(category.id)}
              >
                {category.name}
              </Button>
            ))}
          </div>

          {/* Grille de polices */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredFonts.map((font) => (
              <div key={font.id}>
                {renderFontPreview(font)}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Prévisualisation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Prévisualisation</CardTitle>
        </CardHeader>
        <CardContent>
          <PreviewBox theme={getThemeById(selectedTheme)} font={getFontById(selectedFont)} />
        </CardContent>
      </Card>

      {hasChanges && (
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isLoading} size="lg" className="gap-2">
            <Save className="w-4 h-4" />
            {isLoading ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
          </Button>
        </div>
      )}
    </div>
  );
}

function PreviewBox({ theme, font }: { theme: Theme; font: Font }) {

  const linkId = `font-preview-main-${font.id}`;
  if (!document.getElementById(linkId)) {
    const link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${font.googleFont}&display=swap`;
    document.head.appendChild(link);
  }

  return (
    <div
      className="rounded-lg overflow-hidden border"
      style={{
        backgroundColor: `hsl(${theme.colors.background})`,
        fontFamily: font.family,
      }}
    >
      {/* Header */}
      <div
        className="p-4 border-b flex items-center justify-between"
        style={{ borderColor: `hsl(${theme.colors.border})` }}
      >
        <div
          className="font-bold text-lg"
          style={{ color: `hsl(${theme.colors.foreground})` }}
        >
          Mon Portfolio
        </div>
        <div
          className="px-3 py-1 rounded-full text-sm font-medium"
          style={{
            backgroundColor: `hsl(${theme.colors.primary})`,
            color: `hsl(${theme.colors.primaryForeground})`
          }}
        >
          Contact
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <div
            className="w-16 h-16 rounded-full"
            style={{ backgroundColor: `hsl(${theme.colors.secondary})` }}
          />
          <div>
            <div
              className="font-bold text-xl"
              style={{ color: `hsl(${theme.colors.foreground})` }}
            >
              votre-nom & prénom
            </div>
            <div
              className="text-sm"
              style={{ color: `hsl(${theme.colors.mutedForeground})` }}
            >
              Expert n8n & Automatisation
            </div>
          </div>
        </div>

        <div
          className="p-4 rounded-lg mb-4"
          style={{ backgroundColor: `hsl(${theme.colors.secondary})` }}
        >
          <div
            className="font-semibold mb-2"
            style={{ color: `hsl(${theme.colors.secondaryForeground})` }}
          >
            Mes workflows
          </div>
          <div className="flex gap-2">
            <div
              className="px-2 py-1 rounded text-xs"
              style={{
                backgroundColor: `hsl(${theme.colors.primary})`,
                color: `hsl(${theme.colors.primaryForeground})`
              }}
            >
              Automatisation
            </div>
            <div
              className="px-2 py-1 rounded text-xs"
              style={{
                backgroundColor: `hsl(${theme.colors.accent})`,
                color: `hsl(${theme.colors.accentForeground})`
              }}
            >
              Intégration
            </div>
          </div>
        </div>

        <div
          className="text-sm"
          style={{ color: `hsl(${theme.colors.mutedForeground})` }}
        >
          Thème : {theme.name} • Police : {font.name}
        </div>
      </div>
    </div>
  );
}