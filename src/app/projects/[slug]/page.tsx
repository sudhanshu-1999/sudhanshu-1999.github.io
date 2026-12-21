import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Lock } from "lucide-react";
import { FallChart } from "@/components/FallChart";
import { FlowStrip } from "@/components/FlowStrip";
import { MetricRings } from "@/components/MetricRings";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { personId } from "@/content/meta";
import { projects, site } from "@/content/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.seoTitle} | ${site.name}`;
  const url = `/projects/${p.slug}/`;
  const description = snippet(p.summary);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url: `${site.url}${url}`, title, description, images: [{ url: "/og.png", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

// Search snippets cut off around 160 characters, so trim at a word boundary.
function snippet(text: string, max = 158) {
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, "").replace(/[,;:.\s]+$/, "")}…`;
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="border-t-[3px] border-line-strong py-8">
      <h2 className="tag mb-5 bg-gold text-ink">
        <span>{label}</span>
      </h2>
      {children}
    </section>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((x) => x.slug === slug);
  if (!project) notFound();

  const url = `${site.url}/projects/${project.slug}/`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
          { "@type": "ListItem", position: 2, name: "Projects", item: `${site.url}/#work` },
          { "@type": "ListItem", position: 3, name: project.title, item: url },
        ],
      },
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        url,
        headline: `${project.title}: ${project.kicker}`,
        description: project.summary,
        inLanguage: "en",
        keywords: project.stack.join(", "),
        author: { "@type": "Person", "@id": personId, name: site.name, url: site.url },
        isPartOf: { "@id": `${site.url}/#website` },
      },
    ],
  };

  return (
    <main id="main" className="min-h-screen bg-graphite">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-3xl px-6 pb-20 pt-8 md:px-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-3 font-mono text-[12px] text-faint">
          <Link href="/#work" className="inline-flex min-h-11 items-center gap-2 text-text underline decoration-red decoration-2 underline-offset-[6px] transition hover:text-gold hover:decoration-gold">
            <ArrowLeft className="h-4 w-4" /> All projects
          </Link>
          <span aria-hidden="true">/</span>
          <span>{project.title}</span>
        </nav>

        <article className="mt-8">
          <p className="font-mono text-[12px] text-faint">
            <span className="text-gold">{project.index}</span> · case study · {project.category} · {project.year}
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-[-0.03em] text-text md:text-5xl">{project.title}</h1>
          <p className="mt-2 text-lg text-muted">{project.kicker}</p>
          <p className="mt-3 font-mono text-[12px] text-faint">
            By <Link href="/" className="text-text underline decoration-red decoration-2 underline-offset-4 hover:text-gold">{site.name}</Link>, Software &amp; AI Engineer
          </p>
          {project.context && <p className="mt-4 inline-block border-2 border-line-strong px-2.5 py-1 font-mono text-[11px] text-muted">{project.context}</p>}

          <div className="mt-6 flex flex-wrap gap-2">
            {project.github ? (
              <a href={project.github} target="_blank" rel="noreferrer" className="btn-primary !px-4 !py-2 !text-[13px]">
                <GithubIcon className="h-3.5 w-3.5" /> View code
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 border-2 border-dashed border-line-strong px-3.5 py-2 font-mono text-[11.5px] text-faint">
                <Lock className="h-3 w-3" /> {project.codeNote ?? "no public repo"}
              </span>
            )}
            {project.demo ? (
              <a href={project.demo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 border-2 border-line-strong px-3.5 py-2 text-[13px] font-semibold text-text transition hover:border-gold hover:text-gold">
                <ExternalLink className="h-3.5 w-3.5" /> Live demo
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 border-2 border-dashed border-line-strong px-3.5 py-2 font-mono text-[11.5px] text-faint">
                Live demo: not public yet
              </span>
            )}
          </div>

          <div className="mt-10">
            <Block label="Overview">
              <p className="text-pretty leading-relaxed text-text/80">{project.summary}</p>
            </Block>
            <Block label="Problem">
              <p className="text-pretty leading-relaxed text-text/80">{project.problem}</p>
            </Block>
            <Block label="Architecture">
              <div className="border-2 border-line-strong bg-ink/60 p-5">
                <FlowStrip steps={project.architecture} accent={project.accent} />
              </div>
            </Block>
            {project.metrics && (
              <Block label="Model evaluation">
                <MetricRings metrics={project.metrics} note={project.metricsNote} />
                {project.slug === "fall-detection" && (
                  <div className="mt-6 border-2 border-line-strong bg-ink/60 p-4">
                    <FallChart />
                  </div>
                )}
              </Block>
            )}
            <Block label="Technical implementation">
              <ul className="space-y-3">
                {project.implementation.map((x) => (
                  <li key={x} className="flex gap-3 text-pretty leading-relaxed text-text/80">
                    <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-orange" />
                    {x}
                  </li>
                ))}
              </ul>
            </Block>
            <Block label="Engineering challenges">
              <ul className="grid gap-3">
                {project.challenges.map((x) => (
                  <li key={x} className="border-2 border-line-strong p-4 text-[14.5px] leading-relaxed text-text/80">
                    {x}
                  </li>
                ))}
              </ul>
            </Block>
            <Block label="Technology stack">
              <ul className="flex flex-wrap gap-2">
                {project.stack.map((s) => (
                  <li key={s} className="border-2 border-line-strong px-2.5 py-1 font-mono text-[12px] text-text">
                    {s}
                  </li>
                ))}
              </ul>
            </Block>
          </div>
        </article>
      </div>
    </main>
  );
}
