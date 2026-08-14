import Container from "@/components/layout/Container";
import AdSlot, { AD_SLOTS } from "@/components/layout/AdSlot";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import ToolMount from "./ToolMount";
import SectionRow from "./SectionRow";
import StepsStrip from "./StepsStrip";
import GoodToKnow from "./GoodToKnow";
import FaqSection from "./FaqSection";
import RelatedTools from "./RelatedTools";
import { getBreadcrumbs, getRelatedTools } from "@/lib/tools";
import { toolPageSchemas } from "@/lib/seo/structured-data";

/**
 * The shell every tool renders through: a tight header, the tool, then
 * supporting content in labelled editorial rows.
 */
export default function ToolPage({ tool }) {
  const crumbs = getBreadcrumbs(tool);
  const related = getRelatedTools(tool, 3);

  return (
    <>
      <JsonLd schema={toolPageSchemas(tool, crumbs)} />

      <Container as="main" className="py-8 pb-20 sm:py-10">
        <Breadcrumbs crumbs={crumbs} />

        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <h1 className="text-[2rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-[2.75rem]">
              {tool.h1}
            </h1>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
              {tool.lead}
            </p>
          </div>

          <StepsStrip steps={tool.steps} />
        </div>

        <div className="mt-8">
          <ToolMount ui={tool.ui} toolSlug={tool.slug} />
        </div>

        <AdSlot slot={AD_SLOTS.BELOW_TOOL} />

        <div className="mt-20 space-y-10">
          <SectionRow id="notes" title="Good to know">
            <GoodToKnow notes={tool.notes} formats={tool.formats} />
          </SectionRow>

          <SectionRow id="faq" title="Questions">
            <FaqSection faq={tool.faq} />
          </SectionRow>

          <SectionRow id="related" title="Other tools">
            <RelatedTools tools={related} />
          </SectionRow>
        </div>

        <AdSlot slot={AD_SLOTS.ABOVE_FOOTER} />
      </Container>
    </>
  );
}
