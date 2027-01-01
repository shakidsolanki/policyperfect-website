/**
 * Legal pages. In a text, a blank line starts a new paragraph and "- " starts a list item.
 * {phone}, {email}, {address} and {name} are replaced with the office details.
 */
export const legalPages = {
  'privacy-policy': {
    title: 'Privacy policy',
    summary: 'What we ask you for, why we need it, who sees it and how to have it deleted.',
    updated: 'Last updated 30 December 2026',
    sections: [
      { heading: 'Who we are', text: '{name} (“we”) runs policyperfect.in from {address}. We decide how the information you give us is used, and we are responsible for it.' },
      { heading: 'What we collect', text: 'You can read this website without telling us anything. We collect information only when you fill in a form, call, message or visit us.\n\n- Contact details: your name, mobile number and, if you share it, your email address.\n- Insurance details: for example a vehicle number, a policy expiry date, the ages of family members or the type of business.\n- Health details: only when you ask about health, life or travel insurance, and only what an insurer needs to consider the request.\n- Documents: an RC copy, previous policy, identity proof or claim papers, when a quotation, renewal or claim needs them.\n- The page you sent the form from and the time you sent it.\n- Your policy account, if you use it: your name, email address and mobile number, the policies and claims saved for that number, and the policy files you or we add.\n\nPlease do not send card numbers, bank passwords, UPI PINs or OTPs. We never need them.' },
      { heading: 'Why we use it', text: '- To call or message you about the request you made.\n- To ask insurers for a quotation and to help you apply, renew or claim.\n- To remind you by phone, message or email when a policy is about to expire or has just expired. You can choose the days of the emails, or switch them off, in your account.\n- To let you download your policies and follow your claims after you sign in.\n- To handle a complaint, or to meet a legal duty.\n\nWe do not use your information for automated decisions, and we do not sell it.' },
      { heading: 'Your consent', text: 'When you send a form you agree that we may contact you by phone, SMS, WhatsApp or email about that request, even if your number is on a do-not-disturb list.\n\nYou can withdraw this consent at any time. Write to {email} or call {phone}. We will stop contacting you. If a policy or claim is in progress, we will explain what stopping means for it.\n\nIf you give us details of another person, such as a family member or employee, please make sure they have agreed. For a child, a parent or guardian must agree.' },
      { heading: 'Who we share it with', text: '- Insurance companies and the licensed intermediaries involved in your quotation, policy or claim.\n- Surveyors, garages, hospitals or claim administrators, when a claim needs them.\n- Service providers who run our systems: Google Firebase stores the forms, accounts, policies and claims, Amazon Web Services hosts this website, and Hostinger delivers our emails, including sign-in codes and reminders.\n- The agent named on your policy, who can see that policy and its claims in their own account.\n- A court, regulator or government authority, when the law requires it.\n\nInsurers follow their own privacy policies for the information they receive. Some service providers may store data on servers outside India.' },
      { heading: 'WhatsApp', text: 'If you message us on WhatsApp, WhatsApp also handles that conversation under its own privacy policy. If you would rather not use it for documents, bring them to our office.' },
      { heading: 'How long we keep it', text: '- Enquiries that do not lead to a policy: up to 24 months after our last contact.\n- Policy and claim records: for as long as the policy runs, and then for as long as the law or a possible dispute requires.\n\nAfter that we delete the information or remove whatever identifies you.' },
      { heading: 'How we protect it', text: 'Forms are sent over an encrypted connection. Only authorised people with their own sign-in can open the enquiries. A policy or claim in your account opens only after a code is sent to a mobile number saved with it. No system is perfectly safe. If a breach affects your information, we will inform you and the authorities as the law requires.' },
      { heading: 'Your rights', text: 'Under Indian data protection law, including the Digital Personal Data Protection Act, 2023 as its provisions come into force, you can ask us to:\n\n- tell you what information we hold about you,\n- correct or update it,\n- delete it, unless we have to keep it by law,\n- record a person who can act for you if you die or cannot act yourself.\n\nWrite to {email} or call {phone}. We may first check that the request is really from you. If our answer does not satisfy you, see the grievance redressal page. You may also approach the Data Protection Board of India.' },
      { heading: 'Changes', text: 'When this policy changes, we will post the new version here with a new date. If the change is important, we will tell the customers it affects.' },
    ],
  },
  'terms-and-conditions': {
    title: 'Terms and conditions',
    summary: 'The terms for using this website and asking us for help.',
    updated: 'Last updated 30 December 2026',
    sections: [
      { heading: 'What we do', text: '{name} works as an insurance agent. We explain policies, collect the details an insurer needs, and help with applications, renewals and claims.\n\nWe are not an insurance company. The insurer issues the policy, sets the premium, decides whether to accept a proposal and settles claims. Your insurance contract is with the insurer.\n\nWe do not hold a broker licence. The policies we help with come from different insurance companies, some of them through licensed brokers. The insurer, and the agent or broker a policy is issued through, are named on the policy.' },
      { heading: 'Your policy account', text: 'When sign-in is open on this website, you can make an account with your email address and mobile number, and see the policies and claims we have saved for that number. Give only your own number. We check it before we show any papers. Keep your mailbox and the codes we send to yourself, because anyone who has them can open your papers. Tell us if your number or email changes.\n\nAdd only your own policies, or those of people who have allowed you to. What you see there is a copy for your convenience. The insurer’s own record decides. Dates and claim steps are updated by our office and can be later than the insurer’s.' },
      { heading: 'Asking for a quote', text: 'Sending a form is only a request for a call. It does not start any insurance cover, and it does not bind you to buy.\n\nCover starts only when the insurer has accepted your proposal, received the premium and issued the policy. Until then, please do not assume that you are insured.\n\nA premium we tell you is an estimate until the insurer confirms it. It can change after an inspection, a medical test or a check of the details.' },
      { heading: 'Your part', text: '- Give complete and correct information. A wrong or hidden fact can lead to a rejected claim or a cancelled policy.\n- Read the proposal form before you sign it, and the policy when it arrives.\n- Tell us or the insurer quickly if something in the policy is wrong.\n- Use this website only for real requests, and not to send false details or to disturb the service.' },
      { heading: 'Paying the premium', text: 'Pay the premium only to the insurer, through the insurer’s official payment link, cheque or payment page. Always ask for a receipt. We will never ask for your OTP, card PIN or UPI PIN.' },
      { heading: 'No rebates', text: 'Section 41 of the Insurance Act, 1938 does not allow anyone to offer or accept a rebate of commission or of premium as an incentive to buy insurance, except a discount published by the insurer. Please do not ask us for one.' },
      { heading: 'Content on this website', text: 'The guides here are general information and not advice about your own case. Policies differ, and the wording of your policy always comes first. The text and design belong to us. Insurer names and marks belong to their owners.' },
      { heading: 'Our responsibility', text: 'We work with reasonable care. As far as the law allows, we are not responsible for an insurer’s decision, for loss caused by wrong or late information from you, or for times when the website is not available. Nothing here removes a right that the law gives you as a consumer.' },
      { heading: 'Law and disputes', text: 'Indian law applies to these terms. Please contact us first so that we can try to settle the matter. If we cannot, the courts at Mahesana, Gujarat have jurisdiction, without affecting your right to go to a consumer commission or the Insurance Ombudsman. Write to {email} or call {phone}.' },
    ],
  },
  'disclaimer': {
    title: 'Disclaimer',
    summary: 'The limits of what this website and our advice can promise.',
    updated: 'Last updated 30 December 2026',
    sections: [
      { heading: 'Insurance is a subject matter of solicitation', text: 'For details of risk factors, terms, conditions and exclusions, read the sales brochure and policy wording carefully before concluding a sale.' },
      { heading: 'We are not the insurer', text: '{name} works as an insurance agent and offers assistance. We are not an insurance company or a licensed broker, and we work with different insurers and licensed brokers. Policies are issued by insurers registered with the Insurance Regulatory and Development Authority of India (IRDAI). We do not issue policies, accept risk or decide claims, and we cannot guarantee that a proposal or claim will be accepted.' },
      { heading: 'Information on this website', text: 'We try to keep the guides correct and up to date, but rules and products change. The examples, amounts and sample policy on this website are for explanation only. They are not an offer or a quotation.' },
      { heading: 'Beware of false calls', text: 'IRDAI does not sell insurance, announce bonuses or invest premiums. If someone calls claiming to be from IRDAI and offers any of these, do not share your details, and report the call to the police.' },
      { heading: 'Links', text: 'Some pages link to other websites, such as WhatsApp, Google Maps or government portals. We do not control those websites and are not responsible for their content.' },
    ],
  },
  'refund-cancellation-policy': {
    title: 'Refund and cancellation',
    summary: 'How to cancel a policy, and who returns the money.',
    updated: 'Last updated 30 December 2026',
    sections: [
      { heading: 'Who refunds the premium', text: 'You pay the premium to the insurer, so the insurer also makes any refund, under the terms of your policy. We do not hold premiums. We help you prepare the request and follow it up.' },
      { heading: 'Free look period', text: 'For life and health policies with a term of one year or more, you normally have 30 days from the day you receive the policy to read it and return it.\n\nThe insurer returns the premium after deducting the cost of cover for the days used, any medical test and stamp duty. The exact rule is in your policy document.' },
      { heading: 'Cancelling later', text: '- Health and most general insurance: you can usually cancel by giving written notice. The refund depends on the time left and on whether a claim was made.\n- Motor insurance: third party cover is compulsory. The insurer will normally cancel it only when you show another valid policy, or when the vehicle’s registration is cancelled.\n- Life insurance: the amount depends on the type of plan and the number of premiums paid. A plain term plan usually has no surrender value.' },
      { heading: 'How to ask', text: '- Send us the policy number, the reason and a cancelled cheque.\n- We will tell you which form your insurer needs and what refund to expect.\n- The insurer pays the refund directly to your bank account.\n\nWrite to {email} or call {phone}.' },
      { heading: 'Our own service', text: 'We do not charge you for a quotation or for general advice. If a paid service is ever offered, we will tell you the price and the refund terms in writing before you agree.' },
    ],
  },
  'grievance-redressal': {
    title: 'Grievance redressal',
    summary: 'If something went wrong, this is whom to contact and in what order.',
    updated: 'Last updated 30 December 2026',
    sections: [
      { heading: 'Step 1: tell us', text: 'If the complaint is about our service, email {email} with the subject “Complaint”, call {phone}, or visit {address}.\n\nInclude your name, mobile number, policy number if you have one, and what happened. We aim to reply within two working days, and we will tell you if it needs longer.' },
      { heading: 'Step 2: the insurer’s grievance officer', text: 'If the complaint is about a policy, premium or claim, the insurer has to answer it. The grievance officer’s contact details are in your policy document. We can help you write the complaint. Keep the reference number.' },
      { heading: 'Step 3: IRDAI Bima Bharosa', text: 'If the insurer does not reply within 14 days, or you are not satisfied with the reply, register the complaint on IRDAI’s Bima Bharosa portal at bimabharosa.irdai.gov.in, or call the toll-free numbers 155255 or 1800 4254 732.' },
      { heading: 'Step 4: Insurance Ombudsman', text: 'You can approach the Insurance Ombudsman free of charge if the insurer has rejected your complaint, has not answered within a month, or has given an answer you do not accept. Go within one year of the insurer’s reply. There is an office for every state. Find yours, and the online form, at cioins.co.in.' },
      { heading: 'Privacy complaints', text: 'For a complaint about your personal information, use the contact details in step 1 and write “Privacy” in the subject.' },
    ],
  },
  'cookie-policy': {
    title: 'Cookie policy',
    summary: 'This website does not use advertising or tracking cookies.',
    updated: 'Last updated 30 December 2026',
    sections: [
      { heading: 'What we use', text: 'We do not set cookies for advertising, analytics or tracking. If you sign in to see your policies, your browser remembers it until you sign out. The fonts are loaded from our own website and not from another company.' },
      { heading: 'What others may use', text: 'Our hosting provider may use strictly necessary technical data, such as your IP address, to deliver pages and stop attacks. The contact page shows a map from Google. Google may set its own cookies there under its own policy, and so may WhatsApp or Google Maps when you open a link to them.' },
      { heading: 'Clearing old data', text: 'An earlier version of this website kept some settings in your browser’s storage. This version removes them when you visit. You can also clear them yourself in your browser’s settings.' },
      { heading: 'If this changes', text: 'If we start using analytics or any other cookie that is not strictly necessary, we will update this page and ask for your consent first.' },
    ],
  },
};
