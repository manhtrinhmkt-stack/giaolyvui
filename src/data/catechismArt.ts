// Lightweight colorful built-in SVG illustrations for "Đoán hình hiện từ từ" Catechism questions.
// Hosts can pick any of these presets OR upload their own image from disk / paste a URL.

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export interface PresetIllustration {
  id: string;
  label: string;
  url: string;
}

export const CATECHISM_ILLUSTRATIONS: PresetIllustration[] = [
  {
    id: "hang-da-belem",
    label: "Hang đá Bê-lem & Ngôi sao Giáng Sinh",
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
        <defs>
          <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0F172A"/>
            <stop offset="60%" stop-color="#1E3A8A"/>
            <stop offset="100%" stop-color="#312E81"/>
          </linearGradient>
          <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="800" height="450" fill="url(#night)"/>
        <circle cx="400" cy="95" r="110" fill="url(#starGlow)"/>
        <polygon points="400,25 415,78 468,95 415,112 400,165 385,112 332,95 385,78" fill="#FDE047"/>
        <circle cx="140" cy="70" r="4" fill="#FEF9C3"/>
        <circle cx="220" cy="115" r="3" fill="#FEF9C3"/>
        <circle cx="620" cy="65" r="5" fill="#FEF9C3"/>
        <circle cx="690" cy="120" r="3" fill="#FEF9C3"/>
        <circle cx="540" cy="95" r="3" fill="#FEF9C3"/>
        <path d="M0,360 Q200,310 400,350 T800,340 L800,450 L0,450 Z" fill="#1E293B"/>
        <path d="M0,390 Q240,350 480,385 T800,375 L800,450 L0,450 Z" fill="#334155"/>
        <!-- Stable roof & walls -->
        <polygon points="220,250 400,155 580,250" fill="#78350F" stroke="#F59E0B" stroke-width="4"/>
        <rect x="260" y="250" width="280" height="145" rx="8" fill="#451A03"/>
        <rect x="278" y="265" width="244" height="130" rx="6" fill="#713F12"/>
        <!-- Warm manger light -->
        <ellipse cx="400" cy="345" rx="95" ry="50" fill="#FDE68A" opacity="0.35"/>
        <!-- Manger & Baby Jesus -->
        <polygon points="348,350 452,350 438,388 362,388" fill="#92400E"/>
        <ellipse cx="400" cy="345" rx="46" ry="15" fill="#FACC15"/>
        <circle cx="400" cy="328" r="18" fill="#FED7AA"/>
        <circle cx="400" cy="328" r="24" fill="none" stroke="#FDE047" stroke-width="3" stroke-dasharray="5 4"/>
        <!-- Mary (left) -->
        <path d="M300,390 Q315,285 335,285 Q355,285 362,390 Z" fill="#2563EB"/>
        <circle cx="332" cy="272" r="16" fill="#FED7AA"/>
        <!-- Joseph (right) -->
        <path d="M442,390 Q450,275 470,275 Q490,275 502,390 Z" fill="#B45309"/>
        <circle cx="470" cy="260" r="17" fill="#FED7AA"/>
        <line x1="504" y1="255" x2="504" y2="390" stroke="#D97706" stroke-width="5" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: "con-tau-ong-noe",
    label: "Con tàu Ông Nô-ê & Cầu vồng",
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38BDF8"/>
            <stop offset="100%" stop-color="#E0F2FE"/>
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#sky)"/>
        <!-- Rainbow -->
        <path d="M120,320 A280,260 0 0,1 680,320" fill="none" stroke="#EF4444" stroke-width="14"/>
        <path d="M134,320 A266,246 0 0,1 666,320" fill="none" stroke="#F97316" stroke-width="14"/>
        <path d="M148,320 A252,232 0 0,1 652,320" fill="none" stroke="#FACC15" stroke-width="14"/>
        <path d="M162,320 A238,218 0 0,1 638,320" fill="none" stroke="#22C55E" stroke-width="14"/>
        <path d="M176,320 A224,204 0 0,1 624,320" fill="none" stroke="#3B82F6" stroke-width="14"/>
        <path d="M190,320 A210,190 0 0,1 610,320" fill="none" stroke="#8B5CF6" stroke-width="14"/>
        <!-- White Dove with olive branch -->
        <g transform="translate(565, 95)">
          <ellipse cx="0" cy="0" rx="26" ry="14" fill="#FFFFFF"/>
          <path d="M-5,-5 Q-30,-32 -12,-38 Q4,-25 12,-6 Z" fill="#FFFFFF"/>
          <circle cx="22" cy="-8" r="10" fill="#FFFFFF"/>
          <polygon points="31,-8 42,-5 31,-2" fill="#F59E0B"/>
          <path d="M36,-3 Q48,8 58,4" fill="none" stroke="#16A34A" stroke-width="3"/>
          <circle cx="52" cy="4" r="4" fill="#22C55E"/>
        </g>
        <!-- Ark cabin -->
        <rect x="270" y="185" width="260" height="80" rx="10" fill="#D97706" stroke="#78350F" stroke-width="4"/>
        <polygon points="248,190 400,135 552,190" fill="#92400E"/>
        <rect x="315" y="205" width="38" height="36" rx="6" fill="#FEF3C7" stroke="#78350F" stroke-width="3"/>
        <rect x="381" y="205" width="38" height="36" rx="6" fill="#FEF3C7" stroke="#78350F" stroke-width="3"/>
        <rect x="447" y="205" width="38" height="36" rx="6" fill="#FEF3C7" stroke="#78350F" stroke-width="3"/>
        <!-- Ark hull -->
        <path d="M165,255 L635,255 L575,355 L225,355 Z" fill="#B45309" stroke="#78350F" stroke-width="5"/>
        <line x1="185" y1="290" x2="615" y2="290" stroke="#78350F" stroke-width="4"/>
        <line x1="205" y1="322" x2="595" y2="322" stroke="#78350F" stroke-width="4"/>
        <!-- Ocean waves -->
        <path d="M0,340 Q60,315 120,340 T240,340 T360,340 T480,340 T600,340 T720,340 T840,340 L840,450 L0,450 Z" fill="#0284C7"/>
        <path d="M-20,375 Q50,350 120,375 T260,375 T400,375 T540,375 T680,375 T820,375 L820,450 L-20,450 Z" fill="#0369A1"/>
      </svg>
    `),
  },
  {
    id: "nam-banh-hai-ca",
    label: "5 Chiếc Bánh & 2 Con Cá",
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
        <defs>
          <linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FEF3C7"/>
            <stop offset="55%" stop-color="#FDE68A"/>
            <stop offset="100%" stop-color="#86EFAC"/>
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#meadow)"/>
        <circle cx="400" cy="225" r="190" fill="#FFFFFF" opacity="0.55"/>
        <!-- Basket -->
        <path d="M235,250 L565,250 L525,380 L275,380 Z" fill="#B45309" stroke="#78350F" stroke-width="6"/>
        <line x1="250" y1="292" x2="550" y2="292" stroke="#78350F" stroke-width="5"/>
        <line x1="264" y1="335" x2="536" y2="335" stroke="#78350F" stroke-width="5"/>
        <line x1="335" y1="250" x2="345" y2="380" stroke="#78350F" stroke-width="4"/>
        <line x1="400" y1="250" x2="400" y2="380" stroke="#78350F" stroke-width="4"/>
        <line x1="465" y1="250" x2="455" y2="380" stroke="#78350F" stroke-width="4"/>
        <!-- 5 Golden Bread Loaves -->
        <ellipse cx="305" cy="232" rx="56" ry="34" fill="#F59E0B" stroke="#92400E" stroke-width="4"/>
        <ellipse cx="400" cy="218" rx="60" ry="36" fill="#FBBF24" stroke="#92400E" stroke-width="4"/>
        <ellipse cx="495" cy="232" rx="56" ry="34" fill="#F59E0B" stroke="#92400E" stroke-width="4"/>
        <ellipse cx="350" cy="185" rx="54" ry="32" fill="#FCD34D" stroke="#92400E" stroke-width="4"/>
        <ellipse cx="450" cy="185" rx="54" ry="32" fill="#FCD34D" stroke="#92400E" stroke-width="4"/>
        <!-- Bread score lines -->
        <path d="M335,172 L360,188 M352,168 L374,184" stroke="#B45309" stroke-width="3" stroke-linecap="round"/>
        <path d="M435,172 L460,188 M452,168 L474,184" stroke="#B45309" stroke-width="3" stroke-linecap="round"/>
        <!-- 2 Fish (left & right above) -->
        <g transform="translate(230, 115) rotate(12)">
          <ellipse cx="0" cy="0" rx="52" ry="24" fill="#0EA5E9" stroke="#0369A1" stroke-width="4"/>
          <polygon points="-48,0 -82,-22 -76,0 -82,22" fill="#0284C7" stroke="#0369A1" stroke-width="3"/>
          <circle cx="28" cy="-5" r="5" fill="#FFFFFF"/>
          <circle cx="30" cy="-5" r="2.5" fill="#0F172A"/>
        </g>
        <g transform="translate(570, 115) rotate(-12) scale(-1, 1)">
          <ellipse cx="0" cy="0" rx="52" ry="24" fill="#38BDF8" stroke="#0369A1" stroke-width="4"/>
          <polygon points="-48,0 -82,-22 -76,0 -82,22" fill="#0284C7" stroke="#0369A1" stroke-width="3"/>
          <circle cx="28" cy="-5" r="5" fill="#FFFFFF"/>
          <circle cx="30" cy="-5" r="2.5" fill="#0F172A"/>
        </g>
      </svg>
    `),
  },
  {
    id: "nha-tho-thanh-gia",
    label: "Ngôi Nhà Thờ & Chuông Vàng",
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
        <defs>
          <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#60A5FA"/>
            <stop offset="100%" stop-color="#DBEAFE"/>
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#dawn)"/>
        <circle cx="670" cy="85" r="46" fill="#FDE047"/>
        <ellipse cx="160" cy="95" rx="68" ry="24" fill="#FFFFFF" opacity="0.9"/>
        <ellipse cx="210" cy="85" rx="45" ry="22" fill="#FFFFFF" opacity="0.9"/>
        <!-- Ground -->
        <rect x="0" y="365" width="800" height="85" fill="#22C55E"/>
        <!-- Steeple -->
        <rect x="355" y="135" width="90" height="100" fill="#FEF3C7" stroke="#D97706" stroke-width="4"/>
        <polygon points="340,138 400,62 460,138" fill="#EF4444" stroke="#991B1B" stroke-width="4"/>
        <!-- Cross on top -->
        <rect x="395" y="18" width="10" height="48" rx="2" fill="#F59E0B"/>
        <rect x="380" y="30" width="40" height="10" rx="2" fill="#F59E0B"/>
        <!-- Bell window -->
        <path d="M382,215 L382,175 A18,18 0 0,1 418,175 L418,215 Z" fill="#1E293B"/>
        <path d="M391,203 L409,203 L405,183 A5,5 0 0,0 395,183 Z" fill="#FACC15"/>
        <!-- Church main body -->
        <rect x="245" y="230" width="310" height="145" fill="#FFFBEB" stroke="#D97706" stroke-width="4"/>
        <polygon points="225,235 400,155 575,235" fill="#DC2626" stroke="#991B1B" stroke-width="4"/>
        <!-- Door -->
        <path d="M368,375 L368,305 A32,32 0 0,1 432,305 L432,375 Z" fill="#78350F"/>
        <!-- Stained glass windows -->
        <circle cx="400" cy="230" r="24" fill="#38BDF8" stroke="#F59E0B" stroke-width="5"/>
        <path d="M285,335 L285,285 A20,20 0 0,1 325,285 L325,335 Z" fill="#60A5FA" stroke="#D97706" stroke-width="3"/>
        <path d="M475,335 L475,285 A20,20 0 0,1 515,285 L515,335 Z" fill="#60A5FA" stroke="#D97706" stroke-width="3"/>
      </svg>
    `),
  },
];
