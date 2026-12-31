export const site = {
  name: 'Policy Perfect Insurance',
  url: 'https://policyperfect.in',
  phone: '+91 75749 48768',
  whatsapp: '+91 75749 48768',
  email: 'shakidsolanki@policyperfect.in',
  addressLines: ['D-217, 2nd Floor, Joyos Hubtown', 'Modhera Circle, near GSRTC Bus Port', 'Mahesana (Mehsana), Gujarat 384002'],
  hours: 'Monday to Saturday, 9 am to 7 pm',
  sunday: 'Sunday by appointment',
  mapUrl: 'https://maps.app.goo.gl/cgF46dno89hEn7FT9',
  // Our place on Google Maps, for the map on the contact page.
  mapEmbed: 'https://www.google.com/maps?cid=4648868303212310317&hl=en&output=embed',
  since: '1 August 2024',
  logo: '/policy-perfect-logo-1200.webp',
  // Shown in the footer and legal pages once filled, e.g. 'IRDAI registration no. ...'
  registration: '',
};

// Only the original bundled PNG has a lossless twin. Keep custom uploads intact.
export const displayLogo = () => import.meta.env.PROD && site.logo === '/logo.png' ? '/brand-lossless.webp' : site.logo;

/** 10 digits are taken as an Indian number. */
export const phoneDigits = (number) => {
  const digits = number.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
};

export const telLink = () => `tel:+${phoneDigits(site.phone)}`;
export const whatsappLink = (text) => `https://wa.me/${phoneDigits(site.whatsapp)}?text=${encodeURIComponent(text)}`;
