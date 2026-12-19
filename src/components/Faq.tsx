import { countryOf } from '../countries';
import { useRoute } from '../i18n';
import { Icon } from './fields';

type QA = { q: string; a: string };

/**
 * Five short questions under the comparison and the simulator: what people ask before trusting a salary figure. The
 * answers stay general (no rate, no country sentence: those live in the rules files). The same list is written as
 * FAQPage JSON-LD in the prerendered HTML, for search engines and answer engines.
 */
export function Faq({ country }: { country?: string }) {
  const { t, lang } = useRoute();
  const where = country ? countryOf(country).in[lang] : '';
  const items: QA[] = [
    {
      q: t('Comment passe-t-on du salaire brut au salaire net ?', 'How do you get from gross to net pay?'),
      a: t(
        `Le net à payer, c’est le brut moins vos cotisations sociales et l’impôt sur le salaire, que l’employeur retient chaque mois et reverse pour vous. Le simulateur applique ligne par ligne les taux et les barèmes des textes officiels${where ? ` en vigueur ${where}` : ' de chaque pays'}.`,
        `Net pay is gross pay minus your social contributions and the tax on your salary, which your employer holds back each month and pays over for you. The simulator applies the rates and scales of the official texts${where ? ` ${where}` : ' of each country'}, line by line.`,
      ),
    },
    {
      q: t('Quelle différence entre brut, net et coût employeur ?', 'What is the difference between gross, net and employer cost?'),
      a: t(
        'Le brut est le salaire prévu par votre contrat, primes comprises : c’est la base des cotisations. Le net est ce qui arrive sur votre compte. Le coût employeur, c’est le brut plus les charges patronales : ce que votre poste coûte vraiment, utile pour négocier.',
        'Gross is the pay set by your contract, bonuses included: contributions are worked out on it. Net is what reaches your bank account. Employer cost is gross plus the employer’s charges: what your job really costs, worth knowing when you negotiate.',
      ),
    },
    {
      q: t('Pourquoi le net change-t-il d’un pays à l’autre ?', 'Why does net pay change from one country to another?'),
      a: t(
        'Chaque pays a ses taux de cotisation, son barème d’impôt et sa façon de tenir compte du conjoint et des enfants. À brut égal, le net peut donc varier de plusieurs dizaines de milliers de francs. Les francs CFA d’Afrique de l’Ouest et d’Afrique centrale ont la même valeur : les montants se comparent directement.',
        'Each country has its own contribution rates, its own tax scale and its own way of counting a spouse and children. On the same gross, net pay can differ by tens of thousands of francs. The West and Central African CFA francs are worth the same, so the amounts compare directly.',
      ),
    },
    {
      q: t('Puis-je me fier à ce calcul ?', 'Can I rely on this calculation?'),
      a: t(
        'Chaque taux vient d’un texte officiel, cité avec son article et sa page. Une règle qu’aucun texte n’a encore confirmée est marquée « à vérifier ». Le calcul reste indicatif : votre employeur peut arrondir autrement ou appliquer une convention plus favorable.',
        'Every rate comes from an official text, cited with its article and page. A rule no text has confirmed yet is marked “to verify”. The figure is still an estimate: your employer may round differently or apply a more generous agreement.',
      ),
    },
    {
      q: t('Mes chiffres sont-ils enregistrés ?', 'Are my figures stored?'),
      a: t(
        'Non. Le simulateur marche sans compte et vos montants restent dans votre navigateur. Le lien de partage contient vos chiffres : seules les personnes à qui vous l’envoyez les voient.',
        'No. The simulator works without an account and your figures stay in your browser. The share link carries your figures, so only the people you send it to can see them.',
      ),
    },
  ];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  };
  return (
    <section className="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">{t('Questions fréquentes', 'Common questions')}</h2>
      <div className="faq-list">
        {items.map((i) => (
          <details key={i.q}>
            <summary>
              <span>{i.q}</span>
              <span className="chev" aria-hidden="true">
                <Icon.chevron />
              </span>
            </summary>
            <p>{i.a}</p>
          </details>
        ))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </section>
  );
}
