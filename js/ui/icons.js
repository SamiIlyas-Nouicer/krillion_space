/**
 * APOGEE — Swiss Aerospace × Celestial Observatory SVG Icon Library
 * Architectural 1.5px-stroke geometric iconography on a 24x24 grid.
 */
(function (global) {
  'use strict';

  var SVG_ATTRS =
    'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"';

  // Clean geometric diamond fallback
  var FALLBACK_DIAMOND =
    '<polygon points="12 3 21 12 12 21 3 12"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>';

  var ICONS = {
    /* ------------------------------------------------------------------
       Nav & HUD
       ------------------------------------------------------------------ */
    launchpad:
      '<polygon points="12 2.5 16.5 15 12 12.5 7.5 15"/><line x1="12" y1="12.5" x2="12" y2="21.5"/><line x1="5.5" y1="19" x2="8.5" y2="16"/><line x1="18.5" y1="19" x2="15.5" y2="16"/><line x1="8" y1="21.5" x2="16" y2="21.5"/>',

    reactor:
      '<circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-30 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(90 12 12)"/>',

    copilots:
      '<circle cx="12" cy="12" r="7.5"/><ellipse cx="12" cy="12" rx="10.5" ry="3.4" transform="rotate(-22 12 12)"/><circle cx="12" cy="12" r="2.2"/><line x1="12" y1="2" x2="12" y2="4.5"/><line x1="12" y1="19.5" x2="12" y2="22"/>',

    telemetry:
      '<path d="M5.5 7.5a9.2 9.2 0 0 0 11 11"/><line x1="8" y1="10" x2="14" y2="16"/><line x1="12.5" y1="11.5" x2="17" y2="7"/><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor" stroke="none"/><path d="M6.5 19.5h11"/><line x1="10" y1="19.5" x2="11" y2="15"/><path d="M13 4a7 7 0 0 1 7 7"/><path d="M13 7a4 4 0 0 1 4 4"/>',

    streak:
      '<path d="M12 2.5C14.8 6.4 18 9.2 18 14a6 6 0 0 1-12 0c0-2.6 1.2-4.8 2.6-6.6l1.4 2.4L12 2.5z"/><path d="M12 11.5c1.5 1.8 2.5 3.1 2.5 4.8a2.5 2.5 0 0 1-5 0c0-1.4.8-2.6 2.5-4.8z"/>',

    altitude:
      '<line x1="12" y1="20.5" x2="12" y2="3.5"/><polyline points="7.5 8 12 3.5 16.5 8"/><line x1="5" y1="20.5" x2="19" y2="20.5"/><line x1="8.5" y1="16" x2="10.5" y2="16"/><line x1="8.5" y1="12" x2="10.5" y2="12"/>',

    scan:
      '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><line x1="12" y1="1.5" x2="12" y2="5.5"/><line x1="12" y1="18.5" x2="12" y2="22.5"/><line x1="1.5" y1="12" x2="5.5" y2="12"/><line x1="18.5" y1="12" x2="22.5" y2="12"/>',

    blind:
      '<path d="M2.5 12s3.8-6 9.5-6 9.5 6 9.5 6-3.8 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/><line x1="4" y1="20" x2="20" y2="4"/>',

    help:
      '<circle cx="12" cy="12" r="9.2"/><path d="M9.4 9.2a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.2-2.6 3.9"/><circle cx="12" cy="17.2" r="0.9" fill="currentColor" stroke="none"/>',

    settings:
      '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/><circle cx="12" cy="12" r="7.2"/>',

    close:
      '<line x1="5.5" y1="5.5" x2="18.5" y2="18.5"/><line x1="18.5" y1="5.5" x2="5.5" y2="18.5"/>',

    copy:
      '<rect x="8.5" y="8.5" width="11.5" height="12"/><polyline points="5 15.5 4 15.5 4 4 15.5 4 15.5 5"/>',

    check:
      '<polyline points="4.5 12.5 9.5 17.5 19.5 6.5"/>',

    lock:
      '<rect x="5" y="11" width="14" height="9.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/><line x1="12" y1="14.5" x2="12" y2="17"/>',

    arrowUp:
      '<line x1="12" y1="19.5" x2="12" y2="4.5"/><polyline points="6.5 10 12 4.5 17.5 10"/>',

    arrowRight:
      '<line x1="4.5" y1="12" x2="19.5" y2="12"/><polyline points="14 6.5 19.5 12 14 17.5"/>',

    arrowLeft:
      '<line x1="19.5" y1="12" x2="4.5" y2="12"/><polyline points="10 6.5 4.5 12 10 17.5"/>',

    crown:
      '<polygon points="3 18.5 3.8 7.5 8.5 12.5 12 5.5 15.5 12.5 20.2 7.5 21 18.5"/><line x1="3" y1="20.5" x2="21" y2="20.5"/>',

    heart:
      '<path fill="currentColor" stroke="currentColor" d="M12 20.2L4.3 12.8a4.8 4.8 0 0 1 0-6.9 4.7 4.7 0 0 1 6.7 0L12 7l1-1.1a4.7 4.7 0 0 1 6.7 0 4.8 4.8 0 0 1 0 6.9L12 20.2z"/>',

    heartLost:
      '<path d="M12 20.2L4.3 12.8a4.8 4.8 0 0 1 0-6.9 4.7 4.7 0 0 1 6.7 0L12 7l1-1.1a4.7 4.7 0 0 1 6.7 0 4.8 4.8 0 0 1 0 6.9L12 20.2z"/><polyline points="12.5 7.5 10.5 11.5 13.5 13.5 11.5 18"/>',

    shield:
      '<path d="M12 2.8l8 3v6.4c0 4.8-3.4 8-8 9.5-4.6-1.5-8-4.7-8-9.5V5.8l8-3z"/><line x1="12" y1="7" x2="12" y2="16"/>',

    human:
      '<circle cx="12" cy="8.5" r="4.2"/><path d="M8.8 8.2h6.4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',

    bot:
      '<rect x="4.5" y="6.5" width="15" height="12"/><line x1="12" y1="3" x2="12" y2="6.5"/><circle cx="12" cy="2.5" r="0.8" fill="currentColor" stroke="none"/><circle cx="9.2" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.8" cy="12" r="1.3" fill="currentColor" stroke="none"/><line x1="8.5" y1="15.5" x2="15.5" y2="15.5"/><line x1="2.5" y1="12" x2="4.5" y2="12"/><line x1="19.5" y1="12" x2="21.5" y2="12"/>',

    timer:
      '<circle cx="12" cy="13" r="8"/><line x1="12" y1="13" x2="15.5" y2="9.5"/><line x1="12" y1="13" x2="12" y2="8.5"/><line x1="9.5" y1="2.5" x2="14.5" y2="2.5"/><line x1="12" y1="2.5" x2="12" y2="5"/><line x1="18.2" y1="6.8" x2="19.8" y2="5.2"/>',

    zap:
      '<polygon points="13.2 2.5 5.5 13 11.5 13 10.5 21.5 18.5 10.5 12.5 10.5"/>',

    flame:
      '<path d="M12 2.5c3.5 3.6 6.5 6.8 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3 1.4-5.4 3.2-7.5l1.3 2.5L12 2.5z"/><line x1="12" y1="12.5" x2="12" y2="17"/>',

    snow:
      '<line x1="12" y1="2.5" x2="12" y2="21.5"/><line x1="3.8" y1="7.2" x2="20.2" y2="16.8"/><line x1="20.2" y1="7.2" x2="3.8" y2="16.8"/><polyline points="9.5 4.8 12 7.2 14.5 4.8"/><polyline points="9.5 19.2 12 16.8 14.5 19.2"/>',

    /* ------------------------------------------------------------------
       Categories (8)
       ------------------------------------------------------------------ */
    geography:
      '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.2" ry="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M5.2 7.5h13.6"/><path d="M5.2 16.5h13.6"/>',

    nature:
      '<path d="M7 3.5c0 4.8 10 4.8 10 9.5S7 17.8 7 20.5"/><path d="M17 3.5c0 4.8-10 4.8-10 9.5s10 4.8 10 7.5"/><line x1="8.2" y1="6.2" x2="15.8" y2="6.2"/><line x1="8.2" y1="12" x2="15.8" y2="12"/><line x1="8.2" y1="17.8" x2="15.8" y2="17.8"/>',

    science:
      '<circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(42 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-42 12 12)"/>',

    history:
      '<polygon points="3.5 7.5 12 3 20.5 7.5"/><line x1="5" y1="9.5" x2="19" y2="9.5"/><line x1="6.5" y1="9.5" x2="6.5" y2="18.5"/><line x1="10.2" y1="9.5" x2="10.2" y2="18.5"/><line x1="13.8" y1="9.5" x2="13.8" y2="18.5"/><line x1="17.5" y1="9.5" x2="17.5" y2="18.5"/><line x1="4" y1="20.5" x2="20" y2="20.5"/>',

    popculture:
      '<rect x="3" y="5" width="18" height="14"/><circle cx="12" cy="12" r="3.8"/><line x1="7" y1="5" x2="7" y2="19"/><line x1="17" y1="5" x2="17" y2="19"/>',

    food:
      '<path d="M4.5 15.5a7.5 7.5 0 0 1 15 0"/><line x1="3" y1="17.5" x2="21" y2="17.5"/><circle cx="12" cy="6.2" r="1.4"/><line x1="12" y1="17.5" x2="12" y2="20.5"/><line x1="8.5" y1="20.5" x2="15.5" y2="20.5"/>',

    sports:
      '<path d="M6.5 4.5h11v5.5a5.5 5.5 0 0 1-11 0V4.5z"/><path d="M6.5 6.5H3.5v2a3 3 0 0 0 3 3"/><path d="M17.5 6.5h3v2a3 3 0 0 1-3 3"/><line x1="12" y1="15.5" x2="12" y2="20"/><line x1="8" y1="20" x2="16" y2="20"/>',

    arts:
      '<polygon points="12 3 20.5 17.5 3.5 17.5"/><line x1="12" y1="3" x2="12" y2="17.5"/><line x1="7.5" y1="11.5" x2="16.5" y2="11.5"/><line x1="3.5" y1="20.5" x2="20.5" y2="20.5"/>',

    /* ------------------------------------------------------------------
       Packs (6)
       ------------------------------------------------------------------ */
    pack_all:
      '<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="8.5" ry="3.2" transform="rotate(-24 12 12)"/><ellipse cx="12" cy="12" rx="3.2" ry="8.5" transform="rotate(-24 12 12)"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',

    pack_geography:
      '<circle cx="12" cy="12" r="8.8"/><polygon points="12 5 14.2 10.2 19 12 14.2 13.8 12 19 9.8 13.8 5 12 9.8 10.2"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/>',

    pack_nature:
      '<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5c3 2.5 3 8.5 0 11-3-2.5-3-8.5 0-11z"/><line x1="6.5" y1="12" x2="17.5" y2="12"/>',

    pack_science:
      '<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><line x1="12" y1="3.2" x2="12" y2="7.5"/><line x1="16.4" y1="19.6" x2="14.2" y2="15.8"/><line x1="7.6" y1="19.6" x2="9.8" y2="15.8"/>',

    pack_popculture:
      '<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="6.6" r="1.2"/><circle cx="12" cy="17.4" r="1.2"/><circle cx="6.6" cy="12" r="1.2"/><circle cx="17.4" cy="12" r="1.2"/>',

    pack_food:
      '<path d="M6.5 4.5h11l-1.5 6.8a4.1 4.1 0 0 1-8 0L6.5 4.5z"/><line x1="12" y1="14.5" x2="12" y2="20"/><line x1="7.5" y1="20" x2="16.5" y2="20"/><line x1="7" y1="7.8" x2="17" y2="7.8"/>',

    /* ------------------------------------------------------------------
       Rarity Tiers (7)
       ------------------------------------------------------------------ */
    tier_miss:
      '<line x1="4" y1="17" x2="20" y2="17"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10.5" y1="7" x2="13.5" y2="7"/>',

    tier_plankton:
      '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/>',

    tier_too_clever:
      '<polygon points="12 3.2 19.5 12 12 20.8 4.5 12"/><line x1="12" y1="3.2" x2="12" y2="20.8"/><line x1="4.5" y1="12" x2="19.5" y2="12"/>',

    tier_schooler:
      '<polygon points="12 3.5 19 18.5 12 15 5 18.5"/>',

    tier_rare:
      '<polygon points="12 2.5 16.5 12 12 21.5 7.5 12"/><line x1="3.5" y1="12" x2="7.5" y2="12"/><line x1="16.5" y1="12" x2="20.5" y2="12"/>',

    tier_deep_cut:
      '<line x1="12" y1="2.5" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="21.5" y2="12"/><line x1="5.2" y1="5.2" x2="18.8" y2="18.8"/><line x1="18.8" y1="5.2" x2="5.2" y2="18.8"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/>',

    tier_krillion:
      '<circle cx="12" cy="12" r="8.2"/><polygon points="12 2 14.1 9.9 22 12 14.1 14.1 12 22 9.9 14.1 2 12 9.9 9.9"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/>'
  };

  function has(name) {
    return Object.prototype.hasOwnProperty.call(ICONS, String(name || ''));
  }

  function raw(name) {
    var key = String(name || '');
    return has(key) ? ICONS[key] : FALLBACK_DIAMOND;
  }

  function get(name, extraClass) {
    var cls = 'apogee-icon' + (extraClass ? ' ' + String(extraClass).trim() : '');
    return '<svg class="' + cls + '" ' + SVG_ATTRS + '>' + raw(name) + '</svg>';
  }

  global.ApogeeIcons = {
    get: get,
    raw: raw,
    has: has
  };
})(window);
