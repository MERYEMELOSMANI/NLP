export type ArtworkVariant = 'cover' | 'complaint' | 'privacy' | 'genai';

const artworkTitles: Record<ArtworkVariant, string> = {
  cover: 'Du récit client au routage vers le conseiller',
  complaint: 'Extrait du récit Wakefield et signaux à vérifier',
  privacy: 'Masquage des données et préparation du texte',
  genai: 'Récit, brouillon Gemini et validation humaine',
};

function Backdrop() {
  return (
    <>
      <defs>
        <linearGradient id="art-background" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#12253a" />
          <stop offset="1" stopColor="#091321" />
        </linearGradient>
        <linearGradient id="art-mint" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8af0ce" />
          <stop offset="1" stopColor="#4bcda9" />
        </linearGradient>
        <linearGradient id="art-coral" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffbd8b" />
          <stop offset="1" stopColor="#f28c76" />
        </linearGradient>
        <pattern id="art-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke="#90a9bc" strokeOpacity=".08" />
        </pattern>
      </defs>
      <rect width="600" height="520" rx="24" fill="url(#art-background)" />
      <rect width="600" height="520" rx="24" fill="url(#art-grid)" />
      <circle cx="520" cy="90" r="155" fill="#2f7380" opacity=".12" />
      <circle cx="54" cy="470" r="145" fill="#4a69a6" opacity=".12" />
    </>
  );
}

function CoverArt() {
  return (
    <>
      <text x="42" y="50" className="art-kicker">01 / DU RÉCIT À LA DÉCISION</text>
      <rect x="42" y="91" width="226" height="296" rx="18" fill="#142941" stroke="#38516a" />
      <rect x="62" y="112" width="34" height="34" rx="10" fill="#1e4652" />
      <path d="M72 123h14M72 130h14M72 137h9" stroke="#78e5c4" strokeWidth="2" strokeLinecap="round" />
      <text x="108" y="128" className="art-label">RÉCIT CLIENT</text>
      <text x="62" y="178" className="art-copy">Une relance répétée.</text>
      <text x="62" y="203" className="art-copy">Une dette contestée.</text>
      <rect x="62" y="226" width="184" height="58" rx="10" fill="#0c1a2a" stroke="#35516a" />
      <path d="M77 246h130M77 258h106M77 270h72" stroke="#8297aa" strokeOpacity=".8" strokeWidth="5" strokeLinecap="round" />
      <rect x="62" y="306" width="134" height="32" rx="16" fill="#103a3d" />
      <circle cx="79" cy="322" r="4" fill="#78e5c4" />
      <text x="91" y="326" className="art-small">CONTEXTE À LIRE</text>
      <path d="M283 237h53" stroke="url(#art-mint)" strokeWidth="3" strokeLinecap="round" />
      <path d="m329 230 9 7-9 7" fill="none" stroke="#78e5c4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="353" y="115" width="205" height="254" rx="18" fill="#142941" stroke="#38516a" />
      <text x="376" y="151" className="art-label">ROUTAGE NLP</text>
      <rect x="376" y="172" width="159" height="38" rx="10" fill="#103a3d" stroke="#4bcda9" strokeOpacity=".55" />
      <circle cx="394" cy="191" r="5" fill="#78e5c4" />
      <text x="408" y="195" className="art-copy">Recouvrement</text>
      <path d="M376 237h137M376 258h108M376 279h123" stroke="#7890a5" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" />
      <rect x="376" y="311" width="69" height="28" rx="14" fill="#1b3148" />
      <text x="393" y="329" className="art-small">5 CLASSES</text>
      <rect x="150" y="412" width="300" height="66" rx="18" fill="#0e2634" stroke="#2f6d69" />
      <circle cx="180" cy="445" r="15" fill="#163f43" />
      <path d="m173 445 5 5 10-11" fill="none" stroke="#82ebc9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="207" y="441" className="art-label">CONSEILLER</text>
      <text x="207" y="460" className="art-small">VÉRIFIE AVANT DÉCISION</text>
    </>
  );
}

