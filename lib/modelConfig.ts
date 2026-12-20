/**
 * Real-model configuration.
 *
 * Put a GLB in /public/models/ and name it in /public/models/manifest.json
 * ({ "guitar": "guitar.glb" }) to replace the procedural placeholder.
 * See README → "Adding the real guitar model".
 */
export const MODEL_CONFIG = {
  manifest: '/models/manifest.json',
  baseUrl: '/models/',
  /** Extra rotation (radians) applied before normalisation if the asset isn't Y-up / front +Z. */
  rotation: [0, 0, 0] as [number, number, number],
  /** The GLB is scaled so its height matches the procedural guitar (keeps camera framing identical). */
  targetHeight: 4.81,
  targetBottom: -0.98,
  /**
   * Node-name patterns (case-insensitive) used to find exploded-view parts.
   * The first node whose name matches wins. Unmatched parts simply don't move.
   */
  partPatterns: {
    neckPickup: /neck[_\s-]?pickup|pickup[_\s-]?neck/i,
    bridgePickup: /bridge[_\s-]?pickup|pickup[_\s-]?bridge/i,
    strings: /^strings?$|string[_\s-]?set/i,
    bridge: /^bridge$|tailpiece|bridge[_\s-]?assembly/i,
    controls: /controls?|knobs?/i,
    neck: /^neck$|neck[_\s-]?assembly|headstock/i,
    body: /^body$|body[_\s-]?mesh/i,
  },
};
