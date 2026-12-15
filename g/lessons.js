/* AI Badge Quest lesson list, shared by the map and the lesson screen. */
// Same lesson list as index.html window._lmsTutorials (8 Dec 2026). Keep in step when a lesson is added there.
var QUEST_LESSONS = [
  ['what-is-html',1,'Hello World','🖥️','tutorials/hello-world/hello-world.html'],
  ['hello-world-2',1,'Hello World 2','🔄','tutorials/hello-world-2/hello-world-2.html'],
  ['ai-foundations',1,'AI Foundations 101','🧠','tutorials/ai-foundations/ai-foundations.html',1],
  ['retro-game',1,'Retro Game','🎮','tutorials/retro-game/retro-game.html'],
  ['deploy-github',1,'Deploy to GitHub','🚀','tutorials/GitHub/GitHub.html'],
  ['ai-interviews-you',1,'AI Interviews You','🎤','tutorials/ai-interviews-you/ai-interviews-you.html',1],
  ['five-innovators',1,'The Five Innovators','🐙','tutorials/five-innovators/five-innovators.html',1],
  ['thinking-partner',1,'Thinking Partner','🧭','tutorials/thinking-partner/thinking-partner.html',1],
  ['eu-ai-act',1,'The EU AI Act','⚖️','tutorials/eu-ai-act/eu-ai-act.html',1],
  ['ai-on-terminal',2,'AI on the Terminal','⌨️','tutorials/ai-on-terminal/ai-on-terminal.html',1],
  ['opencode',2,'Install OpenCode','🦊','tutorials/opencode/opencode.html'],
  ['your-ai-workspace',2,'Your AI Workspace','🗂️','tutorials/your-ai-workspace/your-ai-workspace.html',1],
  ['your-ai-team',2,'Your AI Team','👥','tutorials/your-ai-team/your-ai-team.html',1],
  ['your-first-skill',2,'Your First Skill','🧰','tutorials/your-first-skill/your-first-skill.html',1],
  ['the-harness',2,'The Harness','🐎','tutorials/the-harness/the-harness.html',1],
  ['l3-keys',3,'Keys to the Agent','🔑'], ['l3-ship',3,'Ship It Hands-Free','🚀'], ['l3-backend',3,'Your First Backend','🗄️'],
  ['l3-rules',3,'Lock the Doors','🛡️'], ['l3-signin',3,'Sign In with Google','👤'], ['l3-secrets',3,'Secrets Stay Server-Side','🤫'],
  ['l3-build-waitlist',3,'Build: The Waitlist App','🧱'], ['l3-build-chat',3,'Build: Chat with Your Data','💬']
].map(function (a) { return { id: a[0], world: a[1], title: a[2], icon: a[3], path: a[4], submit: !!a[5], pending: !a[4], kind: 'lesson' }; });
