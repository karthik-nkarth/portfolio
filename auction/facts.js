// Curated IPL fun facts & records + stats-backed trivia for all 160 auction players.
const CURATED_PLAYER_FACTS = {
  kohli: 'Holds the all-time IPL scoring record (9,300+ runs), 973 runs in 2016, and won Player of the Match in RCB’s 2026 title triumph.',
  patidar: 'Took over as RCB captain in 2025 and delivered historic back-to-back IPL championships in 2025 and 2026 with explosive middle-order hitting.',
  vaibhav_s: 'Youngest IPL sensation ever - smashed 776 runs at a 237+ strike rate in IPL 2026 to capture both the Orange Cap and Season MVP.',
  priyansh: 'Lit up IPL 2025-26 for Punjab Kings with a 39-ball century against CSK and fearless 190+ SR powerplay assaults.',
  sai: 'Captured the IPL 2025 Orange Cap with 759 runs for Gujarat Titans alongside a 96 in the 2023 Final, blending poise with 150 SR.',
  prasidh: 'Won the IPL 2025 Purple Cap with 25 wickets for Gujarat Titans, extracting steep hit-the-deck bounce across all phases.',
  krunal: 'First player to win two IPL Final Player of the Match awards - starring for Mumbai Indians in 2017 and RCB in their 2025 title run.',
  abhishek: 'Powered SRH’s ultra-aggressive openers with a 170+ career IPL strike rate and blistering sub-20-ball powerplay fifties.',
  salt: 'Delivered explosive 175+ SR powerplay launches at the top of the order across back-to-back IPL championship campaigns (KKR 2024 & RCB 2025-26).',
  dhoni: 'Holds the record for most wins as an IPL captain (133+) and has hit over 250 sixes largely in death overs.',
  rohit: 'Led Mumbai Indians to 5 IPL titles and has also claimed an IPL hat-trick as a part-time off-spinner!',
  abd: 'Shares both the 229-run (2016) and 215*-run highest IPL partnerships alongside Virat Kohli for RCB.',
  gayle: 'Smashed the highest individual IPL score (175* off 66) and fastest IPL century (30 balls) vs PWI in 2013.',
  bumrah: 'First bowler in IPL history to defend totals cleanly across both Powerplay & Death with a career economy near 6.5.',
  malinga: 'Owned the yorker game for over a decade - 170 IPL wickets at an extraordinary 6.75 economy.',
  raina: 'Nicknamed "Mr. IPL", he famously scored 400+ runs in 7 straight IPL seasons from 2008 to 2014.',
  warner: 'Only player in IPL history to win 3 Orange Caps (2015, 2017, 2019), mixing explosive starts with 40+ consistency.',
  narine: 'Won IPL MVP twice - in 2012 with mystery spin and in 2024 as an ultra-aggressive pinch-hitting opener.',
  russell: 'Maintained a monstrous 170+ career IPL strike rate while hammering multiple sub-15-ball fifties in death chases.',
  rashid: 'Took 149 wickets at ~6.4 economy while hitting clutch finishes - batsmen attack his googly at huge peril.',
  sachin: 'Won the IPL 2010 Orange Cap with 618 runs at 39 years of age, anchoring Mumbai Indians to their first final.',
  watson: 'Became the first player to win 2 IPL Player of the Tournament crowns (2008 with RR and 2018 heroics for CSK).',
  kallis: 'Scored 2,400+ IPL runs and took 65 wickets, providing rare 3-in-1 top-order anchor + 4-over seam stability.',
  pollard: 'Pulled off numerous heist chases from impossible positions for Mumbai Indians with effortless straight sixes.',
  hardik: 'Captained Gujarat Titans to the title in their debut 2022 season while starring with both pace bowling and finishing.',
  jadeja: 'Only player with 2,500+ runs, 150+ wickets, and 100+ outfield catches/direct hits - scored 37 runs in one over off Harshal!',
  sky: 'Revolutionized T20 middle-order batting with 360-degree scoops behind square at a strike rate pushing 170 in prime years.',
  buttler: 'Tied Virat Kohli’s record of 4 centuries in a single IPL season (2022), scoring 863 runs en route to the final.',
  sehwag: 'Smacked 122 off 58 balls in Qualifier 2 (2014) at age 35, still one of the most destructive playoff innings ever.',
  gilchrist: 'Took Deccan Chargers from wooden spoon to IPL 2009 champions while blasting a 35-ball 85* in the semi-final.',
  gambhir: 'Captained Kolkata Knight Riders to two IPL trophies (2012 & 2014) without relying on a single marquee superstar.',
  bhuvi: 'First bowler to win back-to-back Purple Caps (2016 & 2017), swinging the new ball and nailing death yorkers.',
  shami: 'Won the 2023 Purple Cap with 28 wickets, bowling a league-high number of Powerplay dot balls.',
  chahal: 'All-time leading wicket-taker in IPL history (200+ wickets), famed for tossing up wide legbreaks under pressure.',
  zaheer: 'Mentored and spearheaded Indian pace attacks in early IPL seasons with subtle late inswing to right-handers.',
  gill: 'Cracked 890 runs with 3 hundreds in IPL 2023 to capture the Orange Cap at just 23 years old.',
  jaiswal: 'Hammered the fastest fifty in IPL history - 50 off just 13 balls at Eden Gardens in IPL 2023.',
  pant: 'Piled up 684 runs at 173.6 SR in 2018, including 128* off 63 balls against Sunrisers’ prime attack.',
  klrahul: 'Scored 600+ runs in 4 consecutive IPL seasons (2018-2021) while also keeping wicket and opening.',
  dhawan: 'Scored back-to-back IPL centuries in 2020 and ranks among the top all-time run-getters with 6,700+ IPL runs.',
  samson: 'Became the first IPL batsman to score a century on captaincy debut (119 vs PBKS) in 2021.',
  pandey: 'First Indian batsman to score an IPL century (114* in 2009) and slammed a match-winning 94* in the 2014 Final.',
  rinku: 'Etched into IPL folklore in 2023 by hitting 5 consecutive last-over sixes to stun Gujarat Titans.',
  arshdeep: 'Master of wide death yorkers and new-ball swing, striking in both Powerplay and overs 17-20.',
  harshal: 'Tied Dwayne Bravo’s all-time single-season record of 32 wickets in IPL 2021 using deceptive dipping slower balls.',
  starc: 'Delivered devastating left-arm swing in IPL 2024 playoffs - winning Player of the Match in both Qualifier 1 and the Final.',
  boult: 'Famous for striking inside the very first over of IPL matches more consistently than any other left-arm pacer.',
  bravo: 'Two-time Purple Cap winner (2013 & 2015) who popularized slow dipping slower deliveries at the death.',
  steyn: 'Maintained a blistering sub-6.8 career IPL economy rate while bowling 145+ kmph thunderbolts in early seasons.',
  morkel_a: 'Hit 91* and famously smashed 28 runs off Virat Kohli in a single over to pull off an unforgettable CSK chase.',
  kumble: 'Captured astonishing figures of 5/5 in a low-scoring spell and won Player of the Match in the 2009 IPL Final despite RCB finishing runners-up.',
  ashwin: 'Developed the carrom ball into a lethal Powerplay & middle-overs IPL weapon with over 180 IPL wickets.',
  axar: 'Rare all-phase left-arm spinner who regularly bowls tight Powerplay/middle overs and smashes 150+ SR lower-order finishes.',
  kuldeep: 'Revitalized his T20 career with DC by attacking batsmen with sharp left-arm wrist-spin googlies through middle overs.',
  yash_d: 'Bounced back to become RCB’s clutch death-overs bowler in IPL 2024, defending 17 off the final over against CSK.',
  shashank: 'Turned from an overlooked auction pick into Punjab’s sensational 2024 finisher, winning chases from dead-and-buried positions.',
  cummins: 'Captained SRH to IPL 2024’s record-breaking 287/3 blitz era while striking cleanly with hard lengths.',
  rabada: 'Two-time Purple Cap winner (2020 with DC and 29 wickets in IPL 2026 for GT), striking with express pace in every phase.',
  iyer: 'Only captain to guide multiple franchises to IPL Finals (DC 2020, KKR 2024 Champions, PBKS 2025 Final) while starring with nearly 500 runs in 2026.',
  hazlewood: 'Precision new-ball and hard-length Australian quick who anchored RCB’s 2025-26 championship bowling attack.',
  morris: 'Picked up for a record Rs 16.25 Cr in 2021 while taking 95 IPL wickets at 8.01 economy and striking at 155+ in the lower order.',
  mcclenaghan: 'Spearheaded Mumbai Indians to multiple IPL titles with 71 wickets in 56 games at a fiery left-arm strike rate under 18.',
  tye: 'Won the 2018 IPL Purple Cap with 24 wickets and has three 4-wicket hauls plus a 5-for using knuckleballs at the death.',
  iqbal: 'Won the 2011 IPL Rising Star award and helped KKR clinch the 2012 title with an ultra-tight 7.23 career economy.',
  klass: 'Smacks spinners out of the park from ball one - boasts one of the highest strike rates against spin in IPL history.',
  pooran: 'Scored a sensational 15-ball fifty for LSG and crushes pace and spin equally in middle & death overs.',
  natarajan: 'Famed as India’s left-arm death yorker specialist - nailed pinpoint blockhole deliveries across SRH’s 2020 & 2024 surges.',
  naman_d: 'Lit up Mumbai Indians’ middle order with clean 174+ SR ball-striking and clutch powerplay/death boundaries.',
  ramandeep: 'Starred in KKR’s 2024 title triumph with fearless 180+ SR finishing cameos and athletic boundary fielding.'
};

