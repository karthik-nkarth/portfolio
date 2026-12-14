const CATEGORY_SHORT_LABEL = {
  topOrderBatting: 'Top Order',
  middleOrderBatting: 'Middle Order',
  lowerOrderBatting: 'Lower Order',
  paceBowling: 'Pace',
  spinBowling: 'Spin',
  overallBalance: 'Balance',
  wicketkeeping: 'WK',
  impactPlayer: 'Impact',
  fieldingQuality: 'Fielding'
};

// Captain -> Player chemistry rules: real IPL historical surges (+ve) and struggles/clashes (-ve)
const CAPTAIN_CHEMISTRY_MAP = {
  dhoni: {
    raina: { delta: { topOrderBatting: 3, middleOrderBatting: 2, fieldingQuality: 1 }, note: 'CSK #3 Mr. IPL surge under Dhoni' },
    jadeja: { delta: { lowerOrderBatting: 3, spinBowling: 3 }, note: 'Clutch finisher & India/CSK core under Dhoni' },
    bravo: { delta: { paceBowling: 4, lowerOrderBatting: 2 }, note: '2x Purple Cap death master under Dhoni' },
    ashwin: { delta: { spinBowling: 4 }, note: 'Powerplay carrom-ball weapon backed by Dhoni' },
    watson: { delta: { topOrderBatting: 4 }, note: '2018 Final 117* revival opening for Dhoni' },
    faf: { delta: { topOrderBatting: 3, fieldingQuality: 1 }, note: '2021 title charge opener under Dhoni' },
    rayudu: { delta: { middleOrderBatting: 3 }, note: '602-run middle-order revival under Dhoni' },
    deepak: { delta: { paceBowling: 4 }, note: 'Powerplay swing spearhead groomed by Dhoni' },
    dube: { delta: { middleOrderBatting: 4 }, note: 'Unleashed spin-destroyer role under Dhoni' },
    pathirana: { delta: { paceBowling: 4 }, note: 'Death yorker specialist backed by Dhoni' },
    conway: { delta: { topOrderBatting: 3 }, note: 'Final POTM 672-run opener under Dhoni' },
    gaikwad: { delta: { topOrderBatting: 3 }, note: 'Orange Cap & calm opening peak under Dhoni' },
    morkel_a: { delta: { lowerOrderBatting: 3, paceBowling: 2 }, note: 'CSK pinch-hitting & new-ball bursts under Dhoni' },
    hussey: { delta: { topOrderBatting: 3 }, note: 'Mr. Cricket 733-run peak opening under Dhoni' },
    bollinger: { delta: { paceBowling: 3 }, note: '2x title-winning left-arm pace under Dhoni' },
    rahane: { delta: { topOrderBatting: 2, middleOrderBatting: 2 }, note: '172 SR 2.0 reinvention under Dhoni' },
    rohit: { delta: { topOrderBatting: 3 }, note: 'India international white-ball opener unleashed by Dhoni' },
    kohli: { delta: { topOrderBatting: 3 }, note: 'India international chase master groomed under Dhoni' },
    bumrah: { delta: { paceBowling: 3 }, note: 'India international death spearhead backed early by Dhoni' },
    zaheer: { delta: { paceBowling: 3 }, note: '2011 World Cup India pace leader under Dhoni' },
    yuvraj: { delta: { middleOrderBatting: 3, spinBowling: 1 }, note: '2007/2011 World Cup MVP under India captain Dhoni' },
    harbhajan: { delta: { spinBowling: 3 }, note: 'India & CSK championship off-spin under Dhoni' },
    bhuvi: { delta: { paceBowling: 2 }, note: 'India Champions Trophy swing spearhead under Dhoni' },
    shami: { delta: { paceBowling: 2 }, note: '2015 World Cup India strike pacer under Dhoni' },
    gambhir: { delta: { topOrderBatting: 2 }, note: '2007/2011 World Cup Finals hero under Dhoni' },
    jadhav: { delta: { middleOrderBatting: -4, lowerOrderBatting: -3 }, note: '2020 CSK middle/death slowdown under Dhoni' },
    stokes: { delta: { middleOrderBatting: -3 }, note: 'Disrupted injury/form spell under Dhoni' },
    flintoff: { delta: { middleOrderBatting: -2, paceBowling: -2 }, note: 'Short 2009 struggle under Dhoni' },
    vijay_s: { delta: { middleOrderBatting: -2 }, note: 'Quiet CSK middle-order stint' }
  },
  rohit: {
    bumrah: { delta: { paceBowling: 4, impactPlayer: 1 }, note: 'Elite all-phase spearhead for MI & India under Rohit' },
    malinga: { delta: { paceBowling: 4 }, note: 'Unmatched death bowling dynasty with Rohit' },
    pollard: { delta: { middleOrderBatting: 3, lowerOrderBatting: 3 }, note: 'Clutch finishing heist partner under Rohit' },
    hardik: { delta: { middleOrderBatting: 3, lowerOrderBatting: 3, paceBowling: 2 }, note: 'Peak explosive all-rounder years for MI & India under Rohit' },
    sky: { delta: { middleOrderBatting: 4 }, note: 'Unlocked 360 dominance for MI & India under Rohit' },
    krunal: { delta: { spinBowling: 3, middleOrderBatting: 2 }, note: '2017 Final POTM all-rounder under Rohit' },
    boult: { delta: { paceBowling: 4 }, note: 'First-over Powerplay wrecker under Rohit' },
    mcclenaghan: { delta: { paceBowling: 3 }, note: '3x MI title-winning left-arm quick under Rohit' },
    dekock: { delta: { topOrderBatting: 3 }, note: 'Back-to-back MI title opener under Rohit' },
    simmons: { delta: { topOrderBatting: 3 }, note: '2014-15 MI title launchpad under Rohit' },
    tilak: { delta: { middleOrderBatting: 3 }, note: 'Clean left-hand core backed early by Rohit' },
    chahar_r: { delta: { spinBowling: 3 }, note: 'Double-title middle-overs leg-spin under Rohit' },
    kohli: { delta: { topOrderBatting: 3 }, note: 'India World Cup & Champions Trophy batting pillar under Rohit' },
    jadeja: { delta: { lowerOrderBatting: 2, spinBowling: 2 }, note: 'India multi-ICC title all-rounder under Rohit' },
    kuldeep: { delta: { spinBowling: 3 }, note: 'India World Cup & CT strike wrist-spinner under Rohit' },
    arshdeep: { delta: { paceBowling: 3 }, note: '2024 T20 WC leading India left-arm pacer under Rohit' },
    axar: { delta: { spinBowling: 2, lowerOrderBatting: 2 }, note: '2024 T20 WC clutch India teammate under Rohit' },
    shami: { delta: { paceBowling: 3 }, note: '2023 WC & 2025 CT India strike pacer under Rohit' },
    klrahul: { delta: { topOrderBatting: 2, wicketkeeping: 1 }, note: 'India international middle/top-order core under Rohit' },
    gill: { delta: { topOrderBatting: 2 }, note: 'India ODI opening partnership with Rohit' },
    siraj: { delta: { paceBowling: 2 }, note: 'India new-ball attack partner under Rohit' },
    varun: { delta: { spinBowling: 2 }, note: '2025 Champions Trophy mystery-spin weapon under Rohit' },
    archer: { delta: { paceBowling: -4 }, note: 'Injury-hit 9.5+ econ MI spell under Rohit' },
    jordan: { delta: { paceBowling: -4 }, note: 'Expensive 2023 death-overs leak under Rohit' },
    finch: { delta: { topOrderBatting: -3 }, note: 'Brief 2015 MI opening drought under Rohit' },
    yuvraj: { delta: { middleOrderBatting: -3 }, note: 'Quiet late-career MI spell under Rohit' }
  },
  kohli: {
    abd: { delta: { middleOrderBatting: 5, impactPlayer: 1 }, note: 'Historic 229 & 215* Mr. 360 partnership with Kohli' },
    chahal: { delta: { spinBowling: 4 }, note: 'Chinnaswamy & India attacking wicket peak under Kohli' },
    gayle: { delta: { topOrderBatting: 3 }, note: 'Explosive top-order stand era with Kohli' },
    siraj: { delta: { paceBowling: 4 }, note: 'Backed into strike India/RCB new-ball weapon by Kohli' },
    harshal: { delta: { paceBowling: 4 }, note: 'Record 32-wicket Purple Cap 2021 under Kohli' },
    dk_p: { delta: { topOrderBatting: 3 }, note: 'Maiden century opening chemistry with Kohli' },
    starc: { delta: { paceBowling: 3 }, note: '2015 fiery left-arm burst under Kohli' },
    rohit: { delta: { topOrderBatting: 3 }, note: 'India international top-order pillar under Kohli' },
    bumrah: { delta: { paceBowling: 3 }, note: 'India all-format bowling spearhead under Kohli' },
    shami: { delta: { paceBowling: 3 }, note: 'India pace bowling spearhead under Kohli' },
    bhuvi: { delta: { paceBowling: 3 }, note: 'India white-ball new-ball & death partner under Kohli' },
    jadeja: { delta: { spinBowling: 2, fieldingQuality: 2 }, note: 'India Test/ODI core all-rounder under Kohli' },
    ashwin: { delta: { spinBowling: 2 }, note: 'India championship spin twin under Kohli' },
    kuldeep: { delta: { spinBowling: 3 }, note: 'KulCha India middle-overs wrecker under Kohli' },
    klrahul: { delta: { topOrderBatting: 2 }, note: 'India international top-order stand partner under Kohli' },
    pant: { delta: { middleOrderBatting: 2 }, note: 'India fearless counter-attacker backed under Kohli' },
    watson: { delta: { topOrderBatting: -3, paceBowling: -2 }, note: 'Costly 2016-17 RCB form slump under Kohli' },
    dube: { delta: { middleOrderBatting: -4 }, note: 'Low-SR pre-CSK spell under Kohli' },
    finch: { delta: { topOrderBatting: -3 }, note: '2020 RCB opening struggle under Kohli' },
    yuvraj: { delta: { middleOrderBatting: -3 }, note: 'Inconsistent 2014 RCB middle-order run under Kohli' },
    hetmyer: { delta: { middleOrderBatting: -3 }, note: 'Struggled & benched in 2019 RCB under Kohli' },
    unadkat: { delta: { paceBowling: -3 }, note: 'High-economy RCB pace spell under Kohli' }
  },
  sky: {
    tilak: { delta: { middleOrderBatting: 3 }, note: 'India T20I twin left-hand strike partner under SKY' },
    abhishek: { delta: { topOrderBatting: 3 }, note: 'India T20I powerplay assault unleashed under SKY' },
    arshdeep: { delta: { paceBowling: 3 }, note: 'India T20I leading wicket-taker under SKY' },
    varun: { delta: { spinBowling: 4 }, note: 'India T20I comeback mystery-spin wrecker under SKY' },
    hardik: { delta: { lowerOrderBatting: 2, paceBowling: 2 }, note: 'India T20I all-round enforcer alongside SKY' },
    bumrah: { delta: { paceBowling: 3 }, note: 'India elite death weapon alongside SKY' },
    axar: { delta: { spinBowling: 2, lowerOrderBatting: 2 }, note: 'India T20I spin-AR deputy under SKY' },
    rinku: { delta: { lowerOrderBatting: 3 }, note: 'India T20I finisher backed by SKY' },
    samson: { delta: { topOrderBatting: 3 }, note: 'India T20I back-to-back century opener under SKY' },
    bishnoi: { delta: { spinBowling: 2 }, note: 'India T20I middle-overs googly attacker under SKY' }
  },
  bumrah: {
    rohit: { delta: { topOrderBatting: 2 }, note: 'India & MI championship teammate with Bumrah' },
    kohli: { delta: { topOrderBatting: 2 }, note: 'India international core teammate with Bumrah' },
    siraj: { delta: { paceBowling: 3 }, note: 'India Test/white-ball new-ball partner alongside Bumrah' },
    arshdeep: { delta: { paceBowling: 3 }, note: 'India T20 WC lethal left-right pace duo with Bumrah' },
    shami: { delta: { paceBowling: 3 }, note: 'India 2023 WC dominant pace partnership with Bumrah' },
    jadeja: { delta: { spinBowling: 2, lowerOrderBatting: 2 }, note: 'India all-format teammate with Bumrah' }
  },
  patidar: {
    kohli: { delta: { topOrderBatting: 4 }, note: 'Anchored back-to-back 2025-26 titles & Final POTM under Patidar' },
    salt: { delta: { topOrderBatting: 4 }, note: '176 SR Powerplay fireworks in RCB title era under Patidar' },
    krunal: { delta: { spinBowling: 4, lowerOrderBatting: 2 }, note: '2025 Final POTM match-winner under Patidar' },
    hazlewood: { delta: { paceBowling: 4 }, note: 'Title-winning hard-length spearhead under Patidar' },
    jitesh: { delta: { lowerOrderBatting: 3 }, note: 'Clutch finisher & deputy in RCB championship runs' },
    bhuvi: { delta: { paceBowling: 3 }, note: 'Experienced swing & death control under Patidar' },
    yash_d: { delta: { paceBowling: 3 }, note: 'Clutch final-over nerve under Patidar' },
    livingstone: { delta: { middleOrderBatting: -2 }, note: 'Inconsistent RCB middle-order bursts under Patidar' }
  },
  gambhir: {
    narine: { delta: { spinBowling: 4, topOrderBatting: 3 }, note: 'Mystery spin + surprise opener weapon unleashed by Gambhir' },
    uthappa: { delta: { topOrderBatting: 4 }, note: '2014 Orange Cap 660-run peak under Gambhir' },
    pandey: { delta: { middleOrderBatting: 3 }, note: '94* 2014 Final heroics under Gambhir' },
    pathan_y: { delta: { middleOrderBatting: 3, lowerOrderBatting: 2 }, note: 'Brutal middle/finishing blasts under Gambhir' },
    shakib: { delta: { spinBowling: 3, middleOrderBatting: 2 }, note: '2x KKR title spin-AR glue under Gambhir' },
    russell: { delta: { lowerOrderBatting: 3, paceBowling: 2 }, note: 'Backed into fearsome finisher role under Gambhir' },
    chawla: { delta: { spinBowling: 3 }, note: 'Title-winning leg-spin & final six under Gambhir' },
    iqbal: { delta: { spinBowling: 3 }, note: 'KKR 2011-12 championship left-arm finger spinner under Gambhir' },
    ten_does: { delta: { middleOrderBatting: 2, fieldingQuality: 2 }, note: '2x KKR title utility impact under Gambhir' },
    ganguly: { delta: { topOrderBatting: -4 }, note: 'Leadership & batting-order friction around KKR transition' },
    gayle: { delta: { topOrderBatting: -3 }, note: 'Quiet early KKR spell before RCB explosion' },
    mccullum: { delta: { topOrderBatting: -3 }, note: 'Inconsistent KKR opening stint under Gambhir' }
  },
  iyer: {
    narine: { delta: { topOrderBatting: 4, spinBowling: 3 }, note: '2024 MVP re-explosion opening under Shreyas Iyer' },
    varun: { delta: { spinBowling: 4 }, note: 'Title-winning mystery spin peak under Shreyas Iyer' },
    starc: { delta: { paceBowling: 4 }, note: 'Playoff Qualifier & Final wrecker under Shreyas Iyer' },
    russell: { delta: { lowerOrderBatting: 3, paceBowling: 2 }, note: 'Balanced all-round championship impact under Shreyas Iyer' },
    prabhsimran: { delta: { topOrderBatting: 4 }, note: 'Explosive PBKS powerplay charge under Shreyas Iyer' },
    priyansh: { delta: { topOrderBatting: 4 }, note: '39-ball century breakout under Shreyas Iyer' },
    shashank: { delta: { lowerOrderBatting: 4 }, note: 'Clutch PBKS finisher peak under Shreyas Iyer' },
    arshdeep: { delta: { paceBowling: 3 }, note: 'Death spearhead in PBKS Final run under Shreyas Iyer' },
    pant: { delta: { middleOrderBatting: 3 }, note: 'DC 2020 Finalist core partnership with Shreyas Iyer' },
    rabada: { delta: { paceBowling: 3 }, note: '2020 Purple Cap spearhead under Shreyas Iyer' },
    venkatesh: { delta: { middleOrderBatting: 2 }, note: 'Playoff match-winner under Shreyas Iyer' },
    raghuvanshi: { delta: { topOrderBatting: 2 }, note: '155 SR youth breakout backed by Shreyas Iyer' },
    hetmyer: { delta: { lowerOrderBatting: 2 }, note: 'Finisher bursts in DC under Shreyas Iyer' }
  },
  cummins: {
    head: { delta: { topOrderBatting: 4 }, note: 'Ultra-aggressive Travhishek assault under fellow Aussie Cummins' },
    abhishek: { delta: { topOrderBatting: 4 }, note: 'Unleashed fearless 172+ SR powerplay role under Cummins' },
    klass: { delta: { middleOrderBatting: 3 }, note: 'Spin-crushing SRH middle-order powerhouse under Cummins' },
    tye: { delta: { paceBowling: 2 }, note: 'Australian white-ball death-overs variation bowler with Cummins' },
    nitish_k: { delta: { middleOrderBatting: 3, paceBowling: 2 }, note: 'Emerging all-rounder breakthrough under Cummins' },
    natarajan: { delta: { paceBowling: 3 }, note: 'Death yorker resurgence in 2024 under Cummins' },
    bhuvi: { delta: { paceBowling: 3 }, note: 'Powerplay swing foil alongside Cummins' },
    tripathi: { delta: { middleOrderBatting: -2 }, note: 'Streaky role in ultra-aggressive batting unit' },
    shami: { delta: { paceBowling: -2 }, note: 'Expensive post-return SRH phase' }
  },
  warne: {
    watson: { delta: { topOrderBatting: 3, paceBowling: 3 }, note: 'Inaugural 2008 MVP all-rounder unleashed by Warne' },
    pathan_y: { delta: { middleOrderBatting: 4 }, note: '179 SR 2008 title heroics backed by Warne' },
    sohail: { delta: { paceBowling: 4 }, note: 'Inaugural Purple Cap weapon under Warne' },
    jadeja: { delta: { lowerOrderBatting: 3 }, note: 'Backed as fearless "Rockstar" finisher by Warne' },
    smith_g: { delta: { topOrderBatting: 3 }, note: 'Opening grit in 2008 title win under Warne' },
    rahane: { delta: { topOrderBatting: 2 }, note: 'Backed into calm RR opener role around Warne' }
  },
  warner: {
    bhuvi: { delta: { paceBowling: 4 }, note: 'Back-to-back Purple Caps leading SRH attack for Warner' },
    rashid: { delta: { spinBowling: 4 }, note: 'Untouchable leg-spin weapon under Warner' },
    bairstow: { delta: { topOrderBatting: 4 }, note: 'Record 185-run opening blitz with Warner' },
    dhawan: { delta: { topOrderBatting: 3 }, note: 'Title-winning left-right opening chemistry with Warner' },
    mustafizur: { delta: { paceBowling: 3 }, note: '2016 Championship death cutter hero under Warner' },
    kaul: { delta: { paceBowling: 3 }, note: '21-wicket peak season under Warner' },
    pandey: { delta: { middleOrderBatting: -3 }, note: 'Costly SRH chase slowdowns under Warner' },
    williamson: { delta: { middleOrderBatting: -2 }, note: '2021 SRH leadership transition disruption' }
  },
  williamson: {
    rashid: { delta: { spinBowling: 4 }, note: 'Match-winning defensive spin control under Williamson' },
    bhuvi: { delta: { paceBowling: 3 }, note: 'Powerplay & death bowling leader under Williamson' },
    sandeep: { delta: { paceBowling: 3 }, note: 'Swing & death control under Williamson' },
    pandey: { delta: { middleOrderBatting: -2 }, note: 'Slow strike-rate middle-order drag' }
  },
  samson: {
    jaiswal: { delta: { topOrderBatting: 4 }, note: '13-ball fifty & fearless RR opening under Samson' },
    buttler: { delta: { topOrderBatting: 4 }, note: '863-run 4-ton Orange Cap 2022 under Samson' },
    vaibhav_s: { delta: { topOrderBatting: 4 }, note: '2026 Orange Cap & MVP unleashed at RR under Samson' },
    chahal: { delta: { spinBowling: 4 }, note: '2022 Purple Cap wicket spree under Samson' },
    boult: { delta: { paceBowling: 3 }, note: 'First-over strike specialist under Samson' },
    parag: { delta: { middleOrderBatting: 3 }, note: 'Backed into 573-run breakout under Samson' },
    hetmyer: { delta: { lowerOrderBatting: 3 }, note: 'Ice-cold death finishing under Samson' },
    jurel: { delta: { lowerOrderBatting: 3 }, note: 'Composed finisher role under Samson' },
    padikkal: { delta: { middleOrderBatting: -2 }, note: 'Out-of-position #4 slump in RR' },
    dk_p: { delta: { middleOrderBatting: -2 }, note: 'Slow RR middle-order transition stint' }
  },
  hardik: {
    gill: { delta: { topOrderBatting: 4 }, note: '890-run Orange Cap season under Hardik' },
    shami: { delta: { paceBowling: 4 }, note: '2023 Purple Cap new-ball dominance under Hardik' },
    rashid: { delta: { spinBowling: 3, lowerOrderBatting: 3 }, note: 'Deputy & clutch finisher in GT title run under Hardik' },
    miller: { delta: { middleOrderBatting: 4 }, note: 'Killer Miller 2022 revival under Hardik' },
    tewatia: { delta: { lowerOrderBatting: 4 }, note: 'Last-over chase specialist under Hardik' },
    sai: { delta: { topOrderBatting: 3 }, note: '96 in 2023 Final breakthrough under Hardik' },
    bumrah: { delta: { paceBowling: 3 }, note: 'World-class bowling spearhead under Hardik' },
    sky: { delta: { middleOrderBatting: 3 }, note: 'Explosive middle-order match-winning stands' },
    kishan: { delta: { topOrderBatting: -3 }, note: '2024 MI powerplay slump under Hardik' },
    david_t: { delta: { lowerOrderBatting: -3 }, note: 'Quiet 2024 MI finishing run under Hardik' },
    rohit: { delta: { topOrderBatting: -2 }, note: '2024 MI captaincy transition dip' }
  },
  gill: {
    sai: { delta: { topOrderBatting: 5 }, note: 'Historic 759-run Orange Cap opening pair with Gill' },
    prasidh: { delta: { paceBowling: 4 }, note: '2025 Purple Cap 25 wickets under Gill' },
    rabada: { delta: { paceBowling: 4 }, note: '2026 Purple Cap 29 wickets under Gill' },
    rashid: { delta: { spinBowling: 3 }, note: 'Key middle-overs strike weapon under Gill' },
    tewatia: { delta: { lowerOrderBatting: 3 }, note: 'Clutch finishing under Gill' },
    kane: { delta: { topOrderBatting: -2 }, note: 'Low-tempo top-order squeeze' },
    williamson: { delta: { topOrderBatting: -2 }, note: 'Slow powerplay fit alongside Gill' },
    saha: { delta: { topOrderBatting: -2 }, note: 'Late-career powerplay dip' }
  },
  klrahul: {
    agarwal: { delta: { topOrderBatting: 3 }, note: 'Productive PBKS opening partnership with KL Rahul' },
    gayle: { delta: { topOrderBatting: 3 }, note: 'Universe Boss middle/top firepower in PBKS under Rahul' },
    pooran: { delta: { middleOrderBatting: 3 }, note: '15-ball fifty & LSG middle destruction under Rahul' },
    bishnoi: { delta: { spinBowling: 3 }, note: 'Attacking googly role under Rahul' },
    stoinis: { delta: { middleOrderBatting: 3 }, note: 'Match-winning LSG chase knocks under Rahul' },
    maxwell: { delta: { middleOrderBatting: -4 }, note: '2020 PBKS 108-run, 0-six drought under Rahul' },
    hooda: { delta: { middleOrderBatting: -3 }, note: 'Form dip in 2023 LSG middle order under Rahul' }
  },
  pant: {
    axar: { delta: { spinBowling: 3, lowerOrderBatting: 2 }, note: 'Reliable DC spin/finisher core with Pant' },
    kuldeep: { delta: { spinBowling: 4 }, note: 'DC comeback wicket-taking peak under Pant' },
    stubbs: { delta: { middleOrderBatting: 3 }, note: '190 SR 360 finisher breakout under Pant' },
    abhishek_p: { delta: { topOrderBatting: 3 }, note: 'Aggressive left-hand breakthrough under Pant' },
    shaw: { delta: { topOrderBatting: -4 }, note: 'Opening form collapse & drop under Pant' },
    warner: { delta: { topOrderBatting: -3 }, note: '2024 DC late powerplay struggle' }
  },
  axar: {
    kuldeep: { delta: { spinBowling: 4 }, note: 'Twin India/DC spin squeeze under Axar' },
    stubbs: { delta: { middleOrderBatting: 3 }, note: 'Trusted death finisher under DC captain Axar' },
    starc: { delta: { paceBowling: 3 }, note: 'New-ball & death spearhead under Axar' },
    abhishek_p: { delta: { topOrderBatting: 3 }, note: 'Fearless powerplay spark under Axar' },
    rahul: { delta: { topOrderBatting: 2 }, note: '2025 DC stability alongside Axar' },
    klrahul: { delta: { topOrderBatting: 3 }, note: 'Veteran top/middle anchor under DC captain Axar' }
  },
  kumble: {
    kallis: { delta: { topOrderBatting: 3, paceBowling: 2 }, note: 'Classical RCB anchor & seam under Kumble' },
    steyn: { delta: { paceBowling: 3 }, note: 'Ferocious 2009-10 RCB pace duo with Kumble' },
    pandey: { delta: { middleOrderBatting: 3 }, note: 'First Indian IPL centurion backed by Kumble' },
    vinay: { delta: { paceBowling: 3 }, note: 'Smart seam & cutters under Kumble' },
    kohli: { delta: { middleOrderBatting: 2 }, note: 'Early maturity boosted under mentor Kumble' },
    sachin: { delta: { topOrderBatting: 2 }, note: 'Long-time India international teammate with Kumble' },
    zaheer: { delta: { paceBowling: 3 }, note: 'India international spearhead under Kumble' },
    harbhajan: { delta: { spinBowling: 3 }, note: 'Iconic India twin-spin attack with Kumble' },
    yuvraj: { delta: { middleOrderBatting: 2 }, note: 'India international core under Kumble' }
  },
  sachin: {
    malinga: { delta: { paceBowling: 4 }, note: 'Peak yorker devastation under Sachin' },
    pollard: { delta: { middleOrderBatting: 3, lowerOrderBatting: 3 }, note: 'Raw MI finishing arrival under Sachin' },
    harbhajan: { delta: { spinBowling: 3 }, note: 'Economical MI & India spin partnership with Sachin' },
    rayudu: { delta: { middleOrderBatting: 3 }, note: 'Consistent MI breakthrough under Sachin' },
    zaheer: { delta: { paceBowling: 3 }, note: 'New-ball swing mastery for India & MI with Sachin' },
    sehwag: { delta: { topOrderBatting: 3 }, note: '2011 World Cup winning India opening pair with Sachin' },
    yuvraj: { delta: { middleOrderBatting: 2 }, note: '2011 World Cup India championship teammate with Sachin' }
  },
  gilchrist: {
    rohit: { delta: { middleOrderBatting: 3, spinBowling: 2 }, note: '2009 Championship young finisher & hat-trick under Gilchrist' },
    symonds: { delta: { middleOrderBatting: 4, fieldingQuality: 2 }, note: '2009 Title & Australia World Cup MVP under Gilchrist' },
    rp_singh: { delta: { paceBowling: 4 }, note: '2009 Purple Cap 23 wickets under Gilchrist' },
    ojha_p: { delta: { spinBowling: 3 }, note: '2009/2010 wicket-taking spin surge under Gilchrist' },
    marsh_s: { delta: { topOrderBatting: 3 }, note: 'KXIP opening pair chemistry with Gilchrist' }
  },
  ganguly: {
    gayle: { delta: { topOrderBatting: -3 }, note: 'Underutilized early KKR spell before RCB surge' },
    mccullum: { delta: { topOrderBatting: 2 }, note: '2008 explosive opening spark alongside Ganguly' },
    sharma_i: { delta: { paceBowling: 2 }, note: 'Backed aggressive pace early in IPL' },
    sachin: { delta: { topOrderBatting: 3 }, note: 'Historic India ODI opening partnership with Ganguly' },
    sehwag: { delta: { topOrderBatting: 3 }, note: 'Unleashed fearless India opener role under Ganguly' },
    yuvraj: { delta: { middleOrderBatting: 3, fieldingQuality: 1 }, note: 'India 2002-03 breakout middle-order star under Ganguly' },
    zaheer: { delta: { paceBowling: 3 }, note: 'India left-arm spearhead backed by Ganguly' },
    harbhajan: { delta: { spinBowling: 3 }, note: 'India championship off-spinner under Ganguly' }
  },
  faf: {
    kohli: { delta: { topOrderBatting: 4 }, note: '730+ run RCB championship opening partnership under Faf' },
    siraj: { delta: { paceBowling: 3 }, note: 'Powerplay wicket spearhead under Faf' },
    maxwell: { delta: { middleOrderBatting: 3, spinBowling: 1 }, note: 'KGF explosive RCB core under Faf' },
    patidar: { delta: { middleOrderBatting: 3 }, note: 'Spin-crushing #3 backed by Faf' },
    dk_k: { delta: { lowerOrderBatting: 3 }, note: 'Vintage death finishing peak under Faf' },
    karthik: { delta: { lowerOrderBatting: 3 }, note: '183 SR RCB finisher surge under Faf' }
  },
  buttler: {
    jaiswal: { delta: { topOrderBatting: 3 }, note: 'Explosive RR opening stand partner with Buttler' },
    samson: { delta: { topOrderBatting: 2, middleOrderBatting: 2 }, note: 'RR top-order duo alongside Buttler' }
  }
};

