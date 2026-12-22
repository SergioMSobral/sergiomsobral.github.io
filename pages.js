/* All the texts of the site, page by page, and the name of the drawing beside each one. */
/* ---------- the pages: newest first inside each group ---------- */
/* the links to the code appear by themselves when the page is on <name>.github.io */
const GH = (
  (h, p) =>
    h.endsWith('.github.io')
      ? 'https://github.com/' +
        h.slice(0, -10) +
        '/' +
        (p.split('/').find(x => x && !x.includes('.')) || h)
      : ''
)(location.hostname, location.pathname);

const code = (t, d) =>
  GH ? `<p><a href="${GH}${d}" target="_blank" rel="noopener">${t}</a></p>` : '';

const PAGES = [
  {
    id: 'start', g: '', nav: 'Start', date: 'Hello', h1: 1,
    title: 'Hi, I’m Sérgio.',
    steps: [[
      '', 'cube',
      `<p><span>I work in pensions in Lisbon, I studied applied maths, and I love optimising the way things are done.</span><span>When I get a repetitive task, my first thought is how to optimise it, and what I enjoy most is the puzzle.</span><span>I like to have the work running by itself, so that the errors show up quickly, I can group and fix them, and time is saved.</span></p><p><span>This site is here to show what I have accomplished with AI, in projects at home where I gave the direction and an AI did the building, next to the work from my jobs.</span><span>The projects at home started with keeping track of my expenses, and that is where the drawings come from: 3,531 squares, one for each line in my bank statements.</span></p>`
    ]]
  },

  {
    id: 'now',
    g: 'At work',
    nav: 'Marsh',
    date: '2025 – now',
    role: 'Retirement Actuarial Consulting Assistant',
    where: 'Marsh, Lisbon',
    when: 'Dec 2025 – now',
    title: 'Pensions, numbers and people',
    steps: [
      [
        'The numbers', 'check',
        `<p><span>I work with senior consultants and actuaries on pension calculations and analytical reports, within strict deadlines.</span><span>I manage and analyse large datasets in Excel, with pivot tables, formulas and more advanced functions.</span><span>I also handle confidential data, which we need in order to communicate with the client.</span></p><p>I check the data for problems such as calculation errors, and meeting the regulatory requirements is a team effort and an obligation for each of us.</p><p><span>I also develop dashboards, such as one that shows whether everything that should be sent to the client is in place.</span><span>A more complex one lets everyone mark and cross-check their holidays, and I built it without AI, only with Excel macros and formulas.</span></p>`
      ],
      [
        'The processes', 'pyramid',
        `<p>I contribute to the design of operational processes and workflows, and I use Power Automate for the tasks where it makes sense.</p><p><span>One example is the tracking of client emails: I built one automatic version myself and worked on another with others.</span><span>The tracking leaves out some internal messages, groups every conversation by subject and shows which ones are completed, so I can easily filter by client and by date.</span></p><p><span>The main challenge was the architecture, and I have learned that planning the structure first makes a tool easier to improve later.</span></p>`
      ],
      [
        'The people', 'ring',
        `<p>The clients are companies that we advise on their pension funds, and in this job I learned how to talk directly with them and help them.</p><p><span>What they ask most is how their pension fund is doing and how it could do better.</span><span>I prepare a script beforehand, so that I can explain it simply and at each client’s level of knowledge.</span></p><p><span>In the meetings I present results and answer questions, and I also prepare the material and follow up afterwards.</span><span>I support the consultants as well, so that the analyses and reports that reach each client are accurate.</span></p>`
      ]
    ]
  },

  {
    id: 'trainee',
    g: 'At work',
    nav: 'MetLife',
    date: '2023 – 24',
    role: 'Product Actuary Trainee',
    where: 'MetLife, Lisbon',
    when: 'Oct 2023 – Oct 2024',
    title: 'A year in product pricing',
    steps: [
      [
        'The daily work', 'lanes',
        `<p><span>This is where everything began for me, as a trainee in product pricing.</span><span>I looked after the daily operations, making sure that products were priced correctly and that the processes around them ran smoothly, with Microsoft Access, Excel and Power BI.</span></p><p>I kept the information that I gathered and sent as tidy as possible, with only what was essential to make the work easier, and I dealt directly with the people who did that work.</p><p><span>Along the way I simplified and optimised parts of the work, and I supported the actuarial analysis and product development with reports based on data.</span><span>I also took part in projects with other areas, which strengthened the way I work and communicate with other teams.</span></p>`
      ],
      [
        'Where it got stuck', 'funnel',
        `<p>I looked for the points where the work got stuck and designed ways to automate them, which reduced the repetitive tasks.</p><p><span>I also developed a project of my own in Excel VBA, mostly to automate steps that were done by hand, and it gave the team some time back.</span><span>By the end, those tasks were done in a matter of minutes.</span></p>`
      ],
      [
        'The reports', 'bars',
        `<p>I built dashboards in Power BI to show the sales trends, which made the reports quicker to prepare and clearer to read.</p><p><span>It was also the year in which I improved the most in Excel, SQL and Python, with more complex formulas, VBA scripts and charts.</span><span>I applied what I learned to the daily work, to optimise the processes and make the analysis more accurate.</span></p>`
      ]
    ]
  },

  {
    id: 'how',
    g: 'At home, with Claude',
    nav: 'How I use it',
    date: 'Since Nov',
    light: 1,
    role: 'Claude Code',
    where: 'Personal projects',
    when: 'Since Nov 2026',
    title: 'How I work with Claude',
    steps: [
      [
        'Why', 'two',
        `<p><span>It started with keeping track of my expenses, which meant gathering the data and organising it so that I could find things quickly.</span><span>Many of my own tasks at home were manual and took a lot of work, and now they run easily while I look at the results and find the discrepancies.</span></p><p><span>Nobody has every answer, so I value having the right expertise beside me, and that is what Claude gives me.</span><span>It is a tool that can improve my work a great deal, and it is my job to make good use of it.</span></p><p><span>If a team asked me to bring AI into its daily work, I would start from what the team needs and find out what is possible.</span><span>When the answer is that something cannot be done, I try to solve the problem in a different way.</span></p>`
      ],
      [
        'Who does what', 'three',
        `<p><span>I define the problem, decide what should be built and have the final say.</span><span>Claude Code, an AI that works with the files on my computer, does the building under my direction.</span></p><p><span>It can make simple mistakes, and it is my job to stop them.</span><span>The work runs, the errors are set aside for me, and I decide how to deal with them, because an AI may never fully know what I have in mind.</span></p><p>When the work is important, a second AI checks the first one before I decide.</p><p class="say">Before a big step, I ask whether this is the right method or whether we can improve on it.</p>`
      ],
      [
        'My rules', 'wall',
        `<p><span>To keep mistakes from getting through, I set clear rules for how AI works on my projects.</span><span>I make every payment myself, installations and messages always need my approval first, and a task only counts as done when there is evidence.</span></p><p><span>I also had critical rules turned into automatic blocks, which you can try on the next tab.</span><span>All of this is for my own projects at home: no work or client data has ever gone into Claude.</span></p><p class="say">When my finance data was reviewed, I asked to see each error, in simple terms, before it was changed.</p>`
      ],
      [
        'Try them', 'playrules',
        `<p><span>This is a small version of my real rules, for you to try: take the role of the AI, choose something to do and see what happens.</span><span>Some actions go straight through, some wait for my approval, and some are stopped by a block.</span></p><p class="mob"></p>`
      ],
      [
        'The test', 'rubik',
        `<p><span>The blocks that I approved were tested with 27 commands, which showed one gap, and it was closed and tested again.</span><span>Another block failed its first live test, and it was fixed and tested again on the same day.</span></p><p>The blocks do not cover every case, and I know where their limits are.</p><p class="say">I start with the plan and with what could go wrong, and the full work only begins after a review and a small first test.</p>`
      ]
    ]
  },

  {
    id: 'app',
    g: 'At home, with Claude',
    nav: 'Phone app',
    date: '21 Dec',
    light: 1,
    role: 'A prototype you can use',
    where: '',
    when: 'December 2026',
    title: 'My finances, on my phone',
    steps: [
      [
        'The problem', 'phone',
        `<p>My finance database is on my PC, and questions about spending come up when I am away from it, so I wanted to have it on my phone.</p><p><span>My first idea was for the phone to wake up the computer and show the data, with nothing saved on the phone.</span><span>My PC cannot be woken up over Wi-Fi, so I looked for a different solution.</span></p>`
      ],
      [
        'My thinking', 'phone',
        `<p><span>I chose an app of my own, with a copy of the data inside, which should refresh when the phone and the PC are on the same Wi-Fi.</span><span>I defined the first screen: all my spending at a glance, and one more level of detail with each press, down to the individual payment.</span></p><p>I usually prefer straight lines and sharp corners, but on a phone I accepted rounder shapes.</p><p class="say">What matters most is that the app works well and is pleasant to use.</p>`
      ],
      [
        'The year so far', 'phone',
        `<p><span>Besides the screens that I had defined, I gave Claude room to suggest a feature of its own.</span><span>It suggested a summary of the year as a short series of cards, which opens from the “2026 so far” button at the top of the app.</span></p><p>The swipe between months also became smoother: measured on the PC, its slowest moment went from over 200 milliseconds to 59.</p>`
      ],
      [
        'Try it', 'phone',
        `<p><span>This is the real prototype, so you can press a category, swipe between months, open the calendar or search for “café”.</span><span>The shops, the dates and the amounts are all invented.</span></p><p class="mob"></p><p>The version to install on the phone is still to be built, and so is the refresh over Wi-Fi, which is only imitated here.</p>${code('The code of this prototype is on GitHub','/tree/main/app')}`
      ]
    ]
  },

  {
    id: 'addon',
    g: 'At home, with Claude',
    nav: 'Team tool',
    date: '15 Dec',
    light: 1,
    role: 'An add-on for an online game',
    where: '',
    when: 'December 2026',
    title: 'A tool for teams of 40',
    steps: [
      [
        'The problem', 'crowd',
        `<p>An add-on is a small program that adds functions to a program that already exists, much like an add-in in Excel.</p><p><span>This one is for an online game, where teams of up to 40 people work together, and a few of them have to give everyone else a temporary advantage that runs out and has to be renewed.</span><span>Nobody could see in one place who was looking after whom, who was missing it, or when it would run out.</span></p><p>It is a coordination problem, because each person has their own deadline and only a few people look after all of them.</p>`
      ],
      [
        'My thinking', 'nine',
        `<p>My first brief asked for everything to be customisable, and the next day I reduced it to nine options.</p><p><span>The goal is a single button: each press renews the advantage for whoever needs it next, and the tool says when to press again.</span><span>I also asked for each person to see only what concerns their own role.</span></p>`
      ],
      [
        'The missed case', 'players',
        `<p><span>When someone leaves the game, the countdown on their advantage pauses until they return, and teams use that pause to keep it for later.</span><span>I asked whether the tool worked in that case, and it did not.</span></p><p>Claude designed a fix, which was reviewed and tested in a simulated game.</p><p>Each block in the drawing is a person, and you can press a few to make them leave.</p>`
      ],
      [
        'Does it work?', 'playaddon',
        `<p><span>The tool shares the information between the people who have it installed, and divides the work at the press of a button.</span><span>About a third of it is adapted from an add-on that already existed, and its author is credited.</span></p><p>It passed more than 4,000 checks in a simulated game, and another AI tested the part that shares information, with about 9,400 damaged or harmful messages among other tests, which revealed seven faults that Claude then fixed.</p><p>I have used earlier versions in the game, and the next step is to use the latest one with a full team.</p><p class="mob"></p>`
      ]
    ]
  },

  {
    id: 'disk',
    g: 'At home, with Claude',
    nav: 'Old disk',
    date: '11 Dec',
    light: 1,
    role: 'Tidying up 456 GB',
    where: '',
    when: 'December 2026',
    title: 'Putting a disk in order',
    steps: [
      [
        'The problem', 'disc0',
        `<p><span>My external disk held years of files: university work, photos, old backups, and many repeated copies.</span><span>There were almost 60,000 files, and for many of them this was my only copy.</span></p><p>I wanted each thing in its place, without repeated copies, and without losing anything on the way.</p>`
      ],
      [
        'The plan', 'pilot',
        `<p><span>I approved the new structure first, then a test with 41 files, and only then the full run.</span><span>My own categories stayed, and everything else was organised around them.</span></p><p class="say">A file only counts as a duplicate when it is certain to be a copy.</p><p>In the main clean-up, that meant that two files had to be identical in every single byte.</p>`
      ],
      [
        'The checks', 'disc1',
        `<p>The main move covered 25,143 files, and a second AI confirmed that none was lost and none was overwritten.</p><p><span>I still looked at the result myself, and found files dated 1987, which could not be right.</span><span>Claude found the cause, and there is now a rule that checks the dates.</span></p><p>I also found too many folders, some with only one picture inside, so there is now a written rule for when a folder may exist, and applying it took the photo folders from 457 to 252 in a single day.</p>`
      ],
      [
        'The result', 'disc2',
        `<p><span>By 21 December, the disk had gone from 59,782 files to 40,994, and from 456 GB to 394 GB, which includes some tidying that I did by hand.</span><span>Over 12,800 of the files were exact duplicates, and one copy of each was kept.</span></p><p>Every move that Claude made is on record, with the file, where it was and where it went, so it can be traced.</p>`
      ]
    ]
  },

  {
    id: 'paid',
    g: 'At home, with Claude',
    nav: 'Who has paid?',
    date: '6 Dec',
    light: 1,
    role: 'A shared cost',
    where: '',
    when: 'December 2026',
    title: 'Who has paid?',
    steps: [
      [
        'The problem', 'paid0',
        `<p>I share a regular cost with five friends, and each of them pays me back every three months.</p><p><span>To know who had paid, I would have to open the bank, look for five names and do the sums, every three months, for as long as we share it.</span><span>I wanted something that would keep track of it by itself.</span></p>`
      ],
      [
        'The solution', 'count',
        `<p><span>There is one shared calendar event, with a tick next to each name once that person has paid.</span><span>A small program reads my finance database on a daily schedule, works out who has paid and updates the event.</span></p><p><span>Claude built it, and it now runs without any AI.</span><span>The program sends only a date and five ticks, never an amount.</span></p>`
      ],
      [
        'Payments or euros', 'playpaid',
        `<p>People pay in different ways: some pay every time, and others send everything at once.</p><p><span>The first version counted payments, and a test with past payments showed that it was wrong for one friend.</span><span>It now counts euros, and in the same test it was right for all five.</span></p><p class="mob"></p><p>You can try both ways of counting, with invented names and payments.</p>`
      ],
      [
        'Does it work?', 'paid',
        `<p><span>I noticed that the calendar invitation covered only one date, so Claude fixed it, and I asked for everything to be reviewed again.</span><span>The program now passes 55 automatic tests, and the next step is to add two of the friends to every date.</span></p><p>The first real due date is in February 2027, so I will be able to confirm in March whether it worked.</p>`
      ]
    ]
  },

  {
    id: 'house',
    g: 'At home, with Claude',
    nav: 'My flat',
    date: '28 Nov',
    light: 1,
    role: 'A renovation, still on paper',
    where: '',
    when: 'November – December 2026',
    title: 'Planning a renovation',
    steps: [
      [
        'The goals', 'house',
        `<p>My flat is cold in the winter and it is small, and I want to renovate it myself, with some help.</p><p><span>My goals are a bigger kitchen, a bath and a shower, room for the laundry, storage for everything, and a flat that is warmer in the winter and still cool in the summer.</span><span>I also want the essentials to keep working in a power cut, because in the last national one I could still cook and have a bath.</span></p>`
      ],
      [
        'The plan', 'phases',
        `<p>At first, Claude started to draw layouts before there was a plan, so I stopped it and started again with the planning.</p><p><span>The project now has six phases, and each one says what it delivers and what I have to decide.</span><span>The works are set out in 15 steps, so that everything happens in the right order: pipes and cables before the tiles, and paint and floors at the end.</span></p><p>There are also 13 written safeguards, most of which say when they can be lifted, and nothing has been built yet.</p>`
      ],
      [
        'Facts first', 'claims',
        `<p>The building rules changed twice in one year, and I did not want to plan a renovation on assumptions.</p><p class="say">When something is not known, the answer has to come from facts, not from a guess.</p><p><span>Every obligation needed a source or was marked as unconfirmed, and every estimate had to be marked as an estimate.</span><span>Another AI then reviewed 47 claims one by one, and all of its corrections were applied.</span></p>`
      ],
      [
        'The sun', 'sun',
        `<p>Claude built a heat model with official climate data, and analysed 40,096 hours of weather records for the wind and the rain.</p><p><span>It also worked out how much sun reaches each window, and it estimates that the buildings around take about two-thirds of the hours of direct sun in midwinter.</span><span>You can press the drawing to see them go up.</span></p>`
      ],
      [
        'One degree', 'playflat',
        `<p><span>The most useful finding is that, by the model, insulation on its own would add only about 1 °C in January.</span><span>The range goes from 0.5 to 1.9 °C, and a second calculation gave 0.8, which is useful to know before paying for the work.</span></p><p class="mob"></p><p>No layout is final yet: I am waiting for the official plans, and some rooms still have to be measured by hand, because it is better to find a mistake on paper.</p>`
      ]
    ]
  },

  {
    id: 'money',
    g: 'At home, with Claude',
    nav: 'Finances',
    date: '22 Nov',
    light: 1,
    role: 'A personal finance database',
    where: '',
    when: 'November 2026 – now',
    title: 'Keeping track of my finances',
    steps: [
      [
        'The problem', 'heaps',
        `<p>My spending was spread over the bank, a meal card, bills, receipts and emails.</p><p><span>The first version put everything together, but it counted some payments twice, and it did not say why a payment had gone to one category and not to another.</span><span>So I started again, and asked for a better plan first.</span></p>`
      ],
      [
        'My thinking', 'cube',
        `<p>I want to see the numbers on one screen, and to press when I want to know more.</p><p>When a cost is shared, only my part counts, and when something is corrected, I can still see what was there before.</p><p class="say">I want the data shown clearly, without too much analysis around it.</p><p style="margin-top:2vh"><button type="button" class="do" data-open="play/finance.html" data-wide="1180">Open the finance page (invented data, made for a computer)</button></p>`
      ],
      [
        '3,531 lines', 'months',
        `<p><span>These are the 3,531 lines from the first page: 58 months of bank statements, which add up to the cent, line by line and month by month.</span><span>Each square is one line and each column is a month, and on a computer you can point at a month to see how many lines it has.</span></p><p>My meal card’s website only shows the last 60 transactions, so I wrote to the company to request all of my data, and they sent 137 transactions.</p>`
      ],
      [
        '143 links', 'links',
        `<p><span>At one point, the system had linked some money from friends to purchases that made no sense to share, so I asked for all 143 links to be checked again.</span><span>As a result, Claude removed 20 of them and switched off the automatic matching.</span></p><p class="say">An expense only counts as shared if it makes sense that it was.</p><p style="margin-top:2vh">Now the updates and the reports run on a schedule, and I receive a list of the questions that only I can answer.</p>`
      ],
      [
        'My emails', 'mail',
        `<p>I knew that Gmail could label and filter emails, but setting it all up is very manual, so Claude helped me to do it.</p><p><span>Receipts and bills now go to one place, where more than 120 filters label them by type of document and by company.</span><span>Before the originals were removed, 1,148 emails were matched with their copies, and none was missing.</span></p><p>When an advert got through one of the filters, I asked for the correct instructions to be written down: the rule now is to name the exact sender, and to check everything that a filter would catch before it is used.</p>`
      ]
    ]
  },

  {
    id: 'also',
    g: 'Besides work',
    nav: 'Beyond work',
    date: 'And more',
    role: 'Besides work',
    where: '',
    when: '',
    title: 'Beyond work',
    steps: [
      [
        'Maths', 'wave',
        `<p><span>I studied Applied Mathematics at Faculdade de Ciências, in Lisbon, from 2018 to 2023.</span><span>The degree included programming, statistics and databases.</span></p><p>In one group project, for example, we used Python to read and analyse GPS tracks.</p>`
      ],
      [
        'Tutoring', 'sum',
        `<p>I have been teaching maths since 2019, on my own and at a tutoring centre, to students from 11 to 18 years old.</p><p>I help them with the maths, and with how to study and get organised.</p>`
      ],
      [
        'Rugby', 'ball',
        `<p>I have played rugby for more than 15 years, at Clube de Rugby Técnico, and I have also been captain.</p>`
      ],
      [
        'Languages', 'hello',
        `<p>Portuguese is my native language, and I speak English at C2 level and Spanish at B2.</p>`
      ],
      [
        'Tools', 'sheet',
        `<p><b>At work:</b> Excel, with pivot tables, formulas, macros and more advanced functions, and Power Automate.</p><p><b>In my previous job:</b> Excel, VBA, Access, Power BI, SQL and Python.</p><p><b>At university:</b> Python, R, SQL and Excel.</p><p><b>At home:</b> Claude Code.</p>`
      ]
    ]
  },

  {
    id: 'contact',
    g: 'Besides work',
    nav: 'Contact',
    date: 'Write to me',
    role: 'Contact',
    where: '',
    when: '',
    title: 'Thank you for your visit',
    steps: [[
      '', 'thanks',
      `<p><span>If you would like to know how any of this was done, or which part was mine and which part was Claude’s, please write to me.</span><span>I would also be glad to show you the projects themselves.</span></p><p style="font-size:1.25em"><a href="mailto:sergio.sobral.m@gmail.com">sergio.sobral.m@gmail.com</a></p>${code('The code of this site is on GitHub','')}`
    ]]
  }
];
