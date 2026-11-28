import { describe, expect, it } from 'vitest';
import { codeBlockTitle, codeBlockTransformer } from '../../src/lib/code-block';

describe('codeBlockTitle', () => {
  it('reads a quoted, single-quoted or bare title anywhere in the meta', () => {
    expect(codeBlockTitle('title="infra/main.tf"')).toBe('infra/main.tf');
    expect(codeBlockTitle('{1,3} title="my file.tf" showLineNumbers')).toBe('my file.tf');
    expect(codeBlockTitle("title='a.tf'")).toBe('a.tf');
    expect(codeBlockTitle('title=a.tf')).toBe('a.tf');
  });

  it('is undefined without a usable title', () => {
    expect(codeBlockTitle(undefined)).toBeUndefined();
    expect(codeBlockTitle('')).toBeUndefined();
    expect(codeBlockTitle('{1,3}')).toBeUndefined();
    expect(codeBlockTitle('title=""')).toBeUndefined();
    expect(codeBlockTitle('subtitle="x"')).toBeUndefined();
  });
});

describe('codeBlockTransformer', () => {
  const pre = { type: 'element', tagName: 'pre', properties: {}, children: [] };
  type Node = { properties?: { class?: string }; children?: Node[]; value?: string };
  const run = (options: { lang?: string; meta?: { __raw?: string } }) => {
    const root = { type: 'root', children: [pre] };
    codeBlockTransformer.root.call({ options }, root);
    return root.children[0] as Node;
  };
  const labelOf = (wrapper: Node) => wrapper.children?.[0]?.children?.[0]?.children?.[0];

  it('wraps the pre in a header showing the file name', () => {
    const wrapper = run({ lang: 'hcl', meta: { __raw: 'title="infra/s3.tf"' } });
    expect(wrapper.properties?.class).toBe('s-code');
    expect(labelOf(wrapper)?.value).toBe('infra/s3.tf');
    expect(wrapper.children?.[1]).toBe(pre);
  });

  it('falls back to the language', () => {
    expect(labelOf(run({ lang: 'bash' }))?.value).toBe('bash');
  });
});
