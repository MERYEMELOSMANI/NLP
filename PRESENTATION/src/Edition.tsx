import {useEffect, useState, type ReactNode} from 'react';
import {ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Maximize, X} from 'lucide-react';
import {CONFUSION_LABELS as labels, CONFUSION_MATRIX as matrix, DATA_SCIENCE_STEPS, DEMO_NARRATIVE_SAMPLES, MODEL_BENCHMARKS, PRODUCT_METRICS, PRODUCT_PALETTE, SLIDES} from './data/presentationData';
import {simulateDualCleaning} from './utils/deckHelpers';
import PresentationArtwork, {type ArtworkVariant} from './components/PresentationArtwork';
import ResearchPlate from './ResearchPlate';
import './edition.css';

// Each entry links the presentation narrative to its corresponding technical appendix.
const pages = [
  ['Introduction',0,''], ['Problème métier',2,''], ['Pourquoi l’IA',3,'why'], ['Plan de la soutenance',1,''],
  ['Démarche · 6 étapes',4,'process'], ['Source CFPB',4,'source'], ['Chronologie',6,'time'],
  ['Confidentialité',5,'privacy'], ['Exploration',6,''], ['Qualité des récits',7,'length'],
  ['Nettoyage',7,''], ['Séparation train/test',8,''], ['Traitement TF-IDF',8,'tfidf'],
  ['Choix des modèles',9,'methods'], ['Résultats',9,''], ['Matrice de confusion',10,''],
  ['Erreurs de carte',11,''], ['NLP et Gemini',12,'genai'], ['Démo BankPulse',13,''], ['Conclusion',14,'']
] as const;
const chapters = pages.map(([title])=>title);
const extraNotes:Record<string,string>={
  why:'Demander au jury quel service devrait lire la plainte, puis ce qu’il faudrait savoir avant de répondre. Ces deux questions motivent deux traitements distincts.',
  process:'Suivre les étapes dans leur ordre. L’exploration a aussi conduit à revoir le nettoyage après la découverte de récits devenus vides.',
  source:'L’audit porte sur les 200 000 premières lignes, pas sur un tirage aléatoire. Les chiffres bruts sont donc distincts de la distribution finale après filtrage et échantillonnage.',
  time:'La figure du notebook regroupe les dates de réception par année. Les valeurs 2022 et 2023 sont des lectures arrondies du graphique.',
  privacy:'Distinguer le masquage effectué avant publication, le retrait des masques pour le classifieur et la vérification requise avant tout envoi à un service externe. Révoquer la clé codée en dur dans le notebook si elle est encore active.',
  length:'Le minimum de zéro a motivé le retour au nettoyage. La figure limite la longueur à 600 mots pour faciliter la lecture ; le maximum global atteint 4 906 mots.',
  tfidf:'Montrer comment le second mot change le sens de credit. Le vectoriseur apprend ses poids sur les textes d’entraînement uniquement.',
  methods:'Comparer les trois modèles sur les mêmes vecteurs et le même split. Le SVM a le meilleur F1 macro mesuré; le schéma de marge est conceptuel, pas une projection calculée.',
  genai:'Le notebook associe la catégorie du SVM au récit original. Lire le délai de réponse proposé et demander si le conseiller peut réellement s’y engager.'
};
const fmt = (n:number)=>n.toLocaleString('fr-FR');
function Title({children}:{children:ReactNode}) {return <h1>{children}</h1>}
function Visual({variant, caption}:{variant:ArtworkVariant,caption:string}) {return <figure className={`ed-photo ed-photo--${variant}`}><PresentationArtwork variant={variant}/><figcaption>{caption}</figcaption></figure>}
function Switch({items,value,select}:{items:string[],value:number,select:(i:number)=>void}) {return <div className="ed-switch">{items.map((x,i)=><button key={x} aria-pressed={value===i} onClick={()=>select(i)}>{x}</button>)}</div>}
function Text({children}:{children:ReactNode}){return <p className="ed-lead">{children}</p>}
function Action({children,click}:{children:ReactNode,click:()=>void}){return <button className="ed-action" onClick={click}>{children}<ArrowRight size={20}/></button>}
function CodeStrip({items}:{items:string[]}){return <div className="lab-functions"><span>Fonctions utilisées</span>{items.map(item=><code key={item}>{item}</code>)}</div>}
const sections = [
  {name:'Le litige', start:0, end:4},
  {name:'Les données', start:4, end:13},
  {name:'Le modèle', start:13, end:17},
  {name:'Le poste de triage', start:17, end:20},
];

