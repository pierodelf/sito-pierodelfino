# Character audit

Baseline: `d9c9559`. The characters already share five instanced meshes, including the player, with no extra draw call per body part. Player gait is time-driven even when blocked; the planted boot moves along a sinusoid regardless of travel speed. Limbs use separate interpolated endpoints, so knee/elbow motion can stretch or shorten a segment. There is a hard face/wardrobe switch at 17 units and a visibility cut at 58; the crowd checks screen bounds before building the skeleton, but visible figures rebuild every matrix on each paint. Endpoint arrays, per-character pose literals, and temporary callbacks are allocated during painting; the GPU buffers are marked dirty in full. These are identifiable sources of work, not an attribution of browser frame time to garbage collection.

Measure the opening playing view at 1440 × 900 in headless Chromium, with ambient animation on, after warming up that view. Count submitted WebGL draws and triangle primitives and sample the median and p95 of rendered-frame intervals. This is a whole-scene comparison, not a mobile or isolated character benchmark.

| Opening view | Draws | Triangles | Frame p50 | Frame p95 |
| --- | ---: | ---: | ---: | ---: |
| Baseline | 197 | 161,676 | 83.4 ms | 166.7 ms |
| New characters and nuraghi | 205 | 153,306 | 116.7 ms | 216.6 ms |

The revised scene submits about 5% fewer triangles but takes longer in this headless run. The comparison cannot separate character work from the new scenery, and it does not establish a frame-time improvement. Character updates now use distance-driven stance and swing, fixed-length limb segments, and staggered refreshes for distant poses. Detail pieces shrink before removal; the body does not use an opacity crossfade. Distant cached matrices are still copied into the shared batches, and visible action poses still allocate small arrays. CPU-only timings, GC impact and mobile performance were not measured.
