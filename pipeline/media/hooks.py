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
       approved=False)   # True once James approves it (all 33 approved 2026-12-14)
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
]
