(() => {
  const tracks = [
    {
      title: 'Everyday life',
      description: 'Get clearer answers, make a plan, and spend less time on everyday decisions.',
      theme: 'everyday',
      chapters: [
        {
          title: 'Get everyday help with ChatGPT',
          description: 'Learn the chat controls while solving small, everyday problems, from caring for a plant to planning your next bike ride.',
          outcome: 'Ask a useful question, build on the answer, and find the conversation again when you need it.',
          practice: 0,
          lessons: [
            'Ask a practical question about something at home',
            'Ask a follow-up to narrow down what to try',
            'Get a plain-language explanation you can act on',
            'Ask for an example you could try yourself',
            'Edit a broad question to fit your situation',
            'Keep one useful tip from a reply using Copy',
            'Find a saved answer using Search chats or Ctrl + K (Windows) / Command + K (macOS)',
            'Put the task and its details on separate lines',
            'Try Temporary Chat for a one-off, low-stakes question',
            'Start a fresh chat and work through a question in two turns'
          ]
        },
        {
          title: 'Get better answers with less back-and-forth',
          description: 'Give ChatGPT the few details it needs to return something you can actually use.',
          outcome: 'Write a reusable prompt that turns a rough idea into a practical plan.',
          practice: 1,
          lessons: [
            'Turn “help me plan” into one clear request',
            'Describe who a plan is for and how much time they have',
            'Ask for ideas that stay within your budget',
            'Ask for a checklist, table, or three short options',
            'Show what a useful answer looks like with one example',
            'Have ChatGPT ask a clarifying question before it drafts',
            'Use a photo description or pasted notes to add context',
            'Make a long answer easier to use with one follow-up',
            'Check what the answer assumed about your situation',
            'Save a prompt you can reuse for a recurring task'
          ]
        },
        {
          title: 'Plan your week and simplify decisions',
          description: 'Turn meals, errands, time limits, and last-minute changes into manageable plans.',
          outcome: 'Make a realistic weekly plan with priorities, time blocks, and room for changes.',
          practice: 2,
          lessons: [
            'Turn a busy day into a short list of priorities',
            'Make a meal plan from ingredients you already have',
            'Turn that meal plan into a shopping list',
            'Compare two purchases using your actual criteria',
            'Make a packing list for a weekend away',
            'Practise what to say in a difficult everyday conversation',
            'Break a home project into the next three steps',
            'Find a hobby idea that fits the time you have',
            'Rework a schedule after an appointment changes',
            'Save a weekly planning prompt you can use again'
          ]
        }
      ]
    },
    {
      title: 'Work',
      description: 'Save time on writing, research, and admin while keeping the final checks in your hands.',
      theme: 'work',
      chapters: [
        {
          title: 'Write clearer messages and run better meetings',
          description: 'Draft replies, get ready for a meeting, and turn rough notes into actions people can follow.',
          outcome: 'Turn a set of rough notes into a clear follow-up email with owners and due dates.',
          lessons: [
            'Draft a customer reply from the facts you can confirm',
            'Follow up on a quote politely and clearly',
            'Rewrite a message for a customer and for a coworker',
            'Turn three discussion points into a short meeting agenda',
            'Extract actions, owners, and due dates from meeting notes',
            'Write a status update with progress, blockers, and next steps',
            'Turn a brief into a first-pass presentation outline',
            'Rehearse a client conversation and compare two responses',
            'Check a draft for promises, mistakes, and tone',
            'Save an email template for a request your team gets often'
          ]
        },
        {
          title: 'Research faster and verify what matters',
          description: 'Use ChatGPT Search to get a first pass on a work question and check the original sources before you act.',
          outcome: 'Compare options in a short decision brief with sources and open questions.',
          practice: 4,
          lessons: [
            'Decide when a work question needs current information',
            'Compare two suppliers using location and date constraints',
            'Open the sources behind a sample answer',
            'Check whether a source actually supports a price or claim',
            'Find the original supplier page or official document',
            'Check when a price, deadline, or offer was last updated',
            'Compare two sources that give different answers',
            'Ask what the research could not confirm',
            'Flag one claim you would verify before sharing',
            'Write a sourced recommendation with one clear next step'
          ]
        },
        {
          title: 'Turn files and screenshots into next steps',
          description: 'Pull actions, key dates, and useful summaries from sample documents and screenshots.',
          outcome: 'Produce an action list from a sample document and check it against the original.',
          practice: 5,
          lessons: [
            'Attach an in-browser sample file and ask a specific question',
            'Remove identifying details before sharing a sample document',
            'Summarise just the section a teammate needs',
            'Turn meeting notes into an owner-and-deadline table',
            'Compare two versions of a policy to find what changed',
            'Describe a sample photo for a handover note',
            'Turn a screenshot into a checklist for a colleague',
            'Check a quoted sentence against its source page',
            'Mark unclear details for someone to confirm',
            'Use a pasted excerpt to get the same result when uploads are limited'
          ]
        },
        {
          title: 'Make sense of spreadsheets and numbers',
          description: 'Check a small table, explain a formula, and turn numbers into an update someone can use.',
          outcome: 'Find one useful trend in a sample spreadsheet and verify the numbers behind it.',
          lessons: [
            'Read a small sample spreadsheet in the browser',
            'Find missing entries and duplicates before calculating',
            'Turn rough sales rows into a useful summary table',
            'Recalculate a total against the source rows',
            'Choose a chart that answers a specific work question',
            'Describe one trend in plain language and check the figures',
            'Write a formula for a recurring spreadsheet task',
            'Ask what a short code snippet does before using it',
            'Use an error message to narrow down a problem',
            'Repeat the analysis with pasted sample rows'
          ]
        }
      ]
    },
    {
      title: 'Create, learn, and build',
      description: 'Use ChatGPT to make something, learn a skill, or set up a project you can return to.',
      theme: 'create',
      chapters: [
        {
          title: 'Make visual ideas easier to share',
          description: 'Turn an idea into a usable image brief for a flyer, hobby project, or presentation.',
          outcome: 'Write and refine an image brief, then check whether the result fits its purpose.',
          practice: 3,
          lessons: [
            'Write an image brief for a simple event flyer',
            'Set a scene that tells viewers what is happening',
            'Leave room in the composition for a headline',
            'Choose a mood and colour palette for the audience',
            'Ask for a format that suits where the image will be used',
            'Compare two briefs and choose the clearer one',
            'Revise one detail while keeping the rest of the brief',
            'Check a sample image for spelling and visual mistakes',
            'Write a short image description for accessibility',
            'Save a finished brief you could use again'
          ]
        },
        {
          title: 'Learn a skill and practise with feedback',
          description: 'Use text or Voice to rehearse, ask for hints, and find out what you understand.',
          outcome: 'Set up a short session where ChatGPT gives a hint, checks your explanation, and suggests what to practise next.',
          lessons: [
            'Choose one thing you can practise in ten minutes',
            'Find the browser Voice control and try its text alternative',
            'Rehearse a conversation in text or audio',
            'Find Study mode and ask for a hint before the answer',
            'Ask for one step at a time on a tricky problem',
            'Explain a concept back and ask what you missed',
            'Turn notes into flashcards with short answers',
            'Practise a language exchange at your level',
            'Ask for feedback on a skill you are building',
            'Plan a follow-up session around what still needs work'
          ]
        },
        {
          title: 'Build a project you can pick up again',
          description: 'Keep related chats and instructions together, and decide when a connected app is worth using.',
          outcome: 'Set up a repeatable project workflow using sample material in the browser.',
          lessons: [
            'Create a practice Project around a goal you can describe',
            'Group related chats so you can find them next time',
            'Write Project instructions that save you repeating yourself',
            'Turn past work into a reusable checklist',
            'Find the Plugins directory for a specific task',
            'Check whether a web app is available on Free and what access it needs',
            'Read the permissions in a sample connection',
            'Review a sample read or write action before approving it',
            'Find how to disconnect an app when you are finished',
            'Recreate the workflow with sample material and without a connected account'
          ]
        }
      ]
    }
  ];
  const chapters = tracks.flatMap(track => track.chapters);

  const count = chapters.length;
  const lessonCount = chapters.reduce((total, chapter) => total + chapter.lessons.length, 0);
  const chapterHref = index => '#chapter-' + (index + 1);

  // The existing practice is the completion requirement while the full lessons are being built.
  function isComplete(chapter, completed) {
    return chapter.practice !== undefined && completed.includes(chapter.practice);
  }

  function progress(completed) {
    return chapters.filter(chapter => isComplete(chapter, completed)).length;
  }

  function nextChapterForPractice(lessonIndex) {
    const index = chapters.findIndex(chapter => chapter.practice === lessonIndex);
    return index >= 0 && index + 1 < count ? chapterHref(index + 1) : '#learn';
  }

  function readSaved(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function readSavedJSON(key) {
    try {
      return JSON.parse(readSaved(key) || 'null');
    } catch {
      return null;
    }
  }

  const trackPlaceKey = track => 'kiwineuron-track-place-' + track.theme;

  function rememberChapter(index, inPractice, completed) {
    const chapter = chapters[index];
    if (!chapter || isComplete(chapter, completed)) return;
    const track = tracks.find(entry => entry.chapters.includes(chapter));
    const key = trackPlaceKey(track);
    const previous = readSavedJSON(key);
    const practice = inPractice || (previous?.index === index && previous.practice === true);
    try {
      localStorage.setItem(key, JSON.stringify({index, practice}));
    } catch {}
  }

  function rememberPractice(lessonIndex, completed) {
    rememberChapter(chapters.findIndex(chapter => chapter.practice === lessonIndex), true, completed);
  }

  function hasSavedPractice(chapter) {
    if (chapter.practice === undefined) return false;
    if (chapter.practice !== 0) {
      return Boolean(readSaved('kiwineuron-practice-draft-' + chapter.practice)?.trim());
    }
    const lab = readSavedJSON('kiwineuron-chatgpt-lab-v2');
    return Boolean(lab && !lab.finished && (lab.step > 0 || (
      Array.isArray(lab.runs) && lab.runs.some(run => run?.draft || Object.keys(run?.performed || {}).length)
    )));
  }

  function trackDestination(track, completed) {
    const saved = readSavedJSON(trackPlaceKey(track));
    const previous = chapters[saved?.index];
    const previousPosition = track.chapters.indexOf(previous);
    const available = chapter => !isComplete(chapter, completed);
    const destination = (chapter, label, practice = false) => {
      const index = chapters.indexOf(chapter);
      return {
        href: practice && chapter.practice !== undefined ? '#lesson-' + chapter.practice : chapterHref(index),
        text: `${label} chapter ${index + 1}`
      };
    };

    if (previousPosition >= 0 && available(previous)) {
      return destination(previous, 'Resume', saved.practice === true || hasSavedPractice(previous));
    }
    const started = [...track.chapters].reverse().find(chapter => available(chapter) && hasSavedPractice(chapter));
    if (started) return destination(started, 'Resume', true);

    const completedPosition = track.chapters.map(chapter => isComplete(chapter, completed)).lastIndexOf(true);
    const position = Math.max(previousPosition, completedPosition);
    const next = track.chapters.slice(position + 1).find(available) || track.chapters.find(available);
    return next ? destination(next, position >= 0 ? 'Continue to' : 'Start')
      : destination(track.chapters[0], 'Review');
  }

  function chapterCard(chapter, completed) {
    const index = chapters.indexOf(chapter);
    const status = isComplete(chapter, completed) ? 'Complete'
      : chapter.practice === undefined ? 'Outline' : 'Outline + practice';
    return `<li>
      <a class="course-card" href="${chapterHref(index)}">
        <span class="course-order">Chapter ${index + 1}</span>
        <h4>${chapter.title}</h4>
        <p>${chapter.description}</p>
        <span class="course-card-foot">${status} <span aria-hidden="true">→</span></span>
      </a>
    </li>`;
  }

  function overview(completed) {
    return `<section class="course-catalogue" aria-labelledby="course-overview-title">
      <div class="course-header"><h2 id="course-overview-title">Course overview</h2></div>
      <div class="course-overview-grid">
        ${tracks.map(track => {
          const first = chapters.indexOf(track.chapters[0]) + 1;
          const last = first + track.chapters.length - 1;
          const destination = trackDestination(track, completed);
          return `<a class="course-track-summary course-track-heading" data-track="${track.theme}" href="${destination.href}">
            <h3>${track.title}</h3>
            <p class="course-overview-range">Chapters ${first}–${last}</p>
            <p>${track.description}</p>
            <span class="course-overview-action">${destination.text} <span aria-hidden="true">→</span></span>
          </a>`;
        }).join('')}
      </div>
    </section>`;
  }

  function catalogue(completed) {
    return `<section class="course-catalogue" aria-labelledby="course-title">
      <div class="course-header">
        <h2 id="course-title">Course chapters</h2>
        <p>${count} chapters · ${lessonCount} planned lessons · about 15 minutes per chapter</p>
        <p>Use a web browser on Windows or macOS. Follow the shortcuts for your keyboard or use the on-screen controls.</p>
        <p>Built around ChatGPT Free. Tool limits and app access can vary. The connected-app chapter includes a practice path without a third-party account.</p>
      </div>
      ${tracks.map(track => `<section class="course-track" data-track="${track.theme}" aria-labelledby="track-${track.theme}">
        <div class="course-track-heading">
          <h3 id="track-${track.theme}">${track.title}</h3>
          <p>${track.description}</p>
        </div>
        <ol class="course-grid" start="${chapters.indexOf(track.chapters[0]) + 1}">
          ${track.chapters.map(chapter => chapterCard(chapter, completed)).join('')}
        </ol>
      </section>`).join('')}
    </section>`;
  }

  function chapterPage(index, existingLessons, completed) {
    const chapter = chapters[index];
    if (!chapter) return null;
    const track = tracks.find(entry => entry.chapters.includes(chapter));
    const practice = existingLessons[chapter.practice];
    return `<section class="course-detail" data-track="${track.theme}" aria-labelledby="chapter-title">
      <a class="course-back" href="#learn">← All chapters</a>
      <p class="course-order">${track.title} · Chapter ${index + 1} of ${count}</p>
      <h1 id="chapter-title">${chapter.title}</h1>
      <p class="course-summary">${chapter.description}</p>
      <p class="course-time">${chapter.lessons.length} planned lessons · about 15 minutes</p>
      <div class="course-outcome">
        <h2>What you’ll practise</h2>
        <p>${chapter.outcome}</p>
      </div>
      ${index === count - 1 ? '<p>Use a sample connection for practice. Apps in ChatGPT can have different plan, region, and provider requirements.</p>' : ''}
      ${practice ? `<div class="course-practice">
        <div><strong>${isComplete(chapter, completed) ? 'Chapter complete' : 'Available practice'}</strong><p>${practice[0]}</p></div>
        <a class="course-button" href="#lesson-${chapter.practice}">${isComplete(chapter, completed) ? 'Review practice' : 'Start practice'} →</a>
      </div>` : ''}
      <div class="course-outline">
        <h2>Planned lessons</h2>
        <ol>${chapter.lessons.map(lesson => `<li>${lesson}</li>`).join('')}</ol>
      </div>
      <nav class="course-navigation" aria-label="Chapter navigation">
        ${index > 0 ? `<a href="${chapterHref(index - 1)}">← Previous chapter</a>` : ''}
        ${index < count - 1 ? `<a href="${chapterHref(index + 1)}">Next chapter →</a>` : '<a href="#learn">All chapters →</a>'}
      </nav>
    </section>`;
  }

  window.kiwiCourse = {overview, catalogue, chapterPage, count, progress, nextChapterForPractice, rememberChapter, rememberPractice};
})();
