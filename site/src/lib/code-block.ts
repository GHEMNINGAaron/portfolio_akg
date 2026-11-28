/**
 * Shiki transformer: wraps every highlighted fence in `div.s-code` with a header that shows the
 * file name (fence meta `title="infra/main.tf"`) or, without one, the language. The copy button is
 * added to that header by CopyCode, the only client script of the site.
 */

interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
}

interface TransformerContext {
  options: { lang?: string; meta?: { __raw?: string } };
}

/** `title="a b.tf"`, `title='a.tf'` or `title=a.tf` anywhere in the fence meta. */
export function codeBlockTitle(meta: string | undefined): string | undefined {
  const match = meta?.match(/(?:^|\s)title=(?:"([^"]*)"|'([^']*)'|(\S+))/);
  const title = (match?.[1] ?? match?.[2] ?? match?.[3] ?? '').trim();
  return title === '' ? undefined : title;
}

const element = (
  tagName: string,
  properties: Record<string, unknown>,
  children: HastNode[],
): HastNode => ({ type: 'element', tagName, properties, children });

export const codeBlockTransformer = {
  name: 'code-block',
  root(this: TransformerContext, root: HastNode) {
    const pre = root.children?.[0];
    if (pre?.type !== 'element' || pre.tagName !== 'pre') return;
    const label = codeBlockTitle(this.options.meta?.__raw) ?? this.options.lang ?? '';
    root.children = [
      element('div', { class: 's-code' }, [
        element('div', { class: 's-code-head' }, [
          element('span', { class: 's-code-name' }, [{ type: 'text', value: label }]),
        ]),
        pre,
      ]),
    ];
  },
};