export function getPlayerFunFact(player, caps = null) {
  if (!player) return '';
  if (CURATED_PLAYER_FACTS[player.id]) return CURATED_PLAYER_FACTS[player.id];

  const st = player.stats || {};
  const runs = Number(st.runs || 0);
  const wkts = Number(st.wickets || 0);
  const matches = Number(st.matches || 0);
  const sr = Number(st.strikeRate || 0);
  const econ = Number(st.economy || 0);
  const prime = String(player.primeNote || '').replace(/^[^•]*•\s*/, '').trim();

  if (caps?.isPartTimeBowler) {
    return `${prime ? `${prime} - ` : ''}Frontline batter and part-time bowling option with ${runs.toLocaleString('en-IN')} IPL runs and ${wkts} wickets in ${matches} games.`;
  }
  if (caps?.isPartTimeBatter) {
    return `${prime ? `${prime} - ` : ''}Frontline wicket-taker who chips in with lower-order runs - ${wkts} wickets (${econ.toFixed(2)} econ) and ${runs.toLocaleString('en-IN')} runs in ${matches} games.`;
  }
  if (player.role === 'Bowler' || caps?.displayRole === 'Bowler') {
    return `${prime ? `${prime} - ` : ''}Claimed ${wkts} IPL wickets across ${matches} matches at ${econ.toFixed(2)} economy.`;
  }
  if (player.role === 'All-Rounder') {
    return `${prime ? `${prime} - ` : ''}Dual-impact contributor with ${runs.toLocaleString('en-IN')} IPL runs and ${wkts} wickets in ${matches} games.`;
  }
  return `${prime ? `${prime} - ` : ''}Piled up ${runs.toLocaleString('en-IN')} IPL runs at ${sr.toFixed(1)} strike rate over ${matches} appearances.`;
}
