/**
 * The questions on each quotation form. Two at most, because name and mobile number come after them.
 * type: choice, text, number or date. Only questions marked required must be answered.
 * `name` identifies a question and stays the same; `label` is what people read.
 */
const vehicle = (placeholder) => ({ name: 'Vehicle number', type: 'text', placeholder, upper: true });
const policy = { name: 'Your policy is', type: 'choice', options: ['Running', 'Expired', 'New vehicle'] };
const members = (options) => ({ name: 'Who needs cover?', type: 'choice', options });
const eldest = { name: 'Age of the eldest member', type: 'number', placeholder: '45', min: 1, max: 110 };
const age = { name: 'Your age', type: 'number', placeholder: '34', min: 1, max: 110 };
const monthly = { name: 'What can you pay a month?', type: 'choice', options: ['Up to ₹2,000', '₹2,000 to 5,000', 'More'] };
const stock = { name: 'Total value', type: 'choice', options: ['Up to ₹10 lakh', '₹10 to 50 lakh', 'Above ₹50 lakh'] };

const forms = {
  'car-insurance': [vehicle('GJ 02 AB 1234'), policy],
  'bike-insurance': [vehicle('GJ 02 AB 1234'), policy],
  'commercial-vehicle-insurance': [
    { name: 'Which vehicle?', type: 'choice', required: true, options: ['Truck', 'Taxi', 'Auto', 'Bus', 'Tractor', 'JCB or other'], icons: ['truck', 'taxi', 'auto', 'bus', 'tractor', 'jcb'] },
    vehicle('GJ 02 AB 1234'),
  ],
  'health-insurance': [members(['Only me', 'Me and spouse', 'With children', 'Parents']), eldest],
  'super-top-up-health-insurance': [members(['Only me', 'Me and spouse', 'With children', 'Parents']), eldest],
  'senior-citizen-insurance': [members(['Father', 'Mother', 'Both', 'Me']), eldest],
  'critical-illness-insurance': [age],
  'personal-accident-insurance': [members(['Only me', 'My family', 'My staff']), age],
  'travel-insurance': [
    { name: 'Where are you going?', type: 'text', placeholder: 'Dubai, Thailand' },
    { name: 'Leaving on', type: 'date' },
  ],
  'pet-insurance': [
    { name: 'Which pet?', type: 'choice', options: ['Dog', 'Cat', 'Other'] },
    { name: 'Age of the pet in years', type: 'number', placeholder: '2', min: 0, max: 30 },
  ],
  'life-insurance': [age, { name: 'Do you use tobacco?', type: 'choice', options: ['No', 'Yes'] }],
  'savings-plans': [age, monthly],
  'ulip-plans': [age, monthly],
  'child-plans': [{ name: 'Age of your child', type: 'number', placeholder: '4', min: 0, max: 25 }, monthly],
  'pension-plans': [age, monthly],
  'home-insurance': [{ name: 'Your home is', type: 'choice', options: ['My own', 'Rented', 'Given on rent'] }],
  'crop-insurance': [
    { name: 'Crop', type: 'text', placeholder: 'Cotton, castor, cumin' },
    { name: 'Village', type: 'text', placeholder: 'Kherva' },
  ],
  'cattle-insurance': [
    { name: 'Which animals?', type: 'choice', options: ['Cow', 'Buffalo', 'Sheep or goat', 'Other'] },
    { name: 'How many?', type: 'number', placeholder: '4', min: 1, max: 10000 },
  ],
  'fire-insurance': [{ name: 'What do you want to insure?', type: 'choice', options: ['Shop', 'Godown', 'Factory', 'Office'] }, stock],
  'burglary-insurance': [{ name: 'What needs cover?', type: 'choice', options: ['Stock', 'Cash', 'Jewellery', 'Everything'] }, stock],
  'business-insurance': [{ name: 'Type of place', type: 'choice', options: ['Shop', 'Office', 'Restaurant', 'Clinic', 'Other'] }, stock],
  'group-health-insurance': [{ name: 'Number of employees', type: 'number', placeholder: '18', min: 1, max: 100000 }],
  'group-life-insurance': [
    { name: 'Cover for', type: 'choice', options: ['Staff', 'Keyman', 'Partners', 'Gratuity'] },
    { name: 'Number of people', type: 'number', placeholder: '25', min: 1, max: 100000 },
  ],
  'workmen-compensation': [
    { name: 'Type of work', type: 'choice', options: ['Construction', 'Factory', 'Electrical', 'Other'] },
    { name: 'Number of workers', type: 'number', placeholder: '25', min: 1, max: 100000 },
  ],
  'marine-insurance': [
    { name: 'How often do you send goods?', type: 'choice', options: ['One trip', 'Regularly'] },
    { name: 'What goods?', type: 'text', placeholder: 'Cotton bales, machinery' },
  ],
  'liability-insurance': [{ name: 'Your work', type: 'choice', options: ['Doctor or hospital', 'CA, lawyer, consultant', 'Engineer', 'Company', 'Other'] }],
  'engineering-insurance': [{ name: 'What needs cover?', type: 'choice', options: ['Construction work', 'Site machine', 'Factory machine', 'Other'] }],
  'cyber-insurance': [{ name: 'Cover for', type: 'choice', options: ['Me or my family', 'My business'] }],
};

/** Every question gets its own copy, so changing one form in the admin panel never changes another. */
const toQuestion = (question) => ({ label: question.name, placeholder: '', ...structuredClone(question) });

export const quoteForms = Object.fromEntries(Object.entries(forms).map(([slug, questions]) => [slug, { questions: questions.map(toQuestion) }]));
