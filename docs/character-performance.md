# Character audit

Baseline: `d9c9559`. The characters already share five instanced meshes, including the player, with no extra draw call per body part. Player gait is time-driven even when blocked; the planted boot moves along a sinusoid regardless of travel speed. Limbs use separate interpolated endpoints, so knee/elbow motion can stretch or shorten a segment. There is a hard face/wardrobe switch at 17 units and a visibility cut at 58; the crowd checks screen bounds before building the skeleton, but visible figures rebuild every matrix on each paint. Endpoint arrays, per-character pose literals, and temporary callbacks are allocated during painting; the GPU buffers are marked dirty in full. These are identifiable sources of work, not an attribution of browser frame time to garbage collection.

Measure the opening playing view at 1440 × 900 in headless Chromium (SwiftShader), with ambient animation on. After a two-second warm-up, count submitted WebGL draws and triangle primitives and take the median and p95 of 24 rendered-frame intervals. This is a whole-scene comparison, not a mobile or isolated character benchmark. Run the benchmark without the debugger attached; collect the DevTools CPU profile and `renderer.info.render` separately.

| Opening view | Draws | Triangles | Frame p50 | Frame p95 |
| --- | ---: | ---: | ---: | ---: |
| Original baseline (`d9c9559`) | 197 | 161,676 | 83.4 ms | 166.7 ms |
| Regression (`4f1bb8a`) | 205 | 153,306 | 116.7 ms | 216.6 ms |
| Spatial batches, cheaper water, no MSAA, and new character LOD | 52 | 177,058 | 66.6 ms | 133.3 ms |

The before/after DevTools CPU profiles were dominated by main-thread idle samples; they did not show the rig occupying most of the interval. The renderer's frame counters independently recorded 52 calls and between 168,170 and 185,710 triangles over the sampled final frames, as visible characters changed. There are no rendered shadow maps in this scene: the ground and player shadows are geometry. Nuraghe masonry already uses one material and spatially separate instanced batches, so neither a shadow-map change nor a per-block draw reduction applied.

After spatially batching the wider scenery under one vertex-colored material and rendering the cheaper water shader after the opaque scenery, the intermediate build still took **100.0 / 200.0 ms** with antialiasing enabled. Suppressing the water draw in a diagnostic run with MSAA still enabled gave **100.0 / 183.3 ms**. Disabling only MSAA on the same intermediate build gave **66.7 / 133.4 ms**, the largest measured effect. That identifies a substantial multisampling cost in this renderer and scene, not necessarily the sole cause of the earlier regression. The production build disables MSAA without reducing render resolution.

Characters retain distance-driven stance and swing, fixed-length limb segments in standing and walking poses, and frustum culling. Distant poses refresh at 5 or 3 Hz and replay cached transforms. Visible actions and props reuse pose objects, joint targets and scratch vectors; the renderer still performs buffer uploads. Near characters use rounder meshes and tapered lathe limbs. Between 13 and 18 units the two detail levels use complementary 4×4 screen-space masks, with no transparent sorting. The extra geometry can increase triangle count even when frame time drops. Hardware GPU performance, GC impact, and real-phone performance were not measured.

## Shipwrecks and sharks

Run the same 24-interval benchmark five times per build, alternating a clean preview of `3276918` with the candidate on the same Chromium instance. The table reports the median run p50 and p95; the underlying intervals move in roughly 16.7 ms refresh steps, so differences smaller than a step do not establish a performance change.

| Alternating series | Draws | Median triangles | Frame p50 | Frame p95 |
| --- | ---: | ---: | ---: | ---: |
| Control for `14b38df` | 52 | 168,170 | 66.7 ms | 149.9 ms |
| Original wreck build (`14b38df`) | 52 | 165,122 | 83.3 ms | 150.0 ms |
| Control for revised sea and sharks | 52 | 168,170 | 83.2 ms | 150.0 ms |
| Revised sea and sharks | 52 | 165,122 | 83.3 ms | 133.4 ms |

The original wreck build was one refresh step slower at p50 in three pairs and tied in two; the run-median p95 was unchanged at refresh-step precision. The two control series themselves differ by one step at p50. With the revision, the p50 ties the paired control at refresh-step precision and the p95 improves by one step; the earlier single 66.6 ms p50 is not consistently reproduced.

DevTools CPU profiles of the original baseline and wreck build sampled 2,349 and 1,568 idle events respectively; neither attributed the delay to shark/wake JavaScript. Wrecks, including their torn sails, share the opaque static material. The opening view submits no shark meshes (the closest route is off-camera); the result therefore does not benchmark shark shader cost when they are visible. An arithmetic-only sea shader trial did not improve the median; the final version samples the shoreline on a coast-dense grid once and interpolates that distance, evaluating foam detail only near the shore. This is a whole-scene result, not proof that the sea caused the original regression.

## Western village

The first western exterior build reached 83.3 / 166.6 ms against 66.7 / 133.3 ms in another five-pair series. The final build uses roof ribs made from two sloping strips, back-face culling for the opaque static batches, and explicit reverse faces only where necessary (torn sails). Sign lettering and buildings share the existing static batches.

| Final paired series | Draws | Median triangles | Frame p50 | Frame p95 |
| --- | ---: | ---: | ---: | ---: |
| Control (`3276918`) | 52 | 168,170 | 66.7 ms | 133.4 ms |
| Western village, revised wrecks and sharks | 52 | 178,587 | 66.6 ms | 116.7 ms |

The final p50 ties the paired control in refresh steps; the p95 is one step faster. These runs exercise the opening playing view, not navigation around the village or a hardware GPU.
