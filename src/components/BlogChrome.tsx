import { useEffect } from 'react';
import type { Rules } from '../engine';
import { RouterProvider, useRoute, type Lang, type Page } from '../i18n';
import { decode } from '../state';
import { Footer, Header } from './Chrome';

/** Links to the simulator go to the country of the last simulation made in this browser (Togo by default). */
function SavedCountry() {
  const { setCountry } = useRoute();
  useEffect(() => {
    try {
      const saved = localStorage.getItem('monsalaire-simulation');
      if (saved) setCountry(decode(saved).country);
    } catch {
      /* storage blocked: Togo */
    }
  }, [setCountry]);
  return null;
}

/**
 * The site header and footer on the static article pages. Same components as the simulator, but every internal
 * link loads its page (there is no React app to switch views), and the language button goes to `altHref`: the
 * translation of the article, or the articles in the other language.
 */
interface Props {
  lang: Lang;
  page: Page;
  altHref: string;
  /** Country the page belongs to (a legal text): its links then go to that country instead of the saved one. */
  country?: string;
}

export function BlogHeader({ lang, page, altHref, country }: Props) {
  return (
    <RouterProvider lang={lang} page={page} country={country} spa={false} altHref={altHref}>
      {!country && <SavedCountry />}
      <Header />
    </RouterProvider>
  );
}

export function BlogFooter({ lang, page, altHref, country, rules }: Props & { rules: Pick<Rules, 'version' | 'verified_on'> }) {
  return (
    <RouterProvider lang={lang} page={page} country={country} spa={false} altHref={altHref}>
      {!country && <SavedCountry />}
      <Footer rules={rules} />
    </RouterProvider>
  );
}