function ComplaintArt() {
  return (
    <>
      <text x="42" y="50" className="art-kicker">CAS WAKEFIELD / SIGNAUX DU RÉCIT</text>
      <rect x="66" y="88" width="236" height="350" rx="28" fill="#0a1421" stroke="#658197" strokeWidth="2" />
      <rect x="79" y="112" width="210" height="303" rx="18" fill="#13263b" />
      <rect x="160" y="98" width="48" height="5" rx="2.5" fill="#70879a" />
      <circle cx="105" cy="145" r="14" fill="#1d4751" />
      <path d="M99 145h12M105 139v12" stroke="#7ee8c7" strokeWidth="2" strokeLinecap="round" />
      <text x="127" y="142" className="art-label">WAKEFIELD</text>
      <text x="127" y="159" className="art-small">MESSAGE CLIENT</text>
      <rect x="95" y="184" width="180" height="114" rx="14" fill="#20354b" />
      <text x="111" y="211" className="art-copy">Keeps contacting me</text>
      <text x="111" y="234" className="art-copy">by SMS about a</text>
      <text x="111" y="257" className="art-copy">medical debt...</text>
      <path d="M111 275h107" stroke="#8ba0b1" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
      <rect x="95" y="316" width="128" height="31" rx="15.5" fill="#452f2c" />
      <circle cx="111" cy="331" r="4" fill="#ffb47f" />
      <text x="123" y="335" className="art-small">PLUS DE 45 JOURS</text>
      <rect x="337" y="133" width="213" height="84" rx="16" fill="#142941" stroke="#38516a" />
      <text x="359" y="162" className="art-kicker">SIGNAL 01</text>
      <text x="359" y="190" className="art-heading">Relances par SMS</text>
      <path d="M302 197h25" stroke="#78e5c4" strokeWidth="2" strokeDasharray="4 5" />
      <rect x="337" y="239" width="213" height="84" rx="16" fill="#142941" stroke="#38516a" />
      <text x="359" y="268" className="art-kicker">SIGNAL 02</text>
      <text x="359" y="296" className="art-heading">Demande sans réponse</text>
      <path d="M302 278h25" stroke="#ffb47f" strokeWidth="2" strokeDasharray="4 5" />
      <rect x="337" y="347" width="213" height="54" rx="15" fill="#103a3d" />
      <path d="M357 373h19" stroke="#78e5c4" strokeWidth="2.5" strokeLinecap="round" />
      <path d="m371 367 7 6-7 6" fill="none" stroke="#78e5c4" strokeWidth="2.5" strokeLinejoin="round" />
      <text x="390" y="378" className="art-small">À CLASSER : RECOUVREMENT</text>
    </>
  );
}

function PrivacyArt() {
  return (
    <>
      <text x="42" y="50" className="art-kicker">DONNÉES / PRÉPARATION DU CORPUS</text>
      <rect x="42" y="113" width="205" height="252" rx="18" fill="#142941" stroke="#38516a" />
      <text x="64" y="148" className="art-label">TEXTE PUBLIC</text>
      <path d="M65 177h156M65 196h130M65 215h92" stroke="#8398aa" strokeOpacity=".6" strokeWidth="7" strokeLinecap="round" />
      <rect x="65" y="238" width="155" height="39" rx="9" fill="#372f35" />
      <text x="82" y="263" className="art-heading">XXXX XXXX</text>
      <path d="M65 302h132M65 321h109" stroke="#8398aa" strokeOpacity=".6" strokeWidth="7" strokeLinecap="round" />
      <text x="64" y="345" className="art-small">MASQUES CONSERVÉS À LA SOURCE</text>
      <path d="M257 239h71" stroke="url(#art-mint)" strokeWidth="3" strokeLinecap="round" />
      <path d="m321 232 9 7-9 7" fill="none" stroke="#78e5c4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="294" cy="195" r="22" fill="#172f45" stroke="#47627b" />
      <path d="M286 195h16M294 187v16" stroke="#ffb47f" strokeWidth="2" strokeLinecap="round" />
      <rect x="343" y="113" width="215" height="252" rx="18" fill="#142941" stroke="#38516a" />
      <text x="366" y="148" className="art-label">VERSION POUR LE SVM</text>
      <path d="M367 177h155" stroke="#8398aa" strokeOpacity=".6" strokeWidth="7" strokeLinecap="round" />
      <rect x="367" y="198" width="75" height="34" rx="9" fill="#103a3d" />
      <text x="383" y="220" className="art-small">SMS</text>
      <rect x="450" y="198" width="83" height="34" rx="9" fill="#183c50" />
      <text x="460" y="220" className="art-small">DEBT</text>
      <rect x="367" y="243" width="108" height="34" rx="9" fill="#183c50" />
      <text x="379" y="265" className="art-small">COLLECTION</text>
      <path d="M367 301h145M367 320h92" stroke="#8398aa" strokeOpacity=".45" strokeWidth="6" strokeLinecap="round" />
      <rect x="123" y="405" width="354" height="56" rx="17" fill="#0e2634" stroke="#2f6d69" />
      <path d="M149 433h18" stroke="#78e5c4" strokeWidth="2.5" strokeLinecap="round" />
      <path d="m163 427 7 6-7 6" fill="none" stroke="#78e5c4" strokeWidth="2.5" strokeLinejoin="round" />
      <text x="184" y="438" className="art-small">MASQUES RETIRÉS DU VOCABULAIRE APPRIS</text>
    </>
  );
}

