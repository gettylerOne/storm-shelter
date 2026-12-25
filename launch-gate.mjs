import path from 'node:path';
export const isLaunchTextFile = file => ['.html','.xml','.txt','.json','.css','.js','.toml','.md'].includes(path.extname(file).toLowerCase()) || ['_redirects','_headers'].includes(path.basename(file));
export const validLaunchField = value => typeof value === 'string' && !!value.trim() && !/[\[\]]|TODO|TBD|XXX/i.test(value);
export const validLaunchEmail = value => validLaunchField(value) && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value);
export const phoneLaunchLive = config => config.phone?.confirmed === true;
export function launchConfigIssues(config) {
 const issues=[];
 if (config.indexing !== true) issues.push('Launch blocked: indexing is disabled');
 const required = {'partnerInstaller.name': config.partnerInstaller?.name, 'legal.operator': config.legal?.operator, 'legal.privacyEmail': config.legal?.privacyEmail, 'legal.effectiveDate': config.legal?.effectiveDate};
 for (const [name, value] of Object.entries(required)) if (!validLaunchField(value)) issues.push(`Invalid launch config: ${name}`);
 if (phoneLaunchLive(config)) {
  if (!validLaunchField(config.legal?.callTrackingProvider)) issues.push('Invalid launch config: legal.callTrackingProvider');
  const phone = config.phone?.display;
  if (typeof phone !== 'string' || !/^\([2-9]\d{2}\) [2-9]\d{2}-\d{4}$/.test(phone) || /000-0000|\[|\]|TODO|TBD|XXX/i.test(phone)) issues.push('Invalid or placeholder launch phone number');
 }
 if (typeof config.legal?.privacyEmail !== 'string' || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(config.legal.privacyEmail)) issues.push('Invalid launch privacy email');
 return issues;
}
export function launchContentIssues(data, isHtml) {
 const issues=[];
 if (isHtml && (/and {2,}may call/i.test(data) || /with ,/i.test(data))) issues.push('Malformed generated consent or sharing text');
 const patterns=[/000-0000/g,/2050000000/g,/\{\{TRACKING_PHONE\}\}/g,/G-XXXXXXXXXX/g,/RECAPTCHA_SITE_KEY/g,/TODO/g,/\[[A-Z][A-Z0-9_ '&;#\/ -]*\]/g];
 for(const pattern of patterns){const matches=[...new Set(data.match(pattern)||[])]; if(matches.length) issues.push(`Launch placeholder: ${matches.join(', ')}`);}
 return issues;
}
