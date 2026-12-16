import { COUNTRY_PAGES, type Lang, type Page } from './i18n';

/** Public address of the site: canonical links, sitemap and social previews are built from it. */
export const SITE = 'https://monsalaire.aconta.io';

/** Aconta, the publisher. Every link to it carries the place it comes from, to be counted in Aconta's analytics. */
export const ACONTA = 'https://aconta.io';
export const acontaLink = (place: string) => `${ACONTA}/?utm_source=monsalaire&utm_medium=referral&utm_campaign=${place}`;

/** Title and description of every page, in both languages: read by search engines, AI assistants and link previews. */
export const META: Record<Lang, Record<Page, { title: string; description: string }>> = {
  fr: {
    compare: {
      title: 'monsalaire · combien gardez-vous de votre salaire ? Togo, Bénin, Gabon, Sénégal, Côte d’Ivoire',
      description:
        'Tapez un salaire et voyez le net, la part du brut que vous gardez, les cotisations, l’impôt et le coût employeur dans chaque pays, calculés avec les textes officiels. Du brut au net ou du net au brut.',
    },
    home: {
      title: 'monsalaire · calcul du salaire net au Togo (IRPP, CNSS, AMU)',
      description:
        'Simulateur gratuit de bulletin de paie au Togo : du brut au net, IRPP, CNSS, AMU et coût employeur calculés sous vos yeux. Chaque ligne cite l’article et la page du texte officiel.',
    },
    understand: {
      title: 'Comprendre le calcul du salaire au Togo · monsalaire',
      description:
        'Comment passe-t-on du brut au net au Togo ? Cotisations CNSS et AMU, abattement, barème de l’IRPP par tranches et coût employeur, expliqués pas à pas avec un exemple chiffré.',
    },
    contact: {
      title: 'Nous écrire · monsalaire',
      description: 'Une question, une erreur dans une règle, une idée ? Écrivez à l’équipe de monsalaire, nous lisons chaque message.',
    },
    articles: {
      title: 'Articles sur les salaires au Togo et en Afrique de l’Ouest · monsalaire',
      description:
        'SMIG, impôt sur le salaire, cotisations, comparaisons entre pays : des articles datés et sourcés sur les salaires au Togo et en Afrique francophone, chaque chiffre relié à son texte officiel.',
    },
    sources: {
      title: 'Les textes officiels de la paie au Togo · monsalaire',
      description:
        'Code général des impôts, Code de sécurité sociale, décrets CNSS et AMU, Code du travail, convention collective, SMIG : les textes officiels archivés et la page où se trouve chaque règle.',
    },
    terms: {
      title: 'Conditions d’utilisation et confidentialité · monsalaire',
      description: 'Simulation indicative, gratuite et libre. Pas de compte, pas de cookie : le calcul se fait dans votre navigateur et vos montants n’en sortent pas.',
    },
  },
  en: {
    compare: {
      title: 'monsalaire · how much of your salary do you keep? Togo, Benin, Gabon, Senegal, Côte d’Ivoire',
      description:
        'Enter a salary and see the net pay, the share of gross you keep, contributions, income tax and employer cost in every country, worked out from the official texts. Gross to net or net to gross.',
    },
    home: {
      title: 'monsalaire · Togo net salary calculator (income tax, CNSS, AMU)',
      description:
        'Free payslip calculator for Togo: gross to net pay, income tax (IRPP), CNSS, AMU and employer cost, worked out as you type. Every line cites the article and page of the official text.',
    },
    understand: {
      title: 'How pay is calculated in Togo · monsalaire',
      description:
        'How does gross pay become net pay in Togo? CNSS and AMU contributions, the standard deduction, income tax brackets and employer cost, explained step by step with a worked example.',
    },
    contact: {
      title: 'Contact us · monsalaire',
      description: 'A question, a rule that looks wrong, an idea? Write to the monsalaire team: we read every message.',
    },
    articles: {
      title: 'Articles on pay in Togo and West Africa · monsalaire',
      description:
        'Minimum wage, income tax, social contributions and country comparisons: dated, sourced articles on pay in Togo and French-speaking Africa, every figure linked to its official text.',
    },
    sources: {
      title: 'Official texts behind payroll in Togo · monsalaire',
      description:
        'Tax code, social security code, CNSS and AMU decrees, labour code, collective agreement, minimum wage: the official texts, archived, and the page where each rule is found.',
    },
    terms: {
      title: 'Terms of use and privacy · monsalaire',
      description: 'Indicative, free and open-source simulation. No account, no cookie: the computation runs in your browser and your figures never leave it.',
    },
  },
};

