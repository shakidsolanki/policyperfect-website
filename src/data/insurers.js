/**
 * Insurers registered with IRDAI, from the lists on irdai.gov.in dated 24 December 2026.
 * The owner chose these: the main life insurers, every health insurer and every general insurer except ACKO and AIC.
 * `tint` is the header colour of the insurer's own site, for logos drawn in white.
 */
const lifeAndHealth = [
  ['LIC', 'lic.webp', 'https://licindia.in/'],
  ['HDFC Life', 'hdfclife.webp', 'https://www.hdfclife.com/'],
  ['Star Health', 'star.svg', 'https://www.starhealth.in/'],
  ['SBI Life', 'sbilife.svg', 'https://www.sbilife.co.in/'],
  ['ICICI Life', 'icicilife.svg', 'https://www.icicilife.com/', 'linear-gradient(#ef7f18, #be2a2a)'],
  ['Care Health', 'care.svg', 'https://www.careinsurance.com/'],
  ['Axis Max Life', 'axismaxlife.svg', 'https://www.axismaxlife.com/'],
  ['Tata AIA Life', 'tataaia.svg', 'https://www.tataaia.com/'],
  ['Niva Bupa', 'nivabupa.svg', 'https://www.nivabupa.com/'],
  ['Bajaj Life', 'bajajlife.svg', 'https://www.bajajlifeinsurance.com/', '#005dac'],
  ['Kotak Life', 'kotaklife.webp', 'https://www.kotaklife.com/', '#da251c'],
  ['Aditya Birla Health', 'birlahealth.webp', 'https://www.adityabirlacapital.com/healthinsurance'],
  ['ManipalCigna', 'manipalcigna.webp', 'https://www.manipalcigna.com/'],
  ['Galaxy Health', 'galaxy.webp', 'https://www.galaxyhealth.com/'],
  ['Narayana Health', 'narayana.svg', 'https://www.narayanahealth.insurance/'],
  ['Prudential Health', 'prudential.svg', 'https://prudentialhealth.in/'],
];

const general = [
  ['New India Assurance', 'newindia.webp', 'https://www.newindia.co.in/'],
  ['ICICI Lombard', 'lombard.webp', 'https://www.icicilombard.com/', 'linear-gradient(#ef7f18, #be2a2a)'],
  ['Bajaj General', 'bajajgeneral.webp', 'https://www.bajajgeneralinsurance.com/'],
  ['HDFC ERGO', 'hdfcergo.webp', 'https://www.hdfcergo.com/'],
  ['Tata AIG', 'tataaig.webp', 'https://www.tataaig.com/'],
  ['United India', 'united.webp', 'https://uiic.co.in/'],
  ['Digit Insurance', 'godigit.svg', 'https://www.godigit.com/'],
  ['SBI General', 'sbigeneral.webp', 'https://www.sbigeneral.in/'],
  ['Oriental Insurance', 'oriental.webp', 'https://orientalinsurance.org.in/'],
  ['National Insurance', 'national.svg', 'https://nationalinsurance.nic.co.in/'],
  ['IndusInd General', 'indusind.webp', 'https://www.indusindinsurance.com/'],
  ['IFFCO Tokio', 'iffcotokio.svg', 'https://www.iffcotokio.co.in/'],
  ['Chola MS', 'chola.webp', 'https://www.cholainsurance.com/'],
  ['Royal Sundaram', 'royal.webp', 'https://www.royalsundaram.in/'],
  ['Generali Central', 'generalicentral.svg', 'https://www.generalicentralinsurance.com/'],
  ['Universal Sompo', 'sompo.svg', 'https://www.universalsompo.com/'],
  ['Zurich Kotak', 'zurichkotak.webp', 'https://www.zurichkotak.com/'],
  ['Shriram General', 'shriramgi.webp', 'https://www.shriramgi.com/'],
  ['Liberty General', 'liberty.webp', 'https://www.libertyinsurance.in/'],
  ['Magma General', 'magma.svg', 'https://www.magmainsurance.com/'],
  ['Zuno', 'zuno.svg', 'https://www.hizuno.com/'],
  ['Raheja QBE', 'raheja.webp', 'https://www.rahejaqbe.com/'],
  ['Navi', 'navi.svg', 'https://navi.com/insurance'],
  ['Kshema', 'kshema.svg', 'https://kshema.co/', '#13261c'],
  ['ECGC', 'ecgc.webp', 'https://main.ecgc.in/'],
  ['Kiwi Insurance', 'kiwi.svg', 'https://www.kiwiinsurance.com/'],
  ['ProTec General', 'protec.webp', 'https://protecgeneral.co.in/'],
];

const toInsurer = ([name, logo, url, tint = '']) => ({ name, logo: `/insurers/${logo}`, url, tint });

export const insurers = { life: lifeAndHealth.map(toInsurer), general: general.map(toInsurer) };
