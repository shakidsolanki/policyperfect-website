export const site = {
  name: 'Policy Perfect Insurance',
  url: 'https://policyperfect.co.in',
  phone: '+91 75749 48768',
  whatsapp: '+91 75749 48768',
  email: 'policyperfect.1@gmail.com',
  addressLines: ['D-217, Joyos Hubtown, Modhera Circle', 'Near GSRTC Bus Port, Mahesana', 'Gujarat 384001'],
  hours: 'Monday to Saturday, 9 am to 7 pm',
  sunday: 'Sunday by appointment',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Joyos+Hubtown+Modhera+Circle+Mahesana+384001',
  since: '1 August 2024',
  logo: '/logo.png',
  // Shown in the footer and legal pages once filled, e.g. 'IRDAI registration no. ...'
  registration: '',
};

/** 10 digits are taken as an Indian number. */
export const phoneDigits = (number) => {
  const digits = number.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
};

export const telLink = () => `tel:+${phoneDigits(site.phone)}`;
export const whatsappLink = (text) => `https://wa.me/${phoneDigits(site.whatsapp)}?text=${encodeURIComponent(text)}`;
