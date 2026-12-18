Stellarium Web Engine - Observatorium Orion Modifications (AGPL-3.0)
1. src/js/canvas.js: HiDPI devicePixelRatio sizing fix, Module.stop() cleanup, WheelEvent zoom, Module.maxDpr.
2. src/js/obj.js: Fixed Module._free(ctype) memory bug in createObj.
3. src/modules/photos.c: Added additive blending and smooth LOD alpha properties + matrix recalibration reset.
4. src/modules/planets.c: Guarded should_render_orbit, planet_render_orbit, and planet_get_pvh against NULL parent pointer recursion when srt_show_orbits is enabled before a target is selected.
