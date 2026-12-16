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

// Captain -> Player chemistry rules: real IPL + International historical surges (+ve) and struggles/clashes (-ve),
// weighted by games played together, trophies won, and peak match-winning output.
const CAPTAIN_CHEMISTRY_MAP = {
  dhoni: {
    raina: { delta: { topOrderBatting: 3, middleOrderBatting: 2, fieldingQuality: 1 }, note: 'CSK #3 Mr. IPL surge & India core under Dhoni' },
    jadeja: { delta: { lowerOrderBatting: 3, spinBowling: 3 }, note: 'Clutch finisher & India/CSK core under Dhoni' },
    bravo: { delta: { paceBowling: 4, lowerOrderBatting: 2 }, note: '2x Purple Cap death master under Dhoni' },
    ashwin: { delta: { spinBowling: 4 }, note: 'Powerplay carrom-ball & India spearhead backed by Dhoni' },
    watson: { delta: { topOrderBatting: 4 }, note: '2018 Final 117* revival opening for Dhoni' },
    faf: { delta: { topOrderBatting: 3, fieldingQuality: 1 }, note: '2018 & 2021 title charge opener under Dhoni' },
    rayudu: { delta: { middleOrderBatting: 3 }, note: '602-run CSK revival under Dhoni' },
    deepak: { delta: { paceBowling: 4 }, note: 'Powerplay swing spearhead groomed by Dhoni' },
    dube: { delta: { middleOrderBatting: 4 }, note: 'Unleashed spin-destroyer role under Dhoni' },
    pathirana: { delta: { paceBowling: 4 }, note: 'Death yorker specialist backed by Dhoni' },
    conway: { delta: { topOrderBatting: 3 }, note: '2023 Final POTM 672-run opener under Dhoni' },
    gaikwad: { delta: { topOrderBatting: 3 }, note: 'Orange Cap & calm opening peak under Dhoni' },
    morkel_a: { delta: { lowerOrderBatting: 3, paceBowling: 2 }, note: 'CSK pinch-hitting & new-ball bursts under Dhoni' },
    hussey: { delta: { topOrderBatting: 3 }, note: 'Mr. Cricket 733-run peak opening under Dhoni' },
    bollinger: { delta: { paceBowling: 3 }, note: '2x title-winning left-arm pace under Dhoni' },
    rahane: { delta: { topOrderBatting: 2, middleOrderBatting: 2 }, note: '172 SR 2.0 CSK reinvention & India core under Dhoni' },
    rohit: { delta: { topOrderBatting: 3 }, note: 'India international white-ball opener unleashed by Dhoni' },
    kohli: { delta: { topOrderBatting: 3 }, note: 'India international chase master groomed under Dhoni' },
    bumrah: { delta: { paceBowling: 3 }, note: 'India international death spearhead backed early by Dhoni' },
    zaheer: { delta: { paceBowling: 3 }, note: '2011 World Cup India pace leader under Dhoni' },
    yuvraj: { delta: { middleOrderBatting: 3, spinBowling: 1 }, note: '2007/2011 World Cup MVP under India captain Dhoni' },
    harbhajan: { delta: { spinBowling: 3 }, note: 'India & CSK championship off-spin under Dhoni' },
    bhuvi: { delta: { paceBowling: 2 }, note: 'India Champions Trophy swing spearhead under Dhoni' },
    shami: { delta: { paceBowling: 2 }, note: '2015 World Cup India strike pacer under Dhoni' },
    gambhir: { delta: { topOrderBatting: 2 }, note: '2007/2011 World Cup Finals hero under Dhoni' },
    dhawan: { delta: { topOrderBatting: 2 }, note: '2013 Champions Trophy Golden Bat opener under Dhoni' },
    sehwag: { delta: { topOrderBatting: 3 }, note: '2007 WT20 & 2011 WC explosive India opener under Dhoni' },
    sachin: { delta: { topOrderBatting: 2 }, note: '2011 World Cup winning India anchor alongside Dhoni' },
    karthik: { delta: { middleOrderBatting: 2, wicketkeeping: 1 }, note: '2007 WT20, 2013 CT & India white-ball finisher/keeper under Dhoni' },
    pathan_i: { delta: { paceBowling: 3, lowerOrderBatting: 2 }, note: '2007 WT20 Final POTM & India/CSK seam all-rounder under Dhoni' },
    rp_singh: { delta: { paceBowling: 3 }, note: '2007 T20 World Cup winning India spearhead under Dhoni' },
    nehra: { delta: { paceBowling: 3 }, note: '2011 WC & 2015 CSK strike pacer revival under Dhoni' },
    sharma_i: { delta: { paceBowling: 2 }, note: '2013 Champions Trophy Final match-winning spell under Dhoni' },
    umesh: { delta: { paceBowling: 2 }, note: '2015 World Cup India strike quick under Dhoni' },
    munaf: { delta: { paceBowling: 2 }, note: '2011 World Cup India pace partner under Dhoni' },
    sreesanth: { delta: { paceBowling: 2 }, note: '2007 WT20 & 2011 WC winner under Dhoni' },
    praveen: { delta: { paceBowling: 2 }, note: '2008 CB Series India swing spearhead under Dhoni' },
    balaji: { delta: { paceBowling: 2 }, note: '2008-10 CSK death & hat-trick pacer under Dhoni' },
    sharma_m: { delta: { paceBowling: 3 }, note: '2014 CSK Purple Cap winner under Dhoni' },
    sharma_k: { delta: { spinBowling: 2 }, note: '2018 CSK title leg-spinner under Dhoni' },
    tahir: { delta: { spinBowling: 3 }, note: '2019 CSK Purple Cap leg-spinner under Dhoni' },
    parthiv: { delta: { topOrderBatting: 2 }, note: 'Early CSK/India wicketkeeper-opener under Dhoni' },
    uthappa: { delta: { topOrderBatting: 3 }, note: '2007 WT20 & 2021 CSK playoff match-winner under Dhoni' },
    murali: { delta: { spinBowling: 3 }, note: '2008-10 CSK championship off-spin under Dhoni' },
    hazlewood: { delta: { paceBowling: 2 }, note: '2021 CSK title seam partner under Dhoni' },
    shardul: { delta: { paceBowling: 2 }, note: 'CSK 2018 & 2021 multi-title wicket-taker under Dhoni' },
    axar: { delta: { spinBowling: 2 }, note: 'Early India ODI/T20I white-ball spinner under Dhoni' },
    klrahul: { delta: { topOrderBatting: 2 }, note: 'India debut & bilateral runs backed early by Dhoni' },
    khaleel: { delta: { paceBowling: 2 }, note: '2025 CSK resurgent Powerplay left-arm quick under Dhoni' },
    tiwary_m: { delta: { middleOrderBatting: 2 }, note: '2017 RPSG Final middle-order contributor under Dhoni' },
    unadkat: { delta: { paceBowling: 3 }, note: '2017 RPSG 24-wicket hat-trick peak under Dhoni' },
    tripathi: { delta: { topOrderBatting: 2 }, note: '2017 RPSG Finalist 391-run opener breakout alongside Dhoni' },
    hardik: { delta: { lowerOrderBatting: 2, paceBowling: 2 }, note: '2016-19 India fearless finisher & seam all-rounder backed by Dhoni' },
    pant: { delta: { middleOrderBatting: 2 }, note: '2017-19 India white-ball transition alongside Dhoni' },
    agarwal: { delta: { topOrderBatting: 2 }, note: 'Early India red-ball & IPL era overlap with Dhoni' },
    chawla: { delta: { spinBowling: 2 }, note: '2007 WT20 & 2011 WC winning India squad leg-spinner under Dhoni' },
    pathan_y: { delta: { middleOrderBatting: 2, lowerOrderBatting: 2 }, note: '2007 WT20 Final & 2011 WC winner under Dhoni' },
    kumble: { delta: { spinBowling: 2 }, note: '2007-08 India Test series spin spearhead alongside Dhoni' },
    pietersen: { delta: { middleOrderBatting: 2 }, note: '2016 RPSG batting burst alongside Dhoni' },
    ngidi: { delta: { paceBowling: 3 }, note: '2018-21 CSK championship hard-length pacer under Dhoni' },
    ojha_p: { delta: { spinBowling: 2 }, note: '2009-10 India Test/white-ball left-arm spinner under Dhoni' },
    vinay: { delta: { paceBowling: 2 }, note: '2011-13 India white-ball squad pacer under Dhoni' },
    chahar_r: { delta: { spinBowling: 2 }, note: '2017 RPSG IPL debut leg-spinner under Dhoni' },
    dinda: { delta: { paceBowling: 2 }, note: '2017 RPSG seam bowler & India T20I spell under Dhoni' },
    sai_k: { delta: { spinBowling: 2 }, note: '2020-21 CSK title squad net/standby spinner under Dhoni' },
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
    karthik: { delta: { lowerOrderBatting: 2, wicketkeeping: 1 }, note: '2013 MI title 510 runs + 2018 Nidahas & 2022 T20 WC India finisher under Rohit' },
    kishan: { delta: { topOrderBatting: 3 }, note: '2019-20 MI championship & India 210 opener under Rohit' },
    harbhajan: { delta: { spinBowling: 3 }, note: 'MI 2013, 2015, 2017 championship off-spin spearhead under Rohit' },
    ojha_p: { delta: { spinBowling: 3 }, note: '2013 MI title-winning left-arm spinner under Rohit' },
    johnson: { delta: { paceBowling: 3 }, note: '2013 & 2017 MI title-winning left-arm pacer under Rohit' },
    rayudu: { delta: { middleOrderBatting: 3 }, note: '2013, 2015, 2017 MI title middle-order core under Rohit' },
    parthiv: { delta: { topOrderBatting: 3 }, note: '2015 & 2017 MI title-winning wicketkeeper opener under Rohit' },
    buttler: { delta: { topOrderBatting: 2 }, note: '2017 MI title-winning explosive opener under Rohit' },
    sachin: { delta: { topOrderBatting: 2 }, note: '2013 MI championship veteran opener alongside Rohit' },
    kulkarni: { delta: { paceBowling: 2 }, note: 'Early MI championship seam squad contributor under Rohit' },
    nitish_r: { delta: { middleOrderBatting: 2 }, note: '2017 MI championship season breakout middle-order under Rohit' },
    iyer: { delta: { middleOrderBatting: 3 }, note: '2023 WC 530 runs & 2025 CT top-scorer India #4 under Rohit' },
    pant: { delta: { middleOrderBatting: 3, wicketkeeping: 1 }, note: '2024 T20 WC & ICC winner wicketkeeper under Rohit' },
    jaiswal: { delta: { topOrderBatting: 3 }, note: 'India Test/T20I explosive young opener under Rohit' },
    ashwin: { delta: { spinBowling: 3 }, note: 'India home Test & multi-ICC squad spearhead under Rohit' },
    dube: { delta: { middleOrderBatting: 2 }, note: '2024 T20 WC winning middle-order six-hitter under Rohit' },
    dhawan: { delta: { topOrderBatting: 2 }, note: '2018 Asia Cup championship India opening pair with Rohit' },
    bhuvi: { delta: { paceBowling: 2 }, note: 'India 2018 Asia Cup & T20I new-ball partner under Rohit' },
    chahal: { delta: { spinBowling: 2 }, note: 'India bilateral white-ball leg-spinner under Rohit' },
    green: { delta: { middleOrderBatting: 2 }, note: '2023 MI 160 SR ton & playoff push under Rohit' },
    coult_nile: { delta: { paceBowling: 2 }, note: '2020 MI dominant title-winning squad quick under Rohit' },
    harshit: { delta: { paceBowling: 2 }, note: '2025 Champions Trophy winning India pacer under Rohit' },
    rinku: { delta: { lowerOrderBatting: 2 }, note: 'India T20I finisher under Rohit' },
    dhoni: { delta: { middleOrderBatting: 2, wicketkeeping: 1 }, note: '2018 Asia Cup champion & senior tactical keeper under Rohit' },
    zaheer: { delta: { paceBowling: 2 }, note: '2014 MI experienced left-arm spearhead under Rohit' },
    raina: { delta: { middleOrderBatting: 2 }, note: '2018 Nidahas Trophy & England tour teammate under Rohit' },
    gaikwad: { delta: { topOrderBatting: 2 }, note: 'India Test & bilateral white-ball squad opener under Rohit' },
    samson: { delta: { topOrderBatting: 2 }, note: '2024 T20 WC champion squad & India white-ball keeper under Rohit' },
    chawla: { delta: { spinBowling: 3 }, note: '2023 MI 22-wicket IPL revival & playoff spearhead under Rohit' },
    sharma_k: { delta: { spinBowling: 2 }, note: '2017 MI title Final impact leg-spinner under Rohit' },
    hussey: { delta: { topOrderBatting: 2 }, note: '2014 MI top-order comeback partnership under Rohit' },
    jurel: { delta: { lowerOrderBatting: 2, wicketkeeping: 1 }, note: '2024 India Test series POTM debut under Rohit' },
    jitesh: { delta: { lowerOrderBatting: 2 }, note: '2024 India T20I finisher call-up under Rohit' },
    vinay: { delta: { paceBowling: 2 }, note: '2015 MI championship seam squad contributor under Rohit' },
    parag: { delta: { middleOrderBatting: 2 }, note: '2024 India ODI debut in Sri Lanka under Rohit' },
    naman_d: { delta: { lowerOrderBatting: 2 }, note: '2024 MI emerging all-round finisher under Rohit' },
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
    klrahul: { delta: { topOrderBatting: 3 }, note: '2016 RCB 146 SR breakout & India stand partner under Kohli' },
    pant: { delta: { middleOrderBatting: 2 }, note: 'India fearless counter-attacker backed under Kohli' },
    dhawan: { delta: { topOrderBatting: 3 }, note: 'India ODI & T20I top-order run machine under Kohli' },
    hardik: { delta: { lowerOrderBatting: 3, paceBowling: 2 }, note: 'India all-format explosive finisher/seamer under Kohli' },
    sky: { delta: { middleOrderBatting: 2 }, note: 'India T20I fearless debut backed under Kohli' },
    iyer: { delta: { middleOrderBatting: 2 }, note: 'India #4 white-ball consolidation under Kohli' },
    rahane: { delta: { topOrderBatting: 2 }, note: 'India Test vice-captain & overseas anchor alongside Kohli' },
    sharma_i: { delta: { paceBowling: 3 }, note: 'Peak India pace bowling revival under Kohli' },
    umesh: { delta: { paceBowling: 3 }, note: 'India Test spearhead & 2018-19 RCB pace bursts under Kohli' },
    shardul: { delta: { paceBowling: 2, lowerOrderBatting: 1 }, note: 'India breakthrough overseas impact under Kohli' },
    deepak: { delta: { paceBowling: 2 }, note: 'India 6/7 T20I world record spell under Kohli' },
    axar: { delta: { spinBowling: 2 }, note: 'India Test home dominance under Kohli' },
    maxwell: { delta: { middleOrderBatting: 3 }, note: '513-run 2021 RCB revival under Kohli' },
    karthik: { delta: { middleOrderBatting: 2, wicketkeeping: 1 }, note: 'India white-ball finisher & 2015 RCB under Kohli' },
    saha: { delta: { wicketkeeping: 2 }, note: 'India Test #1 wicketkeeper & IPL veteran under Kohli' },
    parthiv: { delta: { topOrderBatting: 2 }, note: '2018-19 RCB powerplay spark under Kohli' },
    vinay: { delta: { paceBowling: 2 }, note: '2013 RCB 23-wicket season under Kohli' },
    morris: { delta: { paceBowling: 2 }, note: '2020 RCB economical death bowling under Kohli' },
    natarajan: { delta: { paceBowling: 2 }, note: '2020-21 Australia tour left-arm yorker debut under Kohli' },
    dhoni: { delta: { middleOrderBatting: 3, wicketkeeping: 1 }, note: '2017-19 India ODI & WC tactical keeper-finisher under Kohli' },
    patidar: { delta: { middleOrderBatting: 2 }, note: '2021 RCB IPL debut breakthrough backed by Kohli' },
    raina: { delta: { middleOrderBatting: 2 }, note: '2014-18 India ODI & T20I middle-order core under Kohli' },
    agarwal: { delta: { topOrderBatting: 3 }, note: '2018-21 India Test double-ton opener & early RCB teammate under Kohli' },
    murali: { delta: { spinBowling: 3 }, note: '2012-14 RCB tight middle-overs off-spin spearhead under Kohli' },
    head: { delta: { middleOrderBatting: 2 }, note: '2016-17 RCB debut power-hitter alongside Kohli' },
    steyn: { delta: { paceBowling: 2 }, note: '2019-20 RCB late-career express bursts under Kohli' },
    coult_nile: { delta: { paceBowling: 2 }, note: '2018-19 RCB squad & IPL strike quick under Kohli' },
    morkel_a: { delta: { paceBowling: 2 }, note: '2014 RCB seam all-rounder under Kohli' },
    shaw: { delta: { topOrderBatting: 2 }, note: '2018 India Test debut century under Kohli' },
    kaul: { delta: { paceBowling: 2 }, note: '2008 U19 WC champion teammate & 2018 India debut under Kohli' },
    sharma_k: { delta: { spinBowling: 2 }, note: '2014 Adelaide Test debut leg-spinner under Kohli' },
    dinda: { delta: { paceBowling: 2 }, note: '2011 RCB seam squad bowler alongside Kohli' },
    iqbal: { delta: { spinBowling: 2 }, note: '2014-17 RCB middle-overs left-arm spinner under Kohli' },
    praveen: { delta: { paceBowling: 2 }, note: 'Early RCB swing bowling teammate alongside Kohli' },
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
    bishnoi: { delta: { spinBowling: 2 }, note: 'India T20I middle-overs googly attacker under SKY' },
    jaiswal: { delta: { topOrderBatting: 3 }, note: 'India T20I explosive top-order partner under SKY' },
    gill: { delta: { topOrderBatting: 2 }, note: 'India T20I top-order deputy under SKY' },
    gaikwad: { delta: { topOrderBatting: 2 }, note: '2023 India vs Australia T20I century under SKY' },
    dube: { delta: { middleOrderBatting: 2 }, note: 'India T20I middle-order spin hitter under SKY' },
    kuldeep: { delta: { spinBowling: 2 }, note: 'India T20I strike wrist-spinner under SKY' },
    harshit: { delta: { paceBowling: 2 }, note: 'India T20I debut quick under SKY' },
    avesh: { delta: { paceBowling: 2 }, note: 'India bilateral death option under SKY' },
    iyer: { delta: { middleOrderBatting: 2 }, note: 'India T20I vice-captain stand partner with SKY' }
  },
  bumrah: {
    rohit: { delta: { topOrderBatting: 2 }, note: 'India & MI championship teammate with Bumrah' },
    kohli: { delta: { topOrderBatting: 2 }, note: 'India international core teammate with Bumrah' },
    siraj: { delta: { paceBowling: 3 }, note: 'India Test/white-ball new-ball partner alongside Bumrah' },
    arshdeep: { delta: { paceBowling: 3 }, note: 'India T20 WC lethal left-right pace duo with Bumrah' },
    shami: { delta: { paceBowling: 3 }, note: 'India 2023 WC dominant pace partnership with Bumrah' },
    jadeja: { delta: { spinBowling: 2, lowerOrderBatting: 2 }, note: 'India all-format teammate with Bumrah' },
    jaiswal: { delta: { topOrderBatting: 2 }, note: '2024 Perth BGT Test match-winner under Bumrah' },
    pant: { delta: { middleOrderBatting: 2 }, note: 'India Test overseas core alongside Bumrah' },
    nitish_k: { delta: { lowerOrderBatting: 2 }, note: '2024 BGT Perth debut grit under captain Bumrah' },
    harshit: { delta: { paceBowling: 2 }, note: '2024 Perth Test debut spearhead alongside Bumrah' },
    gill: { delta: { topOrderBatting: 2 }, note: 'India red-ball top-order core alongside Bumrah' },
    klrahul: { delta: { topOrderBatting: 3 }, note: '2024 Perth Test match-winning 77 opening stand under Bumrah' },
    axar: { delta: { spinBowling: 2, lowerOrderBatting: 2 }, note: 'India white-ball & Test teammate alongside Bumrah' },
    ashwin: { delta: { spinBowling: 2 }, note: 'India Test spearhead alongside stand-in Bumrah' }
  },
  patidar: {
    kohli: { delta: { topOrderBatting: 4 }, note: 'Anchored back-to-back RCB title charges under Patidar' },
    salt: { delta: { topOrderBatting: 4 }, note: '176 SR Powerplay fireworks in RCB title era under Patidar' },
    krunal: { delta: { spinBowling: 4, lowerOrderBatting: 2 }, note: '2025 Final POTM match-winner under Patidar' },
    hazlewood: { delta: { paceBowling: 4 }, note: 'Title-winning hard-length spearhead under Patidar' },
    jitesh: { delta: { lowerOrderBatting: 3, wicketkeeping: 1 }, note: 'Clutch finisher & deputy in RCB championship runs' },
    bhuvi: { delta: { paceBowling: 3 }, note: 'Experienced swing & death control under Patidar' },
    dk_p: { delta: { topOrderBatting: 2 }, note: 'Top-order stabilizer in RCB 2025-26 era under Patidar' },
    david_t: { delta: { lowerOrderBatting: 3 }, note: 'RCB death-overs six-hitter in 2025 title campaign under Patidar' },
    yash_d: { delta: { paceBowling: 3 }, note: '2025 RCB title campaign death-overs left-arm quick under Patidar' },
    suyash: { delta: { spinBowling: 3 }, note: '2025 RCB championship middle-overs leg-spinner under Patidar' },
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
    umesh: { delta: { paceBowling: 3 }, note: '2014 KKR title pace spearhead under Gambhir' },
    morkel_m: { delta: { paceBowling: 3 }, note: '2014 KKR title hit-the-deck pace under Gambhir' },
    kallis: { delta: { topOrderBatting: 3, paceBowling: 2 }, note: '2012 KKR championship veteran all-rounder under Gambhir' },
    balaji: { delta: { paceBowling: 3 }, note: '2012 KKR title death-overs seam specialist under Gambhir' },
    kuldeep: { delta: { spinBowling: 2 }, note: 'Early KKR wrist-spin grooming under Gambhir' },
    bhatia: { delta: { paceBowling: 2, lowerOrderBatting: 1 }, note: '2012 KKR championship utility all-rounder under Gambhir' },
    sehwag: { delta: { topOrderBatting: 3 }, note: 'Long-time Delhi & India opening partner alongside Gambhir' },
    mishra: { delta: { spinBowling: 2 }, note: 'Early DD & India white-ball spinner under Gambhir' },
    karthik: { delta: { middleOrderBatting: 2 }, note: '2010 Asia Cup & India white-ball teammate with Gambhir' },
    sky: { delta: { middleOrderBatting: 3 }, note: '2014-17 KKR championship finisher role groomed under Gambhir' },
    cummins: { delta: { paceBowling: 2 }, note: '2014 KKR title squad & early express bursts under Gambhir' },
    tiwary_m: { delta: { middleOrderBatting: 3 }, note: '2012 KKR Final championship winning boundaries under Gambhir' },
    vinay: { delta: { paceBowling: 2 }, note: '2014 KKR title seam squad contributor under Gambhir' },
    coult_nile: { delta: { paceBowling: 3 }, note: '2017 KKR 15-wicket eliminator heroics under Gambhir' },
    kohli: { delta: { topOrderBatting: 2 }, note: '2010-11 India ODI bilateral top-order core under Gambhir' },
    shaw: { delta: { topOrderBatting: 2 }, note: '2018 DD 62-run IPL teenage debut under Gambhir' },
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
    chahal: { delta: { spinBowling: 3 }, note: '2025 PBKS playoff wicket-taking leg-spinner under Shreyas Iyer' },
    pant: { delta: { middleOrderBatting: 3 }, note: 'DC 2020 Finalist core partnership with Shreyas Iyer' },
    rabada: { delta: { paceBowling: 3 }, note: '2020 Purple Cap spearhead under Shreyas Iyer' },
    venkatesh: { delta: { middleOrderBatting: 3 }, note: '2024 KKR playoff & Final match-winner under Shreyas Iyer' },
    rinku: { delta: { lowerOrderBatting: 3 }, note: '2024 KKR title finisher under Shreyas Iyer' },
    salt: { delta: { topOrderBatting: 3 }, note: '2024 KKR championship powerplay blitz under Shreyas Iyer' },
    harshit: { delta: { paceBowling: 3 }, note: '2024 KKR title breakout 19-wicket quick under Shreyas Iyer' },
    vaibhav: { delta: { paceBowling: 3 }, note: '2024 KKR title new-ball swing spearhead under Shreyas Iyer' },
    raghuvanshi: { delta: { topOrderBatting: 2 }, note: '155 SR youth breakout backed by Shreyas Iyer' },
    hetmyer: { delta: { lowerOrderBatting: 2 }, note: 'Finisher bursts in DC under Shreyas Iyer' },
    dhawan: { delta: { topOrderBatting: 3 }, note: '618-run 2020 DC Finalist opener under Shreyas Iyer' },
    ashwin: { delta: { spinBowling: 2 }, note: '2020 DC Finalist experienced off-spinner under Shreyas Iyer' },
    axar: { delta: { spinBowling: 3 }, note: '2020 DC Finalist middle-overs choke under Shreyas Iyer' },
    mishra: { delta: { spinBowling: 2 }, note: '2019-20 DC veteran leg-spinner under Shreyas Iyer' },
    nitish_r: { delta: { middleOrderBatting: 2 }, note: '2024 KKR title squad contributor under Shreyas Iyer' },
    shaw: { delta: { topOrderBatting: 3 }, note: '2018-20 DC Finalist explosive powerplay opener under Shreyas Iyer' },
    cummins: { delta: { paceBowling: 2, lowerOrderBatting: 2 }, note: '2022 KKR 14-ball fifty & strike spells under Shreyas Iyer' },
    sharma_i: { delta: { paceBowling: 3 }, note: '2019-20 DC Finalist new-ball Indian pacer under Shreyas Iyer' }
  },
  cummins: {
    head: { delta: { topOrderBatting: 4 }, note: 'Ultra-aggressive Travhishek assault under fellow Aussie Cummins' },
    abhishek: { delta: { topOrderBatting: 4 }, note: 'Unleashed fearless 172+ SR powerplay role under Cummins' },
    klass: { delta: { middleOrderBatting: 3 }, note: 'Spin-crushing SRH middle-order powerhouse under Cummins' },
    natarajan: { delta: { paceBowling: 3 }, note: 'Death yorker resurgence in 2024 under Cummins' },
    bhuvi: { delta: { paceBowling: 3 }, note: 'Powerplay swing foil alongside Cummins' },
    harshal: { delta: { paceBowling: 2 }, note: 'SRH 2025-26 slower-ball death partner with Cummins' },
    kishan: { delta: { middleOrderBatting: 3 }, note: 'Explosive 2025 SRH 106* arrival under Cummins' },
    chahar_r: { delta: { spinBowling: 2 }, note: '2025 SRH middle-overs leg-spinner under Cummins' },
    agarwal: { delta: { topOrderBatting: 2 }, note: '2024 SRH squad opener alongside Cummins' },
    starc: { delta: { paceBowling: 3 }, note: '2023 ODI WC winning Australia pace partner under Cummins' },
    hazlewood: { delta: { paceBowling: 3 }, note: '2023 ODI WC winning Australia seam partner under Cummins' },
    green: { delta: { middleOrderBatting: 2, paceBowling: 2 }, note: 'Australia all-format squad teammate under Cummins' },
    tye: { delta: { paceBowling: 2 }, note: 'Australia white-ball death-overs teammate with Cummins' },
    david_t: { delta: { lowerOrderBatting: 2 }, note: 'Australia white-ball finisher alongside Cummins' },
    tripathi: { delta: { middleOrderBatting: -2 }, note: 'Streaky role in ultra-aggressive batting unit' },
    shami: { delta: { paceBowling: -2 }, note: 'Expensive post-return SRH phase' }
  },
  warne: {
    watson: { delta: { topOrderBatting: 3, paceBowling: 3 }, note: 'Inaugural 2008 MVP all-rounder unleashed by Warne' },
    pathan_y: { delta: { middleOrderBatting: 4 }, note: '179 SR 2008 title heroics backed by Warne' },
    jadeja: { delta: { lowerOrderBatting: 3 }, note: 'Backed as fearless Rockstar finisher by Warne' },
    rahane: { delta: { topOrderBatting: 2 }, note: 'Backed into calm RR opener role around Warne' },
    munaf: { delta: { paceBowling: 3 }, note: '2008 RR title seam spearhead under Warne' },
    unadkat: { delta: { paceBowling: 1 }, note: 'Early RR bowling squad learning under Warne' },
    gilchrist: { delta: { topOrderBatting: 2, wicketkeeping: 1 }, note: '1999 Australia ODI stand-in captaincy alongside Warne' }
  },
  warner: {
    bhuvi: { delta: { paceBowling: 4 }, note: 'Back-to-back Purple Caps leading SRH attack for Warner' },
    rashid: { delta: { spinBowling: 4 }, note: 'Untouchable leg-spin weapon under Warner' },
    bairstow: { delta: { topOrderBatting: 4 }, note: 'Record 185-run opening blitz with Warner' },
    dhawan: { delta: { topOrderBatting: 3 }, note: 'Title-winning left-right opening chemistry with Warner' },
    mustafizur: { delta: { paceBowling: 3 }, note: '2016 Championship death cutter hero under Warner' },
    kaul: { delta: { paceBowling: 3 }, note: '21-wicket peak season under Warner' },
    natarajan: { delta: { paceBowling: 3 }, note: '2020 SRH yorker breakthrough backed by Warner' },
    sandeep: { delta: { paceBowling: 3 }, note: '2018-20 SRH swing spearhead under Warner' },
    saha: { delta: { topOrderBatting: 2, wicketkeeping: 1 }, note: '2020 SRH playoff powerplay keeper-opener under Warner' },
    yuvraj: { delta: { middleOrderBatting: 3 }, note: '2016 SRH championship middle-order power under Warner' },
    abhishek: { delta: { middleOrderBatting: 1 }, note: 'Early SRH batting development under Warner' },
    marsh_s: { delta: { topOrderBatting: 2 }, note: 'Australia left-handed opening pair teammate with Warner' },
    starc: { delta: { paceBowling: 3 }, note: '2015 & 2023 World Cup Australia spearhead alongside Warner' },
    hazlewood: { delta: { paceBowling: 2 }, note: 'Australia all-format title teammate alongside Warner' },
    holder: { delta: { lowerOrderBatting: 2, paceBowling: 3 }, note: '2020 SRH playoff winning late-season surge under Warner' },
    steyn: { delta: { paceBowling: 3 }, note: '2014-15 SRH fiery new-ball spearhead under Warner' },
    shakib: { delta: { spinBowling: 2, middleOrderBatting: 2 }, note: '2019 SRH all-round contributor alongside Warner' },
    abhishek_p: { delta: { topOrderBatting: 2 }, note: '2023-24 DC fearless young keeper-opener under Warner' },
    head: { delta: { topOrderBatting: 2 }, note: 'Australia white-ball aggressive opening partner alongside Warner' },
    sharma_i: { delta: { paceBowling: 2 }, note: '2015 SRH & 2023 DC veteran seam pacer alongside Warner' },
    pandey: { delta: { middleOrderBatting: -3 }, note: 'Costly SRH chase slowdowns under Warner' },
    williamson: { delta: { middleOrderBatting: -2 }, note: '2021 SRH leadership transition disruption' }
  },
  williamson: {
    rashid: { delta: { spinBowling: 4 }, note: 'Match-winning defensive spin control under Williamson' },
    bhuvi: { delta: { paceBowling: 3 }, note: 'Powerplay & death bowling leader under Williamson' },
    sandeep: { delta: { paceBowling: 3 }, note: 'Swing & death control under Williamson' },
    kaul: { delta: { paceBowling: 3 }, note: '2018 SRH Finalist 21-wicket spearhead under Williamson' },
    dhawan: { delta: { topOrderBatting: 3 }, note: '2018 SRH Finalist opening anchor alongside Williamson' },
    shakib: { delta: { spinBowling: 3, middleOrderBatting: 2 }, note: '2018 SRH Finalist all-round pillar under Williamson' },
    boult: { delta: { paceBowling: 4 }, note: 'New Zealand World Cup & SRH left-arm spearhead under Williamson' },
    conway: { delta: { topOrderBatting: 3 }, note: 'New Zealand international top-order anchor under Williamson' },
    mcclenaghan: { delta: { paceBowling: 2 }, note: 'New Zealand white-ball quick under Williamson' },
    pooran: { delta: { middleOrderBatting: 2 }, note: '2022 SRH 144 SR middle-order revival under Williamson' },
    tripathi: { delta: { middleOrderBatting: 3 }, note: '2022 SRH 413-run 158 SR breakout under Williamson' },
    holder: { delta: { paceBowling: 2, lowerOrderBatting: 2 }, note: '2021 SRH wicket-taking seam all-rounder under Williamson' },
    pathan_y: { delta: { middleOrderBatting: 2 }, note: '2018 SRH Finalist experienced finisher under Williamson' },
    shashank: { delta: { lowerOrderBatting: 1 }, note: '2022 SRH debut cameo under Williamson' },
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
    ashwin: { delta: { spinBowling: 3 }, note: '2022 RR Finalist tactical spin core under Samson' },
    sandeep: { delta: { paceBowling: 3 }, note: 'RR death-overs yorker specialist under Samson' },
    avesh: { delta: { paceBowling: 3 }, note: '2024 RR playoff 19-wicket quick under Samson' },
    prasidh: { delta: { paceBowling: 3 }, note: '2022 RR Finalist 19-wicket pace spearhead under Samson' },
    morris: { delta: { paceBowling: 2, lowerOrderBatting: 2 }, note: '2021 RR wicket-taking & chase bursts under Samson' },
    mustafizur: { delta: { paceBowling: 2 }, note: '2021 RR death cutter bowler under Samson' },
    nitish_r: { delta: { middleOrderBatting: 2 }, note: '2025 RR experienced left-hander under Samson' },
    shreyas_g: { delta: { spinBowling: 2 }, note: '2021 RR leg-spin teammate with Samson' },
    holder: { delta: { paceBowling: 2 }, note: '2023 RR seam option under Samson' },
    tye: { delta: { paceBowling: 2 }, note: '2020-21 RR slower-ball death option under Samson' },
    dk_p: { delta: { middleOrderBatting: -2 }, note: 'Out-of-position #4 slump in RR' }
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
    tilak: { delta: { middleOrderBatting: 3 }, note: '2024-25 MI reliable middle-order core under Hardik' },
    naman_d: { delta: { lowerOrderBatting: 2 }, note: 'Explosive MI finisher spark under Hardik' },
    sharma_m: { delta: { paceBowling: 4 }, note: '27-wicket 2023 GT Finalist resurgence under Hardik' },
    noor: { delta: { spinBowling: 3 }, note: '2023 GT Finalist 16-wicket mystery spin under Hardik' },
    boult: { delta: { paceBowling: 3 }, note: '2025 MI Powerplay strike quick under Hardik' },
    deepak: { delta: { paceBowling: 2 }, note: '2025 MI swing bowling partner with Hardik' },
    sai_k: { delta: { spinBowling: 2 }, note: '2022 GT title-winning squad spinner under Hardik' },
    kohli: { delta: { topOrderBatting: 2 }, note: 'India white-ball senior chase anchor alongside Hardik' },
    samson: { delta: { middleOrderBatting: 2 }, note: '2022-23 India T20I squad keeper under Hardik' },
    tripathi: { delta: { middleOrderBatting: 2 }, note: '2023 India T20I attacking #3 under Hardik' },
    chawla: { delta: { spinBowling: 2 }, note: '2024 MI steady middle-overs leg-spinner under Hardik' },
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
    buttler: { delta: { topOrderBatting: 3 }, note: '2025 GT 538-run top-order partner alongside Gill' },
    siraj: { delta: { paceBowling: 3 }, note: '2025 GT leading new-ball spearhead under Gill' },
    sai_k: { delta: { spinBowling: 3 }, note: '2025 GT leading domestic wicket spinner under Gill' },
    shahrukh: { delta: { lowerOrderBatting: 2 }, note: 'GT middle/death hitter backed under Gill' },
    sharma_m: { delta: { paceBowling: 2 }, note: '2024 GT death-bowling regular under Gill' },
    jurel: { delta: { lowerOrderBatting: 2, wicketkeeping: 1 }, note: '2024 Zimbabwe T20I tour keeper under Gill' },
    abhishek: { delta: { topOrderBatting: 3 }, note: '2024 Zimbabwe 46-ball T20I century opening with Gill' },
    rinku: { delta: { lowerOrderBatting: 2 }, note: '2024 Zimbabwe T20I tour finisher under Gill' },
    parag: { delta: { middleOrderBatting: 2 }, note: '2024 Zimbabwe T20I debut under Gill' },
    sharma_i: { delta: { paceBowling: 2 }, note: '2025 GT experienced Indian new-ball pacer under Gill' },
    williamson: { delta: { topOrderBatting: -2 }, note: 'Slow powerplay fit alongside Gill' },
    saha: { delta: { topOrderBatting: -2 }, note: 'Late-career powerplay dip' }
  },
  klrahul: {
    agarwal: { delta: { topOrderBatting: 3 }, note: 'Productive PBKS opening partnership with KL Rahul' },
    gayle: { delta: { topOrderBatting: 3 }, note: 'Universe Boss middle/top firepower in PBKS under Rahul' },
    pooran: { delta: { middleOrderBatting: 3 }, note: '15-ball fifty & LSG middle destruction under Rahul' },
    bishnoi: { delta: { spinBowling: 3 }, note: 'Attacking googly role under Rahul' },
    dekock: { delta: { topOrderBatting: 3 }, note: '508-run LSG playoff opening pair with KL Rahul' },
    shami: { delta: { paceBowling: 3 }, note: '2020-21 PBKS 39 wickets in 2 seasons under KL Rahul' },
    arshdeep: { delta: { paceBowling: 3 }, note: 'Early PBKS death-bowling rise under KL Rahul' },
    badoni: { delta: { middleOrderBatting: 3 }, note: 'Clutch LSG debut & rescue knocks backed by KL Rahul' },
    khan_m: { delta: { paceBowling: 3 }, note: '5.97 econ 2022 LSG debut pace sensation under KL Rahul' },
    avesh: { delta: { paceBowling: 3 }, note: '2022 LSG 18-wicket strike pacer under KL Rahul' },
    krunal: { delta: { spinBowling: 2 }, note: 'Economical LSG middle-overs control under KL Rahul' },
    holder: { delta: { paceBowling: 2 }, note: '2022 LSG playoff seam all-rounder under KL Rahul' },
    stoinis: { delta: { middleOrderBatting: 3 }, note: 'Match-winning LSG chase knocks under Rahul' },
    shahrukh: { delta: { lowerOrderBatting: 2 }, note: '2021 PBKS death-overs power hitting under KL Rahul' },
    ashutosh: { delta: { lowerOrderBatting: 2 }, note: '2025 DC clutch finishing partnership alongside KL Rahul' },
    kohli: { delta: { topOrderBatting: 2 }, note: '2022 SA ODI tour senior anchor alongside captain KL Rahul' },
    gaikwad: { delta: { topOrderBatting: 2 }, note: 'India ODI bilateral squad opener alongside KL Rahul' },
    sai: { delta: { topOrderBatting: 3 }, note: '2023 SA ODI debut back-to-back fifties under KL Rahul' },
    prabhsimran: { delta: { topOrderBatting: 2 }, note: '2019-21 PBKS young keeper-opener groomed under KL Rahul' },
    pandey: { delta: { middleOrderBatting: 2 }, note: '2022 LSG playoff squad veteran under KL Rahul' },
    tye: { delta: { paceBowling: 2 }, note: '2019 KXIP bowling unit alongside KL Rahul' },
    maxwell: { delta: { middleOrderBatting: -4 }, note: '2020 PBKS 108-run, 0-six drought under Rahul' },
    hooda: { delta: { middleOrderBatting: -3 }, note: 'Form dip in 2023 LSG middle order under Rahul' }
  },
  pant: {
    axar: { delta: { spinBowling: 3, lowerOrderBatting: 2 }, note: 'Reliable DC spin/finisher core with Pant' },
    kuldeep: { delta: { spinBowling: 4 }, note: 'DC comeback wicket-taking peak under Pant' },
    stubbs: { delta: { middleOrderBatting: 3 }, note: '190 SR 360 finisher breakout under Pant' },
    abhishek_p: { delta: { topOrderBatting: 3 }, note: 'Aggressive left-hand breakthrough under Pant' },
    dhawan: { delta: { topOrderBatting: 3 }, note: '587-run 2021 DC table-topper opener under Pant' },
    rabada: { delta: { paceBowling: 3 }, note: '2021 DC strike pace leader under Pant' },
    avesh: { delta: { paceBowling: 3 }, note: '2021 DC 24-wicket breakout pacer under Pant' },
    khaleel: { delta: { paceBowling: 3 }, note: '2022-24 DC powerplay left-arm strike under Pant' },
    pooran: { delta: { middleOrderBatting: 3 }, note: '2025 LSG 196 SR power-hitting core alongside Pant' },
    marsh_m: { delta: { topOrderBatting: 2 }, note: '2022-24 DC aggressive top-order partner under Pant' },
    klrahul: { delta: { topOrderBatting: 2 }, note: '2022 SA T20I India series teammate alongside Pant' },
    khan_m: { delta: { paceBowling: 2 }, note: '2025 LSG left-arm pace unit under Pant' },
    badoni: { delta: { middleOrderBatting: 2 }, note: '2025 LSG finisher under captain Pant' },
    bhuvi: { delta: { paceBowling: 3 }, note: '2022 SA T20I series POTM under captain Pant' },
    sharma_i: { delta: { paceBowling: 2 }, note: '2021-24 DC new-ball Indian pace leader under Pant' },
    shaw: { delta: { topOrderBatting: -4 }, note: 'Opening form collapse & drop under Pant' },
    warner: { delta: { topOrderBatting: -3 }, note: '2024 DC late powerplay struggle' }
  },
  axar: {
    kuldeep: { delta: { spinBowling: 4 }, note: 'Twin India/DC spin squeeze under Axar' },
    stubbs: { delta: { middleOrderBatting: 3 }, note: 'Trusted death finisher under DC captain Axar' },
    starc: { delta: { paceBowling: 3 }, note: 'New-ball & death spearhead under Axar' },
    abhishek_p: { delta: { topOrderBatting: 3 }, note: 'Fearless powerplay spark under Axar' },
    klrahul: { delta: { topOrderBatting: 3 }, note: '2025 DC anchor & 112* under DC captain Axar' },
    faf: { delta: { topOrderBatting: 2 }, note: 'Experienced 2025 DC opening deputy under Axar' },
    ashutosh: { delta: { lowerOrderBatting: 3 }, note: '2025 DC 66* opening chase heroics under DC captain Axar' },
    natarajan: { delta: { paceBowling: 2 }, note: 'DC left-arm death option under Axar' }
  },
  gaikwad: {
    dube: { delta: { middleOrderBatting: 3 }, note: '162+ SR spin assault & India gold teammate under Gaikwad' },
    jadeja: { delta: { spinBowling: 3, lowerOrderBatting: 2 }, note: 'CSK senior all-round pillar under Gaikwad' },
    pathirana: { delta: { paceBowling: 3 }, note: 'Death-overs sling spearhead under Gaikwad' },
    dhoni: { delta: { lowerOrderBatting: 2, wicketkeeping: 1 }, note: 'CSK finishing guidance alongside captain Gaikwad' },
    conway: { delta: { topOrderBatting: 2 }, note: 'CSK left-right opening pair with Gaikwad' },
    noor: { delta: { spinBowling: 3 }, note: '2025 CSK leading wicket wrist-spinner under Gaikwad' },
    khaleel: { delta: { paceBowling: 2 }, note: '2025 CSK Powerplay left-arm swing under Gaikwad' },
    jaiswal: { delta: { topOrderBatting: 3 }, note: '2023 Asian Games Gold India opening partner with Gaikwad' },
    tilak: { delta: { middleOrderBatting: 2 }, note: '2023 Asian Games Gold India middle-order under Gaikwad' },
    rinku: { delta: { lowerOrderBatting: 2 }, note: '2023 Asian Games Gold India finisher under Gaikwad' },
    arshdeep: { delta: { paceBowling: 2 }, note: '2023 Asian Games Gold India pacer under Gaikwad' },
    bishnoi: { delta: { spinBowling: 2 }, note: '2023 Asian Games Gold India leg-spinner under Gaikwad' },
    sai_k: { delta: { spinBowling: 3 }, note: '2023 Asian Games Gold India left-arm spinner under Gaikwad' },
    tripathi: { delta: { middleOrderBatting: 2 }, note: '2025 CSK top/middle-order teammate under Gaikwad' },
    ashwin: { delta: { spinBowling: 2 }, note: '2025 CSK homecoming veteran off-spinner under Gaikwad' },
    shardul: { delta: { paceBowling: 2 }, note: '2024 CSK seam wicket-taker under Gaikwad' }
  },
  raina: {
    jadeja: { delta: { spinBowling: 3, lowerOrderBatting: 2 }, note: '2016 Gujarat Lions table-topper all-rounder under Raina' },
    mccullum: { delta: { topOrderBatting: 3 }, note: 'Explosive 2016-17 Gujarat Lions opening blitz under Raina' },
    karthik: { delta: { middleOrderBatting: 2, wicketkeeping: 1 }, note: 'Gujarat Lions & India ODI stand-in core under Raina' },
    kulkarni: { delta: { paceBowling: 3 }, note: '18-wicket 2016 GL Powerplay spearhead under Raina' },
    praveen: { delta: { paceBowling: 2 }, note: 'Swing bowling control in 2016 GL under Raina' },
    dhoni: { delta: { middleOrderBatting: 2 }, note: 'CSK/India leadership chemistry with Raina' },
    rohit: { delta: { topOrderBatting: 2 }, note: '2010-11 India white-ball tour core under Raina' },
    dhawan: { delta: { topOrderBatting: 2 }, note: '2011 West Indies & Bangladesh tour under Raina' },
    bhuvi: { delta: { paceBowling: 2 }, note: '2014 Bangladesh tour pace leader under Raina' },
    kohli: { delta: { middleOrderBatting: 2 }, note: '2010-14 India white-ball top-order core under stand-in Raina' },
    bravo: { delta: { paceBowling: 3, lowerOrderBatting: 2 }, note: '2016-17 Gujarat Lions table-topper all-rounder under Raina' },
    tye: { delta: { paceBowling: 3 }, note: '2017 Gujarat Lions hat-trick IPL debut under Raina' },
    pathan_y: { delta: { middleOrderBatting: 2 }, note: '2010 Zimbabwe India tour teammate under Raina' },
    ashwin: { delta: { spinBowling: 2 }, note: '2014 Bangladesh ODI tour spinner under Raina' },
    harbhajan: { delta: { spinBowling: 2 }, note: '2011 West Indies ODI series veteran under Raina' }
  },
  karthik: {
    russell: { delta: { lowerOrderBatting: 4, paceBowling: 2 }, note: 'Historic 510-run 205 SR 2019 MVP season under KKR captain DK' },
    narine: { delta: { spinBowling: 3, topOrderBatting: 2 }, note: '2018-19 KKR MVP all-round engine under DK' },
    gill: { delta: { topOrderBatting: 3 }, note: 'IPL breakthrough & 440-run 2020 opening growth under DK' },
    nitish_r: { delta: { middleOrderBatting: 3 }, note: 'Consistent KKR middle-order core under DK' },
    varun: { delta: { spinBowling: 3 }, note: '2020 KKR mystery-spin 17-wicket arrival under DK' },
    kuldeep: { delta: { spinBowling: 2 }, note: '2018 KKR Playoff 17-wicket attack under DK' },
    prasidh: { delta: { paceBowling: 2 }, note: 'KKR express pace debut under DK' },
    cummins: { delta: { paceBowling: 2, lowerOrderBatting: 1 }, note: '2020 KKR squad pacer under DK' },
    chawla: { delta: { spinBowling: 2 }, note: '2018 KKR playoff veteran leg-spinner under DK' },
    johnson: { delta: { paceBowling: 2 }, note: '2018 KKR playoff left-arm quick under DK' },
    tripathi: { delta: { topOrderBatting: 2 }, note: '2020 KKR attacking opener arrival under DK' }
  },
  rahane: {
    buttler: { delta: { topOrderBatting: 4 }, note: '2018 RR 5 consecutive fifties surge under Rahane' },
    samson: { delta: { topOrderBatting: 3 }, note: 'RR middle/top-order partnership under Rahane' },
    archer: { delta: { paceBowling: 3 }, note: '2018-19 RR IPL express arrival under Rahane' },
    shreyas_g: { delta: { spinBowling: 3 }, note: '2019 RR 20-wicket hat-trick season under Rahane' },
    narine: { delta: { spinBowling: 3, topOrderBatting: 2 }, note: '2025 KKR veteran all-round spearhead under Rahane' },
    varun: { delta: { spinBowling: 3 }, note: '2025 KKR mystery spin weapon under Rahane' },
    raghuvanshi: { delta: { topOrderBatting: 2 }, note: '2025 KKR emerging top-order star under Rahane' },
    vaibhav: { delta: { paceBowling: 2 }, note: '2025 KKR swing pacer under Rahane' },
    bumrah: { delta: { paceBowling: 3 }, note: 'Historic 2020-21 BGT Australia Test series win under Rahane' },
    siraj: { delta: { paceBowling: 3 }, note: '2020-21 BGT Gabba 5-wicket Test debut breakthrough under Rahane' },
    shardul: { delta: { paceBowling: 3, lowerOrderBatting: 2 }, note: '2021 Gabba match-winning 67 & 7 wickets under Rahane' },
    pant: { delta: { middleOrderBatting: 4 }, note: '2021 Gabba 89* immortal Test chase under Rahane' },
    ashwin: { delta: { spinBowling: 3 }, note: '2020-21 BGT Sydney grit & wickets under Rahane' },
    jadeja: { delta: { lowerOrderBatting: 3, spinBowling: 2 }, note: '2020 MCG Boxing Day victory core under Rahane' },
    gill: { delta: { topOrderBatting: 3 }, note: '2021 Gabba 91 breakout opener under Rahane' },
    kohli: { delta: { topOrderBatting: 2 }, note: 'India red-ball core alongside deputy/stand-in Rahane' },
    iyer: { delta: { middleOrderBatting: 2 }, note: '2017 Dharamsala Test victory debut under Rahane' },
    agarwal: { delta: { topOrderBatting: 2 }, note: '2021 BGT Australia Test victory teammate under Rahane' },
    nitish_r: { delta: { middleOrderBatting: 2 }, note: '2025 RR experienced middle-order teammate under Rahane' },
    venkatesh: { delta: { middleOrderBatting: 2 }, note: '2025 KKR middle-order core under Rahane' },
    kulkarni: { delta: { paceBowling: 2 }, note: '2018-19 RR lead new-ball swing pacer under Rahane' },
    bhatia: { delta: { paceBowling: 2 }, note: 'RR middle-overs seam utility under Rahane' },
    tripathi: { delta: { middleOrderBatting: 2 }, note: '2018-19 RR top/middle-order contributor under Rahane' },
    dhoni: { delta: { middleOrderBatting: 2 }, note: '2015 Zimbabwe tour & 2017 RPSG senior partnership with Rahane' }
  },
  nitish_r: {
    rinku: { delta: { lowerOrderBatting: 4 }, note: 'Famous 5 sixes chase & 474-run 2023 season under Nitish Rana' },
    varun: { delta: { spinBowling: 3 }, note: '20-wicket 2023 KKR spin spearhead under Nitish Rana' },
    narine: { delta: { spinBowling: 2 }, note: '2023 KKR tight middle overs under Nitish Rana' },
    russell: { delta: { lowerOrderBatting: 2 }, note: '2023 KKR finisher alongside Nitish Rana' },
    vaibhav: { delta: { paceBowling: 2 }, note: '2023 KKR new-ball debut pacer under Nitish Rana' },
    venkatesh: { delta: { topOrderBatting: 3 }, note: '2023 KKR century & 404-run surge under Nitish Rana' },
    shardul: { delta: { paceBowling: 2, lowerOrderBatting: 2 }, note: '2023 KKR RCB blitz 68 & impact under Nitish Rana' }
  },
  harbhajan: {
    sachin: { delta: { topOrderBatting: 2 }, note: '2011-12 MI & India stalwart alongside Harbhajan' },
    malinga: { delta: { paceBowling: 3 }, note: '2011 Champions League T20 winning spearhead under Harbhajan' },
    pollard: { delta: { lowerOrderBatting: 3 }, note: '2011 CLT20 clutch power under Harbhajan' },
    rayudu: { delta: { middleOrderBatting: 2 }, note: '2011-12 MI consistent core under Harbhajan' },
    chahal: { delta: { spinBowling: 2 }, note: '2011 CLT20 Final winning debut spinner under Harbhajan' },
    rohit: { delta: { middleOrderBatting: 3 }, note: '2011-12 MI championship-building middle-order pillar under Harbhajan' },
    bravo: { delta: { paceBowling: 2, lowerOrderBatting: 2 }, note: '2008-10 MI seam all-rounder teammate with Harbhajan' },
    ojha_p: { delta: { spinBowling: 2 }, note: '2012 MI spin twin partner alongside Harbhajan' },
    sky: { delta: { middleOrderBatting: 1 }, note: '2012-13 MI early squad grooming alongside Harbhajan' },
    rp_singh: { delta: { paceBowling: 2 }, note: '2012 MI playoff seam bowler under Harbhajan' }
  },
  ashwin: {
    klrahul: { delta: { topOrderBatting: 4 }, note: '659-run 158 SR 2018 PBKS breakout under Ashwin' },
    gayle: { delta: { topOrderBatting: 3 }, note: '2018-19 PBKS explosive opening bursts under Ashwin' },
    agarwal: { delta: { topOrderBatting: 3 }, note: '2018-19 PBKS top-order spark under Ashwin' },
    shami: { delta: { paceBowling: 3 }, note: '2019 PBKS 19-wicket pace leader under Ashwin' },
    tye: { delta: { paceBowling: 4 }, note: '2018 Purple Cap 24-wicket season under Ashwin' },
    pooran: { delta: { middleOrderBatting: 2 }, note: '2019 PBKS 157 SR IPL arrival under Ashwin' },
    axar: { delta: { spinBowling: 2 }, note: '2018 KXIP left-arm finger-spin twin alongside Ashwin' }
  },
  sehwag: {
    gambhir: { delta: { topOrderBatting: 4 }, note: 'Iconic Delhi & India opening partnership alongside Sehwag' },
    warner: { delta: { topOrderBatting: 3 }, note: 'Explosive early Delhi Daredevils opening partner with Sehwag' },
    abd: { delta: { middleOrderBatting: 2 }, note: '2009 Delhi semifinal century era alongside Sehwag' },
    morkel_m: { delta: { paceBowling: 4 }, note: '2012 Purple Cap 25-wicket DD dominance under Sehwag' },
    nehra: { delta: { paceBowling: 3 }, note: '2009 DD table-topper pace attack under Sehwag' },
    mishra: { delta: { spinBowling: 3 }, note: '2008 DD hat-trick leg-spinner under Sehwag' },
    pathan_i: { delta: { lowerOrderBatting: 2, paceBowling: 2 }, note: '2011-12 DD all-rounder under Sehwag' },
    sachin: { delta: { topOrderBatting: 2 }, note: '2011 World Cup & India ODI partnership alongside Sehwag' },
    zaheer: { delta: { paceBowling: 2 }, note: 'India championship fast bowler alongside Sehwag' },
    dhoni: { delta: { middleOrderBatting: 2 }, note: '2011 IND 219 ODI & Test middle-order core under Sehwag' },
    rohit: { delta: { middleOrderBatting: 2 }, note: '2011 WI & IND bilateral ODI runs under stand-in Sehwag' },
    kohli: { delta: { topOrderBatting: 2 }, note: '2011 IND ODI bilateral century chase under stand-in Sehwag' },
    raina: { delta: { middleOrderBatting: 2 }, note: 'India white-ball middle-order teammate under Sehwag' },
    pietersen: { delta: { middleOrderBatting: 3 }, note: '2012 DD 103* match-winning blitz under Sehwag' },
    bhatia: { delta: { paceBowling: 2 }, note: '2008-10 DD economical seam utility under Sehwag' },
    dinda: { delta: { paceBowling: 2 }, note: '2011 DD seam attack spell under Sehwag' },
    pathan_y: { delta: { middleOrderBatting: 2 }, note: 'India white-ball 2011 series power under Sehwag' }
  },
  zaheer: {
    pant: { delta: { middleOrderBatting: 3 }, note: '2016-17 DD fearless youth arrival backed by Zaheer' },
    samson: { delta: { topOrderBatting: 3 }, note: 'Maiden 2017 DD IPL century backed by Zaheer' },
    iyer: { delta: { middleOrderBatting: 3 }, note: 'Consistent DD #3 anchor under mentor Zaheer' },
    morris: { delta: { paceBowling: 3, lowerOrderBatting: 2 }, note: '32-ball 82* & strike pace under Zaheer' },
    cummins: { delta: { paceBowling: 2 }, note: '2017 DD pace pairing with Zaheer' },
    dekock: { delta: { topOrderBatting: 3 }, note: '2016 DD 445-run century opener under Zaheer' },
    shami: { delta: { paceBowling: 2 }, note: '2016-17 DD pace squad growth under Zaheer' },
    tahir: { delta: { spinBowling: 2 }, note: '2016 DD leg-spin wicket option under Zaheer' },
    morkel_a: { delta: { paceBowling: 2 }, note: '2015-16 DD seam all-rounder under Zaheer' }
  },
  bhuvi: {
    warner: { delta: { topOrderBatting: 2 }, note: 'SRH core leadership tandem with Bhuvi' },
    rashid: { delta: { spinBowling: 3 }, note: 'SRH world-class spin choke under stand-in captain Bhuvi' },
    sandeep: { delta: { paceBowling: 2 }, note: 'SRH new-ball swing duo alongside Bhuvi' },
    natarajan: { delta: { paceBowling: 2 }, note: 'SRH death-overs yorker partner with Bhuvi' },
    dhawan: { delta: { topOrderBatting: 2 }, note: 'India white-ball stand-in tour & SRH veteran alongside Bhuvi' },
    abhishek: { delta: { topOrderBatting: 2 }, note: '2022-23 SRH emerging opener under stand-in Bhuvi' },
    tripathi: { delta: { middleOrderBatting: 2 }, note: '2022-23 SRH counter-attacker alongside Bhuvi' },
    klass: { delta: { middleOrderBatting: 2 }, note: '2023 SRH 448-run breakout season alongside Bhuvi' }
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
    yuvraj: { delta: { middleOrderBatting: 2 }, note: 'India international core under Kumble' },
    uthappa: { delta: { middleOrderBatting: 2 }, note: '2009-10 RCB playoff surges under Kumble' },
    sehwag: { delta: { topOrderBatting: 3 }, note: 'India Test match-winner alongside Kumble' },
    dhoni: { delta: { middleOrderBatting: 2 }, note: '2007-08 India Test team core under Kumble' },
    gambhir: { delta: { topOrderBatting: 3 }, note: '2008 Test series double-century breakthrough under Kumble' },
    pietersen: { delta: { middleOrderBatting: 2 }, note: '2009-10 RCB Final/Semifinal charge under Kumble' },
    praveen: { delta: { paceBowling: 3 }, note: '2009-10 RCB new-ball swing spearhead under Kumble' },
    rp_singh: { delta: { paceBowling: 2 }, note: '2007-08 India Test tour swing pacer under Kumble' },
    sreesanth: { delta: { paceBowling: 2 }, note: '2007-08 India Test seam attacker under Kumble' },
    sharma_i: { delta: { paceBowling: 3 }, note: '2008 Australia Test breakthrough spell under Kumble' }
  },
  sachin: {
    malinga: { delta: { paceBowling: 4 }, note: 'Peak yorker devastation under Sachin' },
    pollard: { delta: { middleOrderBatting: 3, lowerOrderBatting: 3 }, note: 'Raw MI finishing arrival under Sachin' },
    harbhajan: { delta: { spinBowling: 3 }, note: 'Economical MI & India spin partnership with Sachin' },
    rayudu: { delta: { middleOrderBatting: 3 }, note: 'Consistent MI breakthrough under Sachin' },
    zaheer: { delta: { paceBowling: 3 }, note: 'New-ball swing mastery for India & MI with Sachin' },
    sehwag: { delta: { topOrderBatting: 3 }, note: '2011 World Cup winning India opening pair with Sachin' },
    yuvraj: { delta: { middleOrderBatting: 2 }, note: '2011 World Cup India championship teammate with Sachin' },
    munaf: { delta: { paceBowling: 2 }, note: '2011 MI playoff & WC winning pacer alongside Sachin' },
    rohit: { delta: { middleOrderBatting: 2 }, note: 'Early MI arrival alongside Sachin' },
    dhoni: { delta: { middleOrderBatting: 2 }, note: 'India international bilateral senior core alongside Sachin' },
    gambhir: { delta: { topOrderBatting: 2 }, note: 'India Test/ODI top-order teammate alongside Sachin' },
    kumble: { delta: { spinBowling: 2 }, note: '1990s-2000s India Test/ODI spin champion under Sachin' },
    bravo: { delta: { paceBowling: 2, lowerOrderBatting: 2 }, note: '2008-10 MI seam all-rounder under Sachin' },
    ojha_p: { delta: { spinBowling: 2 }, note: '2011-12 MI & India left-arm spinner alongside Sachin' },
    rp_singh: { delta: { paceBowling: 2 }, note: '2011-12 MI & India seam partner alongside Sachin' }
  },
  gilchrist: {
    rohit: { delta: { middleOrderBatting: 3, spinBowling: 2 }, note: '2009 Championship young finisher & hat-trick under Gilchrist' },
    rp_singh: { delta: { paceBowling: 4 }, note: '2009 Purple Cap 23 wickets under Gilchrist' },
    ojha_p: { delta: { spinBowling: 3 }, note: '2009/2010 wicket-taking spin surge under Gilchrist' },
    marsh_s: { delta: { topOrderBatting: 3 }, note: 'KXIP opening pair chemistry with Gilchrist' },
    sandeep: { delta: { paceBowling: 2 }, note: '2013 KXIP IPL debut swing bowler under Gilchrist' },
    chawla: { delta: { spinBowling: 2 }, note: '2011-13 KXIP leg-spinner under Gilchrist' },
    harris_r: { delta: { paceBowling: 3 }, note: '2009 Deccan Chargers championship & Australia quick under Gilchrist' },
    miller: { delta: { middleOrderBatting: 3 }, note: '2013 KXIP 38-ball century explosion under Gilchrist' },
    praveen: { delta: { paceBowling: 3 }, note: '2011-13 KXIP swing spearhead under Gilchrist' },
    warne: { delta: { spinBowling: 2 }, note: '2001-05 Australia ODI leg-spin icon alongside Gilchrist' },
    watson: { delta: { paceBowling: 2, topOrderBatting: 2 }, note: '2007 WC winning Australia all-rounder alongside Gilchrist' },
    johnson: { delta: { paceBowling: 2 }, note: 'Australia pace spearhead alongside stand-in Gilchrist' },
    bollinger: { delta: { paceBowling: 2 }, note: 'Australia ODI pace bowler alongside stand-in Gilchrist' },
    harbhajan: { delta: { spinBowling: -2 }, note: 'Old India-Australia Test rivalry intensity' }
  },
  ganguly: {
    mccullum: { delta: { topOrderBatting: 2 }, note: '2008 explosive opening spark alongside Ganguly' },
    sharma_i: { delta: { paceBowling: 2 }, note: 'Backed aggressive pace early in IPL' },
    sachin: { delta: { topOrderBatting: 3 }, note: 'Historic India ODI opening partnership with Ganguly' },
    sehwag: { delta: { topOrderBatting: 3 }, note: 'Unleashed fearless India opener role under Ganguly' },
    yuvraj: { delta: { middleOrderBatting: 3, fieldingQuality: 1 }, note: 'India 2002-03 breakout middle-order star under Ganguly' },
    zaheer: { delta: { paceBowling: 3 }, note: 'India left-arm spearhead backed by Ganguly' },
    harbhajan: { delta: { spinBowling: 3 }, note: 'India championship off-spinner under Ganguly' },
    pathan_i: { delta: { paceBowling: 3, lowerOrderBatting: 2 }, note: '2004 Pakistan tour swing phenomenon backed by Ganguly' },
    nehra: { delta: { paceBowling: 3 }, note: '2003 World Cup 6/23 heroics under Ganguly' },
    balaji: { delta: { paceBowling: 2 }, note: '2004 Pakistan tour folk-hero seam under Ganguly' },
    dhoni: { delta: { middleOrderBatting: 2 }, note: '2005 India 148 & 183* fearless #3 backing by Ganguly' },
    kumble: { delta: { spinBowling: 3 }, note: '2003 WC & historic overseas Test attack under Ganguly' },
    gambhir: { delta: { topOrderBatting: 2 }, note: '2003-04 India white-ball debut backed by Ganguly' },
    raina: { delta: { middleOrderBatting: 2 }, note: '2005 India ODI arrival backed by Ganguly' },
    karthik: { delta: { wicketkeeping: 2 }, note: '2004 India debut keeper backed by Ganguly' },
    rp_singh: { delta: { paceBowling: 2 }, note: '2005 India ODI swing debut under Ganguly' },
    sreesanth: { delta: { paceBowling: 2 }, note: '2006 India Test pace emergence alongside Ganguly' },
    dinda: { delta: { paceBowling: 2 }, note: '2008 KKR & 2012 PWI domestic pace weapon under Ganguly' },
    gayle: { delta: { topOrderBatting: -3 }, note: 'Underutilized early KKR spell before RCB surge' }
  },
  faf: {
    kohli: { delta: { topOrderBatting: 4 }, note: '730+ run RCB championship opening partnership under Faf' },
    siraj: { delta: { paceBowling: 3 }, note: 'Powerplay wicket spearhead under Faf' },
    maxwell: { delta: { middleOrderBatting: 3, spinBowling: 1 }, note: 'KGF explosive RCB core under Faf' },
    patidar: { delta: { middleOrderBatting: 3 }, note: 'Spin-crushing #3 backed by Faf' },
    karthik: { delta: { lowerOrderBatting: 3 }, note: '183 SR RCB finisher surge under Faf' },
    hazlewood: { delta: { paceBowling: 3 }, note: '2022 RCB 20-wicket hard-length attack under Faf' },
    harshal: { delta: { paceBowling: 2 }, note: '2022 RCB 19-wicket playoff run under Faf' },
    green: { delta: { middleOrderBatting: 2, paceBowling: 1 }, note: '2024 RCB playoff surge under Faf' },
    yash_d: { delta: { paceBowling: 2 }, note: '2024 RCB comeback death-overs left-armer under Faf' },
    sharma_k: { delta: { spinBowling: 2 }, note: '2022-24 RCB middle-overs leg-spinner under Faf' },
    morkel_m: { delta: { paceBowling: 3 }, note: '2016-18 South Africa pace spearhead under Faf' },
    morkel_a: { delta: { paceBowling: 2 }, note: 'South Africa international seam teammate under Faf' },
    abd: { delta: { middleOrderBatting: 4 }, note: 'South Africa international championship core under Faf' },
    steyn: { delta: { paceBowling: 3 }, note: 'South Africa all-format Test spearhead under Faf' },
    rabada: { delta: { paceBowling: 3 }, note: 'South Africa strike pace spearhead under Faf' },
    tahir: { delta: { spinBowling: 3 }, note: 'South Africa ODI/T20I world #1 spinner under Faf' },
    miller: { delta: { middleOrderBatting: 3 }, note: 'South Africa white-ball finisher under Faf' },
    dekock: { delta: { topOrderBatting: 3 }, note: 'South Africa international opener/keeper under Faf' },
    morris: { delta: { paceBowling: 2 }, note: '2019 WC South Africa all-rounder under Faf' },
    ngidi: { delta: { paceBowling: 2 }, note: 'South Africa seam arrival backed by Faf' }
  },
  buttler: {
    jaiswal: { delta: { topOrderBatting: 3 }, note: 'Explosive RR opening stand partner with Buttler' },
    samson: { delta: { topOrderBatting: 2, middleOrderBatting: 2 }, note: 'RR top-order duo alongside Buttler' },
    salt: { delta: { topOrderBatting: 3 }, note: 'England 2022 T20 WC winning opening partner with Buttler' },
    archer: { delta: { paceBowling: 3 }, note: 'England express spearhead under Buttler' },
    bairstow: { delta: { topOrderBatting: 3 }, note: 'England World Cup top-order pair alongside Buttler' },
    hetmyer: { delta: { lowerOrderBatting: 2 }, note: 'RR finishing teammate with Buttler' },
    chahal: { delta: { spinBowling: 2 }, note: 'RR spin wicket partner with Buttler' }
  },
  pollard: {
    gayle: { delta: { topOrderBatting: 3 }, note: 'West Indies white-ball boundary king under Pollard' },
    pooran: { delta: { middleOrderBatting: 3 }, note: 'West Indies white-ball successor backed by Pollard' },
    narine: { delta: { spinBowling: 3 }, note: 'TKR CPL dynasty teammate with Pollard' },
    russell: { delta: { lowerOrderBatting: 3 }, note: 'TKR & WI explosive finishing pair with Pollard' },
    bravo: { delta: { paceBowling: 3 }, note: 'MI, WI & TKR championship partner with Pollard' },
    bumrah: { delta: { paceBowling: 3 }, note: 'MI death-bowling spearhead alongside stand-in captain Pollard' },
    hardik: { delta: { lowerOrderBatting: 2 }, note: 'MI championship brother-in-arms alongside Pollard' },
    sky: { delta: { middleOrderBatting: 2 }, note: 'MI dominant middle-order under stand-in Pollard' }
  },
  bravo: {
    pollard: { delta: { lowerOrderBatting: 3 }, note: 'West Indies & TKR championship duo with Bravo' },
    narine: { delta: { spinBowling: 3 }, note: 'TKR CPL title-winning spin weapon under Bravo' },
    gayle: { delta: { topOrderBatting: 3 }, note: '2016 T20 WC & West Indies opening legend alongside Bravo' },
    russell: { delta: { lowerOrderBatting: 2 }, note: 'West Indies title-winning all-rounder with Bravo' },
    holder: { delta: { paceBowling: 2 }, note: 'West Indies multi-format teammate alongside Bravo' },
    jadeja: { delta: { spinBowling: 2, lowerOrderBatting: 2 }, note: 'CSK championship all-round twin with Bravo' },
    pooran: { delta: { middleOrderBatting: 2 }, note: 'TKR & West Indies explosive left-hander with Bravo' },
    hetmyer: { delta: { lowerOrderBatting: 2 }, note: 'West Indies white-ball power hitter under Bravo' }
  },
  holder: {
    pooran: { delta: { middleOrderBatting: 3 }, note: '2019 WC West Indies rise under Holder' },
    hetmyer: { delta: { middleOrderBatting: 3 }, note: 'West Indies fearless middle-order under Holder' },
    gayle: { delta: { topOrderBatting: 2 }, note: 'West Indies World Cup senior opener under Holder' },
    russell: { delta: { lowerOrderBatting: 2 }, note: 'West Indies power hitter under Holder' }
  },
  pooran: {
    klass: { delta: { middleOrderBatting: 2 }, note: 'Explosive T20 franchise partner with Pooran' },
    bishnoi: { delta: { spinBowling: 2 }, note: 'LSG leg-spinner under stand-in Pooran' },
    badoni: { delta: { middleOrderBatting: 2 }, note: 'LSG finisher alongside stand-in Pooran' },
    hetmyer: { delta: { lowerOrderBatting: 2 }, note: 'West Indies white-ball finishing pair with Pooran' },
    russell: { delta: { lowerOrderBatting: 2 }, note: 'West Indies white-ball power under Pooran' }
  },
  rashid: {
    noor: { delta: { spinBowling: 3 }, note: 'Afghanistan twin wrist-spinners under Rashid' },
    gill: { delta: { topOrderBatting: 2 }, note: 'GT leadership tandem alongside stand-in Rashid' },
    tewatia: { delta: { lowerOrderBatting: 2 }, note: 'GT finisher under stand-in Rashid' }
  },
  miller: {
    dekock: { delta: { topOrderBatting: 2 }, note: 'South Africa & IPL white-ball teammate with Miller' },
    rabada: { delta: { paceBowling: 2 }, note: 'South Africa spearhead alongside Miller' },
    klass: { delta: { middleOrderBatting: 3 }, note: 'South Africa devastating #5/#6 duo with Miller' },
    stubbs: { delta: { lowerOrderBatting: 2 }, note: 'South Africa T20 WC finishing duo with Miller' }
  },
  mccullum: {
    williamson: { delta: { middleOrderBatting: 4 }, note: '2015 WC Final New Zealand core groomed under McCullum' },
    boult: { delta: { paceBowling: 4 }, note: '2015 World Cup leading New Zealand spearhead under McCullum' },
    mcclenaghan: { delta: { paceBowling: 3 }, note: 'New Zealand white-ball quick under McCullum' },
    narine: { delta: { spinBowling: 2 }, note: 'KKR opening-era teammate with McCullum' },
    ganguly: { delta: { topOrderBatting: 1 }, note: '2008 KKR opening pair with McCullum' },
    iqbal: { delta: { spinBowling: 2 }, note: '2009-10 KKR tight left-arm spinner under McCullum' },
    dinda: { delta: { paceBowling: 2 }, note: '2008-09 KKR new-ball pacer alongside McCullum' }
  },
  pietersen: {
    kallis: { delta: { topOrderBatting: 2 }, note: '2009 RCB senior pairing with Pietersen' },
    sehwag: { delta: { topOrderBatting: 2 }, note: '2012-14 DD attacking duo alongside Pietersen' },
    dekock: { delta: { topOrderBatting: 2 }, note: '2014 DD young opener alongside captain Pietersen' },
    shami: { delta: { paceBowling: 2 }, note: '2014 DD pace attack under Pietersen' },
    agarwal: { delta: { topOrderBatting: 2 }, note: '2014 DD opening prospect under Pietersen' },
    tahir: { delta: { spinBowling: 2 }, note: '2014 DD wicket-taking leg-spinner under Pietersen' },
    morkel_a: { delta: { paceBowling: 2 }, note: '2015 DD pace all-rounder alongside Pietersen' }
  },
  shakib: {
    mustafizur: { delta: { paceBowling: 3 }, note: 'Bangladesh white-ball death spearhead under Shakib' },
    narine: { delta: { spinBowling: 2 }, note: 'Long-time KKR championship spin twin with Shakib' }
  },
  watson: {
    rahane: { delta: { topOrderBatting: 3 }, note: '2014-15 RR productive opening duo with Watson' },
    samson: { delta: { middleOrderBatting: 3 }, note: '2014-15 RR young star backed by Watson' },
    morris: { delta: { paceBowling: 2 }, note: '2015 RR strike pace all-rounder under Watson' },
    warner: { delta: { topOrderBatting: 2 }, note: 'Australia white-ball opener alongside Watson' },
    kulkarni: { delta: { paceBowling: 3 }, note: '2014-15 RR 16-wicket new-ball spearhead under Watson' },
    bhatia: { delta: { paceBowling: 2 }, note: '2014-15 RR clever seam cutter option under Watson' },
    gilchrist: { delta: { topOrderBatting: 2 }, note: '2007 WC Australia championship teammate with Watson' }
  },
  parag: {
    jaiswal: { delta: { topOrderBatting: 2 }, note: '2025 RR opening assault under stand-in captain Parag' },
    samson: { delta: { topOrderBatting: 2 }, note: 'RR leadership core alongside Parag' },
    vaibhav_s: { delta: { topOrderBatting: 2 }, note: '2025-26 RR young phenom backed under Parag' },
    hetmyer: { delta: { lowerOrderBatting: 2 }, note: 'RR finisher under Parag' },
    jurel: { delta: { lowerOrderBatting: 2 }, note: 'RR teammate under Parag' },
    archer: { delta: { paceBowling: 2 }, note: '2025 RR strike pacer under Parag' },
    sandeep: { delta: { paceBowling: 2 }, note: 'RR death-overs pacer under Parag' }
  },
  agarwal: {
    dhawan: { delta: { topOrderBatting: 2 }, note: '2022 PBKS opening pair under Agarwal' },
    arshdeep: { delta: { paceBowling: 3 }, note: '2022 PBKS death-overs breakout under Agarwal' },
    rabada: { delta: { paceBowling: 3 }, note: '2022 PBKS 23-wicket strike pacer under Agarwal' },
    chahar_r: { delta: { spinBowling: 2 }, note: '2022 PBKS leg-spinner under Agarwal' },
    bairstow: { delta: { topOrderBatting: 2 }, note: '2022 PBKS 176 SR opening switch under Agarwal' },
    jitesh: { delta: { lowerOrderBatting: 2 }, note: '2022 PBKS 164 SR debut finisher backed by Agarwal' },
    shahrukh: { delta: { lowerOrderBatting: 2 }, note: '2022 PBKS death six-hitter under Agarwal' },
    prabhsimran: { delta: { topOrderBatting: 2 }, note: '2022 PBKS young opening squad option under Agarwal' }
  },
  dhawan: {
    bairstow: { delta: { topOrderBatting: 3 }, note: '2022-24 PBKS destructive opening partner with Dhawan' },
    livingstone: { delta: { middleOrderBatting: 3 }, note: '2022-24 PBKS big-hitting match-winner under Dhawan' },
    rabada: { delta: { paceBowling: 3 }, note: '2022-24 PBKS strike pace spearhead under Dhawan' },
    arshdeep: { delta: { paceBowling: 3 }, note: '2022-24 PBKS death-overs spearhead under Dhawan' },
    shashank: { delta: { lowerOrderBatting: 4 }, note: '2024 PBKS sensational 61* GT chase breakout under Dhawan' },
    ashutosh: { delta: { lowerOrderBatting: 3 }, note: '2024 PBKS fearless 61 off 28 finish under Dhawan' },
    prabhsimran: { delta: { topOrderBatting: 3 }, note: '2023-24 PBKS maiden IPL century opener under Dhawan' },
    jitesh: { delta: { lowerOrderBatting: 3, wicketkeeping: 1 }, note: '2023 PBKS 156 SR finisher & India call-up under Dhawan' },
    chahar_r: { delta: { spinBowling: 2 }, note: '2022-24 PBKS primary leg-spinner under Dhawan' },
    gill: { delta: { topOrderBatting: 4 }, note: '2022 India WI & ZIM ODI series POTM surge under Dhawan' },
    kishan: { delta: { topOrderBatting: 3 }, note: '2021-22 India ODI explosive bursts under Dhawan' },
    samson: { delta: { middleOrderBatting: 3 }, note: '2021-22 India ODI bilateral reliability under Dhawan' },
    sky: { delta: { middleOrderBatting: 3 }, note: '2021 SL ODI debut POTM & runs under Dhawan' },
    bhuvi: { delta: { paceBowling: 2 }, note: '2021 SL India deputy & SRH teammate under Dhawan' },
    chahal: { delta: { spinBowling: 3 }, note: '2021-22 India white-ball wicket-taker under Dhawan' },
    kuldeep: { delta: { spinBowling: 2 }, note: '2021-22 India white-ball comeback wickets under Dhawan' },
    shaw: { delta: { topOrderBatting: 2 }, note: '2021 SL India ODI attacking starts under Dhawan' },
    rohit: { delta: { topOrderBatting: 2 }, note: 'India ODI opening tandem alongside stand-in Dhawan' },
    steyn: { delta: { paceBowling: 2 }, note: '2014 SRH fiery new-ball spell under Dhawan' },
    warner: { delta: { topOrderBatting: 2 }, note: '2014 SRH opening pair alongside Dhawan' }
  },
  abd: {
    faf: { delta: { topOrderBatting: 3 }, note: 'Long-time South Africa ODI top-order duo with captain AB' },
    dekock: { delta: { topOrderBatting: 3, wicketkeeping: 1 }, note: '2015 WC South Africa explosive opener under AB' },
    miller: { delta: { middleOrderBatting: 3 }, note: '2015 WC South Africa finishing partner with AB' },
    steyn: { delta: { paceBowling: 4 }, note: 'South Africa fiery world #1 pace spearhead under AB' },
    rabada: { delta: { paceBowling: 3 }, note: 'South Africa express pace breakout backed by AB' },
    tahir: { delta: { spinBowling: 3 }, note: '2015 WC South Africa leading leg-spinner under AB' },
    morkel_m: { delta: { paceBowling: 3 }, note: '2015 WC South Africa bounce spearhead under AB' },
    morkel_a: { delta: { paceBowling: 2, lowerOrderBatting: 2 }, note: 'South Africa white-ball seam all-rounder with AB' }
  },
  dekock: {
    rabada: { delta: { paceBowling: 3 }, note: 'South Africa white-ball pace spearhead under De Kock' },
    miller: { delta: { middleOrderBatting: 3 }, note: 'South Africa middle-order finisher under De Kock' },
    klass: { delta: { middleOrderBatting: 3 }, note: 'South Africa white-ball spin destroyer under De Kock' },
    ngidi: { delta: { paceBowling: 3 }, note: '2020 South Africa ODI death-overs strike bowler under De Kock' },
    faf: { delta: { topOrderBatting: 2 }, note: '2020 South Africa white-ball senior bat alongside De Kock' }
  },
  kallis: {
    kohli: { delta: { topOrderBatting: 2 }, note: 'Early 2009 RCB leadership & batting mentor alongside Kallis' },
    steyn: { delta: { paceBowling: 3 }, note: '2009 RCB & South Africa pace spearhead alongside Kallis' },
    kumble: { delta: { spinBowling: 2 }, note: '2009 RCB tactical spin bowling duo alongside Kallis' },
    iqbal: { delta: { spinBowling: 2 }, note: 'KKR disciplined left-arm spin under stand-in Kallis' },
    narine: { delta: { spinBowling: 2 }, note: 'KKR mystery spin weapon alongside Kallis' },
    pathan_y: { delta: { middleOrderBatting: 2 }, note: 'KKR championship middle-order ally with Kallis' }
  },
  malinga: {
    murali: { delta: { spinBowling: 3 }, note: 'Sri Lanka golden era bowling icon alongside Malinga' },
    sangakkara: { delta: { middleOrderBatting: 3, wicketkeeping: 1 }, note: '2014 T20 WC Champion Sri Lanka senior core under Malinga' },
    jayawardene: { delta: { topOrderBatting: 3 }, note: '2014 T20 WC Champion Sri Lanka winning final under Malinga' },
    hasaranga: { delta: { spinBowling: 2 }, note: 'Sri Lanka T20I leg-spin handover under veteran captain Malinga' }
  },
  hussey: {
    warner: { delta: { topOrderBatting: 2 }, note: 'Australia batting teammate alongside stand-in Hussey' },
    watson: { delta: { topOrderBatting: 2, paceBowling: 2 }, note: 'Australia & CSK all-round partner with Hussey' },
    gilchrist: { delta: { topOrderBatting: 2 }, note: '2007 WC Australia championship batting core alongside Hussey' }
  },
  gayle: {
    pollard: { delta: { lowerOrderBatting: 3 }, note: 'West Indies & RCB/MI white-ball power duo alongside Gayle' },
    bravo: { delta: { paceBowling: 2, lowerOrderBatting: 2 }, note: 'West Indies 2012/2016 T20 WC champion teammate with Gayle' },
    russell: { delta: { lowerOrderBatting: 3 }, note: 'West Indies explosive T20 finishing powerhouse alongside Gayle' },
    narine: { delta: { spinBowling: 2 }, note: 'West Indies white-ball mystery-spin ally with Gayle' },
    holder: { delta: { paceBowling: 2 }, note: 'West Indies international teammate alongside Gayle' },
    pooran: { delta: { middleOrderBatting: 2 }, note: 'PBKS & West Indies left-hand explosive duo with Gayle' }
  },
  krunal: {
    pooran: { delta: { middleOrderBatting: 3 }, note: '2023 LSG playoff middle-order surge under stand-in Krunal' },
    stoinis: { delta: { middleOrderBatting: 3 }, note: '2023 LSG match-winning chase power under Krunal' },
    dekock: { delta: { topOrderBatting: 2 }, note: '2023 LSG playoff opener alongside Krunal' },
    bishnoi: { delta: { spinBowling: 3 }, note: '2023 LSG 16-wicket playoff leg-spinner under Krunal' },
    khan_m: { delta: { paceBowling: 3 }, note: '2023 LSG clutch last-over MI victory under Krunal' },
    badoni: { delta: { middleOrderBatting: 2 }, note: '2023 LSG playoff rescue finisher under Krunal' },
    hardik: { delta: { lowerOrderBatting: 2, paceBowling: 2 }, note: 'MI championship brother tandem alongside Krunal' }
  },
  jadeja: {
    conway: { delta: { topOrderBatting: 3 }, note: '2022 CSK breakthrough fluent left-hand opener under Jadeja' },
    uthappa: { delta: { topOrderBatting: 2 }, note: '2022 CSK aggressive powerplay knocks alongside Jadeja' },
    dube: { delta: { middleOrderBatting: 2 }, note: '2022 CSK 95* off 46 spin assault arrival under Jadeja' },
    rayudu: { delta: { middleOrderBatting: 2 }, note: '2022 CSK middle-order veteran alongside Jadeja' },
    gaikwad: { delta: { topOrderBatting: 2 }, note: '2022 CSK opening partner under Jadeja' },
    bravo: { delta: { paceBowling: 2 }, note: '2022 CSK leading death wicket-taker under Jadeja' }
  },
  klass: {
    miller: { delta: { middleOrderBatting: 3 }, note: 'South Africa & white-ball finishing powerhouse alongside Klaasen' },
    rabada: { delta: { paceBowling: 2 }, note: 'South Africa strike pace partner alongside Klaasen' },
    stubbs: { delta: { lowerOrderBatting: 2 }, note: 'South Africa middle/death six-hitting pair with Klaasen' },
    abhishek: { delta: { topOrderBatting: 2 }, note: 'SRH explosive batting core alongside stand-in Klaasen' },
    bhuvi: { delta: { paceBowling: 2 }, note: 'SRH bowling spearhead alongside stand-in Klaasen' }
  },
  yuvraj: {
    sreesanth: { delta: { paceBowling: 2 }, note: '2008-09 KXIP energetic seam Spearhead under Yuvraj' },
    marsh_s: { delta: { topOrderBatting: 3 }, note: '2008 KXIP inaugural Orange Cap winner under Yuvraj' },
    pathan_i: { delta: { paceBowling: 2, lowerOrderBatting: 2 }, note: '2008-09 KXIP bowling/all-round core under Yuvraj' },
    chawla: { delta: { spinBowling: 2 }, note: '2008-09 KXIP 17-wicket leg-spin arrival under Yuvraj' },
    sangakkara: { delta: { middleOrderBatting: 3, wicketkeeping: 1 }, note: '2008 KXIP semifinalist #3 anchor under Yuvraj' },
    ganguly: { delta: { topOrderBatting: 2 }, note: '2011 Pune Warriors veteran teammate alongside Yuvraj' }
  },
  head: {
    cummins: { delta: { paceBowling: 3 }, note: '2024-25 SRH & Australia WTC/WC championship core alongside Head' },
    starc: { delta: { paceBowling: 2 }, note: 'Australia left-arm spearhead alongside Head' },
    hazlewood: { delta: { paceBowling: 2 }, note: 'Australia seam bowling teammate alongside Head' },
    warner: { delta: { topOrderBatting: 2 }, note: 'Australia WC opening partnership alongside Head' },
    abhishek: { delta: { topOrderBatting: 2 }, note: '2024 SRH record Travhishek opening pair alongside Head' }
  },
  vinay: {
    kumble: { delta: { spinBowling: 2 }, note: 'Karnataka & RCB bowling mentor bond alongside Vinay' },
    klrahul: { delta: { topOrderBatting: 2 }, note: 'Karnataka domestic title-winning golden teammate under Vinay' },
    agarwal: { delta: { topOrderBatting: 2 }, note: 'Karnataka Ranji & Vijay Hazare winning opener under Vinay' },
    pandey: { delta: { middleOrderBatting: 3 }, note: 'Karnataka domestic trophy dynasty run machine under Vinay' },
    uthappa: { delta: { topOrderBatting: 2 }, note: 'Karnataka championship teammate under Vinay' },
    prasidh: { delta: { paceBowling: 2 }, note: 'Karnataka fast-bowling protege groomed early under Vinay' }
  }
};

