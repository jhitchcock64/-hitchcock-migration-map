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
       approved=False)  # True once James approves it (87 approved 2026-12-14; 57 more 2026-12-21, when the
                        # existing hooks were also given the historical moment they sit in -- which war, which king)
"""

HOOKS = [
    dict(id='tuke-posts', year=1517, pids=['@I242568882630@'],
         text="Brian Tuke was made Governor of the King's Posts under Henry VIII, the first master of England's royal post. "
              'He later sat for Hans Holbein.',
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
         text='Christopher Branch and his wife Mary survived the Powhatan attack of March 1622, which killed about a '
              'quarter of the English in Virginia in a single morning; they are on the 1624 list of the living.',
         basis=('notable', 'Christopher Branch and his wife Mary survive'),
         pic='event-1622-christopher-branch-and-his-wife-mary-sur', approved=True),
    dict(id='sherman-pequot', year=1637, pids=['@I242779439726@'],
         text='Samuel Sherman Sr. sat on the Wethersfield committee that declared war on the Pequots in 1637, the first war '
              'between the New England colonies and their neighbours.',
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
         text='William Leete sheltered Edward Whalley and William Goffe, two of the judges who had sentenced Charles I to '
              'death, at Guilford. With the monarchy restored and both men under sentence of death themselves, he held up '
              "Charles II's pursuers until they escaped.",
         basis=('notable', 'William Leete, later governor of Connecticut, shelters'),
         pic='event-1661-william-leete-later-governor-of-connect', approved=True),
    dict(id='johnson-great-swamp', year=1675, pids=['@I242672350676@'],
         text='Capt. Isaac Johnson was killed entering the Narragansett fort at the Great Swamp Fight, the bloodiest day of '
              "King Philip's War, 19 December 1675.",
         basis=('military', '@I242672350676@', "King Philip's War"), pic='battle-great-swamp-fight', approved=True),
    dict(id='simcock-speaker', year=1696, pids=['@I242215785057@'],
         text='John Simcock, a Quaker who came to Pennsylvania in 1682, was elected Speaker of the Pennsylvania '
              'Provincial Assembly.',
         basis=('notable', 'John Simcock, a Quaker who came to Pennsylvania'),
         pic='event-1696-john-simcock-a-quaker-who-came', approved=True),
    dict(id='muse-washington', year=1740, pids=['@I242215784450@'],
         text="George Muse Sr. sailed with Lawrence Washington on the Cartagena expedition of the War of Jenkins' Ear, and "
              "in 1754 was lieutenant colonel under Lawrence's younger brother George at Fort Necessity, the surrender that "
              'opened the French and Indian War.',
         basis=('military', '@I242215784450@', "Jenkins' Ear"), pic='battle-siege-of-cartagena', approved=True),
    dict(id='williams-boonesborough', year=1775, pids=['@I242272662756@'],
         text='William Williams died after a Shawnee attack at Fort Boonesborough, Kentucky, in the frontier war that ran '
              'alongside the Revolution.',
         basis=('notable', 'William Williams dies after a Shawnee attack'),
         pic='event-1775-william-williams-dies-after-a-shawnee-at', approved=True),
    dict(id='eells-prisoner', year=1777, pids=['@I242086358497@'],
         text='Jeremiah Beard Eells, lieutenant of the Norwalk coast guard, was taken off the Connecticut shore in March '
              '1777 and held on British-occupied Long Island for nearly two years.',
         basis=('military', '@I242086358497@', 'Revolution'), pic='', approved=True),
    dict(id='howell-germantown', year=1777, pids=['@I242213417444@'],
         text='Lewis Howell enlisted at Wheeling in 1776 and was wounded in the knee at Germantown, outside British-held '
              'Philadelphia, in October 1777.',
         basis=('military', '@I242213417444@', 'Revolution'), pic='battle-germantown', approved=True),
    dict(id='monmouth-six', year=1778,
         pids=['@I242086113939@', '@I242079816204@', '@I242228087110@', '@I242213416924@', '@I242788441117@',
               '@I242788690618@'],
         text="Six of the family's ancestors fought at the Battle of Monmouth, 28 June 1778, the longest single day of the "
              'Revolution and the last great battle fought in the north.',
         basis=('battle', 'Battle of Monmouth'), pic='battle-monmouth', approved=True),
    dict(id='floyd-kaskaskia', year=1778, pids=['@I240022524290@'],
         text="Henry Bruce Floyd, past fifty, went as a lieutenant in George Rogers Clark's Illinois Regiment to take "
              "Kaskaskia and Vincennes, the Revolution's campaign west of the mountains, by his sons' sworn account.",
         basis=('military', '@I240022524290@', 'Revolution'), pic='', approved=True),
    dict(id='burritt-pestiferous', year=1779, pids=['@I240015602549@'],
         text='Blackleach Burritt, a Presbyterian minister, was imprisoned by the British during the Revolution; their '
              'press called him that "most pestiferous rebel priest and preacher of sedition."',
         basis=('notable', 'Blackleach Burritt is imprisoned'), pic='', approved=True),
    dict(id='worthington-captivity', year=1781, pids=['@I242209901667@'],
         text="William Worthington was captured at Lochry's defeat on the Ohio in 1781, when a Pennsylvania detachment "
              "bound for Clark's western campaign was destroyed. He was held as far away as the Montreal jail, broke out in "
              '1782 and was home in Westmoreland County by 20 December.',
         basis=('military', '@I242209901667@', 'Revolution'), pic='photo', approved=True),
    dict(id='masterson-yorktown', year=1781, pids=['@I242788703578@'],
         text='Patrick Masterson was at Green Spring and at the siege of Yorktown, where Cornwallis surrendered and the '
              'Revolution was effectively won, then guarded the British prisoners at Winchester.',
         basis=('military', '@I242788703578@', 'Revolution'), pic='battle-siege-of-yorktown', approved=True),
    dict(id='speer-vincennes', year=1812, pids=['@I240016590578@'],
         text="After the Pigeon Roost massacre in the first weeks of the War of 1812, John Speer Jr.'s company marched from "
              'Kentucky to Vincennes and met not a single Indian the whole way.',
         basis=('military', '@I240016590578@', 'War of 1812'), pic='', approved=True),
    dict(id='buck-uniform', year=1812, pids=['@I242611471046@'],
         text='William Calmes Buck, a militia lieutenant in the War of 1812 licensed to preach that year, is said to have '
              'preached his first sermon in uniform.',
         basis=('military', '@I242611471046@', 'War of 1812'), pic='photo', approved=True),
    dict(id='howell-cookstove', year=1835, pids=['@I242209897536@'],
         text='Perrin Cardwell Howell, a Methodist preacher, bought one of the first cookstoves owned in western '
              'Kentucky.',
         basis=('notable', 'Perrin Cardwell Howell, a Methodist preacher, buys'), pic='', approved=True),
    # Corrected 2026-12-23 (James spotted it): the old wording had three things wrong. The suit was
    # Nesbitt & Nesbitt v. Speer, two plasterers after $353.75 for work on his house; it was settled
    # in April 1840, not lost; and Lincoln was not opposing counsel -- he wrote the sheriff's return,
    # the note that the papers had been served. The friendship is unproven: his 1909 obituary says he
    # knew Lincoln well and shared an office building with him, a family account says only that he
    # knew him casually. They disagree about how close it was, not about whether they knew each
    # other, so the acquaintance stands and only the "friendship for years" goes (James, 2026-12-23).
    # The basis is the two words that survive the rewrite, so this keeps matching after a rebuild.
    dict(id='speer-lincoln', year=1839, pids=['@I240016590471@'],
         text='John Grove Speer and Abraham Lincoln were born on the very same day and knew each other at '
              'Decatur, where Lincoln wrote the sheriff\'s return on a summons against him.',
         basis=('notable', 'Abraham Lincoln'), pic='photo', approved=True),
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
         text='Currence Hard Bostwick, widow of a Revolutionary soldier, died at 102 in 1855 -- seventy-two years after '
              'the war ended, and within a decade of the Civil War.',
         basis=('notable', 'Currence Hard Bostwick, a Revolutionary War widow'), pic='photo', approved=True),
    dict(id='askew-gaines-mill', year=1862, pids=['@I242611466570@'],
         text="Thomas J. Askew was wounded at Gaines' Mill in June 1862, his right forearm broken by a ball, and was still "
              "with Lee's army three years later to be paroled at Appomattox.",
         basis=('military', '@I242611466570@', 'Civil War'), pic='battle-gaines-mill', approved=True),
    dict(id='hitchcock-register', year=1868, pids=['@I240014571694@'],
         text='Albert Demetrius Hitchcock founded The Franklin Register.',
         basis=('notable', 'Albert Demetrius Hitchcock founds The Franklin Register'), pic='photo', approved=True),
    dict(id='mehrle-saint-mihiel', year=1918, pids=['@I240014575248@'],
         text='Arthur John Mehrle went over the top at Saint-Mihiel on 12 September 1918, the first offensive fought by an '
              'American army under its own command; eight days later German shells hit his company and he was severely '
              'wounded in the head and back.',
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
    # green-seagull removed 2026-12-24. The Speedwell, the Southampton departure and the year were
    # all later additions to a tradition that names none of them, and Hotten's 1635 list contradicts
    # them (see the note in pipeline/notable/events.py). The event is now marked 'story', and a hook
    # may not rest on a family story, so this card cannot be rebuilt until that changes. The story
    # itself is kept on the map, reworded, with its 1899 source.
    dict(id='hitchcock-susan-and-ellen', year=1635, pids=['@I240015598370@'],
         text='Matthias Hitchcock crossed to Massachusetts Bay aboard the Susan and Ellen.',
         basis=('notable', 'Matthias Hitchcock, a Puritan, presumably'), pic='', approved=True),
    dict(id='doughty-maspeth', year=1642, pids=['@I242480155573@'],
         text='The Reverend Francis Doughty, driven out of Massachusetts for his preaching, took a patent from the Dutch '
              'director of New Amsterdam and founded Maspeth on Long Island.',
         basis=('notable', 'The Reverend Francis Doughty receives a patent'),
         pic='event-1642-the-reverend-francis-doughty-r', approved=True),
    dict(id='filmer-burgess', year=1642, pids=['@I242216133694@'],
         text='Henry Filmer, son of Sir Edward Filmer of East Sutton, Kent, sat in the House of Burgesses for James City: '
              'the first representative assembly anywhere in English America.',
         basis=('notable', 'Henry Filmer, son of Sir Edward Filmer'), pic='photo', approved=True),
    dict(id='marvin-norwalk', year=1650, pids=['@I242779443076@'],
         text='Matthew Marvin, a founder of Hartford, signed the agreement for the founding of Norwalk and became one '
              'of its first settlers.',
         basis=('notable', 'Matthew Marvin, a founder of Hartford'), pic='', approved=True),
    dict(id='mason-burgess', year=1654, pids=['@I242724909137@'],
         text='Lemuel Mason first sat in the House of Burgesses for Lower Norfolk in 1654, and served until 1693.',
         basis=('notable', 'Lemuel Mason, son of Lieutenant Francis Mason'), pic='', approved=True),
    dict(id='warner-hadley', year=1659, pids=['@I242178845880@'],
         text='Andrew Warner helped settle Hadley, a new town up the Connecticut River founded by families who had split '
              'from the churches at Hartford and Wethersfield.',
         basis=('notable', 'Andrew Warner moves into the wilderness at Hadley'),
         pic='place-hadley-massachusetts', approved=True),
    dict(id='askew-lumber', year=1663, pids=['@I242611467041@'],
         text='John Askew, hired to build the church at Pagan Point in Virginia, was soon charged with stealing the '
              'lumber. His neighbours\' testimony, full of cider and quarrels, opens a 2006 study of class in early '
              'Virginia.',
         basis=('notable', 'Vestryman Henry Pitt hires John Askew'), pic='', approved=True),
    dict(id='beers-great-swamp', year=1675, pids=['@I242551667444@'],
         text="John Beers was severely wounded at the Great Swamp Fight in King Philip's War, 19 December 1675, and granted "
              'relief by the colony in 1677.',
         basis=('military', '@I242551667444@', "King Philip's War"), pic='battle-great-swamp-fight', approved=True),
    dict(id='eells-dartmouth', year=1675, pids=['@I242087821909@'],
         text="Indians who surrendered to Capt. Samuel Eells at Dartmouth in King Philip's War, on his promise of fair "
              'treatment, were sold out of the country. Benjamin Church wrote that Eells could "argue, plead, or beg", but '
              'others had more power.',
         basis=('quote', '@I242087821909@'), pic='photo', approved=True),
    dict(id='bostwick-new-milford', year=1707, pids=['@I240020574041@'],
         text="John Bostwick Jr. was New Milford's second settler, and was soon elected to several town offices.",
         basis=('notable', 'John Bostwick Jr. arrives at New Milford'), pic='', approved=True),
    dict(id='eells-new-canaan', year=1733, pids=['@I240020476728@'],
         text='The Reverend John Eells (Yale, 1724) was ordained the first pastor of the church at New Canaan.',
         basis=('notable', 'The Reverend John Eells (Yale, 1724)'), pic='place-new-canaan-connecticut',
         approved=True),
    dict(id='grove-wagons', year=1777, pids=['@I242079816204@'],
         text='John Grove, a captain of wagons in the Revolution, names Brandywine, Paoli, Germantown and Monmouth, and a '
              'wagon train of money, provisions and clothing to White Plains.',
         basis=('military', '@I242079816204@', 'Revolution'), pic='battle-paoli', approved=True),
    dict(id='germantown-five', year=1777,
         pids=['@I242079816204@', '@I242213417444@', '@I242228087110@', '@I242611467697@', '@I242788441117@'],
         text="Five of the family's ancestors were at the Battle of Germantown, 4 October 1777: Washington's failed attempt "
              'to retake Philadelphia from the British.',
         basis=('battle', 'Battle of Germantown'), pic='battle-germantown', approved=True),
    dict(id='saratoga-three', year=1777, pids=['@I240016443087@', '@I240016443308@', '@I242086113939@'],
         text="Three of the family's ancestors were at Saratoga in 1777, among them a father and son, Philip and Gideon "
              'Frisbee. The British surrender there brought France into the Revolution.',
         basis=('battle', 'Battles of Saratoga'), pic='battle-saratoga', approved=True),
    dict(id='eells-flag-of-truce', year=1777, pids=['@I240020478272@'],
         text="By his son's account, John Eells Sr. was near Gen. David Wooster when he was mortally wounded at Ridgefield "
              'in April 1777, driving the British back from their raid on Danbury, and once carried a flag of truce to '
              'their lines at Kingsbridge.',
         basis=('military', '@I240020478272@', 'Revolution'), pic='battle-battle-of-ridgefield', approved=True),
    dict(id='howell-morgan', year=1779, pids=['@I242228087110@'],
         text='A neighbour remembered that "William Howell and General Daniel Morgan were once Waggoners" together. Howell '
              'died of smallpox in an army camp in 1779, one of the thousands the Revolution killed by disease rather than '
              'shot.',
         basis=('quote', '@I242228087110@'), pic='', approved=True),
    dict(id='parkerson-stony-point', year=1779, pids=['@I242611576972@'],
         text="Jacob Parkerson, of the night in July 1779 when Anthony Wayne's men took a British fort on the Hudson with "
              'unloaded muskets: "This declarant was then marched against Stony Point which was stormed at the point of the '
              'bayonet."',
         basis=('quote', '@I242611576972@'), pic='', approved=True),
    dict(id='floyd-little-york', year=1781, pids=['@I240022524222@'],
         text='Henry Helm Floyd marched to Yorktown when "General Washington was Commander in cheaf & had Cornwallace '
              'enclosed in little York", and was sent home just days before the surrender that ended the war.',
         basis=('quote', '@I240022524222@'), pic='battle-siege-of-yorktown', approved=True),
    dict(id='mead-horseneck', year=1781, pids=['@I240020476667@'],
         text='John Mead IV held the lines at Horseneck, the exposed edge of Connecticut facing British New York, for most '
              'of the Revolution, and was made a brigadier general in 1781.',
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
         text='His son wrote: "My father Henry Souther was at the battle of New Orleans, and walked all the way from there '
              'home, 1000 miles." That battle, in January 1815, was fought two weeks after the treaty ending the War of '
              '1812 had been signed.',
         basis=('quote', '@I242212388601@'), pic='place-new-orleans-louisiana-2', approved=True),
    dict(id='snow-blind', year=1821, pids=['@I242611467697@'],
         text='John Snow, a Revolutionary veteran, told the court in 1821 that his wife Mary was "entirely helpless '
              'and blind and has been so for upwards of two years".',
         basis=('quote', '@I242611467697@'), pic='', approved=True),
    dict(id='clay-audubon', year=1825, pids=['@I242144605997@'],
         text='James Williams Clay and his partner Archibald Dixon bought the mill the bird painter John James Audubon had '
              'built at Henderson, Kentucky, and which had helped ruin him.',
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
              'Kentucky would join the Confederacy, though the state never left the Union. His son James Henry died a '
              'prisoner in 1862.',
         basis=('military', '@I242209858787@', 'Civil War'), pic='', approved=True),
    dict(id='baskett-pneumonia', year=1863, pids=['@I240024525859@'],
         text='Robert Jesse Baskett died of pneumonia, a young father of three, as his father had before him and his '
              'son would after.',
         basis=('notable', 'Robert Jesse Baskett dies of pneumonia'), pic='photo', approved=True),
    dict(id='watts-wilderness', year=1864, pids=['@I240016223823@'],
         text='George Watts enlisted with the Union in 1861 and was mustered out at Trenton in 1864; family tradition says '
              "he was badly wounded in the Wilderness, Grant's first battle against Lee.",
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
    # ---- second batch, 2026-12-21: the services, battles, migrations and quotations not yet drawn on ----
    dict(id='clay-bacon', year=1676, pids=['@I242215851543@'],
         text="A family history puts Charles Clay with Nathaniel Bacon's men in 1676, the Virginia rising that "
              'burned Jamestown a century before the Revolution.',
         basis=('military', '@I242215851543@', "Bacon's Rebellion"), pic='', approved=True),
    dict(id='eells-dartmouth-captain', year=1675, pids=['@I242087821909@'],
         text="Capt. Samuel Eells commanded in King Philip's War, the conflict that killed a greater share of New "
              "England's people than any American war since.",
         basis=('military', '@I242087821909@', "King Philip's War"), pic='photo', approved=True),
    dict(id='great-swamp-two', year=1675, pids=['@I242551667444@', '@I242672350676@'],
         text="Two of the family's ancestors were at the Great Swamp Fight, 19 December 1675. One of them did not "
              'come back.',
         basis=('battle', 'The Great Swamp Fight'), pic='battle-great-swamp-fight', approved=True),
    dict(id='bowers-derby', year=1673, pids=['@I242101404960@'],
         text='The Reverend John Bowers, Harvard 1649, was ordained the first settled minister of Derby, '
              'Connecticut, twenty-four years after taking his degree.',
         basis=('notable', 'The Reverend John Bowers (Harvard, 1649) is ordained'), pic='', approved=True),
    dict(id='smith-burgesses', year=1656, pids=['@I242788091714@'],
         text='Nicholas Smith sat in the House of Burgesses for Isle of Wight County, Virginia.',
         basis=('notable', 'Nicholas Smith sits in the House of Burgesses'), pic='', approved=True),
    dict(id='bostwick-1758', year=1758, pids=['@I240020573684@'],
         text='Joseph Bostwick Jr. was on the Connecticut rolls of the French and Indian War in 1758, the year '
              'Britain began to turn the war against France in America.',
         basis=('military', '@I240020573684@', 'French and Indian War'), pic='', approved=True),
    dict(id='welles-two-wars', year=1758, pids=['@I240021677157@'],
         text='Gideon Welles, a physician, directed the colony of Connecticut\'s hospital in the French and Indian '
              'War and was a surgeon in the Revolution twenty years later.',
         basis=('military', '@I240021677157@', 'French and Indian War; Revolution'), pic='', approved=True),
    dict(id='hitchcock-jared-six-years', year=1777, pids=['@I240014572363@'],
         text='Jared Hitchcock enlisted for the duration in April 1777, aged about nineteen, and was still in the '
              'Connecticut line when it was discharged in June 1783: six years and two months in uniform.',
         basis=('military', '@I240014572363@', 'Revolution, 1777-83'), pic='', approved=True),
    dict(id='burdick-six-years', year=1777, pids=['@I242086113939@'],
         text='Henry Burdick enlisted in the 2nd New York on 27 May 1777 and was discharged on 4 June 1783, having '
              'served almost the whole of the Revolution.',
         basis=('military', '@I242086113939@', 'Revolution, 1777-83'), pic='', approved=True),
    dict(id='raymond-three-enlistments', year=1775, pids=['@I240016442918@'],
         text='William Raymond enlisted three separate times between 1775 and 1781, beginning with the invasion of '
              'Canada. Family history says he was crippled for life.',
         basis=('military', '@I240016442918@', 'Revolution, 1775-81'), pic='', approved=True),
    dict(id='bostwick-tryon-raid', year=1779, pids=['@I240016443034@'],
         text='David Bostwick turned out with the Connecticut militia for eleven days in July 1779, almost certainly '
              "against Tryon's raid, when the British burned New Haven, Fairfield and Norwalk.",
         basis=('military', '@I240016443034@', 'Revolution, 1779'), pic='', approved=True),
    dict(id='frisbee-father-major', year=1778, pids=['@I240016443308@'],
         text='Philip Frisbee sat on his district\'s Committee of Inspection in 1776 and rose from captain to major '
              'of the 17th Albany County militia, the regiment that was at Saratoga.',
         basis=('military', '@I240016443308@', 'Revolution, 1776-81'), pic='battle-saratoga', approved=True),
    dict(id='frisbee-son-fathers-regiment', year=1777, pids=['@I240016443087@'],
         text="Gideon Frisbee Sr. served in his own father's regiment, the 17th Albany County militia, in the "
              'Saratoga year.',
         basis=('military', '@I240016443087@', 'Revolution, 1777'), pic='battle-saratoga', approved=True),
    dict(id='brandywine-four', year=1777,
         pids=['@I242079816204@', '@I242228087110@', '@I242611467697@', '@I242788441117@'],
         text="Four of the family's ancestors were at Brandywine, 11 September 1777, the largest land battle of the "
              'Revolution and the day Philadelphia was effectively lost.',
         basis=('battle', 'Battle of Brandywine'), pic='battle-battle-of-brandywine', approved=True),
    dict(id='yorktown-three', year=1781, pids=['@I240022524222@', '@I242086113939@', '@I242788703578@'],
         text="Three of the family's ancestors were at the siege of Yorktown in 1781, where a British army "
              'surrendered and the Revolution was effectively decided.',
         basis=('battle', 'Siege of Yorktown'), pic='battle-siege-of-yorktown', approved=True),
    dict(id='howell-wagon-master', year=1776, pids=['@I242228087110@'],
         text="William Howell Jr. was a wagon master in Daniel Morgan's 11th Virginia. He died of smallpox in an "
              'army camp in 1779, which killed far more of the Continental Army than the British did.',
         basis=('military', '@I242228087110@', 'Revolution, 1776-79'), pic='', approved=True),
    dict(id='cardwell-winter-camps', year=1778, pids=['@I242213416924@'],
         text='John Cardwell Jr. appears on the rolls at Valley Forge, Middlebrook, Ramapo and Morristown: three '
              'years of a Virginia private\'s war, recorded as a sequence of winter camps.',
         basis=('military', '@I242213416924@', 'Revolution, 1778-81'), pic='', approved=True),
    dict(id='bonner-own-certificate', year=1783, pids=['@I242788441117@'],
         text='Richard Bonner rose from private to sergeant in the 2nd Virginia and collected the certificate for '
              'the balance of his pay in person, on 2 September 1783.',
         basis=('military', '@I242788441117@', 'Revolution, 1777-83'), pic='', approved=True),
    dict(id='maynard-valley-forge', year=1778, pids=['@I242788690618@'],
         text='Nathaniel Maynard enlisted in the 1st Virginia in February 1778 and is on the April pay roll at '
              'Valley Forge, in the last weeks of that winter.',
         basis=('military', '@I242788690618@', 'Revolution, 1778-79'), pic='', approved=True),
    dict(id='gregory-sergeant', year=1778, pids=['@I242214651794@'],
         text='William Spilsby Gregory enlisted at Fredericksburg in 1778 and was discharged a sergeant at Bowling '
              "Green in 1782; the pension office found him on the rolls and allowed two years' service.",
         basis=('military', '@I242214651794@', 'Revolution, 1778-82'), pic='', approved=True),
    dict(id='osborne-voucher', year=1781, pids=['@I242612391585@'],
         text='All that survives of Christopher Osborne\'s Revolutionary service is a North Carolina pay voucher of '
              '14 June 1781. It shows that he served, but not where.',
         basis=('military', '@I242612391585@', 'Revolution, 1781'), pic='', approved=True),
    dict(id='slaton-lieutenant', year=1780, pids=['@I242262261004@'],
         text='John Slaton ended his Revolutionary service in Virginia as a first lieutenant.',
         basis=('military', '@I242262261004@', 'Revolution'), pic='', approved=True),
    dict(id='speer-cumberland-militia', year=1779, pids=['@I242079819704@'],
         text='John Speer Sr. served in the 6th Battalion of Cumberland County militia in 1779, while living at '
              'Hopewell in Pennsylvania.',
         basis=('military', '@I242079819704@', 'Revolution, 1779'), pic='', approved=True),
    dict(id='robertson-aberdeen', year=1776, pids=['@I242261004267@'],
         text='Family history says Thomas Robertson came from Aberdeen to the colonies about 1776 for the express '
              'purpose of joining the war against the British.',
         basis=('military', '@I242261004267@', 'Revolution, about 1776'), pic='', approved=True),
    dict(id='snow-valley-forge', year=1776, pids=['@I242611467697@'],
         text='John Snow enlisted in the 2nd Virginia in the spring of 1776, served his two years out and was '
              'discharged at Valley Forge. His pension declaration names Brandywine and Germantown.',
         basis=('military', '@I242611467697@', 'Revolution, 1776-78'), pic='', approved=True),
    dict(id='askew-voucher', year=1783, pids=['@I242611466983@'],
         text='A voucher for Benjamin Askew\'s Revolutionary service was issued at New Bern on 30 August 1783; his '
              'descendants used it generations later to join the Daughters of the American Revolution.',
         basis=('military', '@I242611466983@', 'Revolution'), pic='', approved=True),
    dict(id='robertson-thames', year=1813, pids=['@I242214311115@'],
         text="Thomas Robertson was a sergeant in Gov. Shelby's Kentucky mounted volunteers in 1813, the campaign "
              'that ended at the Thames with the death of Tecumseh.',
         basis=('military', '@I242214311115@', 'War of 1812, 1813'), pic='battle-the-thames', approved=True),
    dict(id='johnson-creek-war', year=1814, pids=['@I242611579166@'],
         text='Martin Johnson was a sergeant of West Tennessee militia in the Creek War of 1814, marching by Fort '
              'Deposit and Fort Strother. The service earned him bounty land thirty-six years later.',
         basis=('military', '@I242611579166@', 'Creek War'), pic='', approved=True),
    dict(id='love-militia', year=1814, pids=['@I242612042157@'],
         text='Charles Love served as a private in the North Carolina militia in the War of 1812.',
         basis=('military', '@I242612042157@', 'War of 1812'), pic='', approved=True),
    dict(id='snow-gustus-deserted', year=1865, pids=['@I242611467606@'],
         text='Augustine Snow, known as Gustus, enlisted in May 1861 and re-enlisted for the war in 1862. On 21 February '
              '1865 he crossed to the Union lines at Petersburg, took the oath at Washington and was given '
              'transport home.',
         basis=('military', '@I242611467606@', 'Civil War, 1861-65'), pic='photo', approved=True),
    dict(id='snow-wilderness-sergeant', year=1864, pids=['@I242611467434@'],
         text='Merriwether L. Snow was made fifth sergeant of the 35th Battalion Virginia Cavalry on 5 May 1864, '
              'the first day of the Wilderness.',
         basis=('military', '@I242611467434@', 'Civil War, 1864'), pic='battle-the-wilderness', approved=True),
    dict(id='wilderness-two', year=1864, pids=['@I240016223823@', '@I242611467434@'],
         text="Two of the family's ancestors were in the Wilderness in May 1864, on opposite sides.",
         basis=('battle', 'Battle of the Wilderness'), pic='battle-the-wilderness', approved=True),
    dict(id='atlanta-two', year=1864, pids=['@I242611468681@', '@I242611471538@'],
         text="Two of the family's ancestors were at the Battle of Atlanta in July 1864.",
         basis=('battle', 'Battle of Atlanta'), pic='battle-atlanta', approved=True),
    dict(id='shifflett-harm-bull-run', year=1861, pids=['@I242611467681@'],
         text='Family tradition says Hiram Banks Shifflett, known as Harm, deserted after seeing Bull Run run red '
              'and fled west to Hopkins Gap. The census shows he actually left Greene County between 1880 and 1890.',
         basis=('military', '@I242611467681@', 'Civil War, 1861'), pic='photo', approved=True),
    dict(id='lamb-six-months', year=1861, pids=['@I242611467559@'],
         text='Reuben Lamb was enlisted at Winchester in November 1861, when the 58th Virginia Militia was called '
              'out for six months. It was disbanded the following March.',
         basis=('military', '@I242611467559@', 'Civil War, 1861-62'), pic='', approved=True),
    dict(id='shifflett-albert-two-men', year=1861, pids=['@I242611467540@'],
         text='Two Albert Shiffletts appear in the Confederate records of 1861: one on the rolls at Winchester, one '
              'in the White Hall Guards, later listed as a deserter. Which is the ancestor is not settled.',
         basis=('military', '@I242611467540@', 'Civil War, 1861-62'), pic='', approved=True),
    dict(id='buck-chaplain-atlanta', year=1864, pids=['@I242611468681@'],
         text='Charles Willis Buck Sr. was appointed chaplain of the 42nd Alabama in January 1864, his commission '
              'delivered through Gen. Johnston at Dalton, and was paid as chaplain for May, as the Atlanta '
              'campaign opened.',
         basis=('military', '@I242611468681@', 'Civil War, 1864'), pic='battle-atlanta', approved=True),
    dict(id='dismukes-barbour', year=1862, pids=['@I242611471538@'],
         text='Thomas Jefferson Dismukes enlisted in Barbour County, Alabama, in May 1862 at thirty-three, and '
              'followed the Army of Tennessee for the rest of the war.',
         basis=('military', '@I242611471538@', 'Civil War, 1862-65'), pic='', approved=True),
    dict(id='hardin-tattnall', year=1862, pids=['@I242611467268@'],
         text='William Warren Hardin Sr. appears on a Tattnall County, Georgia, militia muster roll of 4 March 1862.',
         basis=('military', '@I242611467268@', 'Civil War, 1862'), pic='', approved=True),
    dict(id='graden-missouri-militia', year=1863, pids=['@I240172307606@'],
         text='Frederick Graden, a Swiss immigrant known as Fritz, served in 1863 in one of five companies of Union '
              'militia raised in Cape Girardeau County, Missouri.',
         basis=('military', '@I240172307606@', 'Civil War, 1863'), pic='', approved=True),
    dict(id='schwab-home-guard', year=1863, pids=['@I240023089394@'],
         text='Frederick Schwab, known as Fritz, registered for the draft on 1 July 1863 and joined the Union '
              'Missouri Home Guard soon afterwards.',
         basis=('military', '@I240023089394@', 'Civil War, 1863'), pic='', approved=True),
    dict(id='gregory-forrest', year=1862, pids=['@I242190138127@'],
         text="William George Gregory's son said he rode with Forrest all through the war, at Sacramento, around "
              'Calhoun and at Vicksburg. His brother James Henry was taken at Fort Donelson and died a prisoner '
              'at Camp Butler.',
         basis=('military', '@I242190138127@', 'Civil War, 1861-65'), pic='battle-fort-donelson', approved=True),
    dict(id='worthington-lochry-quote', year=1781, pids=['@I242209901667@'],
         text='Of the day he was captured, William Worthington swore he saw Colonel Lochry "a few minutes after the '
              'surrender, tied & surrounded by the savages".',
         basis=('quote', '@I242209901667@'), pic='battle-lochry-s-defeat', approved=True),
    dict(id='howell-cripple-quote', year=1833, pids=['@I242213417444@'],
         text='A Revolutionary pension declaration records that "his Father and brother died in the Service of '
              'their Country and he himself was badly wounded".',
         basis=('quote', '@I242213417444@'), pic='', approved=True),
    dict(id='masterson-james-town-quote', year=1842, pids=['@I242788703578@'],
         text='Patrick Masterson, of the fight at Green Spring in 1781: "from this place we were marched to the '
              'Battle of James Town I was in this Battle".',
         basis=('quote', '@I242788703578@'), pic='', approved=True),
    dict(id='williams-substitutes-quote', year=1833, pids=['@I242272661494@'],
         text='Samuel Farrar Williams told the pension office: "I volunteered for 3 months & found the 2 '
              'substitutes for 15 more." His claim was rejected for too little service of his own.',
         basis=('quote', '@I242272661494@'), pic='', approved=True),
    dict(id='speer-worth-doing-quote', year=1900, pids=['@I240016590578@'],
         text='Of John Speer Jr. his family remembered: "whatever was worth doing was worth doing well".',
         basis=('quote', '@I240016590578@'), pic='', approved=True),
    dict(id='godbey-deliverance', year=1610, pids=['@I242798835405@'],
         text='Thomas Godbey Sr. reached Jamestown aboard the Deliverance, a ship the shipwrecked crew of the Sea '
              'Venture had built for themselves out of Bermuda cedar.',
         basis=('notable', 'reaches Jamestown aboard the Deliverance'), pic='ship-deliverance', approved=True),
    dict(id='alden-mayflower', year=1620,
         pids=['@I240016598442@', '@I240016598449@', '@I240016598649@'],
         text='John Alden, Priscilla Mullins and her father William Mullins all came on the Mayflower. William '
              'died that first winter; within a few years Priscilla had married Alden, the cooper hired at '
              'Southampton who chose to stay.',
         basis=('notable', 'arrive at Plymouth aboard the Mayflower'), pic='ship-mayflower', approved=True),
    dict(id='hitchcock-eliakim-baptized', year=1689, pids=['@I240015598365@'],
         text='Eliakim Hitchcock Sr. was baptized as an adult at the First Congregational Society in New Haven.',
         basis=('notable', 'Eliakim Hitchcock is baptized as an adult'), pic='', approved=True),
    dict(id='clay-to-kentucky', year=1787, pids=['@I242144606130@'],
         text='Marston Clay took his family over the mountains from Cumberland County, Virginia, to Jessamine '
              'County, Kentucky, four years after the Revolution ended.',
         basis=('notable', 'Marston Clay migrates with his family from Cumberland County'), pic='', approved=True),
    dict(id='clay-sells-mill', year=1803, pids=['@I242144606130@'],
         text='Marston Clay sold his mill at Lexington in 1803 and moved his family on again, to Henderson County '
              'at the far western edge of Kentucky.',
         basis=('notable', 'Marston Clay sells his mill in Lexington'), pic='', approved=True),
    dict(id='baskett-to-nicholas', year=1794, pids=['@I240024526553@'],
         text='Jesse Baskett moved his family from Fluvanna County, Virginia, to Nicholas County, Kentucky.',
         basis=('notable', 'Jesse Baskett migrates with his family'), pic='', approved=True),
    dict(id='robertson-port-tobacco', year=1809, pids=['@I242214311115@'],
         text='Thomas Robertson and Susannah Letchworth left Port Tobacco, Maryland, with their children for '
              'Kentucky; four years later he rode with Shelby to the Thames.',
         basis=('notable', 'Thomas Robertson and Susannah Letchworth move'), pic='', approved=True),
    dict(id='buck-selma', year=1858, pids=['@I242611471046@'],
         text='William Calmes Buck became pastor of the First Baptist Church of Selma, Alabama, and the next year '
              'founded a newspaper, The Baptist Correspondent.',
         basis=('notable', 'William Calmes Buck becomes pastor of the First Baptist Church of Selma'),
         pic='', approved=True),
    dict(id='raymond-to-michigan', year=1852, pids=['@I240015597693@', '@I240015597747@'],
         text='Lewis Raymond Sr. and Anna Eells Raymond left upstate New York for Michigan.',
         basis=('notable', 'Lewis Raymond Sr. and Anna Eells Raymond move'), pic='', approved=True),
    dict(id='hitchcock-doris-marry', year=1950, pids=['@I240014481745@', '@I240014571792@'],
         text='Albert Carl Hitchcock and Doris Sherwood married in New York City in 1950.',
         basis=('notable', 'Albert Carl Hitchcock and Doris Sherwood marry'), pic='', approved=True),
]
