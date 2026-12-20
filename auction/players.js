import { T20I_STATS_OVERRIDES } from './t20iStats.js';

const RAW_PLAYERS = [
  ['kohli', 'Virat Kohli', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm medium', 'Virat_Kohli', '2016/2026 Prime • 9,336 Runs & 2026 Final POTM', 282, 9336, 135.2, 40.42, 4, 8.8, 99, 99, 92, 65, 10, 0, 96, 15, 90, 98],
  ['dhoni', 'MS Dhoni', 'India', 'Legend', 'Wicketkeeper', 'Middle Order', 'None', 'RHB', 'Right-arm medium', 'MS_Dhoni', '2013-18 Prime • Finisher & Captain', 277, 5439, 138.2, 38.3, 0, 0, 92, 70, 96, 98, 5, 0, 90, 99, 99, 98],
  ['rohit', 'Rohit Sharma', 'India', 'Modern Star', 'Batsman', 'Top Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Rohit_Sharma', '2013-20 Prime • 5x IPL Champion Cap', 281, 7329, 133.4, 29.91, 15, 8, 95, 95, 88, 60, 0, 32, 90, 10, 98, 94],
  ['abd', 'AB de Villiers', 'South Africa', 'Legend', 'Wicketkeeper', 'Middle Order', 'None', 'RHB', 'Right-arm medium', 'AB_de_Villiers', '2015-16 Prime • Mr. 360 Destroyer', 184, 5162, 168.8, 45.2, 0, 0, 99, 90, 99, 88, 0, 0, 98, 86, 84, 99],
  ['gayle', 'Chris Gayle', 'West Indies', 'Legend', 'Batsman', 'Top Order', 'Spin', 'LHB', 'Right-arm offbreak', 'Chris_Gayle', '2011-13 Prime • 175* Universe Boss', 142, 4965, 165.4, 44.3, 18, 7.9, 97, 99, 72, 55, 0, 38, 76, 5, 78, 98],
  ['bumrah', 'Jasprit Bumrah', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Jasprit_Bumrah', '2020-24 Prime • Yorker Machine', 158, 69, 72, 9, 187, 7.34, 22, 10, 15, 28, 99, 0, 82, 0, 84, 99],
  ['malinga', 'Lasith Malinga', 'Sri Lanka', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Lasith_Malinga', '2011-14 Prime • Death Over King', 122, 88, 88, 11, 170, 6.75, 25, 10, 18, 30, 98, 0, 66, 0, 80, 97],
  ['raina', 'Suresh Raina', 'India', 'Golden Era', 'Batsman', 'Top Order', 'Spin', 'LHB', 'Right-arm offbreak', 'Suresh_Raina', '2010-14 Prime • Mr. IPL Consistency', 205, 5528, 145.5, 36.8, 25, 7.38, 93, 94, 92, 68, 0, 48, 97, 5, 82, 93],
  ['warner', 'David Warner', 'Australia', 'Golden Era', 'Batsman', 'Top Order', 'None', 'LHB', 'Legbreak', 'David_Warner_(cricketer)', '2015-19 Prime • 3x Orange Cap', 184, 6565, 149.2, 43.2, 0, 0, 97, 98, 80, 52, 0, 0, 94, 5, 92, 95],
  ['narine', 'Sunil Narine', 'West Indies', 'Modern Star', 'All-Rounder', 'Top Order', 'Spin', 'LHB', 'Right-arm offbreak', 'Sunil_Narine', '2012/2024 Prime • Mystery & Pinch Hit', 201, 1820, 165.6, 17.5, 207, 6.79, 78, 84, 68, 72, 0, 98, 82, 0, 74, 98],
  ['russell', 'Andre Russell', 'West Indies', 'Modern Star', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Andre_Russell', '2019 Prime • 204 SR Muscle Mania', 139, 2651, 176.2, 28.2, 123, 9.51, 91, 60, 90, 99, 83, 0, 88, 0, 70, 99],
  ['rashid', 'Rashid Khan', 'Afghanistan', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Rashid_Khan', '2018-23 Prime • Untouchable Leggie', 153, 635, 158.8, 13.8, 179, 7.28, 62, 25, 55, 78, 0, 99, 93, 0, 82, 97],
  ['sachin', 'Sachin Tendulkar', 'India', 'Legend', 'Batsman', 'Top Order', 'Spin', 'RHB', 'Legbreak / Offbreak', 'Sachin_Tendulkar', '2010 Prime • Orange Cap Masterclass', 78, 2334, 132.6, 39.8, 0, 7.5, 94, 96, 85, 52, 0, 36, 86, 5, 88, 92],
  ['watson', 'Shane Watson', 'Australia', 'Legend', 'All-Rounder', 'Top Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Shane_Watson', '2008/2018 Prime • 2x MVP Powerhouse', 145, 3874, 144.8, 34.5, 92, 7.82, 91, 93, 86, 72, 84, 0, 84, 0, 84, 95],
  ['kallis', 'Jacques Kallis', 'South Africa', 'Legend', 'All-Rounder', 'Top Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Jacques_Kallis', '2010-12 Prime • Classic Anchor & Seam', 98, 2427, 121, 34.5, 65, 7.75, 88, 90, 84, 58, 84, 0, 88, 0, 82, 89],
  ['pollard', 'Kieron Pollard', 'West Indies', 'Golden Era', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium', 'Kieron_Pollard', '2013-20 Prime • Clutch Big-Hitter', 189, 3412, 158.4, 33.4, 69, 8.65, 89, 55, 92, 96, 74, 0, 95, 0, 86, 95],
  ['hardik', 'Hardik Pandya', 'India', 'Modern Star', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Hardik_Pandya', '2019-22 Prime • Clutch Pace Finisher', 162, 2955, 147, 27.9, 82, 9.36, 88, 60, 91, 94, 85, 0, 92, 0, 87, 94],
  ['jadeja', 'Ravindra Jadeja', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Ravindra_Jadeja', '2021-23 Prime • Gun Fielder & All-Round', 267, 3526, 131.3, 29.1, 180, 7.71, 83, 45, 82, 91, 0, 89, 99, 0, 75, 93],
  ['sky', 'Suryakumar Yadav', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'None', 'RHB', 'Right-arm medium', 'Suryakumar_Yadav', '2022-26 Prime • 2025 MVP & 360 T20 Phenom', 179, 4581, 149.2, 33.68, 0, 0, 96, 86, 98, 82, 0, 0, 91, 0, 86, 97],
  ['buttler', 'Jos Buttler', 'England', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Jos_Buttler', '2022 Prime • 863 Runs, 4 Centuries', 138, 4646, 150.3, 39.71, 0, 0, 96, 98, 86, 68, 0, 0, 88, 91, 88, 96],

  ['sehwag', 'Virender Sehwag', 'India', 'Legend', 'Batsman', 'Top Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Virender_Sehwag', '2011-14 Prime • Fearless Powerplay Blitz', 104, 2728, 159.4, 31.2, 6, 8.2, 92, 96, 70, 48, 0, 42, 83, 0, 80, 94],
  ['gilchrist', 'Adam Gilchrist', 'Australia', 'Legend', 'Wicketkeeper', 'Top Order', 'None', 'LHB', 'Right-arm offbreak', 'Adam_Gilchrist', '2009 Prime • MVP Captain & Keeper', 80, 2069, 144.8, 30.2, 0, 0, 90, 93, 72, 50, 0, 0, 86, 96, 94, 92],
  ['gambhir', 'Gautam Gambhir', 'India', 'Legend', 'Batsman', 'Top Order', 'None', 'LHB', 'Legbreak', 'Gautam_Gambhir', '2012-14 Prime • 2x Title Captain', 154, 4217, 130.5, 34.2, 0, 0, 89, 92, 76, 48, 0, 0, 86, 0, 96, 89],
  ['yuvraj', 'Yuvraj Singh', 'India', 'Legend', 'All-Rounder', 'Middle Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Yuvraj_Singh', '2007-11 Prime • Six-Sixes Superstar', 132, 2750, 138, 29, 36, 7.45, 88, 68, 92, 82, 0, 74, 92, 0, 78, 93],
  ['steyn', 'Dale Steyn', 'South Africa', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Dale_Steyn', '2012-13 Prime • Steyn Gun Swing & Pace', 95, 167, 102, 12, 97, 6.72, 28, 12, 20, 35, 97, 0, 85, 0, 72, 94],
  ['murali', 'Muttiah Muralitharan', 'Sri Lanka', 'Legend', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Muttiah_Muralitharan', '2008-10 Prime • Spin Wizard', 66, 20, 68, 5, 63, 6.67, 15, 8, 12, 18, 0, 96, 78, 0, 70, 92],
  ['warne', 'Shane Warne', 'Australia', 'Legend', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Shane_Warne', '2008 Prime • Inaugural Master Captain', 55, 198, 95, 12, 57, 7.27, 42, 16, 34, 52, 0, 95, 80, 0, 98, 94],
  ['kumble', 'Anil Kumble', 'India', 'Legend', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Anil_Kumble', '2009 Prime • 5/5 & 6.57 Career Econ', 42, 35, 76, 8.5, 45, 6.57, 22, 10, 15, 26, 0, 94, 79, 0, 90, 91],
  ['chahal', 'Yuzvendra Chahal', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Yuzvendra_Chahal', '2020-22 Prime • Purple Cap Leg-Spinner', 188, 37, 45, 5, 233, 8.05, 12, 5, 10, 15, 0, 95, 58, 0, 65, 92],
  ['ashwin', 'Ravichandran Ashwin', 'India', 'Golden Era', 'All-Rounder', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Ravichandran_Ashwin', '2011-18 Prime • Powerplay Carrom Ball', 219, 800, 122, 30.22, 187, 7.2, 58, 30, 52, 68, 0, 93, 72, 0, 88, 90],
  ['bhuvi', 'Bhuvneshwar Kumar', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Bhuvneshwar_Kumar', '2016-17 Prime • Back-to-Back Purple Caps', 206, 306, 102, 10.5, 226, 7.71, 42, 16, 32, 52, 94, 0, 83, 0, 80, 92],
  ['zaheer', 'Zaheer Khan', 'India', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Left-arm fast-medium', 'Zaheer_Khan', '2010-12 Prime • Left-Arm Swing Maestro', 100, 117, 94, 10, 102, 7.45, 26, 10, 18, 32, 92, 0, 78, 0, 86, 90],
  ['starc', 'Mitchell Starc', 'Australia', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast', 'Mitchell_Starc', '2015/2024 Prime • 145kph Playoff Wrecker', 58, 105, 105, 13, 76, 8.82, 44, 14, 34, 56, 96, 0, 84, 0, 72, 94],
  ['boult', 'Trent Boult', 'New Zealand', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Left-arm fast-medium', 'Trent_Boult', '2020 Prime • First-Over Wicket Specialist', 124, 85, 98, 10, 145, 8.49, 22, 10, 15, 28, 94, 0, 87, 0, 70, 92],
  ['rabada', 'Kagiso Rabada', 'South Africa', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Right-arm fast', 'Kagiso_Rabada', '2020/2026 Prime • 2x Purple Cap Express Pace', 101, 206, 110, 13, 148, 8.8, 38, 14, 30, 48, 96, 0, 84, 0, 74, 95],
  ['cummins', 'Pat Cummins', 'Australia', 'Modern Star', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Pat_Cummins', '2024 Prime • Fearless Captain & Hit', 80, 642, 153.2, 19.4, 87, 8.89, 66, 25, 58, 82, 91, 0, 87, 0, 95, 92],
  ['dhawan', 'Shikhar Dhawan', 'India', 'Golden Era', 'Batsman', 'Top Order', 'None', 'LHB', 'Right-arm offbreak', 'Shikhar_Dhawan', '2019-21 Prime • Back-to-Back 600+ Seasons', 222, 6769, 136, 38, 4, 8.2, 92, 94, 72, 48, 0, 12, 88, 0, 80, 89],
  ['klrahul', 'KL Rahul', 'India', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'KL_Rahul', '2018-21 Prime • 600+ Runs Every Year', 160, 5815, 139.6, 46.15, 0, 0, 93, 95, 84, 58, 0, 0, 88, 88, 84, 91],
  ['pant', 'Rishabh Pant', 'India', 'Modern Star', 'Wicketkeeper', 'Middle Order', 'None', 'LHB', 'None', 'Rishabh_Pant', '2018-19 Prime • 684 Runs @ 173 SR', 139, 3865, 147.3, 33.61, 0, 0, 92, 75, 95, 86, 0, 0, 84, 92, 85, 94],
  ['gill', 'Shubman Gill', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm offbreak', 'Shubman_Gill', '2023 Prime • 890 Runs Orange Cap', 134, 4598, 142.7, 40.33, 0, 0, 93, 95, 80, 52, 0, 0, 90, 0, 83, 92],
  ['jaiswal', 'Yashasvi Jaiswal', 'India', 'Modern Star', 'Batsman', 'Top Order', 'Spin', 'LHB', 'Legbreak', 'Yashasvi_Jaiswal', '2023 Prime • 13-Ball Fifty Firepower', 82, 2593, 153.2, 33.68, 0, 0, 91, 94, 72, 50, 0, 18, 89, 0, 72, 92],
  ['samson', 'Sanju Samson', 'India', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Sanju_Samson', '2021-24 Prime • Captain & Six Hitter', 190, 5181, 141.7, 31.79, 0, 0, 90, 90, 88, 65, 0, 0, 86, 90, 87, 90],
  ['faf', 'Faf du Plessis', 'South Africa', 'Golden Era', 'Batsman', 'Top Order', 'None', 'RHB', 'Legbreak', 'Faf_du_Plessis', '2021-23 Prime • 730 Runs & Electric Field', 154, 4773, 136.1, 35.1, 0, 0, 91, 93, 80, 52, 0, 0, 96, 0, 90, 90],
  ['maxwell', 'Glenn Maxwell', 'Australia', 'Golden Era', 'All-Rounder', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Glenn_Maxwell', '2014/2021 Prime • Big Show Demolition', 141, 2819, 155.8, 23.9, 41, 8.3, 89, 65, 93, 86, 0, 76, 95, 0, 78, 94],
  ['mccullum', 'Brendon McCullum', 'New Zealand', 'Legend', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'Right-arm medium', 'Brendon_McCullum', '2008/2015 Prime • 158* Launchpad', 109, 2880, 142, 30, 0, 0, 88, 92, 74, 54, 0, 0, 94, 86, 93, 91],

  ['mcclenaghan', 'Mitchell McClenaghan', 'New Zealand', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast-medium', 'Mitchell_McClenaghan', '2015-17 Prime • 3x MI Champion Left-Arm Quick', 56, 85, 121.4, 6.5, 71, 8.49, 24, 10, 14, 30, 87, 0, 82, 0, 68, 87],
  ['hussey', 'Michael Hussey', 'Australia', 'Legend', 'Batsman', 'Top Order', 'None', 'LHB', 'Right-arm medium', 'Michael_Hussey', '2013 Prime • Mr. Cricket 733 Runs', 59, 1977, 129, 42.5, 0, 0, 89, 91, 86, 55, 0, 0, 89, 0, 82, 87],
  ['bravo', 'Dwayne Bravo', 'West Indies', 'Golden Era', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Dwayne_Bravo', '2013-15 Prime • 2x Purple Cap Champion', 161, 1560, 134, 24.5, 183, 8.15, 74, 42, 72, 86, 92, 0, 94, 0, 84, 93],
  ['harbhajan', 'Harbhajan Singh', 'India', 'Legend', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Harbhajan_Singh', '2011-15 Prime • Economical Off-Spin', 163, 833, 138, 16, 150, 7.07, 45, 18, 35, 58, 0, 91, 82, 0, 84, 88],
  ['shami', 'Mohammed Shami', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Mohammed_Shami', '2023 Prime • Purple Cap Seam & Wobble', 132, 74, 85, 8, 145, 8.67, 20, 8, 12, 26, 94, 0, 79, 0, 68, 90],
  ['kuldeep', 'Kuldeep Yadav', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'LHB', 'Left-arm wrist-spin', 'Kuldeep_Yadav', '2022-24 Prime • Wicket-Taking Chinaman', 111, 184, 94, 14, 112, 8.29, 28, 10, 18, 35, 0, 93, 84, 0, 68, 90],
  ['axar', 'Axar Patel', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Axar_Patel', '2023-26 Prime • DC Captain & Clutch All-Rounder', 177, 2089, 134.2, 21.8, 139, 7.43, 78, 45, 78, 88, 0, 90, 90, 0, 87, 90],
  ['iyer', 'Shreyas Iyer', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'None', 'RHB', 'Legbreak', 'Shreyas_Iyer', '2020-26 Prime • Title & PBKS Finalist Captain', 146, 4229, 137.1, 35.84, 0, 0, 90, 82, 93, 68, 0, 0, 89, 0, 95, 91],
  ['rahane', 'Ajinkya Rahane', 'India', 'Golden Era', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm medium', 'Ajinkya_Rahane', '2012/2023 Prime • Classy Timer & 2.0 Hit', 211, 5359, 125.7, 30.11, 1, 5, 86, 89, 80, 52, 0, 0, 91, 0, 85, 85],
  ['uthappa', 'Robin Uthappa', 'India', 'Golden Era', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'Right-arm medium', 'Robin_Uthappa', '2014 Prime • Orange Cap 660 Runs', 205, 4952, 135, 30, 0, 0, 87, 90, 78, 54, 0, 0, 82, 85, 74, 86],
  ['karthik', 'Dinesh Karthik', 'India', 'Golden Era', 'Wicketkeeper', 'Lower Order', 'None', 'RHB', 'None', 'Dinesh_Karthik', '2022-24 Prime • 183 SR Death Finisher', 257, 4842, 148, 29, 0, 0, 87, 62, 88, 95, 0, 0, 85, 89, 80, 90],
  ['rayudu', 'Ambati Rayudu', 'India', 'Golden Era', 'Batsman', 'Middle Order', 'None', 'RHB', 'Right-arm offbreak', 'Ambati_Rayudu', '2018 Prime • 602 Runs Clutch Batsman', 204, 4348, 134, 31, 0, 0, 86, 82, 89, 72, 0, 0, 84, 72, 70, 86],
  ['dk_p', 'Devdutt Padikkal', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'LHB', 'Right-arm offbreak', 'Devdutt_Padikkal', '2021 Prime • Maiden IPL Century', 90, 2270, 133.5, 26.71, 0, 0, 81, 84, 68, 44, 0, 0, 82, 0, 62, 79],
  ['gaikwad', 'Ruturaj Gaikwad', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm offbreak', 'Ruturaj_Gaikwad', '2021-24 Prime • Orange Cap & CSK Cap', 85, 2839, 136.2, 38.36, 0, 0, 90, 93, 76, 52, 0, 0, 87, 0, 85, 89],
  ['rinku', 'Rinku Singh', 'India', 'Modern Star', 'Batsman', 'Lower Order', 'None', 'LHB', 'Right-arm offbreak', 'Rinku_Singh', '2023-24 Prime • 5 Sixes Ice-Cold Finisher', 71, 1394, 147.1, 34, 0, 0, 88, 52, 88, 97, 0, 0, 92, 0, 68, 93],
  ['tilak', 'Tilak Varma', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'Spin', 'LHB', 'Right-arm offbreak', 'Tilak_Varma', '2023-24 Prime • Fearless Left-Hand Core', 68, 1858, 145.4, 35.73, 0, 8, 87, 78, 90, 74, 0, 28, 88, 0, 74, 88],
  ['abhishek', 'Abhishek Sharma', 'India', 'Modern Star', 'All-Rounder', 'Top Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Abhishek_Sharma_(cricketer,_born_2000)', '2024-26 Prime • 172 SR Powerplay Terror', 92, 2379, 172, 29.4, 11, 9.04, 90, 95, 72, 55, 0, 52, 85, 0, 68, 92],
  ['dube', 'Shivam Dube', 'India', 'Modern Star', 'All-Rounder', 'Middle Order', 'Pace', 'LHB', 'Right-arm medium', 'Shivam_Dube', '2023-24 Prime • Spin Destroyer & Part-Time Seam', 92, 2129, 145.8, 31.3, 6, 10.79, 86, 55, 90, 82, 50, 0, 76, 0, 62, 88],
  ['siraj', 'Mohammed Siraj', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Mohammed_Siraj', '2023 Prime • New Ball Powerplay Wickets', 125, 109, 90, 11, 128, 8.78, 20, 8, 12, 24, 89, 0, 82, 0, 65, 87],
  ['arshdeep', 'Arshdeep Singh', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm medium-fast', 'Arshdeep_Singh_(cricketer)', '2022-26 Prime • Left-Arm Swing & Death Specialist', 96, 29, 70, 6, 111, 9.19, 18, 8, 10, 22, 92, 0, 80, 0, 66, 90],
  ['nehra', 'Ashish Nehra', 'India', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Left-arm medium-fast', 'Ashish_Nehra', '2015-16 Prime • Swing & Length Master', 88, 41, 72, 8, 106, 7.65, 16, 6, 10, 20, 88, 0, 55, 0, 75, 87],
  ['pathan_i', 'Irfan Pathan', 'India', 'Legend', 'All-Rounder', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast-medium', 'Irfan_Pathan', '2008-12 Prime • Early Swing + Pinch Hit', 103, 1139, 125, 23, 80, 7.77, 72, 45, 70, 80, 84, 0, 78, 0, 74, 85],
  ['pathan_y', 'Yusuf Pathan', 'India', 'Legend', 'All-Rounder', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Yusuf_Pathan', '2008-14 Prime • 37-Ball Hundred Blitz', 174, 3204, 152, 31, 42, 7.4, 86, 52, 88, 92, 0, 64, 72, 0, 70, 91],
  ['mishra', 'Amit Mishra', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak', 'Amit_Mishra', '2011-16 Prime • 3x IPL Hat-Trick Legend', 162, 381, 92, 11.5, 174, 7.35, 28, 10, 20, 35, 0, 91, 54, 0, 74, 89],
  ['chawla', 'Piyush Chawla', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Spin', 'LHB', 'Legbreak', 'Piyush_Chawla', '2014/2023 Prime • 190+ Wickets Veteran', 192, 624, 112, 12, 192, 7.7, 36, 12, 26, 46, 0, 88, 58, 0, 70, 86],

  ['morris', 'Chris Morris', 'South Africa', 'Golden Era', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Chris_Morris_(cricketer)', '2016-21 Prime • Record 16.25Cr Pace All-Rounder', 81, 618, 155.3, 22.1, 95, 8.01, 78, 42, 74, 88, 89, 0, 88, 0, 72, 90],
  ['pooran', 'Nicholas Pooran', 'West Indies', 'Modern Star', 'Wicketkeeper', 'Middle Order', 'None', 'LHB', 'None', 'Nicholas_Pooran', '2023-24 Prime • 178 SR Power Leftie', 104, 2527, 164.5, 31.59, 0, 0, 91, 68, 93, 92, 0, 0, 88, 88, 82, 93],
  ['head', 'Travis Head', 'Australia', 'Modern Star', 'Batsman', 'Top Order', 'Spin', 'LHB', 'Right-arm offbreak', 'Travis_Head', '2024 Prime • 191 SR Powerplay Assault', 53, 1556, 171.4, 32.42, 2, 8.8, 92, 96, 76, 54, 0, 32, 88, 0, 78, 94],
  ['dekock', 'Quinton de Kock', 'South Africa', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'LHB', 'None', 'Quinton_de_Kock', '2019-22 Prime • Explosive Opener & Keeper', 118, 3441, 135.3, 31.28, 0, 0, 89, 92, 72, 50, 0, 0, 86, 92, 82, 89],
  ['miller', 'David Miller', 'South Africa', 'Golden Era', 'Batsman', 'Middle Order', 'None', 'LHB', 'Right-arm offbreak', 'David_Miller_(South_African_cricketer)', '2013/2022 Prime • Killer Miller Finisher', 152, 3288, 140, 35.74, 0, 0, 90, 58, 92, 94, 0, 0, 93, 0, 82, 91],
  ['stokes', 'Ben Stokes', 'England', 'Modern Star', 'All-Rounder', 'Middle Order', 'Pace', 'LHB', 'Right-arm fast-medium', 'Ben_Stokes', '2017 Prime • IPL MVP All-Rounder', 45, 935, 138, 29, 28, 8.4, 86, 76, 89, 84, 82, 0, 93, 0, 91, 91],
  ['archer', 'Jofra Archer', 'England', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Jofra_Archer', '2020 Prime • IPL MVP 150kph Bouncers', 68, 199, 152, 15, 84, 8.22, 46, 15, 30, 62, 95, 0, 86, 0, 68, 93],
  ['williamson', 'Kane Williamson', 'New Zealand', 'Golden Era', 'Batsman', 'Top Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Kane_Williamson', '2018 Prime • 735 Runs Orange Cap Captain', 79, 2128, 136, 42, 0, 8.5, 89, 91, 88, 52, 0, 24, 90, 0, 96, 88],
  ['tye', 'Andrew Tye', 'Australia', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Andrew_Tye', '2018 Prime • Purple Cap 24-Wicket Death Quick', 30, 91, 122, 10, 42, 8.59, 20, 8, 12, 24, 89, 0, 82, 0, 68, 88],
  ['sangakkara', 'Kumar Sangakkara', 'Sri Lanka', 'Legend', 'Wicketkeeper', 'Top Order', 'None', 'LHB', 'None', 'Kumar_Sangakkara', '2008-11 Prime • Elegant Keeper-Captain', 71, 1687, 127, 29, 0, 0, 85, 88, 80, 48, 0, 0, 86, 94, 90, 85],
  ['jayawardene', 'Mahela Jayawardene', 'Sri Lanka', 'Legend', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm medium', 'Mahela_Jayawardene', '2010-12 Prime • Tactician & 110* Century', 80, 1802, 128, 30, 0, 0, 85, 87, 82, 50, 0, 0, 90, 0, 92, 85],
  ['pietersen', 'Kevin Pietersen', 'England', 'Legend', 'Batsman', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Kevin_Pietersen', '2012 Prime • Switch-Hit Superstar', 36, 1001, 139, 38, 7, 7.4, 87, 84, 89, 68, 0, 35, 87, 0, 82, 88],
  ['morkel_m', 'Morne Morkel', 'South Africa', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Right-arm fast', 'Morne_Morkel', '2012 Prime • Purple Cap Steep Bounce', 70, 126, 115, 12, 77, 7.69, 26, 10, 15, 34, 91, 0, 76, 0, 68, 88],
  ['morkel_a', 'Albie Morkel', 'South Africa', 'Legend', 'All-Rounder', 'Lower Order', 'Pace', 'LHB', 'Right-arm medium-fast', 'Albie_Morkel', '2008-12 Prime • 100m Sixes & Powerplay', 91, 974, 145, 24.5, 85, 8.15, 78, 45, 76, 90, 84, 0, 82, 0, 74, 88],
  ['tahir', 'Imran Tahir', 'South Africa', 'Golden Era', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Imran_Tahir', '2019 Prime • Purple Cap & Marathon Sprint', 59, 33, 88, 8, 82, 7.5, 15, 5, 10, 18, 0, 92, 69, 0, 65, 90],
  ['johnson', 'Mitchell Johnson', 'Australia', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast', 'Mitchell_Johnson', '2013/2017 Prime • 24 Wkts Title Hero', 54, 162, 114, 12, 61, 7.8, 48, 16, 38, 60, 92, 0, 84, 0, 70, 90],
  ['lee', 'Brett Lee', 'Australia', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Brett_Lee', '2008-12 Prime • 150kph Thunderbolt', 38, 124, 112, 12, 25, 7.45, 34, 12, 22, 42, 90, 0, 85, 0, 72, 87],
  ['mcgrath', 'Glenn McGrath', 'Australia', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Glenn_McGrath', '2008 Prime • 6.61 Econ Pinpoint Line', 14, 4, 80, 4, 12, 6.61, 10, 5, 8, 12, 90, 0, 76, 0, 76, 86],
  ['symonds', 'Andrew Symonds', 'Australia', 'Legend', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium / offbreak', 'Andrew_Symonds', '2008-10 Prime • 117* & Rocket Arm', 39, 974, 134, 36, 20, 7.6, 85, 70, 88, 78, 70, 45, 96, 0, 76, 89],
  ['flintoff', 'Andrew Flintoff', 'England', 'Legend', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm fast', 'Andrew_Flintoff', '2009 Prime • World-Class Seam & Muscle', 18, 180, 132, 25, 15, 7.9, 75, 50, 78, 82, 86, 0, 84, 0, 78, 84],
  ['hazlewood', 'Josh Hazlewood', 'Australia', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Right-arm fast-medium', 'Josh_Hazlewood', '2021-26 Prime • Title Spearhead & T20 Accuracy', 52, 19, 80, 9, 72, 8.62, 14, 5, 8, 18, 95, 0, 80, 0, 74, 92],
  ['klass', 'Heinrich Klaasen', 'South Africa', 'Modern Star', 'Wicketkeeper', 'Middle Order', 'None', 'RHB', 'Right-arm offbreak', 'Heinrich_Klaasen', '2023-24 Prime • Spin-Crushing 175 SR', 64, 2104, 167.9, 42.08, 0, 0, 88, 60, 90, 87, 0, 0, 87, 88, 76, 92],
  ['hasaranga', 'Wanindu Hasaranga', 'Sri Lanka', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'RHB', 'Legbreak', 'Wanindu_Hasaranga', '2022 Prime • 26 Wickets Googly Artist', 37, 81, 92, 5.4, 46, 8.41, 56, 22, 50, 68, 0, 91, 88, 0, 76, 89],
  ['salt', 'Phil Salt', 'England', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Phil_Salt', '2024-26 Prime • 176 SR Title-Winning Opener', 40, 1258, 175.9, 34, 0, 0, 90, 94, 70, 50, 0, 0, 86, 86, 74, 91],
  ['curran', 'Sam Curran', 'England', 'Modern Star', 'All-Rounder', 'Lower Order', 'Pace', 'LHB', 'Left-arm medium-fast', 'Sam_Curran', '2020-24 Prime • Left-Arm Swing & Middle Hit', 64, 997, 137.5, 24.9, 59, 9.74, 78, 55, 80, 84, 84, 0, 87, 0, 82, 87],
  ['green', 'Cameron Green', 'Australia', 'Modern Star', 'All-Rounder', 'Top Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Cameron_Green_(cricketer)', '2023 Prime • 452 Runs @ 160 SR + Bounce', 42, 1025, 151.6, 39.4, 23, 9.44, 84, 84, 85, 72, 82, 0, 91, 0, 68, 87],
  ['marsh_m', 'Mitchell Marsh', 'Australia', 'Modern Star', 'All-Rounder', 'Top Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Mitchell_Marsh', '2022-26 Prime • 149 SR Explosive Top Order', 68, 1855, 148.8, 30.9, 37, 8.52, 85, 88, 80, 65, 81, 0, 86, 0, 82, 87],
  ['marsh_s', 'Shaun Marsh', 'Australia', 'Legend', 'Batsman', 'Top Order', 'None', 'LHB', 'Slow left-arm orthodox', 'Shaun_Marsh', '2008 Prime • First-Ever Orange Cap 616 Runs', 71, 2477, 133, 39.9, 0, 0, 88, 91, 76, 48, 0, 0, 84, 0, 72, 87],
  ['stoinis', 'Marcus Stoinis', 'Australia', 'Modern Star', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium', 'Marcus_Stoinis', '2020/2024 Prime • Match-Winning 124*', 121, 2242, 148.3, 28.7, 46, 9.93, 84, 72, 86, 84, 78, 0, 86, 0, 74, 87],
  ['livingstone', 'Liam Livingstone', 'England', 'Modern Star', 'All-Rounder', 'Middle Order', 'Spin', 'RHB', 'Legbreak / Offbreak', 'Liam_Livingstone', '2022 Prime • 182 SR 117m Sixes', 52, 1066, 156.8, 25.4, 13, 9.02, 84, 62, 86, 88, 0, 68, 90, 0, 74, 88],
  ['bairstow', 'Jonny Bairstow', 'England', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Jonny_Bairstow', '2019/2024 Prime • 108* Chase & 144 SR', 52, 1674, 146.6, 34.88, 0, 0, 87, 90, 74, 52, 0, 0, 84, 87, 72, 87],
  ['morgan', 'Eoin Morgan', 'England', 'Golden Era', 'Batsman', 'Middle Order', 'None', 'LHB', 'Right-arm medium', 'Eoin_Morgan', '2020-21 Prime • Ice-Cool White-Ball Cap', 83, 1405, 132, 26, 0, 0, 80, 62, 84, 78, 0, 0, 86, 0, 95, 83],
  ['finch', 'Aaron Finch', 'Australia', 'Golden Era', 'Batsman', 'Top Order', 'Spin', 'RHB', 'Slow left-arm orthodox', 'Aaron_Finch', '2016 Prime • 5 Consecutive 50s', 92, 2091, 132, 27, 1, 8.5, 82, 85, 68, 45, 0, 15, 84, 0, 86, 81],
  ['conway', 'Devon Conway', 'New Zealand', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'LHB', 'None', 'Devon_Conway', '2023 Prime • 672 Runs Final POTM', 29, 1080, 140.3, 43.2, 0, 0, 89, 92, 74, 48, 0, 0, 86, 84, 72, 88],
  ['rachin', 'Rachin Ravindra', 'New Zealand', 'Modern Star', 'All-Rounder', 'Top Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Rachin_Ravindra', '2024 Prime • Fearless Strokeplay & Spin', 18, 413, 145.4, 26, 0, 3.5, 81, 84, 72, 50, 0, 62, 88, 0, 70, 83],
  ['mitchell', 'Daryl Mitchell', 'New Zealand', 'Modern Star', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium', 'Daryl_Mitchell_(cricketer)', '2024 Prime • Busy Middle-Order Glue', 15, 351, 142, 31, 1, 8.8, 82, 70, 85, 74, 58, 0, 88, 0, 74, 82],
  ['boult_ferg', 'Lockie Ferguson', 'New Zealand', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Lockie_Ferguson', '2020-24 Prime • 157kph T20I Express', 52, 67, 118, 11, 52, 9.21, 18, 6, 12, 24, 90, 0, 82, 0, 66, 88],
  ['southee', 'Tim Southee', 'New Zealand', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Tim_Southee', '2015-22 Prime • 160+ T20I Wickets Swing', 54, 120, 116, 11, 47, 8.5, 28, 10, 18, 38, 88, 0, 84, 0, 84, 86],
  ['henry', 'Matt Henry', 'New Zealand', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Matt_Henry_(cricketer)', '2023-24 Prime • New Ball Seam Movement', 12, 24, 92, 8, 16, 8.2, 20, 8, 12, 25, 86, 0, 82, 0, 66, 82],
  ['santner', 'Mitchell Santner', 'New Zealand', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Mitchell_Santner', '2022-24 Prime • T20I Captain & Dart Spin', 35, 136, 111.5, 17, 30, 7.51, 58, 25, 52, 68, 0, 90, 91, 0, 86, 87],
  ['theekshana', 'Maheesh Theekshana', 'Sri Lanka', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Maheesh_Theekshana', '2022-23 Prime • Powerplay Mystery Carrom', 38, 15, 72, 6, 36, 8.27, 14, 5, 10, 16, 0, 87, 78, 0, 64, 84],
  ['pathirana', 'Matheesha Pathirana', 'Sri Lanka', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Matheesha_Pathirana', '2023-24 Prime • Baby Malinga Death Yorkers', 33, 12, 60, 4, 47, 8.66, 10, 4, 6, 12, 92, 0, 78, 0, 60, 91],
  ['noor', 'Noor Ahmad', 'Afghanistan', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Left-arm wrist-spin', 'Noor_Ahmad', '2023-26 Prime • Strike Left-Arm Wrist-Spin', 51, 22, 85, 7, 61, 8.17, 15, 5, 10, 18, 0, 91, 82, 0, 60, 89],
  ['gurbaz', 'Rahmanullah Gurbaz', 'Afghanistan', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Rahmanullah_Gurbaz', '2023-24 Prime • Aggressive Afghan Keeper', 18, 363, 135.4, 21.35, 0, 0, 82, 85, 68, 48, 0, 0, 84, 85, 70, 83],
  ['naveen', 'Naveen-ul-Haq', 'Afghanistan', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Naveen-ul-Haq', '2023-24 Prime • Clever Change-Up Death Bowler', 18, 25, 80, 6, 25, 8.6, 14, 5, 8, 16, 85, 0, 80, 0, 64, 84],
  ['holder', 'Jason Holder', 'West Indies', 'Golden Era', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Jason_Holder', '2020-21 Prime • Bounce & Lower-Order Hits', 57, 324, 124.1, 12.5, 70, 8.58, 60, 28, 56, 74, 85, 0, 84, 0, 86, 84],
  ['hetmyer', 'Shimron Hetmyer', 'West Indies', 'Modern Star', 'Batsman', 'Middle Order', 'None', 'LHB', 'None', 'Shimron_Hetmyer', '2022-24 Prime • Fearless Death Finisher', 94, 1560, 150, 27.37, 0, 0, 86, 54, 88, 92, 0, 0, 88, 0, 68, 89],
  ['powell', 'Rovman Powell', 'West Indies', 'Modern Star', 'Batsman', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Rovman_Powell', '2022-24 Prime • Towering Six-Hitter', 38, 555, 142.3, 22.2, 1, 9, 82, 48, 84, 88, 48, 0, 86, 0, 80, 85],
  ['zampa', 'Adam Zampa', 'Australia', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Adam_Zampa', '2020-24 Prime • T20 World Cup Leg-Spin Ace', 22, 25, 80, 6, 31, 8.38, 14, 5, 8, 16, 0, 93, 80, 0, 70, 90],
  ['ellis', 'Nathan Ellis', 'Australia', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Nathan_Ellis', '2023 Prime • Back-of-Hand Slower Specialist', 17, 18, 95, 9, 19, 8.67, 18, 6, 10, 22, 85, 0, 82, 0, 74, 84],
  ['jansen', 'Marco Jansen', 'South Africa', 'Modern Star', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Left-arm fast', 'Marco_Jansen', '2022-24 Prime • 6ft 8in Left-Arm Swing', 48, 192, 110.3, 12.8, 45, 9.63, 54, 22, 48, 68, 86, 0, 84, 0, 64, 84],
  ['stubbs', 'Tristan Stubbs', 'South Africa', 'Modern Star', 'Wicketkeeper', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Tristan_Stubbs', '2024 Prime • 190 SR 360 Finisher', 47, 980, 151.7, 39.2, 3, 7.5, 88, 65, 91, 90, 0, 42, 91, 80, 70, 90],
  ['coetzee', 'Gerald Coetzee', 'South Africa', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Gerald_Coetzee', '2024 Prime • 150kph Strike Bowler', 14, 22, 110, 11, 15, 10.37, 26, 8, 16, 36, 86, 0, 82, 0, 62, 84],
  ['ngidi', 'Lungi Ngidi', 'South Africa', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Lungi_Ngidi', '2018 Prime • 6.00 Econ CSK Champion', 28, 12, 75, 6, 42, 8.41, 14, 5, 8, 16, 86, 0, 78, 0, 64, 84],
  ['mustafizur', 'Mustafizur Rahman', 'Bangladesh', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast-medium', 'Mustafizur_Rahman', '2016-24 Prime • T20I Death Cutter Maestro', 60, 14, 65, 5, 65, 8.13, 12, 4, 8, 14, 90, 0, 76, 0, 66, 88],
  ['shakib', 'Shakib Al Hasan', 'Bangladesh', 'Golden Era', 'All-Rounder', 'Middle Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Shakib_Al_Hasan', '2012-18 Prime • Tactician Spin All-Rounder', 71, 793, 127, 22, 63, 7.45, 78, 64, 80, 72, 0, 86, 84, 0, 86, 85],
  ['rossouw', 'Rilee Rossouw', 'South Africa', 'Modern Star', 'Batsman', 'Top Order', 'None', 'LHB', 'Right-arm offbreak', 'Rilee_Rossouw', '2023-24 Prime • Brutal Top-Order Leftie', 22, 470, 154, 28, 0, 0, 82, 85, 76, 52, 0, 0, 85, 0, 66, 83],
  ['moeen', 'Moeen Ali', 'England', 'Modern Star', 'All-Rounder', 'Top Order', 'Spin', 'LHB', 'Right-arm offbreak', 'Moeen_Ali', '2021 Prime • Sixes vs Spin + Offbreaks', 73, 1167, 140.4, 22, 41, 7.23, 82, 84, 82, 66, 0, 82, 84, 0, 76, 86],
  ['woakes', 'Chris Woakes', 'England', 'Golden Era', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Chris_Woakes', '2017-21 Prime • Swing & Handy Lower Bat', 21, 78, 115, 13, 30, 8.7, 50, 20, 44, 66, 84, 0, 82, 0, 74, 81],
  ['wood', 'Mark Wood', 'England', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Mark_Wood_(cricketer)', '2023 Prime • 5/14 Pure 154kph Express', 10, 15, 110, 7.5, 11, 8.1, 20, 6, 12, 26, 90, 0, 82, 0, 65, 88],
  ['topley', 'Reece Topley', 'England', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Left-arm fast-medium', 'Reece_Topley', '2023-24 Prime • Tall Left-Arm Angle', 10, 10, 80, 5, 10, 8.9, 12, 4, 8, 15, 82, 0, 78, 0, 64, 79],
  ['brooks', 'Harry Brook', 'England', 'Modern Star', 'Batsman', 'Middle Order', 'None', 'RHB', 'Right-arm medium', 'Harry_Brook', '2023 Prime • 100* vs KKR Strokes', 11, 190, 132, 22, 0, 0, 82, 76, 84, 64, 0, 0, 88, 0, 74, 82],
  ['afridi', 'Shahid Afridi', 'Pakistan', 'Legend', 'All-Rounder', 'Middle Order', 'Spin', 'RHB', 'Legbreak googly', 'Shahid_Afridi', '2008 Prime • Boom Boom Leg-Spin & Sixes', 10, 81, 176, 14, 9, 7.5, 76, 55, 78, 84, 0, 84, 84, 0, 82, 87],
  ['akhtar', 'Shoaib Akhtar', 'Pakistan', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Shoaib_Akhtar', '2008 Prime • 4/11 RawalPindi Express', 3, 2, 50, 2, 5, 7.7, 15, 5, 10, 18, 92, 0, 72, 0, 68, 88],
  ['gul', 'Umar Gul', 'Pakistan', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Umar_Gul', '2008 Prime • Reverse Swing Yorker Specialist', 6, 39, 135, 13, 12, 8.2, 22, 8, 14, 28, 87, 0, 75, 0, 66, 84],
  ['sohail', 'Sohail Tanvir', 'Pakistan', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm medium-fast', 'Sohail_Tanvir', '2008 Prime • Inaugural Purple Cap 6/14', 11, 36, 120, 12, 22, 6.46, 28, 10, 18, 36, 89, 0, 76, 0, 65, 88],
  ['afridi_shaheen', 'Shaheen Afridi', 'Pakistan', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast', 'Shaheen_Afridi', '2021-23 Prime • Unplayable First-Over Swing', 0, 0, 0, 0, 0, 0, 26, 8, 16, 36, 92, 0, 82, 0, 76, 90],
  ['babar', 'Babar Azam', 'Pakistan', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm offbreak', 'Babar_Azam', '2021-24 Prime • T20 Consistency Maestro', 0, 0, 0, 0, 0, 0, 89, 92, 78, 48, 0, 0, 86, 0, 82, 86],

  ['ganguly', 'Sourav Ganguly', 'India', 'Legend', 'Batsman', 'Top Order', 'Pace', 'LHB', 'Right-arm medium', 'Sourav_Ganguly', '2008-10 Prime • Dada Captain & Off-Side Elegance', 59, 1349, 112, 26, 10, 7.8, 79, 82, 72, 48, 46, 0, 78, 0, 95, 82],
  ['natarajan', 'T. Natarajan', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast-medium', 'T._Natarajan', '2020/2024 Prime • Left-Arm Death Yorker Specialist', 74, 3, 60, 3, 73, 9.19, 10, 4, 6, 12, 85, 0, 74, 0, 62, 84],
  ['laxman', 'VVS Laxman', 'India', 'Legend', 'Batsman', 'Middle Order', 'None', 'RHB', 'Right-arm offbreak', 'VVS_Laxman', '2008-10 Prime • Wristy Strokeplay', 20, 282, 108, 18, 0, 0, 72, 72, 75, 45, 0, 0, 78, 0, 76, 72],
  ['iqbal', 'Iqbal Abdulla', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Iqbal_Abdulla', '2011-12 Prime • KKR Rising Star Left-Arm Spin', 49, 88, 104.8, 17.6, 40, 7.23, 32, 12, 20, 40, 0, 85, 80, 0, 66, 84],
  ['naman_d', 'Naman Dhir', 'India', 'Modern Star', 'All-Rounder', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Naman_Dhir', '2024-26 Prime • Explosive 164 SR Boundary Hitter', 37, 710, 164.3, 27.31, 4, 8.6, 85, 74, 86, 84, 0, 44, 86, 0, 62, 85],
  ['tiwary_m', 'Manoj Tiwary', 'India', 'Golden Era', 'Batsman', 'Middle Order', 'Spin', 'RHB', 'Legbreak', 'Manoj_Tiwary', '2012 Prime • Championship Winning Runs', 98, 1695, 120, 29, 1, 8.2, 77, 70, 80, 62, 0, 22, 85, 0, 74, 76],
  ['ojha_p', 'Pragyan Ojha', 'India', 'Legend', 'Bowler', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Pragyan_Ojha', '2010 Prime • Purple Cap Left-Arm Spin', 92, 16, 55, 4, 89, 7.36, 10, 4, 6, 12, 0, 89, 54, 0, 62, 85],
  ['rp_singh', 'RP Singh', 'India', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Left-arm fast-medium', 'R._P._Singh', '2009 Prime • Purple Cap 23 Wickets', 82, 52, 75, 7, 90, 7.89, 15, 5, 8, 18, 82, 0, 58, 0, 64, 83],
  ['munaf', 'Munaf Patel', 'India', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Munaf_Patel', '2011 Prime • 22 Wickets Seam Precision', 64, 39, 82, 8, 74, 7.56, 14, 5, 8, 16, 76, 0, 50, 0, 62, 79],
  ['sreesanth', 'S. Sreesanth', 'India', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'S._Sreesanth', '2008 Prime • Outswing & Fire', 44, 34, 78, 8, 40, 8.14, 16, 5, 10, 18, 76, 0, 56, 0, 60, 78],
  ['praveen', 'Praveen Kumar', 'India', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium', 'Praveen_Kumar', '2008-11 Prime • Banana Swing Both Ways', 119, 340, 112, 12, 90, 7.72, 40, 14, 30, 50, 78, 0, 60, 0, 66, 81],
  ['dinda', 'Ashok Dinda', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Ashok_Dinda', '2012-16 Prime • High-Effort Seam', 78, 26, 68, 5, 69, 8.2, 12, 4, 8, 14, 71, 0, 56, 0, 60, 74],
  ['vinay', 'Vinay Kumar', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Vinay_Kumar', '2012-15 Prime • 105 IPL Wickets Cutter Ace', 105, 304, 112, 12, 105, 8.35, 32, 10, 20, 40, 74, 0, 60, 0, 76, 79],
  ['balaji', 'Lakshmipathy Balaji', 'India', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Lakshmipathy_Balaji', '2008/2012 Prime • First IPL Hat-Trick', 73, 36, 74, 6, 76, 8, 14, 5, 8, 16, 75, 0, 56, 0, 64, 78],
  ['sharma_i', 'Ishant Sharma', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Ishant_Sharma', '2011/2019 Prime • 5/12 & Bounce', 117, 57, 78, 9, 96, 8.38, 16, 6, 10, 20, 80, 0, 60, 0, 68, 80],
  ['sharma_m', 'Mohit Sharma', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium', 'Mohit_Sharma', '2014/2023 Prime • Purple Cap Back-of-Hand', 120, 125, 92, 10, 134, 8.77, 20, 6, 12, 24, 78, 0, 64, 0, 66, 82],
  ['umesh', 'Umesh Yadav', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Umesh_Yadav', '2018/2022 Prime • 145kph Powerplay Bursts', 148, 224, 118, 11, 144, 8.45, 32, 10, 20, 40, 79, 0, 62, 0, 64, 81],
  ['kaul', 'Siddarth Kaul', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Siddarth_Kaul', '2017-18 Prime • 21 Wickets SRH', 55, 22, 65, 6, 58, 8.6, 12, 4, 8, 14, 72, 0, 58, 0, 60, 76],
  ['sandeep', 'Sandeep Sharma', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium', 'Sandeep_Sharma', '2017/2024 Prime • New-Ball Swing & Yorkers', 142, 54, 72, 8, 151, 8.16, 14, 4, 8, 16, 79, 0, 62, 0, 64, 82],
  ['unadkat', 'Jaydev Unadkat', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Left-arm medium-fast', 'Jaydev_Unadkat', '2017 Prime • 24 Wickets Slower Cutters', 116, 198, 108, 12, 114, 8.94, 26, 8, 16, 34, 73, 0, 60, 0, 70, 78],
  ['deepak', 'Deepak Chahar', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium', 'Deepak_Chahar', '2019-21 Prime • Powerplay Swing Wizard', 103, 80, 125, 12, 96, 8.3, 45, 16, 36, 58, 82, 0, 66, 0, 66, 83],
  ['shardul', 'Shardul Thakur', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Shardul_Thakur', '2021/2023 Prime • Lord Partnership Breaker', 113, 349, 133.2, 11.6, 119, 9.57, 52, 20, 46, 68, 79, 0, 74, 0, 66, 82],
  ['harshal', 'Harshal Patel', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Harshal_Patel', '2021 Prime • Record 32 Wickets Purple Cap', 123, 250, 125, 13, 151, 8.92, 36, 12, 24, 46, 81, 0, 62, 0, 68, 84],
  ['avesh', 'Avesh Khan', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Avesh_Khan', '2021/2024 Prime • 24 Wickets & Hard Lengths', 82, 41, 108, 10, 93, 9.29, 16, 6, 10, 20, 80, 0, 66, 0, 62, 81],
  ['prasidh', 'Prasidh Krishna', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Prasidh_Krishna', '2022-26 Prime • 2025 Purple Cap (25 Wkts)', 78, 9, 50, 3, 90, 8.99, 10, 4, 6, 12, 89, 0, 64, 0, 62, 88],
  ['khaleel', 'Khaleel Ahmed', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Left-arm fast-medium', 'Khaleel_Ahmed', '2022-24 Prime • Left-Arm New-Ball Seam', 76, 2, 40, 2, 91, 8.96, 10, 4, 6, 12, 79, 0, 62, 0, 60, 80],
  ['mukesh', 'Mukesh Kumar', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium', 'Mukesh_Kumar_(cricketer)', '2024 Prime • Death Yorkers & Seam', 42, 10, 80, 5, 42, 10.59, 12, 4, 8, 14, 73, 0, 60, 0, 60, 76],
  ['harshit', 'Harshit Rana', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Harshit_Rana', '2024 Prime • 19 Wickets Title-Winning Pace', 33, 12, 95, 6, 40, 9.51, 42, 14, 32, 54, 81, 0, 70, 0, 62, 82],
  ['umran', 'Umran Malik', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Umran_Malik', '2022 Prime • 22 Wickets 157kph Speedster', 26, 23, 105, 8, 29, 9.3, 14, 5, 8, 16, 77, 0, 66, 0, 58, 79],
  ['varun', 'Varun Chakaravarthy', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak / Mystery', 'Varun_Chakaravarthy', '2021-26 Prime • Mystery Spin Strike Bowler', 94, 25, 70, 6, 111, 7.72, 12, 4, 8, 14, 0, 93, 60, 0, 64, 91],
  ['bishnoi', 'Ravi Bishnoi', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Ravi_Bishnoi', '2020-24 Prime • Quick Googly & Athletic Field', 89, 36, 85, 8, 83, 8.36, 14, 5, 8, 16, 0, 88, 90, 0, 64, 86],
  ['sundar', 'Washington Sundar', 'India', 'Modern Star', 'All-Rounder', 'Middle Order', 'Spin', 'LHB', 'Right-arm offbreak', 'Washington_Sundar', '2017/2020 Prime • Powerplay Squeeze', 83, 888, 135.6, 20.6, 40, 7.77, 66, 52, 68, 70, 0, 84, 82, 0, 68, 81],
  ['krunal', 'Krunal Pandya', 'India', 'Modern Star', 'All-Rounder', 'Middle Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Krunal_Pandya', '2017/2025 Prime • 2x IPL Final POTM Champion', 158, 1982, 134.1, 23.3, 107, 7.57, 74, 48, 76, 80, 0, 86, 85, 0, 76, 89],
  ['tewatia', 'Rahul Tewatia', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'LHB', 'Legbreak', 'Rahul_Tewatia', '2020-23 Prime • 5 Sixes Clutch Iceman', 124, 1302, 138.7, 23.7, 32, 7.91, 80, 40, 78, 92, 0, 66, 84, 0, 66, 88],
  ['hooda', 'Deepak Hooda', 'India', 'Modern Star', 'All-Rounder', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Deepak_Hooda', '2022 Prime • 451 Runs Power Middle', 125, 1496, 128.3, 17.6, 10, 8.5, 76, 68, 79, 68, 0, 48, 85, 0, 68, 79],
  ['nitish_r', 'Nitish Rana', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'Spin', 'LHB', 'Right-arm offbreak', 'Nitish_Rana', '2019-23 Prime • Aggressive Middle-Order Captain', 127, 3078, 138.2, 27.73, 10, 8.2, 83, 76, 85, 68, 0, 42, 82, 0, 80, 82],
  ['tripathi', 'Rahul Tripathi', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm medium', 'Rahul_Tripathi', '2022 Prime • 158 SR Intent Monster', 100, 2291, 138.4, 26.33, 0, 0, 84, 86, 82, 58, 0, 0, 90, 0, 66, 84],
  ['pandey', 'Manish Pandey', 'India', 'Golden Era', 'Batsman', 'Middle Order', 'None', 'RHB', 'Right-arm medium', 'Manish_Pandey', '2014 Prime • 94* in IPL Final', 187, 4012, 122.2, 29.5, 0, 0, 83, 80, 84, 62, 0, 0, 93, 0, 74, 82],
  ['jadhav', 'Kedar Jadhav', 'India', 'Golden Era', 'Batsman', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Kedar_Jadhav', '2017 Prime • Street-Smart Finisher', 95, 1208, 124, 23, 0, 8.2, 74, 52, 76, 74, 0, 38, 80, 60, 64, 75],
  ['agarwal', 'Mayank Agarwal', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'None', 'Mayank_Agarwal', '2020-21 Prime • 156 SR Destructive Opener', 130, 2756, 134.4, 22.97, 0, 0, 85, 88, 72, 48, 0, 0, 87, 0, 76, 83],
  ['shaw', 'Prithvi Shaw', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm offbreak', 'Prithvi_Shaw', '2021 Prime • 6 Fours in an Over Blitz', 79, 1892, 149, 26, 0, 0, 84, 88, 62, 40, 0, 0, 78, 0, 72, 84],
  ['kishan', 'Ishan Kishan', 'India', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'LHB', 'None', 'Ishan_Kishan', '2020 Prime • 516 Runs & 30 Sixes', 134, 3600, 144.1, 30.51, 0, 0, 87, 90, 76, 56, 0, 0, 84, 87, 72, 87],
  ['venkatesh', 'Venkatesh Iyer', 'India', 'Modern Star', 'All-Rounder', 'Top Order', 'Pace', 'LHB', 'Right-arm medium', 'Venkatesh_Iyer', '2021/2024 Prime • Playoff & Final Match-Winner', 68, 1677, 142.1, 31.6, 3, 10.59, 85, 85, 84, 66, 48, 0, 86, 0, 72, 87],
  ['parag', 'Riyan Parag', 'India', 'Modern Star', 'All-Rounder', 'Middle Order', 'Spin', 'RHB', 'Legbreak / Offbreak', 'Riyan_Parag', '2024-26 Prime • 145 SR Middle-Order Captain', 97, 1875, 144.7, 25.7, 9, 9.69, 85, 70, 88, 78, 0, 52, 91, 0, 80, 87],
  ['patidar', 'Rajat Patidar', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'None', 'RHB', 'Right-arm offbreak', 'Rajat_Patidar', '2022-26 Prime • 2x Title Captain & Spin Killer', 57, 1612, 164.7, 33.58, 0, 0, 88, 78, 91, 70, 0, 0, 86, 0, 96, 91],
  ['sai', 'Sai Sudharsan', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'LHB', 'Legbreak', 'Sai_Sudharsan', '2023-26 Prime • 2025 Orange Cap (759 Runs)', 57, 2515, 150, 48.37, 0, 0, 91, 94, 80, 50, 0, 0, 85, 0, 70, 90],
  ['jurel', 'Dhruv Jurel', 'India', 'Modern Star', 'Wicketkeeper', 'Lower Order', 'None', 'RHB', 'None', 'Dhruv_Jurel', '2023-24 Prime • Calm Finisher & Agile Keeper', 57, 1195, 154.2, 31.45, 0, 0, 81, 56, 82, 86, 0, 0, 88, 87, 68, 83],
  ['jitesh', 'Jitesh Sharma', 'India', 'Modern Star', 'Wicketkeeper', 'Lower Order', 'None', 'RHB', 'None', 'Jitesh_Sharma', '2023 Prime • 160 SR Fearless Lower-Order WK', 71, 1107, 153.1, 23.06, 0, 0, 81, 52, 80, 87, 0, 0, 84, 85, 70, 84],
  ['saha', 'Wriddhiman Saha', 'India', 'Golden Era', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Wriddhiman_Saha', '2014 Prime • 115* IPL Final & Elite Gloves', 170, 2934, 132, 26, 0, 0, 80, 83, 70, 50, 0, 0, 88, 95, 68, 82],
  ['parthiv', 'Parthiv Patel', 'India', 'Golden Era', 'Wicketkeeper', 'Top Order', 'None', 'LHB', 'None', 'Parthiv_Patel', '2017/2019 Prime • Crisp Powerplay Cutter', 139, 2848, 128, 24, 0, 0, 78, 81, 62, 42, 0, 0, 80, 86, 70, 77],
  ['shashank', 'Shashank Singh', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium', 'Shashank_Singh_(cricketer,_born_1991)', '2024-26 Prime • 162 SR Clutch Finisher', 53, 905, 161.6, 36.2, 1, 8.8, 86, 55, 85, 91, 35, 0, 85, 0, 66, 88],
  ['ashutosh', 'Ashutosh Sharma', 'India', 'Modern Star', 'Batsman', 'Lower Order', 'None', 'RHB', 'Right-arm medium', 'Ashutosh_Sharma_(cricketer)', '2024 Prime • 167 SR Lower-Order Fireworks', 32, 564, 170.9, 27, 0, 0, 80, 48, 78, 88, 0, 0, 84, 0, 60, 84],
  ['nitish_k', 'Nitish Kumar Reddy', 'India', 'Modern Star', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Nitish_Kumar_Reddy', '2024 Prime • Emerging Player 303 Runs & Seam', 42, 787, 145.7, 29.1, 13, 10.65, 82, 68, 85, 76, 70, 0, 87, 0, 68, 84],
  ['ramandeep', 'Ramandeep Singh', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium', 'Ramandeep_Singh_(cricketer)', '2024 Prime • 201 SR Finisher & Fly Catcher', 38, 299, 147.3, 18.7, 7, 10.07, 78, 42, 74, 88, 54, 0, 94, 0, 60, 84],
  ['samad', 'Abdul Samad', 'India', 'Modern Star', 'Batsman', 'Lower Order', 'Spin', 'RHB', 'Legbreak', 'Abdul_Samad', '2023-24 Prime • Fearless Clean Finisher', 71, 857, 149.6, 19.48, 2, 9, 77, 45, 75, 85, 0, 24, 85, 0, 58, 80],
  ['shahbaz', 'Shahbaz Ahmed', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Shahbaz_Ahmed_(cricketer)', '2022/2024 Prime • Qualifier 2 Match-Winner', 63, 603, 123.8, 20.8, 27, 9.79, 68, 40, 68, 76, 0, 79, 86, 0, 64, 79],
  ['chahar_r', 'Rahul Chahar', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Rahul_Chahar', '2019-21 Prime • 2x Title Winner Leggie', 80, 124, 102, 10, 75, 7.78, 22, 8, 14, 28, 0, 86, 80, 0, 62, 83],
  ['suyash', 'Suyash Sharma', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Suyash_Sharma', '2023 Prime • Fast Skiddy Mystery Leggie', 39, 0, 0, 0, 27, 8.89, 10, 4, 6, 10, 0, 81, 76, 0, 58, 79],
  ['sai_k', 'R. Sai Kishore', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Sai_Kishore', '2024 Prime • Tall Left-Arm Spin & Leadership', 28, 13, 130, 6.5, 33, 8.99, 22, 8, 14, 28, 0, 84, 82, 0, 74, 81],
  ['kulkarni', 'Dhawal Kulkarni', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Dhawal_Kulkarni', '2016 Prime • 18 Wickets Powerplay Swing', 92, 104, 92, 10, 86, 8.3, 18, 6, 10, 22, 82, 0, 74, 0, 64, 79],
  ['bhatia', 'Rajat Bhatia', 'India', 'Legend', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium', 'Rajat_Bhatia', '2012-14 Prime • Economical Slow-Cutter All-Round', 95, 342, 120, 16, 71, 7.42, 54, 24, 52, 68, 79, 0, 76, 0, 66, 79],
  ['ojha_n', 'Naman Ojha', 'India', 'Golden Era', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Naman_Ojha', '2010-16 Prime • Safe Gloves & Crisp Pull', 113, 1554, 118, 21, 0, 0, 74, 76, 68, 48, 0, 0, 80, 86, 64, 75],
  ['bisla', 'Manvinder Bisla', 'India', 'Golden Era', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Manvinder_Bisla', '2012 Prime • 89 in IPL Final Hero', 39, 798, 122, 22, 0, 0, 74, 78, 60, 42, 0, 0, 78, 82, 62, 80],
  ['karthik_m', 'Murali Kartik', 'India', 'Legend', 'Bowler', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Murali_Kartik', '2008-12 Prime • Classical Flight & Arm Ball', 56, 113, 105, 11, 31, 7.25, 22, 8, 14, 28, 0, 82, 74, 0, 72, 77],
  ['yadav_j', 'Jayant Yadav', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Jayant_Yadav', '2020 Prime • Final Powerplay Specialist', 20, 40, 108, 10, 8, 6.86, 38, 15, 32, 46, 0, 80, 78, 0, 64, 75],
  ['vaibhav', 'Vaibhav Arora', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Vaibhav_Arora', '2024 Prime • New-Ball Outswing Title Run', 42, 9, 75, 4.5, 47, 9.74, 12, 4, 8, 14, 81, 0, 76, 0, 58, 79],
  ['yash_d', 'Yash Dayal', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast-medium', 'Yash_Dayal', '2024 Prime • Clutch Final Over Defence', 43, 0, 0, 0, 41, 9.58, 10, 4, 6, 12, 83, 0, 76, 0, 60, 82],
  ['tushar', 'Tushar Deshpande', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Right-arm medium-fast', 'Tushar_Deshpande', '2023-24 Prime • 21 Wickets Title Run', 53, 21, 95, 7, 55, 10.11, 12, 4, 8, 14, 82, 0, 76, 0, 60, 81],
  ['simarjeet', 'Simarjeet Singh', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Simarjeet_Singh_(cricketer)', '2024 Prime • 145kph Hard Lengths', 14, 9, 80, 4.5, 11, 10, 12, 4, 8, 14, 79, 0, 76, 0, 58, 76],
  ['vyshak', 'Vijaykumar Vyshak', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium', 'Vijaykumar_Vyshak', '2023-24 Prime • Smart Slow Balls at Chinnaswamy', 25, 14, 88, 7, 26, 10.47, 14, 5, 8, 16, 78, 0, 78, 0, 60, 77],
  ['akash_m', 'Akash Madhwal', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Akash_Madhwal', '2023 Prime • 5/5 in Eliminator', 17, 4, 66, 4, 23, 10.06, 10, 4, 6, 12, 82, 0, 76, 0, 60, 82],
  ['kartik_t', 'Kartik Tyagi', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Kartik_Tyagi', '2021 Prime • Defended 4 Runs in Final Over', 33, 11, 80, 5.5, 33, 9.98, 12, 4, 8, 14, 81, 0, 78, 0, 58, 80],
  ['mavi', 'Shivam Mavi', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Shivam_Mavi', '2020 Prime • Sharp Nip & Seam', 32, 51, 95, 8.5, 30, 8.7, 20, 6, 12, 24, 80, 0, 80, 0, 60, 78],
  ['nagarkoti', 'Kamlesh Nagarkoti', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Kamlesh_Nagarkoti', '2020 Prime • Electric Fielder & Pace', 12, 22, 92, 7, 5, 8.8, 18, 6, 10, 22, 77, 0, 90, 0, 58, 76],
  ['kamboj', 'Anshul Kamboj', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Anshul_Kamboj', '2024 Prime • New-Ball Swing Prospect', 25, 2, 100, 2, 31, 9.97, 14, 5, 8, 18, 76, 0, 76, 0, 58, 74],
  ['prabhsimran', 'Prabhsimran Singh', 'India', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Prabhsimran_Singh', '2023-26 Prime • 157 SR Powerplay Century Blitz', 65, 1865, 157.2, 29.6, 0, 0, 85, 89, 65, 45, 0, 0, 80, 80, 62, 86],
  ['anuj', 'Anuj Rawat', 'India', 'Modern Star', 'Wicketkeeper', 'Middle Order', 'None', 'LHB', 'None', 'Anuj_Rawat', '2024 Prime • Left-Hand Finisher & Keeper', 24, 318, 126, 20, 0, 0, 74, 68, 74, 72, 0, 0, 82, 82, 60, 75],
  ['bharat', 'KS Bharat', 'India', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'K._S._Bharat', '2021 Prime • Last-Ball Six vs DC', 10, 199, 124, 28, 0, 0, 75, 78, 72, 50, 0, 0, 82, 88, 64, 76],
  ['abhishek_p', 'Abishek Porel', 'India', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'LHB', 'None', 'Abishek_Porel', '2024 Prime • 159 SR Left-Hand Keeper', 36, 769, 145.6, 25.63, 0, 0, 80, 83, 72, 56, 0, 0, 82, 83, 60, 81],
  ['badoni', 'Ayush Badoni', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Ayush_Badoni', '2022-24 Prime • 360 Scoop Specialist', 66, 1178, 141.2, 25.6, 4, 9.22, 79, 58, 82, 82, 0, 28, 85, 0, 66, 80],
  ['wadhera', 'Nehal Wadhera', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'Spin', 'LHB', 'Legbreak', 'Nehal_Wadhera', '2023-24 Prime • Clean Left-Hand Middle Bat', 44, 784, 140.8, 23.76, 0, 8.5, 79, 64, 82, 74, 0, 18, 86, 0, 62, 79],
  ['lomror', 'Mahipal Lomror', 'India', 'Modern Star', 'All-Rounder', 'Middle Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Mahipal_Lomror', '2023-24 Prime • Impact Sub Sixes vs Spin', 40, 527, 144, 22, 1, 8.4, 78, 56, 80, 78, 0, 38, 82, 0, 60, 79],
  ['shahrukh', 'Shahrukh Khan', 'India', 'Modern Star', 'Batsman', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Shahrukh_Khan_(cricketer)', '2023-24 Prime • Heavy-Duty Lower Finisher', 111, 1357, 141.2, 21.89, 0, 8.5, 78, 46, 76, 86, 0, 22, 84, 0, 64, 81],
  ['garg', 'Priyam Garg', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'None', 'RHB', 'Right-arm medium', 'Priyam_Garg', '2020 Prime • U19 Captain & Crisp Cuts', 23, 273, 114.7, 15.17, 0, 0, 73, 66, 75, 58, 0, 0, 84, 0, 74, 73],
  ['manohar', 'Abhinav Manohar', 'India', 'Modern Star', 'Batsman', 'Lower Order', 'None', 'RHB', 'Legbreak', 'Abhinav_Manohar', '2022-23 Prime • Massive Sixes in Death Overs', 27, 292, 124.3, 15.37, 0, 0, 76, 48, 76, 83, 0, 12, 82, 0, 60, 78],
  ['dubey_s', 'Shubham Dubey', 'India', 'Modern Star', 'Batsman', 'Lower Order', 'None', 'LHB', 'Right-arm offbreak', 'Shubham_Dubey', '2024 Prime • Left-Hand Finisher Burst', 20, 220, 154.9, 16, 0, 0, 73, 45, 72, 80, 0, 0, 80, 0, 58, 74],
  ['dhull', 'Yash Dhull', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm offbreak', 'Yash_Dhull', '2022-23 Prime • U19 World Cup Winning Cap', 4, 16, 95, 8, 0, 0, 72, 74, 68, 44, 0, 0, 82, 0, 76, 72],
  ['kulkarni_a', 'Arshin Kulkarni', 'India', 'Modern Star', 'All-Rounder', 'Top Order', 'Pace', 'RHB', 'Right-arm medium', 'Arshin_Kulkarni', '2024 Prime • Youth Powerplay All-Rounder', 4, 26, 78.8, 4.5, 0, 9, 71, 72, 65, 52, 62, 0, 80, 0, 60, 72],
  ['vijay_s', 'Vijay Shankar', 'India', 'Modern Star', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium', 'Vijay_Shankar', '2019/2023 Prime • 160 SR Comeback Hitter', 78, 1233, 130.2, 26.23, 9, 8.8, 77, 64, 80, 72, 56, 0, 84, 0, 66, 78],
  ['bhatt_g', 'Gowtham Krishnappa', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Krishnappa_Gowtham', '2018 Prime • Powerplay Offie + Late Sixes', 36, 247, 165, 16, 21, 8.2, 62, 32, 58, 76, 0, 78, 82, 0, 62, 79],
  ['jadeja_a', 'Ajay Jadeja', 'India', 'Legend', 'Batsman', 'Middle Order', 'None', 'RHB', 'Right-arm medium', 'Ajay_Jadeja', 'Pre-IPL / ODI Prime • Tactical Finisher', 0, 0, 0, 0, 0, 0, 78, 65, 80, 76, 0, 0, 86, 0, 84, 78],
  ['kaif', 'Mohammad Kaif', 'India', 'Legend', 'Batsman', 'Middle Order', 'None', 'RHB', 'Right-arm offbreak', 'Mohammad_Kaif', '2008 Prime • Gun Fielder & Tactician', 29, 259, 112, 16, 0, 0, 73, 66, 76, 58, 0, 0, 97, 0, 80, 77],
  ['tiwary_s', 'Saurabh Tiwary', 'India', 'Golden Era', 'Batsman', 'Middle Order', 'None', 'LHB', 'None', 'Saurabh_Tiwary', '2010 Prime • 419 Runs Breakthrough Leftie', 93, 1494, 124, 28, 0, 0, 77, 68, 79, 64, 0, 0, 76, 0, 62, 76],
  ['bisht_p', 'Paul Valthaty', 'India', 'Golden Era', 'Batsman', 'Top Order', 'Pace', 'RHB', 'Right-arm medium', 'Paul_Valthaty', '2011 Prime • 120* & 463 Runs Sensation', 23, 505, 130, 25, 7, 8.2, 77, 80, 64, 48, 52, 0, 76, 0, 60, 79],
  ['pawar', 'Pawan Negi', 'India', 'Golden Era', 'All-Rounder', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Pawan_Negi', '2014-15 Prime • CLT20 5/22 & Big Sixes', 50, 365, 128, 16, 34, 7.9, 58, 28, 54, 70, 0, 77, 82, 0, 60, 76],
  ['kulkarni_dh', 'Swapnil Asnodkar', 'India', 'Legend', 'Batsman', 'Top Order', 'None', 'RHB', 'None', 'Swapnil_Asnodkar', '2008 Prime • Fearless Inaugural Title Opener', 20, 423, 128, 24, 0, 0, 74, 78, 58, 40, 0, 0, 78, 0, 58, 74],
  ['yusuf_p2', 'Manpreet Gony', 'India', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium', 'Manpreet_Gony', '2008 Prime • 17 Wickets CSK Finalist', 44, 99, 135, 14, 37, 8.6, 26, 8, 16, 36, 78, 0, 72, 0, 58, 76],
  ['joginder', 'Joginder Sharma', 'India', 'Legend', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium', 'Joginder_Sharma', '2007-10 Prime • 2007 Final Last Over Hero', 16, 36, 118, 12, 12, 8.8, 42, 16, 36, 52, 76, 0, 74, 0, 64, 76],
  ['raina_m', 'Mandeep Singh', 'India', 'Golden Era', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm medium', 'Mandeep_Singh', '2012/2015 Prime • 432 Runs Emerging Star', 111, 1706, 126, 23, 0, 0, 76, 78, 74, 52, 0, 0, 84, 0, 66, 75],
  ['vohra', 'Manan Vohra', 'India', 'Golden Era', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm medium', 'Manan_Vohra', '2014/2017 Prime • 95 vs SRH Clean Hitter', 56, 1083, 132, 24, 0, 0, 75, 79, 62, 42, 0, 0, 82, 0, 60, 75],
  ['suryavanshi_n', 'Nikhil Naik', 'India', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Nikhil_Naik', 'Domestic T20 Prime • Agile Reserve WK', 4, 31, 62, 7.75, 0, 0, 68, 70, 62, 45, 0, 0, 78, 80, 58, 69],
  ['jaggi', 'Ishank Jaggi', 'India', 'Golden Era', 'Batsman', 'Middle Order', 'None', 'RHB', 'Legbreak', 'Ishank_Jaggi', '2017 Prime • Domestic White-Ball Run Machine', 7, 33, 110, 11, 0, 0, 70, 62, 72, 54, 0, 0, 78, 0, 62, 69],
  ['chawla_s', 'Sarfaraz Khan', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'None', 'RHB', 'Legbreak', 'Sarfaraz_Khan_(cricketer)', '2015-16 Prime • Audacious Reverse Scoops', 50, 585, 132, 24, 0, 0, 77, 62, 79, 74, 0, 0, 76, 0, 62, 77],
  ['pant_sub', 'Kusal Mendis', 'Sri Lanka', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Kusal_Mendis', '2023-24 Prime • T20 Aggressive Opener-WK', 1, 20, 200, 20, 0, 0, 80, 83, 72, 48, 0, 0, 82, 85, 74, 79],
  ['krunal_2', 'Rajvardhan Hangargekar', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Rajvardhan_Hangargekar', '2023 Prime • 140kph + Long Levers', 2, 0, 0, 0, 3, 9, 48, 18, 40, 60, 76, 0, 78, 0, 58, 74],
  ['sharma_k', 'Karn Sharma', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Spin', 'LHB', 'Legbreak googly', 'Karn_Sharma', '2014-17 Prime • 3x IPL Champion Leggie', 89, 350, 122, 14, 83, 8.38, 36, 12, 24, 48, 0, 84, 76, 0, 62, 82],
  ['markande', 'Mayank Markande', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Mayank_Markande', '2018/2023 Prime • Sharp Googly Breakthrough', 40, 48, 92, 9, 37, 9.16, 14, 5, 8, 18, 0, 82, 76, 0, 58, 80],
  ['murugan', 'Murugan Ashwin', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak', 'Murugan_Ashwin', '2019-21 Prime • Tight Middle-Overs Leg-Spin', 44, 35, 88, 7, 35, 7.95, 12, 4, 8, 15, 0, 80, 76, 0, 58, 77],
  ['shreyas_g', 'Shreyas Gopal', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Shreyas_Gopal', '2019 Prime • 20 Wickets & Hat-Trick', 52, 180, 114, 14, 52, 8.1, 34, 12, 24, 44, 0, 84, 80, 0, 62, 82],
  ['nadim', 'Shahbaz Nadeem', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Slow left-arm orthodox', 'Shahbaz_Nadeem', '2012-16 Prime • Economical Left-Arm Spin', 72, 39, 72, 6, 48, 7.6, 12, 4, 8, 14, 0, 81, 76, 0, 62, 77],
  ['harpreet', 'Harpreet Brar', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Harpreet_Brar', '2021-24 Prime • Big-Match Wickets & Sixes', 51, 249, 120.9, 20.8, 37, 8, 56, 22, 50, 70, 0, 83, 82, 0, 60, 82],
  ['kotian', 'Tanush Kotian', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Tanush_Kotian', '2024 Prime • Ranji MVP Spin All-Rounder', 1, 24, 78, 24, 0, 0, 58, 35, 55, 65, 0, 77, 80, 0, 62, 74],
  ['sharma_j', 'Jatin Saxena', 'India', 'Golden Era', 'All-Rounder', 'Middle Order', 'Spin', 'RHB', 'Legbreak', 'Jalaj_Saxena', 'Domestic T20 Legend • 600+ Wickets Veteran', 1, 0, 0, 0, 0, 0, 54, 30, 55, 62, 0, 80, 76, 0, 68, 74],

  ['dilshan', 'Tillakaratne Dilshan', 'Sri Lanka', 'Legend', 'Batsman', 'Top Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Tillakaratne_Dilshan', '2009-12 Prime • Dilscoop Innovator', 52, 1153, 124, 27, 5, 8, 82, 85, 74, 52, 0, 46, 92, 72, 82, 83],
  ['jayasuriya', 'Sanath Jayasuriya', 'Sri Lanka', 'Legend', 'All-Rounder', 'Top Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Sanath_Jayasuriya', '2008 Prime • 114* Matara Mauler', 30, 768, 148, 29, 13, 8, 86, 90, 72, 50, 0, 72, 84, 0, 82, 89],
  ['vaas', 'Chaminda Vaas', 'Sri Lanka', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast-medium', 'Chaminda_Vaas', '2009-10 Prime • Powerplay Swing & Title', 13, 81, 108, 13, 18, 7.54, 28, 10, 18, 36, 86, 0, 76, 0, 72, 83],
  ['mathews', 'Angelo Mathews', 'Sri Lanka', 'Golden Era', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium', 'Angelo_Mathews', '2011-15 Prime • Calm Captain & Seam', 49, 724, 126, 24, 27, 8.2, 75, 58, 78, 74, 74, 0, 82, 0, 84, 79],
  ['perera', 'Thisara Perera', 'Sri Lanka', 'Golden Era', 'All-Rounder', 'Lower Order', 'Pace', 'LHB', 'Right-arm medium-fast', 'Thisara_Perera', '2012-16 Prime • Cleared Ropes & Cutters', 37, 422, 142, 20, 31, 8.7, 74, 38, 72, 84, 78, 0, 80, 0, 74, 81],
  ['smith_dr', 'Dwayne Smith', 'West Indies', 'Golden Era', 'All-Rounder', 'Top Order', 'Pace', 'RHB', 'Right-arm medium', 'Dwayne_Smith', '2014 Prime • 566 Runs CSK Powerplay Blast', 91, 2385, 139, 29, 26, 8.8, 84, 88, 72, 56, 56, 0, 84, 0, 64, 85],
  ['simmons', 'Lendl Simmons', 'West Indies', 'Golden Era', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm medium', 'Lendl_Simmons', '2014-15 Prime • 2x MI Title Opener', 29, 1079, 132, 40, 1, 8.5, 86, 89, 70, 48, 0, 0, 82, 0, 66, 85],
  ['lewis', 'Evin Lewis', 'West Indies', 'Modern Star', 'Batsman', 'Top Order', 'None', 'LHB', 'None', 'Evin_Lewis', '2018/2021 Prime • Fearless Sixes Opener', 27, 654, 144, 28, 0, 0, 82, 86, 66, 46, 0, 0, 82, 0, 62, 82],
  ['badree', 'Samuel Badree', 'West Indies', 'Golden Era', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak', 'Samuel_Badree', '2016-17 Prime • IPL Hat-Trick Powerplay Spin', 12, 13, 72, 6, 11, 7.6, 12, 4, 8, 14, 0, 86, 74, 0, 64, 82],
  ['joseph', 'Alzarri Joseph', 'West Indies', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Alzarri_Joseph', '2019 Prime • Record 6/12 IPL Debut', 22, 32, 95, 8, 21, 9.1, 20, 6, 12, 26, 85, 0, 82, 0, 64, 84],
  ['shepherd', 'Romario Shepherd', 'West Indies', 'Modern Star', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Romario_Shepherd', '2024 Prime • 32-Run Final Over Blitz', 33, 268, 177.5, 24.4, 17, 11.77, 76, 35, 72, 90, 76, 0, 84, 0, 60, 84],
  ['hodge', 'Brad Hodge', 'Australia', 'Legend', 'Batsman', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Brad_Hodge', '2011-13 Prime • T20 Master Finisher', 66, 1400, 131, 33.3, 17, 7.8, 84, 76, 86, 78, 0, 38, 86, 0, 74, 84],
  ['bailey', 'George Bailey', 'Australia', 'Golden Era', 'Batsman', 'Middle Order', 'None', 'RHB', 'Right-arm medium', 'George_Bailey_(cricketer,_born_1982)', '2014 Prime • KXIP Finalist Smiling Captain', 40, 663, 135, 25, 0, 0, 78, 66, 80, 70, 0, 0, 88, 0, 90, 80],
  ['faulkner', 'James Faulkner', 'Australia', 'Golden Era', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Left-arm medium-fast', 'James_Faulkner_(cricketer)', '2013-14 Prime • 28 Wickets Death Finisher', 60, 527, 138, 21, 59, 8.6, 72, 35, 70, 84, 87, 0, 84, 0, 70, 87],
  ['lynn', 'Chris Lynn', 'Australia', 'Golden Era', 'Batsman', 'Top Order', 'None', 'RHB', 'Slow left-arm orthodox', 'Chris_Lynn', '2017-18 Prime • Lynnsanity Powerplay Sixes', 42, 1329, 145, 34, 0, 0, 86, 90, 70, 48, 0, 0, 84, 0, 72, 87],
  ['coult_nile', 'Nathan Coulter-Nile', 'Australia', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Nathan_Coulter-Nile', '2017/2020 Prime • 3/29 Qualifier & WC 92 Hit', 39, 82, 118, 12, 48, 7.75, 44, 14, 34, 58, 87, 0, 82, 0, 64, 85],
  ['harris_r', 'Ryan Harris', 'Australia', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Ryan_Harris_(cricketer)', '2009-12 Prime • 2009 Title Winner Seam', 37, 117, 110, 13, 45, 7.56, 39, 12, 30, 50, 88, 0, 82, 0, 70, 85],
  ['bollinger', 'Doug Bollinger', 'Australia', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast-medium', 'Doug_Bollinger', '2010-11 Prime • 2x CSK Title Strike Bowler', 27, 21, 95, 7, 37, 7.21, 16, 5, 8, 20, 89, 0, 78, 0, 64, 87],
  ['tait', 'Shaun Tait', 'Australia', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Shaun_Tait', '2010-11 Prime • 157kph Wild Thing', 21, 23, 95, 8, 23, 8.1, 14, 4, 8, 16, 88, 0, 76, 0, 58, 85],
  ['david_t', 'Tim David', 'Australia', 'Modern Star', 'Batsman', 'Lower Order', 'None', 'RHB', 'Right-arm offbreak', 'Tim_David', '2022-26 Prime • 178 SR Finishing Giant', 66, 1151, 178.4, 32.89, 0, 0, 88, 46, 84, 95, 0, 0, 88, 0, 64, 90],
  ['fraser_m', 'Jake Fraser-McGurk', 'Australia', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'Legbreak', 'Jake_Fraser-McGurk', '2024 Prime • 234 SR Teenage Tornado', 15, 385, 201.6, 25.67, 0, 0, 87, 92, 68, 48, 0, 0, 88, 0, 60, 91],
  ['inglis', 'Josh Inglis', 'Australia', 'Modern Star', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Josh_Inglis', '2025-26 Prime • 173 SR Aggressive Keeper-Bat', 17, 544, 173.2, 38.86, 0, 0, 85, 88, 80, 62, 0, 0, 86, 89, 72, 86],
  ['spencer_j', 'Spencer Johnson', 'Australia', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast', 'Spencer_Johnson_(cricketer)', '2024 Prime • 148kph Left-Arm Death Pace', 12, 6, 100, 6, 7, 10.33, 12, 4, 8, 15, 81, 0, 78, 0, 58, 79],
  ['taylor_r', 'Ross Taylor', 'New Zealand', 'Legend', 'Batsman', 'Middle Order', 'None', 'RHB', 'Right-arm offbreak', 'Ross_Taylor', '2008-10 Prime • Slog-Sweep Powerhouse', 55, 1017, 132, 26, 0, 0, 83, 74, 85, 72, 0, 0, 85, 0, 82, 83],
  ['vettori', 'Daniel Vettori', 'New Zealand', 'Legend', 'All-Rounder', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Daniel_Vettori', '2011-12 Prime • 6.78 Econ Captain', 34, 121, 108, 15, 28, 6.78, 42, 16, 36, 52, 0, 90, 82, 0, 92, 86],
  ['styris', 'Scott Styris', 'New Zealand', 'Legend', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium', 'Scott_Styris', '2009 Prime • 2009 Title Winning All-Rounder', 12, 131, 120, 22, 8, 7.6, 68, 52, 72, 66, 72, 0, 80, 0, 74, 77],
  ['guptill', 'Martin Guptill', 'New Zealand', 'Golden Era', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm offbreak', 'Martin_Guptill', '2016-18 Prime • T20I Sixes Record Opener', 13, 270, 138, 23, 0, 0, 82, 86, 66, 44, 0, 0, 92, 0, 68, 81],
  ['munro', 'Colin Munro', 'New Zealand', 'Golden Era', 'Batsman', 'Top Order', 'Pace', 'LHB', 'Right-arm medium', 'Colin_Munro', '2018-19 Prime • 3x T20I Centurion', 13, 177, 132, 18, 0, 8.5, 81, 85, 68, 48, 30, 0, 84, 0, 66, 80],
  ['phillips', 'Glenn Phillips', 'New Zealand', 'Modern Star', 'Wicketkeeper', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Glenn_Phillips_(cricketer)', '2022-24 Prime • Superman Fielder & Power', 14, 132, 122.2, 12, 2, 7.5, 84, 65, 86, 86, 0, 60, 98, 82, 70, 87],
  ['anderson_c', 'Corey Anderson', 'New Zealand', 'Golden Era', 'All-Rounder', 'Middle Order', 'Pace', 'LHB', 'Left-arm medium-fast', 'Corey_Anderson_(cricketer)', '2014 Prime • 95* off 44 Balls Playoff Miracle', 30, 538, 136, 25, 11, 9, 78, 55, 80, 82, 72, 0, 82, 0, 66, 84],
  ['neesh', 'Jimmy Neesham', 'New Zealand', 'Modern Star', 'All-Rounder', 'Lower Order', 'Pace', 'LHB', 'Right-arm medium-fast', 'James_Neesham', '2021 Prime • Clutch Death Bowling & Finishes', 14, 92, 128, 18, 8, 8.8, 70, 42, 70, 78, 75, 0, 84, 0, 66, 78],
  ['roy', 'Jason Roy', 'England', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'None', 'Jason_Roy', '2018/2023 Prime • 152 SR Powerplay Punisher', 21, 614, 146, 31, 0, 0, 85, 89, 68, 45, 0, 0, 86, 0, 66, 84],
  ['hales', 'Alex Hales', 'England', 'Golden Era', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm medium', 'Alex_Hales', '2018-22 Prime • 148 SR T20 World Cup Hero', 6, 148, 132, 25, 0, 0, 83, 87, 68, 46, 0, 0, 82, 0, 64, 82],
  ['jacks', 'Will Jacks', 'England', 'Modern Star', 'All-Rounder', 'Top Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Will_Jacks', '2024-26 Prime • 41-Ball Ton & Offbreak All-Round', 28, 602, 159.3, 27.4, 10, 9.86, 86, 88, 82, 68, 0, 65, 87, 0, 66, 89],
  ['ali_rashid', 'Adil Rashid', 'England', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Adil_Rashid', '2021-24 Prime • World No.1 T20I Leg-Spinner', 3, 18, 95, 9, 2, 8.2, 24, 8, 16, 30, 0, 90, 78, 0, 68, 85],
  ['jordan', 'Chris Jordan', 'England', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Chris_Jordan_(cricketer)', '2016-21 Prime • Bucket-Hands Slip & Death Yorkers', 34, 75, 118, 11, 30, 9.61, 32, 10, 22, 42, 82, 0, 94, 0, 68, 81],
  ['mills', 'Tymal Mills', 'England', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Left-arm fast', 'Tymal_Mills', '2017/2022 Prime • 145kph & Deceptive Slower', 10, 8, 60, 4, 11, 9.2, 10, 4, 6, 12, 80, 0, 74, 0, 58, 76],
  ['botha', 'Johan Botha', 'South Africa', 'Legend', 'All-Rounder', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Johan_Botha_(cricketer)', '2009-12 Prime • 6.92 Econ Tactical Offie', 34, 409, 120, 19, 25, 6.92, 56, 30, 54, 66, 0, 85, 84, 0, 82, 80],
  ['smith_g', 'Graeme Smith', 'South Africa', 'Legend', 'Batsman', 'Top Order', 'None', 'LHB', 'Right-arm offbreak', 'Graeme_Smith', '2008 Prime • 441 Runs Championship Partner', 29, 739, 116, 29, 0, 0, 81, 84, 70, 44, 0, 0, 82, 0, 92, 81],
  ['kemp', 'Justin Kemp', 'South Africa', 'Legend', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Justin_Kemp', '2010 Prime • Big-Hitting CSK Title All-Rounder', 5, 26, 118, 13, 3, 7.4, 64, 42, 66, 70, 68, 0, 78, 0, 64, 73],
  ['duminy', 'JP Duminy', 'South Africa', 'Golden Era', 'All-Rounder', 'Middle Order', 'Spin', 'LHB', 'Right-arm offbreak', 'JP_Duminy', '2014-15 Prime • 410 Runs & Handy Offies', 83, 2029, 130, 39.7, 23, 7.4, 84, 72, 87, 78, 0, 66, 86, 0, 82, 84],
  ['ntini', 'Makhaya Ntini', 'South Africa', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Makhaya_Ntini', '2008 Prime • Hat-Trick & Endless Energy', 9, 11, 70, 5.5, 7, 6.95, 12, 4, 8, 14, 84, 0, 78, 0, 64, 79],
  ['boucher', 'Mark Boucher', 'South Africa', 'Legend', 'Wicketkeeper', 'Lower Order', 'None', 'RHB', 'None', 'Mark_Boucher', '2008-10 Prime • Iron-Glove Finisher', 31, 394, 132, 26, 0, 0, 74, 45, 72, 82, 0, 0, 84, 94, 78, 80],
  ['mendis_a', 'Ajantha Mendis', 'Sri Lanka', 'Legend', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Carrom / Mystery', 'Ajantha_Mendis', '2008-10 Prime • Original Carrom Mystery', 10, 3, 50, 3, 8, 7.3, 10, 4, 6, 10, 0, 87, 74, 0, 60, 81],
  ['malinga_2', 'Nuwan Kulasekara', 'Sri Lanka', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Nuwan_Kulasekara', '2011-13 Prime • New-Ball Inswing', 6, 5, 70, 5, 5, 7.2, 22, 8, 14, 28, 82, 0, 78, 0, 66, 77],
  ['nabi', 'Mohammad Nabi', 'Afghanistan', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Mohammad_Nabi', '2019-24 Prime • Mr. President Economical Off-Spin', 24, 215, 144, 18, 15, 7.25, 66, 36, 65, 76, 0, 84, 84, 0, 84, 82],
  ['mujeeb', 'Mujeeb Ur Rahman', 'Afghanistan', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak / Carrom', 'Mujeeb_Ur_Rahman_(cricketer)', '2018 Prime • 17-Year-Old Powerplay Mystery', 20, 12, 85, 6, 20, 8.34, 12, 4, 8, 14, 0, 86, 76, 0, 58, 82],
  ['farooqi', 'Fazalhaq Farooqi', 'Afghanistan', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Left-arm fast-medium', 'Fazalhaq_Farooqi', '2024 Prime • T20 WC Joint-Highest Wickets', 12, 2, 50, 2, 6, 10.32, 10, 4, 6, 12, 84, 0, 76, 0, 58, 81],
  ['raza', 'Sikandar Raza', 'Zimbabwe', 'Modern Star', 'All-Rounder', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Sikandar_Raza', '2023-24 Prime • Clutch Chase & Mystery Spin', 9, 182, 138, 26, 3, 8.2, 76, 56, 78, 76, 0, 76, 86, 0, 82, 82],
  ['flower_f', 'Rassie van der Dussen', 'South Africa', 'Modern Star', 'Batsman', 'Middle Order', 'None', 'RHB', 'Legbreak', 'Rassie_van_der_Dussen', '2022-24 Prime • Classical Middle-Order Anchor', 3, 22, 105, 11, 0, 0, 80, 74, 82, 60, 0, 0, 84, 0, 72, 77],
  ['ten_does', 'Ryan ten Doeschate', 'Netherlands', 'Golden Era', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Ryan_ten_Doeschate', '2011-14 Prime • 2x KKR Title & Electric Field', 29, 326, 140, 24, 2, 7.8, 74, 52, 76, 76, 62, 0, 92, 0, 78, 80],
  ['bopara', 'Ravi Bopara', 'England', 'Golden Era', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium', 'Ravi_Bopara', '2009-15 Prime • Smart Cutters & Anchor', 24, 531, 120, 29, 11, 8, 72, 62, 74, 66, 68, 0, 80, 0, 70, 75],
  ['collingwood', 'Paul Collingwood', 'England', 'Legend', 'All-Rounder', 'Middle Order', 'Pace', 'RHB', 'Right-arm medium', 'Paul_Collingwood', '2010 Prime • T20 WC Winning Captain', 8, 203, 134, 40, 5, 7.5, 75, 58, 78, 72, 68, 0, 95, 0, 90, 81],
  ['sammy', 'Darren Sammy', 'West Indies', 'Golden Era', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Daren_Sammy', '2013-14 Prime • 2x T20 WC Winning Captain', 22, 295, 134, 21, 11, 8.4, 66, 36, 64, 78, 74, 0, 84, 0, 93, 81],
  ['simmons_2', 'Carlos Brathwaite', 'West Indies', 'Golden Era', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Carlos_Brathwaite', '2016 Prime • Remember the Name 4 Sixes', 16, 181, 165, 18, 13, 8.8, 68, 30, 64, 84, 78, 0, 84, 0, 76, 83],
  ['vaibhav_s', 'Vaibhav Suryavanshi', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'LHB', 'Slow left-arm orthodox', 'Vaibhav_Suryavanshi', '2025-26 Prime • 2026 Orange Cap & MVP (230 SR)', 23, 1028, 229.5, 44.7, 0, 0, 91, 95, 76, 54, 0, 0, 88, 0, 66, 94],
  ['priyansh', 'Priyansh Arya', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'LHB', 'Right-arm offbreak', 'Priyansh_Arya', '2025-26 Prime • 39-Ball Ton Powerplay Blitz', 31, 909, 193.4, 29.32, 0, 0, 86, 90, 72, 48, 0, 0, 85, 0, 62, 88],
  ['digvesh', 'Digvesh Rathi', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Digvesh_Rathi', '2025-26 Prime • Fearless Mystery Googly Star', 23, 12, 90, 8, 19, 9.08, 14, 5, 8, 18, 0, 84, 80, 0, 60, 83],
  ['vipraj', 'Vipraj Nigam', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Spin', 'RHB', 'Legbreak googly', 'Vipraj_Nigam', '2025-26 Prime • Wrist-Spin & Counter-Attack Hit', 19, 120, 155, 20, 13, 9.77, 56, 20, 48, 72, 0, 80, 82, 0, 60, 81],
  ['bethell', 'Jacob Bethell', 'England', 'Modern Star', 'All-Rounder', 'Top Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Jacob_Bethell', '2025-26 Prime • Fearless Left-Hand England Prospect', 10, 162, 139.7, 23, 0, 8.5, 78, 80, 74, 56, 0, 58, 88, 0, 66, 80],
  ['badani_s', 'Shubman_Sub_Krunal', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'None', 'LHB', 'None', 'Rinku_Singh', 'SkipPlaceholder', 1, 1, 100, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
];

const EXTRA_INDIAN_PLAYERS = [
  ['agarkar', 'Ajit Agarkar', 'India', 'Legend', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Ajit_Agarkar', '2008-12 Prime • Fast Outswing & Lower Hits', 42, 179, 118, 14, 29, 8.8, 34, 12, 22, 44, 84, 0, 82, 0, 70, 81],
  ['chawla_r', 'Ramesh Powar', 'India', 'Legend', 'Bowler', 'Lower Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Ramesh_Powar', '2008-11 Prime • Flight & Loop Tactician', 27, 67, 105, 11, 13, 7.45, 22, 8, 14, 26, 0, 79, 72, 0, 64, 75],
  ['varun_a', 'Varun Aaron', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast', 'Varun_Aaron', '2014-19 Prime • 150kph Fireball Pace', 52, 50, 78, 7, 44, 8.9, 12, 4, 8, 14, 82, 0, 76, 0, 58, 79],
  ['tiwari_a', 'Anureet Singh', 'India', 'Golden Era', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Anureet_Singh', '2015 Prime • 15 Wickets KXIP Seam', 23, 37, 92, 9, 18, 8.9, 14, 5, 8, 16, 77, 0, 74, 0, 58, 74],
  ['jadeja_d', 'Dhruv Shorey', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'Right-arm offbreak', 'Dhruv_Shorey', 'Domestic Prime • Consistent Top-Order Bat', 2, 13, 100, 6.5, 0, 0, 70, 72, 65, 42, 0, 0, 78, 0, 62, 70],
  ['sutar', 'Manav Suthar', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Spin', 'LHB', 'Slow left-arm orthodox', 'Manav_Suthar', '2024 Prime • Young Left-Arm Spin Prospect', 5, 1, 50, 1, 2, 11.75, 24, 8, 16, 30, 0, 77, 78, 0, 60, 73],
  ['raghuvanshi', 'Angkrish Raghuvanshi', 'India', 'Modern Star', 'Batsman', 'Top Order', 'None', 'RHB', 'Slow left-arm orthodox', 'Angkrish_Raghuvanshi', '2024 Prime • 155 SR Fearless Stroke-Maker', 34, 878, 146.3, 33.77, 0, 0, 80, 83, 74, 50, 0, 0, 84, 0, 60, 81],
  ['rizvi', 'Sameer Rizvi', 'India', 'Modern Star', 'Batsman', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Sameer_Rizvi', '2024 Prime • First-Ball Six vs Rashid Khan', 26, 424, 144.7, 30.29, 0, 0, 74, 52, 76, 78, 0, 22, 82, 0, 60, 76],
  ['deshmukh', 'Kedar Devdhar', 'India', 'Golden Era', 'Wicketkeeper', 'Top Order', 'None', 'RHB', 'None', 'Kedar_Devdhar', 'Domestic T20 Prime • Explosive Opener-WK', 1, 0, 0, 0, 0, 0, 70, 72, 62, 44, 0, 0, 76, 81, 60, 70],
  ['singh_g', 'Gurkeerat Singh Mann', 'India', 'Golden Era', 'All-Rounder', 'Middle Order', 'Spin', 'RHB', 'Right-arm offbreak', 'Gurkeerat_Singh', '2015-19 Prime • Aggressive 50s & Offies', 41, 511, 124, 21, 5, 7.9, 73, 56, 75, 68, 0, 48, 86, 65, 64, 74],
  ['saxena_r', 'Rishi Dhawan', 'India', 'Golden Era', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium-fast', 'Rishi_Dhawan', '2014/2022 Prime • Swing & Lower-Order Runs', 39, 210, 114, 17.5, 25, 8.1, 56, 26, 52, 68, 79, 0, 80, 0, 72, 77],
  ['ramandeep', 'Ramandeep Singh', 'India', 'Modern Star', 'All-Rounder', 'Lower Order', 'Pace', 'RHB', 'Right-arm medium', 'Ramandeep_Singh_(cricketer)', '2024 KKR Prime • 185 SR Finisher & Acrobatic Fielder', 30, 340, 182.5, 24.0, 11, 8.9, 80, 52, 74, 86, 66, 0, 92, 0, 64, 85],
  ['khan_m', 'Mohsin Khan', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'LHB', 'Left-arm fast-medium', 'Mohsin_Khan_(Indian_cricketer)', '2022 Prime • 5.96 Econ Left-Arm Bounce', 31, 25, 85, 8, 38, 8.41, 14, 5, 8, 18, 86, 0, 78, 0, 60, 85],
  ['thampi', 'Basil Thampi', 'India', 'Modern Star', 'Bowler', 'Lower Order', 'Pace', 'RHB', 'Right-arm fast-medium', 'Basil_Thampi', '2017 Prime • Emerging Player Yorkers', 25, 32, 95, 8, 22, 9.6, 14, 5, 8, 16, 79, 0, 76, 0, 58, 77]
];

function clampRating(min, max, val) {
  return Math.max(min, Math.min(max, val));
}

function computeBowlingStrikeRate({ matches = 0, wickets = 0, bowlingType = 'None', role = '', bowlSkill = 0, bowlingAvg = 0, economy = 0 }) {
  const wkts = Number(wickets || 0);
  const mats = Number(matches || 0);
  const econ = Number(economy || 0);
  if (bowlingType === 'None' || wkts <= 0) return 0;

  const bAvg = Number(bowlingAvg || 0);
  if (bAvg > 0 && econ > 0) {
    return Math.round(clampRating(11.5, 60.0, (bAvg * 6) / econ) * 10) / 10;
  }

  if (mats <= 0) return 0;
  // Specialist bowlers average ~3.7 overs/match; all-rounders scale down by bowling workload
  let estBallsPerMatch = 22.2; // Specialist bowlers average ~3.7 overs/match; all-rounders scale down by bowling workload
  if (role !== 'Bowler') {
    if (bowlSkill >= 90) estBallsPerMatch = 21.6;
    else if (bowlSkill >= 74) estBallsPerMatch = 18.0;
    else if (bowlSkill >= 60) estBallsPerMatch = 15.0;
    else estBallsPerMatch = 10.0;
  }
  return Math.round(clampRating(11.5, 60.0, (estBallsPerMatch * mats) / wkts) * 10) / 10;
}

function getSuperstarBonus(rawSkill, matches = 60) {
  if (matches < 40) return rawSkill >= 94 ? 1 : 0;
  if (rawSkill >= 95) return 4;
  if (rawSkill >= 91) return 3;
  if (rawSkill >= 87) return 1;
  return 0;
}

function adjustSkillWithBowlingStats(curatedSkill, { economy = 0, bowlingStrikeRate = 0, wickets = 0, matches = 0, bowlingType = 'None', role = '' }) {
  if (curatedSkill <= 0) return 0;
  if (wickets < 8 || economy <= 0 || bowlingStrikeRate <= 0) {
    if (role === 'Bowler') return Math.min(curatedSkill, 66);
    if (role === 'All-Rounder' && curatedSkill >= 65) return Math.min(64, Math.max(62, curatedSkill - 3));
    return curatedSkill >= 60 ? Math.min(curatedSkill, 58) : curatedSkill;
  }

  // Pace has ~0.5 higher natural IPL par economy than Spin
  const econPivot = bowlingType === 'Spin' ? 6.60 : 6.80;
  const econSlope = bowlingType === 'Spin' ? 9.6 : 8.6;
  const econScore = clampRating(36, 97, Math.round(97 - Math.max(0, economy - econPivot) * econSlope));
  const bsrScore = clampRating(35, 97, Math.round(97 - Math.max(0, bowlingStrikeRate - 15.6) * 2.2));
  const statBase = econScore * 0.50 + bsrScore * 0.50;

  // Proven career wicket volume + small-sample guard
  let volAdj = 0;
  if (wickets >= 180) volAdj = 5;
  else if (wickets >= 140) volAdj = 4;
  else if (wickets >= 100) volAdj = 3;
  else if (wickets >= 70) volAdj = 2;
  else if (wickets >= 50) volAdj = 1;
  else if (wickets >= 35) volAdj = -1;
  else if (wickets >= 20) volAdj = -4;
  else volAdj = -7;

  if (matches < 20) volAdj -= 6;
  else if (matches < 28) volAdj -= 4;
  else if (matches < 38) volAdj -= 2;

  const superstarBonus = getSuperstarBonus(curatedSkill, matches);
  const statDriven = statBase + volAdj + superstarBonus;
  const statWeight = 0.90;
  let adjusted = clampRating(25, 99, Math.round(curatedSkill * (1 - statWeight) + statDriven * statWeight));

  // International bowling floors for genuine T20I/ODI all-rounders whose IPL bowling samples are smaller (e.g. Impact Sub)
  if (role === 'All-Rounder' && curatedSkill >= 65 && wickets < 35) {
    return Math.max(62, Math.min(curatedSkill - 3, adjusted + 10));
  }
  // Prevent part-timers with lucky small bowling samples from surging above their role
  if (role !== 'Bowler' && curatedSkill < 68 && wickets < 35) {
    adjusted = Math.min(adjusted, curatedSkill + 3);
  }
  // Small-sample ceiling so sub-35 match bowlers cannot sit in elite 90+ tier
  if (matches < 20 || wickets < 20) adjusted = Math.min(adjusted, 79);
  else if (matches < 25 || wickets < 25) adjusted = Math.min(adjusted, 82);
  else if (matches < 35 && wickets < 50) adjusted = Math.min(adjusted, 88);

  return adjusted;
}

function computeBattingExperienceBonus(matches = 0, average = 0, strikeRate = 0) {
  if (matches >= 100 && (average >= 30 || strikeRate >= 135)) return 3;
  if (matches >= 70 && (average >= 28 || strikeRate >= 132)) return 2;
  if (matches >= 45 && (average >= 26 || strikeRate >= 130)) return 1;
  return 0;
}

function computeBowlingExperienceBonus(matches = 0, economy = 0, bowlingStrikeRate = 0) {
  if (matches >= 100 && ((economy > 0 && economy <= 8.0) || (bowlingStrikeRate > 0 && bowlingStrikeRate <= 21))) return 3;
  if (matches >= 70 && ((economy > 0 && economy <= 8.2) || (bowlingStrikeRate > 0 && bowlingStrikeRate <= 22.5))) return 2;
  if (matches >= 45 && ((economy > 0 && economy <= 8.4) || (bowlingStrikeRate > 0 && bowlingStrikeRate <= 24))) return 1;
  return 0;
}

function adjustBattingRatingsWithStats({
  rawBatting,
  rawTopOrder,
  rawMiddleOrder,
  rawLowerOrder,
  matches = 0,
  runs = 0,
  strikeRate = 0,
  average = 0,
  role = ''
}) {
  if (role === 'Bowler' || rawBatting < 55) {
    return {
      batting: rawBatting,
      topOrder: rawTopOrder,
      middleOrder: rawMiddleOrder,
      lowerOrder: rawLowerOrder
    };
  }

  if (matches <= 0 || runs < 150 || strikeRate <= 0 || average <= 0) {
    const capped = Math.min(rawBatting, 62);
    const delta = capped - rawBatting;
    const shiftDown = (val) => (val >= 52 ? clampRating(25, 99, val + delta) : val);
    return {
      batting: capped,
      topOrder: shiftDown(rawTopOrder),
      middleOrder: shiftDown(rawMiddleOrder),
      lowerOrder: shiftDown(rawLowerOrder)
    };
  }

  const srScore = clampRating(36, 96, Math.round(78 + (strikeRate - 130) * 0.48));
  const avgScore = clampRating(36, 96, Math.round(80 + (average - 28.0) * 1.05));
  const statBase = srScore * 0.50 + avgScore * 0.50;

  let volAdj = 0;
  if (runs >= 5000) volAdj = 5;
  else if (runs >= 3200) volAdj = 4;
  else if (runs >= 2000) volAdj = 3;
  else if (runs >= 1350) volAdj = 1;
  else if (runs >= 900) volAdj = -1;
  else if (runs >= 500) volAdj = -4;
  else volAdj = -7;

  if (matches < 20) volAdj -= 6;
  else if (matches < 28) volAdj -= 4;
  else if (matches < 36) volAdj -= 2;

  const superstarBonus = getSuperstarBonus(rawBatting, matches);
  const expBonus = computeBattingExperienceBonus(matches, average, strikeRate);
  const statDriven = statBase + volAdj + superstarBonus + expBonus;
  const statWeight = 0.90;

  let batting = clampRating(30, 99, Math.round(rawBatting * (1 - statWeight) + statDriven * statWeight));
  // Guard tail/bowling all-rounders with very low runs/match (not-out avg bias) against fake boosts
  if (rawBatting < 65 || runs / Math.max(1, matches) < 12) {
    batting = Math.min(batting, rawBatting);
  }
  // Small-sample ceiling so 15-34 match players do not match proven legends
  if (matches < 20) batting = Math.min(batting, 80);
  else if (matches < 25) batting = Math.min(batting, 86);
  else if (matches < 35 && runs < 1200) batting = Math.min(batting, 88);

  const batDelta = batting - rawBatting;
  const shiftZone = (val) => (val >= 52 ? clampRating(25, 99, val + batDelta) : val);
  return {
    batting,
    topOrder: shiftZone(rawTopOrder),
    middleOrder: shiftZone(rawMiddleOrder),
    lowerOrder: shiftZone(rawLowerOrder)
  };
}

function computeBasePrice(overall) {
  if (overall >= 94) return 3500;
  if (overall >= 90) return 2500;
  if (overall >= 86) return 1600;
  if (overall >= 81) return 900;
  if (overall >= 75) return 500;
  return 300;
}

function expandPlayer(row) {
  const [
    id, name, country, era, role, battingPosition, bowlingType, battingStyle, bowlingStyle,
    wikiTitle, primeNote, iplMatches, iplRuns, iplStrikeRate, iplAverage, iplWickets, iplEconomy,
    rawBatting, rawTopOrder, rawMiddleOrder, rawLowerOrder, rawPaceBowling, rawSpinBowling, fielding,
    wicketkeeping, captaincy, rawImpact
  ] = row;

  const t20iOverride = T20I_STATS_OVERRIDES[id];
  const t20iMatches = Number(t20iOverride?.matches || 0);
  // Use T20I stats when player has >= 15 T20Is AND played more T20Is than IPL matches; otherwise use IPL stats
  const useT20I = Boolean(t20iOverride && t20iMatches >= 15 && t20iMatches > iplMatches);
  const statSource = useT20I ? 'T20I' : 'IPL';
  const matches = useT20I ? Number(t20iOverride.matches || 0) : iplMatches;
  const runs = useT20I ? Number(t20iOverride.runs || 0) : iplRuns;
  const strikeRate = useT20I ? Number(t20iOverride.strikeRate || 0) : iplStrikeRate;
  const average = useT20I ? Number(t20iOverride.average || 0) : iplAverage;
  const wickets = useT20I ? Number(t20iOverride.wickets || 0) : iplWickets;
  const economy = useT20I ? Number(t20iOverride.economy || 0) : iplEconomy;

  const { batting, topOrder, middleOrder, lowerOrder } = adjustBattingRatingsWithStats({
    rawBatting,
    rawTopOrder,
    rawMiddleOrder,
    rawLowerOrder,
    matches,
    runs,
    strikeRate,
    average,
    role
  });

  const rawBowlSkill = Math.max(rawPaceBowling, rawSpinBowling);
  const bowlingStrikeRate = (useT20I && Number(t20iOverride.bowlingStrikeRate || 0) > 0)
    ? Number(t20iOverride.bowlingStrikeRate)
    : computeBowlingStrikeRate({
        matches,
        wickets,
        bowlingType,
        role,
        bowlSkill: rawBowlSkill
      });

  const bowlExpBonus = computeBowlingExperienceBonus(matches, economy, bowlingStrikeRate);
  const paceBowling = bowlingType === 'Pace'
    ? clampRating(0, 99, adjustSkillWithBowlingStats(rawPaceBowling, { economy, bowlingStrikeRate, wickets, matches, bowlingType, role }) + (rawPaceBowling >= 60 ? bowlExpBonus : 0))
    : rawPaceBowling;
  const spinBowling = bowlingType === 'Spin'
    ? clampRating(0, 99, adjustSkillWithBowlingStats(rawSpinBowling, { economy, bowlingStrikeRate, wickets, matches, bowlingType, role }) + (rawSpinBowling >= 60 ? bowlExpBonus : 0))
    : rawSpinBowling;

  const bowlSkill = Math.max(paceBowling, spinBowling);
  let primarySkill = batting;
  if (role === 'Bowler') {
    primarySkill = bowlSkill;
  } else if (role === 'All-Rounder') {
    const maxSkill = Math.max(batting, bowlSkill);
    const minSkill = Math.min(batting, bowlSkill);
    primarySkill = Math.round(Math.max(maxSkill * 0.94, maxSkill * 0.68 + minSkill * 0.32));
  } else if (role === 'Wicketkeeper') {
    primarySkill = Math.round(batting * 0.78 + wicketkeeping * 0.22);
  }

  // Anchor impact to stat-calibrated skill + small proven clutch edge so weak stats cannot mask high OVR
  let rawBaseline = rawBatting;
  if (role === 'Bowler') rawBaseline = rawBowlSkill;
  else if (role === 'All-Rounder') {
    const rawMax = Math.max(rawBatting, rawBowlSkill);
    const rawMin = Math.min(rawBatting, rawBowlSkill);
    rawBaseline = Math.round(Math.max(rawMax * 0.94, rawMax * 0.68 + rawMin * 0.32));
  } else if (role === 'Wicketkeeper') {
    rawBaseline = Math.round(rawBatting * 0.84 + wicketkeeping * 0.16);
  }
  const hasProvenSample = matches >= 35 && (
    role === 'Bowler' ? wickets >= 40
      : role === 'All-Rounder' ? (runs >= 700 || wickets >= 35)
        : runs >= 900
  );
  const rawClutchDelta = clampRating(-3, 4, rawImpact - rawBaseline);
  const clutchEdge = hasProvenSample ? rawClutchDelta : Math.min(1, rawClutchDelta);

  let statImpactEdge = 0;
  if (role === 'Bowler' && wickets >= 20 && bowlingStrikeRate > 0) {
    if (bowlingStrikeRate <= 17.5 && economy <= 8.5) statImpactEdge += 2;
    else if (bowlingStrikeRate <= 19.8 && economy <= 8.8) statImpactEdge += 1;
    else if (bowlingStrikeRate >= 28.0 || economy >= 9.3) statImpactEdge -= 2;
  } else if (role === 'All-Rounder') {
    const genuineDualThreat = runs >= 900 && average >= 22 && wickets >= 50 && economy <= 9.2 && bowlingStrikeRate <= 29;
    if (genuineDualThreat) statImpactEdge += 3;
    else if (wickets < 20 && runs < 600) statImpactEdge -= 2;
  } else if (role !== 'Bowler' && runs >= 800 && average > 0 && strikeRate > 0) {
    if (average >= 38 && strikeRate >= 145) statImpactEdge += 2;
    else if (average < 25 && strikeRate < 130) statImpactEdge -= 2;
  }

  let impact = clampRating(35, 99, Math.round(primarySkill + clutchEdge + statImpactEdge));
  if (matches < 20) impact = Math.min(impact, 80);
  else if (matches < 25) impact = Math.min(impact, 86);

  let overall = Math.min(
    99,
    Math.round(primarySkill * 0.65 + impact * 0.23 + fielding * 0.07 + captaincy * 0.05)
  );
  if (matches < 20) overall = Math.min(overall, 80);
  else if (matches < 25) overall = Math.min(overall, 86);
  else if (matches < 35 && runs < 1200 && wickets < 50) overall = Math.min(overall, 89);

  const basePrice = computeBasePrice(overall);

  return {
    id,
    name,
    country,
    isOverseas: country !== 'India',
    era,
    role,
    battingPosition,
    bowlingType,
    battingStyle,
    bowlingStyle,
    wikiTitle,
    primeNote,
    statSource,
    stats: { matches, runs, strikeRate, average, wickets, economy, bowlingStrikeRate },
    ratings: {
      overall,
      batting,
      topOrder,
      middleOrder,
      lowerOrder,
      paceBowling,
      spinBowling,
      fielding,
      wicketkeeping,
      captaincy,
      impact
    },
    basePrice
  };
}

const EXPANDED_POOL = (() => {
  const seenIds = new Set();
  const seenNames = new Set();
  const out = [];
  for (const row of [...RAW_PLAYERS, ...EXTRA_INDIAN_PLAYERS]) {
    if (row[10] === 'SkipPlaceholder') continue;
    const idKey = String(row[0] || '');
    const nameKey = String(row[1] || '').trim().toLowerCase();
    const countryKey = String(row[2] || '').trim().toLowerCase();
    // Strictly exclude Pakistani players
    if (countryKey === 'pakistan') continue;
    const t20iMatches = Number(T20I_STATS_OVERRIDES[idKey]?.matches || 0);
    const iplMatches = Number(row[11] || 0);
    // Include if >= 15 T20I matches OR >= 15 IPL matches
    if (t20iMatches < 15 && iplMatches < 15) continue;
    if (!idKey || seenIds.has(idKey) || seenNames.has(nameKey)) continue;
    seenIds.add(idKey);
    seenNames.add(nameKey);
    out.push(expandPlayer(row));
  }
  return out;
})();

// Full qualifying non-Pakistani pool (no artificial 160-player cap)
const ALL_PLAYERS = [...EXPANDED_POOL].sort((a, b) => b.ratings.overall - a.ratings.overall);

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getLotSizeForTeamCount(teamCount) {
  const table = { 2: 40, 3: 60, 4: 72, 5: 82, 6: 92, 7: 100, 8: 115, 9: 132, 10: 150 };
  return table[Math.min(10, Math.max(2, Number(teamCount) || 2))] || 40;
}

function buildGameAuctionPool(sampleSize = 100, options = {}) {
  const indianPlayers = shuffle(ALL_PLAYERS.filter((p) => !p.isOverseas));
  const overseasPlayers = shuffle(ALL_PLAYERS.filter((p) => p.isOverseas));

  const teamCount = Math.max(0, Number(options.teamCount) || 0);
  const maxSquadSize = Math.max(1, Number(options.maxSquadSize) || 12);
  const maxOverseas = Math.max(0, Number(options.maxOverseas) ?? 4);
  const minIndianPerTeam = Math.max(1, maxSquadSize - maxOverseas);
  const minIndianRequired = teamCount > 0 ? teamCount * minIndianPerTeam : 0;
  const safeIndianFloor = teamCount > 0 ? minIndianRequired + Math.max(4, teamCount) : 0;
  const minOverseasChoices = teamCount > 0 ? teamCount * maxOverseas : 0;

  let targetIndian = Math.max(Math.round(sampleSize * 0.65), safeIndianFloor);
  targetIndian = Math.min(indianPlayers.length, targetIndian);

  let targetOverseas = Math.max(0, sampleSize - targetIndian);
  if (teamCount > 0 && targetOverseas < minOverseasChoices) {
    targetOverseas = minOverseasChoices;
  }
  targetOverseas = Math.min(overseasPlayers.length, targetOverseas);

  // Hard invariant: never let overseas count crowd out the minimum Indian slots required to finish.
  if (teamCount > 0 && targetIndian < minIndianRequired) {
    targetIndian = Math.min(indianPlayers.length, minIndianRequired);
  }

  const selected = [
    ...indianPlayers.slice(0, targetIndian),
    ...overseasPlayers.slice(0, targetOverseas)
  ].map((p) => ({
    ...p,
    stats: { ...p.stats },
    ratings: { ...p.ratings },
    scoutRefreshedAt: new Date().toISOString()
  }));

  const marquee = shuffle(selected.filter((p) => p.ratings.overall >= 90));
  const rest = shuffle(selected.filter((p) => p.ratings.overall < 90));

  const openers = marquee.slice(0, 3);
  const remaining = shuffle([...marquee.slice(3), ...rest]);
  return [...openers, ...remaining];
}

export {
  ALL_PLAYERS,
  EXPANDED_POOL as ALL_KNOWN_PLAYERS,
  buildGameAuctionPool,
  getLotSizeForTeamCount,
  computeBasePrice,
  computeBowlingStrikeRate
};
