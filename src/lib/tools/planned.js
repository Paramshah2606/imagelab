/**
 * Tools that are designed but not yet built.
 *
 * These deliberately have no page — shipping a URL before the tool behind it
 * works would be exactly the kind of thin page the site is meant to avoid.
 * They are listed on the site so visitors know what is coming, and they are
 * excluded from routing and the sitemap until `status` becomes "live".
 *
 * To launch one: move it into its own file with the full configuration used by
 * the live tools, flip the status, and the route, sitemap entry, structured
 * data and internal links all appear on their own.
 */

const planned = [];

export default planned;
