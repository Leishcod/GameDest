"use client";

import React from "react";

interface TrickArtworkProps {
  cardId: string;
  className?: string;
}

/**
 * Ilustraciones vectoriales originales para todas las cartas TRUCO
 * (estándar, ENTORNO, ULTIMATE y APOYO) coherentes con sus efectos en tablero.
 */
export function TrickArtwork({
  cardId,
  className = "h-full w-full",
}: TrickArtworkProps) {
  const ink = "#0b0916";

  const renderArt = (): React.ReactNode => {
    switch (cardId) {
      // === TRUCOS ESTÁNDAR ===
      case "chispa_precisa":
        return (
          <g>
            <circle cx="50" cy="50" r="34" fill="#0ea5e9" opacity="0.18" />
            <path d="M18 32 L44 42 L34 56 L66 66 L54 80 L84 86" fill="none" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M78 16 L50 38 L66 50 L32 72 L18 84" fill="none" stroke="#fde047" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case "adrenalina":
        return (
          <g>
            <circle cx="50" cy="56" r="34" fill="#f59e0b" opacity="0.2" />
            <rect x="40" y="14" width="20" height="11" rx="3" fill="#fde68a" stroke={ink} strokeWidth="3.2" />
            <path d="M35 25 H65 L78 64 C80 78 68 88 50 88 C32 88 20 78 22 64 Z" fill="#f59e0b" stroke={ink} strokeWidth="3.5" />
            <path d="M30 56 H70 L74 68 C74 77 63 83 50 83 C37 83 26 77 26 68 Z" fill="#fef08a" />
            <circle cx="43" cy="65" r="4.5" fill="#ffffff" />
            <circle cx="58" cy="73" r="3.2" fill="#ffffff" />
          </g>
        );

      case "pulso":
        return (
          <g>
            <circle cx="50" cy="50" r="36" fill="#10b981" opacity="0.25" />
            <circle cx="50" cy="50" r="24" fill="#34d399" opacity="0.45" />
            <polygon points="50,14 59,41 86,50 59,59 50,86 41,59 14,50 41,41" fill="#a7f3d0" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="50" cy="50" r="7" fill="#ffffff" />
          </g>
        );

      case "sobrecarga":
        return (
          <g>
            <circle cx="50" cy="50" r="36" fill="#6366f1" opacity="0.2" />
            <path d="M50 18 A32 32 0 0 1 80 42" fill="none" stroke="#38bdf8" strokeWidth="7.5" strokeLinecap="round" />
            <polygon points="84,26 88,50 66,44" fill="#38bdf8" />
            <path d="M50 82 A32 32 0 0 1 20 58" fill="none" stroke="#c084fc" strokeWidth="7.5" strokeLinecap="round" />
            <polygon points="16,74 12,50 34,56" fill="#c084fc" />
          </g>
        );

      case "descarga":
        return (
          <g>
            <circle cx="50" cy="52" r="34" fill="#f59e0b" opacity="0.2" />
            <polygon points="58,10 24,56 46,56 34,92 78,44 54,44" fill="#fde047" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
          </g>
        );

      case "meteoro":
        return (
          <g>
            <path d="M88 12 L38 48 L58 68 L94 20 Z" fill="#fb923c" opacity="0.9" />
            <path d="M78 16 L46 46 L58 58 L84 24 Z" fill="#fde047" />
            <circle cx="42" cy="64" r="24" fill="#dc2626" stroke={ink} strokeWidth="3.5" />
            <circle cx="36" cy="58" r="8" fill="#f97316" />
            <circle cx="50" cy="72" r="5.5" fill="#fbbf24" />
          </g>
        );

      case "trampolin":
        return (
          <g>
            <path d="M50 14 L50 38 M38 26 L50 14 L62 26" fill="none" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M36 86 L64 76 L36 66 L64 56" fill="none" stroke="#cbd5e1" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="14" y="46" width="72" height="13" rx="6.5" fill="#06b6d4" stroke={ink} strokeWidth="3.2" />
            <rect x="24" y="49" width="52" height="4" rx="2" fill="#bae6fd" />
          </g>
        );

      case "hierrizar":
        return (
          <g>
            <circle cx="50" cy="50" r="36" fill="#e2e8f0" opacity="0.22" />
            <circle cx="50" cy="50" r="27" fill="#cbd5e1" stroke={ink} strokeWidth="3.5" />
            <circle cx="41" cy="40" r="9" fill="#ffffff" opacity="0.9" />
            <path d="M28 58 Q50 75 72 56" fill="none" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
            <polygon points="80,16 83,24 91,27 83,30 80,38 77,30 69,27 77,24" fill="#ffffff" />
          </g>
        );

      case "furtivador":
        return (
          <g>
            <circle cx="36" cy="58" r="20" fill="#94a3b8" stroke={ink} strokeWidth="3" />
            <circle cx="64" cy="56" r="18" fill="#cbd5e1" stroke={ink} strokeWidth="3" />
            <circle cx="50" cy="42" r="22" fill="#e2e8f0" stroke={ink} strokeWidth="3" />
            <path d="M22 80 H78 M66 70 L78 80 L66 90" fill="none" stroke="#c084fc" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      // === ENTORNOS ===
      case "env_grieta_sismica":
        return (
          <g>
            <rect x="14" y="18" width="72" height="64" rx="12" fill="#5c402d" stroke={ink} strokeWidth="3.4" />
            <path d="M52 18 L42 42 L60 56 L46 82" fill="none" stroke="#1f140d" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M42 42 L20 52 M60 56 L80 62" fill="none" stroke="#1f140d" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );

      case "env_santuario":
        return (
          <g>
            <rect x="14" y="18" width="72" height="64" rx="12" fill="#e2e8f0" stroke={ink} strokeWidth="3.4" />
            <line x1="50" y1="18" x2="50" y2="82" stroke="#94a3b8" strokeWidth="2" />
            <line x1="14" y1="50" x2="86" y2="50" stroke="#94a3b8" strokeWidth="2" />
            <ellipse cx="50" cy="64" rx="26" ry="11" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" />
            <ellipse cx="50" cy="63" rx="16" ry="5" fill="#bae6fd" />
          </g>
        );

      case "env_niebla":
        return (
          <g>
            <circle cx="34" cy="56" r="20" fill="#64748b" opacity="0.9" />
            <circle cx="66" cy="58" r="19" fill="#94a3b8" opacity="0.9" />
            <circle cx="50" cy="44" r="22" fill="#cbd5e1" opacity="0.85" />
            <ellipse cx="50" cy="68" rx="34" ry="10" fill="#475569" opacity="0.8" />
          </g>
        );

      case "env_nucleo_carga":
        return (
          <g>
            {[26, 50, 74].map((x) => (
              <g key={x}>
                <rect x={x - 7} y="16" width="14" height="68" rx="4" fill="#475569" stroke={ink} strokeWidth="2.8" />
                <rect x={x - 9} y="32" width="18" height="6" rx="2" fill="#fbbf24" />
                <rect x={x - 9} y="60" width="18" height="6" rx="2" fill="#fbbf24" />
              </g>
            ))}
            <path d="M22 48 L42 42 L54 54 L78 46" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );

      case "env_espinas":
        return (
          <g>
            <path d="M16 78 C30 56 44 44 84 22" fill="none" stroke="#4d7c0f" strokeWidth="7" strokeLinecap="round" />
            <path d="M18 30 C42 46 60 58 84 78" fill="none" stroke="#3f6212" strokeWidth="6" strokeLinecap="round" />
            <polygon points="34,54 24,38 44,46" fill="#be123c" stroke={ink} strokeWidth="2" />
            <polygon points="62,40 76,34 66,52" fill="#be123c" stroke={ink} strokeWidth="2" />
            <polygon points="48,66 36,78 56,74" fill="#be123c" stroke={ink} strokeWidth="2" />
          </g>
        );

      // === ULTIMATES & APOYO ===
      case "ult_cataclismo":
        return (
          <g>
            <circle cx="50" cy="50" r="34" fill="#be123c" opacity="0.3" />
            <circle cx="50" cy="50" r="22" fill="#f43f5e" stroke={ink} strokeWidth="3.5" />
            <path d="M20 50 H80 M50 20 V80" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
          </g>
        );

      case "ult_protocolo":
        return (
          <g>
            {/* Gran cruz verde + de fondo */}
            <path
              d="M40 12 H60 V40 H88 V60 H60 V88 H40 V60 H12 V40 H40 Z"
              fill="#22c55e"
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
              opacity="0.92"
            />
            {/* Figura del Dron protagonista en primer plano */}
            <ellipse cx="22" cy="54" rx="10" ry="5" fill="#38bdf8" stroke={ink} strokeWidth="2.6" />
            <ellipse cx="78" cy="54" rx="10" ry="5" fill="#38bdf8" stroke={ink} strokeWidth="2.6" />
            <line x1="50" y1="22" x2="50" y2="33" stroke={ink} strokeWidth="3" />
            <circle cx="50" cy="19" r="5" fill="#22d3ee" stroke={ink} strokeWidth="2.4" />
            <circle cx="50" cy="54" r="22" fill="#f1f5f9" stroke={ink} strokeWidth="3.2" />
            <circle cx="50" cy="56" r="11" fill="#0f172a" stroke={ink} strokeWidth="2.6" />
            <circle cx="50" cy="56" r="6" fill="#38bdf8" />
            <circle cx="52.5" cy="53.5" r="2.2" fill="#e0f2fe" />
          </g>
        );

      case "ult_juicio":
        return (
          <g>
            {/* Martillo de juicio (mazo judicial épico) */}
            <circle cx="50" cy="50" r="36" fill="#8b5cf6" opacity="0.22" />
            <g transform="rotate(-32 50 50)">
              {/* Mango */}
              <rect x="45" y="42" width="10" height="46" rx="4" fill="#b45309" stroke={ink} strokeWidth="3" />
              {/* Cabeza del martillo */}
              <rect x="20" y="18" width="60" height="26" rx="6" fill="#c084fc" stroke={ink} strokeWidth="3.4" />
              <rect x="16" y="15" width="11" height="32" rx="4" fill="#fbbf24" stroke={ink} strokeWidth="2.8" />
              <rect x="73" y="15" width="11" height="32" rx="4" fill="#fbbf24" stroke={ink} strokeWidth="2.8" />
              <rect x="34" y="24" width="32" height="5" rx="2.5" fill="#f5d0fe" opacity="0.7" />
            </g>
          </g>
        );

      case "ult_invierno":
        return (
          <g>
            {/* Copo de nieve cristalino detallado */}
            <circle cx="50" cy="50" r="36" fill="#38bdf8" opacity="0.18" />
            <g stroke="#bae6fd" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <g key={deg} transform={`rotate(${deg} 50 50)`}>
                  <line x1="50" y1="50" x2="50" y2="12" />
                  <polyline points="42,24 50,18 58,24" fill="none" />
                  <polyline points="44,35 50,30 56,35" fill="none" />
                </g>
              ))}
            </g>
            <polygon
              points="50,38 60,44 60,56 50,62 40,56 40,44"
              fill="#e0f2fe"
              stroke="#0284c7"
              strokeWidth="2.6"
            />
            <circle cx="50" cy="50" r="4" fill="#38bdf8" />
          </g>
        );

      case "ult_infinito":
        return (
          <g>
            {/* Símbolo de Infinito limpio sin hexágono */}
            <circle cx="50" cy="50" r="34" fill="#f59e0b" opacity="0.18" />
            <path
              d="M24 50 C24 34 40 34 50 50 C60 66 76 66 76 50 C76 34 60 34 50 50 C40 66 24 66 24 50 Z"
              fill="none"
              stroke="#0b0916"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M24 50 C24 34 40 34 50 50 C60 66 76 66 76 50 C76 34 60 34 50 50 C40 66 24 66 24 50 Z"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            <path
              d="M24 50 C24 34 40 34 50 50 C60 66 76 66 76 50 C76 34 60 34 50 50 C40 66 24 66 24 50 Z"
              fill="none"
              stroke="#fef08a"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        );

      case "apoyo_tactical_reserve":
      default:
        return (
          <g>
            <rect x="22" y="26" width="32" height="44" rx="6" transform="rotate(-12 38 48)" fill="#6366f1" stroke={ink} strokeWidth="3" />
            <rect x="44" y="24" width="32" height="44" rx="6" transform="rotate(10 60 46)" fill="#38bdf8" stroke={ink} strokeWidth="3" />
            <polygon points="56,36 38,60 50,60 44,84 68,54 54,54" fill="#fde047" stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {renderArt()}
    </svg>
  );
}
