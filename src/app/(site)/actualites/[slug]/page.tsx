import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { newsCategoryLabel, staticNews } from "@/content/news";
import { site } from "@/content/site";
import { getNews, getNewsPost } from "@/lib/data/public";
import { Breadcrumbs } from "@/components/site/page-hero";
import { NewsCard } from "@/components/site/cards";
import { RichText } from "@/components/site/rich-text";
import { CtaBand } from "@/components/site/cta-band";
import { Section, SectionHeader } from "@/components/ui/section";
import { formatDate, readingTime } from "@/lib/utils";

type Props = PageProps<"/actualites/[slug]">;

export async function generateStaticParams() {
  const posts = await getNews();
  return (posts.length ? posts : staticNews).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getNewsPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/actualites/${post.slug}` },
    openGraph: {
      type: "article",
      publishedTime: post.publishedAt,
      ...(post.coverUrl ? { images: [{ url: post.coverUrl }] } : {}),
    },
  };
}

export default function NewsPostPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[70vh] bg-ivoire" />}>
      <PostContent params={params} />
    </Suspense>
  );
}

async function PostContent({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const post = await getNewsPost(slug);
  if (!post) notFound();
  const others = (await getNews()).filter((p) => p.slug !== post.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    publisher: { "@type": "Organization", name: site.legalName },
    mainEntityOfPage: new URL(`/actualites/${post.slug}`, site.url).toString(),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article className="bg-ivoire pb-20 pt-10 md:pb-28 md:pt-14">
        <div className="container-archi">
          <Breadcrumbs
            items={[
              { href: "/actualites", label: "Actualités" },
              { href: `/actualites/${post.slug}`, label: post.title },
            ]}
          />
          <header className="mx-auto mt-14 max-w-3xl md:mt-20">
            <p className="flex items-center gap-3 text-sm text-encre">
              <span className="eyebrow text-terracotta">{newsCategoryLabel(post.category)}</span>
              <span aria-hidden>·</span>
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
              <span aria-hidden>·</span>
              <span>{readingTime(post.body)} min de lecture</span>
            </p>
            <h1 className="mt-6 text-title">{post.title}</h1>
            <p className="mt-6 text-xl leading-relaxed text-charbon-soft">{post.excerpt}</p>
          </header>
          {post.coverUrl ? (
            <div className="relative mx-auto mt-12 aspect-[16/9] max-w-5xl overflow-hidden bg-sable">
              <Image src={post.coverUrl} alt="" fill sizes="(min-width: 1024px) 64rem, 100vw" className="object-cover" priority />
            </div>
          ) : (
            <div aria-hidden className="mx-auto mt-12 h-px max-w-3xl bg-charbon/15" />
          )}
          <RichText text={post.body} className="prose-archi mx-auto mt-12 text-[1.075rem]" />
        </div>
      </article>
      {others.length ? (
        <Section tone="white" labelledBy="autres-articles">
          <SectionHeader eyebrow="À lire aussi" id="autres-articles" title="Autres articles" />
          <ul className="grid gap-x-8 gap-y-12 md:grid-cols-3">
            {others.map((p) => (
              <li key={p.slug}>
                <NewsCard post={p} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
      <CtaBand />
    </>
  );
}
