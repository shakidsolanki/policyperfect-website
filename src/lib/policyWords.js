/** The words insurers print on a policy. Used to recognise the company and the kind of insurance. */

/** Our name for the company, and its legal and earlier names. */
export const COMPANY_WORDS = [
  ['LIC', /life insurance corporation|\bLIC of india\b/gi],
  ['HDFC Life', /hdfc (?:standard )?life/gi],
  ['Star Health', /star health/gi],
  ['SBI Life', /sbi life/gi],
  ['ICICI Life', /icici pru(?:dential)?\b(?: life)?/gi],
  ['Care Health', /care health insurance|religare health/gi],
  ['Axis Max Life', /max life insurance|axis max life/gi],
  ['Tata AIA Life', /tata aia/gi],
  ['Niva Bupa', /niva bupa|max bupa/gi],
  ['Bajaj Life', /bajaj (?:allianz )?life/gi],
  ['Kotak Life', /kotak (?:mahindra )?life/gi],
  ['Aditya Birla Health', /aditya birla health/gi],
  ['ManipalCigna', /manipal ?cigna|cigna ttk/gi],
  ['Galaxy Health', /galaxy health/gi],
  ['Narayana Health', /narayana health/gi],
  ['Prudential Health', /prudential (?:hcl )?health/gi],
  ['New India Assurance', /new india assurance/gi],
  ['ICICI Lombard', /icici lombard/gi],
  ['Bajaj General', /bajaj (?:allianz )?general/gi],
  ['HDFC ERGO', /hdfc ergo/gi],
  ['Tata AIG', /tata aig/gi],
  ['United India', /united india insurance/gi],
  ['Digit Insurance', /go ?digit/gi],
  ['SBI General', /sbi general/gi],
  ['Oriental Insurance', /oriental insurance/gi],
  ['National Insurance', /national insurance co/gi],
  ['IndusInd General', /indusind general|reliance general/gi],
  ['IFFCO Tokio', /iffco[ -]?tokio/gi],
  ['Chola MS', /chola(?:mandalam)? ?ms\b/gi],
  ['Royal Sundaram', /royal sundaram/gi],
  ['Generali Central', /generali central|future generali/gi],
  ['Universal Sompo', /universal sompo/gi],
  ['Zurich Kotak', /zurich kotak|kotak (?:mahindra )?general/gi],
  ['Shriram General', /shriram general/gi],
  ['Liberty General', /liberty (?:videocon )?general/gi],
  ['Magma General', /magma (?:hdi )?general|magma hdi/gi],
  ['Zuno', /zuno general|edelweiss general/gi],
  ['Raheja QBE', /raheja qbe/gi],
  ['Navi', /navi general/gi],
  ['Kshema', /kshema general/gi],
  ['ECGC', /\becgc\b|export credit guarantee/gi],
  ['Kiwi Insurance', /kiwi (?:general )?insurance/gi],
  ['ProTec General', /protec general/gi],
  ['ACKO', /acko general/gi],
];

export const VEHICLE_WORDS = [
  ['bike-insurance', /two[\s-]*wheelers?|motor[\s-]*cycles?|scooters?|\bbike\b/gi],
  ['commercial-vehicle-insurance', /goods carrying|passengers? carrying|commercial vehicles?|\b[gp]ccv\b|\b[gp]cv\b|misc(?:ellaneous|\.)? ?(?:(?:&|and) special )?(?:types?|class|vehicles?)|\btaxi\b|\btractor\b/gi],
  ['car-insurance', /private car|\bpvt\.? car|\bcar (?:package|insurance|secure|policy|protect)/gi],
];

/** Policies that are not for a vehicle. The first page decides. */
export const KIND_WORDS = [
  ['travel-insurance', /travel (?:insurance|policy|guard|plan)|overseas (?:mediclaim|travel)|passport n/gi],
  ['pet-insurance', /\b(?:pet|dog) insurance/gi],
  ['crop-insurance', /fasal bima|crop insurance/gi],
  ['cattle-insurance', /cattle|livestock|ear tag/gi],
  ['marine-insurance', /marine (?:cargo|insurance|policy|open|transit|inland)|inland transit|consignment/gi],
  ['cyber-insurance', /cyber (?:insurance|policy|risk|security|protect|sachet|liability)/gi],
  ['workmen-compensation', /workm[ea]n.{0,3} compensation|employees?.{0,3} compensation/gi],
  ['engineering-insurance', /contractors?.{0,3} (?:all risks?|plant)|erection all risks?|machinery (?:breakdown|insurance)|electronic equipment insurance/gi],
  ['burglary-insurance', /burglary (?:insurance|policy|and|&)|money insurance|fidelity guarantee/gi],
  ['liability-insurance', /professional indemnity|public liability|products? liability|directors.{1,9}officers/gi],
  ['business-insurance', /shop ?keepers?|(?:office|business|sme|shop) (?:package|suraksha|shield|insurance|secure)|jewell?ers.{0,3} block/gi],
  ['fire-insurance', /fire (?:and|&) (?:special|allied) perils|(?:standard )?fire (?:insurance|policy)|(?:sookshma|laghu) udyam/gi],
  ['home-insurance', /griha raksha|home (?:insurance|shield|secure|protect)|house ?holders?/gi],
  ['group-life-insurance', /group term|key ?man/gi],
  ['personal-accident-insurance', /(?:personal|individual) accident (?:insurance|policy|plan)|accident (?:guard|care|shield)/gi],
  ['critical-illness-insurance', /critical illness (?:insurance|policy|plan)|cancer (?:care|insurance|policy)/gi],
  ['health-insurance', /health (?:insurance|policy|plan|guard|companion|care|shield|optima)|mediclaim|hospitali[sz]ation|optima (?:secure|restore)|family floater|arogya sanjeevani|red carpet/gi],
  ['pension-plans', /\bannuity\b|\bpension\b/gi],
  ['ulip-plans', /(?<!non[ -])(?:unit[ -]linked|\bulip\b)|fund value/gi],
  ['child-plans', /child(?:ren)?(?:.s)? (?:education|future|plan|money)/gi],
  ['life-insurance', /term (?:insurance|assurance|plan|life)|pure risk/gi],
  ['savings-plans', /endowment|money[ -]?back|jeevan (?:anand|labh|umang|lakshya|utsav)|savings (?:plan|insurance)/gi],
];

/** Health policies with a page of their own on the website. */
export const HEALTH_WORDS = [
  ['super-top-up-health-insurance', /super[\s-]*top[\s-]*up|super surplus/i],
  ['senior-citizen-insurance', /red carpet|senior citizens? (?:health|mediclaim|policy|insurance|red)/i],
  ['group-health-insurance', /group (?:health|mediclaim|medical)/i],
];

export const STATES = 'AN|AP|AR|AS|BR|CG|CH|DD|DL|DN|GA|GJ|HP|HR|JH|JK|KA|KL|LA|LD|MH|ML|MN|MP|MZ|NL|OD|OR|PB|PY|RJ|SK|TG|TN|TR|TS|UA|UK|UP|WB';
