/* Stellarium Web Engine - Copyright (c) 2022 - Stellarium Labs SRL
 *
 * This program is licensed under the terms of the GNU AGPL v3, or
 * alternatively under a commercial licence.
 *
 * The terms of the AGPL v3 license can be found in the main directory of this
 * repository.
 *
 * Orion Observatory modifications (Observatorium Orion):
 * - Fixed HiDPI canvas dimension check against target pixel width/height
 * - Added Module.stop() lifecycle cleanup for React/SPA unmounting
 * - Switched wheel zoom to standard WheelEvent with smooth trackpad/mouse normalization
 * - Added Module.maxDpr adaptive quality cap support
 */

Module.afterInit(function() {
  if (!Module.canvas) return;
  var mouseDown = false;
  var mouseButtons = 0;
  var mousePos = { x: 0, y: 0 };
  var stopped = false;
  var rafId = 0;

  var fixPageXY = function(e) {
    if (e.pageX == null && e.clientX != null) {
      var html = document.documentElement;
      var body = document.body;
      e.pageX = e.clientX + (html.scrollLeft || (body && body.scrollLeft) || 0);
      e.pageX -= html.clientLeft || 0;
      e.pageY = e.clientY + (html.scrollTop || (body && body.scrollTop) || 0);
      e.pageY -= html.clientTop || 0;
    }
  };

  var render = function() {
    if (stopped) return;
    var canvas = Module.canvas;
    if (!canvas || !canvas.isConnected) {
      rafId = window.requestAnimationFrame(render);
      return;
    }
    if (mouseDown) {
      Module._core_on_mouse(0, 1, mousePos.x, mousePos.y, mouseButtons);
    }
    var rawDpr = window.devicePixelRatio || 1;
    var maxDpr = typeof Module.maxDpr === 'number' && Module.maxDpr > 0 ? Module.maxDpr : 2;
    var dpr = Math.min(rawDpr, maxDpr);
    var rect = canvas.getBoundingClientRect();
    var displayWidth = rect.width;
    var displayHeight = rect.height;
    if (displayWidth <= 0 || displayHeight <= 0) {
      rafId = window.requestAnimationFrame(render);
      return;
    }
    var targetWidth = Math.max(1, Math.round(displayWidth * dpr));
    var targetHeight = Math.max(1, Math.round(displayHeight * dpr));
    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }
    Module._core_update();
    Module._core_render(displayWidth, displayHeight, dpr);
    if (!stopped) {
      rafId = window.requestAnimationFrame(render);
    }
  };

  var canvas = Module.canvas;
  function getMousePos(evt) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: evt.clientX - rect.left,
      y: evt.clientY - rect.top
    };
  }

  var onDocMouseUp = function(e) {
    if (!mouseDown) return;
    e = e || window.event;
    fixPageXY(e);
    mouseDown = false;
    mousePos = getMousePos(e);
    Module._core_on_mouse(0, 0, mousePos.x, mousePos.y, mouseButtons);
  };
  var onDocMouseLeave = function() {
    mouseDown = false;
  };
  var onDocMouseMove = function(e) {
    if (!mouseDown) return;
    e = e || window.event;
    fixPageXY(e);
    mousePos = getMousePos(e);
  };
  var onCanvasMouseDown = function(e) {
    e = e || window.event;
    fixPageXY(e);
    mouseDown = true;
    mousePos = getMousePos(e);
    mouseButtons = e.buttons;
  };
  var onTouchStart = function(e) {
    var rect = canvas.getBoundingClientRect();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var id = e.changedTouches[i].identifier;
      var relX = e.changedTouches[i].clientX - rect.left;
      var relY = e.changedTouches[i].clientY - rect.top;
      Module._core_on_mouse(id, 1, relX, relY, 1);
    }
  };
  var onTouchMove = function(e) {
    e.preventDefault();
    var rect = canvas.getBoundingClientRect();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var id = e.changedTouches[i].identifier;
      var relX = e.changedTouches[i].clientX - rect.left;
      var relY = e.changedTouches[i].clientY - rect.top;
      Module._core_on_mouse(id, -1, relX, relY, 1);
    }
  };
  var onTouchEnd = function(e) {
    var rect = canvas.getBoundingClientRect();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var id = e.changedTouches[i].identifier;
      var relX = e.changedTouches[i].clientX - rect.left;
      var relY = e.changedTouches[i].clientY - rect.top;
      Module._core_on_mouse(id, 0, relX, relY, 1);
    }
  };
  var onWheel = function(e) {
    e.preventDefault();
    fixPageXY(e);
    var pos = getMousePos(e);
    var dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 24;
    else if (e.deltaMode === 2) dy *= 320;
    var clampedSteps = Math.max(-6, Math.min(6, -dy / 60));
    var zoomFactor = 1.05;
    Module._core_on_zoom(Math.pow(zoomFactor, clampedSteps), pos.x, pos.y);
    return false;
  };
  var onContextMenu = function(e) {
    e.preventDefault();
    e.stopPropagation();
  };

  canvas.addEventListener('mousedown', onCanvasMouseDown);
  document.addEventListener('mouseup', onDocMouseUp);
  document.addEventListener('mouseleave', onDocMouseLeave);
  document.addEventListener('mousemove', onDocMouseMove);
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchend', onTouchEnd, { passive: true });
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('contextmenu', onContextMenu);

  Module['stop'] = function() {
    stopped = true;
    mouseDown = false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    canvas.removeEventListener('mousedown', onCanvasMouseDown);
    document.removeEventListener('mouseup', onDocMouseUp);
    document.removeEventListener('mouseleave', onDocMouseLeave);
    document.removeEventListener('mousemove', onDocMouseMove);
    canvas.removeEventListener('touchstart', onTouchStart);
    canvas.removeEventListener('touchmove', onTouchMove);
    canvas.removeEventListener('touchend', onTouchEnd);
    canvas.removeEventListener('wheel', onWheel);
    canvas.removeEventListener('contextmenu', onContextMenu);
  };

  rafId = window.requestAnimationFrame(render);
});