type Meta = { title: string; description: string };

/** Titles and descriptions of the country pages (simulator, How it works, Legal texts) of every country but Togo. */
export const COUNTRY_META: Record<string, Record<Lang, Partial<Record<Page, Meta>>>> = {
  BJ: {
    fr: {
      home: {
        title: 'monsalaire · calcul du salaire net au Bénin (ITS, CNSS, VPS)',
        description:
          'Simulateur gratuit de bulletin de paie au Bénin : du brut au net, ITS, CNSS, versement patronal et coût employeur calculés sous vos yeux. Chaque ligne cite l’article et la page du texte officiel.',
      },
      understand: {
        title: 'Comprendre le calcul du salaire au Bénin · monsalaire',
        description:
          'Comment passe-t-on du brut au net au Bénin ? Cotisations CNSS, barème mensuel de l’ITS, versement patronal et coût employeur, expliqués pas à pas avec un exemple chiffré.',
      },
      sources: {
        title: 'Les textes officiels de la paie au Bénin · monsalaire',
        description:
          'Code général des impôts, loi de finances 2026, Code de sécurité sociale, Code du travail, décret sur le SMIG, convention collective : les textes archivés et la page où se trouve chaque règle.',
      },
    },
    en: {
      home: {
        title: 'monsalaire · Benin net salary calculator (ITS, CNSS, VPS)',
        description:
          'Free payslip calculator for Benin: gross to net pay, wage tax (ITS), CNSS, the employer payroll tax and employer cost, worked out as you type. Every line cites the article and page of the official text.',
      },
      understand: {
        title: 'How pay is calculated in Benin · monsalaire',
        description:
          'How does gross pay become net pay in Benin? CNSS contributions, the monthly ITS bands, the employer payroll tax and employer cost, explained step by step with a worked example.',
      },
      sources: {
        title: 'Official texts behind payroll in Benin · monsalaire',
        description:
          'Tax code, 2026 finance law, social security code, labour code, minimum wage decree and collective agreement: the texts, archived, and the page where each rule is found.',
      },
    },
  },
  GA: {
    fr: {
      home: {
        title: 'monsalaire · calcul du salaire net au Gabon (IRPP, TCTS, CNSS, CNAMGS)',
        description:
          'Simulateur gratuit de bulletin de paie au Gabon : du brut au net, IRPP au quotient familial, TCTS, CNSS, CNAMGS et coût employeur calculés sous vos yeux. Chaque ligne cite l’article et la page du texte officiel.',
      },
      understand: {
        title: 'Comprendre le calcul du salaire au Gabon · monsalaire',
        description:
          'Comment passe-t-on du brut au net au Gabon ? Cotisations CNSS et CNAMGS, TCTS, IRPP par parts, primes exonérées et coût employeur, expliqués pas à pas avec un exemple chiffré.',
      },
      sources: {
        title: 'Les textes officiels de la paie au Gabon · monsalaire',
        description:
          'Code général des impôts, lois de finances 2026, Code de sécurité sociale, décret de la CNAMGS, Code du travail, décret sur le SMIG : les textes archivés et la page où se trouve chaque règle.',
      },
    },
    en: {
      home: {
        title: 'monsalaire · Gabon net salary calculator (IRPP, TCTS, CNSS, CNAMGS)',
        description:
          'Free payslip calculator for Gabon: gross to net pay, income tax with the family quotient, the TCTS, CNSS, CNAMGS and employer cost, worked out as you type. Every line cites the article and page of the official text.',
      },
      understand: {
        title: 'How pay is calculated in Gabon · monsalaire',
        description:
          'How does gross pay become net pay in Gabon? CNSS and CNAMGS contributions, the TCTS, income tax by parts, exempt bonuses and employer cost, explained step by step with a worked example.',
      },
      sources: {
        title: 'Official texts behind payroll in Gabon · monsalaire',
        description:
          'Tax code, 2026 finance laws, social security code, health insurance decree, labour code and minimum wage decree: the texts, archived, and the page where each rule is found.',
      },
    },
  },
  SN: {
    fr: {
      home: {
        title: 'monsalaire · calcul du salaire net au Sénégal (IR, TRIMF, IPRES, CSS)',
        description:
          'Simulateur gratuit de bulletin de paie au Sénégal : du brut au net, impôt sur le revenu, TRIMF, IPRES, CSS et coût employeur calculés sous vos yeux. Chaque ligne cite l’article et la page du texte officiel.',
      },
      understand: {
        title: 'Comprendre le calcul du salaire au Sénégal · monsalaire',
        description:
          'Comment passe-t-on du brut au net au Sénégal ? Cotisations IPRES et CSS, abattement de 30 %, barème de l’IR, réduction pour charges de famille, TRIMF et CFCE, expliqués pas à pas avec un exemple chiffré.',
      },
      sources: {
        title: 'Les textes officiels de la paie au Sénégal · monsalaire',
        description:
          'Code général des impôts, lois de finances 2025 et 2026, Code du travail et Code de la sécurité sociale de 2026, décret sur le SMIG : les textes archivés et la page où se trouve chaque règle.',
      },
    },
    en: {
      home: {
        title: 'monsalaire · Senegal net salary calculator (IR, TRIMF, IPRES, CSS)',
        description:
          'Free payslip calculator for Senegal: gross to net pay, income tax, TRIMF, IPRES, CSS and employer cost, worked out as you type. Every line cites the article and page of the official text.',
      },
      understand: {
        title: 'How pay is calculated in Senegal · monsalaire',
        description:
          'How does gross pay become net pay in Senegal? IPRES and CSS contributions, the 30% allowance, income tax brackets, the family reduction, TRIMF and CFCE, explained step by step with a worked example.',
      },
      sources: {
        title: 'Official texts behind payroll in Senegal · monsalaire',
        description:
          'Tax code, 2025 and 2026 finance laws, the 2026 labour and social security codes, minimum wage decree: the texts, archived, and the page where each rule is found.',
      },
    },
  },
  CI: {
    fr: {
      home: {
        title: 'monsalaire · calcul du salaire net en Côte d’Ivoire (ITS, CNPS, CMU)',
        description:
          'Simulateur gratuit de bulletin de paie en Côte d’Ivoire : du brut au net, ITS, CNPS, CMU et coût employeur calculés sous vos yeux. Chaque ligne cite sa source.',
      },
      understand: {
        title: 'Comprendre le calcul du salaire en Côte d’Ivoire · monsalaire',
        description:
          'Comment passe-t-on du brut au net en Côte d’Ivoire ? Cotisations CNPS et CMU, barème mensuel de l’ITS, réduction pour charges de famille (RICF) et impôts de l’employeur, expliqués pas à pas avec un exemple chiffré.',
      },
      sources: {
        title: 'Les sources de la paie en Côte d’Ivoire · monsalaire',
        description:
          'Communiqués du Conseil des ministres et de la CNPS, CMU, articles 119 bis et 120 du CGI, publications de recoupement : les pages archivées et ce que chacune établit.',
      },
    },
    en: {
      home: {
        title: 'monsalaire · Côte d’Ivoire net salary calculator (ITS, CNPS, CMU)',
        description:
          'Free payslip calculator for Côte d’Ivoire: gross to net pay, tax on salaries (ITS), CNPS, CMU and employer cost, worked out as you type. Every line cites its source.',
      },
      understand: {
        title: 'How pay is calculated in Côte d’Ivoire · monsalaire',
        description:
          'How does gross pay become net pay in Côte d’Ivoire? CNPS and CMU contributions, the monthly ITS brackets, the family-charge reduction (RICF) and the employer’s payroll taxes, explained step by step with a worked example.',
      },
      sources: {
        title: 'Sources behind payroll in Côte d’Ivoire · monsalaire',
        description:
          'Council of Ministers and CNPS notices, CMU, tax code art. 119 bis and 120, cross-checking publications: the archived pages and what each one establishes.',
      },
    },
  },
};

/** Title and description of a page: the country's own for its country pages, the site's for the others (and Togo). */
export function metaFor(country: string, lang: Lang, page: Page): Meta {
  return (COUNTRY_PAGES.includes(page) && COUNTRY_META[country]?.[lang]?.[page]) || META[lang][page];
}
