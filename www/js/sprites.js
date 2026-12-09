// VOIDRUN - Procedural Pixel Art Sprites (Skin Palettes, Obstacles & Coins)

window.VoidRun = window.VoidRun || {};

window.VoidRun.Sprites = (function () {
  var BASE_PALETTE = {
    ".": null,
    o: "#121524",
    s: "#9aa6c4",
    l: "#dce5f7",
    d: "#57617d",
    v: "#181d2e",
    e: "#ffd166",
    r: "#e04838",
    c: "#ff8c2b",
    b: "#6b4226",
    g: "#f2b632",
    w: "#eef4ff",
    k: "#2a2f42",
    m: "#6f7a96",
    h: "#c8d4eb",
    x: "#b53636",
    t: "#593822",
    i: "#3e465c",
    f: "#ff6b1a",
    y: "#ffd166",
    p: "#fff5cc",
    u: "#4c2a59",
    z: "#78448a",
    n: "#ff3b3b",
    // Power-up colors
    a: "#4cc9f0", // cyan hourglass/time
    q: "#52d681", // emerald 2x potion
    // Princess colors
    j: "#ff75b5", // royal pink gown
    K: "#ffd6a5", // skin tone
    U: "#e03e84", // gown shadow
  };

  function shadeHex(hex, delta) {
    if (!hex || hex.charAt(0) !== "#" || hex.length !== 7) return hex;
    var r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + delta));
    var g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + delta));
    var b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + delta));
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // 2x HD Pixel-Art Baker (Scale2x / EPX Diagonal Curve Smoothing + Sub-Pixel Rim-Light & Shadow Bevel!)
  // Doubles every sprite resolution (16x16 -> 32x32, 32x32 -> 64x64) while preserving exact logical hitbox dimensions.
  function bakeSprite(rows, overrides) {
    var height = rows.length;
    var width = rows[0].length;
    var scale = 2;
    var canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    canvas.logicalW = width;
    canvas.logicalH = height;
    var ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    function getCol(x, y) {
      if (y < 0 || y >= height || x < 0 || x >= width) return null;
      var ch = rows[y][x];
      if (!ch || ch === ".") return null;
      return overrides && ch in overrides ? overrides[ch] : BASE_PALETTE[ch];
    }

    var outlineCol = (overrides && "o" in overrides) ? overrides.o : BASE_PALETTE.o;

    for (var y = 0; y < height; y++) {
      for (var x = 0; x < width; x++) {
        var C = getCol(x, y);
        var N = getCol(x, y - 1);
        var S = getCol(x, y + 1);
        var W = getCol(x - 1, y);
        var E = getCol(x + 1, y);

        // True EPX / Scale2x diagonal smoothing for crisp 2x pixel curves
        var tl = (W && W === N && W !== S && N !== E) ? W : C;
        var tr = (N && N === E && N !== W && E !== S) ? E : C;
        var bl = (W && W === S && W !== N && S !== E) ? W : C;
        var br = (S && S === E && S !== W && E !== N) ? E : C;

        // Subtle sub-pixel specular top-left rim-light & bottom-right depth shading on non-outline pixels
        if (C && C !== outlineCol) {
          if (tl === C && (!N || N === outlineCol || !W || W === outlineCol)) {
            tl = shadeHex(C, 22);
          }
          if (br === C && (!S || S === outlineCol || !E || E === outlineCol)) {
            br = shadeHex(C, -20);
          }
        }

        var dx = x * 2;
        var dy = y * 2;
        if (tl) { ctx.fillStyle = tl; ctx.fillRect(dx, dy, 1, 1); }
        if (tr) { ctx.fillStyle = tr; ctx.fillRect(dx + 1, dy, 1, 1); }
        if (bl) { ctx.fillStyle = bl; ctx.fillRect(dx, dy + 1, 1, 1); }
        if (br) { ctx.fillStyle = br; ctx.fillRect(dx + 1, dy + 1, 1, 1); }
      }
    }
    return canvas;
  }

  var KNIGHT_RUN_0 = [
    "....rrr.........",
    "...rccro........",
    "....ooollloo....",
    "...oolllllsoo...",
    "...olsvveesdo...",
    "...ossvveesdo...",
    "....oodddddo....",
    "..rroossssoo..w.",
    ".rroodgllgso.wo.",
    ".ro.odgllgsgwo..",
    "....oodssdoo....",
    "....oobbboo.....",
    "...oodo..odo....",
    "..oobo....obo...",
    "..ooo.....ooo...",
    "................",
  ];

  var KNIGHT_RUN_1 = [
    "................",
    "...rrr..........",
    "..rccro.........",
    "....ooollloo....",
    "...oolllllsoo...",
    "...olsvveesdo...",
    "...ossvveesdo...",
    "..rroodddddo..w.",
    ".rroossssoo..wo.",
    "..roodgllgsgwo..",
    "....odgllgso....",
    "....oobbboo.....",
    "....oodoodo.....",
    "....ooboobo.....",
    "....ooo.ooo.....",
    "................",
  ];

  var KNIGHT_RUN_2 = [
    "....rrr.........",
    "...rccro........",
    "....ooollloo....",
    "...oolllllsoo...",
    "...olsvveesdo...",
    "...ossvveesdo...",
    "....oodddddo..w.",
    ".rrroossssoo.wo.",
    "rro.odgllgsgwo..",
    "....odgllgso....",
    "....oodssdoo....",
    "....oobbboo.....",
    "....odo..odo....",
    "...oobo...obo...",
    "...ooo....ooo...",
    "................",
  ];

  var KNIGHT_RUN_3 = [
    "................",
    "....rrr.........",
    "...rccro........",
    "....ooollloo....",
    "...oolllllsoo...",
    "...olsvveesdo...",
    "...ossvveesdo...",
    "..rroodddddo....",
    ".rroossssoo...w.",
    "..roodgllgso.wo.",
    "....odgllgsgwo..",
    "....oobbboo.....",
    "....oodoodo.....",
    ".....ooboobo....",
    ".....ooo.ooo....",
    "................",
  ];

  var KNIGHT_JUMP = [
    ".....rrr......w.",
    "....rccro....wo.",
    "....ooollloo.wo.",
    "...oolllllsoowo.",
    "...olsvveesdgo..",
    "...ossvveesdo...",
    "..rroodddddo....",
    ".rroossssoo.....",
    ".ro.odgllgso....",
    "r...odgllgso....",
    "....oobbboo.....",
    "...oodo..odo....",
    "...oobo..obo....",
    "...ooo...ooo....",
    "................",
    "................",
  ];

  var KNIGHT_FALL = [
    "...rcr..........",
    "..rrro..........",
    "....ooollloo....",
    "...oolllllsoo...",
    "...olsvveesdo...",
    "...ossvveesdo...",
    ".r..oodddddo....",
    ".rroossssoo..w..",
    "..roodgllgso.wo.",
    "....odgllgsgwo..",
    "....oodssdoo....",
    "....oobbboo.....",
    "....odo..odo....",
    "....obo..obo....",
    "....ooo..ooo....",
    "................",
  ];

  // Low armored crouch / slide (tucked below high bats)
  var KNIGHT_DUCK_0 = [
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "....rrr.........",
    "..rrccroollloo..",
    ".rrooollllllsoo.",
    ".ro.olsvveesdo..",
    "....odgllgsgwww.",
    "...oodgllgsooo..",
    "..oobbsssbbbo...",
    "..ooooooooooo...",
    "................",
    "................",
  ];

  var KNIGHT_DUCK_1 = [
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    ".....rrr........",
    "...rccroollloo..",
    "..rooollllllsoo.",
    ".r..olsvveesdo..",
    "....odgllgsgwww.",
    "...oodgllgsooo..",
    "...oobbsssbbbo..",
    "...ooooooooooo..",
    "................",
    "................",
  ];

  var SPIKE_GRID = [
    ".....oo.....",
    ".....hx.....",
    "....ohmo....",
    "....ohmo....",
    "...ohmmko...",
    "...ohmmko...",
    "..ohmmmko...",
    "..ohmmmko...",
    ".ohmmmmkko..",
    ".ohmmmmkko..",
    "okkkkkkkkkko",
    "oooooooooooo",
  ];

  var TORCH_0 = [
    "...ff...",
    "..fyyf..",
    ".fyppy..",
    "..fyyf..",
    "...ff...",
    "..iiii..",
    ".ikkkki.",
    "..iiii..",
    "...tt...",
    "...tt...",
    "...tt...",
    "..itti..",
    "...tt...",
    "...tt...",
    "........",
    "........",
  ];

  var TORCH_1 = [
    "..ff....",
    "..fyyf..",
    "..yppyf.",
    "..fyyf..",
    "...ff...",
    "..iiii..",
    ".ikkkki.",
    "..iiii..",
    "...tt...",
    "...tt...",
    "...tt...",
    "..itti..",
    "...tt...",
    "...tt...",
    "........",
    "........",
  ];

  var TORCH_2 = [
    "....ff..",
    "..fyyf..",
    ".fyypy..",
    "..fyyf..",
    "...ff...",
    "..iiii..",
    ".ikkkki.",
    "..iiii..",
    "...tt...",
    "...tt...",
    "...tt...",
    "..itti..",
    "...tt...",
    "...tt...",
    "........",
    "........",
  ];

  var BAT_0 = [
    ".oo........oo.",
    "ouzo.o..o.ozuo",
    "ouuzoouuoouzuo",
    ".ouuoonnoouuo.",
    "..ooouuuuoou..",
    "....ouuuuo....",
    ".....o..o.....",
    "..............",
    "..............",
    "..............",
  ];

  var BAT_1 = [
    "..............",
    ".....o..o.....",
    "....oouuoo....",
    "...ooonnooo...",
    "..ouuouuoouo..",
    ".ouzuouuouzou.",
    "ouzo.oooo.ozuo",
    ".oo........oo.",
    "..............",
    "..............",
  ];

  // Spinning Gold Coin (8x8)
  var COIN_0 = [
    "..oooo..",
    ".ogppgo.",
    "ogpyygbo",
    "ogpyygbo",
    "ogyyygbo",
    "ogygggbo",
    ".ogggbo.",
    "..oooo..",
  ];

  var COIN_1 = [
    "...oo...",
    "..oggo..",
    ".ogpygo.",
    ".ogpygo.",
    ".ogyggo.",
    ".ogyggo.",
    "..ogbo..",
    "...oo...",
  ];

  // Power-Up: Magnet (10x10)
  var PU_MAGNET = [
    ".oo....oo.",
    "ollo..ollo",
    "ollo..ollo",
    "orro..orro",
    "orro..orro",
    "oroo..ooro",
    "orroooorro",
    ".orrrrrro.",
    "..oooooo..",
    "..........",
  ];

  // Power-Up: 2x Score Potion (10x10)
  var PU_DOUBLE = [
    "...oooo...",
    "...otto...",
    "....oo....",
    "..ooqqoo..",
    ".oqqppqqo.",
    ".oqqqqqqo.",
    ".oqqygqqo.",
    ".oqqqqqqo.",
    "..oooooo..",
    "..........",
  ];

  // Power-Up: Soul Hourglass / Slow Time (10x10)
  var PU_SLOW = [
    ".oooooooo.",
    ".oggggggo.",
    "..oaaaao..",
    "...oapo...",
    "....oo....",
    "...oapo...",
    "..oaaaao..",
    ".oggggggo.",
    ".oooooooo.",
    "..........",
  ];

  // Power-Up: Cursed Void Chest / Dark 3x Mode (10x10)
  var PU_DARK = [
    ".oooooooo.",
    "ouuuzzzuuo",
    "ouuzppzuuo",
    "oggggggggo",
    "ouuugguuuo",
    "ouuzzzzuuo",
    "ouuuuuuuuo",
    "oguuuuuugo",
    ".oooooooo.",
    "..........",
  ];

  // Mini-Boss: Dungeon Dragon (24x20) - 2 Wing Flap Frames
  var DRAGON_0 = [
    "..............oooo......",
    "............oorrrroo....",
    "..........oorrccccrro...",
    ".........orrccrrrrrro...",
    "....oo..orrrrrooooo.....",
    "...oroo.orrrooo.........",
    "..orrrorrrrooddo........",
    ".oorrrrrrrrrdddooo......",
    "oonnrrrrrrroodddroo.....",
    "ooorryrrrrroodddrro.....",
    "..oorrrrrrroooooooo.....",
    "...oowwwrro..oorro......",
    "....ooooroo...orro......",
    ".......ooo....ooo.......",
    "........................",
    "........................",
  ];

  var DRAGON_1 = [
    "........................",
    "........................",
    "....oo..................",
    "...oroo.................",
    "..orrrorrrro............",
    ".oorrrrrrrrrdooo........",
    "oonnrrrrrrroodddroo.....",
    "ooorryrrrrroodddrro.....",
    "..oorrrrrrroooooooo.....",
    "...oowwwrro.oorrrroo....",
    "....ooooroo..orcccrro...",
    ".......ooo....orrrccro..",
    "...............oorrrro..",
    ".................oooo...",
    "........................",
    "........................",
  ];

  // Dragon Fireball (12x8) - 2 Animated Frames
  var FIREBALL_0 = [
    "..ooo.......",
    ".offfooo....",
    "ofyyppffoo..",
    "ofpyppffffo.",
    "ofyyppffoo..",
    ".offfooo....",
    "..ooo.......",
    "............",
  ];

  var FIREBALL_1 = [
    "..ooo.......",
    ".offffoo....",
    "ofypppfffoo.",
    "ofpyppfffffo",
    "ofypppfffoo.",
    ".offffoo....",
    "..ooo.......",
    "............",
  ];

  // Treasure Chest (14x12) - Boss Survival Reward
  var CHEST_GRID = [
    "..oooooooooo..",
    ".obbbggggbbbo.",
    "obbbbggggbbbbo",
    "oggggggggggggo",
    "obbbggppggbbbo",
    "obbbggppggbbbo",
    "obbbggggggbbbo",
    "obbbbbbbbbbbbo",
    "ogbbbbbbbbbbgo",
    ".oooooooooooo.",
    "..............",
    "..............",
  ];

  // Royal Princess (14x16) - 2 Waving Frames at the Dark Tower Peak
  var PRINCESS_0 = [
    "....g.g.g.....",
    "....ggggg.....",
    "...oyyyyyo....",
    "..oyyKKKyyo...",
    "..oyKoKoKyo...",
    "..oyyKKKyyo...",
    "...ooyyyoo..K.",
    "....ojjjo..Ko.",
    "...ojjppjjo...",
    "...ojjjjjjo...",
    "..ojjUjjUjjo..",
    "..ojjUjjUjjo..",
    ".ojjjUjjUjjjo.",
    ".ojjUUjjUUjjo.",
    ".oooooooooooo.",
    "..............",
  ];

  var PRINCESS_1 = [
    "....g.g.g.....",
    "....ggggg.....",
    "...oyyyyyo....",
    "..oyyKKKyyo...",
    "..oyKoKoKyo...",
    "..oyyKKKyyo...",
    "...ooyyyoo....",
    "....ojjjo.KK..",
    "...ojjppjjo...",
    "...ojjjjjjo...",
    "..ojjUjjUjjo..",
    "..ojjUjjUjjo..",
    ".ojjjUjjUjjjo.",
    ".ojjUUjjUUjjo.",
    ".oooooooooooo.",
    "..............",
  ];

  // Mini-Boss 2: Lava Golem (24x16) - 2 Heavy Magma Frames
  var GOLEM_0 = [
    "......oooooooooooo......",
    "....ooddddddddddddood...",
    "...odddccddddddccdddo...",
    "..odddcyycddddcyycdddo..",
    "..oddddccddddddccddddo..",
    ".oodddddddddddddddddoo..",
    ".odddrrccddccddccrrrdo..",
    ".odddrrccyccccyccrrrdo..",
    ".oodddddrrccccrrddddoo..",
    "..ooddddddddddddddood...",
    "..oddddoooddddooodddo...",
    ".oddddo..oddddo..odddo..",
    ".odccdo..odccdo..odcco..",
    ".oddddo..oddddo..odddo..",
    "..oooo....oooo....ooo...",
    "........................",
  ];

  var GOLEM_1 = [
    "........................",
    "......oooooooooooo......",
    "....ooddddddddddddood...",
    "...odddccddddddccdddo...",
    "..odddcyycddddcyycdddo..",
    "..oddddccddddddccddddo..",
    ".oodddddrrccccrrddddoo..",
    ".odddrrccyccccyccrrrdo..",
    ".odddrrccddccddccrrrdo..",
    ".oodddddddddddddddddoo..",
    "..oddddoooddddooodddo...",
    ".odccdo..oddddo..odcco..",
    ".oddddo..odccdo..odddo..",
    "..oooo...oddddo...ooo...",
    "..........oooo..........",
    "........................",
  ];

  // Mini-Boss 3: Void Eye (24x16) - 2 Eldritch Tentacle Frames
  var VOIDEYE_0 = [
    "......oooooooooooo......",
    "....oouuuuzzzzuuuuoo....",
    "...ouuzzuuuuuuuuzzuuo...",
    "..ouuzuuooowwooouuzuuo..",
    "..ouzuoowwzzzzwwoouzuo..",
    ".oouzuowwzppzzwwoouzuoo.",
    ".ouuzuowwzppzzwwoouzuuo.",
    ".oouzuoowwzzzzwwoouzuoo.",
    "..ouuzuuooowwooouuzuuo..",
    "...ouuzzuuuuuuuuzzuuo...",
    "....oouuuuzzzzuuuuoo....",
    "...ouuo.ouuo.ouuo.ouuo..",
    "..ouzo..ouzo..ouzo..ouo.",
    "..ouo....ouo...ouo...oo.",
    "...o......o.....o.......",
    "........................",
  ];

  var VOIDEYE_1 = [
    "......oooooooooooo......",
    "....oouuuuzzzzuuuuoo....",
    "...ouuzzuuuuuuuuzzuuo...",
    "..ouuzuuooowwooouuzuuo..",
    "..ouzuoowwzzzzwwoouzuo..",
    ".oouzuowwzzppzwwoouzuoo.",
    ".ouuzuowwzzppzwwoouzuuo.",
    ".oouzuoowwzzzzwwoouzuoo.",
    "..ouuzuuooowwooouuzuuo..",
    "...ouuzzuuuuuuuuzzuuo...",
    "....oouuuuzzzzuuuuoo....",
    "....ouuo.ouuo.ouuo.ouuo.",
    "...ouzo..ouzo..ouzo..ouo",
    "....ouo...ouo...ouo...oo",
    ".....o.....o.....o......",
    "........................",
  ];

  // Mini-Boss 4: Frost Giant (24x16) - 2 Icy Titan Frames
  var FROSTGIANT_0 = [
    ".....oo..oooo..oo.......",
    "....oaaaoaaaaaoaao......",
    "...oawwaaaaaaaawwao.....",
    "..oaawwaaaaaaaawwaao....",
    "..oaaaaaoowwooaaaaao....",
    ".ooaaaawwoaaowwaaaaoo...",
    ".oaaaaaoowwooaaaaaaaao..",
    ".oaawwaaaaaaaaaawwaaao..",
    ".ooaaaaaaaaaaaaaaaaooo..",
    "..ooaaddaaaaaaaddaao....",
    "..oaaao.oaaaaao.oaaao...",
    ".oaaao..oaaaaao..oaaao..",
    ".owwao..owwwwao..owwao..",
    ".oaaao..oaaaaao..oaaao..",
    "..ooo....ooooo....ooo...",
    "........................",
  ];
  var FROSTGIANT_1 = [
    "........................",
    ".....oo..oooo..oo.......",
    "....oaaaoaaaaaoaao......",
    "...oawwaaaaaaaawwao.....",
    "..oaawwaaaaaaaawwaao....",
    "..oaaaaaoowwooaaaaao....",
    ".ooaaaawwoaaowwaaaaoo...",
    ".oaaaaaoowwooaaaaaaaao..",
    ".ooaawwaaaaaaaawwaaaoo..",
    "..ooaaddaaaaaaaddaao....",
    "..oaaao.oaaaaao.oaaao...",
    ".owwao..oaaaaao..owwao..",
    ".oaaao..owwwwao..oaaao..",
    "..ooo...oaaaaao...ooo...",
    ".........ooooo..........",
    "........................",
  ];

  // Mini-Boss 5: Shadow King (24x16) - 2 Crowned Ancient Sovereign Frames
  var SHADOWKING_0 = [
    ".....gg..gggg..gg.......",
    "....ogggoggggogggo......",
    "....oggggggggggggo......",
    "...oouuuuuuuuuuuuoo.....",
    "..ouuuuooyyyyoouuuuo....",
    "..ouuuoyyuuuyyouuuuo....",
    ".oouuuuooyyyyoouuuuoo...",
    ".ouuzzzuuuuuuuuzzzuuo...",
    ".ouuzzgguuuuuuggzzuuo...",
    ".oouuzggguuuugggzuuoo...",
    "..oouuuugggggguuuuoo....",
    "..ouuo.ouuuuuuo.ouuo....",
    ".ouzo..ouuzzzuo..ouzo...",
    ".ouo...ouuuuuuo...ouo...",
    "..o.....oo..oo.....o....",
    "........................",
  ];
  var SHADOWKING_1 = [
    "........................",
    ".....gg..gggg..gg.......",
    "....ogggoggggogggo......",
    "....oggggggggggggo......",
    "...oouuuuuuuuuuuuoo.....",
    "..ouuuuooyyyyoouuuuo....",
    ".oouuuoyyuuuyyouuuuoo...",
    ".ouuzzzuoyyyyouzzzuuo...",
    ".ouuzzgguuuuuuggzzuuo...",
    ".oouuzggguuuugggzuuoo...",
    "..oouuuugggggguuuuoo....",
    "...ouuo.ouuuuo.ouuo.....",
    "..ouzo..ouzzuo..ouzo....",
    "..ouo...ouuuuo...ouo....",
    "...o.....oooo.....o.....",
    "........................",
  ];

  // Reflectable Golden Counter Orb (10x10)
  var ORB_GOLD = [
    "..oooooo..",
    ".oggggggo.",
    "oggyyygggo",
    "ogywwwyggo",
    "ogywwwyggo",
    "oggyyygggo",
    ".oggggggo.",
    "..oooooo..",
    "..........",
    "..........",
  ];

  // Void Shadow Orb (12x9)
  var ORB_VOID = [
    "...oooo.....",
    ".oouzzuoo...",
    "ouzzppzzuo..",
    "ozppwwppzooo",
    "ozppwwppzzuo",
    "ouzzppzzuoo.",
    ".oouzzuoo...",
    "...oooo.....",
    "............",
  ];

  // Companion Pet 1: Ember Wisp (8x8)
  var PET_WISP_0 = [
    "...oo...",
    "..occo..",
    ".ocyyco.",
    "ocywwyco",
    "ocyyyyco",
    ".orccro.",
    "..orro..",
    "...oo...",
  ];
  var PET_WISP_1 = [
    "..oo....",
    ".occo...",
    "ocyyco..",
    "cywwyco.",
    "ocyyyyco",
    ".orccro.",
    "..orro..",
    "...oo...",
  ];

  // Companion Pet 2: Frost Owl (10x8)
  var PET_OWL_0 = [
    "..oo..oo..",
    ".oaaaaaao.",
    "oawwaawwao",
    "oawowawoao",
    "oaaayyaaao",
    ".oaawwaao.",
    "..oaaaao..",
    "...oooo...",
  ];
  var PET_OWL_1 = [
    "..oo..oo..",
    "ooaaaaaaoo",
    "oawwaawwao",
    "oawowawoao",
    "oaaayyaaao",
    ".oaawwaao.",
    "..oaaaao..",
    "...oooo...",
  ];

  // Companion Pet 3: Gold Drake (10x8)
  var PET_DRAKE_0 = [
    "....ooo...",
    "..ooyggo..",
    ".oggygggo.",
    "oggggwggoo",
    ".oggggggoo",
    "..oggggo..",
    ".og.oo.go.",
    "..........",
  ];
  var PET_DRAKE_1 = [
    ".oo.ooo...",
    "ogyoyggo..",
    ".oggygggo.",
    "oggggwggoo",
    ".oggggggoo",
    "..oggggo..",
    "..o....o..",
    "..........",
  ];

  // Companion Pet 4: Shadow Bat (10x8)
  var PET_BAT_0 = [
    "oo......oo",
    "ozoo..oozo",
    "ozzoooozzo",
    ".ozpzzpzo.",
    "..ozzzzo..",
    "...oooo...",
    "..........",
    "..........",
  ];
  var PET_BAT_1 = [
    "..........",
    "..oo..oo..",
    ".ozoooozo.",
    "ozzpzzpzzo",
    "ozozzzzozo",
    "oo.oooo.oo",
    "..........",
    "..........",
  ];

  // Companion Pet 5: Emerald Fairy (10x8)
  var PET_FAIRY_0 = [
    ".oo....oo.",
    "oqqo..oqqo",
    ".oqqppqqo.",
    "..opwwpo..",
    ".oqqppqqo.",
    "..ooqqoo..",
    "....oo....",
    "..........",
  ];
  var PET_FAIRY_1 = [
    "..........",
    "oo.oooo.oo",
    "oqqpwwpqqo",
    ".oqqppqqo.",
    "..oqqqqo..",
    "...oooo...",
    "..........",
    "..........",
  ];

  // Companion Pet 6: Baby Phoenix (10x8)
  var PET_PHOENIX_0 = [
    "oo..gg..oo",
    "orroccorro",
    "orccyyccro",
    ".ocywwyco.",
    "..ocyyco..",
    "...orro...",
    "..or..ro..",
    "..........",
  ];
  var PET_PHOENIX_1 = [
    "....gg....",
    "..ooccoo..",
    "orccyyccro",
    "rocywwycor",
    "ooocyycooo",
    "...orro...",
    "...o..o...",
    "..........",
  ];

  // Companion Pet 7: Emerald Slime (10x8)
  var PET_SLIME_0 = [
    "..........",
    "...oooo...",
    "..oqqqqo..",
    ".oqqwwqqo.",
    "oqqoqqoqqo",
    "oqqqqqqqqo",
    ".oooooooo.",
    "..........",
  ];
  var PET_SLIME_1 = [
    "..........",
    "..........",
    "..oooooo..",
    ".oqqwwqqo.",
    "oqqoqqoqqo",
    "oqqqqqqqqo",
    "oooooooooo",
    "..........",
  ];

  // Companion Pet 8: Blue Phantom (10x8)
  var PET_GHOST_0 = [
    "...oooo...",
    "..oaaaao..",
    ".oaawwaao.",
    ".oaoaaoao.",
    ".oaaaaaao.",
    ".oaaaaaao.",
    ".oa.oa.ao.",
    "..o..o..o.",
  ];
  var PET_GHOST_1 = [
    "...oooo...",
    "..oaaaao..",
    ".oaawwaao.",
    ".oaoaaoao.",
    ".oaaaaaao.",
    ".oaaaaaao.",
    "..oa.oao..",
    "...o..o...",
  ];

  // Companion Pet 9: Mini Lava Golem (10x8)
  var PET_GOLEM_0 = [
    "..oooooo..",
    ".oddddddo.",
    "oddcddcddo",
    "oddddddrdo",
    "oddrccrddo",
    ".oddddddo.",
    ".od.oo.do.",
    "..o....o..",
  ];
  var PET_GOLEM_1 = [
    "..........",
    "..oooooo..",
    ".oddddddo.",
    "oddcddcddo",
    "oddrccrddo",
    ".oddddddo.",
    "..oo..oo..",
    "..........",
  ];

  // Companion Pet 10: Cosmic Star (10x8)
  var PET_STAR_0 = [
    "....oo....",
    "...oyyo...",
    "oooywwyooo",
    ".oyywwyyo.",
    "..oyyyyo..",
    ".oyyoooyy.",
    ".oo....oo.",
    "..........",
  ];
  var PET_STAR_1 = [
    "....oo....",
    "...oggo...",
    "ooogwwgooo",
    ".ogywwygo.",
    "..oggggo..",
    ".oggo.ggo.",
    "..oo..oo..",
    "..........",
  ];

  // New Enemy: Walking Dungeon Skeleton (12x16)
  var SKELETON_0 = [
    "...oooooo...",
    "..owwwwwwo..",
    ".owwowwowwo.",
    ".owwwwwwwwo.",
    "..oowwwwoo..",
    "...oowwoo...",
    "..oowwwwoo..",
    ".ow.owwo.wo.",
    ".oo.owwo.oo.",
    "....owwo....",
    "...ow..wo...",
    "..owo..owo..",
    "..oo....oo..",
    "............",
    "............",
    "............",
  ];
  var SKELETON_1 = [
    "...oooooo...",
    "..owwwwwwo..",
    ".owwowwowwo.",
    ".owwwwwwwwo.",
    "..oowwwwoo..",
    "...oowwoo...",
    "..oowwwwoo..",
    "..owowwowo..",
    "..ooowwooo..",
    "....owwo....",
    "...ow..wo...",
    "...owoowo...",
    "...oo..oo...",
    "............",
    "............",
    "............",
  ];

  // Breakable Treasure Barrel (12x12)
  var BARREL_GRID = [
    "..oooooooo..",
    ".otttttttto.",
    "oggggggggggo",
    "ottddttddtto",
    "otttttttttto",
    "oggggggggggo",
    "ottddttddtto",
    "otttttttttto",
    "oggggggggggo",
    ".otttttttto.",
    "..oooooooo..",
    "............",
  ];

  // Spinning Sawblade (14x14)
  var SAW_0 = [
    "......oo......",
    "....oossoo....",
    "..oosllllsoo..",
    ".oslloooooolo.",
    ".oslooorroolo.",
    "osllorrrrollso",
    "osllorrrrollso",
    ".oslooorroolo.",
    ".oslloooooolo.",
    "..oosllllsoo..",
    "....oossoo....",
    "......oo......",
  ];
  var SAW_1 = [
    "..oo......oo..",
    "..osoo..ooso..",
    "...osllllso...",
    ".oosloooooloo.",
    ".oslooorroolo.",
    ".oslorrrrolso.",
    ".oslorrrrolso.",
    ".oslooorroolo.",
    ".oosloooooloo.",
    "...osllllso...",
    "..osoo..ooso..",
    "..oo......oo..",
  ];

  // Falling Meteor (12x12)
  var METEOR_GRID = [
    "....oooo....",
    "..oorccroo..",
    ".orccyyccro.",
    "orcyywwyycro",
    "orcywwwwycro",
    "orcyywwyycro",
    ".orccyyccro.",
    "..oorccroo..",
    "....oooo....",
    "............",
  ];

  // Interactive Spring Rune Pad (16x6)
  var SPRING_RUNE = [
    "..oooooooooooo..",
    ".ozzzppppppzzzo.",
    "ozppwwppppwwppzo",
    "oddddddddddddddo",
    "osssssssssssssso",
    "oooooooooooooooo",
  ];

  var cache = null;
  var skinCache = {};

  function getKnightSprites(skinId) {
    var id = skinId || "iron";
    if (skinCache[id]) return skinCache[id];

    var cfg = window.VoidRun.CONFIG;
    var overrides = null;
    for (var i = 0; i < cfg.SKINS.length; i++) {
      if (cfg.SKINS[i].id === id) {
        overrides = cfg.SKINS[i].palette;
        break;
      }
    }

    skinCache[id] = {
      run: [
        bakeSprite(KNIGHT_RUN_0, overrides),
        bakeSprite(KNIGHT_RUN_1, overrides),
        bakeSprite(KNIGHT_RUN_2, overrides),
        bakeSprite(KNIGHT_RUN_3, overrides),
      ],
      duck: [
        bakeSprite(KNIGHT_DUCK_0, overrides),
        bakeSprite(KNIGHT_DUCK_1, overrides),
      ],
      jump: bakeSprite(KNIGHT_JUMP, overrides),
      fall: bakeSprite(KNIGHT_FALL, overrides),
    };
    return skinCache[id];
  }

  function getAll() {
    if (!cache) {
      cache = {
        spike: bakeSprite(SPIKE_GRID),
        torch: [bakeSprite(TORCH_0), bakeSprite(TORCH_1), bakeSprite(TORCH_2)],
        bat: [bakeSprite(BAT_0), bakeSprite(BAT_1)],
        coin: [bakeSprite(COIN_0), bakeSprite(COIN_1)],
        powerups: {
          magnet: bakeSprite(PU_MAGNET),
          double: bakeSprite(PU_DOUBLE),
          slow: bakeSprite(PU_SLOW),
          dark: bakeSprite(PU_DARK),
        },
        dragon: [bakeSprite(DRAGON_0), bakeSprite(DRAGON_1)],
        golem: [bakeSprite(GOLEM_0), bakeSprite(GOLEM_1)],
        voideye: [bakeSprite(VOIDEYE_0), bakeSprite(VOIDEYE_1)],
        frostgiant: [bakeSprite(FROSTGIANT_0), bakeSprite(FROSTGIANT_1)],
        shadowking: [bakeSprite(SHADOWKING_0), bakeSprite(SHADOWKING_1)],
        fireball: [bakeSprite(FIREBALL_0), bakeSprite(FIREBALL_1)],
        orbGold: bakeSprite(ORB_GOLD),
        orbVoid: bakeSprite(ORB_VOID),
        skeleton: [bakeSprite(SKELETON_0), bakeSprite(SKELETON_1)],
        barrel: bakeSprite(BARREL_GRID),
        saw: [bakeSprite(SAW_0), bakeSprite(SAW_1)],
        meteor: bakeSprite(METEOR_GRID),
        springRune: bakeSprite(SPRING_RUNE),
        pets: {
          wisp: [bakeSprite(PET_WISP_0), bakeSprite(PET_WISP_1)],
          slime: [bakeSprite(PET_SLIME_0), bakeSprite(PET_SLIME_1)],
          owl: [bakeSprite(PET_OWL_0), bakeSprite(PET_OWL_1)],
          batpet: [bakeSprite(PET_BAT_0), bakeSprite(PET_BAT_1)],
          ghost: [bakeSprite(PET_GHOST_0), bakeSprite(PET_GHOST_1)],
          drake: [bakeSprite(PET_DRAKE_0), bakeSprite(PET_DRAKE_1)],
          golempet: [bakeSprite(PET_GOLEM_0), bakeSprite(PET_GOLEM_1)],
          fairy: [bakeSprite(PET_FAIRY_0), bakeSprite(PET_FAIRY_1)],
          phoenix: [bakeSprite(PET_PHOENIX_0), bakeSprite(PET_PHOENIX_1)],
          star: [bakeSprite(PET_STAR_0), bakeSprite(PET_STAR_1)],
        },
        chest: bakeSprite(CHEST_GRID),
        princess: [bakeSprite(PRINCESS_0), bakeSprite(PRINCESS_1)],
      };
    }
    return cache;
  }

  var bossCache = {};
  function getBossSprites(bossDef) {
    var all = getAll();
    if (!bossDef || !bossDef.palette) {
      return all[(bossDef && bossDef.base) || "dragon"] || all.dragon;
    }
    if (bossCache[bossDef.id]) return bossCache[bossDef.id];
    var gridMap = {
      dragon: [DRAGON_0, DRAGON_1],
      golem: [GOLEM_0, GOLEM_1],
      voideye: [VOIDEYE_0, VOIDEYE_1],
      frostgiant: [FROSTGIANT_0, FROSTGIANT_1],
      shadowking: [SHADOWKING_0, SHADOWKING_1],
    };
    var grids = gridMap[bossDef.base] || gridMap.dragon;
    bossCache[bossDef.id] = [
      bakeSprite(grids[0], bossDef.palette),
      bakeSprite(grids[1], bossDef.palette),
    ];
    return bossCache[bossDef.id];
  }

  return {
    getAll: getAll,
    getKnightSprites: getKnightSprites,
    getBossSprites: getBossSprites,
  };
})();
