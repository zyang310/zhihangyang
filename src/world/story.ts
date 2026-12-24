// The timelines under "My story" on the computer. The older bookshelf site keeps its own version, in src/data/books.ts.

/** One stop on a timeline. */
export interface Step {
  when: string;
  title: string;
  /** [[id|text]] links to a window on the computer, or to a place in the room like map/japan. */
  body: string;
  /** Windows on the computer to go to from here, shown with their icons. */
  see?: string[];
  /** Still to come. */
  ahead?: boolean;
}

const BEFORE_COLLEGE = {
  body: `Hello world! This is Zhi. My parents are from the countryside of China, in a village outside of Fuzhou, Fujian Province.`,
  timeline: [
    {
      when: '2004',
      title: 'Born in Brooklyn',
      body: `I was born in a hospital in Brooklyn, [[map/usa/new-york|New York]].`,
    },
    {
      when: 'Early years',
      title: 'Growing up in China',
      body: `My parents sent me to live with my grandparents in the countryside outside [[map/china/fuzhou|Fuzhou]]. I learned to speak Mandarin there, and even went to pre-school.`,
    },
    {
      when: '2010–2011',
      title: 'Back to the US',
      body: `I came back and started first grade.`,
    },
    {
      when: '2012',
      title: 'Moving to New Bern',
      body: `My family moved to [[map/usa/new-bern|New Bern]], North Carolina, to open a Chinese restaurant. I started second grade, made new friends and helped out at the restaurant after school. It's also where I started learning the [[piano|piano]].`,
      see: ['restaurant'],
    },
    {
      when: '2016',
      title: 'Middle school',
      body: `I competed in my district's Battle of the Books, where we took 4th place out of 26 teams. That's where I developed a love for [[shelf|reading]].`,
    },
    {
      when: '2019',
      title: 'Craven Early College',
      body: `I started at a high school that lets its students take college courses.`,
    },
    {
      when: '2020',
      title: 'My first computer',
      body: `It was a challenging year because of the pandemic, but I bought my first computer with savings from working at the restaurant. I started learning to program, and developed a passion for technology.`,
    },
    {
      when: '2022–2023',
      title: 'Senior year',
      body: `I applied to colleges while working part-time at the restaurant. I was also in the Junior Honor Society, Junior Civitan and Science Olympiad.`,
    },
    {
      when: '2023',
      title: 'Off to UNC',
      body: `I graduated from high school and started at UNC Chapel Hill.`,
      see: ['college'],
    },
  ] satisfies Step[],
};

const COLLEGE = {
  body: `I'm studying computer science at UNC Chapel Hill, with a minor in Chinese to bridge the gap between my two backgrounds.`,
  timeline: [
    {
      when: 'Fall 2023',
      title: 'Starting at UNC',
      body: `I began with COMP 110, the introductory class, and went to my first hackathon, Hack110. Piecing together a project from scratch in so little time was incredible, and quite humbling.`,
    },
    {
      when: 'Spring 2024',
      title: 'Data structures and algorithms',
      body: `I took it alongside discrete structures, and volunteered for Pearl Hack.`,
      see: ['pearl-hack'],
    },
    {
      when: 'Fall 2024',
      title: 'Computer systems',
      body: `I started my sophomore year with computer systems and object-oriented programming.`,
    },
    {
      when: 'Spring 2025',
      title: 'Software engineering',
      body: `COMP 423 taught me how software engineering works in industry. My team built Project Hub, where UNC students manage their projects and work together, and I worked on both the frontend and the backend. I also learned to design algorithms in COMP 550.`,
      see: ['project-hub'],
    },
    {
      when: 'Summer 2025',
      title: 'Studying abroad in Copenhagen',
      body: `I took COMP 311, Computer Organization, and got to explore the low-level side of computers. I also built Bittle, an app that pairs mentors and mentees for clubs.`,
      see: ['copenhagen', 'bittle'],
    },
    {
      when: 'Fall 2025',
      title: 'Becoming a UTA',
      body: `I came back to COMP 311 as a teaching assistant, with office hours, grading and review sessions. My own classes were 2-D graphics, web development and computer security.`,
      see: ['comp311-uta'],
    },
    {
      when: 'Spring 2026',
      title: 'Japan, and beating Duke',
      body: `I was a UTA for a second semester, went to [[map/japan|Japan]] in March, and was on [[map/usa/chapel-hill|Franklin Street]] after we beat Duke.`,
    },
    {
      when: 'Summer 2026',
      title: 'Interning at SAS',
      body: `I built backend services in Go for a platform that helps analysts spot financial crime. I also started Mogi, a desktop app that gives you a mock coding interview.`,
      see: ['sas', 'mogi'],
    },
    {
      when: 'Fall 2026',
      title: 'Teaching AI to play a game',
      body: `For my COMP 590H final project, a partner and I built SysTFT, a pair of AI models that play Teamfight Tactics together. In December I made Clover Patch, a live wallpaper for Mac.`,
      see: ['systft', 'cloverpatch'],
    },
    {
      when: 'May 2027',
      title: 'Graduation',
      body: ``,
      ahead: true,
    },
  ] satisfies Step[],
};

/** By the id of the page each one fills. */
export const STORIES: Record<string, { body: string; timeline: Step[] }> = { 'before-college': BEFORE_COLLEGE, college: COLLEGE };
