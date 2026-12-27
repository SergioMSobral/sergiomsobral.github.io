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
  /* the start page: one sentence and three doors, each with a drawing (MAKE.doors) */
  {
    id: 'start', g: '', nav: 'Start', date: 'Hello', h1: 1, home: 1,
    title: 'Hi, I’m Sérgio.',
    steps: [[
      '', 'doors',
      `<p>I work in pensions in Lisbon, I studied applied maths, and I love optimising the way things are done.</p><div class="doors"><a href="#now"><i></i><b>My work</b><span>Pensions now, product pricing before</span></a><a href="#how"><i></i><b>Projects with Claude</b><span>I give the direction, an AI does the building</span></a><a href="#house"><i></i><b>My flat</b><span>A renovation, still on paper: look inside</span></a></div>`
    ]]
  },

  /* the page behind the start page: not in the bar, the next one after the doors */
  {
    id: 'hello', g: '', nav: 'About this site', date: '', sub: 1,
    title: 'About this site',
    steps: [[
      '', 'cube',
      `<p><span>This site shows what I have accomplished with AI at home, next to the work from my jobs.</span><span>The first project was keeping track of my expenses, and the drawings come from it: 3,531 squares, one for each line in my bank statements.</span></p><p>When I get a repetitive task, my first thought is how to optimise it, and what I enjoy most is the puzzle.</p>`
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
        `<p>I work with senior consultants and actuaries on pension calculations and analytical reports, within strict deadlines.</p><p><span>I manage and analyse large datasets in Excel, and I check the data for problems such as calculation errors.</span><span>Meeting the regulatory requirements is a team effort and an obligation for each of us.</span></p><p>I also built a dashboard where everyone marks and cross-checks their holidays, without AI, only with Excel macros and formulas.</p>`
      ],
      [
        'The processes', 'pyramid',
        `<p>I contribute to the design of operational processes, and I use Power Automate for the tasks where it makes sense.</p><p>One example is the tracking of client emails: I built one automatic version myself, which groups every conversation by subject and shows which ones are completed, and I worked with others on another.</p><p>I have learned that planning the structure first makes a tool easier to improve later.</p>`
      ],
      [
        'The people', 'ring',
        `<p>The clients are companies that we advise on their pension funds, and what they ask most is how their fund is doing and how it could do better.</p><p>I prepare a script beforehand, so that I can explain it simply and at each client’s level of knowledge.</p><p>In the meetings I present results and answer questions, and I also prepare the material and follow up afterwards.</p>`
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
        `<p>This is where everything began for me, as a trainee in product pricing: I made sure that products were priced correctly and that the processes around them ran smoothly, with Microsoft Access, Excel and Power BI.</p><p>I supported the actuarial analysis and product development with reports based on data, and I also took part in projects with other areas.</p>`
      ],
      [
        'Where it got stuck', 'funnel',
        `<p>I looked for the points where the work got stuck and designed ways to automate them, which reduced the repetitive tasks.</p><p>I also developed a project of my own in Excel VBA, mostly to automate steps that were done by hand, and by the end those tasks were done in a matter of minutes.</p>`
      ],
      [
        'The reports', 'bars',
        `<p>I built dashboards in Power BI to show the sales trends, which made the reports quicker to prepare and clearer to read.</p><p>It was also the year in which I improved the most in Excel, SQL and Python, and I applied what I learned to the daily work.</p>`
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
        `<p>Many of my own tasks at home were manual and took a lot of work, and now they run easily while I look at the results.</p><p>Nobody has every answer, so I value having the right expertise beside me, and that is what Claude gives me.</p><p>If a team asked me to bring AI into its daily work, I would start from what the team needs.</p>`
      ],
      [
        'Who does what', 'three',
        `<p>I define the problem, decide what should be built and have the final say, and Claude Code, an AI that works with the files on my computer, does the building.</p><p>It can make simple mistakes, and it is my job to stop them.</p><p>When the work is important, a second AI checks the first one before I decide.</p>`
      ],
      [
        'My rules', 'wall',
        `<p><span>To keep mistakes from getting through, I set clear rules for how AI works on my projects.</span><span>I make every payment myself, installations and messages always need my approval first, and a task only counts as done when there is evidence.</span></p><p>All of this is for my own projects at home: no work or client data has ever gone into Claude.</p>`
      ],
      [
        'Try them', 'playrules',
        `<p><span>This is a small version of my real rules, for you to try: take the role of the AI, choose something to do and see what happens.</span><span>Some actions go straight through, some wait for my approval, and some are stopped by an automatic block.</span></p><p class="mob"></p>`
      ],
      [
        'The test', 'rubik',
        `<p><span>I had critical rules turned into automatic blocks, and the ones that I approved were tested with 27 commands.</span><span>That showed one gap, which was closed and tested again.</span></p><p>The blocks do not cover every case, and I know where their limits are.</p><p class="say">I start with the plan and with what could go wrong, and the full work only begins after a review and a small first test.</p>`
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
        `<p>My finance database is on my PC, and questions about spending come up when I am away from it, so I wanted to have it on my phone.</p><p>My first idea was for the phone to wake up the computer and show the data, but my PC cannot be woken up over Wi-Fi, so I looked for a different solution.</p>`
      ],
      [
        'My thinking', 'phone',
        `<p>I chose an app of my own, with a copy of the data inside, which should refresh when the phone and the PC are on the same Wi-Fi.</p><p>I defined the first screen: all my spending at a glance, and one more level of detail with each press, down to the individual payment.</p><p class="say">What matters most is that the app works well and is pleasant to use.</p>`
      ],
      [
        'The year so far', 'phone',
        `<p>Besides the screens that I had defined, I gave Claude room to suggest a feature of its own.</p><p>It suggested a summary of the year as a short series of cards, which opens from the “2026 so far” button at the top of the app.</p>`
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
        `<p>An add-on is a small program that adds functions to another one, much like an add-in in Excel.</p><p><span>This one is for an online game with teams of up to 40 people, where a few of them have to keep renewing a temporary advantage for everyone else.</span><span>Nobody could see in one place who was missing it, or when it would run out.</span></p>`
      ],
      [
        'My thinking', 'nine',
        `<p>My first brief asked for everything to be customisable, and the next day I reduced it to nine options.</p><p>The goal is a single button: each press renews the advantage for whoever needs it next, and the tool says when to press again.</p>`
      ],
      [
        'The missed case', 'players',
        `<p>When someone leaves the game, the countdown on their advantage pauses until they return, and teams use that pause to keep it for later.</p><p>I asked whether the tool worked in that case, and it did not, so Claude designed a fix, which was reviewed and tested in a simulated game.</p>`
      ],
      [
        'Does it work?', 'playaddon',
        `<p>The tool passed more than 4,000 checks in a simulated game.</p><p>I have used earlier versions in the game itself, and the next step is to use the latest one with a full team.</p><p>About a third of it is adapted from an add-on that already existed, and its author is credited.</p><p class="mob"></p>`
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
        `<p>I approved the new structure first, then a test with 41 files, and only then the full run.</p><p>My own categories stayed, and everything else was organised around them.</p><p class="say">A file only counts as a duplicate when it is certain to be a copy.</p>`
      ],
      [
        'The checks', 'disc1',
        `<p>The main move covered 25,143 files, and a second AI confirmed that none was lost and none was overwritten.</p><p>I still looked at the result myself and found files dated 1987, which could not be right, so Claude found the cause, and there is now a rule that checks the dates.</p>`
      ],
      [
        'The result', 'disc2',
        `<p>By 21 December, the disk had gone from 59,782 files to 40,994, and from 456 GB to 394 GB, which includes some tidying that I did by hand.</p><p>Over 12,800 of the files were exact duplicates, and one copy of each was kept.</p><p>Every move that Claude made is on record, so it can be traced.</p>`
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
        'Look inside', 'playinside',
        `<p>I wanted to understand what I really want for the kitchen and the bathroom before any building starts, so Claude made a 3D model of the flat that I can walk through.</p><p>My rules are simple: the cabinets have to line up with everything around them, and it all has to be as compact as possible.</p><p class="mob"></p><p>These views show an idea, because some sizes still have to be confirmed.</p>`
      ],
      [
        'The goals', 'house',
        `<p>My flat is cold in the winter and it is small, and I want to renovate it myself, with some help.</p><p>My goals are a bigger kitchen, a bath and a shower, room for the laundry, storage for everything, and a flat that is warmer in the winter and still cool in the summer.</p>`
      ],
      [
        'The plan', 'phases',
        `<p>At first, Claude started to draw layouts before there was a plan, so I stopped it and started again with the planning.</p><p><span>The project has six phases, and nothing has been built yet.</span><span>The works are set out in 13 steps, so that everything happens in the right order: pipes and cables before the tiles, and paint and floors at the end.</span></p>`
      ],
      [
        'Facts first', 'claims',
        `<p>The building rules changed twice in one year, and I did not want to plan a renovation on assumptions.</p><p class="say">When something is not known, the answer has to come from facts, not from a guess.</p><p><span>Every obligation needed a source or was marked as unconfirmed.</span><span>Another AI then reviewed 47 claims one by one, and all of its corrections were applied.</span></p>`
      ],
      [
        'The sun', 'sun',
        `<p>Claude built a heat model with official climate data, and worked out how much sun reaches each window.</p><p>It estimates that the buildings around take about two-thirds of the hours of direct sun in midwinter, and you can press the drawing to see them go up.</p>`
      ],
      [
        'One degree', 'playflat',
        `<p>The most useful finding is that, by the model, insulation on its own would add only about 1 °C in January, which is good to know before paying for the work.</p><p class="mob"></p><p>No layout is final yet: I am waiting for the official plans, and some rooms still have to be measured by hand, because it is better to find a mistake on paper.</p>`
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
        `<p>Each square is one line from my bank and each column is a month: 3,531 lines in 58 months, which add up to the cent.</p><p>My meal card’s website only shows the last 60 transactions, so I wrote to the company to request all of my data, and they sent 137 transactions.</p>`
      ],
      [
        '143 links', 'links',
        `<p><span>At one point, the system had linked some money from friends to purchases that made no sense to share, so I asked for all 143 links to be checked again.</span><span>As a result, Claude removed 20 of them and switched off the automatic matching.</span></p><p>Now the updates and the reports run on a schedule, and I receive a list of the questions that only I can answer.</p>`
      ],
      [
        'My emails', 'mail',
        `<p>I knew that Gmail could label and filter emails, but setting it all up is very manual, so Claude helped me to do it.</p><p>Receipts and bills now go to one place, where more than 120 filters label them by type of document and by company.</p><p>Before the originals were removed, each of the 1,148 emails was matched with its copy, and none was missing.</p>`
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
