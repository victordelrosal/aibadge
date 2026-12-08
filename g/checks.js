/* AI Badge Quest lesson checks (8 Dec 2026). Three questions per lesson, each answer verified against a verbatim
   passage of that lesson by a script before shipping. Regenerate when a lesson changes. */
window.QUEST_CHECKS = {
 "what-is-html": {
  "title": "Check: Hello World page",
  "qs": [
   {
    "q": "What must your file name end with to open as a webpage?",
    "options": [
     "helloworld.txt",
     "helloworld.html",
     "helloworld.doc",
     "helloworld.png"
    ],
    "answer": 1,
    "why": "The .html ending tells browsers it is a webpage."
   },
   {
    "q": "Which of the three languages makes buttons clickable?",
    "options": [
     "CSS",
     "HTML",
     "JavaScript",
     "Sublime Text"
    ],
    "answer": 2,
    "why": "JavaScript handles things like clickable buttons."
   },
   {
    "q": "How should the code you copy from the AI start and end?",
    "options": [
     "<!DOCTYPE html> and </html>",
     "Hello and Goodbye",
     "<button> and </button>",
     "Any text at all"
    ],
    "answer": 0,
    "why": "Copy ALL the code, from the top tag to the bottom tag."
   }
  ]
 },
 "hello-world-2": {
  "title": "Check: Changing your page",
  "qs": [
   {
    "q": "Where should you paste the follow-up prompt?",
    "options": [
     "In a brand new chat",
     "In an email",
     "In the same chat as before",
     "In Sublime Text"
    ],
    "answer": 2,
    "why": "Same chat, so the AI builds on your first code."
   },
   {
    "q": "What do you do in Sublime Text before pasting the new code?",
    "options": [
     "Select all and delete the old code",
     "Close the file",
     "Rename the folder",
     "Nothing, just paste below"
    ],
    "answer": 0,
    "why": "Replace everything with the new version."
   },
   {
    "q": "What does asking the AI to \"surprise me\" show you?",
    "options": [
     "The AI needs exact instructions",
     "The AI can add ideas on its own",
     "The AI will delete your page",
     "The AI only repeats your code"
    ],
    "answer": 1,
    "why": "You do not have to say exactly what you want."
   }
  ]
 },
 "ai-foundations": {
  "title": "Check: AI foundations",
  "qs": [
   {
    "q": "What is the core job of a large language model?",
    "options": [
     "Searching Google live",
     "Predicting the next word",
     "Storing your memories",
     "Checking every fact"
    ],
    "answer": 1,
    "why": "It predicts the next token from patterns."
   },
   {
    "q": "Why might AI forget what you said at the start of a long chat?",
    "options": [
     "It got bored",
     "Your prompt was rude",
     "The earliest text fell out of view",
     "The temperature was zero"
    ],
    "answer": 2,
    "why": "That is the context window limit."
   },
   {
    "q": "The AI cites a paper you have never heard of. What do you do?",
    "options": [
     "Trust it, it sounds sure",
     "Check that the paper really exists",
     "Ask for a longer answer",
     "Raise the temperature"
    ],
    "answer": 1,
    "why": "Confident answers can be made up, so verify."
   }
  ]
 },
 "retro-game": {
  "title": "Check: Retro game with AI",
  "qs": [
   {
    "q": "What do you do if the game does not work?",
    "options": [
     "Give up and start over",
     "Delete Sublime Text",
     "Send the AI a screenshot",
     "Rename the file to .txt"
    ],
    "answer": 2,
    "why": "Show the AI the problem and it will fix the code."
   },
   {
    "q": "How do you ask the AI to improve your game?",
    "options": [
     "Start a new chat each time",
     "Email the developer",
     "Edit the code by hand only",
     "Ask in the same conversation"
    ],
    "answer": 3,
    "why": "Keep chatting in the same conversation."
   },
   {
    "q": "What format does the prompt ask the AI to output?",
    "options": [
     "A PDF document",
     "A single file of HTML, JS, CSS",
     "A phone app",
     "A spreadsheet"
    ],
    "answer": 1,
    "why": "Same single-file stack as Hello World."
   }
  ]
 },
 "deploy-github": {
  "title": "Check: Deploy to GitHub",
  "qs": [
   {
    "q": "Why rename your file to index.html?",
    "options": [
     "It keeps your web address clean",
     "It makes the file smaller",
     "GitHub deletes other names",
     "It adds colours"
    ],
    "answer": 0,
    "why": "Browsers look for index.html in a folder."
   },
   {
    "q": "What is a repository on GitHub?",
    "options": [
     "A paid plan",
     "A folder where your code lives",
     "A web browser",
     "A type of password"
    ],
    "answer": 1,
    "why": "It is like a project folder on GitHub."
   },
   {
    "q": "What does GitHub Pages do for you?",
    "options": [
     "Writes your code",
     "Fixes your spelling",
     "Deletes old files",
     "Turns your code into a website link"
    ],
    "answer": 3,
    "why": "Pages publishes your code as a live site."
   }
  ]
 },
 "ai-interviews-you": {
  "title": "Check: AI Interviews You",
  "qs": [
   {
    "q": "What happens after you answer the four questions?",
    "options": [
     "It builds the page straight away",
     "It writes a Brief, then waits for 'build'",
     "It asks four more questions",
     "It posts your page online"
    ],
    "answer": 1,
    "why": "It waits until you reply build."
   },
   {
    "q": "What must you name the file for GitHub Pages?",
    "options": [
     "page.html",
     "ai-interviews-you.html",
     "index.html",
     "landing.txt"
    ],
    "answer": 2,
    "why": "Pages looks for index.html by default."
   },
   {
    "q": "Which link should you submit at the end?",
    "options": [
     "The live you.github.io page",
     "The github.com repo link",
     "The file:// link on your laptop",
     "Your LinkedIn profile"
    ],
    "answer": 0,
    "why": "Submit the live page, not the code."
   }
  ]
 },
 "five-innovators": {
  "title": "Check: The Five Innovators",
  "qs": [
   {
    "q": "In this lesson, what is your role?",
    "options": [
     "Researcher",
     "Maker",
     "Marketer",
     "Manager"
    ],
    "answer": 3,
    "why": "You are the Manager."
   },
   {
    "q": "Which agent produces the finished index.html?",
    "options": [
     "Maker",
     "Researcher",
     "Marketer",
     "Designer"
    ],
    "answer": 0,
    "why": "The Maker ships the index.html."
   },
   {
    "q": "Why run the whole chain in one chat?",
    "options": [
     "It uses less battery",
     "Each agent reads what came before",
     "It is required by GitHub",
     "It makes the page load faster"
    ],
    "answer": 1,
    "why": "Later agents need earlier outputs."
   }
  ]
 },
 "thinking-partner": {
  "title": "Check: Thinking Partner",
  "qs": [
   {
    "q": "What does 'ask the AI for the questions' do?",
    "options": [
     "It makes the AI answer faster",
     "It hides the AI's sources",
     "It finds questions you did not know to ask",
     "It shortens the chat"
    ],
    "answer": 2,
    "why": "The AI becomes a question-designer."
   },
   {
    "q": "What does forcing calibration get the AI to do?",
    "options": [
     "Separate what it is sure of from guesses",
     "Write longer answers",
     "Sound more confident",
     "Skip its assumptions"
    ],
    "answer": 0,
    "why": "It marks high, medium and low confidence."
   },
   {
    "q": "Which move should always come last?",
    "options": [
     "Ask a real question",
     "Surface the hypotheses",
     "Force calibration",
     "The retrospective"
    ],
    "answer": 3,
    "why": "The retrospective always comes last."
   }
  ]
 },
 "eu-ai-act": {
  "title": "Check: The EU AI Act",
  "qs": [
   {
    "q": "What does the Act regulate?",
    "options": [
     "The use of AI, not just the model",
     "Only the biggest AI models",
     "Only AI built in the EU",
     "Only chatbots"
    ],
    "answer": 0,
    "why": "Same technology, different use, different tier."
   },
   {
    "q": "Which use is banned outright as unacceptable?",
    "options": [
     "A spam filter",
     "A drafting assistant",
     "A chatbot that says it is AI",
     "Government social-scoring of citizens"
    ],
    "answer": 3,
    "why": "Social-scoring sits in the banned tier."
   },
   {
    "q": "What should you do before pasting customer data into a chatbot?",
    "options": [
     "Paste it all in",
     "Strip personal and confidential data",
     "Add even more data",
     "Nothing, it is just a tool"
    ],
    "answer": 1,
    "why": "Remove personal data first."
   }
  ]
 },
 "ai-on-terminal": {
  "title": "Check: AI on the terminal",
  "qs": [
   {
    "q": "Why save a restore point before the agent starts?",
    "options": [
     "So anything it does can be undone",
     "So the agent runs faster",
     "So the agent can sign you in",
     "So it uses a free model"
    ],
    "answer": 0,
    "why": "A snapshot is your undo button."
   },
   {
    "q": "What should you never give a free agent?",
    "options": [
     "A made-up practice folder",
     "Customer data or passwords",
     "A short written prompt",
     "A folder of café menus"
    ],
    "answer": 1,
    "why": "Free plans may train on what you type."
   },
   {
    "q": "The agent asks permission. What should you do?",
    "options": [
     "Always say yes straight away",
     "Close the terminal at once",
     "Read the request before saying yes",
     "Type the word yolo"
    ],
    "answer": 2,
    "why": "Check it before you approve it."
   }
  ]
 },
 "opencode": {
  "title": "Check: Install OpenCode",
  "qs": [
   {
    "q": "What is OpenCode?",
    "options": [
     "A paid photo editing app",
     "A free AI coding helper in your terminal",
     "A web browser for coders",
     "A video calling tool"
    ],
    "answer": 1,
    "why": "It is free, open source and runs in the terminal."
   },
   {
    "q": "How do you connect to a model inside OpenCode?",
    "options": [
     "Type /connect and sign in",
     "Restart your computer",
     "Email the OpenCode team",
     "Delete the AGENTS.md file"
    ],
    "answer": 0,
    "why": "/connect starts the sign-in flow."
   },
   {
    "q": "You get 'command not found' after installing. Fix?",
    "options": [
     "Uninstall your whole computer",
     "Buy a paid plan",
     "Wait a week and try again",
     "Close the terminal, reopen, retry"
    ],
    "answer": 3,
    "why": "A fresh window picks up the new install."
   }
  ]
 },
 "your-ai-workspace": {
  "title": "Check: Your AI workspace",
  "qs": [
   {
    "q": "Why use markdown files for AI?",
    "options": [
     "They look fancier in Word",
     "AI reads them accurately with fewer tokens",
     "They cannot be edited",
     "They are always larger"
    ],
    "answer": 1,
    "why": "Clean markdown is easier for AI to read."
   },
   {
    "q": "What is CLAUDE.md for?",
    "options": [
     "Storing your passwords",
     "Saving your photos",
     "Listing your bank details",
     "A short note on how to work with you"
    ],
    "answer": 3,
    "why": "It is always-on context for any AI."
   },
   {
    "q": "What two things does the workspace give the AI?",
    "options": [
     "Speed and price",
     "Images and sound",
     "Context and memory",
     "Logins and passwords"
    ],
    "answer": 2,
    "why": "So you never start from scratch."
   }
  ]
 },
 "your-ai-team": {
  "title": "Check: Your AI team",
  "qs": [
   {
    "q": "Which of the five innovators builds things?",
    "options": [
     "The Maker",
     "The Scientist",
     "The Manager",
     "The Communicator"
    ],
    "answer": 0,
    "why": "The Maker turns plans into things."
   },
   {
    "q": "How should you save the five personas?",
    "options": [
     "All five in one file",
     "As screenshots only",
     "Each as its own .md file",
     "As .txt files"
    ],
    "answer": 2,
    "why": "One markdown file per persona."
   },
   {
    "q": "Your personas feel generic. What helps most?",
    "options": [
     "Use a shorter answer",
     "Give richer, more specific answers",
     "Delete the master prompt",
     "Switch off your computer"
    ],
    "answer": 1,
    "why": "Specific answers make specific personas."
   }
  ]
 },
 "your-first-skill": {
  "title": "Check: Your first skill",
  "qs": [
   {
    "q": "What is the difference between a persona and a skill?",
    "options": [
     "A skill is who, a persona is how",
     "They are exactly the same",
     "A skill is a photo of a persona",
     "A persona is who, a skill is how"
    ],
    "answer": 3,
    "why": "Persona is identity; skill is procedure."
   },
   {
    "q": "Which field matters most in a SKILL.md?",
    "options": [
     "The trigger description",
     "The creation date",
     "The file size",
     "The font choice"
    ],
    "answer": 0,
    "why": "A skill that never fires is worthless."
   },
   {
    "q": "Which is the best kind of trigger?",
    "options": [
     "A vague topic like 'funders'",
     "The persona's archetype name",
     "Your real words, like 'any new grants?'",
     "A long formal paragraph"
    ],
    "answer": 2,
    "why": "Triggers use the words you would say."
   }
  ]
 },
 "the-harness": {
  "title": "Check: The harness",
  "qs": [
   {
    "q": "What changes your AI results most?",
    "options": [
     "The context you give it",
     "The colour of the app",
     "The time of day",
     "The length of your name"
    ],
    "answer": 0,
    "why": "The model is not what changes results."
   },
   {
    "q": "In the horse story, what is the harness?",
    "options": [
     "The AI model itself",
     "Your internet speed",
     "Your browser tabs",
     "Your context.md brief"
    ],
    "answer": 3,
    "why": "The harness is your context.md."
   },
   {
    "q": "How do the rich and empty runs differ?",
    "options": [
     "Both invent their numbers",
     "Only the empty run reads data",
     "The rich run cites real numbers",
     "Neither one uses the model"
    ],
    "answer": 2,
    "why": "Rich context grounds the numbers."
   }
  ]
 }
};
