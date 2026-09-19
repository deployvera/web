import type { Route } from "./+types/blog-post";
import PageShell from "../components/page-shell";
import StructuredData from "../components/structured-data";

}

}

  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-5 py-20 sm:px-6 sm:py-28">
        <h1 className="mt-5 text-4xl font-semibold tracking-[-0.05em] text-fg sm:text-6xl">{post.title}</h1>
        <p className="mt-8 text-xl leading-9 text-fg-muted">{post.intro}</p>
        <div className="mt-12 space-y-12">
        </div>
      </article>
    </PageShell>
  );
}
