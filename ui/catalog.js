// The settings shown by the app, in the order of the CS2 settings menu.
// Defaults and limits are not written here: they come from defaults.js,
// generated from the game's own convar dump by tools/sync-defaults.mjs.
//
// Labels are [French, English]. Rows marked `console` have no control in the CS2 menu.

const YES_NO = [['1', ['Oui', 'Yes']], ['0', ['Non', 'No']]];
const ON_OFF = [['1', ['Activé', 'Enabled']], ['0', ['Désactivé', 'Disabled']]];
const OFF_ON = [['0', ['Désactivé', 'Disabled']], ['1', ['Activé', 'Enabled']]];
const HOLD_TOGGLE = [['0', ['Maintenir', 'Hold']], ['1', ['Basculer', 'Toggle']]];
const SHOW = [['0', ['Jamais', 'Never']], ['1', ['Si mauvais', 'If poor']], ['2', ['Toujours', 'Always']]];
const QUALITY = [['0', ['Bas', 'Low']], ['1', ['Moyen', 'Medium']], ['2', ['Élevé', 'High']], ['3', ['Très élevé', 'Very high']]];

const pick = (key, fr, en, options, extra) => ({ type: 'select', key, label: [fr, en], options, ...extra });
const yes = (key, fr, en, extra) => pick(key, fr, en, YES_NO, extra);
const slide = (key, fr, en, min, max, step, extra) => ({ type: 'slider', key, label: [fr, en], min, max, step, ...extra });
const gain = (key, fr, en) => slide(key, fr, en, 0, 1, 0.001, { gain: true });
const video = (key, fr, en, options) => ({ type: 'select', video: 'setting.' + key, label: [fr, en], options });
const bind = (command, fr, en) => ({ type: 'bind', command, label: [fr, en] });

const MUSIC = [
  ['menumusic', 'Menu principal', 'Main menu'], ['roundstart', 'Début de manche', 'Round start'],
  ['roundaction', 'Action de manche', 'Round action'], ['roundend', 'Fin de manche', 'Round end'],
  ['mvp', 'MVP', 'MVP'], ['mapobjective', 'Bombe / otages', 'Bomb / hostage'],
  ['tensecondwarning', 'Alerte des 10 secondes', 'Ten second warning'], ['deathcamera', 'Caméra de mort', 'Death camera'],
];
const MUSIC_MODES = [['', 'Compétitif', 'Competitive'], ['_casual', 'Occasionnel', 'Casual'], ['_armsrace', 'Course à l’armement', 'Arms race'], ['_deathmatch', 'Deathmatch', 'Deathmatch'], ['_rush', 'Rush', 'Rush']];