const ERA_ORDER = { Legend: 0, 'Golden Era': 1, 'Modern Star': 2 };

// Only Indian captains who genuinely captained India internationally qualify for the broad India-overlap fallback;
// franchise-only captains (e.g. Patidar, Samson, Iyer, Karthik, Ashwin) match strictly via their real squad rules.
const INDIA_NATIONAL_CAPTAINS = new Set([
  'dhoni', 'rohit', 'kohli', 'sky', 'bumrah', 'hardik', 'klrahul', 'pant', 'gill',
  'raina', 'gambhir', 'sehwag', 'kumble', 'ganguly', 'sachin', 'rahane', 'dhawan', 'gaikwad'
]);

function areErasCompatible(eraA, eraB) {
  if (!eraA || !eraB) return true;
  if (eraA === eraB) return true;
  const diff = Math.abs((ERA_ORDER[eraA] ?? 1) - (ERA_ORDER[eraB] ?? 1));
  return diff <= 1;
}

function getPerformanceScaledDelta(pl, captain, isIndiaAuto = false) {
  const sameEra = Boolean(pl?.era && captain?.era && pl.era === captain.era);
  const overall = pl?.ratings?.overall || 0;
  const matches = pl?.stats?.matches || 0;
  const capRating = captain?.ratings?.captaincy || 0;

  let pts = 2;
  if (!isIndiaAuto && (sameEra || capRating >= 88) && (overall >= 82 || matches >= 70)) {
    pts = 3;
  } else if (isIndiaAuto && sameEra && matches >= 85 && overall >= 85) {
    pts = 3;
  }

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

    // Automatic International + Era-overlap chemistry fallback (covers current AND any future players)
    if (!entry && captain?.country && pl.country === captain.country && areErasCompatible(captain.era, pl.era)) {
      if (captain.country !== 'India') {
        entry = {
          delta: getPerformanceScaledDelta(pl, captain, false),
          note: `${captain.country} international teammates under ${captain.name}`
        };
      } else if (
        INDIA_NATIONAL_CAPTAINS.has(capId) &&
        ((pl.ratings?.overall || 0) >= 82 || (pl.stats?.matches || 0) >= 80)
      ) {
        entry = {
          delta: getPerformanceScaledDelta(pl, captain, true),
          note: `India international era overlap under ${captain.name}`
        };
      }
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
