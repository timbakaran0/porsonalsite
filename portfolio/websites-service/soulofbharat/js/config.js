/**
 * Global Configuration for Soul of Bharat Website (soulofbharate)
 */
const SITE_CONFIG = {
  SITE_NAME: 'Soul of Bharat',
  TAGLINE: 'Soul of Bharat — Find the India that finds you.',
  BASE_URL: 'https://timbakaran.in/portfolio/websites-service/soulofbharat/',
  FORM_ENDPOINT: '', // Formspree or Netlify endpoint. When empty, falls back to mailto:connect@timbakaran.in
  MAKER: {
    name: 'Karan Timba',
    email: 'connect@timbakaran.in',
    phone: '+919428752122',
    phoneDisplay: '+91 94287 52122',
    website: 'https://timbakaran.in',
    whatsappUrl: 'https://wa.me/919428752122?text=Hi%20Karan%2C%20I%20saw%20your%20Soul%20of%20Bharat%20website',
    github: 'https://github.com/timbakaran0',
    linkedin: 'https://www.linkedin.com/in/karantimba/',
    instagram: 'https://www.instagram.com/timba_karan_0077/',
    x: 'https://x.com/TimbaKaran007'
  }
};

if (typeof window !== 'undefined') {
  window.SITE_CONFIG = SITE_CONFIG;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SITE_CONFIG;
}