function CardErrors(){
  const [selected,select]=useState<number|null>(null);
  const row=matrix[1];
  const groups=[
    {name:'Compte bancaire',count:row[0],color:PRODUCT_PALETTE.account},
    {name:'Carte de crédit',count:row[1],color:PRODUCT_PALETTE['credit-card']},
    {name:'Dossier de crédit',count:row[2],color:PRODUCT_PALETTE['credit-report']},
    {name:'Recouvrement',count:row[3],color:PRODUCT_PALETTE.debt},
    {name:'Crédit immobilier',count:row[4],color:PRODUCT_PALETTE.mortgage}
  ];
  const total=row.reduce((sum,n)=>sum+n,0);
  const group=selected===null?null:groups[selected];
  return <><div className="ed-label">Analyse d’erreurs · Carte de crédit</div>
    <Title>Sur {total} dossiers, <em>{total-row[1]} mal orientés.</em></Title>
    <div className="ed-chart-layout">
      <figure><div className="ed-waffle" role="img" aria-label={groups.map(g=>g.count+' vers '+g.name).join(', ')}>
        {groups.flatMap((g,index)=>Array.from({length:g.count},(_,j)=><i key={index+'-'+j} style={{background:g.color,opacity:selected===null||selected===index?1:.13}}/>))}
      </div><figcaption className="waffle-caption" aria-live="polite">{group?group.count+' sur '+total+' orientés vers « '+group.name+' » · '+(100*group.count/total).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %':'Chaque carré représente une réclamation de carte de crédit.'}</figcaption></figure>
      <div className="ed-legend"><small>Isoler une destination</small>{groups.map((g,index)=><button key={g.name} aria-pressed={selected===index} onClick={()=>select(selected===index?null:index)}><i style={{background:g.color}}/><b>{g.count}</b>{g.name}</button>)}</div>
    </div></>;
}
function Story({i,go}:{i:number,go:(n:number)=>void}){
  const [step,set]=useState(0), [cell,setCell]=useState([2,3]);
  const product=PRODUCT_METRICS[step], sample=DEMO_NARRATIVE_SAMPLES[1].raw;
  switch(i){
    case 0:return <div className="ed-grid ed-cover"><div className="ed-copy"><div className="ed-label">Master IASDO · NLP &amp; IA générative</div><Title>Du récit<br/><em>à la décision.</em></Title><Text>Une banque reçoit des plaintes rédigées librement. Un conseiller doit comprendre chaque récit, trouver le bon service et préparer une réponse fidèle aux faits.</Text><Action click={()=>go(1)}>Lire un cas client</Action><div className="ed-cover-credits"><span>Présenté par</span><strong>Nissrine BESTOUT · Meryem EL OSMANI</strong><small>Encadrement · Pr. Haloui</small></div></div><Visual variant="cover" caption="Récit → routage → vérification"/></div>;
    case 1:return <><div className="ed-label">Introduction · Plan de la soutenance</div><Title>De la question métier<br/><em>à l’évaluation.</em></Title><p className="ed-lead">Du besoin métier aux résultats, suivez les six étapes qui structurent notre projet NLP.</p><div className="ed-agenda">{DATA_SCIENCE_STEPS.map((item)=><button key={item.number} onClick={()=>go(item.targetPage)}><small>{item.number} · ÉTAPE</small><strong>{item.label}</strong><span>{item.summary}</span><i>{item.rationale}</i><ArrowRight size={18}/></button>)}</div></>;
    case 2:return <div className="ed-grid"><Visual variant="complaint" caption="Cas Wakefield · Signaux du récit"/><div className="ed-copy"><div className="ed-label">Le récit du client</div><Title>Une relance<br/>par <em>SMS.</em></Title><blockquote>“Wakefield Associates keeps contacting me by SMS about a medical debt…”</blockquote><Text>Le client parle à la fois d’une dette médicale et d’un courrier resté sans réponse. Pour orienter ce dossier, il faut reconnaître un litige de recouvrement dans ses propres mots.</Text></div></div>;
    case 3:return <><Title>Deux lectures du <em>même récit.</em></Title><div className="ed-spread">{[['Routage','Linear SVM','Le modèle apprend sur des récits étiquetés et attribue l’un des cinq produits bancaires.'],['Rédaction','Gemini','Le modèle lit le récit brut et propose un résumé ainsi qu’un brouillon de réponse.'],['Décision','Conseiller','Le conseiller contrôle les faits, le destinataire et les engagements avant tout envoi.']].map(([a,b,c])=><article key={a}><small>{a}</small><h2>{b}</h2><p>{c}</p></article>)}</div></>;
    case 4:{
      const pipeline=[
        {label:'Corpus CFPB exploitable',count:486416,detail:'Plaintes conservées dans les cinq catégories ciblées après le filtrage de la source.'},
        {label:'Échantillon stratifié',count:20000,detail:'Tirage stratifié pour garder les proportions des cinq produits dans un corpus de travail gérable.'},
        {label:'Après filtre ≥ 5 mots',count:19969,detail:'31 récits retirés parce qu’ils deviennent trop courts après nettoyage.'},
        {label:'Entraînement',count:15975,detail:'80 % des récits utilisables servent à ajuster le modèle et le vocabulaire TF-IDF.'},
        {label:'Test indépendant',count:3994,detail:'20 % gardés à part pour mesurer la généralisation sur des récits non vus.'}
      ];
      const selected=pipeline[step];
      return <div className="ed-pipeline-slide"><div className="ed-label">De la source au protocole · volumes à échelle commune</div><h1>Un corpus, <em>cinq transformations.</em></h1><div className="ed-pipeline">{pipeline.map((item,index)=><button key={item.label} aria-pressed={step===index} onClick={()=>set(index)}><small>{String(index+1).padStart(2,'0')}</small><span><b>{item.label}</b><i><em style={{width:`${item.count/pipeline[0].count*100}%`}}/></i></span><strong>{fmt(item.count)}</strong></button>)}</div><div className="ed-pipeline-detail" aria-live="polite"><b>{selected.label}</b><p>{selected.detail}</p><small>{(100*selected.count/pipeline[0].count).toLocaleString('fr-FR',{maximumFractionDigits:2})} % du corpus de départ</small></div><CodeStrip items={['pd.read_csv(..., chunksize=250000)','dropna() · isin() · drop_duplicates()','fillna() · to_datetime() · groupby().apply(sample)']}/></div>;
    }
    case 5:return <div className="ed-grid"><Visual variant="privacy" caption="Masquage à la source · Nettoyage du corpus"/><div className="ed-copy"><div className="ed-label">Traitement des données</div><Title>Ce que cache<br/>un <em>« XXXX ».</em></Title><Text>Les récits publics contiennent des masques à la place de certaines informations personnelles. Le nettoyage retire ces marques du vocabulaire appris.</Text><p className="ed-rule">Le texte libre peut encore contenir des détails identifiants. Ils restent à vérifier avant toute transmission.</p></div></div>;
    case 6:return <><div className="ed-label">Échantillon stratifié · 20 000 récits</div><Title>Cinq produits, <em>cinq fréquences.</em></Title><div className="ed-chart-layout"><div className="ed-bars"><div className="ed-share-strip" role="group" aria-label="Distribution interactive des catégories">{PRODUCT_METRICS.map((p,j)=><button key={p.id} aria-pressed={j===step} aria-label={`${p.labelFr}: ${fmt(p.sampleCount)} récits, ${p.exactSharePct.toLocaleString('fr-FR')} %`} title={`${p.labelFr} · ${fmt(p.sampleCount)} (${p.exactSharePct.toLocaleString('fr-FR')} %)`} style={{width:`${p.sampleCount/20000*100}%`,background:p.color}} onClick={()=>set(j)}/>)}</div>{PRODUCT_METRICS.map((p,j)=><button key={p.id} onClick={()=>set(j)} aria-pressed={j===step}><span>{p.labelFr}</span><i><b style={{width:p.sampleCount/20000*100+'%',background:p.color}}/></i><strong>{fmt(p.sampleCount)}</strong></button>)}</div><aside className="ed-stat"><small>{product.labelFr}</small><strong>{product.exactSharePct.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})}<sup>%</sup></strong><p>{fmt(product.sampleCount)} récits dans l’échantillon. Le déséquilibre motive une séparation stratifiée et l’examen du F1 macro.</p></aside></div><CodeStrip items={["sns.countplot(data=df, y='Product')",'value_counts()']}/></>;
    case 7:{
      const comparison=simulateDualCleaning(sample);
      const lower=sample.toLowerCase(), unmasked=lower.replace(/x{2,}/g,'');
      const texts=[sample,lower,unmasked,comparison.svmCleanedText];
      const currentWordCount=texts[step].trim().split(/\s+/).filter(Boolean).length;
      const steps=['Récit brut','Minuscules','Retrait de XXXX','Texte SVM'];
      const explanations=[
        'Le texte original est conservé pour l’analyse par IA générative.',
        'La casse est harmonisée pour éviter deux variantes d’un même terme.',
        'Les masques XXXX sont retirés : ils n’aident pas à identifier le produit bancaire.',
        'Chiffres et ponctuation sont retirés, les espaces normalisés. Le modèle garde les récits d’au moins cinq mots.'
      ];
      return <div className="ed-cleaning-slide">
        <div className="ed-label">Préparation linguistique · exemple Wakefield</div>
        <Title>Du récit brut au <em>texte modèle.</em></Title>
        <div className="ed-cleaning-flow" aria-label="Étapes interactives du nettoyage">{steps.map((label,index)=><button key={label} aria-pressed={step===index} onClick={()=>set(index)}><small>0{index+1}</small><strong>{label}</strong></button>)}</div>
        <div className="ed-cleaning-compare">
          <article><small>Conservé pour Gemini · récit original</small><p>{sample}</p><div className="ed-cleaning-tags"><span>$480 · montant</span><span>45 days · délai</span></div></article>
          <div className="ed-cleaning-arrow" aria-hidden="true"><ArrowRight/></div>
          <article className="ed-cleaning-output"><small>Étape {step+1} · {steps[step]}</small><p>{texts[step]}</p><div className="ed-cleaning-tags"><span>{fmt(currentWordCount)} mots à cette étape</span><span>Sortie SVM finale · {fmt(comparison.svmWordCount)} mots</span></div></article>
        </div>
        <div className="ed-cleaning-note" aria-live="polite"><b>{explanations[step]}</b><span>Version SVM finale : {comparison.passesLengthGate?'conservée':'écartée'} par le seuil ≥ 5 mots.</span></div>
        <CodeStrip items={['clean_text() · str(text).lower()','re.sub() · Series.apply()','word_count >= 5 · 31 récits retirés']}/>
      </div>;
    }
    case 8:return <div className="ed-split-slide">
      <div className="ed-label">Protocole expérimental · test indépendant</div>
      <Title>Une séparation <em>80 / 20.</em></Title>
      <div className="ed-split-visual">
        <svg className="ed-split-ring" viewBox="0 0 200 200" role="img" aria-label="Répartition du corpus : 80 % entraînement, 20 % test">
          <circle cx="100" cy="100" r="70" fill="none" stroke="#26384d" strokeWidth="18"/>
          <circle cx="100" cy="100" r="70" fill="none" stroke="var(--accent)" strokeWidth="18" strokeDasharray="351.86 439.82" transform="rotate(-90 100 100)"/>
          <circle cx="100" cy="100" r="70" fill="none" stroke="var(--warm)" strokeWidth="18" strokeDasharray="87.96 439.82" strokeDashoffset="-351.86" transform="rotate(-90 100 100)"/>
          <text x="100" y="94" textAnchor="middle" className="ed-split-ring-main">80 / 20</text>
          <text x="100" y="117" textAnchor="middle" className="ed-split-ring-sub">TRAIN / TEST</text>
        </svg>
        <div className="ed-split-counts">
          <article><span className="ed-split-dot train"/><small>ENTRAÎNEMENT · 80 %</small><strong>15 975</strong><p>Le TF-IDF et le SVM apprennent sur ces récits.</p></article>
          <article><span className="ed-split-dot test"/><small>TEST · 20 %</small><strong>3 994</strong><p>Réservés à l’évaluation finale, jamais à l’apprentissage.</p></article>
        </div>
      </div>
      <div className="ed-split-flow" aria-label="Protocole sans fuite de données">
        <article><small>01 · APPRENDRE</small><b>Vocabulaire + SVM</b><span>15 975 récits d’entraînement</span></article>
        <ArrowRight aria-hidden="true"/>
        <article><small>02 · FIGER</small><b>Vocabulaire TF-IDF</b><span>Jusqu’à 15 000 unigrammes et bigrammes</span></article>
        <ArrowRight aria-hidden="true"/>
        <article><small>03 · ÉVALUER</small><b>Prédire sur le test</b><span>3 994 récits jamais vus</span></article>
      </div>
      <CodeStrip items={['train_test_split(test_size=0.20, stratify=y)','random_state=42']}/>
    </div>;
    case 9:{
      const metricRows=(model:typeof MODEL_BENCHMARKS[number])=>[
        {label:'Exactitude',value:model.accuracyPct,color:PRODUCT_PALETTE.mortgage},
        {label:'F1 macro',value:model.macroF1*100,color:PRODUCT_PALETTE['credit-report']},
        {label:'F1 pondéré',value:model.weightedF1*100,color:PRODUCT_PALETTE.account}
      ];
      return <div className="ed-results-slide">
        <div className="ed-label">Même split · mêmes vecteurs · 3 994 dossiers de test</div>
        <Title>Le SVM arrive <em>en tête.</em></Title>
        <table className="ed-benchmark-table" aria-label="Comparaison des performances des trois modèles">
          <thead><tr><th scope="col">Modèle</th>{['Exactitude','F1 macro','F1 pondéré'].map((label,index)=><th scope="col" key={label}><span className={`ed-benchmark-key metric-${index}`}/>{label}</th>)}</tr></thead>
          <tbody>{[...MODEL_BENCHMARKS].reverse().map(model=><tr key={model.id} className={model.isWinner?'is-winner':''}>
            <th scope="row"><strong>{model.name}</strong><small>{model.setting}</small></th>
            {metricRows(model).map(metric=><td key={metric.label} data-label={metric.label}><div className="ed-benchmark-cell"><span><i style={{width:`${metric.value}%`,background:metric.color}}/></span><b>{metric.value.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})} %</b></div></td>)}
          </tr>)}</tbody>
        </table>
        <p className="ed-rule"><b>Pourquoi le SVM ?</b> Il obtient les meilleurs scores sur les trois métriques (89,73 % d’exactitude ; F1 macro 0,8515), avec une pondération équilibrée adaptée aux classes rares.</p>
        <CodeStrip items={['accuracy_score()','f1_score(average="macro" / "weighted")','classification_report() · confusion_matrix()']}/>
      </div>;
    }
    case 10:{const [r,c]=cell, n=matrix[r][c], rowTotal=matrix[r].reduce((a,b)=>a+b,0);return <div className="ed-grid"><div className="ed-copy"><div className="ed-label">Matrice de confusion</div><Title>Lire les <em>erreurs.</em></Title><Text>Sélectionnez une case pour suivre le trajet des dossiers.</Text><div className="ed-reading" aria-live="polite"><strong>{fmt(n)}</strong><p>« {labels[r]} » en réalité<br/>« {labels[c]} » selon le SVM</p></div><p className="matrix-share">{(100*n/rowTotal).toLocaleString('fr-FR',{maximumFractionDigits:1})} % des {fmt(rowTotal)} dossiers « {labels[r]} ».</p></div><div className="ed-matrix"><small>Produit prédit →</small><table><thead><tr><th>Réel ↓</th>{['Cpte','Carte','Doss.','Rec.','Immo.'].map((x,j)=><th key={x} title={labels[j]}>{x}</th>)}</tr></thead><tbody>{matrix.map((row,y)=><tr key={y}><th>{labels[y]}</th>{row.map((v,x)=><td key={x}><button className={x===y?'diag':''} style={r===y&&c===x?undefined:{backgroundColor:`color-mix(in srgb, ${x===y?'var(--accent)':'var(--warm)'} ${x===y?55+45*v/Math.max(...row):Math.min(84,12+v*1.25)}%, #edf3f5)`}} aria-pressed={r===y&&c===x} aria-label={labels[y]+' vers '+labels[x]+', '+v+' dossiers'} onClick={()=>setCell([y,x])}>{fmt(v)}</button></td>)}</tr>)}</tbody></table></div></div>}
    case 11:return <CardErrors/>;
    case 12:return <div className="ed-grid"><div className="ed-copy"><div className="ed-label">Génération assistée · Cas Wakefield</div><Title>La réponse<br/>à <em>relire.</em></Title><Switch items={['Résumé','Urgence','Brouillon']} value={step} select={set}/><Text>{['Le client signale une nouvelle relance alors que sa demande de vérification reste, selon lui, sans réponse.','Gemini propose une urgence élevée. Le conseiller doit vérifier les dates et les pièces avant de qualifier le risque.','Le brouillon du notebook annonce un suivi sous trois à cinq jours ouvrés. Le conseiller doit vérifier que ce délai peut être tenu.'][step]}</Text></div><Visual variant="genai" caption="Brouillon généré · Validation humaine"/></div>;
    case 13:return <div className="ed-grid ed-demo"><div className="ed-copy"><div className="ed-label">Démonstration en direct</div><Title>À vous de<br/><em>trier.</em></Title><Text>Ouvrez Wakefield dans BankPulse. Examinez les mots qui orientent le dossier, puis préparez la fiche du conseiller.</Text><a className="ed-action" href="/demo/?from=slides&returnSlide=19">Ouvrir BankPulse <ArrowUpRight size={20}/></a><small>Routage local par mots-clés pondérés · Fiche hors ligne disponible</small></div><div className="ed-document"><div className="ed-label">BankPulse / Dossier de travail</div><h2>Wakefield<br/>Associates</h2><div className="ed-stamp">À examiner</div><dl><dt>Signal</dt><dd>Relance par SMS</dd><dt>Produit</dt><dd>Recouvrement</dd><dt>Objet</dt><dd>Vérification de dette</dd></dl></div></div>;
    default:return <div className="ed-grid"><div className="ed-copy"><div className="ed-label">Bilan de l’étude</div><Title>Un routage<br/><em>mesurable.</em></Title><div className="ed-final-stat">89,73 <span>%</span></div><Text>Exactitude du SVM sur 3 994 dossiers de test.</Text></div><div className="ed-close"><h2>Que reste-t-il à vérifier ?</h2><p>Le rappel de la classe carte de crédit atteint 68 %. Ses erreurs de routage méritent un examen ciblé.</p><p>Pour les réponses générées, un audit doit mesurer les omissions, les faits ajoutés et les engagements impossibles à tenir.</p><button onClick={()=>go(14)}>Revoir les erreurs <ArrowUpRight size={17}/></button></div></div>;
  }
}

