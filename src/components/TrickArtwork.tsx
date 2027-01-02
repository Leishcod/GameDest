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
            <circle cx="50" cy="50" r="34" fill="#f59e0b" opacity="0.2" />
            {/* Frasco rectangular tipo píldora lleno al 90% de líquido dorado brillante, girado 45° a la derecha */}
            <g transform="rotate(45 50 50)">
              {/* Tapón superior */}
              <rect x="42" y="10" width="16" height="8" rx="3" fill="#94a3b8" stroke={ink} strokeWidth="2.8" />
              {/* Cuerpo del frasco tipo píldora */}
              <rect x="33" y="17" width="34" height="68" rx="17" fill="#1e1b2e" stroke={ink} strokeWidth="3.4" />
              {/* Líquido dorado brillante al 90% */}
              <path
                d="M36 25 H64 V68 C64 76 58 82 50 82 C42 82 36 76 36 68 Z"
                fill="#f59e0b"
              />
              <path
                d="M36 25 H64 V31 H36 Z"
                fill="#fef08a"
                opacity="0.95"
              />
              <path
                d="M40 34 H58 V67 C58 72 54.5 76 50 76 C45.5 76 40 72 40 67 Z"
                fill="#fde047"
                opacity="0.7"
              />
              {/* Brillo del vidrio + burbujas doradas */}
              <rect x="39" y="23" width="4.5" height="46" rx="2.2" fill="#ffffff" opacity="0.55" />
              <circle cx="54" cy="46" r="3.4" fill="#ffffff" opacity="0.85" />
              <circle cx="48" cy="60" r="2.6" fill="#ffffff" opacity="0.8" />
              <circle cx="56" cy="68" r="2" fill="#ffffff" opacity="0.75" />
            </g>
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
          <g transform="rotate(45 50 50)">
            {/* Envoltura de llamas exteriores 100% simétrica alrededor del eje x=50 */}
            <path
              d="M50 8 C54 20 57 26 60 22 C63 18 65 20 66 28 C72 40 76 52 76 63 C76 78 64.5 89 50 89 C35.5 89 24 78 24 63 C24 52 28 40 34 28 C35 20 37 18 40 22 C43 26 46 20 50 8 Z"
              fill="#f97316"
              stroke="#fde047"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Llama interior brillante simétrica */}
            <path
              d="M50 18 C54 30 60 36 66 48 C69 54 70 58 70 63 C70 74.5 61 83 50 83 C39 83 30 74.5 30 63 C30 58 31 54 34 48 C40 36 46 30 50 18 Z"
              fill="#fbbf24"
            />
            {/* Estelas de fuego simétricas */}
            <line x1="50" y1="24" x2="50" y2="44" stroke="#fef08a" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="40" y1="32" x2="42" y2="47" stroke="#ea580c" strokeWidth="2.8" strokeLinecap="round" opacity="0.85" />
            <line x1="60" y1="32" x2="58" y2="47" stroke="#ea580c" strokeWidth="2.8" strokeLinecap="round" opacity="0.85" />
            {/* Bola de meteoro roja centrada */}
            <circle cx="50" cy="63" r="18" fill="#dc2626" stroke={ink} strokeWidth="3.2" />
            <circle cx="50" cy="63" r="14.5" fill="none" stroke="#f97316" strokeWidth="2" opacity="0.55" />
            {/* Cráteres equilibrados */}
            <circle cx="44" cy="58" r="5.5" fill="#f97316" />
            <circle cx="57" cy="67" r="4" fill="#fde047" />
            <circle cx="45" cy="70" r="2.6" fill="#991b1b" />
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
            {/* Nube de humo con borde externo continuo, sin bordes internos ni flecha */}
            <path
              d="M27 72 C17 72 11 64 13 55 C14 47 21 42 29 42 C32 30 43 23 55 25 C66 26 74 34 75 44 C83 45 89 52 88 60 C87 68 80 72 72 72 Z"
              fill="#cbd5e1"
              stroke={ink}
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
            {/* Sombreado suave interno sin bordes */}
            <path
              d="M32 45 C35 35 45 29 55 31 C63 32 69 38 70 46 C77 47 82 52 81 58 C80 63 76 66 70 66 H30 C23 66 19 61 20 55 C21 49 26 45 32 45 Z"
              fill="#e2e8f0"
              opacity="0.75"
            />
            <ellipse cx="46" cy="39" rx="11" ry="6" fill="#ffffff" opacity="0.65" />
          </g>
        );

      case "mordida":
        return (
          <g>
            {/* Mandíbula metálica dentada (inspirada en tu diseño) */}
            <circle cx="52" cy="52" r="34" fill="#94a3b8" opacity="0.16" />
            {/* Mandíbula superior metálica */}
            <path
              d="M14 58 L58 18 L72 34 L63 40 L58 34 L50 45 L44 39 L38 50 L31 44 L25 55 Z"
              fill="#cbd5e1"
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M22 52 L57 22 L62 28 L30 50 Z" fill="#f8fafc" opacity="0.65" />
            {/* Mandíbula inferior metálica */}
            <path
              d="M14 60 L28 56 L36 48 L43 57 L52 47 L60 56 L69 44 L76 52 L88 76 Z"
              fill="#94a3b8"
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M24 62 L82 73 L74 58 L34 59 Z" fill="#64748b" opacity="0.55" />
            {/* Remache de bisagra */}
            <circle cx="16" cy="59" r="4.5" fill="#475569" stroke={ink} strokeWidth="2.4" />
            <circle cx="16" cy="59" r="1.6" fill="#e2e8f0" />
          </g>
        );

      case "cohete_fantastico":
        return (
          <g transform="rotate(24 50 50)">
            {/* Llama propulsora naranja-amarilla */}
            <path
              d="M36 69 L32 88 L40 83 L46 94 L52 85 L59 93 L64 82 L68 87 L64 69 Z"
              fill="#f97316"
              stroke={ink}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M41 70 L39 82 L46 79 L50 88 L55 79 L61 82 L59 70 Z"
              fill="#fde047"
            />
            {/* Aletas laterales amarillas */}
            <path
              d="M31 50 C20 56 15 66 15 76 C22 71 27 67 33 66 Z"
              fill="#facc15"
              stroke={ink}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M69 50 C80 56 85 66 85 76 C78 71 73 67 67 66 Z"
              fill="#facc15"
              stroke={ink}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Cuerpo del cohete (base roja + cabina blanca con arcos amarillos + punta amarilla con banda roja) */}
            <path
              d="M50 8 C64 14 70 28 70 46 L68 70 C62 73 38 73 32 70 L30 46 C30 28 36 14 50 8 Z"
              fill="#ef4444"
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Ventana panorámica blanca de la cabina */}
            <path
              d="M33 41 C33 27 40 16 50 12 C60 16 67 27 67 41 C61 44 39 44 33 41 Z"
              fill="#f8fafc"
              stroke={ink}
              strokeWidth="2.6"
            />
            {/* Estructura amarilla de la cabina (barra central y marcos laterales) */}
            <rect x="46.5" y="18" width="7" height="25" fill="#facc15" stroke={ink} strokeWidth="2.2" />
            <path d="M33 41 C33 30 37 21 43 16 L46 20 C41 24 38 32 38 41 Z" fill="#facc15" stroke={ink} strokeWidth="2" />
            <path d="M67 41 C67 30 63 21 57 16 L54 20 C59 24 62 32 62 41 Z" fill="#facc15" stroke={ink} strokeWidth="2" />
            {/* Banda roja superior y punta amarilla */}
            <path d="M38 19 C43 22 57 22 62 19 C59 14 55 11 50 9 C45 11 41 14 38 19 Z" fill="#ef4444" stroke={ink} strokeWidth="2.4" />
            <path d="M43 13 C46 15 54 15 57 13 C55 10 52.5 8.5 50 8 C47.5 8.5 45 10 43 13 Z" fill="#fde047" stroke={ink} strokeWidth="2.2" />
            {/* Aleta frontal central amarilla */}
            <path
              d="M50 51 C54 57 54 67 50 77 C46 67 46 57 50 51 Z"
              fill="#facc15"
              stroke={ink}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          </g>
        );

      // === ENTORNOS ===
      case "env_volcan":
        return (
          <g>
            {/* Fondo volcánico cálido con humo erupcionando */}
            <rect x="12" y="14" width="76" height="72" rx="14" fill="#23100d" stroke={ink} strokeWidth="3.4" />
            {/* Nube de humo sobre el cráter */}
            <circle cx="44" cy="24" r="7" fill="#57534e" opacity="0.7" />
            <circle cx="55" cy="21" r="8.5" fill="#78716c" opacity="0.65" />
            <circle cx="64" cy="26" r="5.5" fill="#57534e" opacity="0.6" />
            {/* Montaña volcánica robusta con laderas rocosas */}
            <path
              d="M14 84 L32 48 L39 36 L61 36 L68 48 L86 84 Z"
              fill="#572414"
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Sombra lateral izquierda para dar volumen 3D */}
            <path
              d="M14 84 L32 48 L39 36 L48 36 L40 84 Z"
              fill="#3b160c"
              opacity="0.7"
            />
            {/* Cráter ardiente rebosando lava */}
            <ellipse cx="50" cy="36" rx="13" ry="5" fill="#f97316" stroke={ink} strokeWidth="2.4" />
            <ellipse cx="50" cy="35.5" rx="9" ry="2.8" fill="#fef08a" />
            {/* Lava espesa derramándose por las laderas */}
            <path
              d="M40 38 C38 48 42 52 38 60 C35 66 30 72 28 82 L36 82 C38 72 44 64 45 55 C46 49 48 48 50 56 C52 64 49 72 52 82 L58 82 C57 70 59 62 56 51 C55 46 58 45 61 54 C64 63 66 72 70 82 L76 82 C72 70 67 58 63 48 C61 42 61 39 60 38 Z"
              fill="#f97316"
            />
            {/* Núcleo brillante amarillo de la lava */}
            <path
              d="M42 39 C41 49 36 62 32 78 M50 39 C51 50 53 64 54 78 M58 39 C61 50 66 64 72 78"
              fill="none"
              stroke="#fde047"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Chispas de magma saltando del volcán */}
            <circle cx="38" cy="27" r="2.6" fill="#fde047" />
            <circle cx="50" cy="22" r="2.2" fill="#fb923c" />
            <circle cx="62" cy="28" r="2.4" fill="#fde047" />
          </g>
        );

      case "env_lago_curativo":
        return (
          <g>
            {/* Lago curativo turquesa cristalino con ondas de luz */}
            <rect x="14" y="18" width="72" height="64" rx="12" fill="#083344" stroke={ink} strokeWidth="3.4" />
            <ellipse cx="50" cy="54" rx="30" ry="20" fill="#06b6d4" stroke="#67e8f9" strokeWidth="2.4" />
            <ellipse cx="50" cy="53" rx="20" ry="12" fill="#38bdf8" opacity="0.8" />
            <ellipse cx="50" cy="52" rx="10" ry="5.5" fill="#cffafe" opacity="0.85" />
            <path d="M28 40 Q50 32 72 40" fill="none" stroke="#a5f3fc" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
            <circle cx="34" cy="30" r="2.4" fill="#67e8f9" />
            <circle cx="67" cy="32" r="2" fill="#a5f3fc" />
          </g>
        );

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
            {/* Martillo dorado de juicio */}
            <circle cx="50" cy="50" r="36" fill="#f59e0b" opacity="0.22" />
            <g transform="rotate(-24 50 50)">
              {/* Mango dorado oscuro */}
              <rect x="45" y="42" width="10" height="46" rx="4" fill="#d97706" stroke={ink} strokeWidth="3" />
              <rect x="47.5" y="45" width="3" height="38" rx="1.5" fill="#fde047" opacity="0.6" />
              {/* Cabeza del martillo toda dorada */}
              <rect x="20" y="18" width="60" height="26" rx="6" fill="#fbbf24" stroke={ink} strokeWidth="3.4" />
              <rect x="15" y="14" width="12" height="34" rx="4" fill="#f59e0b" stroke={ink} strokeWidth="2.8" />
              <rect x="73" y="14" width="12" height="34" rx="4" fill="#f59e0b" stroke={ink} strokeWidth="2.8" />
              <rect x="30" y="23" width="40" height="6" rx="3" fill="#fef08a" opacity="0.9" />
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
