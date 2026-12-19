const { chromium, devices } = require('playwright');
const OUT='docs/ux/captures/';
const STAMP=`(()=>{const s=document.createElement('div');s.textContent='MAQUETTE — proposition, non implémentée';s.style.cssText='position:fixed;z-index:99999;top:6px;left:50%;transform:translateX(-50%);background:#b3261e;color:#fff;font:700 12px system-ui;padding:3px 10px;white-space:nowrap;border-radius:4px;letter-spacing:.04em;box-shadow:0 2px 6px rgba(0,0,0,.3)';document.body.appendChild(s)})()`;
const NOTE=(txt,css)=>`(()=>{const s=document.createElement('div');s.innerHTML=${JSON.stringify(txt)};s.style.cssText='position:fixed;z-index:99998;background:#fff7d6;border:2px solid #b3261e;color:#222;font:500 12.5px/1.35 system-ui;padding:6px 9px;border-radius:6px;max-width:300px;box-shadow:0 2px 8px rgba(0,0,0,.25);${css}';document.body.appendChild(s)})()`;
(async()=>{
 const b=await chromium.launch();
 // M1 premier écran
 let p=await b.newPage({viewport:{width:1440,height:900}});
 await p.goto('http://localhost:8765/index.html?couleurs=amont'); await p.waitForTimeout(2500);
 await p.evaluate(()=>{
   document.querySelectorAll('.hf-entete-col.grise').forEach(g=>g.style.display='none');document.querySelectorAll('svg [aria-label]').forEach(g=>{if(/modes de rémunération|intermédiaires/i.test(g.getAttribute('aria-label'))&&g.getBoundingClientRect().y<260)g.style.display='none'});
   const svg=document.querySelector('.hf-entete-col')?.ownerSVGElement;
   const bar=document.createElement('div');
   bar.innerHTML='<b>Lire de gauche à droite :</b> <span style="color:#1f5f8b">qui paie</span> → <span style="color:#2a7f78">qui soigne</span> → <span style="color:#8a5a2b">à quoi sert l’argent</span>. Couleur des flux = financeur. <a href="#" style="color:#1f5f8b">Comment lire ce diagramme</a> &nbsp;·&nbsp; <span style="border:1px dashed #7a7a7a;border-radius:10px;padding:1px 8px;color:#444">＋ Afficher les modes de rémunération</span> <span style="border:1px dashed #7a7a7a;border-radius:10px;padding:1px 8px;color:#444">＋ Afficher les intermédiaires</span>';
   bar.style.cssText='font:13px system-ui;color:#333;background:#fff;border-bottom:1px solid #e2ddd3;padding:5px 24px';
   const outils=document.querySelector('.hf-outils'); outils.after(bar);
   const sub=document.querySelector('.hf-entete p'); if(sub) sub.style.visibility='hidden';
 });
 await p.evaluate(STAMP);
 await p.evaluate(NOTE('<b>1.</b> Couleur par financeur par défaut (réglage « Amont » existant).<br><b>2.</b> Colonnes optionnelles vides masquées, proposées par deux boutons ; leur largeur revient aux libellés.<br><b>3.</b> Consigne de lecture au-dessus du dessin, au lieu du sous-titre.','right:24px;top:300px'));
 await p.screenshot({path:OUT+'maquette-1-premier-ecran.png'}); await p.close();

 // M2 téléphone
 const ctx=await b.newContext({...devices['iPhone 13']}); p=await ctx.newPage();
 await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(3000);
 await p.evaluate(()=>{
   const ind=document.querySelector('.hf-indicateurs');
   const t=(n,v,act)=>`<div style="flex:0 0 auto;border-right:1px solid #e2ddd3;padding:6px 12px;${act?'background:#e8eef5;box-shadow:inset 0 -3px #2f6fa3':''}"><div style="display:flex;gap:6px;align-items:center"><span style="font:600 12px system-ui;${act?'background:#1f2633;color:#fff':'background:#efe9dd'};border-radius:5px;padding:2px 6px">${n}</span><span style="font:italic 700 12px Georgia;color:#2f6fa3;border:1px solid #ddd5c5;border-radius:50%;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center">i</span></div><div style="font:600 19px Georgia;margin-top:3px">${v}</div></div>`;
   const strip=document.createElement('div');
   strip.innerHTML='<div style="display:flex;overflow-x:auto;border-top:1px solid #e2ddd3;border-bottom:1px solid #e2ddd3">'+t('CSBM','256 Md€',1)+t('ONDAM','265 Md€')+t('DCSi','353 Md€')+t('Pathologies','213 Md€')+'</div><div style="display:flex;gap:8px;align-items:center;padding:8px 16px;font:14px system-ui;border-bottom:1px solid #e2ddd3"><span style="color:#666">Année</span><select style="font:600 15px system-ui;padding:6px 8px;border-radius:8px;border:1px solid #d8d2c4;background:#f3eee4"><option>2025 (prov.)</option></select><span style="color:#666">comparer à</span><select style="font:15px system-ui;padding:6px 8px;border-radius:8px;border:1px solid #d8d2c4;background:#f3eee4"><option>—</option></select></div>';
   ind.replaceWith(strip);
   const an=document.querySelector('.hf-annees'); if(an) an.style.display='none';
   const h=document.querySelector('.hf-entete h1'); if(h){h.style.fontSize='21px';}
   document.querySelectorAll('.hf-entete button').forEach(b=>{b.style.minHeight='40px';b.style.padding='4px 10px'});
 });
 await p.waitForTimeout(500);
 await p.evaluate(STAMP);
 await p.evaluate(NOTE('Périmètres en ruban défilant (une ligne ; reste à charge et importations au bout du ruban), année et comparaison en deux listes : le diagramme entre dans le premier écran.','left:12px;bottom:12px;max-width:250px'));
 await p.screenshot({path:OUT+'maquette-2-telephone.png'}); await ctx.close();

 // M3 comparaison
 p=await b.newPage({viewport:{width:1440,height:900}});
 await p.goto('http://localhost:8765/index.html?comparer=2021'); await p.waitForTimeout(500);
 await p.selectOption('select','2021'); await p.waitForTimeout(2000);
 await p.evaluate(()=>{
   const ban=[...document.querySelectorAll('div,section')].find(d=>d.innerText&&d.innerText.startsWith('Comparaison 2021')&&d.innerText.length<1200);
   if(ban){ ban.innerHTML='<div style="font:13px system-ui;color:#222;padding:6px 0"><b style="color:#1f5f8b">Comparaison 2021 → 2025</b> · total 256 Md€ contre 221 Md€ (+16,0 %) · inflation +13,6 % · euros courants <a href="#" style="color:#1f5f8b">méthode ▸</a></div><div style="display:flex;gap:14px;align-items:center;font:13px system-ui;padding:2px 0 6px"><span>Colorer les flux selon leur croissance comparée à :</span><span style="display:inline-flex;border:1px solid #1f5f8b;border-radius:6px;overflow:hidden"><span style="background:#1f5f8b;color:#fff;padding:3px 10px">l’inflation (+13,6 %)</span><span style="padding:3px 10px;color:#1f5f8b">la vue (+16,0 %)</span></span><span><span style="display:inline-block;width:26px;height:8px;background:#a5603c;border-radius:2px"></span> plus vite</span><span><span style="display:inline-block;width:26px;height:8px;background:#5b8fc7;border-radius:2px"></span> moins vite</span><span><span style="display:inline-block;width:26px;height:8px;background:#8b8b8b;border-radius:2px"></span> comme la référence</span></div>'; }
   const cb=[...document.querySelectorAll('button')].find(b=>/Couleur des flux/.test(b.innerText)); if(cb) cb.innerHTML='Couleur des flux <b>Croissance</b> ▾';
 });
 await p.evaluate(STAMP);
 await p.evaluate(NOTE('Bandeau de comparaison sur deux lignes ; référence de couleur au choix, <b>inflation par défaut</b> ; le menu « Couleur des flux » affiche l’état réel (« Croissance »). Les couleurs de cette capture restent celles du site (référence : la vue).','right:24px;top:560px'));
 await p.screenshot({path:OUT+'maquette-3-comparaison.png'}); await p.close();

 // M4 fiche
 p=await b.newPage({viewport:{width:1440,height:900}});
 await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(2500);
 await p.getByText('Médecins libéraux',{exact:true}).first().click(); await p.waitForTimeout(1200);
 await p.evaluate(()=>{
   const pan=document.querySelector('.hf-panneau');
   const desc=[...pan.querySelectorAll('p,div')].find(e=>e.children.length===0 && e.textContent.startsWith('Professionnels de santé libéraux'));
   const bloc=document.createElement('div');
   const seg=(l,v,p,c)=>`<div style="display:flex;align-items:center;gap:8px;margin:3px 0"><span style="flex:0 0 150px">${l}</span><span style="flex:0 0 ${p*1.0}px;height:12px;background:${c};border-radius:2px"></span><span style="white-space:nowrap"><b>${p.toString().replace('.',',')} %</b> · ${v}</span></div>`;
   bloc.innerHTML='<div style="font:600 11px system-ui;letter-spacing:.08em;color:#555;margin-bottom:6px">QUI FINANCE · 2025</div>'+seg('Sécurité sociale, État…','21 Md€',74.0,'#2f5f86')+seg('Organismes complémentaires','4,8 Md€',16.8,'#d4a24c')+seg('Ménages (reste à charge)','2,6 Md€',9.2,'#4f9a72')+'<div style="font:600 11px system-ui;letter-spacing:.08em;color:#555;margin:14px 0 6px">SECTEURS CONVENTIONNELS</div><div style="font:13px system-ui">Secteur 1 : 63,8 % · <b>secteur 2 : 36,2 %</b> (dont Optam 17,9 %) <a href="#" style="color:#1f5f8b">tableau ▸</a></div><div style="font:600 11px system-ui;letter-spacing:.08em;color:#555;margin:14px 0 6px">SOMMAIRE DE LA FICHE</div><div style="font:13px system-ui;color:#1f5f8b;line-height:1.7">Définition · Évolution · Secteurs · Revalorisations tarifaires (9) ▸ · Questions (4) · Sources</div>';
   bloc.style.cssText='font:13px system-ui;color:#222;padding:12px 0 14px;border-bottom:1px solid #e5e0d6;margin-bottom:12px';
   if(desc){ desc.parentElement.insertBefore(bloc, desc); desc.style.display='none'; }
 });
 await p.evaluate(STAMP);
 await p.evaluate(NOTE('Fiche : la réponse d’abord (répartition par financeur en %, part du secteur 2), puis un sommaire ; les rubriques longues (revalorisations, 7 000 px aujourd’hui) sont repliées.','left:30px;top:600px'));
 await p.screenshot({path:OUT+'maquette-4-fiche.png'}); await p.close();

 // M5 zoom + menus
 p=await b.newPage({viewport:{width:1440,height:900}});
 await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(2500);
 await p.getByText('Hôpitaux publics',{exact:true}).first().click(); await p.waitForTimeout(800);
 await p.getByRole('button',{name:'Zoomer'}).click(); await p.waitForTimeout(1500);
 await p.evaluate(()=>{
   const nav=document.querySelector('nav');
   if(nav) nav.innerHTML='<span style="font:13px system-ui"><a href="#" style="color:#1f5f8b">Vue d’ensemble</a> › <span style="background:#1f5f8b;color:#fff;border-radius:10px;padding:2px 10px">🔍 Zoom : Hôpitaux publics · 82 Md€</span> <button style="margin-left:10px;font:13px system-ui;border:1px solid #1f5f8b;color:#1f5f8b;background:#fff;border-radius:6px;padding:2px 10px">Sortir du zoom (Échap)</button></span>';
   const r=[...document.querySelectorAll('button')].find(b=>/Retour/.test(b.innerText)); if(r) r.textContent='Sortir du zoom';
   const ex=[...document.querySelectorAll('button')].find(b=>b.innerText.trim().startsWith('Exporter'));
   if(ex){ const m=document.createElement('div'); m.innerHTML='<div style="font:600 11px system-ui;letter-spacing:.08em;color:#555;padding:4px 12px">TÉLÉCHARGER CETTE VUE</div>'+['Image PNG','Image SVG','Classeur Excel (flux, nœuds, séries, sources)','Données CSV','Jeu de données complet (JSON)'].map(x=>'<div style="padding:5px 12px">'+x+'</div>').join('')+'<div style="border-top:1px solid #e5e0d6;margin:4px 0"></div><div style="font:600 11px system-ui;letter-spacing:.08em;color:#555;padding:4px 12px">PARTAGER</div>'+['Copier le lien de cette vue','Copier le code d’intégration','Imprimer'].map(x=>'<div style="padding:5px 12px">'+x+'</div>').join('')+'<div style="border-top:1px solid #e5e0d6;margin:4px 0"></div><div style="padding:5px 12px">Voir le tableau des flux</div>';
     m.style.cssText='position:fixed;right:118px;top:204px;width:300px;background:#fff;border:1px solid #d8d2c4;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.18);font:13px system-ui;color:#222;z-index:9000;padding:6px 0'; document.body.appendChild(m); }
 });
 await p.evaluate(STAMP);
 await p.evaluate(NOTE('État de zoom explicite dans le fil d’Ariane et dans la fiche (« Sortir du zoom » au lieu de « ← Retour »). Menu « Exporter » scindé : télécharger / partager.','left:30px;top:640px'));
 await p.screenshot({path:OUT+'maquette-5-zoom-exporter.png'}); await p.close();
 await b.close();})();
