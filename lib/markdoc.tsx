import Markdoc, { type Node, type Config } from '@markdoc/markdoc';
import React from 'react';
import { codeToHtml } from 'shiki';

async function CodeBlock({ content, language }: { content: string; language?: string }) {
  let html = '';
  try {
    html = await codeToHtml(content.replace(/\n$/, ''), {
      lang: language || 'text',
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      defaultColor: false,
    });
  } catch {
    html = await codeToHtml(content, { lang: 'text', themes: { light: 'github-light', dark: 'github-dark-dimmed' }, defaultColor: false });
  }
  return (
    <figure className="code">
      {language ? <figcaption>{language}</figcaption> : null}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}

function Heading({ level, children, id }: { level: number; children: React.ReactNode; id?: string }) {
  const Tag = `h${level}` as 'h2';
  return (
    <Tag id={id}>
      {id ? (
        <a href={`#${id}`} className="anchor" aria-hidden="true" tabIndex={-1}>
          #
        </a>
      ) : null}
      {children}
    </Tag>
  );
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');

const config: Config = {
  nodes: {
    fence: {
      render: 'CodeBlock',
      attributes: { content: { type: String }, language: { type: String } },
    },
    heading: {
      render: 'Heading',
      attributes: { level: { type: Number }, id: { type: String } },
      transform(node, cfg) {
        const children = node.transformChildren(cfg);
        let text = '';
        for (const c of node.walk()) if (c.type === 'text') text += c.attributes.content;
        return new Markdoc.Tag('Heading', { level: node.attributes.level, id: slugify(text) }, children);
      },
    },
    link: {
      render: 'a',
      attributes: { href: { type: String }, title: { type: String } },
      transform(node, cfg) {
        const href: string = node.attributes.href;
        const external = /^https?:\/\//.test(href);
        return new Markdoc.Tag(
          'a',
          { href, ...(external ? { target: '_blank', rel: 'noopener' } : {}) },
          node.transformChildren(cfg),
        );
      },
    },
  },
};

export function MarkdocContent({ node }: { node: Node }) {
  const tree = Markdoc.transform(node, config);
  return <>{Markdoc.renderers.react(tree, React, { components: { CodeBlock, Heading } })}</>;
}

export function headingsOf(node: Node) {
  const out: { id: string; text: string; level: number }[] = [];
  for (const n of node.walk()) {
    if (n.type === 'heading' && (n.attributes.level === 2 || n.attributes.level === 3)) {
      let text = '';
      for (const c of n.walk()) if (c.type === 'text') text += c.attributes.content;
      out.push({ id: slugify(text), text, level: n.attributes.level });
    }
  }
  return out;
}
