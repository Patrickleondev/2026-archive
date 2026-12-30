export interface Story { from: string; to: string; focus: string; title: string; text: string[]; photo?: { src: string; alt: string; w: number; h: number; tall?: boolean }; link?: [string, string]; wide?: boolean }

export const STORIES: Story[] = [
  {
    from: '2026-02-05', to: '2026-02-10', focus: '2026-02-07',
    title: 'The day I finished my site seven times',
    text: [
      'Saturday 7 February has 52 commits, the most of any day this year. The first is at 00:36 and the last at 22:55. I was putting my portfolio online.',
      'Seven of the messages contain the word "final". Seventeen start with "fix". I have committed to it 80 more times since.',
    ],
    link: ['https://patrickleondev.github.io/portfolio/', 'See the site'],
  },
  {
    from: '2026-04-20', to: '2026-04-26', focus: '2026-04-24',
    title: 'A djinn, a kora and a Yoruba virtual machine',
    text: [
      'A CTF, short for capture the flag, is a hacking competition: you break into programs built for the occasion, and each one hides a line of text, the flag, that proves you got in. In April I played the ECOWAS CTF, with 1,035 people registered across West Africa.',
      'I was ITACHI in a team of three called DarkPulse and took the reverse engineering, which means working out what a program does without having its source code.',
      'The challenges had names like Djinn, Ngoma and Yoruba VM. I solved all four in the reverse engineering category, then spent the 24th and 25th publishing how I did it, so the next person has somewhere to start.',
    ],
    photo: { src: 'photos/stats.jpeg', alt: 'Scoreboard of the ECOWAS CTF by category. Reverse Engineering shows 4 out of 4 solved.', w: 1540, h: 516 },
    link: ['https://patrickleondev.github.io/portfolio/blog/', 'Read how I solved them'],
  },
  {
    from: '2026-05-11', to: '2026-05-19', focus: '2026-05-16',
    title: 'Gold is the colour of a job',
    text: [
      'Most of the gold in this cloth is KYA-Energy, a solar company in Lomé. I arrived as an intern and stayed as a contractor, building the internal software its departments use for leave requests, purchases and stock.',
      'From 10 to 19 May I committed to it every single day.',
      'This is work for a company, so those days only carry a number. Their commit messages are not in the data.',
    ],
  },
  {
    from: '2026-07-10', to: '2026-07-18', focus: '2026-07-14',
    title: 'Five interns and a lab for the national agency',
    text: [
      'In July and August I was an intern at the Agence Nationale de la Cybersécurité (ANCy), the national cybersecurity agency of Togo, supervised by Cyber Defense Africa.',
      'Five of us designed and set up a cybersecurity lab for the agency, split into separate zones with malware analysis, penetration testing and the security operations centre each on their own network. We built it on virtual machines first, then on the real equipment.',
      'It is ten commits here, the black and gold checks between 13 and 17 July. As with KYA, I show how many and not what they say.',
    ],
  },
  {
    from: '2026-08-13', to: '2026-08-21', focus: '2026-08-17',
    title: 'Two hacking competitions that left no thread',
    text: [
      'This stretch of August looks idle. On the 17th I was playing HackerLab, a capture the flag from Benin, with my team. I was taking apart the program of an industrial control station to find its weak point, then writing the Python script that uses it to take control. All of it on a machine made for the game.',
      'A month later came Holmes, by Hack The Box, which I played alone. There you are the investigator. One case was the software of a car dashboard with malware hidden inside. I followed it through its encrypted stages until I had answered all 20 questions, and finished the notes after one in the morning.',
      'I committed none of it, so the cloth does not know about either one.',
    ],
  },
  {
    from: '2026-09-05', to: '2026-09-15', focus: '2026-09-11', wide: true,
    title: 'The warp changes',
    text: [
      'On a loom, the warp is what is already there before you start working. Mine was red until 11 September, when I landed in France.',
      'Git noticed too. My last commit stamped with the time of Lomé is from 8 September. The next ones, on the 19th, say +02:00.',
      'Classes at CY Cergy had started on 31 August. I walked in on the 14th, in week three.',
    ],
  },
  {
    from: '2026-11-04', to: '2026-11-14', focus: '2026-11-06',
    title: 'A map of a place I had just met',
    text: [
      'For the mobile course we built an Android app that guides you around the university sites. It follows your walk, draws the route to a building and stops when you arrive. I had been in the city for eight weeks when the first version went in.',
    ],
    photo: { src: 'photos/02_map.jpg', alt: 'Campus Explorer on Android: a map of Cergy with the university sites marked.', w: 540, h: 1200, tall: true },
    link: ['https://github.com/Asma-bey/campus-Explorer', 'See the code'],
  },
  {
    from: '2026-11-21', to: '2026-11-28', focus: '2026-11-24',
    title: 'Two small rows for one long day',
    text: [
      'On 24 November we tested our network of charging stations in the lab: a Java server, a Python client, a PHP site and one shared database. One page refused to load.',
      'My PostgreSQL at home was newer than the one at school, and the older one would not round that number. The fix is a single cast, committed at 18:06. Three minutes later the page opened.',
    ],
    photo: { src: 'photos/2_serveur_journal.jpg', alt: 'Photo of a lab screen showing the log of the Java server while charging stations connect.', w: 1800, h: 1288 },
    link: ['https://github.com/Patrickleondev/ProjetBD_SAE_Cergy', 'See the code'],
  },
  {
    from: '2026-12-09', to: '2026-12-19', focus: '2026-12-14', wide: true,
    title: 'What the cloth cannot show',
    text: [
      'From 14 to 18 December there is nothing but blue. Those were my exams. October looks almost as empty. I had two missed weeks to catch up on and an algorithms midterm on 4 November, and neither of those happens in Git.',
      'I could have invented a motif to fill those rows. I left them plain, because a commit graph would do the same and you should know what it misses.',
    ],
  },
];
