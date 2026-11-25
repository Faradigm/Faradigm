import { Link, Navigate, useParams } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import { CaseCard } from '../components/Work.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { Section, Wrap } from '../components/ui/Layout.jsx';
import { caseBySlug, cases } from '../data/cases.js';

// A case study's page (/work/:slug). There is no list page: /work itself redirects to Industries (App.jsx).
export function CaseStudy() {
  const { slug } = useParams();
  const c = caseBySlug(slug);
  if (!c) return <Navigate to="/products" replace />;
  const others = cases.filter((o) => o.slug !== c.slug);
  return (
    <>
      <PageHero eyebrow={c.tag} title={c.title} seoTitle={c.seoTitle || `${c.title}: Case Study`} crumb={c.title} image={`/og/${c.slug}.jpg`} description={c.seoDescription}>
        {c.sub}
      </PageHero>
      <Section className="bg-surface">
        <Wrap>
          <h2 className="sr-only">Case study</h2>
          <CaseCard c={c} priority />
          {others.length > 0 && (
            <Reveal className="mt-4">
              <h2 className="mb-4 text-[1.4rem]">More case studies</h2>
              {others.map((o) => (
                <Link key={o.slug} to={`/work/${o.slug}`} className="mr-6 font-semibold text-link underline underline-offset-[3px]">
                  {o.title} →
                </Link>
              ))}
            </Reveal>
          )}
        </Wrap>
      </Section>
    </>
  );
}
