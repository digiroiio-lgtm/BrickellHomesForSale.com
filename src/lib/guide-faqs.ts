// At least two buyer questions per guide, shown on the page and in FAQPage schema.
// General, verifiable guidance only: no prices, rankings or claims about specific buildings.
export type GuideFaq = { question: string; answer: string };

export const guideFaqs: Record<string, [GuideFaq, GuideFaq, ...GuideFaq[]]> = {
  'condos-for-sale': [
    { question: 'Where should I start a Brickell condo search?', answer: 'Start with your total monthly budget (price, association fee, insurance and taxes) and the daily location you need, then compare units only in buildings whose documents you have reviewed.' },
    { question: 'Does this site show Brickell condos for sale?', answer: 'No. It shows typical profiles of what a budget usually buys and matches your needs one-to-one; specific units are presented by a licensed Florida real estate professional after an inquiry.' }
  ],
  'brickell-condos-under-1m': [
    { question: 'What usually changes below $1M in Brickell?', answer: 'Mostly size, floor and building age: studios and one-bedrooms in newer towers, or larger units in older buildings where fees, reserves and upcoming repairs need a closer look.' },
    { question: 'Is a lower price always the cheaper option under $1M?', answer: 'Not always. A higher association fee or a special assessment can outweigh a lower price, so compare the total monthly cost, not the list price alone.' }
  ],
  'brickell-condos-1m-2m': [
    { question: 'What does the $1M to $2M range add in Brickell?', answer: 'Typically more space, higher floors, two or three bedrooms and newer amenity-rich buildings, with bay or city views becoming common.' },
    { question: 'What should I compare between two $1.5M condos?', answer: 'Usable square footage, the exact view and exposure, parking and storage rights, association fees and reserves, and any planned building work.' }
  ],
  'luxury-condos': [
    { question: 'What separates a luxury Brickell condo from a standard one?', answer: 'Usually the floor plan, finish level, privacy (fewer units per floor), services and views. Confirm each one in the documents for the exact unit, not the brochure.' },
    { question: 'Are luxury condo fees higher?', answer: 'Often, because staffing, services and amenities cost more. Ask what the fee covers and how well the reserves are funded before you compare buildings.' }
  ],
  'penthouses': [
    { question: 'What should I verify before buying a Brickell penthouse?', answer: 'Roof and terrace responsibility, private elevator or terrace rights, the legal unit description, waterproofing history and the insurance cost for the top floor.' },
    { question: 'Is every top-floor unit a penthouse?', answer: 'No. “Penthouse” is a marketing label; the declaration and the legal unit description show what you actually own and which rights come with it.' }
  ],
  'waterfront-condos': [
    { question: 'What risks come with a Brickell waterfront condo?', answer: 'Flood zone and elevation, wind exposure, higher insurance costs and building maintenance from salt air. Ask for the building’s inspection reports and insurance details.' },
    { question: 'Does “waterfront” guarantee a water view?', answer: 'No. A waterfront building can have units facing the city; check the exact line, floor and any future construction that could block the view.' }
  ],
  'new-construction': [
    { question: 'What protects a buyer of new construction in Brickell?', answer: 'The purchase contract, the offering documents and Florida rules on deposits. Read how deposits are held, the completion deadline and what happens if plans change.' },
    { question: 'Are new-construction association fees final?', answer: 'No. Fees in the offering are a projected budget and often change once the association is run by owners; build a margin into your monthly budget.' }
  ],
  'brickell-key': [
    { question: 'What is different about buying on Brickell Key?', answer: 'The island has its own master association on top of each building’s association, one bridge for access and water on all sides, which affects fees, insurance and daily routes.' },
    { question: 'Is Brickell Key quieter than mainland Brickell?', answer: 'Generally yes: it is residential with a waterfront loop and few through streets. Visit at your usual hours to judge noise and traffic on the bridge.' }
  ],
  'brickell-avenue': [
    { question: 'What should I check for a condo on Brickell Avenue?', answer: 'Which side of the avenue the unit faces (bay or city), street noise, building age and recertification status, and how you will enter and exit at peak hours.' },
    { question: 'Are older Brickell Avenue towers a good value?', answer: 'They can offer more space per dollar, but check reserves, inspection reports and any special assessments for repairs before comparing prices.' }
  ],
  'foreign-buyers': [
    { question: 'Can a foreign buyer purchase a condo in Brickell?', answer: 'Yes, Florida generally allows it, though some rules can apply to buyers from certain countries. Plan for identity and source-of-funds checks, possible higher down payments if financing, and tax advice.' },
    { question: 'What taxes should a foreign buyer plan for?', answer: 'Annual property taxes, rental income tax if you rent the unit, and withholding rules (FIRPTA) when you later sell. Get advice from a US tax professional before buying.' }
  ],
  'hoa-fees': [
    { question: 'What does a Brickell condo HOA fee usually cover?', answer: 'Common-area upkeep, building insurance, staff, amenities and reserves; sometimes water, cable or internet. The association budget shows exactly what is included.' },
    { question: 'Why can a low HOA fee be a warning sign?', answer: 'A low fee can mean underfunded reserves, which may lead to special assessments for repairs. Compare the fee with the reserve study and recent inspection reports.' }
  ],
  'property-taxes': [
    { question: 'Will my property tax match the seller’s bill?', answer: 'Usually not. Florida reassesses a property after a sale, so your bill is based on the new assessed value and your own exemptions.' },
    { question: 'Can I lower property taxes on a Brickell home?', answer: 'If it is your primary residence, you may qualify for the Florida homestead exemption and its annual assessment cap; second homes and rentals do not.' }
  ],
  'closing-costs': [
    { question: 'Which closing costs does a Brickell condo buyer pay?', answer: 'Typically title insurance and settlement fees, lender charges if financing, recording fees, any association estoppel or transfer fees, and prorated taxes and dues.' },
    { question: 'How can I estimate closing costs before an offer?', answer: 'Ask your title company and lender for an estimate based on the price and loan, and ask the association which transfer and application fees apply.' }
  ],
  'financing': [
    { question: 'Is it harder to finance a condo than a house?', answer: 'It can be, because the lender reviews the building as well as you: owner-occupancy, reserves, litigation and insurance can all affect approval.' },
    { question: 'What if the building is not approved for my loan?', answer: 'You may need a non-warrantable condo loan with a larger down payment and higher rate, or pay cash. Ask a lender to review the building early.' }
  ],
  'brickell-vs-downtown-miami': [
    { question: 'How does Brickell differ from Downtown Miami for buyers?', answer: 'Brickell is more established as a residential and financial district; Downtown has more new towers and event venues. Compare commute, noise, building age and total monthly cost.' },
    { question: 'Is Downtown cheaper than Brickell?', answer: 'It can be for similar sizes, but compare fees, construction around new towers and resale demand rather than price alone.' }
  ],
  'brickell-key-vs-brickell': [
    { question: 'Should I choose Brickell Key or mainland Brickell?', answer: 'Brickell Key suits buyers who want calm and water on all sides; mainland Brickell suits those who want to walk to offices, shops and transit.' },
    { question: 'Do costs differ between Brickell Key and mainland Brickell?', answer: 'Brickell Key adds a master association fee and island-specific insurance factors. Compare total monthly costs for the exact units you are considering.' }
  ],
  'condo-insurance': [
    { question: 'Which insurance does a Brickell condo owner need?', answer: 'The association insures the building structure; you insure the interior, your belongings and liability with an HO-6 policy, and may need flood cover for your unit.' },
    { question: 'Why do insurance costs vary between buildings?', answer: 'Age, construction, roof and wind-mitigation features, flood zone and claims history all affect the association’s premium and your own policy.' }
  ],
  'new-construction-vs-resale': [
    { question: 'Is new construction or resale better in Brickell?', answer: 'Neither is always better. New construction offers modern specs but projected costs and delivery risk; resale offers a known building and history but may need repairs.' },
    { question: 'What can I check in a resale building that I cannot in new construction?', answer: 'Actual association budgets, reserve funding, inspection reports, owner meeting minutes and how the building has handled repairs.' }
  ],
  'brickell-condo-closing-process': [
    { question: 'What are the main steps to close on a Brickell condo?', answer: 'Signed contract and deposit, association document review, inspection, financing approval, association approval if required, title work and the closing itself.' },
    { question: 'How long does a condo closing take?', answer: 'Cash deals can close faster; financed purchases usually take longer because of the lender and building review. The contract sets the deadlines.' }
  ],
  'brickell-condo-special-assessments': [
    { question: 'What is a special assessment on a Brickell condo?', answer: 'A one-time or installment charge to owners, beyond regular fees, usually for repairs, insurance gaps or reserve shortfalls.' },
    { question: 'How do I find out about upcoming assessments?', answer: 'Ask for meeting minutes, the reserve study, recent inspection reports and an estoppel certificate, which lists amounts due on the unit.' }
  ],
  'brickell-condo-rental-restrictions': [
    { question: 'Can I rent out a Brickell condo?', answer: 'It depends on the building. Declarations and rules can set minimum lease terms, limits on leases per year and approval steps; read them before you buy.' },
    { question: 'Can rental rules change after I buy?', answer: 'Associations can amend their documents, though Florida law limits how some changes apply to existing owners. Check the current rules and any pending amendments.' }
  ],
  'brickell-condo-pet-rules': [
    { question: 'Are pets allowed in Brickell condos?', answer: 'Many buildings allow pets with limits on number, size or breed; some do not. The declaration and rules for the exact building decide.' },
    { question: 'What about service and support animals?', answer: 'Fair housing rules generally require reasonable accommodation for assistance animals, separate from pet policies. Ask the association about its process.' }
  ],
  'brickell-condo-application-approval': [
    { question: 'Do Brickell condo associations approve buyers?', answer: 'Some do. The documents may require an application, background check, interview or fee before a sale or lease is approved.' },
    { question: 'How do I avoid delays in association approval?', answer: 'Ask for the application package early, submit it complete and plan the approval time into your contract deadlines.' }
  ],
  'brickell-condo-mortgage-requirements': [
    { question: 'What do lenders check on a Brickell condo building?', answer: 'Owner-occupancy share, reserves, insurance, litigation, commercial space and whether any single owner holds many units.' },
    { question: 'What do lenders check about me as a buyer?', answer: 'Credit, income, assets, down payment and debt, plus extra documents if you are self-employed or a foreign national.' }
  ],
  'cash-vs-financing-brickell-condo': [
    { question: 'Should I pay cash or finance a Brickell condo?', answer: 'Cash can make an offer stronger and avoids lender building reviews; financing keeps cash available. Compare total cost and flexibility with your own advisers.' },
    { question: 'Do cash buyers still need due diligence?', answer: 'Yes. Without a lender, you are the only one checking the building’s finances, insurance, inspections and title, so review them carefully.' }
  ],
  'branded-residences': [
    { question: 'What is a branded residence in Brickell?', answer: 'A condo linked to a hotel or lifestyle brand that offers services or design. The brand agreement, not the marketing, defines what owners receive.' },
    { question: 'Are brand services included in the fees?', answer: 'Some are, others are paid separately. Ask for the service schedule and check what happens if the brand agreement ends.' },
    { question: 'Who owns a branded residence: the buyer or the brand?', answer: 'The buyer owns the unit as a condominium, and the condominium association runs the building. The brand usually supplies its name, design or services under a licence or management agreement; the condominium documents say who signed it and on what terms.' },
    { question: 'What happens if the brand agreement ends?', answer: 'The brand name, services and standards can change or stop. Before buying, check how long the agreement runs, how it can be renewed or ended, and who pays for any change.' },
    { question: 'Are the service standards guaranteed?', answer: 'Only what the condominium documents and agreements state is binding; marketing descriptions are not. Ask for the written service schedule and the standards it promises.' },
    { question: 'Can I rent out a branded residence?', answer: 'It depends on the declaration and any rental program. Some buildings limit rentals or require a managed program with its own fees; confirm the rules and costs in writing.' }
  ],
  'high-rise-residences': [
    { question: 'Is a higher floor always better in a Brickell high-rise?', answer: 'Higher floors often bring views and less street noise, but also longer elevator waits and more wind exposure. Visit at different times of day.' },
    { question: 'What building systems matter in a high-rise?', answer: 'Elevators, fire and life-safety systems, the facade and windows, and the recertification and inspection status of the structure.' }
  ],
  'resale-properties': [
    { question: 'What should I inspect in a resale Brickell condo?', answer: 'The unit’s condition, windows, plumbing and air conditioning, plus the building’s inspection reports, reserves and any assessments.' },
    { question: 'Why does building history matter for resale?', answer: 'Past repairs, insurance claims and how the association funded them show how future costs are likely to be handled.' }
  ],
  'pre-construction': [
    { question: 'What does buying pre-construction in Brickell involve?', answer: 'You sign a contract and pay staged deposits years before completion, based on plans and projected costs that can change.' },
    { question: 'How are pre-construction deposits protected?', answer: 'Florida law sets rules for holding deposits; the contract and offering documents explain escrow, use of funds and refund conditions.' }
  ],
  'primary-residence-brickell': [
    { question: 'What matters most when buying a primary residence in Brickell?', answer: 'Daily routine: commute, schools if relevant, noise, parking and the total monthly cost you are comfortable with long term.' },
    { question: 'Does a primary residence get tax benefits in Florida?', answer: 'You may qualify for the homestead exemption and an annual cap on assessed value increases; apply with the county property appraiser.' }
  ],
  'second-home-brickell': [
    { question: 'What should a second-home buyer check in Brickell?', answer: 'How the building handles absent owners, storm preparation, rental rules if you may rent, and the full annual carrying cost.' },
    { question: 'Do second homes get the Florida homestead exemption?', answer: 'No. Homestead applies to a permanent residence, so plan for property taxes without that exemption.' }
  ],
  'investment-properties-brickell': [
    { question: 'What makes a Brickell condo work as an investment?', answer: 'Rental rules that fit your plan, realistic rent and vacancy, and all ownership costs including fees, insurance, taxes and repairs.' },
    { question: 'Which costs do investors underestimate?', answer: 'Special assessments, insurance increases, vacancy between tenants, management fees and taxes without the homestead exemption.' }
  ],
  'brickell-core': [
    { question: 'Who is the Brickell financial core best for?', answer: 'Buyers who want to walk to work, shops and transit, and who accept more street activity, construction and evening noise.' },
    { question: 'What should I check in a core Brickell tower?', answer: 'Noise and light on your floor, nearby construction, association fees for amenity-heavy buildings and rental rules.' }
  ],
  'south-brickell': [
    { question: 'How is South Brickell different from the core?', answer: 'It is quieter and more residential, with bay-side towers and some houses, while the financial core stays a short drive or ride away.' },
    { question: 'What should I check in South Brickell?', answer: 'Building age and recertification status, reserves, flood zone near the bay and walking distance to the services you use daily.' }
  ],
  'brickell-bay-drive': [
    { question: 'What draws buyers to Brickell Bay Drive?', answer: 'Bay views, a baywalk and older towers with larger floor plans, close to the financial core.' },
    { question: 'What should I verify on Brickell Bay Drive?', answer: 'The building’s inspection and reserve status, special assessments, view protection and windstorm and flood insurance costs.' }
  ],
  'north-brickell-miami-river': [
    { question: 'What is it like to live by the Miami River?', answer: 'River views, a riverwalk and boats passing, with Downtown a bridge away and the Brickell core a short walk south.' },
    { question: 'What should I check near the river?', answer: 'Bridge openings that affect traffic, river and construction noise, and fees in amenity-heavy newer towers.' }
  ],
  'waterfront-vs-inland-brickell': [
    { question: 'Is waterfront or inland Brickell better for me?', answer: 'Waterfront brings views and calm but higher insurance and exposure; inland can offer lower costs and easier access to the core.' },
    { question: 'How much more does waterfront cost to own?', answer: 'It depends on the building, but insurance, flood and maintenance costs are often higher; compare full monthly costs for actual units.' }
  ],
  'condo-vs-branded-residence': [
    { question: 'Condo or branded residence: what is the real difference?', answer: 'A branded residence adds services and a brand agreement on top of a condo association, usually with higher fees.' },
    { question: 'What happens if a brand leaves the building?', answer: 'The agreement sets the terms. Ask how services, fees and the building name would change if the brand relationship ended.' }
  ],
  'buying-a-home-in-brickell': [
    { question: 'What are the steps to buy a home in Brickell?', answer: 'Set your needs and budget, review buildings and documents, view units, make an offer, complete inspections and approvals, then close.' },
    { question: 'Are there houses in Brickell, or only condos?', answer: 'Brickell is mostly condos; houses are more common nearby in The Roads, Coconut Grove and Coral Gables.' }
  ],
  'pre-construction-buying-process': [
    { question: 'What are the stages of a pre-construction purchase?', answer: 'Reservation, contract and offering review, staged deposits, construction updates, final walk-through and closing at completion.' },
    { question: 'Can I cancel a pre-construction contract?', answer: 'Florida gives a short review period after signing and receiving documents; after that, the contract terms decide. Read them with a lawyer.' }
  ],
  'ownership-costs': [
    { question: 'What does it cost each month to own a Brickell condo?', answer: 'Mortgage if any, association fee, HO-6 and flood insurance, property taxes, utilities, and a reserve for repairs and possible assessments.' },
    { question: 'Which ownership costs change the most?', answer: 'Insurance, association fees and special assessments; ask for several years of budgets to see the trend.' }
  ]
};
