// Small worked illustrations, independent of the game board and its assessment.
// Each line: experience ID, then one or more groups of chips. "+" and arrows are
// visible operators; @ marks a labelled diagram. Never derive these from answer keys.
const EXAMPLES = `
math-3-1-a|A|→|B;B|→|C;C|→|D
math-3-1-b|@person:Rohan|before|@person:Meera
math-3-2-a|@tower:2|→|@top:1|Top hides the lower cube
math-3-2-b|@triangle:Triangle|→|@triangle-side:Turned triangle|3 sides
math-3-3-a|324|=|300|+|20|+|4
math-3-3-b|5|+10|15|+10|25|+10|35
math-3-4-a|@home:Start|↑|↑|→|@flag:Gate
math-3-4-b|2:00|+20 min|2:20
math-3-5-a|@arrow-up:Up|quarter-turn|@arrow-right:Right
math-3-5-b|@mirror:0100010
math-3-6-a|10 ones|=|1 ten;10 tens|=|1 hundred
math-3-6-b|7|+3|10|×2|20
math-3-7-a|@beads:RBYRBY
math-3-7-b|2 hats|×|3 scarves|=|6 pairs
math-3-8-a|@frac:1/4|One of four equal parts
math-3-8-b|@frac:1/2|>|@frac:1/4|Same-sized wholes
math-3-9-a|46|=|40|+|6;64|=|60|+|4
math-3-9-b|12|+5|17|+5|22
math-3-10-a|4 guests|×|2 cups|=|8 cups
math-3-10-b|@box:Wrap gift|→|@star:Add ribbon
math-3-11-a|@drop:3 L + 0 L|→|@drop:1 L + 2 L|Total stays 3 L
math-3-11-b|2 kg|+|2 kg|=|4 kg
math-3-12-a|₹5|+|₹5|=|₹10
math-3-12-b|₹20|−7|₹13|+3|₹16
math-3-13-a|3:55|+5 min|4:00
math-3-13-b|Breakfast|→|@school:School|→|@moon:Bedtime
math-3-14-a|@bar:Mangoes:3:5|@bar:Guavas:5:5
math-3-14-b|Snack|→|Banana|→|₹8
math-4-1-a|@net:cube|→|@cube:Cube
math-4-1-b|@tower:3|→|@top:1|View from above
math-4-2-a|@arrow-up:Up|turn|@arrow-right:Right;@arrow-right:Right|mirror|@arrow-left:Left
math-4-2-b|Shelf 1: no|Shelf 2: possible|Shelf 3: possible
math-4-3-a|3|+3|6|−2|4|+3|7
math-4-3-b|@beads:RBRBRB|○ □ △ ○ □ △
math-4-4-a|1,234|last digit 4|Even
math-4-4-b|5,203|=|5,000|+|200|+|3
math-4-5-a|@frac:1/2|=|@frac:2/4
math-4-5-b|40 cm|+|30 cm|=|70 cm
math-4-6-a|4 steps|×2 m|8 m
math-4-6-b|1 m|+|20 cm|=|120 cm
math-4-7-a|@beads:BBB|Each = 2 bottles|6 bottles
math-4-7-b|@home:Start|→|@flag:Stop 1|→|@flag:Stop 2
math-4-8-a|4 L + 0 L|→|1 L + 3 L|Total 4 L
math-4-8-b|3 kg|+|2 kg|=|5 kg
math-4-9-a|@array:4x3|4 × 3 = 12
math-4-9-b|@array:4x5|4 × 5 = 20
math-4-10-a|@bar:Birds:4:7|@bar:Deer:7:7
math-4-10-b|@eye:Seen near water|→|@search:Check habitat clue
math-4-11-a|@mirror:0100010
math-4-11-b|@heart:Heart|@mirror:1100011
math-4-12-a|Mon|→|Tue|→|Wed|→|Thu
math-4-12-b|50 min|+|25 min|=|1 h 15 min
math-4-13-a|@arrow-up:North|clockwise ¼ turn|@arrow-right:East
math-4-13-b|9:10 departure|→|9:40 arrival|30 min
math-4-14-a|@beads:BB|Each = 5 books|10 books
math-4-14-b|Mon: 4|+|Tue: 7|=|11
math-5-1-a|3,486|last digit 6|Even
math-5-1-b|@flag:A first|→|B before C|→|A, B, C
math-5-2-a|@frac:1/2|=|@frac:2/4
math-5-2-b|@frac:2/8|<|@frac:1/2
math-5-3-a|@arrow-up:North|clockwise|@arrow-right:East|anticlockwise|@arrow-up:North
math-5-3-b|@arrow-right:Right|90° clockwise|@arrow-down:Down
math-5-4-a|₹30|≤|₹50 budget|₹20 left
math-5-4-b|@flag:All stops|+|@shield:Safe path|+|@ruler:Distance limit
math-5-5-a|5 steps|×100 m|500 m
math-5-5-b|1 km|=|1,000 m;1,200 m|>|1,000 m
math-5-6-a|3 cans|×4 L|12 L
math-5-6-b|Milk|Mon: 3 L|Tue: 4 L|Total 7 L
math-5-7-a|2|+2|4|+3|7|+4|11
math-5-7-b|@tower:3|@tower:1|Front view: tallest visible
math-5-8-a|3 L jug full|→|@drop:Pour into 2 L jug|1 L remains
math-5-8-b|2 kg + 4 kg|=|3 kg + 3 kg
math-5-9-a|@array:2x6|=|@array:3x4
math-5-9-b|3 crates|×4 items|12 items
math-5-10-a|@arrow-up:Above water|mirror|@arrow-down:Below water
math-5-10-b|@mirror:1010101
math-5-11-a|@beads:RBRBRB|○ □ △ ○ □ △
math-5-11-b|@arrow-up:Up|90° clockwise|@arrow-right:Right;@arrow-up:Up|horizontal flip|@arrow-up:Up
math-5-12-a|1 min 5 s|=|65 s
math-5-12-b|10:45|+30 min|11:15
math-5-13-a|0|+1|1|+2|3|+3|6
math-5-13-b|1 + 5|2 + 4|3 + 3|All equal 6
math-5-14-a|@school:School|→|@flag:Park|→|@home:Home
math-5-14-b|@arrow-up:North|turn right|@arrow-right:East|turn right|@arrow-down:South
math-5-15-a|@apple:4 fruits|×3 symbols|12 fruits
math-5-15-b|@apple:1 symbol = 3 fruits|2 symbols|=|6 fruits
G3-U1-M1|@bread:Bread|→|Add filling|→|Serve
G3-U1-M2|@seed:Seed|→|@sprout:Seedling|→|@flower:Plant
G3-U1-M3|@robot:Start|↑|→|@flag:Finish
G3-U1-M4|Draw shape|→|Colour shape|→|@check:Fixed order
G3-U2-M1|@pencil:Pencils|→|By colour;@pencil:Pencils|→|By length
G3-U2-M2|@circle:Circle|@star:Star|@circle:Circle|@star:Star
G3-U2-M3|@bird:Wings: yes|@fish:Wings: no
G3-U2-M4|@book:Paper|→|Paper bin;@bottle:Glass|→|Glass bin
G3-U3-M1|@pencil:Pencil|→|Sharpen|→|Pointed pencil
G3-U3-M2|@sun:Brightness|→|Light sensor
G3-U3-M3|@switch:Button press|→|@robot:Jump
G3-U3-M4|@moon:Dark|→|Sensor reads|→|@lightbulb:Lamp on
G3-U4-M1|@lock:Password|→|Keep private
G3-U4-M2|@speaker:Plays a laugh|≠|Feels happy
G3-U4-M3|20 min read|+|20 min play|+|20 min rest|=|1 hour
G3-U4-M4|@leaf:Leaf picture|+|Clear label|→|Useful exhibit
G4-U1-M1|Repeat 4 times|→|@hand:Clap|@hand:Clap|@hand:Clap|@hand:Clap
G4-U1-M2|@rain:Rain|→|@umbrella:Carry umbrella;@sun:Dry|→|Usual plan
G4-U1-M3|Key press|+|On ground|→|@robot:Jump
G4-U1-M4|@car:Cars stop|→|@person:People cross
G4-U2-M1|@binary:011|0 × 4 + 1 × 2 + 1 × 1 = 3
G4-U2-M2|@pixels:101/010/101|A picture made of squares
G4-U2-M3|@bar:Pencils A:3:6|@bar:Pencils B:6:6
G4-U2-M4|@binary:101|→|@pixels:101
G4-U3-M1|@square:Four sides|@rect:Four sides|→|Same rule
G4-U3-M2|Labelled examples|→|@gear:Train|→|New test examples
G4-U3-M3|@eye:Unclear picture|→|Not sure|→|@search:More evidence
G4-U3-M4|@leaf:Many leaf shapes|→|@robot:Learn|→|Test new leaves
G4-U4-M1|@mail:School notice|→|@school:Check school source
G4-U4-M2|@speech:Friend's guess|≠|@book:Official timetable
G4-U4-M3|@mail:Unkind message|→|Do not forward|→|@shield:Ask for help
G4-U4-M4|@search:Check sender|→|Decide before sharing
G3-U1-M1-B|Cut fruit / pack cups|→|Pack basket|→|@flag:Leave
G3-U1-M2-B|@drop:Water setting|→|@sprout:Model plant growth
G3-U1-M3-B|A → B → C|or|A → C
G3-U1-M4-B|3|+2|5;8|+2|10
G3-U2-M1-B|Small|+|Blue|→|Small blue bag
G3-U2-M2-B|@arrow-up:Up|turn right|@arrow-right:Right
G3-U2-M3-B|Near window|+|Beside table|→|Matching seat
G3-U2-M4-B|3 people|×|2 snacks|=|6 snacks
G3-U3-M1-B|Power + closed switch|→|@lightbulb:On;Open switch|→|Off
G3-U3-M2-B|3 to 7|→|5 fits|9 outside
G3-U3-M3-B|(1, 1)|→|Move right 2|(3, 1)
G3-U3-M4-B|10 energy units|−3|7 units left
G3-U4-M1-B|@mail:Event time and venue|→|Keep venue, hide home details
G3-U4-M2-B|@egg:Delicate object|→|Gentle grip
G3-U4-M3-B|9:10|+25 min|9:35
G3-U4-M4-B|@box:Furniture|+|@route:Clear walkway|→|Good floor plan
G4-U1-M1-B|@star:★ ★ ★ ★|→|4 stars
G4-U1-M2-B|0 AND 1|=|0;1 AND 1|=|1
G4-U1-M3-B|@bell:Start signal|→|Actor A + Actor B
G4-U1-M4-B|9–10: Group A|→|10–11: Group B
G4-U2-M1-B|@binary:101|2 ones: even;@binary:111|3 ones: odd
G4-U2-M2-B|@arrow-up:Up|turn|@arrow-right:Right;@arrow-up:Up|flip left-right|@arrow-up:Up
G4-U2-M3-B|@bar:Group A:4:4|@bar:Group B:4:4
G4-U2-M4-B|@star:Star|=|01;@circle:Circle|=|10
G4-U3-M1-B|Small height + width|→|Small group;Large height + width|→|Large group
G4-U3-M2-B|@paw:Dog picture|→|Label: dog
G4-U3-M3-B|Brightness 3, 6, 9|cutoff 5|Keep 6 and 9
G4-U3-M4-B|Same test cards|→|@bar:Model A:3:5|@bar:Model B:4:5
G4-U4-M1-B|Forwarded message|→|Original post|→|Check claim
G4-U4-M2-B|@book:Last year's notice|≠|@book:Today's notice
G4-U4-M3-B|@mail:Message|→|Pause|→|@shield:Stop forwarding
G4-U4-M4-B|Loose items|+|Privacy|+|Clear instructions|→|@check:Check all risks
3-1|@person:Parent|→|@person:Child
3-2|2 toys|×₹10|₹20
3-3|@clock:April|→|May|→|June
3-4|@drop:Soil water|→|@sprout:Roots|→|@leaf:Leaves
3-5|@flower:Flower|→|@bug:Bee carries pollen|→|@flower:Flower
3-6|@fish:Fish|→|Water habitat
3-7|@drop:Tank|→|Pipe|→|Tap
3-8|@sprout:Grow|→|Harvest|→|Transport|→|Kitchen
3-9|@alert:Loose surface|→|@wrench:Repair or avoid
3-10|Glass: see through|Cloth: absorbs water
3-11|@pot:Clay|→|Shape|→|Stable pot
3-12|@bag:Loose stitch|→|Repair|→|@bag:Reuse
4-1|10 tokens|→|Share among needs
4-2|@school:Map symbol|→|Real school
4-3|@eye:Observe|→|Count|→|@pencil:Record
4-4|@sun:Sunlight|→|Solar panel|→|@switch:Electricity
4-5|Rice and wheat|→|Plant foods;Milk|→|Animal-source food
4-6|@drop:Same water|+|Different light|→|Compare growth
4-7|All cargo on one side|→|Tilt;Spread cargo evenly|→|More balanced
4-8|@book:Old paper|→|Pulp|→|New sheet
4-9|Steep ground|→|Plan gentle route;Flat ground|→|Different plan
4-10|Earth spins|→|@sun:Day side|Night side (away from Sun)
5-1-a|Supply|−|Use and losses|=|Reserve
5-1-b|@sun:Heat|→|@drop:Water evaporates|→|Water vapour
5-2-a|@flag:River point A|→|River point B|→|River point C
5-2-b|@eye:Observe litter|→|@pencil:Record|→|Plan clean-up
5-3-a|Mouth|→|Food pipe|→|Stomach|→|Intestines
5-3-b|12 portions|÷|4 people|=|3 each
5-4-a|@school:Gate|→|Classroom|→|Help desk
5-4-b|Plan|→|Prepare|→|Welcome everyone
5-5-a|@triangle:Motif|¼ turn|@triangle-side:Turned motif
5-5-b|Shared space|+|Fair labels|+|@person:All visitors
5-6-a|@flag:Heritage site A|→|Path|→|Heritage site B
5-6-b|@eye:Observe damage|→|Group needs|→|Plan repairs
5-7-a|5 energy units|+|3 units|=|8 units
5-7-b|@switch:Electricity|→|@lightbulb:Light + heat
5-8-a|Fibres|→|Thread|→|Woven cloth
5-8-b|@circle:Motif|@triangle:Motif|@circle:Motif|@triangle:Motif
5-9-a|@leaf:Monday: 2|@leaf:Tuesday: 3|@leaf:Wednesday: 4
5-9-b|@sun:Hot season|→|@rain:Rainy season|→|Changes in nature
5-10-a|@bag:Used bag|→|Reuse safely|→|Less waste
5-10-b|@eye:Survey|→|@grid:Map needs|→|Plan improvement
lab-town|@home:Home|→|@route:Road|→|@school:School
lab-farm|@sun:Light|+|@drop:Water|→|@sprout:Model growth
lab-wonder|Same settings|→|Change one factor|→|Compare results
lab-inventor|@gear:Clockwise gear|→|@gear:Anticlockwise gear
challenge-3-garden|Count plants|→|Share water|→|@sprout:Garden plan
challenge-3-library|@book:Book label|→|Shelf location|→|@flag:Find book
challenge-3-fair|@beads:RBRB|+|Count supplies|→|Fair plan
challenge-4-water|Measure use|→|Find waste|→|@drop:Save water
challenge-4-market|Order goods|→|Transport|→|Serve customers
challenge-4-habitat|@leaf:Food|+|@drop:Water|+|Shelter|→|Habitat
challenge-5-river|@eye:Evidence|+|@route:Route|+|Budget|→|Plan
challenge-5-energy|Measure use|→|Compare device plans|→|Choose
challenge-5-weave|@beads:RBYRBY|+|Material limit|→|Craft design
tech-5-ai-or-automatic|@clock:Timer follows rule|@robot:Model learns patterns
tech-5-human-robot|@robot:Displays smile|≠|Feels happy
tech-5-smart-helpers|@camera:Picture|→|Image tool;@mic:Sound|→|Speech tool
tech-5-teach-a-helper|Input|→|@gear:Model|→|Output|→|@check:Check
tech-5-data-snap|Numbers|Words|Pictures|Sound
tech-5-chart-corner|@bar:Red:2:4|@bar:Blue:4:4
tech-5-tidy-data|0 = known none|? = missing value
tech-5-survey-studio|@speech:Question|→|Collect answers|→|@grid:Chart
tech-5-pattern-robot|@beads:RBRB|→|Likely red|Check next item
tech-5-train-robot|Labelled cards|→|@robot:Train|→|Unseen cards: test
tech-5-word-counter|I like …|books, books, games|Likely: books
tech-5-fair-examples|Sunny photos + cloudy photos|→|@robot:Train|→|Test both
tech-5-private-by-design|@cloud:Weather app|Needs: location area|Not: password
tech-5-trail-tracker|@mail:Your copy|→|@copy:Friend's copy|→|Another copy
tech-5-check-the-claim|AI answer|→|@search:Reliable source|→|@check:Verify
tech-5-kind-ai|AI suggestion|→|@person:Human checks|→|Human decides
studio-3.1|@home:Start|↑|→|@flag:Finish
studio-3.2|@beads:BYBYBY|→|@beads:BRBRBR
studio-3.3|@moon:Low light|→|@gear:Rule|→|@lightbulb:On
studio-3.4|See unsafe message|→|Pause|→|Ask for help
studio-4.1|Repeat 3 times|→|If rain, change action
studio-4.2|@binary:110|→|@pixels:110
studio-4.3|Examples|→|@robot:Train|→|New test|→|Compare
studio-4.4|@search:Check date|+|Check original source|→|Verify claim
`.trim();
export const CONCEPT_EXAMPLES:Record<string,string[][]>={};
for(const line of EXAMPLES.split('\n')){
 const separator=line.indexOf('|');
 const id=line.slice(0,separator);
 if(separator<1||Object.hasOwn(CONCEPT_EXAMPLES,id))throw new Error('Invalid illustration: '+id);
 CONCEPT_EXAMPLES[id]=line.slice(separator+1).split(';').map(group=>group.split('|'));
}