function GenAiArt() {
  return (
    <>
      <text x="42" y="50" className="art-kicker">AIDE À LA RÉDACTION / CONTRÔLE HUMAIN</text>
      <rect x="42" y="116" width="151" height="220" rx="18" fill="#142941" stroke="#38516a" />
      <text x="61" y="150" className="art-label">RÉCIT BRUT</text>
      <path d="M61 178h108M61 197h91M61 216h104M61 235h74" stroke="#91a4b4" strokeOpacity=".7" strokeWidth="7" strokeLinecap="round" />
      <rect x="61" y="266" width="112" height="38" rx="10" fill="#3b302e" />
      <text x="77" y="290" className="art-small">FAITS À VÉRIFIER</text>
      <path d="M201 226h40" stroke="#78e5c4" strokeWidth="2.5" strokeLinecap="round" />
      <path d="m235 219 9 7-9 7" fill="none" stroke="#78e5c4" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="254" y="151" width="105" height="150" rx="20" fill="#102d3a" stroke="#4bcda9" />
      <circle cx="306" cy="193" r="20" fill="#17434a" />
      <path d="m306 181 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#8af0ce" />
      <text x="279" y="239" className="art-heading">Gemini</text>
      <text x="276" y="263" className="art-small">PROPOSE</text>
      <text x="269" y="282" className="art-small">UN BROUILLON</text>
      <path d="M368 226h37" stroke="#78e5c4" strokeWidth="2.5" strokeLinecap="round" />
      <path d="m399 219 9 7-9 7" fill="none" stroke="#78e5c4" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="418" y="116" width="140" height="220" rx="18" fill="#142941" stroke="#38516a" />
      <text x="438" y="150" className="art-label">BROUILLON</text>
      <path d="M438 179h99M438 198h87M438 217h97" stroke="#91a4b4" strokeOpacity=".7" strokeWidth="7" strokeLinecap="round" />
      <rect x="438" y="238" width="100" height="36" rx="10" fill="#183c50" />
      <text x="453" y="261" className="art-small">DÉLAI PROPOSÉ</text>
      <path d="M438 293h88" stroke="#ffb47f" strokeWidth="3" strokeLinecap="round" />
      <rect x="125" y="382" width="354" height="68" rx="18" fill="#0e2634" stroke="#2f6d69" />
      <circle cx="158" cy="416" r="15" fill="#163f43" />
      <path d="m151 416 5 5 10-11" fill="none" stroke="#82ebc9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="187" y="412" className="art-label">LE CONSEILLER RELIT</text>
      <text x="187" y="432" className="art-small">FAITS · DESTINATAIRE · ENGAGEMENTS</text>
    </>
  );
}

export default function PresentationArtwork({ variant }: { variant: ArtworkVariant }) {
  return (
    <svg
      className="presentation-artwork"
      viewBox="0 0 600 520"
      role="img"
      aria-label={artworkTitles[variant]}
      preserveAspectRatio="xMidYMid meet"
    >
      <style>{`
        .art-kicker{fill:#8af0ce;font:600 11px Consolas,monospace;letter-spacing:1.2px}
        .art-label{fill:#dce8f0;font:600 12px Consolas,monospace;letter-spacing:.8px}
        .art-copy{fill:#dce8f0;font:500 14px "Segoe UI",Arial,sans-serif}
        .art-small{fill:#a8bac9;font:600 10px Consolas,monospace;letter-spacing:.3px}
        .art-heading{fill:#f4f7f9;font:600 15px "Segoe UI",Arial,sans-serif}
      `}</style>
      <Backdrop />
      {variant === 'cover' && <CoverArt />}
      {variant === 'complaint' && <ComplaintArt />}
      {variant === 'privacy' && <PrivacyArt />}
      {variant === 'genai' && <GenAiArt />}
    </svg>
  );
}
