export type PageFaqItem = { id: string; question: string; answer: string };

/** Visible FAQ block. Pass the same items to pageGraph({ faqs }) so the FAQPage markup matches the page text. */
export function PageFaq({ items, eyebrow, heading }: { items: PageFaqItem[]; eyebrow: string; heading: string }) {
  return <section className="wrap section search-faq" aria-labelledby="page-faq-heading">
    <span className="eyebrow">{eyebrow}</span>
    <h2 id="page-faq-heading">{heading}</h2>
    {items.map(f => <section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}
  </section>;
}
