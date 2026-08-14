/**
 * Reserved placement for future monetisation.
 *
 * Renders nothing today — no markup, no layout shift, no third-party script.
 * The point is that the positions are already decided and consistent across
 * every tool page, so introducing ads later is a change to this one component
 * rather than a redesign. Slots are deliberately placed below the tool and
 * around the supporting content, never above or inside the tool itself.
 */

export const AD_SLOTS = {
  BELOW_TOOL: "below-tool",
  IN_CONTENT: "in-content",
  ABOVE_FOOTER: "above-footer",
};

export default function AdSlot({ slot }) {
  if (process.env.NEXT_PUBLIC_ADS_ENABLED !== "true") return null;

  return (
    <div
      data-ad-slot={slot}
      className="my-10 flex min-h-[90px] items-center justify-center rounded-xl border border-dashed border-line text-xs text-subtle"
    >
      {/* Ad unit renders here once a provider is wired up. */}
    </div>
  );
}
