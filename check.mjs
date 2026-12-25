import { launchConfigIssues, launchContentIssues, isLaunchTextFile } from './launch-gate.mjs';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('public'); let failures=0, count=0;
const config=JSON.parse(await readFile('site.config.json','utf8'));
const credentialsComplete=['name','licenseNumber','licenseAuthority','verifiedOn'].every(k=>config.partnerInstaller[k]?.trim()) && !/\[[^\]]+\]/.test(config.partnerInstaller.name);
async function walk(dir){return (await Promise.all((await readdir(dir,{withFileTypes:true})).map(d=>d.isDirectory()?walk(path.join(dir,d.name)):[path.join(dir,d.name)]))).flat()}
const files=await walk(root); const htmls=files.filter(f=>f.endsWith('.html'));
for (const file of files) { const data=await readFile(file); const text=data.toString('utf8'); if (text.toLowerCase().includes('havenhill')) { console.error(`${path.relative(root,file)}: Forbidden private location`); failures++; } if (/irondale/i.test(text)) { console.error(`${path.relative(root,file)}: Irondale appears in built output`); failures++; } }
const home=await readFile(path.join(root,'index.html'),'utf8');
if (/irondale/i.test(JSON.stringify(config))) { console.error('site.config.json: Irondale appears in site config'); failures++; }
if (/irondale/i.test(await readFile('content/pages.json','utf8') + await readFile('content/guides.json','utf8'))) { console.error('content: Irondale appears in source content'); failures++; }
function fail(file,msg){console.error(`${path.relative(root,file)}: ${msg}`);failures++}
for(const file of htmls){const html=await readFile(file,'utf8');count++;
 for(const m of html.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)){let url=m[1].replaceAll('&amp;','&');if(/^(?:https?:|tel:|mailto:|data:|\/\/)/i.test(url))continue;const [pathname,fragment]=url.split('#');let target=pathname?path.resolve(pathname.startsWith('/')?root:path.dirname(file),pathname.replace(/^\//,'')):file;if(!target.startsWith(root+path.sep)&&target!==root){fail(file,`Link escapes public: ${url}`);continue}try{let info=await stat(target);if(info.isDirectory()){target=path.join(target,'index.html');await stat(target)}if(fragment&&target.endsWith('.html')){const dest=await readFile(target,'utf8');if(!new RegExp(`\\bid=["']${fragment.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}["']`).test(dest))fail(file,`Missing fragment: ${url}`)}}catch{fail(file,`Broken link: ${url}`)}}
 for(const m of html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){try{JSON.parse(m[1])}catch(e){fail(file,`Invalid JSON-LD: ${e.message}`)}}
 const text=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
 for(const pattern of [/FEMA-approved/i,/ICC 500 certified/i,/testimonial/i,/\bstars?\b/i,/\bcertified\b/i,/aggregateRating/i,/LocalBusiness/i,/HomeAndConstructionBusiness/i,/streetAddress/i,/\b(?:we(?:'re| are)|our (?:company|business|team|installers?) (?:is|are)|(?:we|our company) (?:are|is))\s+(?:a\s+)?licensed\b/i])if(pattern.test(html)||pattern.test(text))fail(file,`Forbidden phrase matching ${pattern}`);

 const credits=await readFile('docs/image-credits.md','utf8');
 const imgs=[...html.matchAll(/<img\b[^>]*>/gi)].map(m=>m[0]);
 if(imgs.filter(tag=>/fetchpriority="high"/i.test(tag)).length>1) fail(file,'More than one high-priority image');
 for(const tag of imgs){
  const src=tag.match(/\bsrc="([^"]+)"/i)?.[1];
  if(!src?.startsWith('/assets/img/') || src.includes('..')) {fail(file,'Image source must be under /assets/img/'); continue}
  try {const info=await stat(path.join(root,src)); if(/fetchpriority="high"/i.test(tag)&&info.size>160*1024) fail(file,'Hero image exceeds 160 KB')} catch {fail(file,`Missing image ${src}`)}
  if(!credits.includes(path.basename(src))) fail(file,`Image missing from credits: ${src}`);
  for(const name of ['width','height','alt']) if(!new RegExp(`\\b${name}="[^"]+"`,'i').test(tag)) fail(file,`Image missing ${name}`);
  if(!/decoding="async"/i.test(tag)||!/(?:loading="lazy"|fetchpriority="high")/i.test(tag)) fail(file,'Image missing decoding or loading priority');
 }
 for(const match of html.matchAll(/(?:srcset)="([^"]+)"/gi)) for(const entry of match[1].split(',')){const src=entry.trim().split(/\s+/)[0]; if(src.startsWith('/assets/img/')) {if(!credits.includes(path.basename(src))) fail(file,`Image missing from credits: ${src}`); try{await stat(path.join(root,src))}catch{fail(file,`Missing image ${src}`)}}}
 if((html.match(/class="[^"]*\bcard-row\b[^"]*"/g)||[]).length>1) fail(file,'More than one card row');
 const sticky=html.match(/<div class="sticky\b[^"]*"[^>]*>([\s\S]*?)<\/div>/)?.[1];
 if(!sticky) fail(file,'Missing sticky action bar');
 const quoteLink=/<a\b[^>]*href="(?:\/)?#quote"[^>]*>Request a quote<\/a>/;
 if(!quoteLink.test(sticky||'')) fail(file,'Sticky bar missing quote link');
 for(const hero of html.matchAll(/<section class="hero\b[\s\S]*?<\/section>/g)) { const actions=hero[0].match(/<div class="actions">([\s\S]*?)<\/div>/); if(actions && !quoteLink.test(actions[1]) && !(file===path.join(root,'index.html') && /<a\b[^>]*href="#hero-quote-slot"[^>]*>Request a quote<\/a>/.test(actions[1]))) fail(file,'Hero actions missing quote link'); }
 if(/Get a Free Quote|Free Quote/i.test(html)) fail(file,'Obsolete quote label');
 if(process.env.SITE_PREVIEW_BUILD==='1' || config.indexing!==true || launchConfigIssues(config).length){if(/<(?:form|input)\b|tel:|Calls may be recorded/i.test(html))fail(file,'Preview contains an active form, input, phone link or recording notice')}
 if(file===path.join(root,'index.html') && config.ownerNote && !config.ownerNote.approved && (process.env.SITE_PREVIEW_BUILD==='1' || config.indexing!==true || launchConfigIssues(config).length)) {
  const note=html.match(/<section class="content owner">([\s\S]*?)<\/section>/)?.[1]||'';
  if(!note.includes("Draft, pending Tyler&#39;s approval")) fail(file,'Missing owner note draft label');
  const noteText=note.match(/<div class="owner-text">([\s\S]*?)<\/div>/)?.[1]||'';
  if(!noteText || /\d|\b(?:years|installed|certified|licensed)\b/i.test(noteText)) fail(file,'Owner note contains prohibited wording');
 }
 if (!credentialsComplete && /class="credential-cell"/.test(html)) fail(file, 'Credential trust cell rendered without complete partner credentials');

}
// Validate the source references against the variables emitted in the generated root.
const sourceCss=await readFile('assets/style.css','utf8');
const builtCss=await readFile('public/assets/style.css','utf8');
const rootRule=builtCss.match(/:root\s*\{([^}]*)\}/);
if(!rootRule) fail(path.join(root,'assets/style.css'),'Missing generated :root');
const defined=new Set([...((rootRule?.[1]||'').matchAll(/(--[\w-]+)\s*:/g))].map(m=>m[1]));
for(const name of new Set([...sourceCss.matchAll(/var\(\s*(--[\w-]+)/g)].map(m=>m[1]))) if(!defined.has(name)) fail(path.join(root,'assets/style.css'),`Undefined CSS variable ${name}`);
const seen=new Map(), areaHeadings=new Map(), areaSentences=new Map();
for(const city of config.cities){
 const file=path.join(root,'areas',city.toLowerCase().replaceAll(' ','-')+'-al','index.html');
 const html=await readFile(file,'utf8');
 const repeated = ["Bring photographs or available property plans to the conversation if you have them.","Ask what remains uncertain, who will investigate it, and how a change would be documented before additional work is authorized.","Request a clear explanation of the proposed location, the work needed to prepare it, and any assumptions that should be checked during a site visit.","Compare how each proposal affects daily routines as well as the eventual shelter.","A written description of responsibilities, access and restoration helps you evaluate the practical differences between installers.","Household needs can change, so discuss entry, usable space and the care the equipment will need over time.","Ask for instructions and keep the access route clear as part of your regular property routine."];
 for(const sentence of repeated) if(html.includes(sentence)) fail(file,`Repeated area sentence: ${sentence}`);
 const intro=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]||'';
 const body=[...html.matchAll(/<section class="content area-copy">([\s\S]*?)<\/section>/g)].map(m=>m[1]).join(' ');
 const faq=html.match(/<section class="content faq-section">([\s\S]*?)<\/section>/)?.[1]||'';
 const plain=x=>x.replace(/<[^>]*>/g,' ').replace(/&(?:amp|lt|gt|quot|#\d+);/g,' ').replace(/\s+/g,' ').trim();
 const words=plain(intro+' '+body+' '+faq).match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)||[];
 console.log(`${city}: ${words.length} words`);
 if(words.length<400 || words.length>700) fail(file,`Area page has ${words.length} words; expected 400–700`);
 const box=body.match(/<div class="county-resources">([\s\S]*?)<\/div>/)?.[1]||'';
 if(!box.includes(`Local resources for ${city} homeowners`) || !box.includes(`href="${config.cityResources[city].officeUrl}"`) || !box.includes('December 8, 2026') || !config.cityCounties[city].some(n=>box.includes(config.countyResources[n].alertUrl))) fail(file,'Missing local resources, office, alert link or check date');
 const banned=['For this decision','In this situation','As part of that discussion','For the proposed project','relevant professional','for another perspective on your project','the resources below','discuss the details with'];
 for(const phrase of banned) if(plain(intro+' '+body+' '+faq).toLowerCase().includes(phrase.toLowerCase())) fail(file,`Banned area phrase: ${phrase}`);
 if(/(?:^|[.!?]\s+)When comparing options,/i.test(plain(intro+' '+body+' '+faq))) fail(file,'Banned sentence opening');
 const counties=config.cityCounties[city];
 const visible=plain(intro+' '+body+' '+faq);
 if(counties.length===1 && counties[0]!=='Jefferson' && /Jefferson County EMA|JCEMA/i.test(visible)) fail(file,'Wrong county EMA');
 if(counties.length===1 && counties[0]==='Jefferson' && /Shelby County EMA|ShelbyALerts|St\. Clair County EMA/i.test(visible)) fail(file,'Wrong county EMA');
 const uniqueText=plain(intro+' '+body.replace(/<div class="county-resources">[\s\S]*?<\/div>/,'').replace(/<figure\b[\s\S]*?<\/figure>/g,'')+' '+faq);
 for(const sentence of uniqueText.split(/(?<=[.!?])\s+/)){if(sentence.length<=40)continue; if(areaSentences.has(sentence)&&areaSentences.get(sentence)!==city)fail(file,`Sentence duplicated from ${areaSentences.get(sentence)}: ${sentence}`); else areaSentences.set(sentence,city)}
 for(const county of config.cityCounties[city]) if(!box.includes(county+' County')) fail(file,`County resources missing ${county}`);
 if((faq.match(/<details>/g)||[]).length<3) fail(file,'Fewer than three area FAQ items');
 const sections=[...body.matchAll(/<h2>([^<]+)<\/h2>/g)].map(m=>m[1]).filter(h=>!h.startsWith('Local resources for ') && !['Related guides','Nearby areas'].includes(h));
 if(sections.length<3) fail(file,'Fewer than three area sections');
 for(const h of sections){if(areaHeadings.has(h)) fail(file,`Section heading duplicated from ${areaHeadings.get(h)}: ${h}`);else areaHeadings.set(h,city)}
 if(new Set([...body.matchAll(/href="(\/guides\/[^"/]+\/)"/g)].map(m=>m[1])).size<2) fail(file,'Fewer than two guide links');
 const nearby=body.match(/<h2>Nearby areas<\/h2><div class="pills">([\s\S]*?)<\/div>/)?.[1]||'';
 const links=[...nearby.matchAll(/href="(\/areas\/[^"/]+\/)"/g)].map(m=>m[1]);
 const valid=config.cities.filter(c=>c!==city).map(c=>`/areas/${c.toLowerCase().replaceAll(' ','-')}-al/`);
 if(links.length!==3||new Set(links).size!==3||links.some(l=>!valid.includes(l))) fail(file,'Nearby links must identify exactly three other city pages');
 for(const match of ('<p>'+intro+'</p> '+body+' '+faq).matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/g)){
  const paragraph=plain(match[1]); if(paragraph.length<=120)continue;
  if(seen.has(paragraph)&&seen.get(paragraph)!==city)fail(file,`Paragraph duplicated from ${seen.get(paragraph)}: ${paragraph.slice(0,80)}…`);else seen.set(paragraph,city);
 }
}
if(failures){console.error(`${failures} check(s) failed.`);process.exitCode=1}else console.log(`Checked ${count} HTML pages: internal links, JSON-LD, and prohibited claims passed.`);

if(process.argv.includes('--launch')) {
 for (const issue of launchConfigIssues(config)) fail(root, issue);
 for (const file of files.filter(isLaunchTextFile)) for (const issue of launchContentIssues(await readFile(file,'utf8'), file.endsWith('.html'))) fail(file, issue);
 if(failures) process.exitCode=1; else console.log('Launch placeholder gate passed.');
}

// Cross-check generated pages against the sitemap and their structured metadata.
const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const base = `https://${config.domain}`;
const indexedUrls = [];
const titles = new Map(), descriptions = new Map();
for (const file of htmls) {
 const html = await readFile(file, 'utf8');
 const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim();
 const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1]?.trim();
 if(description && (description.replace(/&(?:#\d+|\w+);/g, 'x').length > 160 || !/[.!?]$/.test(description))) fail(file,'Meta description must end with sentence punctuation and be at most 160 characters');
 if(description && /…|\.\.\./.test(description)) fail(file,'Meta description contains an ellipsis');
 for (const [name, value, seen] of [['title', title, titles], ['meta description', description, descriptions]]) {
  if (!value) fail(file, `Missing ${name}`);
  else if (seen.has(value)) fail(file, `Duplicate ${name}: ${value}`);
  else seen.set(value, file);
 }
 const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
 if (!canonical) fail(file, 'Missing canonical URL');
 const relative = path.relative(root, file).replaceAll(path.sep, '/');
 const url = base + (relative === 'index.html' ? '/' : relative === '404.html' ? '/404.html' : '/' + relative.replace(/index\.html$/, ''));
 // Preview's global noindex does not change which pages are intended for the sitemap.
 const excluded = ['/404.html', '/thank-you/', ...(config.indexTaxCredit === true ? [] : ['/tax-credit/'])].includes(url.slice(base.length));
 if (!excluded) indexedUrls.push(url);
 const schemas = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].flatMap(m => { try { const x=JSON.parse(m[1]); return Array.isArray(x)?x:[x]; } catch { return []; } });
 if (!excluded && !['/','/privacy/','/terms/'].includes(url.slice(base.length)) && !schemas.some(x=>x['@type']==='BreadcrumbList')) fail(file, 'Missing BreadcrumbList');
 if (relative.startsWith('guides/') && relative !== 'guides/index.html' && (!/<h2>Sources<\/h2>/.test(html) || !/href="https:\/\//.test(html))) fail(file, 'Guide needs a Sources section and an HTTPS source link');
}
for (const url of sitemapUrls) if (!indexedUrls.includes(url)) fail(path.join(root,'sitemap.xml'), `Unexpected or missing page: ${url}`);
for (const url of indexedUrls) if (!sitemapUrls.includes(url)) fail(path.join(root,'sitemap.xml'), `Page missing from sitemap: ${url}`);
if (new Set(sitemapUrls).size !== sitemapUrls.length) fail(path.join(root,'sitemap.xml'), 'Duplicate sitemap URL');
if (process.env.SITE_PREVIEW_BUILD==='1' || config.indexing !== true || launchConfigIssues(config).length || config.phone?.confirmed !== true) {
 const digits = config.phone.display.replace(/\D/g, '');
 for (const file of files.filter(f=>!f.includes('/assets/img/'))) {
  const data = await readFile(file, 'utf8');
  if (/tel:/i.test(data) || data.includes(config.phone.display) || data.includes(digits) || /Calls may be recorded/i.test(data) || /\[CALL-TRACKING PROVIDER\]/.test(data)) fail(file, 'Unconfirmed or preview phone rendered');
 }
}
if (failures) process.exitCode=1;

// Verify the editorial content independently of navigation, footer, and structured data.
for (const file of htmls) {
 const relative=path.relative(root,file).replaceAll(path.sep,'/');
 const isGuide=relative.startsWith('guides/') && relative!=='guides/index.html';
 const isCost=relative==='cost-guide/index.html';
 const html=await readFile(file,'utf8');
 const visible=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<[^>]*>/g,' ');
 if (/will review engineered drawings|after April and May/i.test(visible)) fail(file,'Forbidden outdated editorial claim');
 if (/FEMA[- ](?:approved|certified)/i.test(visible)) fail(file,'Forbidden FEMA approval or certification claim');
 if (!isGuide && !isCost) continue;
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||'';
 const editorial=main.replace(/<section class="hero"[\s\S]*?<\/section>/i,' ').replace(/<section class="band"[\s\S]*?<\/section>/gi,' ').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<[^>]*>/g,' ');
 const words=editorial.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)||[];
 if(isGuide) console.log(`${relative}: ${words.length} words`);
 if(words.length<700) fail(file,`Editorial body has ${words.length} words; minimum is 700`);
 if(!/<h2>Sources<\/h2>/.test(main)) fail(file,'Missing Sources section');
 if(isGuide){
  if(!/<h2>Key takeaways<\/h2>/.test(main)) fail(file,'Missing Key takeaways');
  if((main.match(/<details>/g)||[]).length<4) fail(file,'Fewer than four FAQ items');
  const sources=main.match(/<h2>Sources<\/h2>([\s\S]*?)(?:<h2>|<\/section>)/)?.[1]||'';
  if((sources.match(/href="https:\/\//g)||[]).length<2) fail(file,'Sources must contain at least two HTTPS links');
  if(!/Last reviewed/.test(main)) fail(file,'Missing Last reviewed date');
  for(const amount of editorial.match(/\$\s*[\d,]+(?:\.\d+)?(?:\s+million)?/gi)||[]) if(!/^\$(?:3,000|2,000,000|2 million)$/i.test(amount)) fail(file,`Unexpected dollar amount: ${amount}`);
  if(/\$(?!\s*\d)/.test(editorial)) fail(file,'Unexpected dollar sign');
 }
}
if(failures) process.exitCode=1;

const areaHub=await readFile(path.join(root,'areas/index.html'),'utf8');
for(const city of config.cities){const url=`/areas/${city.toLowerCase().replaceAll(' ','-')}-al/`;if(!areaHub.includes(`href="${url}"`))fail(path.join(root,'areas/index.html'),`Missing city link: ${city}`)}
for(const url of ['/areas/','/guides/','/cost-guide/','/faq/',...config.cities.map(c=>`/areas/${c.toLowerCase().replaceAll(' ','-')}-al/`),...JSON.parse(await readFile('content/guides.json','utf8')).map(g=>`/guides/${g.slug}/`)]) if(!sitemapUrls.includes(base+url)) fail(path.join(root,'sitemap.xml'),`Required URL missing: ${url}`);
if(config.indexTaxCredit !== true && sitemapUrls.includes(base+'/tax-credit/')) fail(path.join(root,'sitemap.xml'),'Noindex tax credit included');
if(failures) process.exitCode=1;

for (const file of htmls) {
 const html = await readFile(file, 'utf8');
 if (html.includes('class="eyebrow"') || html.includes('→')) fail(file, 'Forbidden eyebrow or text arrow');
}
const taxSection = home.match(/<section[^>]*id="tax-credit"[^>]*>([\s\S]*?)<\/section>/)?.[1] || '';
if (!taxSection || !taxSection.includes('up to') || !taxSection.includes('50%') || !taxSection.includes('https://ema.alabama.gov/resources/alabama-storm-shelter-tax-credit/')) fail(path.join(root,'index.html'), 'Tax credit section missing required content');
let fontBytes = 0;
for (const file of files.filter(f => f.includes('/assets/fonts/') && f.endsWith('.woff2'))) fontBytes += (await stat(file)).size;
if (fontBytes > 70 * 1024) fail(path.join(root,'assets/fonts'), 'Font files exceed 70 KB');
for (const file of files.filter(f => /\.(?:html|css|js|txt)$/.test(f))) if (/barlow/i.test(await readFile(file,'utf8'))) fail(file, 'Barlow reference remains');
if (config.indexing === true && launchConfigIssues(config).length === 0) {
 const robots = await readFile(path.join(root,'robots.txt'),'utf8');
 if (!/^User-agent: \*\nAllow: \/\nSitemap: /m.test(robots)) fail(path.join(root,'robots.txt'), 'Indexing requires Allow: / and a sitemap');
 const headers = await readFile('netlify.toml','utf8');
 if (/X-Robots-Tag/i.test(headers)) fail(path.join(root,'robots.txt'), 'Indexing build still has X-Robots-Tag');
 if (!/name="quote"/.test(home) || !/data-netlify="true"/.test(home) || !/action="\/thank-you\/"/.test(home) || !/netlify-honeypot="bot-field"/.test(home) || !/name="consent_calls_texts"/.test(home) || !/name="consent_text_version" value="2026-12-v2"/.test(home)) fail(path.join(root,'index.html'), 'Live quote form is missing required Netlify fields');
 if (/name="robots" content="noindex/.test(home)) fail(path.join(root,'index.html'), 'Home page is still noindex');
 if (!home.includes('<meta name="google-site-verification" content="3tZvh2LcHbwEVmWvLJ9m_V0uILz9F_ATGpJJcG6J0Rk">')) fail(path.join(root,'index.html'), 'Home page is missing Google Search Console verification');
 const quoteForms = [...home.matchAll(/<form\b[^>]*name="quote"[^>]*>[\s\S]*?<\/form>/g)].map(m => m[0]);
 if (quoteForms.length !== 2 || !/id="hero-quote"/.test(home) || !/id="quote"/.test(home)) fail(path.join(root,'index.html'), 'Home page must include both #hero-quote and #quote forms');
 const fieldNames = form => [...form.matchAll(/\bname="([^"]+)"/g)].map(m => m[1]).filter(name => name !== 'quote').sort().join(',');
 if (quoteForms.length === 2 && fieldNames(quoteForms[0]) !== fieldNames(quoteForms[1])) fail(path.join(root,'index.html'), 'Hero and bottom quote forms must use matching field names');
 for (const form of quoteForms) {
  if (!/data-netlify="true"/.test(form) || !/action="\/thank-you\/"/.test(form) || !/netlify-honeypot="bot-field"/.test(form) || !/name="bot-field"/.test(form) || !/name="consent_calls_texts"/.test(form) || !/name="consent_text_version" value="2026-12-v2"/.test(form)) fail(path.join(root,'index.html'), 'Quote form is missing honeypot, consent, or thank-you fields');
 }
}
for (const file of htmls) {
 const html = await readFile(file, 'utf8');
 if (/data-netlify-recaptcha/i.test(html)) fail(file, 'Netlify reCAPTCHA attribute remains');
}
if (failures) process.exitCode = 1;
