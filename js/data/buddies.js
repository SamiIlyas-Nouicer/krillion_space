window.KrillionData = window.KrillionData || {};

window.KrillionData.buddies = [
  {
    id: 'lumen-drone',
    name: 'Lumen',
    species: 'Solar Probe',
    rarity: 'Starter',
    unlockText: 'Assigned to your Orbital Command console from Day 1.',
    color: '#D4AF6A',
    checkUnlock: () => true,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="lumenDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient><radialGradient id="lumenLens" cx="42%" cy="38%" r="60%"><stop offset="0%" stop-color="#F2EDE4"/><stop offset="45%" stop-color="#5DA9C7"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#lumenDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><rect x="11" y="34" width="15" height="12" rx="1.5" fill="#171A20" stroke="#D4AF6A" stroke-width="1.1"/><line x1="15" y1="34" x2="15" y2="46" stroke="#5DA9C7" stroke-width="0.9" opacity="0.8"/><line x1="19" y1="34" x2="19" y2="46" stroke="#5DA9C7" stroke-width="0.9" opacity="0.8"/><line x1="23" y1="34" x2="23" y2="46" stroke="#5DA9C7" stroke-width="0.9" opacity="0.8"/><line x1="11" y1="40" x2="26" y2="40" stroke="#5DA9C7" stroke-width="0.8" opacity="0.55"/><rect x="54" y="34" width="15" height="12" rx="1.5" fill="#171A20" stroke="#D4AF6A" stroke-width="1.1"/><line x1="57" y1="34" x2="57" y2="46" stroke="#5DA9C7" stroke-width="0.9" opacity="0.8"/><line x1="61" y1="34" x2="61" y2="46" stroke="#5DA9C7" stroke-width="0.9" opacity="0.8"/><line x1="65" y1="34" x2="65" y2="46" stroke="#5DA9C7" stroke-width="0.9" opacity="0.8"/><line x1="54" y1="40" x2="69" y2="40" stroke="#5DA9C7" stroke-width="0.8" opacity="0.55"/><line x1="26" y1="40" x2="29" y2="40" stroke="#D4AF6A" stroke-width="2"/><line x1="51" y1="40" x2="54" y2="40" stroke="#D4AF6A" stroke-width="2"/><line x1="40" y1="16" x2="40" y2="27" stroke="#D4AF6A" stroke-width="1.6" stroke-linecap="round"/><circle cx="40" cy="14" r="2.6" fill="#E6482E" stroke="#F2EDE4" stroke-width="0.8"/><path d="M35 53 L32 62 L37 59 L40 65 L43 59 L48 62 L45 53 Z" fill="#E6482E" stroke="#D4AF6A" stroke-width="0.8" stroke-linejoin="round"/><circle cx="40" cy="40" r="13.5" fill="#0D0F14" stroke="#D4AF6A" stroke-width="1.8"/><circle cx="40" cy="40" r="10" fill="#171A20" stroke="#D4AF6A" stroke-width="0.8" stroke-dasharray="2 2"/><circle cx="40" cy="39.5" r="5.5" fill="url(#lumenLens)" stroke="#D4AF6A" stroke-width="1"/><circle cx="41.8" cy="37.8" r="1.4" fill="#F2EDE4"/><path d="M36 47.5 H44" stroke="#D4AF6A" stroke-width="1.3" stroke-linecap="round"/></svg>',
    reactions: {
      krillion: [
        'TELEMETRY OVERLOAD! A pure Singularity hit—my solar arrays are singing!',
        'One-in-a-million signal lock! Mission Control just stood up and cheered!'
      ],
      deep_cut: [
        'Nebula-grade coordinates locked! That signal came from deep sector space!',
        'Gorgeous transmission—way beyond the standard star charts!'
      ],
      rare: [
        'Crisp Deep Space ping! Clean trajectory and zero static.',
        'Smooth maneuver! You threaded right past the obvious beacons.'
      ],
      schooler: [
        'Stable Low Orbit lock! Steady velocity and clean burn.',
        'Right along the main orbital corridor—keeps our thrusters warm!'
      ],
      too_clever: [
        'Bzzzt! Decoy Signal detected! Half the fleet locked onto that exact mirage!',
        'Sneaky frequency—unfortunately, three hundred probes pinged it too!'
      ],
      plankton: [
        'Caught in the Gravity Well! That answer barely cleared the launch tower!',
        'Every cadet on the pad punched in that exact coordinate!'
      ],
      miss: [
        'Signal lost! Bounced straight off an orbital debris shield—recalibrating!',
        'No lock on that frequency, Commander. Plot a fresh vector!'
      ],
      idle: [
        'Solar panels aligned at 100%. Ready for your next transmission, Commander.',
        'Scanning deep-band frequencies... wonder what anomalies are drifting out there.'
      ]
    }
  },
  {
    id: 'mochi-cat',
    name: 'Mochi-9',
    species: 'Orbital Astro-Cat',
    rarity: 'Common',
    unlockText: 'Complete 1 orbital mission to welcome Mochi-9 aboard.',
    color: '#E6482E',
    checkUnlock: (stats) => (stats.totalDives || 0) >= 1,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="mochiDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient><radialGradient id="mochiVisor" cx="35%" cy="32%" r="65%"><stop offset="0%" stop-color="#F2EDE4" stop-opacity="0.28"/><stop offset="65%" stop-color="#5DA9C7" stop-opacity="0.16"/><stop offset="100%" stop-color="#A882D6" stop-opacity="0.22"/></radialGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#mochiDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><path d="M55 54 C63 52, 66 44, 62 37" fill="none" stroke="#E6482E" stroke-width="3.2" stroke-linecap="round"/><rect x="26" y="51" width="28" height="13" rx="6" fill="#171A20" stroke="#D4AF6A" stroke-width="1.3"/><rect x="33" y="54.5" width="14" height="6" rx="1.5" fill="#0D0F14" stroke="#D4AF6A" stroke-width="0.9"/><circle cx="37" cy="57.5" r="1.3" fill="#52B788"/><circle cx="43" cy="57.5" r="1.3" fill="#5DA9C7"/><circle cx="40" cy="35" r="18.5" fill="url(#mochiVisor)" stroke="#D4AF6A" stroke-width="1.4"/><path d="M27.5 30 L26 20 L34.5 25.5 Z" fill="#F2EDE4" stroke="#D4AF6A" stroke-width="1.1" stroke-linejoin="round"/><path d="M52.5 30 L54 20 L45.5 25.5 Z" fill="#F2EDE4" stroke="#D4AF6A" stroke-width="1.1" stroke-linejoin="round"/><path d="M28.5 28.5 L27.5 22.8 L33 26.2 Z" fill="#E6482E"/><path d="M51.5 28.5 L52.5 22.8 L47 26.2 Z" fill="#E6482E"/><circle cx="40" cy="36.5" r="12.5" fill="#F2EDE4" stroke="#0D0F14" stroke-width="1.3"/><circle cx="35.2" cy="34.5" r="2.4" fill="#0D0F14"/><circle cx="44.8" cy="34.5" r="2.4" fill="#0D0F14"/><circle cx="35.9" cy="33.7" r="0.85" fill="#F2EDE4"/><circle cx="45.5" cy="33.7" r="0.85" fill="#F2EDE4"/><ellipse cx="31.2" cy="38.2" rx="2" ry="1.1" fill="#E6482E" opacity="0.55"/><ellipse cx="48.8" cy="38.2" rx="2" ry="1.1" fill="#E6482E" opacity="0.55"/><path d="M37.5 39.2 Q40 41.6 42.5 39.2" fill="none" stroke="#0D0F14" stroke-width="1.3" stroke-linecap="round"/><polygon points="40,36.8 38.7,38.5 41.3,38.5" fill="#E6482E"/></svg>',
    reactions: {
      krillion: [
        'MEOW-ZERS! A Singularity! I just batted my zero-G yarn ball into hyperspace!',
        'Purr-fection at maximum altitude! Nine lives, nine stars!'
      ],
      deep_cut: [
        'Ooh, deep Nebula energy! My whiskers are buzzing like radar antennas!',
        'Rare cosmic catnip! That answer curled right up in the dark void.'
      ],
      rare: [
        'Nice pounce! Deep Space precision with velvet-paw grace.',
        'Purring loudly over the comms channel for that pick!'
      ],
      schooler: [
        'A cozy Low Orbit nap! Keeps the cabin pressure nice and smooth.',
        'Solid flight—not too wild, right in the orbital groove.'
      ],
      too_clever: [
        'Hiss! A holographic laser pointer! Every space-cat chased that Decoy Signal!',
        'Cute feint, Commander—I batted at that exact trap yesterday!'
      ],
      plankton: [
        'Still stuck on the launchpad? Let\'s push past the Gravity Well!',
        'That answer is basically kibble—every crew in orbit guessed it!'
      ],
      miss: [
        'Bonk! Floated helmet-first into the bulkhead. Shake those ears!',
        'Missed the docking collar—reversing thrusters for another pass!'
      ],
      idle: [
        '*floats upside down in zero-G* Just checking the star-mice on the console.',
        'Nine lives, one pressurized helmet, zero tolerance for Gravity Wells.'
      ]
    }
  },
  {
    id: 'vesper-comet',
    name: 'Vesper',
    species: 'Comet Sprite',
    rarity: 'Common',
    unlockText: 'Log 5,000 total light-years across all orbital flights.',
    color: '#5DA9C7',
    checkUnlock: (stats) => (stats.totalMeters || 0) >= 5000,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="vesperDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient><linearGradient id="vesperTail" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#5DA9C7" stop-opacity="0"/><stop offset="58%" stop-color="#5DA9C7" stop-opacity="0.65"/><stop offset="100%" stop-color="#F2EDE4"/></linearGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#vesperDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><path d="M15 62 C22 47, 32 35, 45 27 L55 39 C45 49, 32 57, 15 62 Z" fill="url(#vesperTail)"/><path d="M21 52 L37 39 M27 58 L44 44" stroke="#52B788" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/><polygon points="48,19 60,24 62,37 51,44 39,39 37,26" fill="#0D0F14" stroke="#D4AF6A" stroke-width="1.6" stroke-linejoin="round"/><polygon points="49,22 57.5,25.5 59,35.5 50.5,41 41.5,37.5 40,27.5" fill="#171A20" stroke="#5DA9C7" stroke-width="0.9"/><circle cx="46" cy="31" r="2.2" fill="#5DA9C7"/><circle cx="53.5" cy="31" r="2.2" fill="#5DA9C7"/><circle cx="46.7" cy="30.3" r="0.8" fill="#F2EDE4"/><circle cx="54.2" cy="30.3" r="0.8" fill="#F2EDE4"/><path d="M46.5 35.8 Q49.8 38.2 53 35.8" fill="none" stroke="#D4AF6A" stroke-width="1.4" stroke-linecap="round"/><circle cx="24" cy="35" r="1.5" fill="#D4AF6A"/><circle cx="63" cy="19" r="1.6" fill="#52B788"/><circle cx="54" cy="52" r="1.3" fill="#F2EDE4"/></svg>',
    reactions: {
      krillion: [
        'IGNITION! My ice tail just blazed across three constellations for that Singularity!',
        'Perihelion perfection! Fastest, rarest trajectory in the quadrant!'
      ],
      deep_cut: [
        'Streaking straight through the Nebula cloud—what a luminous trail!',
        'Icy, brilliant, and wonderfully far from the inner planets!'
      ],
      rare: [
        'Clean slingshot around the outer rim! Solid Deep Space find.',
        'Sparkling perihelion! That one left stardust in our wake.'
      ],
      schooler: [
        'Cruising smoothly in Low Orbit. Steady momentum!',
        'Predictable ellipse, yet it keeps our orbital speed up.'
      ],
      too_clever: [
        'Meteor shower trap! Half the quadrant rode that same Decoy Signal!',
        'Shiny ice crystal—too bad everyone spotted the reflection!'
      ],
      plankton: [
        'Careful! Dipping into that Gravity Well will melt my comet tail!',
        'Way too close to the sun—every asteroid in the belt knows that one!'
      ],
      miss: [
        'Missed the orbital window! Catch me on the next 76-year pass!',
        'Drifted off-vector into cold void. Firing retro-jets!'
      ],
      idle: [
        'Leaving a trail of ionized mint dust wherever we fly.',
        'Born in the Oort Cloud, thriving on high-altitude trivia!'
      ]
    }
  },
  {
    id: 'prism-quasar',
    name: 'Prism',
    species: 'Quasar Crystal',
    rarity: 'Rare',
    unlockText: 'Maintain a daily launch streak of 3 or more flights.',
    color: '#A882D6',
    checkUnlock: (stats) => (stats.maxStreak || 0) >= 3,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="prismDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient><linearGradient id="prismGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#5DA9C7"/><stop offset="52%" stop-color="#A882D6"/><stop offset="100%" stop-color="#E6482E"/></linearGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#prismDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><ellipse cx="40" cy="40" rx="26" ry="8.5" fill="none" stroke="#D4AF6A" stroke-width="1.3" stroke-dasharray="4 3" transform="rotate(-24 40 40)"/><polygon points="40,14 55,34 40,66 25,34" fill="url(#prismGrad)" stroke="#F2EDE4" stroke-width="1.5" stroke-linejoin="round"/><polygon points="40,14 55,34 40,41" fill="#F2EDE4" opacity="0.24"/><polygon points="40,41 55,34 40,66" fill="#0D0F14" opacity="0.35"/><line x1="25" y1="34" x2="55" y2="34" stroke="#F2EDE4" stroke-width="1" opacity="0.7"/><line x1="40" y1="14" x2="40" y2="66" stroke="#D4AF6A" stroke-width="0.8" opacity="0.55"/><circle cx="34.8" cy="33.5" r="2.2" fill="#0D0F14"/><circle cx="45.2" cy="33.5" r="2.2" fill="#0D0F14"/><circle cx="35.5" cy="32.8" r="0.8" fill="#F2EDE4"/><circle cx="45.9" cy="32.8" r="0.8" fill="#F2EDE4"/><path d="M36.5 39.5 L40 41.8 L43.5 39.5" fill="none" stroke="#F2EDE4" stroke-width="1.3" stroke-linecap="round"/><circle cx="19" cy="24" r="1.6" fill="#5DA9C7"/><circle cx="61" cy="54" r="1.6" fill="#D4AF6A"/></svg>',
    reactions: {
      krillion: [
        'GAMMA-RAY BURST! Pure Singularity refraction across every facet!',
        'Outshining an entire galaxy—that answer is pure crystal radiance!'
      ],
      deep_cut: [
        'Sublime ultraviolet shift! Deep Nebula brilliance!',
        'My facets are humming in seven harmonic wavelengths!'
      ],
      rare: [
        'Clean spectral split! Uncommon and razor-sharp.',
        'A crisp beam cut straight into Deep Space!'
      ],
      schooler: [
        'Balanced refraction—steady white light in Low Orbit.',
        'Respectable wavelength, though higher bands shine brighter!'
      ],
      too_clever: [
        'Mirage! You refracted the exact same Decoy Signal as the crowd!',
        'Optical illusion! Even a quasar saw that trap coming!'
      ],
      plankton: [
        'Dull infrared! That Gravity Well barely registers on my spectrograph!',
        'Every telescope on Earth saw that common star!'
      ],
      miss: [
        'Beam scattered into dark matter! Realigning crystal axis...',
        'Zero luminescence returned. Shift the frequency!'
      ],
      idle: [
        'Refracting starlight into crisp geometric vibes.',
        'Three days on the streak board—my crystal lattice is fully charged.'
      ]
    }
  },
  {
    id: 'chronos-astrolabe',
    name: 'Chronos',
    species: 'Brass Astrolabe',
    rarity: 'Rare',
    unlockText: 'Win 1 Orbital Duel match against rival AI telemetry.',
    color: '#D4AF6A',
    checkUnlock: (stats) => (stats.pufferWins || 0) >= 1,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="chronosDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#chronosDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><circle cx="40" cy="14.5" r="3.8" fill="none" stroke="#D4AF6A" stroke-width="1.8"/><circle cx="40" cy="42.5" r="21" fill="#0D0F14" stroke="#D4AF6A" stroke-width="2.1"/><circle cx="40" cy="42.5" r="16.5" fill="#171A20" stroke="#F2EDE4" stroke-width="0.9" stroke-dasharray="2.5 2.5" opacity="0.8"/><ellipse cx="40" cy="42.5" rx="15.5" ry="7" fill="none" stroke="#5DA9C7" stroke-width="1.2" transform="rotate(-28 40 42.5)"/><line x1="26" y1="51.5" x2="54" y2="33.5" stroke="#E6482E" stroke-width="2" stroke-linecap="round"/><circle cx="40" cy="42.5" r="6.8" fill="#D4AF6A" stroke="#0D0F14" stroke-width="1.3"/><circle cx="37.7" cy="41.5" r="1.3" fill="#0D0F14"/><circle cx="42.3" cy="41.5" r="1.3" fill="#0D0F14"/><path d="M37.7 44.8 Q40 46.6 42.3 44.8" fill="none" stroke="#0D0F14" stroke-width="1.2" stroke-linecap="round"/><circle cx="40" cy="21.5" r="1.6" fill="#52B788"/><circle cx="61" cy="42.5" r="1.6" fill="#52B788"/><circle cx="19" cy="42.5" r="1.6" fill="#52B788"/><circle cx="40" cy="63.5" r="1.6" fill="#52B788"/></svg>',
    reactions: {
      krillion: [
        'BY THE CELESTIAL GEARS! A genuine Singularity alignment!',
        'Once-in-an-epoch precision! Every brass ring locked into place!'
      ],
      deep_cut: [
        'Splendid azimuth! Calculated straight into the Nebula core!',
        'Tick-tock perfection—my meridian dials applaud!'
      ],
      rare: [
        'A fine astronomical bearing! Well charted in Deep Space.',
        'Measured to the arc-second. Most impressive!'
      ],
      schooler: [
        'Serviceable navigation for Low Orbit, though bolder stars await.',
        'Steady ephemeris—keeps the mission clock ticking.'
      ],
      too_clever: [
        'Aha! A false meridian! Half the academy set their dials to that Decoy Signal!',
        'Too hasty on the sextant! Mind the parallax error!'
      ],
      plankton: [
        'Pedestrian coordinates! Any apprentice can read a Gravity Well!',
        'Aim higher than the horizon, navigator!'
      ],
      miss: [
        'Calibration slipped a cog! Re-zeroing the brass rings.',
        'Not on the star chart! Wind the spring and try anew.'
      ],
      idle: [
        'Brass, starlight, and cold orbital math—nothing beats the classics.',
        'Still savoring your victory in the Orbital Duel, navigator.'
      ]
    }
  },
  {
    id: 'vega-glider',
    name: 'Vega',
    species: 'Solar Sail Glider',
    rarity: 'Rare',
    unlockText: 'Reach 4,000 LY altitude in a single orbital flight.',
    color: '#52B788',
    checkUnlock: (stats) => (stats.bestDepth || 0) >= 4000,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="vegaDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient><linearGradient id="vegaSail" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#52B788"/><stop offset="100%" stop-color="#5DA9C7"/></linearGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#vegaDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><polygon points="40,14 65,36 40,42" fill="url(#vegaSail)" stroke="#F2EDE4" stroke-width="1.3" stroke-linejoin="round"/><polygon points="40,14 15,36 40,42" fill="#52B788" stroke="#F2EDE4" stroke-width="1.3" stroke-linejoin="round" opacity="0.88"/><polygon points="40,42 60,54 40,65 20,54" fill="#0D0F14" stroke="#D4AF6A" stroke-width="1.4" stroke-linejoin="round"/><line x1="40" y1="14" x2="40" y2="65" stroke="#D4AF6A" stroke-width="1.4"/><rect x="33.5" y="39" width="13" height="13" rx="3.5" fill="#171A20" stroke="#52B788" stroke-width="1.4"/><circle cx="37.5" cy="44.5" r="1.8" fill="#D4AF6A"/><circle cx="42.5" cy="44.5" r="1.8" fill="#D4AF6A"/><path d="M37.2 48.2 Q40 50.5 42.8 48.2" fill="none" stroke="#52B788" stroke-width="1.3" stroke-linecap="round"/><circle cx="19" cy="22" r="1.4" fill="#D4AF6A"/><circle cx="61" cy="22" r="1.4" fill="#D4AF6A"/></svg>',
    reactions: {
      krillion: [
        'SOLAR WIND SURGE! Caught a Singularity gust straight to the outer rim!',
        'Zero fuel burned, maximum altitude reached—pure photon magic!'
      ],
      deep_cut: [
        'Sails billowing in the Nebula wind! What a glorious glide!',
        'Silent, swift, and wonderfully deep in the dark sector!'
      ],
      rare: [
        'Trimmed the sails just right for Deep Space!',
        'Smooth tacking—riding high above the crowd!'
      ],
      schooler: [
        'Gentle thermal glide in Low Orbit. Easy cruising.',
        'Steady tailwind, keeping our vector true.'
      ],
      too_clever: [
        'Crosswind! Everyone tacked into that exact Decoy Signal!',
        'Flew right into a crowded solar current—adjust your rudder!'
      ],
      plankton: [
        'Dragged back into the Gravity Well! Unfurl the big sails!',
        'Too heavy near the planet—let\'s catch higher photon pressure!'
      ],
      miss: [
        'Caught a void pocket! Dipping a wing to recover lift.',
        'Sails luffed—plotting a fresh angle on the starlight!'
      ],
      idle: [
        'No loud rockets needed—just gossamer foil and pure photon wind.',
        'Ready to surf past 4,000 light-years whenever you give the word.'
      ]
    }
  },
  {
    id: 'flux-core',
    name: 'Flux',
    species: 'Plasma Coreling',
    rarity: 'Deep Cut',
    unlockText: 'Trigger 3 Decoy Signal locks during orbital flights.',
    color: '#E6482E',
    checkUnlock: (stats) => (stats.tooCleversHit || 0) >= 3,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="fluxDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient><radialGradient id="fluxCore" cx="45%" cy="42%" r="55%"><stop offset="0%" stop-color="#F2EDE4"/><stop offset="50%" stop-color="#D4AF6A"/><stop offset="100%" stop-color="#E6482E"/></radialGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#fluxDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><ellipse cx="40" cy="40" rx="26" ry="10.5" fill="none" stroke="#E6482E" stroke-width="1.6" transform="rotate(35 40 40)"/><ellipse cx="40" cy="40" rx="26" ry="10.5" fill="none" stroke="#D4AF6A" stroke-width="1.6" transform="rotate(-35 40 40)"/><circle cx="40" cy="40" r="13.5" fill="url(#fluxCore)" stroke="#F2EDE4" stroke-width="1.4"/><path d="M33.5 36.5 L37.2 38.2 L33.5 40" fill="none" stroke="#0D0F14" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M46.5 36.5 L42.8 38.2 L46.5 40" fill="none" stroke="#0D0F14" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M35.5 44.5 Q40 48 44.5 44.5" fill="none" stroke="#0D0F14" stroke-width="1.6" stroke-linecap="round"/><circle cx="21" cy="23" r="2.5" fill="#5DA9C7" stroke="#F2EDE4" stroke-width="0.9"/><circle cx="59" cy="23" r="2.5" fill="#52B788" stroke="#F2EDE4" stroke-width="0.9"/><circle cx="40" cy="64" r="2.3" fill="#A882D6" stroke="#F2EDE4" stroke-width="0.9"/></svg>',
    reactions: {
      krillion: [
        'CRITICAL FUSION! A Singularity reaction just spiked to 10 million Kelvin!',
        'SUPER-CHARGED! My containment rings are glowing white-hot!'
      ],
      deep_cut: [
        'Deliciously volatile Nebula plasma! Now we\'re radiating!',
        'High-energy hit! Pure magnetic containment bliss!'
      ],
      rare: [
        'Spicy Deep Space spark! Keeps the reactor humming.',
        'Nice arc! Clean plasma discharge.'
      ],
      schooler: [
        'Baseline idle wattage in Low Orbit. Cozy and warm.',
        'Steady fusion trickle—ready to crank the dial!'
      ],
      too_clever: [
        'ZAP-HAHA! My favorite tier! Half the sector grabbed that hot Decoy Signal!',
        'Look at the sparks fly! Everybody thought they outsmarted the reactor!'
      ],
      plankton: [
        'Luke-warm Gravity Well! Crank up the core temperature!',
        'Barely enough spark to toast a space ration!'
      ],
      miss: [
        'Magnetic quench! Sparks went everywhere—re-igniting the core!',
        'Short-circuited that guess! Shake off the static!'
      ],
      idle: [
        'Magnetic fields locked, plasma fizzing, waiting for a cheeky Decoy Signal.',
        'Caution: contents extremely enthusiastic and mildly radioactive.'
      ]
    }
  },
  {
    id: 'lyra-moth',
    name: 'Lyra',
    species: 'Nebula Moth',
    rarity: 'Deep Cut',
    unlockText: 'Uncover 5 Nebula-tier transmissions.',
    color: '#A882D6',
    checkUnlock: (stats) => (stats.deepCutsFound || 0) >= 5,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="lyraDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient><linearGradient id="lyraWing" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#A882D6"/><stop offset="60%" stop-color="#5DA9C7"/><stop offset="100%" stop-color="#171A20"/></linearGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#lyraDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><path d="M37 36 C25 18, 12 22, 15 36 C17 43, 27 45, 36 43 Z" fill="url(#lyraWing)" stroke="#F2EDE4" stroke-width="1.2"/><path d="M43 36 C55 18, 68 22, 65 36 C63 43, 53 45, 44 43 Z" fill="url(#lyraWing)" stroke="#F2EDE4" stroke-width="1.2"/><path d="M36 43 C24 46, 18 56, 24 61 C30 65, 36 55, 38 49 Z" fill="#A882D6" stroke="#F2EDE4" stroke-width="1.1" opacity="0.9"/><path d="M44 43 C56 46, 62 56, 56 61 C50 65, 44 55, 42 49 Z" fill="#A882D6" stroke="#F2EDE4" stroke-width="1.1" opacity="0.9"/><circle cx="24" cy="33" r="3.5" fill="#0D0F14" stroke="#D4AF6A" stroke-width="1.2"/><circle cx="56" cy="33" r="3.5" fill="#0D0F14" stroke="#D4AF6A" stroke-width="1.2"/><circle cx="24" cy="33" r="1.4" fill="#D4AF6A"/><circle cx="56" cy="33" r="1.4" fill="#D4AF6A"/><path d="M36.5 28 C32 20, 27.5 18.5, 25 21 M43.5 28 C48 20, 52.5 18.5, 55 21" fill="none" stroke="#D4AF6A" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="40" cy="43" rx="5.5" ry="13.5" fill="#0D0F14" stroke="#D4AF6A" stroke-width="1.3"/><circle cx="38" cy="34.5" r="1.7" fill="#5DA9C7"/><circle cx="42" cy="34.5" r="1.7" fill="#5DA9C7"/><circle cx="40" cy="44.5" r="1.3" fill="#D4AF6A"/><circle cx="40" cy="50" r="1.3" fill="#52B788"/></svg>',
    reactions: {
      krillion: [
        'Luminous beyond measure! My wing-dust just formed a brand-new Singularity!',
        'Breathtaking! You fluttered straight into the rarest starlight!'
      ],
      deep_cut: [
        'Velvet Nebula perfection! Right where cosmic moths belong.',
        'My eyespots shimmered violet at that transmission!'
      ],
      rare: [
        'A lovely Deep Space drift, softly veiled from the crowd.',
        'Graceful flight through the quiet asteroid lanes.'
      ],
      schooler: [
        'Gentle wingbeats in Low Orbit—pleasant, though a little bright.',
        'Steady altitude, ready to glide deeper into the dusk.'
      ],
      too_clever: [
        'Drawn to a false porch-light! Hundreds of moths circled that Decoy Signal!',
        'Ooh, bright lantern—alas, the whole swarm spotted it too!'
      ],
      plankton: [
        'Glaring Gravity Well! Far too crowded near the floodlights.',
        'Let\'s lift off into the quiet velvet dark!'
      ],
      miss: [
        'Brushed a star-cloud and missed the perch. Floating gracefully onward!',
        'No resonance in that sector—fluttering to the next coordinate.'
      ],
      idle: [
        'Wing-scales dusted with genuine violet nebula stardust.',
        'I steer by faint radio whispers and hidden constellations.'
      ]
    }
  },
  {
    id: 'kepler-bot',
    name: 'Kepler',
    species: 'Telemetry Automaton',
    rarity: 'Deep Cut',
    unlockText: 'Complete 2 Blind Flights (zero Gravity Well or Decoy Signal hits).',
    color: '#52B788',
    checkUnlock: (stats) => (stats.pureDives || 0) >= 2,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="keplerDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#keplerDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><line x1="40" y1="14" x2="40" y2="23" stroke="#D4AF6A" stroke-width="1.8"/><circle cx="40" cy="13" r="2.7" fill="#52B788" stroke="#F2EDE4" stroke-width="0.8"/><rect x="17" y="33" width="5.5" height="14" rx="1.5" fill="#E6482E" stroke="#D4AF6A" stroke-width="1"/><rect x="57.5" y="33" width="5.5" height="14" rx="1.5" fill="#E6482E" stroke="#D4AF6A" stroke-width="1"/><rect x="22.5" y="23" width="35" height="32" rx="5.5" fill="#171A20" stroke="#52B788" stroke-width="1.6"/><rect x="27" y="28" width="26" height="14.5" rx="3" fill="#0D0F14" stroke="#5DA9C7" stroke-width="1.2"/><circle cx="34.5" cy="35.2" r="2.6" fill="#52B788"/><circle cx="45.5" cy="35.2" r="2.6" fill="#52B788"/><circle cx="35.2" cy="34.5" r="0.85" fill="#F2EDE4"/><circle cx="46.2" cy="34.5" r="0.85" fill="#F2EDE4"/><rect x="30" y="46" width="20" height="4.8" rx="1.5" fill="#0D0F14" stroke="#D4AF6A" stroke-width="0.9"/><line x1="35" y1="46" x2="35" y2="50.8" stroke="#D4AF6A" stroke-width="0.9"/><line x1="40" y1="46" x2="40" y2="50.8" stroke="#D4AF6A" stroke-width="0.9"/><line x1="45" y1="46" x2="45" y2="50.8" stroke="#D4AF6A" stroke-width="0.9"/><rect x="29" y="55" width="22" height="9.5" rx="2.5" fill="#0D0F14" stroke="#52B788" stroke-width="1.3"/><circle cx="40" cy="59.8" r="2.1" fill="#D4AF6A"/></svg>',
    reactions: {
      krillion: [
        'STATISTICAL ANOMALY CONFIRMED! Probability: 0.05%. Status: SINGULARITY!',
        'My punch-card printer just ran out of gold ribbon! Unbelievable accuracy!'
      ],
      deep_cut: [
        'Nebula archive verified! Optimal signal-to-noise ratio achieved.',
        'Precision telemetry—98.6% crowd avoidance detected!'
      ],
      rare: [
        'Deep Space entry logged. Clean vector, negligible crowd interference.',
        'Calculated and tidy. Telemetry approves.'
      ],
      schooler: [
        'Nominal Low Orbit parameters. All gauges within standard deviation.',
        'Reliable output, Commander. Ready to escalate thrust.'
      ],
      too_clever: [
        'ALERT: Predictable contrarian pattern! Crowd convergence on Decoy Signal!',
        'Error in uniqueness model—25% of cadets computed the identical "clever" answer!'
      ],
      plankton: [
        'WARNING: Gravity Well drag detected! Insufficient escape velocity!',
        'Basic database hit. Recommend deeper orbital query!'
      ],
      miss: [
        '404: Coordinate not found in galactic ledger. Re-indexing...',
        'Null checksum! Clear the buffer and re-transmit.'
      ],
      idle: [
        'Running 4,096 orbital simulations per second. Ready for Blind Flight.',
        'Vacuum tubes warmed up. Zero Gravity Wells tolerated on my watch.'
      ]
    }
  },
  {
    id: 'eclipse-sat',
    name: 'Eclipse',
    species: 'Ringed Sentinel',
    rarity: 'Mythic',
    unlockText: 'Reach 1300 Duel Elo in Orbital Duels.',
    color: '#E6482E',
    checkUnlock: (stats) => (stats.pufferElo || 0) >= 1300,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="eclipseDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient><linearGradient id="eclipseRing" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#D4AF6A"/><stop offset="50%" stop-color="#E6482E"/><stop offset="100%" stop-color="#A882D6"/></linearGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#eclipseDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><path d="M67 27 C61 19, 19 39, 13 47" fill="none" stroke="url(#eclipseRing)" stroke-width="2.4" stroke-linecap="round" opacity="0.5"/><circle cx="40" cy="40" r="17" fill="#0D0F14" stroke="#D4AF6A" stroke-width="1.8"/><path d="M27.5 28.5 A16 16 0 0 1 52.5 51.5 A13.5 13.5 0 0 0 27.5 28.5 Z" fill="#D4AF6A" opacity="0.28"/><path d="M13 47 C17.5 56.5, 62.5 36.5, 67 27" fill="none" stroke="url(#eclipseRing)" stroke-width="4" stroke-linecap="round"/><circle cx="33.8" cy="39" r="2.6" fill="#E6482E"/><circle cx="46.2" cy="39" r="2.6" fill="#E6482E"/><circle cx="33.8" cy="39" r="1" fill="#F2EDE4"/><circle cx="46.2" cy="39" r="1" fill="#F2EDE4"/><path d="M35.5 46 L40 47.8 L44.5 46" fill="none" stroke="#D4AF6A" stroke-width="1.4" stroke-linecap="round"/><circle cx="22" cy="21" r="1.6" fill="#5DA9C7"/><circle cx="59" cy="58" r="1.6" fill="#D4AF6A"/></svg>',
    reactions: {
      krillion: [
        'TOTALITY! Corona blazing—a Singularity worthy of a Mythic Sentinel!',
        'Unrivaled duel craft! You just eclipsed the entire orbital grid!'
      ],
      deep_cut: [
        'Razor-sharp alignment! Sliding smoothly into the Nebula umbra.',
        'Masterful calculation. My golden rings hum with respect.'
      ],
      rare: [
        'A crisp partial eclipse—cleanly separated from the pack.',
        'Respectable trajectory, Sentinel.'
      ],
      schooler: [
        'Orbiting in plain sight. A champion aims for the shadows!',
        'Steady enough, yet far too visible for a duel.'
      ],
      too_clever: [
        'Outflanked! You locked onto the shiny corona and missed the Decoy Signal!',
        'Flashy move—every challenger in the arena made that exact play!'
      ],
      plankton: [
        'Grounded?! A 1300-Elo Sentinel does NOT drift in the Gravity Well!',
        'Beneath your rank, Commander. Break atmosphere!'
      ],
      miss: [
        'Shadow missed the mark. Re-aligning orbital planes.',
        'A slip in the void—reclaim the high ground next turn!'
      ],
      idle: [
        'Standing guard on the outer perimeter. Challenge accepted.',
        'Corona charged, rings aligned—let us dominate the sector.'
      ]
    }
  },
  {
    id: 'ori-owl',
    name: 'Ori',
    species: 'Pulsar Owl',
    rarity: 'Mythic',
    unlockText: 'Discover 3 Singularity-tier transmissions.',
    color: '#A882D6',
    checkUnlock: (stats) => (stats.krillionsFound || 0) >= 3,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="oriDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#oriDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><path d="M25 25 L20 16 L31 21 Z" fill="#D4AF6A" stroke="#0D0F14" stroke-width="1.1" stroke-linejoin="round"/><path d="M55 25 L60 16 L49 21 Z" fill="#D4AF6A" stroke="#0D0F14" stroke-width="1.1" stroke-linejoin="round"/><path d="M23 36 C15 41, 16 53, 24 55 Z" fill="#5DA9C7" stroke="#D4AF6A" stroke-width="1.1"/><path d="M57 36 C65 41, 64 53, 56 55 Z" fill="#5DA9C7" stroke="#D4AF6A" stroke-width="1.1"/><ellipse cx="40" cy="42.5" rx="17" ry="19.5" fill="#171A20" stroke="#A882D6" stroke-width="1.6"/><ellipse cx="40" cy="50.5" rx="10" ry="9" fill="#0D0F14" stroke="#5DA9C7" stroke-width="1"/><circle cx="32.8" cy="34.5" r="5.8" fill="#0D0F14" stroke="#D4AF6A" stroke-width="1.5"/><circle cx="47.2" cy="34.5" r="5.8" fill="#0D0F14" stroke="#D4AF6A" stroke-width="1.5"/><circle cx="32.8" cy="34.5" r="2.5" fill="#5DA9C7"/><circle cx="47.2" cy="34.5" r="2.5" fill="#5DA9C7"/><circle cx="33.6" cy="33.7" r="0.9" fill="#F2EDE4"/><circle cx="48" cy="33.7" r="0.9" fill="#F2EDE4"/><polygon points="40,37 37.5,41.5 42.5,41.5" fill="#D4AF6A"/><path d="M35.5 49 L40 52.5 L44.5 49" fill="none" stroke="#A882D6" stroke-width="1.4" stroke-linecap="round"/><path d="M33 61.5 L31.5 65.5 M36 62 L35 65.5 M44 62 L45 65.5 M47 61.5 L48.5 65.5" stroke="#D4AF6A" stroke-width="1.5" stroke-linecap="round"/></svg>',
    reactions: {
      krillion: [
        'WHOOO-PULSE! A Singularity beacon echoing across a thousand parsecs!',
        'Sublime foresight! Even my pulsar-tuned eyes didn\'t blink!'
      ],
      deep_cut: [
        'Midnight wisdom from the Nebula belt. Truly perceptive!',
        'Quietly brilliant—you heard the faintest signal in the static.'
      ],
      rare: [
        'Keen night-vision! Plucked cleanly from Deep Space.',
        'Thoughtful, sharp, and wonderfully uncommon.'
      ],
      schooler: [
        'Hoo-hum, a safe Low Orbit perch. Let\'s fly farther out!',
        'Adequate telemetry, though deeper stars call to us.'
      ],
      too_clever: [
        'Hoo! A decoy echo! Half the observatory turned their dishes toward that mirage!',
        'Cleverness without patience leads straight into the Decoy Signal!'
      ],
      plankton: [
        'Too close to city lights! A Gravity Well blinds the stars!',
        'Far too common—seek the quiet frequencies!'
      ],
      miss: [
        'Silent wings brushed empty vacuum. Listening more closely...',
        'No pulsar beat there. Rotate the dish and scan again.'
      ],
      idle: [
        'Beating with millisecond precision like a distant neutron star.',
        'Three Singularities proved your sight. Let us find the fourth.'
      ]
    }
  },
  {
    id: 'aether-phoenix',
    name: 'Aether',
    species: 'Singularity Phoenix',
    rarity: 'Mythic',
    unlockText: 'Reach 5,800 LY in one flight or uncover 10 Singularities.',
    color: '#D4AF6A',
    checkUnlock: (stats) => (stats.bestDepth || 0) >= 5800 || (stats.krillionsFound || 0) >= 10,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="aetherDial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#171A20"/><stop offset="100%" stop-color="#0D0F14"/></radialGradient><linearGradient id="aetherFire" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#E6482E"/><stop offset="55%" stop-color="#D4AF6A"/><stop offset="100%" stop-color="#F2EDE4"/></linearGradient></defs><circle cx="40" cy="40" r="38" fill="none" stroke="#D4AF6A" stroke-width="0.75" opacity="0.45"/><circle cx="40" cy="40" r="35" fill="url(#aetherDial)" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="40" cy="40" r="31.5" fill="none" stroke="#D4AF6A" stroke-width="0.6" stroke-dasharray="1.5 3.5" opacity="0.45"/><path d="M40 3 V6.5 M40 73.5 V77 M3 40 H6.5 M73.5 40 H77" stroke="#D4AF6A" stroke-width="1" stroke-linecap="round" opacity="0.75"/><path d="M35.5 21.5 L32 13.5 L38 17.5 L40 11.5 L42 17.5 L48 13.5 L44.5 21.5" fill="#D4AF6A" stroke="#F2EDE4" stroke-width="0.9" stroke-linejoin="round"/><path d="M34 38 C20 27.5, 11.5 34.5, 16 46 C20.5 50.5, 28 47.5, 34 43 Z" fill="url(#aetherFire)" stroke="#F2EDE4" stroke-width="1.1"/><path d="M46 38 C60 27.5, 68.5 34.5, 64 46 C59.5 50.5, 52 47.5, 46 43 Z" fill="url(#aetherFire)" stroke="#F2EDE4" stroke-width="1.1"/><path d="M35.5 53.5 L29.5 66 L37.5 61 L40 68 L42.5 61 L50.5 66 L44.5 53.5 Z" fill="#E6482E" stroke="#D4AF6A" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="40" cy="40.5" rx="9.8" ry="15.5" fill="#0D0F14" stroke="#D4AF6A" stroke-width="1.6"/><circle cx="40" cy="28.5" r="7.2" fill="#171A20" stroke="#D4AF6A" stroke-width="1.4"/><circle cx="37" cy="27.8" r="1.9" fill="#5DA9C7"/><circle cx="43" cy="27.8" r="1.9" fill="#5DA9C7"/><circle cx="37.5" cy="27.3" r="0.7" fill="#F2EDE4"/><circle cx="43.5" cy="27.3" r="0.7" fill="#F2EDE4"/><polygon points="40,30 38.3,33 41.7,33" fill="#D4AF6A"/><circle cx="40" cy="43" r="4" fill="#D4AF6A"/><circle cx="40" cy="43" r="1.8" fill="#F2EDE4"/></svg>',
    reactions: {
      krillion: [
        'SUPERNOVA ASCENSION! Another Singularity forged in eternal starfire!',
        'Transcendent! You fly at The Apogee where legends are reborn!'
      ],
      deep_cut: [
        'Radiant Nebula mastery! My solar plumes blaze violet and gold!',
        'Magnificent altitude—worthy of the Singularity Sovereign!'
      ],
      rare: [
        'A bright ember glowing cleanly in Deep Space!',
        'Sharp navigation, Commander—rising swiftly above the fray.'
      ],
      schooler: [
        'Measured Low Orbit burn. Ignite the afterburners and climb!',
        'Safe altitude, though phoenix wings belong beyond the void.'
      ],
      too_clever: [
        'Fool\'s starfire! Hundreds chased that exact Decoy Signal into ash!',
        'A glittering mirage—true legend sees past the obvious trick!'
      ],
      plankton: [
        'Sparkling on the tarmac? A phoenix refuses to stay in the Gravity Well!',
        'Too heavy near the ground—spread those wings and ascend!'
      ],
      miss: [
        'Even phoenixes scatter cinders now and then. Rise from the static!',
        'A momentary ember fade—rekindle and strike higher!'
      ],
      idle: [
        'Born inside a collapsing star, flying beside The Apogee\'s finest.',
        'Starfire wings unfurled—command the ascent, Sovereign.'
      ]
    }
  }
];
