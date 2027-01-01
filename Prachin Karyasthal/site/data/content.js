// ============================================================================
//  PORTFOLIO CONTENT — the one file to edit when you want to change the text.
//  Nothing here is fetched from GitHub. What you write here is what shows up.
//
//  Tips:
//   - Text goes between backticks ` ... ` so quotes and apostrophes are safe.
//   - Leave a field as '' (empty) to hide it.
//   - After editing, save and refresh the browser (Ctrl+Shift+R).
// ============================================================================

export const content = {
  /* ------------------------------------------------------------ PROFILE */
  profile: {
    name: `Aditya Upadhyay`,
    // Short line under your name (home screen + top-left panel on the 3D page)
    tagline: `Developer by curiosity, gamer by origin, professional bug creator by choice.`,
    location: `Greater Noida, India`,
    // PROFILE PHOTO: put your picture at  site/assets/images/profile.jpg
    // (or change this path if you use another name / format, e.g. profile.png)
    photo: `assets/images/profile.jpg`,
  },

  /* ------------------------------------------------------------ SOCIAL LINKS */
  // Paste the full profile URL between the backticks. Empty ones are hidden.
  // They show up (in this order) on the home screen icon row, the desktop "Links" folder,
  // the taskbar icons, the Contact page/window and the terminal "contact" command.
  social: {
    github: `https://github.com/adityaupadhyay01`,
    linkedin: `https://www.linkedin.com/in/aditya-upadhyay-in/`,
    instagram: `https://www.instagram.com/_adithegreat__/`,
    leetcode: `https://leetcode.com/u/adityaupadhyay01/`,
    codeforces: ``, // e.g. https://codeforces.com/profile/your-handle
    codechef: ``, // e.g. https://www.codechef.com/users/your-handle
    twitter: `https://x.com/AdiTheGreat01`, // X / Twitter
    website: ``,
    email: ``, // just the address, e.g. you@example.com
  },

  /* ------------------------------------------------------------ ABOUT */
  // One entry = one paragraph.
  about: [
    `I got my first laptop at 8. Games came first obviously, followed by the curiosity to understand how they actually worked. By 12–13, I was already coding and building websites. My Core 2 Duo and my little incredible brain just couldn’t keep up with each other, so I had to bottle up all that potential for a while. From 2017 to 2022, I freelanced for clients, grew a YouTube gaming channel to 10K+ subscribers and led a Free Fire esports team. Then came an unnecessary break from 2022 to 2025 (personal reasons <JEE>). Now I’m back as a CSE undergrad, turning caffeine and questionable ideas into something that actually works. Sometimes I build cool stuff; other times I spend 3 hours fixing a bug caused by one missing semicolon. Character development, I guess. Whether it’s games software or some random 3 AM idea that absolutely has to be built, I’m always down to make something cool. If you’re into tech, creativity or making your laptop question its life choices, let’s connect!!`,
  ],

  /* ------------------------------------------------------------ TIMELINE */
  // Shown in this order. Each chapter: date, title, and paragraphs of story.
  timeline: [
    {
      date: `2017`,
      title: `The Freelance Era`,
      story: [
        `My first client conversations usually had a funny pattern. Somewhere between explaining my approach and discussing the project, I could almost see them wondering, "Did I just hire the right person?"`,
        `Then came the delivery. And suddenly it was, "Wow, that's incredible!"`,
        `Built websites, worked with clients, survived endless revisions, and learned that confidence is great, but a finished product does the talking.`,
      ],
    },
    {
      date: `2017 — 2022`,
      title: `The YouTube Arc`,
      story: [
        `Started just to look cool in school. Somehow ended up building a community of 10,000+ amazing gamers across India and a few corners of the world.`,
        `What started as a gaming hobby slowly turned into something bigger. Somewhere along the way, I went from uploading gameplay videos to building an esports team, bringing players together, and being part of the competitive gaming scene.`,
        `Didn't plan any of it. Just started playing, kept going, and things got a little out of hand. In a good way.`,
      ],
    },
    {
      date: `2022 — 2025`,
      title: `The JEE Detour`,
      story: [
        `Took a break from building things to prepare for JEE. Let's just say, engineering entrance exams and I didn't exactly have a successful relationship.`,
        `Didn't get the result I wanted. No dramatic comeback montage, no inspirational background music. Just a reality check, a few lessons, and a change of direction.`,
        `Eventually found my way into Computer Science Engineering. Plot twist: I'm still writing code.`,
      ],
    },
    {
      date: `2025`,
      title: `The College Arc`,
      story: [
        `College started. The syllabus arrived. So did approximately 47 new ideas.`,
        `Currently navigating Computer Science, building side projects, exploring open source, participating in hackathons, and occasionally taking freelance work.`,
        `Somewhere between lectures, late-night coding sessions, and questionable experiments, I'm trying to figure out what I can build next.`,
        `No grand master plan. Just a lot of curiosity, a GitHub full of experiments, and an unreasonable belief that one more feature won't take that long.`,
      ],
    },
  ],

  /* ------------------------------------------------------------ SKILLS */
  // Frozen exactly as the site showed them before (bars on the Skills page,
  // and the terminal "langs" command). Edit when you're ready.
  skills: {
    intro: `Languages by share of code across my public repositories.`,
    languages: [
      { name: `TypeScript`, color: `#3178c6`, percentage: 33 },
      { name: `JavaScript`, color: `#f1e05a`, percentage: 26 },
      { name: `Python`, color: `#3572A5`, percentage: 15 },
      { name: `HTML`, color: `#e34c26`, percentage: 14 },
      { name: `C++`, color: `#f34b7d`, percentage: 8 },
      { name: `CSS`, color: `#663399`, percentage: 4 },
    ],
  },

  /* ------------------------------------------------------------ PROJECTS */
  // Empty on purpose: add only the projects you choose.
  // Copy the block below (without the // marks) between the [ ] and fill it in.
  // Project images go in  site/assets/images/projects/
  //
  //   {
  //     name: `Project name`,
  //     description: `One or two lines about it.`,
  //     tech: [`React`, `Node.js`],                      // optional, shown as small tags
  //     image: `assets/images/projects/my-project.png`,  // optional
  //     link: `https://github.com/adityaupadhyay01/repo`, // optional, where the title goes
  //     demo: `https://example.com`,                     // optional, "Live demo" link
  //   },
  //
  // To remove a project, delete its whole { ... }, block. To edit one, change its text.
  projects: [],
};
