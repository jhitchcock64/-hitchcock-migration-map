"""
Their own words: pull-quotes on person pages (James, 2026-12-12: piece 7 of the historical-images plan).

Words an ancestor wrote or swore to (kind 'own'), or at most one striking contemporary line about them ('about'),
checked word for word against the source named in 'verified'. Only published or public-record sources here;
family letters and stories stay behind the family password (they belong with the stories, not in this file).
Pension declarations are as the court clerk took them down, often in the third person. build_media.py writes
these into media.js (MEDIA.q).
"""

QUOTES = [{'pid': '@I242209901667@',
  'name': 'William Worthington',
  'quote': 'he saw Colonel Lochry a few minutes after the surrender, tied & surrounded by the savages - but he was '
           'shortly afterwards led away by the Indians',
  'kind': 'own',
  'speaker': '',
  'context': "from his 1833 pension declaration, Muhlenberg County, Kentucky, on Lochry's defeat on the Ohio, August "
             '1781 (sworn statement, written in the third person)',
  'date': '1833',
  'source': 'Pension application of William Worthington S1272 (NARA M804), declaration, Muhlenberg Co. Ky. Court, 24 '
            'Jun 1833; transcribed by Will Graves, Southern Campaigns American Revolution Pension Statements',
  'url': 'https://revwarapps.org/s1272.pdf',
  'verified': "Opened revwarapps.org/s1272.pdf (pdftotext) and matched word for word. Will Graves's revwarapps "
              'transcriptions say spelling and punctuation are corrected in some places; checked against that '
              'transcription, not the NARA image.'},
 {'pid': '@I242213417444@',
  'name': 'Lewis Howell',
  'quote': 'his Father and brother died in the Service of their Country and he himself was badly wounded and made a '
           'cripple for life',
  'kind': 'own',
  'speaker': '',
  'context': 'from his petition to the Governor and Council of Virginia for bounty land, about 1833 (signed for him '
             'by his attorney, Willis Morgan)',
  'date': '1833',
  'source': 'Pension application of Lewis Howel (Howell) W9719 (NARA M804), transcribed by Will Graves, Southern '
            'Campaigns American Revolution Pension Statements; petition for bounty land, Library of Virginia '
            'rejected/bounty-land papers, reported on 11 Apr 1834',
  'url': 'https://revwarapps.org/w9719.pdf',
  'verified': 'Opened revwarapps.org/w9719.pdf and matched word for word. Undated in the transcription; supporting '
              "depositions May-June 1833, commissioner's report 11 Apr 1834. Will Graves's revwarapps transcriptions "
              'say spelling and punctuation are corrected in some places; checked against that transcription, not '
              'the NARA image.'},
 {'pid': '@I242228087110@',
  'name': 'William Howell Jr.',
  'quote': 'William Howell and General Daniel Morgan were once Waggoners as he has understood together [...] and '
           'while in service he died of the Small Pox',
  'kind': 'about',
  'speaker': 'Daniel Ashby Sr., a neighbour and Revolutionary veteran, in a sworn deposition',
  'context': "deposition of Daniel Ashby, Hopkins County, Kentucky, May 1833, in his son Lewis Howell's bounty-land "
             'claim',
  'date': '1833',
  'source': 'Deposition of Daniel Ashby Sr., attested Hopkins Co., Ky., 11 May 1833, in the papers of Lewis Howell '
            'W9719 (Library of Virginia bounty-land records), transcribed by Will Graves',
  'url': 'https://revwarapps.org/w9719.pdf',
  'verified': "Opened revwarapps.org/w9719.pdf and matched word for word; the cut drops 'which induced General "
              'Howell [sic, Morgan] to appoint or procure to be appointed said William Howell a Wagon Master, and '
              "that during his service as Wagon Master'. Will Graves's revwarapps transcriptions say spelling and "
              'punctuation are corrected in some places; checked against that transcription, not the NARA image.'},
 {'pid': '@I240022524222@',
  'name': 'Henry Helm Floyd',
  'quote': 'at that time General Washington was Commander in cheaf & had Cornwallace enclosed in little York [...] '
           'he was discharged & returned home a short time before the surrender of Cornwallace',
  'kind': 'own',
  'speaker': '',
  'context': 'from his 1833 pension declaration, Union County, Kentucky: his militia tour of fall 1781 (third '
             'person)',
  'date': '1833',
  'source': 'Pension application of Henry H. Floyd S31030 (NARA M804), declaration, Union Co., Ky., 21 Oct 1833; '
            'transcribed and annotated by C. Leon Harris, Southern Campaigns American Revolution Pension Statements',
  'url': 'https://revwarapps.org/s31030.pdf',
  'verified': "Opened revwarapps.org/s31030.pdf and matched Harris's transcription (original spelling kept; his "
              '[sic] note left out); a second transcription in the same PDF by F. A. Weyler agrees in substance.'},
 {'pid': '@I242788703578@',
  'name': 'Patrick Masterson',
  'quote': 'from this place we were marched to the Battle of James Town I was in this Battle',
  'kind': 'own',
  'speaker': '',
  'context': 'from his 1842 pension declaration, Morgan County, Kentucky',
  'date': '1842',
  'source': 'Pension application of Patrick Masterson R7012 (NARA M804), declaration, Morgan Co., Ky., 6 Jun 1842; '
            'transcribed by Will Graves, Southern Campaigns American Revolution Pension Statements',
  'url': 'https://revwarapps.org/r7012.pdf',
  'verified': "Opened revwarapps.org/r7012.pdf and matched word for word. Will Graves's revwarapps transcriptions "
              'say spelling and punctuation are corrected in some places; checked against that transcription, not '
              'the NARA image.'},
 {'pid': '@I242272661494@',
  'name': 'Samuel Farrar Williams',
  'quote': 'I volunteered for 3 months & found the 2 substitutes for 15 more.',
  'kind': 'own',
  'speaker': '',
  'context': "his answer to the court's questions on his 1833 pension claim, Henderson County, Kentucky (the claim "
             'was rejected)',
  'date': '1833',
  'source': 'Pension application of Samuel F. Williams R11618 (NARA M804; rejected), declaration and '
            'interrogatories, Henderson Co., Ky., 22 Jul 1833; transcribed by Will Graves, Southern Campaigns '
            'American Revolution Pension Statements',
  'url': 'https://revwarapps.org/r11618.pdf',
  'verified': "Opened revwarapps.org/r11618.pdf and matched word for word. Will Graves's revwarapps transcriptions "
              'say spelling and punctuation are corrected in some places; checked against that transcription, not '
              'the NARA image.'},
 {'pid': '@I242611467697@',
  'name': 'John Snow',
  'quote': 'My family consists of my wife, named Mary aged about 68 years who is entirely helpless and blind and has '
           'been so for upwards of two years',
  'kind': 'own',
  'speaker': '',
  'context': 'from his 1821 statement of property and family, Orange County, Virginia',
  'date': '1821',
  'source': 'Pension application of John Snow S38391 (NARA M804), schedule and statement sworn before the Orange '
            'Co., Va., court, 26 Feb 1821; transcribed by Will Graves, Southern Campaigns American Revolution '
            'Pension Statements',
  'url': 'https://revwarapps.org/s38391.pdf',
  'verified': 'Opened revwarapps.org/s38391.pdf and matched word for word; WikiTree Snow-2968 (via its API) quotes '
              "the same words. Will Graves's revwarapps transcriptions say spelling and punctuation are corrected in "
              'some places; checked against that transcription, not the NARA image.'},
 {'pid': '@I242611576972@',
  'name': 'Jacob Parkerson',
  'quote': 'This declarant was then marched against Stony Point which was stormed at the point of the bayonet.',
  'kind': 'own',
  'speaker': '',
  'context': 'from his 1835 pension declaration, Pulaski County, Georgia: Stony Point, July 1779',
  'date': '1835',
  'source': 'Pension application of Jacob Parkerson S31902 (NARA M804), declaration, Pulaski Co., Ga., 20 Apr 1835; '
            'transcribed by Will Graves, Southern Campaigns American Revolution Pension Statements',
  'url': 'https://revwarapps.org/s31902.pdf',
  'verified': "Opened revwarapps.org/s31902.pdf and matched word for word (transcriber's bracketed date left out). "
              "Will Graves's revwarapps transcriptions say spelling and punctuation are corrected in some places; "
              'checked against that transcription, not the NARA image.'},
 {'pid': '@I240016590471@',
  'name': 'John Grove Speer',
  'quote': 'Can you imagine my feelings when I realized that, I stood where my father and his mother stood, and '
           'drank from the fountain from which they quenched their thirst, long, long ago.',
  'kind': 'own',
  'speaker': '',
  'context': 'from his memoir, written at 91: his 1898 visit to the old Cloyd place on Little Pitman Creek, Taylor '
             'County, Kentucky',
  'date': '1900',
  'source': 'John Grove Speer, M.D., Reminiscences of the Speer Family (Lexington, Ky.: Blue Grass Printing Co., '
            '1900), p. 59',
  'url': '',
  'verified': 'Read on the page scan C:/Users/james/genealogy-research/sources/speer_pages/p061.png (book p. 59); '
              'OCR at sources/speer_reminiscences_1900.txt line 413. Printed book, but no online copy found '
              "(archive.org search empty); James's copy only."},
 {'pid': '@I240016590578@',
  'name': 'John Speer Jr.',
  'quote': 'Whatever he undertook to do he tried to do well, and used to say whatever was worth doing was worth '
           'doing well, and he never liked to see any work slighted, botched, or poorly done.',
  'kind': 'about',
  'speaker': 'his son, John Grove Speer, M.D.',
  'context': "his son's memoir, 1900, remembering him",
  'date': '1900',
  'source': 'John Grove Speer, M.D., Reminiscences of the Speer Family (Lexington, Ky.: Blue Grass Printing Co., '
            '1900), pp. 26-27',
  'url': '',
  'verified': 'Read on the page scans C:/Users/james/genealogy-research/sources/speer_pages/p026.png and p027.png '
              '(book pp. 26-27). Written by his son in 1900, 44 years after his death: not strictly contemporary.'},
 {'pid': '@I240016598649@',
  'name': 'William Mullins',
  'quote': 'desiringe them that he would have an eye over my wife and children to be as fathers and freindes to '
           'them; Allsoe to have a speciall eye to my man Robert wch hathe not so approved himselfe as I would he '
           'should have done.',
  'kind': 'own',
  'speaker': '',
  'context': 'from his will, made at Plymouth before his death on 21 February 1621',
  'date': '1621',
  'source': 'Will of William Mullins, Plymouth, 1621 (the surviving copy, witnessed by John Carver, Giles Heale and '
            'Christopher Jones), transcribed by Pilgrim Hall Museum',
  'url': 'https://www.pilgrimhall.org/wp-content/uploads/2024/06/William_Mullins_Will.pdf',
  'verified': 'Opened the Pilgrim Hall PDF (pdftotext) and matched word for word.'},
 {'pid': '@I242611468681@',
  'name': 'Charles Willis Buck Sr.',
  'quote': 'Destroy it from the land by forbidding it made and sold; and we shall soon have no drunkards to convert '
           'and save.',
  'kind': 'own',
  'speaker': '',
  'context': 'closing his column for prohibition in the Crystal Fount, the temperance paper he edited at Tuscaloosa, '
             'Alabama',
  'date': '1873',
  'source': 'C. W. Buck, column dated 3 Oct 1873, The Crystal Fount (Tuscaloosa, Ala.), 3 Nov 1873; as quoted from '
            "the family's copy by Gordon Buck Jr., Buck Family of Virginia blog, 'Charles Willis Buck and the "
            "Crystal Fount' (19 Jan 2020)",
  'url': 'https://buckfamilyofvirginia.blogspot.com/2020/01/charles-willis-buck-and-crystal-fount.html',
  'verified': 'Opened the blog post and matched its quotation word for word; not checked against the newspaper (the '
              "family's issue may be the only copy)."},
 {'pid': '@I242087821909@',
  'name': 'Samuel Eells',
  'quote': 'in spite of all that Capt. Eels, Church, or Earl could say, argue, plead, or beg, some body else that '
           "had more Power in their hands improv'd it",
  'kind': 'about',
  'speaker': 'Benjamin Church, who served alongside him',
  'context': "Church's account of the Indians who surrendered to Captain Eells at Dartmouth in 1675 and were then "
             'sold out of the country',
  'date': '1716',
  'source': "Benjamin Church, Entertaining Passages Relating to Philip's War (Boston, 1716), ed. Henry Martyn Dexter "
            "as The History of King Philip's War (Boston, 1865), pp. 44-45",
  'url': 'https://archive.org/details/historyofkingphichur',
  'verified': 'Matched in the archive.org text of the 1865 Dexter edition (historyofkingphichur_djvu.txt, lines '
              "4516-4518); long s printed as s. The original continues across a page break: 'improv'd it; and "
              "without any regard to the promises made them...'"},
 {'pid': '@I242212388601@',
  'name': 'Henry Souther Sr.',
  'quote': 'My father Henry Souther was at the battle of New Orleans, and walked all the way from there home, 1000 '
           'miles.',
  'kind': 'about',
  'speaker': 'his son, William Souther (aged 69), in a letter',
  'context': "from his son's letter to the Garr family genealogist, Constance, Kentucky, 7 Nov 1890",
  'date': '1890',
  'source': 'William Souther to John Wesley/John Calhoun Garr, Constance, Ky., 7 Nov 1890, printed in J. C. Garr, '
            'Genealogy of the Descendants of John Gar (Cincinnati, 1894), p. 595',
  'url': 'https://archive.org/details/genealogyofdesce00garr',
  'verified': 'Matched in the archive.org text of the 1894 book (genealogyofdesce00garr_djvu.txt, line 108999); page '
              'from the running heads (594/596).'}]