export const TABS = [
  { id: 'video', label: ['Vidéo', 'Video'], sections: [
    { id: 'display', label: ['Vidéo', 'Video'], rows: [
      { type: 'displaymode', label: ['Mode d’affichage', 'Display mode'] },
      video('aspectratiomode', 'Format d’image', 'Aspect ratio', [['0', ['4:3', '4:3']], ['1', ['16:9', '16:9']], ['2', ['16:10', '16:10']]]),
      { type: 'resolution', label: ['Résolution', 'Resolution'] },
      { type: 'refresh', label: ['Fréquence de rafraîchissement', 'Refresh rate'] },
      slide('r_fullscreen_gamma', 'Luminosité (gamma)', 'Brightness (gamma)', 1, 4, 0.05),
    ] },
    { id: 'advanced', label: ['Vidéo avancée', 'Advanced video'], rows: [
      pick('r_player_visibility_mode', 'Renforcer le contraste des joueurs', 'Boost player contrast', OFF_ON),
      { type: 'title', label: ['Fluidité', 'Frame pacing'] },
      video('mat_vsync', 'Synchronisation verticale', 'V-Sync', OFF_ON),
      video('r_low_latency', 'NVIDIA Reflex', 'NVIDIA Reflex', [['0', ['Désactivé', 'Disabled']], ['1', ['Activé', 'Enabled']], ['2', ['Activé + Boost', 'Enabled + Boost']]]),
      slide('fps_max', 'IPS max. en jeu', 'Max FPS in game', 0, 1000, 1, { hint: ['0 = illimité', '0 = unlimited'] }),
      slide('fps_max_ui', 'IPS max. dans les menus', 'Max FPS in menus', 0, 1000, 1),
      { type: 'title', label: ['Qualité', 'Quality'] },
      { type: 'antialiasing', label: ['Anticrénelage', 'Anti-aliasing'] },
      video('videocfg_shadow_quality', 'Qualité des ombres', 'Shadow quality', QUALITY),
      video('videocfg_dynamic_shadows', 'Ombres dynamiques', 'Dynamic shadows', [['0', ['Soleil uniquement', 'Sun only']], ['1', ['Toutes', 'All']]]),
      video('videocfg_texture_detail', 'Détail des modèles et textures', 'Model / texture detail', QUALITY.slice(0, 3)),
      video('r_texturefilteringquality', 'Filtrage des textures', 'Texture filtering', [['0', ['Bilinéaire', 'Bilinear']], ['1', ['Trilinéaire', 'Trilinear']], ['2', ['Anisotrope 2X', 'Anisotropic 2X']], ['3', ['Anisotrope 4X', 'Anisotropic 4X']], ['4', ['Anisotrope 8X', 'Anisotropic 8X']], ['5', ['Anisotrope 16X', 'Anisotropic 16X']]]),
      video('shaderquality', 'Détail des shaders', 'Shader detail', [['0', ['Bas', 'Low']], ['1', ['Élevé', 'High']]]),
      video('videocfg_particle_detail', 'Détail des particules', 'Particle detail', QUALITY),
      video('videocfg_ao_detail', 'Occlusion ambiante', 'Ambient occlusion', [['0', ['Désactivé', 'Disabled']], ['2', ['Moyen', 'Medium']], ['3', ['Élevé', 'High']]]),
      video('videocfg_parallax_detail', 'Parallaxe', 'Parallax', OFF_ON),
      video('videocfg_hdr_detail', 'HDR', 'High dynamic range', [['3', ['Performance', 'Performance']], ['-1', ['Qualité', 'Quality']]]),
      video('videocfg_fsr_detail', 'FidelityFX Super Resolution', 'FidelityFX Super Resolution', [['4', ['Performance', 'Performance']], ['3', ['Équilibré', 'Balanced']], ['2', ['Qualité', 'Quality']], ['1', ['Ultra qualité', 'Ultra quality']], ['0', ['Désactivé', 'Disabled']]]),
    ] },
  ] },

  { id: 'audio', label: ['Audio', 'Audio'], sections: [
    { id: 'audio', label: ['Audio', 'Audio'], rows: [
      gain('volume', 'Volume principal', 'Master volume'),
      gain('snd_menumap_volume', 'Ambiance du menu principal', 'Main menu ambience'),
      pick('snd_headphone_eq', 'Profil d’égaliseur', 'EQ profile', [['0', ['Naturel', 'Natural']], ['1', ['Net', 'Crisp']], ['2', ['Doux', 'Smooth']]]),
      slide('snd_spatialize_lerp', 'Isolation gauche / droite', 'L/R isolation', 0, 1, 0.01, { percent: true }),
      yes('snd_steamaudio_enable_perspective_correction', 'Correction de perspective', 'Perspective correction'),
      pick('snd_mute_losefocus', 'Son en arrière-plan', 'Play audio in background', [['0', ['Oui', 'Yes']], ['1', ['Non', 'No']]]),
    ] },
    { id: 'voice', label: ['Voix', 'Voice'], rows: [
      gain('snd_voipvolume', 'Volume des autres joueurs', 'Other players’ voice'),
      { type: 'voice', label: ['Micro', 'Microphone'] },
      yes('voice_always_sample_mic', 'Appuyer-pour-parler simplifié', 'Streamlined push to talk'),
      slide('voice_threshold', 'Seuil de déclenchement (dB)', 'Trigger threshold (dB)', -120, 0, 1),
    ] },
    { id: 'music', label: ['Musique', 'Music'], modes: MUSIC_MODES, rows: [
      gain('snd_musicvolume', 'Volume général de la musique', 'Master music volume'),
      yes('snd_mute_mvp_music_live_players', 'Couper le MVP s’il reste des joueurs des deux équipes', 'Mute MVP music while both teams are alive'),
      ...MUSIC_MODES.flatMap(([suffix]) => MUSIC.map(([k, fr, en]) => ({ ...gain(`snd_${k}_volume${suffix}`, fr, en), mode: suffix }))),
    ] },
  ] },

  { id: 'game', label: ['Jeu', 'Game'], sections: [
    { id: 'game', label: ['Jeu', 'Game'], rows: [
      yes('con_enable', 'Console de développement', 'Developer console'),
      slide('mm_dedicated_search_maxping', 'Ping max. en matchmaking', 'Max matchmaking ping', 25, 350, 1),
      pick('rate', 'Bande passante max.', 'Max bandwidth', [['98304', ['Très limitée', 'Extremely restricted']], ['131072', ['Moins de 1 Mbps', 'Below 1.0 Mbps']], ['196608', ['1,5 Mbps', '1.5 Mbps']], ['262144', ['2 Mbps', '2.0 Mbps']], ['327680', ['2,5 Mbps', '2.5 Mbps']], ['393216', ['3 Mbps', '3 Mbps']], ['524288', ['4 Mbps', '4 Mbps']], ['786432', ['Illimitée', 'Unrestricted']], ['1000000', ['1 000 000 (console)', '1,000,000 (console)']]]),
      pick('cl_net_buffer_ticks', 'Mise en tampon réseau', 'Network buffering', [['0', ['Aucune', 'None']], ['1', ['1 tick', '1 tick']], ['2', ['2 ticks', '2 ticks']]]),
      yes('cl_autohelp', 'Conseils en jeu', 'In-game hints', { console: true }),
      yes('r_show_build_info', 'Afficher la version du jeu', 'Show build info', { console: true }),
    ] },
    { id: 'hud', label: ['HUD', 'HUD'], rows: [
      slide('hud_scaling', 'Échelle du HUD', 'HUD scale', 0.9, 1.1, 0.01),
      pick('cl_hud_color', 'Couleur du HUD', 'HUD color', [['0', ['Équipe', 'Team color']], ['12', ['Coéquipier', 'Teammate color']], ['1', ['Blanc', 'White']], ['2', ['Blanc vif', 'Bright white']], ['3', ['Bleu clair', 'Light blue']], ['4', ['Bleu', 'Blue']], ['5', ['Violet', 'Purple']], ['6', ['Rouge', 'Red']], ['7', ['Orange', 'Orange']], ['8', ['Jaune', 'Yellow']], ['9', ['Vert', 'Green']], ['10', ['Turquoise', 'Aqua']], ['11', ['Rose', 'Pink']]]),
      yes('cl_teamcounter_playercount_instead_of_avatars', 'Nombre de joueurs au lieu des avatars', 'Player count instead of avatars'),
      yes('cl_weapon_selection_rarity_color', 'Couleur de rareté des armes', 'Weapon rarity color'),
      yes('cl_force_spec_hud_color_to_team', 'Couleur d’équipe en spectateur', 'Team color when spectating'),
    ] },
    { id: 'team', label: ['Équipe', 'Team'], rows: [
      yes('cl_show_clan_in_death_notice', 'Tag de groupe dans les morts', 'Clan tag in death notices'),
      pick('cl_teamid_overhead_mode', 'Coéquipiers à travers les murs', 'Teammates through walls', [['3', ['Repère, nom, vie, équipement', 'Pips, names, health, equipment']], ['2', ['Repère, nom, vie', 'Pips, names, health']], ['1', ['Repère', 'Pips']], ['0', ['Désactivé', 'Off']]]),
      pick('cl_teammate_colors_show', 'Couleurs des coéquipiers', 'Teammate colors', [['1', ['Couleurs', 'Colors']], ['2', ['Couleurs et lettres', 'Colors and letters']], ['0', ['Non', 'No']]]),
      yes('cl_teamid_overhead_colors_show', 'Couleurs au-dessus des coéquipiers', 'Colors above teammates'),
      pick('cl_color', 'Ma couleur', 'My color', [['0', ['Jaune', 'Yellow']], ['1', ['Violet', 'Purple']], ['2', ['Vert', 'Green']], ['3', ['Bleu', 'Blue']], ['4', ['Orange', 'Orange']]], { console: true }),
    ] },
    { id: 'communication', label: ['Communication', 'Communication'], rows: [
      pick('cl_player_ping_mute', 'Marqueurs des coéquipiers', 'Player pings', [['0', ['Visibles et sonores', 'Shown with sound']], ['1', ['Sans le son', 'Muted']], ['2', ['Désactivés', 'Disabled']]]),
      yes('cl_mute_enemy_team', 'Rendre muette l’équipe adverse', 'Mute enemy team'),
      pick('cl_mute_all_but_friends_and_party', 'Rendre muets les inconnus', 'Mute everyone but friends', [['0', ['Non', 'No']], ['1', ['Sauf en compétitif', 'Except in competitive']], ['2', ['Toujours', 'Always']]]),
      pick('cl_hide_avatar_images', 'Avatars', 'Avatars', [['0', ['Tous', 'Show all']], ['1', ['Aucun', 'Hide all']], ['2', ['Contacts uniquement', 'Friends only']]]),
      yes('cl_sanitize_player_names', 'Simplifier les noms', 'Clean player names'),
    ] },
    { id: 'spectator', label: ['Spectateur', 'Spectator'], rows: [
      pick('spec_usenumberkeys_nobinds', 'Choix du joueur observé', 'Player selection', [['1', ['Touches numériques', 'Number keys']], ['0', ['Emplacements d’armes', 'Weapon slots']]]),
      pick('cl_scoreboard_mouse_enable_binding', 'Souris dans le tableau des scores', 'Scoreboard mouse key', [['+attack2', ['Tir secondaire', 'Secondary fire']], ['+duck', ['S’accroupir', 'Duck']], ['+jump', ['Sauter', 'Jump']], ['drop', ['Lâcher l’arme', 'Drop weapon']], ['lastinv', ['Dernière arme', 'Last weapon used']], ['radio', ['Radio', 'Radio message']], ['+use', ['Utiliser', 'Use']]]),
      yes('cl_scoreboard_survivors_always_on', 'Survivants à chaque manche', 'Always show survivors'),
      yes('cl_obs_interp_enable', 'Transitions de caméra fluides', 'Smooth camera'),
      slide('cl_obs_interp_speed', 'Vitesse des transitions', 'Smooth camera speed', 0.25, 2.5, 0.05),
    ] },
    { id: 'item', label: ['Objets', 'Item'], rows: [
      pick('cl_silencer_mode', 'Retirer le silencieux', 'Detach silencer', [['1', ['Tir secondaire', 'Secondary fire']], ['0', ['Désactivé', 'Disabled']]]),
      pick('viewmodel_presetpos', 'Position de l’arme', 'Viewmodel position', [['1', ['Bureau', 'Desktop']], ['2', ['Classique', 'Classic']]]),
      slide('viewmodel_fov', 'Champ de vision de l’arme', 'Viewmodel FOV', 60, 68, 1, { console: true }),
      slide('viewmodel_offset_x', 'Décalage X', 'Offset X', -2, 2.5, 0.5, { console: true }),
      slide('viewmodel_offset_y', 'Décalage Y', 'Offset Y', -2, 2, 0.5, { console: true }),
      slide('viewmodel_offset_z', 'Décalage Z', 'Offset Z', -2, 2, 0.5, { console: true }),
      pick('cl_prefer_lefthanded', 'Main préférée', 'Preferred hand', [['0', ['Droite', 'Right']], ['1', ['Gauche', 'Left']]]),
      pick('r_drawtracers_firstperson', 'Traçantes en vue subjective', 'First person tracers', ON_OFF),
      yes('cl_showloadout', 'Toujours afficher l’inventaire', 'Always show inventory'),
      yes('cl_use_opens_buy_menu', 'Utiliser ouvre le menu d’achat', 'Use key opens buy menu'),
      pick('cl_buywheel_nonumberpurchasing', 'Touches numériques à l’achat', 'Buy menu number keys', [['0', ['Achètent les objets', 'Buy items']], ['1', ['Ignorées', 'Ignored']]]),
      pick('cl_buywheel_donate_key', 'Touche pour donner une arme', 'Buy menu donation key', [['0', ['Ctrl gauche', 'Left Ctrl']], ['1', ['Alt gauche', 'Left Alt']], ['2', ['Maj gauche', 'Left Shift']]]),
      yes('cl_quickinventory_lastinv', 'Menu radial : dernière arme', 'Radial menu: last weapon'),
    ] },
    { id: 'radar', label: ['Radar', 'Radar'], rows: [
      yes('cl_radar_always_centered', 'Centré sur le joueur', 'Centers the player'),
      yes('cl_radar_rotate', 'Rotation', 'Rotating'),
      yes('cl_hud_radar_map_additive', 'Transparence de la carte', 'Blend map with background'),
      yes('cl_hud_radar_blur_background', 'Flouter l’arrière-plan', 'Blur background'),
      slide('cl_hud_radar_background_alpha', 'Opacité de l’arrière-plan', 'Background opacity', 0, 1, 0.01),
      slide('cl_hud_radar_scale', 'Taille du radar', 'Radar HUD size', 0.8, 1.3, 0.01),
      slide('cl_radar_scale', 'Zoom de la carte', 'Map zoom', 0.25, 1, 0.01),
      slide('cl_radar_scale_alternate', 'Zoom alternatif', 'Alternate zoom', 0.25, 1, 0.01),
      slide('cl_radar_icon_scale_min', 'Taille des icônes', 'Icon size', 0.4, 1.25, 0.05, { console: true }),
      yes('cl_radar_square_with_scoreboard', 'Carré avec le tableau des scores', 'Square with scoreboard'),
      yes('cl_radar_square_always', 'Toujours carré', 'Always square'),
      yes('cl_radar_scale_dynamic', 'Zoom dynamique', 'Dynamic zoom'),
    ] },
    { id: 'prediction', label: ['Prédiction', 'Prediction'], rows: [
      yes('cl_predict_body_shot_fx', 'Tirs au corps', 'Body shots'),
      yes('cl_predict_head_shot_fx', 'Tirs à la tête', 'Head shots'),
      yes('cl_predict_kill_ragdolls', 'Morts', 'Kill ragdolls'),
    ] },
    { id: 'telemetry', label: ['Télémétrie', 'Telemetry'], rows: [
      pick('cl_hud_telemetry_frametime_show', 'IPS et temps d’image', 'Frame time and FPS', SHOW),
      slide('cl_hud_telemetry_frametime_poor', 'Seuil du temps d’image (ms)', 'Frame time threshold (ms)', 1, 100, 0.1),
      pick('cl_hud_telemetry_ping_show', 'Ping', 'Ping', SHOW),
      slide('cl_hud_telemetry_ping_poor', 'Seuil du ping (ms)', 'Ping threshold (ms)', 5, 200, 1, { console: true }),
      pick('cl_hud_telemetry_net_misdelivery_show', 'Pertes réseau', 'Network misdelivery', SHOW),
      slide('cl_hud_telemetry_net_misdelivery_poor', 'Seuil des pertes (%)', 'Misdelivery threshold (%)', 0, 2, 0.1),
      pick('cl_hud_telemetry_net_quality_graph_show', 'Graphique réseau', 'Network quality graph', SHOW),
      pick('cl_hud_telemetry_net_detailed', 'Détail réseau', 'Network quality details', SHOW),
    ] },
  ] },

  { id: 'keyboard', label: ['Clavier / Souris', 'Keyboard / Mouse'], sections: [
    { id: 'mouse', label: ['Souris', 'Mouse'], rows: [
      pick('option_duck_method', 'Mode accroupi', 'Duck mode', HOLD_TOGGLE),
      pick('option_speed_method', 'Mode marche', 'Walk mode', HOLD_TOGGLE),
      pick('cl_weapon_stealth_reload_toggle', 'Rechargement discret', 'Stealth reload mode', HOLD_TOGGLE),
      pick('cl_debounce_zoom', 'Zoom en maintenant la touche', 'Hold to repeat zoom', [['0', ['Répété', 'Repeat enabled']], ['1', ['Non répété', 'Repeat disabled']]]),
      slide('sensitivity', 'Sensibilité', 'Mouse sensitivity', 0.1, 8, 0.01),
      slide('zoom_sensitivity_ratio', 'Sensibilité de la lunette', 'Zoom sensitivity multiplier', 0.01, 3, 0.01),
    ] },
    { id: 'movement', label: ['Déplacement', 'Movement'], rows: [
      bind('+forward', 'Avancer', 'Move forward'), bind('+back', 'Reculer', 'Move backward'),
      bind('+left', 'Gauche', 'Move left'), bind('+right', 'Droite', 'Move right'),
      bind('+sprint', 'Marcher', 'Walk'), bind('+duck', 'S’accroupir', 'Duck'), bind('+jump', 'Sauter', 'Jump'),
    ] },
    { id: 'weapons', label: ['Armes', 'Weapons'], rows: [
      bind('+use', 'Utiliser', 'Use'), bind('+attack', 'Tirer', 'Fire'), bind('+attack2', 'Tir secondaire', 'Secondary fire'),
      bind('+reload', 'Recharger', 'Reload'), bind('+quickinv', 'Menu radial des armes', 'Radial weapon menu'),
      bind('invprev', 'Arme précédente', 'Previous weapon'), bind('invnext', 'Arme suivante', 'Next weapon'),
      bind('lastinv', 'Dernière arme utilisée', 'Last weapon used'), bind('drop', 'Lâcher l’arme', 'Drop weapon'),
      bind('+lookatweapon', 'Inspecter l’arme', 'Inspect weapon'), bind('switchhands', 'Changer de main', 'Switch hands'),
      bind('buymenu', 'Menu d’achat', 'Buy menu'), bind('autobuy', 'Achat automatique', 'Autobuy'), bind('rebuy', 'Racheter', 'Rebuy'),
      bind('slot1', 'Arme principale', 'Primary weapon'), bind('slot2', 'Arme secondaire', 'Secondary weapon'),
      bind('slot3', 'Couteau', 'Melee weapon'), bind('+fastswitch', 'Couteau rapide (maintenir)', 'Quick knife (hold)'),
      bind('slot4', 'Parcourir les grenades', 'Cycle grenades'), bind('slot5', 'Bombe', 'Explosives'),
      bind('slot6', 'Grenade HE', 'HE grenade'), bind('slot7', 'Flash', 'Flashbang'), bind('slot8', 'Fumigène', 'Smoke'),
      bind('slot9', 'Leurre', 'Decoy'), bind('slot10', 'Molotov / incendiaire', 'Molotov / incendiary'),
      bind('slot11', 'Zeus x27', 'Zeus x27'), bind('slot12', 'Seringue', 'Healthshot'), bind('slot13', 'Objets utilitaires', 'Utility items'), bind('+spray_menu', 'Graffiti', 'Graffiti'),
    ] },
    { id: 'interface', label: ['Interface', 'UI'], rows: [
      bind('+showscores', 'Tableau des scores', 'Scoreboard'), bind('+cl_show_team_equipment', 'Équipement de l’équipe', 'Team equipment'),
      bind('show_loadout_toggle', 'Afficher l’inventaire', 'Toggle inventory'),
      bind('toggleradarscale', 'Zoom du radar', 'Toggle radar zoom'), bind('callvote', 'Lancer un vote', 'Call vote'),
      bind('vote option1', 'Voter oui', 'Vote yes'), bind('vote option2', 'Voter non', 'Vote no'),
      bind('teammenu', 'Choisir une équipe', 'Choose team'), bind('toggleconsole', 'Console', 'Toggle console'),
    ] },
    { id: 'comms', label: ['Communication', 'Communication'], rows: [
      bind('player_ping', 'Marqueur', 'Player ping'), bind('+voicerecord', 'Parler', 'Use microphone'),
      bind('messagemode2', 'Message à l’équipe', 'Team message'), bind('messagemode', 'Message à tous', 'Chat message'),
      bind('radio', 'Radio', 'Radio message'), bind('radio1', 'Radio : ordres', 'Radio: commands'), bind('radio2', 'Radio : standard', 'Radio: standard'), bind('radio3', 'Radio : rapports', 'Radio: reports'),
      bind('+radialradio', 'Roue de dialogue 1', 'Chat wheel 1'), bind('+radialradio2', 'Roue de dialogue 2', 'Chat wheel 2'), bind('+radialradio3', 'Roue de dialogue 3', 'Chat wheel 3'),
      bind('voice_toggle_open_mic', 'Micro ouvert / appuyer pour parler', 'Open mic / push to talk'), bind('clutch_mode_toggle', 'Couper le chat temporairement', 'Mute incoming chat'),
    ] },
    { id: 'custom', label: ['Personnalisé', 'Custom'], rows: [{ type: 'custom' }] },
  ] },

  { id: 'crosshair', label: ['Viseur', 'Crosshair'], sections: [
    { id: 'style', label: ['Style', 'Style'], rows: [
      { type: 'preview' },
      pick('cl_crosshairstyle', 'Style', 'Style', [['4', ['Croix statique', 'Static cross']], ['3', ['Cercle statique', 'Static circle']], ['8', ['Carré statique', 'Static square']], ['6', ['Point seul', 'Dot only']], ['9', ['Quadrants statiques', 'Static quadrant']], ['0', ['Croix dynamique', 'Dynamic cross']], ['1', ['Cercle dynamique', 'Dynamic circle']], ['2', ['Croix dynamique (classique)', 'Dynamic cross (classic)']], ['5', ['Croix dynamique (hybride)', 'Dynamic cross (legacy)']], ['7', ['Quadrants dynamiques', 'Dynamic quadrant']]]),
      { type: 'color', keys: ['cl_crosshaircolor_r', 'cl_crosshaircolor_g', 'cl_crosshaircolor_b'], label: ['Couleur', 'Color'] },
      slide('cl_crosshaircolor_a', 'Opacité', 'Opacity', 0, 255, 1),
      pick('cl_crosshair_drawoutline', 'Contour', 'Outline', [['0', ['Aucun', 'None']], ['2', ['Demi-contour', 'Half']], ['1', ['Complet', 'Full']]]),
      { type: 'color', keys: ['cl_crosshairoutline_r', 'cl_crosshairoutline_g', 'cl_crosshairoutline_b'], label: ['Couleur du contour', 'Outline color'], when: s => s.cl_crosshair_drawoutline !== '0' },
      slide('cl_crosshair_thickness', 'Épaisseur', 'Thickness', 0, 32, 1),
      yes('cl_crosshairdot', 'Point central', 'Center dot'),
      slide('cl_crosshair_length', 'Longueur', 'Length', 0, 64, 1),
      slide('cl_crosshair_gap', 'Écart', 'Gap', -10, 64, 1),
      slide('cl_crosshair_dynamic_spread_limit', 'Limite d’écartement', 'Dynamic spread limit', 0, 255, 1, { when: s => ['0', '1', '2', '5', '7'].includes(s.cl_crosshairstyle) }),
      slide('cl_crosshair_dynamic_splitdist', 'Distance de séparation', 'Split distance', 0, 127, 1, { when: s => s.cl_crosshairstyle === '2' }),
      slide('cl_crosshair_dynamic_splitalpha_innermod', 'Opacité intérieure', 'Inner split alpha', 0, 1, 0.01, { when: s => s.cl_crosshairstyle === '2' }),
      slide('cl_crosshair_dynamic_splitalpha_outermod', 'Opacité extérieure', 'Outer split alpha', 0.3, 1, 0.01, { when: s => s.cl_crosshairstyle === '2' }),
      slide('cl_crosshair_dynamic_maxdist_splitratio', 'Taille des segments', 'Split size ratio', 0, 1, 0.01, { when: s => ['2', '7', '9'].includes(s.cl_crosshairstyle) }),
      yes('cl_crosshair_t', 'Style T', 'T style'),
      yes('cl_crosshair_recoil', 'Suivre le recul', 'Follow recoil'),
      yes('cl_ironsight_usecrosshaircolor', 'Couleur du viseur sur AUG / SG', 'Crosshair color on AUG / SG'),
      slide('cl_ironsight_dot_scale', 'Taille du point AUG / SG', 'AUG / SG dot scale', 0.1, 2, 0.05),
    ] },
    { id: 'settings', label: ['Réglages', 'Settings'], rows: [
      pick('cl_crosshair_friendly_warning', 'Alerte de tir allié', 'Friendly fire warning', [['0', ['Jamais', 'Always off']], ['1', ['Toujours', 'Always on']]]),
      pick('cl_show_observer_crosshair', 'Viseur des joueurs observés', 'Show player crosshairs', [['0', ['Non', 'No']], ['1', ['Contacts et groupe', 'Friends and party']], ['2', ['Tout le monde', 'Everyone']]]),
      pick('cl_observed_bot_crosshair', 'Viseur en observant un bot', 'Crosshair on bots', [['0', ['Toujours', 'Always']], ['1', ['Si je peux le contrôler', 'When I can take over']], ['2', ['Jamais', 'Never']]]),
    ] },
    { id: 'grenade', label: ['Grenades', 'Grenade line-up'], rows: [
      yes('cl_grenadecrosshair_keepusercrosshair', 'Garder le viseur normal', 'Keep standard crosshair'),
      ...[['flash', 'Flash', 'Flashbangs'], ['explosive', 'HE', 'HE grenades'], ['fire', 'Molotov / incendiaire', 'Molotov / incendiary'], ['smoke', 'Fumigène', 'Smoke grenades'], ['decoy', 'Leurre', 'Decoy grenades']]
        .map(([k, fr, en]) => slide('cl_grenadecrosshairdelay_' + k, fr, en, 0, 5, 0.1, { toggle: 'cl_grenadecrosshair_' + k, unit: 's' })),
    ] },
    { id: 'sniper', label: ['Snipers', 'Sniper sights'], rows: [
      yes('cl_sniper_delay_unscope', 'Retarder la sortie de lunette', 'Delay unscope after firing'),
      yes('cl_sniper_show_inaccuracy', 'Afficher l’imprécision', 'Show inaccuracy'),
      yes('cl_sniper_auto_rezoom', 'Remettre la lunette après un tir', 'Auto re-zoom after shot'),
      slide('cl_crosshair_sniper_width', 'Épaisseur du réticule', 'Sniper crosshair thickness', 1, 6, 1),
    ] },
  ] },
];

