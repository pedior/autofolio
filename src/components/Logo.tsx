import React from 'react';

interface LogoProps {
    className?: string;
    iconClassName?: string;
    withText?: boolean;
    lightMode?: boolean;
}

export const Logo = ({ className = "", iconClassName = "w-8 h-8", withText = true, lightMode = false }: LogoProps) => {
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <svg
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={iconClassName}
            >
                <defs>
                    <linearGradient id="logoGradient" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FB923C" /> {/* Orange-400 */}
                        <stop offset="100%" stopColor="#EA580C" /> {/* Orange-600 */}
                    </linearGradient>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="2" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                </defs>

                {/* Fond*/}
                <rect width="40" height="40" rx="12" fill="url(#logoGradient)" />

                {/**/}
                <g transform="translate(8, 8) scale(0.6)">
                    {/* Lignes de connexion */}
                    <path d="M20 0 L5 30 L35 30 L20 0 Z" fill="white" fillOpacity="0.1" />

                    {/* Circuit */}
                    <path
                        d="M20 4 L10 24 H30 L20 4"
                        stroke="white"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M15 16 H25"
                        stroke="white"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                    />

                    {/* Nodes */}
                    <circle cx="20" cy="4" r="3" fill="white" />
                    <circle cx="10" cy="24" r="3" fill="white" />
                    <circle cx="30" cy="24" r="3" fill="white" />
                </g>
            </svg>

            {withText && (
                <span className={`font-bold text-xl tracking-tight ${lightMode ? 'text-white' : 'text-foreground'}`}>
                    Auto<span className="text-primary">folio</span>
                </span>
            )}
        </div>
    );
};

export default Logo;
