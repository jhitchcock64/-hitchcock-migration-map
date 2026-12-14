"""
"Did you know?" hooks for the front page and the story of the day (James, 2026-12-14: concept A of the site rethink,
https://claude.ai/artifact/QBxakKKUiwhwbTWPTDceLt).

Each hook is one or two short sentences about named ancestors, drawn from public data only, and kept close to its
source: a notable event (NOTABLE, kind 'event' or 'arrival', never 'story'), a military service (MILITARY summary),
or a battle (MILITARY stops tagged in battles.py). No family stories (they stay behind the family password), no one
born from 1926, no "most likely" hardened into a fact. James approves each one (approved=True) before it is published;
build_hooks.py publishes only approved hooks and fails if any hook breaks a rule.

  dict(id='slug', year=1609, pids=['@I...@', ...], text='...',
       basis=('notable', 'unique substring of the event text')
           | ('military', pid, 'substring of the war')
           | ('battle', 'battle name as in battles.py'),
       pic='photo' (the first person's portrait) | 'media slug' (a picture of this event, battle, ship or place),
       approved=False)   # True once James approves it (all 87 approved 2026-12-14)
"""

HOOKS = [
    dict(id='tuke-posts', year=1517, pids=['@I242568882630@'],
         text="Brian Tuke was made Governor of the King's Posts, the first master of England's royal post. He later "
              "sat for Hans Holbein.",
         basis=('notable', "Brian Tuke is made Governor of the King's Posts"), pic='photo', approved=True),
    dict(id='filmer-knighted', year=1603, pids=['@I242216133710@'],
         text='Edward Filmer was knighted by James I on the eve of his coronation.',
         basis=('notable', 'Edward Filmer is knighted by James I'), pic='photo', approved=True),
    dict(id='sea-venture', year=1609, pids=['@I242798835405@'],
         text='Thomas Godbey Sr. was aboard the Sea Venture when it was wrecked on Bermuda in a hurricane. The '
              'survivors built two small ships and sailed on to Jamestown in 1610.',
         basis=('notable', 'The Sea Venture, carrying Thomas Godbey Sr.'),
         pic='event-1609-the-sea-venture-carrying-thoma', approved=True),
    dict(id='mullins-first-winter', year=1621, pids=['@I240016598649@', '@I240016598449@'],
         text='William Mullins and his wife Alice died in the first winter at Plymouth, leaving their daughter '
              'Priscilla, who had come with her father on the Mayflower, the family\'s only survivor.',
         basis=('notable', 'William Mullins and his wife Alice die in the first winter'),
         pic='ship-mayflower', approved=True),
    dict(id='branch-1622', year=1622, pids=['@I242788443209@'],
         text='Christopher Branch and his wife Mary survived the Powhatan attack of 1622; they are on the 1624 list '
              'of the living in Virginia.',
         basis=('notable', 'Christopher Branch and his wife Mary survive'),
         pic='event-1622-christopher-branch-and-his-wife-mary-sur', approved=True),
    dict(id='sherman-pequot', year=1637, pids=['@I242779439726@'],
         text='Samuel Sherman Sr. sat on the Wethersfield committee that declared war on the Pequots.',
         basis=('military', '@I242779439726@', 'Pequot War'),
         pic='battle-attack-on-the-pequot-fort-at-mystic', approved=True),
    dict(id='brockett-nine-squares', year=1638, pids=['@I242779830429@'],
         text='John Brockett, a surveyor, laid out the original nine squares of New Haven.',
         basis=('notable', 'John Brockett, surveyor, lays out'),
         pic='event-1638-john-brockett-surveyor-lays-out-the-or', approved=True),
    dict(id='hitchcock-agreement', year=1639, pids=['@I240015598370@'],
         text="Matthias Hitchcock signed New Haven's Fundamental Agreement, the colony's founding constitution of "
              "self-government.",
         basis=('notable', "Matthias Hitchcock signs New Haven's Fundamental Agreement"),
         pic='place-new-haven-connecticut', approved=True),
    dict(id='welles-four-offices', year=1655, pids=['@I242580129689@'],
         text="Thomas Welles was elected governor of Connecticut Colony. He is the only person in the state's history "
              "to hold all four of its senior offices.",
         basis=('notable', 'Thomas Welles is elected governor'), pic='', approved=True),
    dict(id='leete-regicides', year=1661, pids=['@I242753742100@'],
         text='William Leete sheltered the regicide judges Edward Whalley and William Goffe at Guilford, delaying '
              "the King's pursuers until the judges escaped.",
         basis=('notable', 'William Leete, later governor of Connecticut, shelters'),
         pic='event-1661-william-leete-later-governor-of-connect', approved=True),
    dict(id='johnson-great-swamp', year=1675, pids=['@I242672350676@'],
         text='Capt. Isaac Johnson led his company in the Great Swamp Fight and was killed entering the Narragansett '
              'fort, 19 December 1675.',
         basis=('military', '@I242672350676@', "King Philip's War"), pic='battle-great-swamp-fight', approved=True),
    dict(id='simcock-speaker', year=1696, pids=['@I242215785057@'],
         text='John Simcock, a Quaker who came to Pennsylvania in 1682, was elected Speaker of the Pennsylvania '
              'Provincial Assembly.',
         basis=('notable', 'John Simcock, a Quaker who came to Pennsylvania'),
         pic='event-1696-john-simcock-a-quaker-who-came', approved=True),
    dict(id='muse-washington', year=1740, pids=['@I242215784450@'],
         text='George Muse Sr. sailed with Lawrence Washington on the Cartagena expedition, and in 1754 was lieutenant '
              'colonel under George Washington at Fort Necessity.',
         basis=('military', '@I242215784450@', "Jenkins' Ear"), pic='battle-siege-of-cartagena', approved=True),
    dict(id='williams-boonesborough', year=1775, pids=['@I242272662756@'],
         text='William Williams died after a Shawnee attack at Fort Boonesborough, Kentucky.',
         basis=('notable', 'William Williams dies after a Shawnee attack'),
         pic='event-1775-william-williams-dies-after-a-shawnee-at', approved=True),
    dict(id='eells-prisoner', year=1777, pids=['@I242086358497@'],
         text='Jeremiah Beard Eells, lieutenant of the Norwalk coast guard, was taken prisoner on the shore in March '
              '1777 and held on Long Island until January 1779.',
         basis=('military', '@I242086358497@', 'Revolution'), pic='', approved=True),
    dict(id='howell-germantown', year=1777, pids=['@I242213417444@'],
         text='Lewis Howell enlisted at Wheeling in 1776 and was wounded in the knee at Germantown.',
         basis=('military', '@I242213417444@', 'Revolution'), pic='battle-germantown', approved=True),
    dict(id='monmouth-six', year=1778,
         pids=['@I242086113939@', '@I242079816204@', '@I242228087110@', '@I242213416924@', '@I242788441117@',
               '@I242788690618@'],
         text='Six of the family\'s ancestors fought at the Battle of Monmouth, 28 June 1778.',
         basis=('battle', 'Battle of Monmouth'), pic='battle-monmouth', approved=True),
    dict(id='floyd-kaskaskia', year=1778, pids=['@I240022524290@'],
         text="Henry Bruce Floyd, past fifty, went as a lieutenant in Clark's Illinois Regiment to take Kaskaskia "
              "and Vincennes, by his sons' sworn account.",
         basis=('military', '@I240022524290@', 'Revolution'), pic='', approved=True),
    dict(id='burritt-pestiferous', year=1779, pids=['@I240015602549@'],
         text='Blackleach Burritt was imprisoned by the British, whose press called him that "most pestiferous rebel '
              'priest and preacher of sedition."',
         basis=('notable', 'Blackleach Burritt is imprisoned'), pic='', approved=True),
    dict(id='worthington-captivity', year=1781, pids=['@I242209901667@'],
         text="William Worthington was captured at Lochry's defeat on the Ohio, held as far away as the Montreal "
              "jail, broke out in 1782 and was home in Westmoreland County by 20 December.",
         basis=('military', '@I242209901667@', 'Revolution'), pic='photo', approved=True),
    dict(id='masterson-yorktown', year=1781, pids=['@I242788703578@'],
         text='Patrick Masterson was at the battle at Green Spring and the siege of Yorktown, then guarded the British '
              'prisoners at Winchester.',
         basis=('military', '@I242788703578@', 'Revolution'), pic='battle-siege-of-yorktown', approved=True),
    dict(id='speer-vincennes', year=1812, pids=['@I240016590578@'],
         text="After the Pigeon Roost massacre, John Speer Jr.'s company marched from Kentucky to Vincennes and met "
              "not a single Indian the whole way.",
         basis=('military', '@I240016590578@', 'War of 1812'), pic='', approved=True),
    dict(id='buck-uniform', year=1812, pids=['@I242611471046@'],
         text='William Calmes Buck, a militia lieutenant licensed to preach in 1812, is said to have preached his '
              'first sermon in uniform.',
         basis=('military', '@I242611471046@', 'War of 1812'), pic='photo', approved=True),
    dict(id='howell-cookstove', year=1835, pids=['@I242209897536@'],
         text='Perrin Cardwell Howell, a Methodist preacher, bought one of the first cookstoves owned in western '
              'Kentucky.',
         basis=('notable', 'Perrin Cardwell Howell, a Methodist preacher, buys'), pic='', approved=True),
    dict(id='speer-lincoln', year=1839, pids=['@I240016590471@'],
         text='John Grove Speer lost a lawsuit in which Abraham Lincoln was opposing counsel. The two were born on '
              'the very same day, and kept up a friendship for years.',
         basis=('notable', 'John Grove Speer loses a lawsuit'), pic='photo', approved=True),
    dict(id='monsees-wedding', year=1846, pids=['@I240014573258@', '@I240014573249@'],
         text='John Henry Monsees and Imogene MacClellan, German and Irish immigrants, married in a Lutheran church '
              'in New York City.',
         basis=('notable', 'John Henry Monsees and Imogene MacClellan'),
         pic='event-1846-john-henry-monsees-and-imogene', approved=True),
    dict(id='worthington-salt', year=1848, pids=['@I242209901667@'],
         text="William Worthington's remains were packed in salt and shipped up the river from Mississippi to "
              "Kentucky for burial.",
         basis=('notable', "William Worthington's remains are packed in salt"), pic='photo', approved=True),
    dict(id='howell-san-jose', year=1851, pids=['@I242213411128@'],
         text='James Howell, already 67, set out west for San Jose, California, where he spent the rest of his life.',
         basis=('notable', 'James Howell, already 67'),
         pic='event-1851-james-howell-already-67-sets-out-west', approved=True),
    dict(id='hard-102', year=1855, pids=['@I240016443118@'],
         text='Currence Hard Bostwick, a Revolutionary War widow, died at 102.',
         basis=('notable', 'Currence Hard Bostwick, a Revolutionary War widow'), pic='photo', approved=True),
    dict(id='askew-gaines-mill', year=1862, pids=['@I242611466570@'],
         text="Thomas J. Askew was wounded at Gaines' Mill, his right forearm broken by a ball, and was still with the "
              "army to be paroled at Appomattox.",
         basis=('military', '@I242611466570@', 'Civil War'), pic='battle-gaines-mill', approved=True),
    dict(id='hitchcock-register', year=1868, pids=['@I240014571694@'],
         text='Albert Demetrius Hitchcock founded The Franklin Register.',
         basis=('notable', 'Albert Demetrius Hitchcock founds The Franklin Register'), pic='photo', approved=True),
    dict(id='mehrle-saint-mihiel', year=1918, pids=['@I240014575248@'],
         text='Arthur John Mehrle went over the top at Saint-Mihiel on 12 September 1918; eight days later German '
              'shells hit his company post and he was severely wounded in the head.',
         basis=('military', '@I240014575248@', 'World War I'), pic='photo', approved=True),
    dict(id='hitchcock-vauban', year=1927, pids=['@I240014481745@'],
         text='Albert Carl Hitchcock, 17, came home from a voyage around South America aboard the SS Vauban.',
         basis=('notable', 'Albert Carl Hitchcock, 17'), pic='photo', approved=True),
    # ---- second batch, drafted 2026-12-14 (James: "need more than 33 stories"); all approved by James the same day ----
    dict(id='scott-washington', year=1589, pids=['@I242568882041@'],
         text="After Richard Argall's death, his widow Mary Scott married Lawrence Washington, Esquire, as her "
              "monument at East Sutton, Kent, records.",
         basis=('notable', "After Richard Argall's death in 1588"),
         pic='event-1589-after-richard-argall-s-death-in-1588-hi', approved=True),
    dict(id='coxe-godspeed', year=1610, pids=['@I242790089255@'],
         text='William Coxe reached Jamestown aboard the Godspeed: the earliest known arrival in the family.',
         basis=('notable', 'William Coxe arrives at Jamestown aboard the Godspeed'),
         pic='place-jamestown-virginia', approved=True),
    dict(id='clay-treasurer', year=1613, pids=['@I242215851600@'],
         text='John Clay arrived at Jamestown aboard the Treasurer.',
         basis=('notable', 'John Clay arrives at Jamestown aboard the Treasurer'),
         pic='place-jamestown-virginia', approved=True),
    dict(id='mason-john-and-francis', year=1613, pids=['@I242724926075@'],
         text='Lieutenant Francis Mason reached Jamestown on the John and Francis with his wife Mary and daughter Ann.',
         basis=('notable', 'Lieutenant Francis Mason reaches Jamestown'), pic='place-jamestown-virginia',
         approved=True),
    dict(id='mullins-will', year=1621, pids=['@I240016598649@'],
         text='Dying at Plymouth, William Mullins asked in his will that his friends "have an eye over my wife and '
              'children to be as fathers and freindes to them".',
         basis=('quote', '@I240016598649@'), pic='place-plymouth-massachusetts', approved=True),
    dict(id='johnson-winthrop', year=1630, pids=['@I242761858557@'],
         text="John Johnson came with Governor Winthrop's fleet and settled at Roxbury, where he later had charge of "
              "the colony's gunpowder.",
         basis=('notable', "John Johnson reaches Massachusetts with Governor Winthrop's fleet"),
         pic='ship-the-winthrop-fleet', approved=True),
    dict(id='green-seagull', year=1635, pids=['@I242216133556@'],
         text='Thomas "the Seagull" Green was born at sea aboard the Speedwell, on its 1635 voyage from Southampton '
              'to Virginia.',
         basis=('notable', 'is born at sea aboard the Speedwell'), pic='', approved=True),
    dict(id='hitchcock-susan-and-ellen', year=1635, pids=['@I240015598370@'],
         text='Matthias Hitchcock crossed to Massachusetts Bay aboard the Susan and Ellen.',
         basis=('notable', 'Matthias Hitchcock, a Puritan, presumably'), pic='', approved=True),
    dict(id='doughty-maspeth', year=1642, pids=['@I242480155573@'],
         text='The Reverend Francis Doughty received a patent from the Dutch director at New Amsterdam and founded '
              'Maspeth on Long Island.',
         basis=('notable', 'The Reverend Francis Doughty receives a patent'),
         pic='event-1642-the-reverend-francis-doughty-r', approved=True),
    dict(id='filmer-burgess', year=1642, pids=['@I242216133694@'],
         text='Henry Filmer, son of Sir Edward Filmer of East Sutton, Kent, sat in the House of Burgesses for '
              'James City.',
         basis=('notable', 'Henry Filmer, son of Sir Edward Filmer'), pic='photo', approved=True),
    dict(id='marvin-norwalk', year=1650, pids=['@I242779443076@'],
         text='Matthew Marvin, a founder of Hartford, signed the agreement for the founding of Norwalk and became one '
              'of its first settlers.',
         basis=('notable', 'Matthew Marvin, a founder of Hartford'), pic='', approved=True),
    dict(id='mason-burgess', year=1654, pids=['@I242724909137@'],
         text='Lemuel Mason first sat in the House of Burgesses for Lower Norfolk in 1654, and served until 1693.',
         basis=('notable', 'Lemuel Mason, son of Lieutenant Francis Mason'), pic='', approved=True),
    dict(id='warner-hadley', year=1659, pids=['@I242178845880@'],
         text='Andrew Warner moved into the wilderness at Hadley, part of a migration up the Connecticut River.',
         basis=('notable', 'Andrew Warner moves into the wilderness at Hadley'),
         pic='place-hadley-massachusetts', approved=True),
    dict(id='askew-lumber', year=1663, pids=['@I242611467041@'],
         text='John Askew, hired to build the church at Pagan Point in Virginia, was soon charged with stealing the '
              'lumber. His neighbours\' testimony, full of cider and quarrels, opens a 2006 study of class in early '
              'Virginia.',
         basis=('notable', 'Vestryman Henry Pitt hires John Askew'), pic='', approved=True),
    dict(id='beers-great-swamp', year=1675, pids=['@I242551667444@'],
         text='John Beers was severely wounded in the Great Swamp Fight, 19 December 1675, and granted relief by '
              'the colony in 1677.',
         basis=('military', '@I242551667444@', "King Philip's War"), pic='battle-great-swamp-fight', approved=True),
    dict(id='eells-dartmouth', year=1675, pids=['@I242087821909@'],
         text='Indians who surrendered to Capt. Samuel Eells at Dartmouth on a promise of fair treatment were sold '
              'out of the country. Benjamin Church wrote that Eells could "argue, plead, or beg", but others had '
              'more power.',
         basis=('quote', '@I242087821909@'), pic='photo', approved=True),
    dict(id='bostwick-new-milford', year=1707, pids=['@I240020574041@'],
         text="John Bostwick Jr. was New Milford's second settler, and was soon elected to several town offices.",
         basis=('notable', 'John Bostwick Jr. arrives at New Milford'), pic='', approved=True),
    dict(id='eells-new-canaan', year=1733, pids=['@I240020476728@'],
         text='The Reverend John Eells (Yale, 1724) was ordained the first pastor of the church at New Canaan.',
         basis=('notable', 'The Reverend John Eells (Yale, 1724)'), pic='place-new-canaan-connecticut',
         approved=True),
    dict(id='grove-wagons', year=1777, pids=['@I242079816204@'],
         text='John Grove, a captain of wagons, names Brandywine, Paoli, Germantown and Monmouth, and a wagon train '
              'of money, provisions and clothing to White Plains.',
         basis=('military', '@I242079816204@', 'Revolution'), pic='battle-paoli', approved=True),
    dict(id='germantown-five', year=1777,
         pids=['@I242079816204@', '@I242213417444@', '@I242228087110@', '@I242611467697@', '@I242788441117@'],
         text="Five of the family's ancestors were at the Battle of Germantown, 4 October 1777.",
         basis=('battle', 'Battle of Germantown'), pic='battle-germantown', approved=True),
    dict(id='saratoga-three', year=1777, pids=['@I240016443087@', '@I240016443308@', '@I242086113939@'],
         text="Three of the family's ancestors were at Saratoga in 1777, among them a father and son, Philip and "
              "Gideon Frisbee.",
         basis=('battle', 'Battles of Saratoga'), pic='battle-saratoga', approved=True),
    dict(id='eells-flag-of-truce', year=1777, pids=['@I240020478272@'],
         text="By his son's account, John Eells Sr. was near Gen. Wooster when he fell at Ridgefield, and once carried "
              "a flag of truce to the British lines at Kingsbridge.",
         basis=('military', '@I240020478272@', 'Revolution'), pic='battle-battle-of-ridgefield', approved=True),
    dict(id='howell-morgan', year=1779, pids=['@I242228087110@'],
         text='A neighbour remembered that "William Howell and General Daniel Morgan were once Waggoners" together. '
              'Howell died of smallpox in an army camp in 1779.',
         basis=('quote', '@I242228087110@'), pic='', approved=True),
    dict(id='parkerson-stony-point', year=1779, pids=['@I242611576972@'],
         text='Jacob Parkerson: "This declarant was then marched against Stony Point which was stormed at the point '
              'of the bayonet."',
         basis=('quote', '@I242611576972@'), pic='', approved=True),
    dict(id='floyd-little-york', year=1781, pids=['@I240022524222@'],
         text='Henry Helm Floyd marched to Yorktown when "General Washington was Commander in cheaf & had '
              'Cornwallace enclosed in little York", and was sent home just before the surrender.',
         basis=('quote', '@I240022524222@'), pic='battle-siege-of-yorktown', approved=True),
    dict(id='mead-horseneck', year=1781, pids=['@I240020476667@'],
         text='John Mead IV held the lines at Horseneck for most of the Revolution, and was made a brigadier general '
              'in 1781.',
         basis=('military', '@I240020476667@', 'Revolution'), pic='', approved=True),
    dict(id='worthington-fort-vienna', year=1786, pids=['@I242209901667@', '@I242209903698@'],
         text='William Worthington and Mary Meason fled to Fort Vienna, Kentucky, for refuge from Indian attacks; '
              'weeks later their son Thomas was born at the fort.',
         basis=('notable', 'William Worthington and Mary Meason flee to Fort Vienna'), pic='photo', approved=True),
    dict(id='mcdowell-fort', year=1787, pids=['@I242225030233@'],
         text='Joseph McDowell, who built Fort McDowell in western Pennsylvania, signed the petition to form '
              'Allegheny County.',
         basis=('notable', 'Joseph McDowell signs the petition'),
         pic='event-1787-joseph-mcdowell-signs-the-petition-to-fo', approved=True),
    dict(id='floyd-hundred', year=1795, pids=['@I242214328536@'],
         text='Henry Floyd, a Welsh immigrant born about 1692, died in Fauquier County, Virginia, reportedly about '
              '100 years old.',
         basis=('notable', 'Henry Floyd, a Welsh immigrant'), pic='', approved=True),
    dict(id='helm-union', year=1805, pids=['@I240022524382@'],
         text="Nancy Helm Floyd died at the very end of her family's migration from Virginia, the first white woman "
              "buried in Union County, Kentucky.",
         basis=('notable', 'Nancy Helm Floyd, dying at the very end'), pic='', approved=True),
    dict(id='leonard-maine', year=1807, pids=['@I240180933204@'],
         text='Abby Leonard set out with her husband and children on the long migration from Franklin County, '
              'Maine, to Henderson, Kentucky.',
         basis=('notable', 'Abby Leonard (later Locke, then McDowell)'), pic='', approved=True),
    dict(id='souther-walk', year=1815, pids=['@I242212388601@'],
         text='His son wrote: "My father Henry Souther was at the battle of New Orleans, and walked all the way '
              'from there home, 1000 miles."',
         basis=('quote', '@I242212388601@'), pic='place-new-orleans-louisiana-2', approved=True),
    dict(id='snow-blind', year=1821, pids=['@I242611467697@'],
         text='John Snow, a Revolutionary veteran, told the court in 1821 that his wife Mary was "entirely helpless '
              'and blind and has been so for upwards of two years".',
         basis=('quote', '@I242611467697@'), pic='', approved=True),
    dict(id='clay-audubon', year=1825, pids=['@I242144605997@'],
         text='James Williams Clay and his partner Archibald Dixon bought the mill John James Audubon had built at '
              'Henderson, Kentucky, before his bankruptcy.',
         basis=('notable', 'James Williams Clay, a Henderson tobacco merchant'),
         pic='event-1825-james-williams-clay-a-henderso', approved=True),
    dict(id='watts-tinsmith', year=1832, pids=['@I240016223846@'],
         text='George Palmer Watts Sr., a tinsmith, came to New York from England; the trade passed to his children '
              'and, indirectly, to Andrew Swenson.',
         basis=('notable', 'George Palmer Watts Sr. and Margaretta Hills arrive'), pic='', approved=True),
    dict(id='buck-louisville', year=1840, pids=['@I242611471046@'],
         text='William Calmes Buck founded East Baptist Church in Louisville, edited the state Baptist newspaper and '
              'compiled a hymnal.',
         basis=('notable', 'William Calmes Buck, a Baptist minister, founds East Baptist'),
         pic='place-louisville-kentucky', approved=True),
    dict(id='floyd-cedar', year=1850, pids=['@I240022524222@'],
         text="Henry Helm Floyd's son planted a cedar to mark his grave; decades later the local DAR chapter was "
              "named for him.",
         basis=('notable', 'Henry Helm Floyd, a Revolutionary veteran, dies'), pic='', approved=True),
    dict(id='speer-gold-rush', year=1851, pids=['@I240016590471@'],
         text='John Grove Speer left Kentucky for the California Gold Rush, and came home on a Pacific steamer and '
              'across Central America.',
         basis=('notable', 'John Grove Speer leaves Kentucky for the California Gold Rush'),
         pic='event-1851-john-grove-speer-leaves-kentucky-for-the', approved=True),
    dict(id='graden-mississippi', year=1853, pids=['@I242386742138@', '@I242386742140@'],
         text='Benedict Graden and Maria Schwaab, Swiss immigrants, landed at New Orleans aboard the Friendship Le '
              'Ferriere and went up the Mississippi to farm in southeast Missouri.',
         basis=('notable', 'Benedict Graden and Maria Schwaab, Swiss immigrants'),
         pic='place-new-orleans-louisiana-2', approved=True),
    dict(id='sherwood-cavan', year=1854, pids=['@I240014572013@', '@I240014572017@'],
         text='James Sherwood and Susan Strong emigrated with several of their children from County Cavan, Ireland, '
              'to New York.',
         basis=('notable', 'James Sherwood and Susan Strong emigrate'), pic='place-new-york-city-new-york',
         approved=True),
    dict(id='gregory-russellville', year=1861, pids=['@I242209858787@'],
         text='Joseph L. Gregory, a Methodist preacher, was a delegate to the Russellville convention that declared '
              'Kentucky would join the Confederacy. His son James Henry died a prisoner in 1862.',
         basis=('military', '@I242209858787@', 'Civil War'), pic='', approved=True),
    dict(id='baskett-pneumonia', year=1863, pids=['@I240024525859@'],
         text='Robert Jesse Baskett died of pneumonia, a young father of three, as his father had before him and his '
              'son would after.',
         basis=('notable', 'Robert Jesse Baskett dies of pneumonia'), pic='photo', approved=True),
    dict(id='watts-wilderness', year=1864, pids=['@I240016223823@'],
         text='George Watts enlisted in 1861 and was mustered out at Trenton in 1864; family tradition says he was '
              'badly wounded in the Wilderness.',
         basis=('military', '@I240016223823@', 'Civil War'), pic='photo', approved=True),
    dict(id='buck-crystal-fount', year=1873, pids=['@I242611468681@'],
         text='Charles Willis Buck Sr., a Confederate chaplain, later edited a temperance paper at Tuscaloosa: '
              '"we shall soon have no drunkards to convert and save."',
         basis=('quote', '@I242611468681@'), pic='photo', approved=True),
    dict(id='swenson-sweden', year=1869, pids=['@I240014571958@'],
         text='Andrew John Swenson emigrated from Sweden to New Jersey.',
         basis=('notable', 'Andrew John Swenson emigrates from Sweden'), pic='photo', approved=True),
    dict(id='mehrle-baiersbronn', year=1882, pids=['@I240181210562@'],
         text='Jakob Mehrle and Franziska Fahrner came to New York with their children from Baiersbronn, in the '
              'Black Forest.',
         basis=('notable', 'Jakob Mehrle and Franziska Fahrner arrive'), pic='photo', approved=True),
    dict(id='swenson-ethical-culture', year=1898, pids=['@I240014571714@'],
         text="Daisy Swenson graduated from Manhattan's School of Ethical Culture, to teach kindergarten.",
         basis=('notable', 'Daisy Swenson graduates'), pic='photo', approved=True),
    dict(id='hitchcock-murray-hill', year=1898, pids=['@I240014481746@'],
         text='Albert Lucius Hitchcock graduated from the State Normal School at Oneonta; in 1905 he went to '
              'Flushing to teach at the Murray Hill School.',
         basis=('notable', 'Albert Lucius Hitchcock graduates from the State Normal School'), pic='photo',
         approved=True),
    dict(id='speer-fountain', year=1898, pids=['@I240016590471@'],
         text='In 1898 John Grove Speer visited the old Cloyd place in Kentucky: "I stood where my father and his '
              'mother stood, and drank from the fountain from which they quenched their thirst".',
         basis=('quote', '@I240016590471@'), pic='photo', approved=True),
    dict(id='sherwood-brigade', year=1900, pids=['@I240014571802@'],
         text="James Sherwood helped lead the Baptist Boys' Brigade in Brooklyn.",
         basis=('notable', "James Sherwood drills with the Baptist Boys' Brigade"), pic='photo', approved=True),
    dict(id='trinder-brooklyn', year=1903, pids=['@I240014571845@'],
         text='Lily Trinder, daughter of English and Irish immigrants to Canada, moved from Toronto to Brooklyn.',
         basis=('notable', 'Lily Trinder, daughter of English and Irish immigrants'), pic='photo', approved=True),
    dict(id='joint-wedding', year=1906, pids=['@I240014481746@', '@I240014571714@'],
         text="Albert Lucius Hitchcock and Daisy Swenson married in a joint wedding with Daisy's sister Selma, and "
              "honeymooned in the Adirondacks.",
         basis=('notable', 'honeymoon in the Adirondacks after a joint wedding'),
         pic='event-1906-albert-lucius-hitchcock-and-da', approved=True),
    dict(id='lawson-ashburn', year=1911, pids=['@I242611467113@'],
         text='J. M. Lawson, a farmer and church deacon, was shot and killed at a country church near Ashburn, '
              'Georgia, by a fellow deacon who had fallen out with the pastor and the congregation.',
         basis=('notable', 'J. M. Lawson, a prosperous farmer'), pic='photo', approved=True),
    dict(id='sherwood-shaw-chorale', year=1948, pids=['@I240014571792@'],
         text='Doris Sherwood sang with the Robert Shaw Chorale.',
         basis=('notable', 'Doris Sherwood sings with the Robert Shaw Chorale'), pic='photo', approved=True),
]
