import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { RagHeroBlock } from '@/blocks/RagHero/Component'
import { MetricsBarBlock } from '@/blocks/MetricsBar/Component'
import { TeamSectionBlock } from '@/blocks/TeamSection/Component'
import { ProblemSolutionBlock } from '@/blocks/ProblemSolution/Component'
import { PipelinePhasesBlock } from '@/blocks/PipelinePhases/Component'
import { TechStackBlock } from '@/blocks/TechStack/Component'
import { PageHeaderBlock } from '@/blocks/PageHeader/Component'
import { DocSectionBlock } from '@/blocks/DocSection/Component'
import { DataTableBlock } from '@/blocks/DataTable/Component'
import { FigureBlock } from '@/blocks/Figure/Component'
import { CtaBannerBlock } from '@/blocks/CtaBanner/Component'

/** Full-width section blocks: they control their own spacing and background */
const sectionBlocks = {
  ragHero: RagHeroBlock,
  metricsBar: MetricsBarBlock,
  teamSection: TeamSectionBlock,
  problemSolution: ProblemSolutionBlock,
  pipelinePhases: PipelinePhasesBlock,
  techStack: TechStackBlock,
  pageHeader: PageHeaderBlock,
  docSection: DocSectionBlock,
  dataTable: DataTableBlock,
  figure: FigureBlock,
  ctaBanner: CtaBannerBlock,
}

/** Original template blocks: rendered inside a spaced wrapper */
const blockComponents = {
  archive: ArchiveBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  formBlock: FormBlock,
  mediaBlock: MediaBlock,
}

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
}> = (props) => {
  const { blocks } = props

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    return (
      <Fragment>
        {blocks.map((block, index) => {
          const { blockType } = block

          if (blockType && blockType in sectionBlocks) {
            const Section = sectionBlocks[blockType as keyof typeof sectionBlocks]
            // @ts-expect-error each section receives its own block data
            return <Section key={block.id || index} {...block} />
          }

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType as keyof typeof blockComponents]

            if (Block) {
              return (
                <div className="my-16" key={index}>
                  {/* @ts-expect-error there may be some mismatch between the expected types here */}
                  <Block {...block} disableInnerContainer />
                </div>
              )
            }
          }
          return null
        })}
      </Fragment>
    )
  }

  return null
}
