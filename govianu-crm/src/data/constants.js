// Business platforms in the Govianu group. Each has its own colour,
// used consistently across badges, charts and the pipeline.
export const PLATFORMS = [
  { id: 'pmb', name: 'PartnerMyBusiness.ai', short: 'PartnerMyBusiness', color: '#0E9F9A' },
  { id: 'rms', name: 'RentMySite.ai', short: 'RentMySite', color: '#D9822B' },
  { id: 'nomad', name: 'NomadLivings.com', short: 'NomadLivings', color: '#2F9E5E' },
  { id: 'govianu', name: 'Govianu.com', short: 'Govianu', color: '#3D6FE0' },
];

export const STAGES = [
  'New',
  'Contacted',
  'Interested',
  'Site Visit',
  'Negotiation',
  'Converted',
  'Lost',
];

export const STAGE_COLORS = {
  New: '#3D6FE0',
  Contacted: '#0891B2',
  Interested: '#7C5CDB',
  'Site Visit': '#C98A12',
  Negotiation: '#E0662B',
  Converted: '#2F9E5E',
  Lost: '#8A94A6',
};

export const SOURCES = [
  'Website',
  'WhatsApp',
  'Earnings calculator',
  'Referral',
  'Google Ads',
  'Instagram',
  'Facebook',
  'Walk-in',
];

export const EMPLOYEES = [
  'Priya Sharma',
  'Rahul Nair',
  'Ananya Rao',
  'Vikram Reddy',
  'Sneha Iyer',
];

export const FOLLOWUP_TYPES = ['Call', 'WhatsApp', 'Meeting', 'Site visit', 'Email'];

export const FOLLOWUP_STATUSES = ['Pending', 'Completed', 'Cancelled'];

export const getPlatform = (id) => PLATFORMS.find((p) => p.id === id);