// ---------- Practice ----------

const num = (key, fr, en, min, max, step, extra) => slide(key, fr, en, min, max, step, extra);
const MOVEMENT_ROWS = [
  yes('sv_autobunnyhopping', 'Saut automatique', 'Auto bunny hop'),
  yes('sv_enablebunnyhopping', 'Vitesse de saut illimitée', 'Uncapped jump speed'),
  num('sv_airaccelerate', 'Accélération en l’air', 'Air acceleration', 1, 1000, 1),
  num('sv_accelerate', 'Accélération au sol', 'Ground acceleration', 1, 20, 0.1),
  num('sv_maxvelocity', 'Vitesse maximale', 'Max velocity', 1000, 10000, 100),
  num('sv_gravity', 'Gravité', 'Gravity', 100, 1200, 10),
  num('sv_staminajumpcost', 'Fatigue au saut', 'Jump stamina cost', 0, 0.2, 0.01),
  num('sv_staminalandcost', 'Fatigue à l’atterrissage', 'Landing stamina cost', 0, 0.2, 0.01),
  num('sv_falldamage_scale', 'Dégâts de chute', 'Fall damage', 0, 1, 0.1),
];
export const PRACTICE_ROWS = [
  pick('sv_infinite_ammo', 'Munitions illimitées', 'Infinite ammo', [['0', ['Non', 'No']], ['1', ['Oui, sans recharger', 'Yes, no reload']], ['2', ['Oui, avec rechargement', 'Yes, with reload']]]),
  num('ammo_grenade_limit_total', 'Grenades max.', 'Max grenades', 1, 6, 1),
  yes('sv_grenade_trajectory_prac_pipreview', 'Aperçu de l’impact des grenades', 'Grenade landing preview'),
  num('sv_grenade_trajectory_prac_trailtime', 'Durée de la trajectoire (s)', 'Trajectory duration (s)', 0, 8, 1),
  pick('sv_showimpacts', 'Impacts de balles', 'Bullet impacts', [['0', ['Non', 'No']], ['1', ['Client et serveur', 'Client and server']], ['2', ['Client', 'Client']], ['3', ['Serveur', 'Server']]]),
  num('sv_showimpacts_time', 'Durée des impacts (s)', 'Impact duration (s)', 1, 10, 1),
  yes('bot_dont_shoot', 'Bots inoffensifs', 'Bots don’t shoot'),
  yes('bot_stop', 'Bots immobiles', 'Bots stand still'),
];
// The four files are independent: each one sets every movement value, so no mode leaks into the next.
export const MODES = [
  { id: 'practice', file: 'practice.cfg', label: ['Practice', 'Practice'], rows: PRACTICE_ROWS,
    base: { sv_infinite_ammo: '1', ammo_grenade_limit_total: '5', sv_grenade_trajectory_prac_pipreview: '1', sv_grenade_trajectory_prac_trailtime: '8', sv_showimpacts: '1', sv_showimpacts_time: '10', bot_dont_shoot: '1', bot_stop: '1' } },
  { id: 'bhop', file: 'practice_bhop.cfg', label: ['Bunny hop', 'Bunny hop'], rows: MOVEMENT_ROWS,
    base: { sv_autobunnyhopping: '1', sv_enablebunnyhopping: '1', sv_airaccelerate: '1000', sv_accelerate: '5.5', sv_maxvelocity: '3500', sv_gravity: '800', sv_staminajumpcost: '0', sv_staminalandcost: '0', sv_falldamage_scale: '0' } },
  { id: 'surf', file: 'practice_surf.cfg', label: ['Surf', 'Surf'], rows: MOVEMENT_ROWS,
    base: { sv_autobunnyhopping: '1', sv_enablebunnyhopping: '1', sv_airaccelerate: '150', sv_accelerate: '10', sv_maxvelocity: '3500', sv_gravity: '800', sv_staminajumpcost: '0', sv_staminalandcost: '0', sv_falldamage_scale: '0' } },
  { id: 'kz', file: 'practice_kz.cfg', label: ['KZ', 'KZ'], rows: MOVEMENT_ROWS,
    base: { sv_autobunnyhopping: '0', sv_enablebunnyhopping: '1', sv_airaccelerate: '100', sv_accelerate: '6.5', sv_maxvelocity: '3500', sv_gravity: '800', sv_staminajumpcost: '0', sv_staminalandcost: '0', sv_falldamage_scale: '0' } },
];
export const MOVEMENT_KEYS = MOVEMENT_ROWS.map(r => r.key);
// Same rules in every mode: long rounds, free buy, no auto-balance.
export const PRACTICE_COMMON = {
  mp_freezetime: '0', mp_roundtime: '60', mp_roundtime_defuse: '60', mp_roundtime_hostage: '60',
  mp_ignore_round_win_conditions: '1', mp_limitteams: '0', mp_autoteambalance: '0', mp_autokick: '0',
  mp_buy_anywhere: '1', mp_buytime: '9999', mp_maxmoney: '60000', mp_startmoney: '60000',
  mp_respawn_on_death_ct: '1', mp_respawn_on_death_t: '1', bot_quota: '0',
};
export const PRACTICE_BINDS = [
  { id: 'noclip', command: 'noclip', key: 'scancode62', label: ['Voler (noclip)', 'Noclip'] },
  { id: 'rethrow', command: 'sv_rethrow_last_grenade', key: 'scancode63', label: ['Relancer la dernière grenade', 'Rethrow last grenade'] },
  { id: 'bot', command: 'bot_add;bot_place', key: 'scancode64', label: ['Placer un bot devant soi', 'Place a bot'] },
  { id: 'kick', command: 'bot_kick', key: '', label: ['Retirer les bots', 'Remove bots'] },
  { id: 'god', command: 'god', key: 'scancode65', label: ['Invincible (on / off)', 'God mode (toggle)'] },
  { id: 'restart', command: 'mp_restartgame 1', key: '', label: ['Recommencer la manche', 'Restart round'] },
];

export const rows = () => TABS.flatMap(t => t.sections.flatMap(s => s.rows));
/** Every convar a row reads or writes. */
export function rowKeys(row) {
  if (row.type === 'voice') return ['voice_modenable', 'voice_vox'];
  if (row.keys) return row.keys;
  return [row.key, row.toggle].filter(Boolean);
}
export const SETTING_KEYS = [...new Set(rows().flatMap(rowKeys))];
export const VIDEO_KEYS = [...new Set([
  'setting.fullscreen', 'setting.nowindowborder', 'setting.defaultres', 'setting.defaultresheight',
  'setting.msaa_samples', 'setting.r_csgo_cmaa_enable', ...rows().map(r => r.video).filter(Boolean),
])];
export const MENU_COMMANDS = new Set(rows().filter(r => r.type === 'bind').map(r => r.command));