export default function Edition(){
  const [i,slide]=useState(()=>{
    const param=Number.parseInt(new URLSearchParams(location.search).get('slide')??'',10);
    return Number.isFinite(param)?Math.min(pages.length-1,Math.max(0,param-1)):0;
  }), [notes,showNotes]=useState(false), [menu,showMenu]=useState(false);
  const [,original,plate]=pages[i];
  function go(n:number){slide(Math.min(pages.length-1,Math.max(0,n)));showNotes(false);showMenu(false);window.scrollTo(0,0)}
  async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
  useEffect(()=>{const u=new URL(location.href);u.searchParams.set('slide',String(i+1));history.replaceState(null,'',u);document.title=chapters[i]+' · FinSight';},[i]);
  useEffect(()=>{function key(e:KeyboardEvent){if(e.altKey||e.ctrlKey||e.metaKey)return;if(['ArrowRight','PageDown','ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();go(i+(['ArrowRight','PageDown'].includes(e.key)?1:-1))}else if(e.key.toLowerCase()==='f')fullscreen();else if(e.key==='Escape'){showNotes(false);showMenu(false)}}window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[i]);
  const tone=[4,11,17,19].includes(i)?'blue':[1,5,14,18].includes(i)?'ink':'paper';
  return <div className={'edition '+tone} data-slide-index={i}><header><button className="ed-brand" onClick={()=>go(0)}>FinSight<span>.</span></button><span className="ed-running">Analyse des réclamations bancaires <span className="running-section"> / {sections.find(s=>i>=s.start&&i<s.end)?.name}</span></span><button aria-expanded={menu} onClick={()=>{showMenu(!menu);showNotes(false)}} className="ed-menu">Sommaire ↗</button></header>{menu&&<aside className="lab-menu chapter-menu" aria-label="Sommaire">{sections.map(section=><section key={section.name}><h2>{section.name}</h2>{chapters.slice(section.start,section.end).map((c,k)=>{const j=section.start+k;return <button key={c} aria-current={j===i?'page':undefined} onClick={()=>go(j)}><small>{String(j+1).padStart(2,'0')}</small>{c}</button>})}</section>)}</aside>}<main key={i} className="ed-page">{plate?<ResearchPlate kind={plate} onGoToSlide={go}/>:<Story i={original} go={go}/>}</main>{notes&&<aside className="ed-notes" aria-label="Notes orales"><button onClick={()=>showNotes(false)} aria-label="Fermer"><X size={18}/></button><b>Notes orales · {chapters[i]}</b>{(plate?[extraNotes[plate]]:SLIDES[original].oralNotes).map(n=><p key={n}>{n}</p>)}<a href={'?detail=1&slide='+(original+1)}>Ouvrir la planche technique ↗</a></aside>}<footer><div className="ed-folio"><strong>{String(i+1).padStart(2,'0')}</strong> / {pages.length} <span>{chapters[i]}</span></div><nav aria-label="Diapositives">{chapters.map((c,j)=><button key={c} aria-current={j===i?'step':undefined} data-read={j<i} title={c} aria-label={'Page '+(j+1)+' · '+c} onClick={()=>go(j)}/>)}</nav><div className="ed-tools"><button title="Notes orales" aria-label="Notes orales" aria-expanded={notes} onClick={()=>{showNotes(!notes);showMenu(false)}}><BookOpen/></button><button title="Plein écran (F)" aria-label="Plein écran" onClick={fullscreen}><Maximize/></button><button disabled={i===0} aria-label="Précédent" onClick={()=>go(i-1)}><ArrowLeft/></button><button disabled={i===pages.length-1} aria-label="Suivant" onClick={()=>go(i+1)}><ArrowRight/></button></div></footer></div>
}
