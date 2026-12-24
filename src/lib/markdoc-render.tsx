import React from 'react'
import Markdoc, { type Node } from '@markdoc/markdoc'
import { fields } from '@keystatic/core'
import { blogBlocks } from './blog-blocks'
import { blockComponents } from './blog-renderers'

const markdocConfig = fields.markdoc.createMarkdocConfig({
  components: blogBlocks,
  // Without a render name per tag, Markdoc drops the block from the page.
  render: {
    tags: Object.fromEntries(Object.keys(blogBlocks).map(name => [name, name])) as Record<
      keyof typeof blogBlocks,
      string
    >,
  },
})

export function renderMarkdoc(node: Node): React.ReactNode {
  const renderableTree = Markdoc.transform(node, markdocConfig)
  // Markdoc wraps the text in <article>, but the page's own <article> also holds the title and date.
  if (Markdoc.Tag.isTag(renderableTree) && renderableTree.name === 'article') renderableTree.name = 'div'
  return Markdoc.renderers.react(renderableTree, React, { components: blockComponents })
}