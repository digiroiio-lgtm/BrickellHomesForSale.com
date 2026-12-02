export const trust = {
 about: {
  title:'About Brickell Homes For Sale',description:'How Brickell Homes For Sale matches buyer needs and budgets with typical home profiles, neighbourhoods and one-to-one options.',
  intro:'Brickell Homes For Sale is a need-first home matching website for Brickell and Greater Miami. A buyer chooses needs and a budget range, sees scored typical home profiles, neighbourhood pages and anonymized market segments, and can then ask for the options that fit. Buyer guides and building profiles support the decision.',
  sections:[
   {heading:'What you can do here',text:'Tap your needs and budget to see your match % for typical profiles, compare neighbourhoods and needs by price band, and use the guides to plan documents and total ownership costs. A form submission asks for follow-up based on your needs, budget and timing; it does not reserve a property or establish an agency relationship.'},
   {heading:'What this site does not supply',text:'There is no MLS or IDX feed, no listings, no verified unit availability and no individualized legal, tax, insurance or financing advice. Typical profiles describe what a budget usually buys, not specific homes. Building profiles use linked public project sources and ask you to verify current status and association records.'},
   {heading:'Who handles a request',text:'Inquiries are delivered to a configured receiving endpoint when enabled. This website is not a brokerage, claims no MLS membership and does not list or advertise specific properties. It matches buyer needs with anonymized market segments; qualified buyers are introduced to a licensed Florida real estate professional, who identifies themselves directly. Ask a responding professional to identify their company, license and relationship before relying on their services. See our privacy and disclosures pages for the limits of current public operator information.'}
  ]
 },
 methodology: {
  title:'Research and scoring methodology',description:'How typical profiles, Profile Score, your match %, market segments and Brickell buyer guides are built, masked and kept current.',
  intro:'We organize matching and research around what a buyer can verify for an exact address, building and residence. Neighbourhood labels such as South Brickell or the river side help search; they are not formal legal boundaries.',
  sections:[
   {heading:'Typical profiles and masking',text:'Typical profiles are banded from homes seen on the public Miami market at a snapshot date: broad area, one of three floor bands, size bands and price bands of at least $100K. No address, building name, unit, exact floor, size or price, photos, MLS numbers or agent names are shown. Market segments summarise at least three comparable active options, are rebuilt from a private data file and hide automatically after 45 days.'},
   {heading:'How the scores work',text:'Profile Score compares each profile with all others: value for money 40% (price per sqft at band midpoints), space 35% (sqft per bedroom) and outlook and privacy 25% (floor band). It is the same for every visitor. Your match % is personal: 50% the share of your chosen needs a profile meets, 30% budget fit (only a real overlap of price band and budget counts as in budget) and 20% Profile Score. Neither score is an appraisal or a neighbourhood rating.'},
   {heading:'How proximity is measured',text:'Neighbourhood pages count places within a 5, 10 or 15-minute walk and a 5, 10 or 20-minute drive of one public reference point per neighbourhood, such as Brickell City Centre, never from a specific home. Times are road-network routes from OSRM on OpenStreetMap data; driving times exclude live traffic. Businesses come from OpenStreetMap; schools, parks, libraries and hospitals from Miami-Dade County Open Data. Schools are shown as nearby, not as the attendance boundary for an address. The data is refreshed monthly with its date shown.'},
   {heading:'Evidence hierarchy',text:'For general project context, we link the developer or operator source. For condominium law and buyer processes, we prefer official Florida, local-government and consumer-finance resources. Marketing pages establish what a developer presents, not current availability, contractual rights or association policy.'},
   {heading:'What we do not infer',text:'We do not derive current prices, rental permissions, pet policies, unit views, project completion or return on investment from a brochure. A buyer must obtain current association documents, offering and contract terms, unit-specific evidence and advice from qualified independent professionals.'},
   {heading:'Updates and corrections',text:'Sitemap last-modified dates represent material editorial changes, not automatic deployments. Our building profiles may lag changes to developments or associations. Compare the linked source with current documents and send a correction through the published contact channel when available.'}
  ]
 },
 'editorial-standards': {
  title:'Editorial standards',description:'Our principles for factual residential buyer content, source attribution and uncertainty.',
  intro:'Our pages describe needs, typical prices and decision criteria rather than advertising properties as available. Each page should help a buyer set a realistic brief, frame the next document request or ask a better question of an independent professional.',
  sections:[
   {heading:'Clear separation of evidence',text:'A sourced project description, an editorial interpretation and a unit-specific fact are different kinds of statements. We identify project materials as such and avoid turning their proposed amenities or timing into guaranteed rights.'},
   {heading:'No invented market signals',text:'We do not publish unsourced rankings, projected yields, sold statistics, fake reviews or live listing counts. Price bands appear only on typical profiles and anonymized market segments, each with its snapshot or last-checked date; timing signals such as price changes appear only at segment level. A buyer’s shortlist depends on present inventory and their own constraints.'},
   {heading:'Buyer-first comparisons',text:'Comparisons present tradeoffs in location, stage, costs and rights. We avoid claiming one neighborhood, building or funding route is universally better. Content is for general information and is reviewed when substantive facts change.'}
  ]
 },
 disclosures: {
  title:'Disclosures and inquiry model',description:'How the Brickell buyer inquiry model works and the limits of brokerage, inventory and professional claims.',
  intro:'This website may generate buyer inquiries. It does not show a live MLS or IDX feed and does not itself confirm unit availability or a current asking price. A submitted brief can be reviewed for potential matched options after the request.',
  sections:[
   {heading:'Brokerage and MLS relationships',text:'The website makes no claim of MLS membership and does not display MLS or IDX data. It does not list or advertise specific properties: pages under Matches are anonymized market segments of at least three comparable options and never identify a single home. Qualified buyers are introduced to a licensed Florida real estate professional, who presents specific options one-to-one under their own name and license. Any respondent should identify their legal business, licensing and the nature of their role before offering representation or property-specific advice.'},
   {heading:'Referral and commercial interests',text:'An inquiry may be handled or forwarded through a configured receiving partner. Public materials here do not identify a partner, its compensation or a referral arrangement. Do not assume any specific commission model; request those disclosures directly from a respondent before engaging.'},
   {heading:'Verify before you rely',text:'Building status, prices, fees, views, service rights, taxes, insurance, financing and association restrictions can change. Obtain current written evidence for the exact unit and qualified legal, financial and technical advice where appropriate.'}
  ]
 }
} as const;
