import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Award, Shield, Star, Users, CheckCircle2 } from "lucide-react";

interface Certification {
  id: string;
  badge_type: string;
  badge_name: string;
  description: string | null;
  issued_at: string;
  verification_url: string | null;
  is_active: boolean;
}

interface CertificationBadgesProps {
  certifications: Certification[];
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
}

const badgeConfig: Record<string, {
  icon: typeof Award;
  gradient: string;
  bgColor: string;
  borderColor: string;
}> = {
  verified_expert: {
    icon: Shield,
    gradient: "from-emerald-500 to-teal-600",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/30",
  },
  n8n_certified: {
    icon: Award,
    gradient: "from-primary to-orange-500",
    bgColor: "bg-primary/10",
    borderColor: "border-primary/30",
  },
  top_contributor: {
    icon: Star,
    gradient: "from-amber-500 to-yellow-500",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
  },
  community_leader: {
    icon: Users,
    gradient: "from-purple-500 to-indigo-600",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
  },
};

const sizeClasses = {
  sm: {
    container: "gap-1",
    badge: "h-6 px-2 text-xs",
    icon: "w-3 h-3",
    iconOnly: "w-6 h-6",
  },
  md: {
    container: "gap-2",
    badge: "h-8 px-3 text-sm",
    icon: "w-4 h-4",
    iconOnly: "w-8 h-8",
  },
  lg: {
    container: "gap-3",
    badge: "h-10 px-4 text-base",
    icon: "w-5 h-5",
    iconOnly: "w-10 h-10",
  },
};

export function CertificationBadges({
  certifications,
  size = 'md',
  showLabels = true
}: CertificationBadgesProps) {
  const activeCertifications = certifications.filter(c => c.is_active);

  if (activeCertifications.length === 0) return null;

  const sizes = sizeClasses[size];

  return (
    <TooltipProvider>
      <div className={`flex flex-wrap items-center ${sizes.container}`}>
        {activeCertifications.map((cert) => {
          const config = badgeConfig[cert.badge_type] || badgeConfig.verified_expert;
          const Icon = config.icon;

          const BadgeContent = showLabels ? (
            <Badge
              variant="outline"
              className={`${sizes.badge} ${config.bgColor} ${config.borderColor} font-medium cursor-pointer transition-all hover:scale-105`}
            >
              <Icon className={`${sizes.icon} mr-1.5`} />
              {cert.badge_name}
              <CheckCircle2 className={`${sizes.icon} ml-1.5 text-emerald-500`} />
            </Badge>
          ) : (
            <div
              className={`${sizes.iconOnly} rounded-full ${config.bgColor} ${config.borderColor} border flex items-center justify-center cursor-pointer transition-all hover:scale-110`}
            >
              <Icon className={sizes.icon} />
            </div>
          );

          return (
            <Tooltip key={cert.id}>
              <TooltipTrigger asChild>
                {cert.verification_url ? (
                  <a
                    href={cert.verification_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex"
                  >
                    {BadgeContent}
                  </a>
                ) : (
                  <span className="inline-flex">{BadgeContent}</span>
                )}
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <div className="space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <Icon className="w-4 h-4" />
                    {cert.badge_name}
                  </p>
                  {cert.description && (
                    <p className="text-xs text-muted-foreground">{cert.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Obtenu le {new Date(cert.issued_at).toLocaleDateString('fr-FR')}
                  </p>
                  {cert.verification_url && (
                    <p className="text-xs text-primary">Cliquez pour vérifier</p>
                  )}
                </div>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}

export function VerifiedBadge({ className = '' }: { className?: string }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className={`inline-flex items-center gap-1 text-emerald-600 ${className}`}>
            <Shield className="w-4 h-4" />
            <CheckCircle2 className="w-3 h-3" />
          </span>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-medium">Expert vérifié</p>
          <p className="text-xs text-muted-foreground">Compétences vérifiées par Autofolio</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
