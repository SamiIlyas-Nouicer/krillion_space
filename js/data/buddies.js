window.KrillionData = window.KrillionData || {};

window.KrillionData.buddies = [
  {
    id: 'lumen-drone',
    name: 'Lumen',
    species: 'Solar Probe',
    rarity: 'Starter',
    unlockText: 'Assigned to your Orbital Command console from Day 1.',
    color: '#ffb703',
    checkUnlock: () => true,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="lumenGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffb703" stop-opacity="0.45"/><stop offset="100%" stop-color="#ffb703" stop-opacity="0"/></radialGradient></defs><circle cx="40" cy="40" r="34" fill="url(#lumenGlow)"/><rect x="6" y="34" width="17" height="12" rx="2" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/><line x1="11" y1="34" x2="11" y2="46" stroke="#38bdf8" stroke-width="1" opacity="0.7"/><line x1="17" y1="34" x2="17" y2="46" stroke="#38bdf8" stroke-width="1" opacity="0.7"/><rect x="57" y="34" width="17" height="12" rx="2" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/><line x1="63" y1="34" x2="63" y2="46" stroke="#38bdf8" stroke-width="1" opacity="0.7"/><line x1="69" y1="34" x2="69" y2="46" stroke="#38bdf8" stroke-width="1" opacity="0.7"/><line x1="23" y1="40" x2="27" y2="40" stroke="#ffb703" stroke-width="2.5"/><line x1="53" y1="40" x2="57" y2="40" stroke="#ffb703" stroke-width="2.5"/><line x1="40" y1="15" x2="40" y2="24" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/><circle cx="40" cy="13" r="3" fill="#ff4d6d"/><circle cx="40" cy="40" r="15" fill="#0f172a" stroke="#ffb703" stroke-width="2"/><circle cx="40" cy="40" r="10.5" fill="#1e293b" stroke="#fde68a" stroke-width="1"/><circle cx="40" cy="39" r="5.5" fill="#38bdf8"/><circle cx="42" cy="37" r="2" fill="#ffffff"/><path d="M35 48 L45 48" stroke="#ffb703" stroke-width="1.8" stroke-linecap="round"/><path d="M33 56 L30 64 L36 61 L40 66 L44 61 L50 64 L47 56 Z" fill="#ff7a45" opacity="0.85"/></svg>',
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
    color: '#ff4d6d',
    checkUnlock: (stats) => (stats.totalDives || 0) >= 1,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="mochiHelmet" cx="38%" cy="35%" r="65%"><stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.38"/><stop offset="70%" stop-color="#38bdf8" stop-opacity="0.16"/><stop offset="100%" stop-color="#c084fc" stop-opacity="0.3"/></radialGradient></defs><path d="M57 54 C67 52, 71 42, 66 35" fill="none" stroke="#ff4d6d" stroke-width="4" stroke-linecap="round"/><rect x="24" y="53" width="32" height="16" rx="8" fill="#1e293b" stroke="#ff4d6d" stroke-width="1.8"/><rect x="33" y="57" width="14" height="7" rx="2" fill="#0f172a" stroke="#ffb703" stroke-width="1"/><circle cx="37" cy="60.5" r="1.5" fill="#34d399"/><circle cx="43" cy="60.5" r="1.5" fill="#38bdf8"/><circle cx="40" cy="34" r="21" fill="url(#mochiHelmet)" stroke="#7dd3fc" stroke-width="1.8"/><path d="M26 29 L24 18 L34 24 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.4" stroke-linejoin="round"/><path d="M54 29 L56 18 L46 24 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.4" stroke-linejoin="round"/><path d="M27 27 L26 21 L32 25 Z" fill="#ff4d6d"/><path d="M53 27 L54 21 L48 25 Z" fill="#ff4d6d"/><circle cx="40" cy="36" r="14" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/><circle cx="34.5" cy="34" r="2.8" fill="#0f172a"/><circle cx="45.5" cy="34" r="2.8" fill="#0f172a"/><circle cx="35.3" cy="33.1" r="1" fill="#ffffff"/><circle cx="46.3" cy="33.1" r="1" fill="#ffffff"/><ellipse cx="30" cy="38" rx="2.3" ry="1.4" fill="#ff4d6d" opacity="0.6"/><ellipse cx="50" cy="38" rx="2.3" ry="1.4" fill="#ff4d6d" opacity="0.6"/><path d="M37 39 Q40 42 43 39" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/><polygon points="40,36.5 38.5,38.5 41.5,38.5" fill="#ff4d6d"/></svg>',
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
    color: '#38bdf8',
    checkUnlock: (stats) => (stats.totalMeters || 0) >= 5000,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="vesperTail" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0"/><stop offset="60%" stop-color="#38bdf8" stop-opacity="0.7"/><stop offset="100%" stop-color="#e0f2fe"/></linearGradient></defs><path d="M10 66 C18 48, 30 34, 46 25 L57 38 C46 50, 30 60, 10 66 Z" fill="url(#vesperTail)"/><path d="M18 54 L36 39 M24 62 L44 45" stroke="#34d399" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/><polygon points="48,18 62,24 64,38 52,46 38,40 36,26" fill="#0f172a" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/><polygon points="49,21 59,25 60,36 51,42 41,38 40,28" fill="#1e293b"/><circle cx="46" cy="31" r="2.6" fill="#38bdf8"/><circle cx="55" cy="31" r="2.6" fill="#38bdf8"/><circle cx="46.8" cy="30.2" r="0.9" fill="#ffffff"/><circle cx="55.8" cy="30.2" r="0.9" fill="#ffffff"/><path d="M47 36 Q50.5 39 54 36" fill="none" stroke="#ffb703" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="36" r="1.8" fill="#ffb703"/><circle cx="66" cy="18" r="2" fill="#34d399"/><circle cx="54" cy="54" r="1.5" fill="#7dd3fc"/></svg>',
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
    color: '#c084fc',
    checkUnlock: (stats) => (stats.maxStreak || 0) >= 3,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="prismGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#ff4d6d"/></linearGradient></defs><ellipse cx="40" cy="40" rx="31" ry="10" fill="none" stroke="#ffb703" stroke-width="1.6" stroke-dasharray="5 4" transform="rotate(-24 40 40)"/><polygon points="40,11 58,34 40,69 22,34" fill="url(#prismGrad)" stroke="#f8fafc" stroke-width="1.8" stroke-linejoin="round"/><polygon points="40,11 58,34 40,42" fill="#e0f2fe" opacity="0.28"/><polygon points="40,42 58,34 40,69" fill="#0f172a" opacity="0.35"/><line x1="22" y1="34" x2="58" y2="34" stroke="#f8fafc" stroke-width="1.2" opacity="0.7"/><circle cx="34" cy="33" r="2.5" fill="#0f172a"/><circle cx="46" cy="33" r="2.5" fill="#0f172a"/><circle cx="34.8" cy="32.2" r="0.9" fill="#ffffff"/><circle cx="46.8" cy="32.2" r="0.9" fill="#ffffff"/><path d="M36 40 L40 42.5 L44 40" fill="none" stroke="#f8fafc" stroke-width="1.5" stroke-linecap="round"/><circle cx="16" cy="24" r="2" fill="#38bdf8"/><circle cx="65" cy="54" r="2" fill="#ffb703"/></svg>',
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
    color: '#ffb703',
    checkUnlock: (stats) => (stats.pufferWins || 0) >= 1,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="14" r="4.5" fill="none" stroke="#ffb703" stroke-width="2.2"/><circle cx="40" cy="43" r="23" fill="#0f172a" stroke="#ffb703" stroke-width="2.6"/><circle cx="40" cy="43" r="18" fill="#1e293b" stroke="#fde68a" stroke-width="1.2" stroke-dasharray="3 3"/><ellipse cx="40" cy="43" rx="17" ry="8" fill="none" stroke="#38bdf8" stroke-width="1.4" transform="rotate(-28 40 43)"/><line x1="25" y1="53" x2="55" y2="33" stroke="#ff7a45" stroke-width="2.2" stroke-linecap="round"/><circle cx="40" cy="43" r="7" fill="#ffb703" stroke="#0f172a" stroke-width="1.5"/><circle cx="37.5" cy="42" r="1.5" fill="#0f172a"/><circle cx="42.5" cy="42" r="1.5" fill="#0f172a"/><path d="M37.5 45.5 Q40 47.5 42.5 45.5" fill="none" stroke="#0f172a" stroke-width="1.3" stroke-linecap="round"/><circle cx="40" cy="20" r="1.8" fill="#34d399"/><circle cx="63" cy="43" r="1.8" fill="#34d399"/><circle cx="17" cy="43" r="1.8" fill="#34d399"/><circle cx="40" cy="66" r="1.8" fill="#34d399"/></svg>',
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
    color: '#34d399',
    checkUnlock: (stats) => (stats.bestDepth || 0) >= 4000,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="vegaSail" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><polygon points="40,10 69,36 40,42" fill="url(#vegaSail)" stroke="#ecfdf5" stroke-width="1.5" stroke-linejoin="round"/><polygon points="40,10 11,36 40,42" fill="#2dd4bf" stroke="#ecfdf5" stroke-width="1.5" stroke-linejoin="round" opacity="0.9"/><polygon points="40,42 63,56 40,68 17,56" fill="#0f172a" stroke="#ffb703" stroke-width="1.6" stroke-linejoin="round"/><line x1="40" y1="10" x2="40" y2="68" stroke="#f8fafc" stroke-width="1.8"/><rect x="33" y="39" width="14" height="14" rx="4" fill="#1e293b" stroke="#34d399" stroke-width="1.6"/><circle cx="37.5" cy="45" r="2" fill="#ffb703"/><circle cx="42.5" cy="45" r="2" fill="#ffb703"/><path d="M37 49 Q40 51.5 43 49" fill="none" stroke="#34d399" stroke-width="1.4" stroke-linecap="round"/><circle cx="15" cy="20" r="1.6" fill="#ffb703"/><circle cx="65" cy="20" r="1.6" fill="#ffb703"/></svg>',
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
    color: '#ff7a45',
    checkUnlock: (stats) => (stats.tooCleversHit || 0) >= 3,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="fluxCore" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fde047"/><stop offset="55%" stop-color="#ff7a45"/><stop offset="100%" stop-color="#ff4d6d"/></radialGradient></defs><ellipse cx="40" cy="40" rx="30" ry="12" fill="none" stroke="#ff7a45" stroke-width="2" transform="rotate(35 40 40)"/><ellipse cx="40" cy="40" rx="30" ry="12" fill="none" stroke="#ffb703" stroke-width="2" transform="rotate(-35 40 40)"/><circle cx="40" cy="40" r="15" fill="url(#fluxCore)" stroke="#fff7ed" stroke-width="1.8"/><path d="M33 36 L37 38 L33 40" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M47 36 L43 38 L47 40" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 45 Q40 49 45 45" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/><circle cx="19" cy="21" r="3" fill="#38bdf8" stroke="#f8fafc" stroke-width="1"/><circle cx="61" cy="21" r="3" fill="#34d399" stroke="#f8fafc" stroke-width="1"/><circle cx="40" cy="67" r="2.6" fill="#c084fc" stroke="#f8fafc" stroke-width="1"/></svg>',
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
    color: '#c084fc',
    checkUnlock: (stats) => (stats.deepCutsFound || 0) >= 5,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="lyraWing" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#c084fc"/><stop offset="55%" stop-color="#818cf8"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><path d="M37 36 C24 14, 7 20, 11 36 C13 44, 25 46, 36 44 Z" fill="url(#lyraWing)" stroke="#f3e8ff" stroke-width="1.5"/><path d="M43 36 C56 14, 73 20, 69 36 C67 44, 55 46, 44 44 Z" fill="url(#lyraWing)" stroke="#f3e8ff" stroke-width="1.5"/><path d="M36 44 C22 47, 15 58, 22 65 C29 70, 36 58, 38 50 Z" fill="#818cf8" stroke="#e0e7ff" stroke-width="1.4"/><path d="M44 44 C58 47, 65 58, 58 65 C51 70, 44 58, 42 50 Z" fill="#818cf8" stroke="#e0e7ff" stroke-width="1.4"/><circle cx="22" cy="33" r="4" fill="#0f172a" stroke="#ffb703" stroke-width="1.4"/><circle cx="58" cy="33" r="4" fill="#0f172a" stroke="#ffb703" stroke-width="1.4"/><circle cx="22" cy="33" r="1.6" fill="#ffb703"/><circle cx="58" cy="33" r="1.6" fill="#ffb703"/><path d="M36 27 C31 18, 26 16, 23 19 M44 27 C49 18, 54 16, 57 19" fill="none" stroke="#ffb703" stroke-width="2" stroke-linecap="round"/><ellipse cx="40" cy="43" rx="6" ry="15" fill="#0f172a" stroke="#c084fc" stroke-width="1.6"/><circle cx="37.8" cy="34" r="1.9" fill="#38bdf8"/><circle cx="42.2" cy="34" r="1.9" fill="#38bdf8"/><circle cx="40" cy="45" r="1.5" fill="#ffb703"/><circle cx="40" cy="51" r="1.5" fill="#34d399"/></svg>',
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
    color: '#2dd4bf',
    checkUnlock: (stats) => (stats.pureDives || 0) >= 2,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><line x1="40" y1="11" x2="40" y2="21" stroke="#ffb703" stroke-width="2.2"/><circle cx="40" cy="10" r="3.2" fill="#34d399"/><rect x="15" y="33" width="6" height="16" rx="2" fill="#ff7a45" stroke="#0f172a" stroke-width="1.3"/><rect x="59" y="33" width="6" height="16" rx="2" fill="#ff7a45" stroke="#0f172a" stroke-width="1.3"/><rect x="21" y="21" width="38" height="36" rx="7" fill="#1e293b" stroke="#34d399" stroke-width="2"/><rect x="26" y="27" width="28" height="16" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="1.4"/><circle cx="34" cy="35" r="3" fill="#34d399"/><circle cx="46" cy="35" r="3" fill="#34d399"/><circle cx="34.8" cy="34.2" r="1" fill="#ffffff"/><circle cx="46.8" cy="34.2" r="1" fill="#ffffff"/><rect x="29" y="47" width="22" height="5" rx="2" fill="#0f172a" stroke="#ffb703" stroke-width="1"/><line x1="34" y1="47" x2="34" y2="52" stroke="#ffb703" stroke-width="1"/><line x1="40" y1="47" x2="40" y2="52" stroke="#ffb703" stroke-width="1"/><line x1="46" y1="47" x2="46" y2="52" stroke="#ffb703" stroke-width="1"/><rect x="28" y="57" width="24" height="11" rx="3" fill="#0f172a" stroke="#34d399" stroke-width="1.6"/><circle cx="40" cy="62.5" r="2.5" fill="#ffb703"/></svg>',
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
    color: '#ff4d6d',
    checkUnlock: (stats) => (stats.pufferElo || 0) >= 1300,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="eclipseRing" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#ffb703"/><stop offset="50%" stop-color="#ff4d6d"/><stop offset="100%" stop-color="#c084fc"/></linearGradient></defs><path d="M9 48 C14 59, 66 36, 71 25" fill="none" stroke="url(#eclipseRing)" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="40" r="19" fill="#0f172a" stroke="#ffb703" stroke-width="2.2"/><path d="M26 27 A18 18 0 0 1 54 53 A15 15 0 0 0 26 27 Z" fill="#ffb703" opacity="0.25"/><path d="M71 25 C64 16, 16 39, 9 48" fill="none" stroke="url(#eclipseRing)" stroke-width="3" stroke-linecap="round" opacity="0.55"/><circle cx="33" cy="39" r="3" fill="#ff4d6d"/><circle cx="47" cy="39" r="3" fill="#ff4d6d"/><circle cx="33" cy="39" r="1.2" fill="#ffffff"/><circle cx="47" cy="39" r="1.2" fill="#ffffff"/><path d="M35 47 L40 49 L45 47" fill="none" stroke="#ffb703" stroke-width="1.6" stroke-linecap="round"/><circle cx="21" cy="18" r="2" fill="#38bdf8"/><circle cx="62" cy="60" r="2" fill="#ffb703"/></svg>',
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
    color: '#818cf8',
    checkUnlock: (stats) => (stats.krillionsFound || 0) >= 3,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><path d="M23 23 L17 13 L30 19 Z" fill="#ffb703" stroke="#0f172a" stroke-width="1.4" stroke-linejoin="round"/><path d="M57 23 L63 13 L50 19 Z" fill="#ffb703" stroke="#0f172a" stroke-width="1.4" stroke-linejoin="round"/><path d="M21 36 C12 42, 13 55, 22 57 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="1.4"/><path d="M59 36 C68 42, 67 55, 58 57 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="1.4"/><ellipse cx="40" cy="43" rx="19" ry="22" fill="#1e1b4b" stroke="#818cf8" stroke-width="2"/><ellipse cx="40" cy="52" rx="11" ry="10" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2"/><circle cx="32" cy="34" r="6.5" fill="#0f172a" stroke="#ffb703" stroke-width="1.8"/><circle cx="48" cy="34" r="6.5" fill="#0f172a" stroke="#ffb703" stroke-width="1.8"/><circle cx="32" cy="34" r="2.8" fill="#38bdf8"/><circle cx="48" cy="34" r="2.8" fill="#38bdf8"/><circle cx="33" cy="33" r="1.1" fill="#ffffff"/><circle cx="49" cy="33" r="1.1" fill="#ffffff"/><polygon points="40,37 37,42 43,42" fill="#ffb703"/><path d="M35 50 L40 54 L45 50" fill="none" stroke="#c084fc" stroke-width="1.6" stroke-linecap="round"/><path d="M32 64 L30 69 M35 65 L34 69 M45 65 L46 69 M48 64 L50 69" stroke="#ffb703" stroke-width="1.8" stroke-linecap="round"/></svg>',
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
    color: '#ffb703',
    checkUnlock: (stats) => (stats.bestDepth || 0) >= 5800 || (stats.krillionsFound || 0) >= 10,
    svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="aetherFire" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#ff4d6d"/><stop offset="50%" stop-color="#ffb703"/><stop offset="100%" stop-color="#fde047"/></linearGradient></defs><path d="M35 19 L31 9 L38 14 L42 7 L46 15 L52 10 L47 20" fill="#ffb703" stroke="#fffbeb" stroke-width="1.2" stroke-linejoin="round"/><path d="M34 38 C18 26, 8 34, 13 47 C18 52, 27 49, 34 44 Z" fill="url(#aetherFire)" stroke="#fef3c7" stroke-width="1.4"/><path d="M46 38 C62 26, 72 34, 67 47 C62 52, 53 49, 46 44 Z" fill="url(#aetherFire)" stroke="#fef3c7" stroke-width="1.4"/><path d="M35 55 L28 70 L37 64 L40 73 L43 64 L52 70 L45 55 Z" fill="#ff4d6d" stroke="#ffb703" stroke-width="1.3" stroke-linejoin="round"/><ellipse cx="40" cy="40" rx="11" ry="18" fill="#0f172a" stroke="#ffb703" stroke-width="2"/><circle cx="40" cy="27" r="8" fill="#1e293b" stroke="#ffb703" stroke-width="1.8"/><circle cx="36.5" cy="26" r="2.2" fill="#38bdf8"/><circle cx="43.5" cy="26" r="2.2" fill="#38bdf8"/><circle cx="37" cy="25.5" r="0.8" fill="#ffffff"/><circle cx="44" cy="25.5" r="0.8" fill="#ffffff"/><polygon points="40,28.5 38,32 42,32" fill="#ffb703"/><circle cx="40" cy="43" r="4.5" fill="#ffb703"/><circle cx="40" cy="43" r="2.2" fill="#ffffff"/></svg>',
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
