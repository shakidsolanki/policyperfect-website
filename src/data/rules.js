/**
 * Time limits and rights that apply to insurers in India.
 * Checked on 28 December 2026 against the sources listed at the end.
 */
export const rulesInfo = { checked: '28 December 2026' };

export const clocks = {
  health: [
    ['Cashless request', '1 hour', 'to approve or refuse, after the hospital sends it'],
    ['Discharge approval', '3 hours', 'after the hospital’s request. The insurer bears extra charges caused by a longer delay'],
    ['Claim you paid yourself', '15 days', 'to settle or reject, after you submit the claim'],
  ],
  general: [
    ['Surveyor appointed', '24 hours', 'after you report the loss'],
    ['Survey report', '15 days', 'after the surveyor is appointed'],
    ['Decision', '7 days', 'after the insurer receives the report'],
  ],
  life: [
    ['Death claim', '15 days', 'to pay or reject, when no investigation is needed'],
    ['Death claim with an investigation', '45 days', 'including the investigation'],
    ['Maturity and pension', 'Due date', 'the payment must reach you on the date in the policy'],
  ],
};

export const buyerRights = [
  ['Decision on your proposal', 'The insurer must decide within 7 days of receiving your proposal, and ask for anything missing in one go.'],
  ['Customer Information Sheet', 'You must get a short, plain summary of cover, exclusions, waiting periods and the claim process. You can ask for it in your own language.'],
  ['30-day free look', 'You can return a life or health policy within 30 days of receiving it. The refund must come within 7 days of your request. The insurer deducts the cost of cover for the days used, any medical test and stamp duty.'],
  ['Cancel a retail general policy', 'You can cancel at any time without giving a reason and get back the premium for the unused period. Compulsory motor third party cover can be ended only when another policy replaces it or the vehicle’s registration is cancelled.'],
  ['Nominee', 'You can name a nominee and change the name later. Check it at every renewal.'],
  ['No cash back from the premium', 'An agent or adviser may not offer you part of the premium or commission as a discount. The Insurance Act does not allow it.'],
];

export const healthRules = [
  ['Existing illness', 'The waiting period can be at most 36 months. Many policies have a shorter one.'],
  ['Named diseases', 'Waiting periods for conditions such as hernia, cataract or joint replacement also cannot go beyond 36 months.'],
  ['After 60 months', 'After five years of continuous cover, the insurer cannot refuse a claim for non-disclosure or misrepresentation, unless it proves fraud.'],
  ['Grace period', '15 days when you pay monthly and 30 days for other instalments and yearly premiums. Your waiting period credit is protected.'],
  ['Changing the insurer', 'Apply at least 30 days before renewal, and not earlier than 60 days. The old insurer has 72 hours to share your records and the new one 5 days to decide.'],
  ['Who can reject a claim', 'Only the insurer’s Claims Review Committee. The letter must name the policy condition used.'],
];

export const lifeRules = [
  ['After three years', 'Under section 45 of the Insurance Act, a life policy cannot be questioned on any ground after three years. The three years are counted from the latest of issue, start of risk, revival or rider.'],
  ['Suicide clause', 'In the first 12 months, most policies return at least 80% of the premium and do not pay the sum assured.'],
  ['Late payment', 'If the insurer settles a death claim late, it must pay interest at 2% above the bank rate.'],
];

export const motorRules = [
  ['Third party cover', 'The Motor Vehicles Act makes it compulsory for every vehicle on a public road. Driving without it can bring a fine, imprisonment or both.'],
  ['New vehicles', 'A new car is sold with three years of third party cover and a new two-wheeler with five.'],
  ['Owner-driver accident cover', 'An owner with a valid licence needs personal accident cover of ₹15 lakh, unless they already hold one.'],
  ['Damage to other people’s property', 'Third party cover pays up to ₹7.5 lakh for private cars and commercial vehicles. Compensation for injury and death is decided by the tribunal.'],
  ['Survey', 'Motor losses of ₹50,000 or more must be assessed by a licensed surveyor.'],
  ['Third party claim time', 'The law sets six months from the accident for a claim before the tribunal. Courts have differed on late cases, so file early.'],
];

export const claimRules = [
  ['Missing papers', 'An insurer cannot reject a general insurance claim only for want of documents. It may ask only for papers connected with that claim.'],
  ['Late intimation', 'It cannot reject a retail general claim for delay if the delay did not increase the loss.'],
  ['A broken condition', 'It cannot use a condition that had nothing to do with the loss.'],
  ['Hospital papers', 'For health claims, the insurer or its TPA must collect the required papers from the hospital.'],
  ['Written reasons', 'A rejection, full or partial, must point to the exact policy term.'],
];

export const taxRules = [
  ['Individual life and health policies', 'No GST on the premium since 22 September 2025. This includes family floaters and senior citizen plans.'],
  ['Group policies', '18% GST continues.'],
  ['Motor insurance', '18% GST. The third party part of a goods carrying vehicle is taxed at 5%.'],
];

export const complaintSteps = [
  ['Write to the insurer’s grievance officer', 'Attach the claim number and the rejection letter. The insurer must answer within 14 days.'],
  ['Register on Bima Bharosa', 'Use bimabharosa.irdai.gov.in, or call 155255 or 1800 4254 732. This is IRDAI’s complaint system.'],
  ['Go to the Insurance Ombudsman', 'It is free and you do not need a lawyer. Go if the insurer refuses, does not reply in a month or gives an answer you do not accept. Apply within one year, for claims up to ₹50 lakh. The Ahmedabad office covers Gujarat: cioins.co.in.'],
  ['Follow up the award', 'The insurer must obey within 30 days. After that it owes you ₹5,000 for each day of delay.'],
  ['Consumer commission or civil court', 'This stays open to you if you do not accept the Ombudsman’s decision.'],
];

export const ruleSources = [
  ['IRDAI master circular on health insurance, 29 May 2024', 'https://taxguru.in/corporate-law/master-circular-irdai-insurance-productsregulations-2024health-insurance.html'],
  ['IRDAI master circular on general insurance, June 2024', 'https://taxguru.in/corporate-law/master-circular-reforms-general-insurance-business.html'],
  ['Time limits under the 2024 policyholder protection rules, Tuli & Co', 'https://www.legal500.com/intelligence/india/insurance/irdai%27s-update-on-turnaround-times-for-insurance-companies'],
  ['IRDAI policyholder website', 'https://policyholder.gov.in/'],
  ['GST questions and answers, Department of Financial Services', 'https://financialservices.gov.in/exemption-gst-all-individual-life-insurance-and-health-insurance-policies'],
];

export const workRules = [['The law', 'Employees’ compensation is now part of the Code on Social Security, 2020, in force since 21 November 2025. It replaced the 1923 Act.'], ['ESI', 'Workers covered by ESI receive injury benefits from ESI. This policy is for those outside it.'], ['Contractors', 'The main employer can be asked to pay for a contractor’s worker, so ask every contractor for a policy.']];
