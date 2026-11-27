# CR26 Explorer

An unofficial interactive guide to the FedRAMP Consolidated Rules for 2026. The walkthrough, class explorer, and comparisons use the public working branch `pwx-59-refactor-class-a` at revision [96477d7](https://github.com/FedRAMP/rules/tree/96477d78443d0bda1ee1731fa1ef7179e6b84e07).

The opening rule atlas projects three layers of the resolved hierarchy into a rotatable exploded drawing. Selecting a tile loads its children and exact source text. Isolate a layer for a closer view, or overlay another profile to see shared, changed, and exclusive coverage. All geometry is generated locally from the rule data.

## Local development

Run `mise install`, `mise exec -- npm ci`, and `mise exec -- npm run dev`. The development server binds to loopback. Run `mise exec -- npm test` and `mise exec -- npm run build` before committing. GitHub Pages serves the generated `docs/` directory from main.

## Reading the results

Each profile counts unique FRR identifiers. Type and subset applicability select rules, and class variants can include or exclude a rule or replace individual fields. The default view includes every affected party. The Agency path is specific to Rev5. A profile's rule coverage does not establish whether FedRAMP currently accepts applications for it.

Comparisons match rule IDs. A shared rule can differ in class-resolved text, supporting evidence, or adoption dates. A count measures the scope of published material. Effort depends on the service and circumstances. The controls and KSI overview counts the entire source inventory, including base controls and enhancements separately.

The build reads the checked-in upstream JSON. The provider regression fixture contains hashes of sorted rule ID and force pairs from the upstream `collectProfile` report across all eight type/class combinations. For a source update, review the schema and resolver at the new revision, regenerate those reference hashes using the upstream implementation, and verify the walkthrough examples.

Share links use fragment routes, including [Class A vs. B](https://pwai.dev/fr-explorer/#compare?mode=classes&type=20x&cls=A&other=B) and [Availability Reporting](https://pwai.dev/fr-explorer/#rule?type=20x&cls=A&id=CDS-CSO-AVR).
