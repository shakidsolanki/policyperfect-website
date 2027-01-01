import { expiryText } from '../../../src/lib/policies.js';
import { datesIn } from '../../../src/lib/policyDetails.js';

/** What the page shows first, with the names the service uses for it. */
const GROUPS = {
  Insurance: [
    ['Insurance company', 'vehicle_insurance_company_name', 'insurance_company'],
    ['Insured until', 'vehicle_insurance_upto', 'insurance_upto'],
    ['Policy number', 'vehicle_insurance_policy_number'],
  ],
  Vehicle: [
    ['Maker', 'vehicle_manufacturer_name', 'maker'],
    ['Model', 'model'],
    ['Class', 'class', 'vehicle_class'],
    ['Category', 'vehicle_category'],
    ['Commercial', 'is_commercial'],
    ['Body', 'body_type'],
    ['Colour', 'vehicle_colour'],
    ['Fuel', 'type', 'fuel_type'],
    ['Engine size, cc', 'vehicle_cubic_capacity'],
    ['Seats', 'vehicle_seat_capacity'],
    ['Made in', 'vehicle_manufacturing_month_year'],
    ['Chassis number', 'chassis', 'chassis_no'],
    ['Engine number', 'engine', 'engine_no'],
    ['Gross weight, kg', 'gross_vehicle_weight'],
    ['Unladen weight, kg', 'unladen_weight'],
    ['Emission norms', 'norms_type'],
  ],
  Registration: [
    ['RC status', 'rc_status'],
    ['Registered on', 'reg_date', 'registration_date'],
    ['RC valid until', 'rc_expiry_date', 'fitness_upto'],
    ['RTO', 'reg_authority'],
    ['Pollution certificate until', 'pucc_upto'],
    ['Pollution certificate number', 'pucc_number'],
    ['Permit', 'permit_type'],
    ['Permit until', 'permit_valid_upto'],
    ['Loan from', 'rc_financer'],
    ['Blacklist', 'blacklist_status'],
  ],
  Owner: [
    ['Name', 'owner'],
    ['Father or husband', 'owner_father_name', 'father_name'],
    ['Owner number', 'owner_count'],
    ['Mobile', 'mobile_number', 'mobile', 'owner_mobile'],
    ['Present address', 'present_address'],
    ['Permanent address', 'permanent_address'],
  ],
};
const ENDS = ['Insured until', 'Pollution certificate until', 'Permit until'];
const KNOWN = new Set(['status', 'verification_id', 'reference_id', 'request_id', 'reg_no', ...Object.values(GROUPS).flat().flatMap(([, ...names]) => names)]);

const asText = (value) => {
  if (value === true) return 'Yes';
  if (value === false) return 'No';
  if (value && typeof value === 'object') return Object.values(value).map(asText).filter(Boolean).join(', ');
  const text = String(value ?? '').trim();
  return /^(?:n\.?\/?a\.?|null|-+)$/i.test(text) ? '' : text;
};
const asLabel = (name) => name.charAt(0).toUpperCase() + name.slice(1).replaceAll('_', ' ');

const withTime = (label, text) => {
  const [expires] = ENDS.includes(label) ? datesIn(text) : [];
  return expires ? `${text} (${expiryText({ expires }).toLowerCase()})` : text;
};

/** Stands on the page and on every sheet of the PDF. */
export const VEHICLE_NOTICE = [
  'This is not a government document and not a registration certificate (RC). Policy Perfect Insurance is not connected with Parivahan, the Ministry of Road Transport or any RTO.',
  'The details come from a third-party service. They can be old, incomplete or wrong, and are for information only. Check them with the RTO or on the official Parivahan website before you rely on them.',
];

/** The answer of the service as groups of [label, text]. Fields without a place of their own come last. On paper, notes that are only true today or only meant for the office are left out. */
export const vehicleGroups = (vehicle, onPaper = false) => {
  const show = onPaper ? (label, text) => text : withTime;
  const groups = Object.entries(GROUPS).map(([title, rows]) => [title, rows.map(([label, ...names]) => [label, show(label, names.map((name) => asText(vehicle[name])).find(Boolean) ?? '')])]);
  const owner = groups.find(([title]) => title === 'Owner')[1].find(([label]) => label === 'Mobile');
  if (!onPaper) owner[1] ||= 'Not given by the service';
  const rest = Object.entries(vehicle).filter(([name]) => !KNOWN.has(name)).map(([name, value]) => [asLabel(name), asText(value)]);
  return [...groups, ['More', rest]].map(([title, rows]) => [title, rows.filter(([, text]) => text)]).filter(([, rows]) => rows.length);
};

/** The name of the vehicle and the end of its insurance, for the list of searches. */
export const vehicleSummary = (vehicle) => {
  const all = Object.fromEntries(vehicleGroups(vehicle).flatMap(([, rows]) => rows));
  return [[all.Maker, all.Model].filter(Boolean).join(', ') || 'Vehicle', all['Insured until'] ? `Insured until ${all['Insured until']}` : 'No insurance shown'];
};

export const tidyPlate = (text) => text.toUpperCase().replace(/[^A-Z0-9]/g, '');

export const VEHICLE_PROBLEMS = {
  'vehicle-number': 'No vehicle was found with this number. Check it against the plate.',
  'vehicle-no-key': 'The API key is missing. Save it below first.',
  'vehicle-key': 'The API key was not accepted. Save the right key below.',
  'vehicle-balance': 'The balance at the vehicle service is used up. Recharge it and search again.',
  'vehicle-service': 'The vehicle service did not give an answer. Try again in a few minutes.',
  'vehicle-delete': 'The search was not deleted. Check your internet and try again.',
  'signed-out': 'Sign out, sign in again and repeat the search.',
};
