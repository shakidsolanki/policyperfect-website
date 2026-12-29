// The previous website kept customer records and sample logins in every
// visitor's browser. Remove what it left behind.
const OLD_KEYS = [
  'banner_settings', 'active_policies', 'policy_leads', 'endorsement_requests', 'claim_intimations',
  'support_chats', 'announcement_bar', 'homepage_offers', 'quick_links', 'site_contact', 'site_logo',
  'about_text', 'system_users', 'contact_inquiries', 'cashless_garages', 'renewal_requests',
  'insurance_products', 'blogs', 'faqs', 'testimonials', 'system_settings', 'seo_settings',
];

export const clearOldSiteData = () => {
  try {
    OLD_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    // Storage can be blocked by the browser. There is nothing to clear then.
  }
};