function getPrimaryCategoryDelta(pl, captain) {
  const sameEra = pl?.era && captain?.era && pl.era === captain.era;
  const pts = sameEra || (captain?.ratings?.captaincy || 0) >= 88 ? 3 : 2;
  const pace = pl?.ratings?.paceBowling || 0;
  const spin = pl?.ratings?.spinBowling || 0;
  const bat = pl?.ratings?.batting || 0;
  const bestBowl = Math.max(pace, spin);

  if (pl.role === 'Bowler' || (pl.role === 'All-Rounder' && bestBowl >= bat && bestBowl >= 68)) {
    return pace >= spin ? { paceBowling: pts } : { spinBowling: pts };
  }
  const pos = pl?.battingPosition || 'Middle Order';
  if (pos === 'Top Order') return { topOrderBatting: pts };
  if (pos === 'Lower Order') return { lowerOrderBatting: pts };
  return { middleOrderBatting: pts };
}

export function evaluateCaptainChemistry(captain, squad = []) {
  const capId = captain?.id;
  const rules = capId ? CAPTAIN_CHEMISTRY_MAP[capId] : null;
  const deltas = {};
  const effects = [];

  for (const pl of squad) {
    if (!pl || pl.id === capId) continue;

    let entry = rules ? rules[pl.id] : null;

    // Automatic International Teammate chemistry for Overseas countrymen not already mapped in IPL rules
    if (!entry && captain?.country && captain.country !== 'India' && pl.country === captain.country) {
      entry = {
        delta: getPrimaryCategoryDelta(pl, captain),
        note: `${captain.country} international teammates under ${captain.name}`
      };
    }

    if (!entry) continue;

    const adjustments = [];
    let deltaTotal = 0;
    for (const [key, pts] of Object.entries(entry.delta || {})) {
      if (!pts) continue;
      deltas[key] = (deltas[key] || 0) + pts;
      deltaTotal += pts;
      adjustments.push({
        key,
        label: CATEGORY_SHORT_LABEL[key] || key,
        pts
      });
    }

    if (adjustments.length > 0) {
      effects.push({
        playerId: pl.id,
        playerName: pl.name,
        deltaTotal,
        adjustments,
        note: entry.note
      });
    }
  }

  // Cap net per-category chemistry swing to [-8, +9] so synergy matters without overpowering squad build
  for (const key of Object.keys(deltas)) {
    deltas[key] = Math.max(-8, Math.min(9, deltas[key]));
  }

  effects.sort((a, b) => Math.abs(b.deltaTotal) - Math.abs(a.deltaTotal));
  return { deltas, effects };
}
