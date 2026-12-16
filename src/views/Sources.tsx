import { Icon } from '../components/fields';
import { REPO } from '../components/Chrome';
import { pick, type Rules } from '../engine';
import { articleLabel, refUrl, useFmt } from '../format';
import { useRoute } from '../i18n';
import { DOCS, docPath, originalPath, type Doc } from '../library';
import { ContactForm, Creator } from './Contact';

const ACCENT: Record<Doc['topic'], string> = { tax: '#c8102e', labour: '#e9b730', social: '#0d6b47' };

export function Sources({ rules }: { rules: Rules }) {
  const { t, lang } = useRoute();
  const { date } = useFmt();
  const own = DOCS.filter((d) => d.country === rules.country);
  const docs = own.filter((d) => d.id !== 'ccit-2011');
  const pages = own.reduce((a, d) => a + (d.pages ?? 0), 0);
  const checks = rules.checks;


  const srcTitle = (id: string) => {
    const s = rules.sources[id];
    return s ? (lang === 'en' && s.title_en ? s.title_en : s.title) : id;
  };

  return (
    <article className="doc-page">
      <header className="page-hero">
        <h1>
          {t('Rien n’est inventé,', 'Nothing is made up,')} <em>{t('tout est sourcé', 'everything is sourced')}</em>
        </h1>
        <p className="lead">
          {t(
            `${pick(rules.texts.sources_lead, 'fr')} Les ${own.length} textes utilisés (${pages} pages) sont archivés sur ce site, avec une transcription page par page que chacun peut relire.`,
            `${pick(rules.texts.sources_lead, 'en')} The ${own.length} texts used (${pages} pages) are archived on this site, with a page-by-page transcription anyone can check.`,
          )}
        </p>
        <div className="sim-chip">
          <span>
            {t('Règles', 'Rules')} <b>{rules.version}</b> · {t('vérifiées le', 'checked on')} <b>{date(rules.verified_on)}</b>
          </span>
          <a className="sim-edit" href="#bibliotheque">
            {t('Lire les textes', 'Read the texts')} <Icon.arrow />
          </a>
        </div>
      </header>

      <section className="u-section" id="bibliotheque">
        <div className="u-head">
          <span className="u-n">01</span>
          <div>
            <h2>{t('La bibliothèque', 'The library')}</h2>
            <p>{t('Le texte d’origine et sa transcription fidèle, sans reformulation, à lire ici même.', 'Each original text alongside a word-for-word transcription, to read right here.')}</p>
          </div>
        </div>
        <div className="lib">
          {docs.map((d) => (
            <div key={d.id} className="doc" style={{ ['--accent' as string]: ACCENT[d.topic] }}>
              <span className="thumb" aria-hidden="true" />
              <span style={{ minWidth: 0, flex: 1 }}>
                <a className="d-title" href={docPath(lang, d.id)}>
                  {lang === 'en' ? d.short_en : d.short_fr}
                </a>
                <span className="d-meta">
                  {d.publisher} · {d.date.slice(0, 4)}
                  {d.pages ? ` · ${d.pages} p.` : ''}
                </span>
                <span className="d-use">{lang === 'en' ? d.use_en : d.use_fr}</span>
                <span className="d-links">
                  <a href={docPath(lang, d.id)}>{t('Lire la transcription', 'Read the transcription')}</a>
                  {originalPath(d) ? (
                    <a href={originalPath(d)!} target="_blank" rel="noopener">
                      {t('PDF d’origine', 'Original PDF')}
                    </a>
                  ) : (
                    d.download_url && (
                      <a href={d.download_url} target="_blank" rel="noopener nofollow">
                        {t('Page d’origine', 'Original page')}
                      </a>
                    )
                  )}
                  {d.method === 'ocr' && <span className="ocr">{t('scan, lu par OCR', 'scanned, read by OCR')}</span>}
                  {d.method === 'html' && <span className="ocr">{t('page web archivée', 'archived web page')}</span>}
                  {d.secondary && <span className="ocr">{t('source secondaire', 'secondary source')}</span>}
                </span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="u-section">
        <div className="u-head">
          <span className="u-n">02</span>
          <div>
            <h2>{t('Ce qui a été vérifié, et où', 'What was checked, and where')}</h2>
            <p>{t('Chaque ligne renvoie à la page exacte du texte.', 'Each line links to the exact page of the text.')}</p>
            {checks.some((c) => c.status === 'corroborated') && (
              <p>
                {t(
                  '« Recoupé » : aucun texte officiel n’a été trouvé en ligne, mais plusieurs sources publiées et indépendantes donnent la même valeur ; elles sont toutes citées. « À vérifier » : les sources trouvées ne suffisent pas à trancher.',
                  '“Cross-checked”: no official text could be found online, but several independent published sources give the same value; all of them are cited. “To check”: the sources found aren’t enough to settle it.',
                )}
              </p>
            )}
          </div>
        </div>
        <div className="table-wrap u-card flush">
          <table className="u-table">
            <thead>
              <tr>
                <th>{t('Règle', 'Rule')}</th>
                <th>{t('Valeur', 'Value')}</th>
                <th>{t('Texte', 'Text')}</th>
              </tr>
            </thead>
            <tbody>
              {checks.map((c) => (
                <tr key={c.what.fr}>
                  <td>
                    <b>{pick(c.what, lang)}</b>
                    {!c.status && <span className="pill on">{t('vérifié', 'checked')}</span>}
                    {c.status === 'to_verify' && <span className="pill verify">{t('à vérifier', 'to check')}</span>}
                    {c.status === 'corroborated' && <span className="pill corroborated">{t('recoupé', 'cross-checked')}</span>}
                  </td>
                  <td>{pick(c.value, lang)}</td>
                  <td>
                    <a href={refUrl(rules, c.ref, lang) ?? '#'} className="mini-cite inline">
                      {srcTitle(c.ref.source)}, {articleLabel(c.ref.article, lang)}
                      {c.ref.page ? `, p. ${c.ref.page}` : ''}
                    </a>
                    {c.also?.map((r) => (
                      <a key={`${r.source}-${r.article}`} href={refUrl(rules, r, lang) ?? '#'} className="mini-cite">
                        {srcTitle(r.source)}
                        {r.page && r.page > 1 ? `, p. ${r.page}` : ''}
                      </a>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="u-section">
        <div className="u-head">
          <span className="u-n">03</span>
          <div>
            <h2>{t('Les limites, dites franchement', 'Limitations, stated plainly')}</h2>
          </div>
        </div>
        <div className="u-split even">
          <div className="u-card">
            <h3 className="u-h3">{t('Ce qui reste à trancher', 'Open questions')}</h3>
            <p className="muted-p">{pick(rules.texts.open_questions_lead, lang)}</p>
            <ul className="clean">
              {((lang === 'en' && rules.open_questions_en) || rules.open_questions).map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </div>
          <div className="u-card">
            <h3 className="u-h3">{t('Pas encore couvert', 'Not covered yet')}</h3>
            <p className="muted-p">{t('Pour un salarié du privé au régime général, le reste est pris en compte.', 'Everything else is covered for private-sector employees under the general regime.')}</p>
            <ul className="clean">
              {((lang === 'en' && rules.not_modeled_en) || rules.not_modeled).map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </div>
        </div>
        <a className="next-link wide" href="#ecrire">
          <span>
            <strong>{t('Une règle a changé, ou elle est fausse ?', 'Has a rule changed, or is one wrong?')}</strong>
            <span>{t('Écrivez-nous avec le texte (lien, article, date), avec le formulaire juste en dessous. Les règles sont des données : la correction est rapide.', 'Write to us with the source (link, article, date), using the form just below. Rules are stored as data, so fixes are quick.')}</span>
          </span>
          <Icon.arrow />
        </a>
        <p className="contrib-note">
          {t('Développeur ? Les fichiers de règles et la bibliothèque sont aussi', 'Developer? The rules files and the library are also')}{' '}
          <a href={`${REPO}/tree/main/sources`} target="_blank" rel="noopener">
            {t('sur GitHub', 'on GitHub')}
          </a>
          .
        </p>
      </section>

      <section className="u-sec" id="ecrire">
        <h2 className="ecrire-title">{t('Nous écrire', 'Contact us')}</h2>
        <p className="ecrire-lead">{t('Une question, une règle qui vous semble fausse, une idée ? Nous lisons chaque message et répondons par email.', 'A question, a rule that looks wrong, an idea? We read every message and reply by email.')}</p>
        <div className="ecrire-grid">
          <div>
            <ContactForm />
          </div>
          <Creator />
        </div>
      </section>
    </article>
  );
}
