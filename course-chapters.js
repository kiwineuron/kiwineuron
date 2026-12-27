(() => {
  const chapters = [
    {
      title: 'ChatGPT essentials',
      description: 'Start a chat, use the controls, and find your way back to a conversation.',
      practice: 0,
      lessons: [
        'Send your first message',
        'Ask a follow-up in the same chat',
        'Edit a message you already sent',
        'Retry or stop a reply',
        'Copy a useful part of a response',
        'Start, rename, and reopen a chat',
        'Find chat history using Search chats or Ctrl + K (Windows) / Command + K (macOS)',
        'Send a message and start a new line using your keyboard or the practice controls',
        'Try a Temporary Chat',
        'Start and steer a short conversation'
      ]
    },
    {
      title: 'Write better prompts',
      description: 'Give clear instructions and refine a first answer into something you can use.',
      practice: 1,
      lessons: [
        'Start with a clear goal',
        'Describe the situation',
        'Say who the answer is for',
        'Set one useful constraint',
        'Choose the output format',
        'Show an example of what you want',
        'Ask ChatGPT to clarify missing details',
        'Compare a vague and a specific prompt',
        'Improve an answer with a follow-up',
        'Build a prompt you can reuse'
      ]
    },
    {
      title: 'Everyday life and planning',
      description: 'Get help planning your time, comparing options, and making decisions at home.',
      practice: 2,
      lessons: [
        'Turn a busy day into a simple plan',
        'Build a shopping list from a meal plan',
        'Plan around a budget',
        'Compare two everyday options',
        'Make a travel checklist',
        'Practise a difficult conversation',
        'Break a project into small steps',
        'Brainstorm ideas for a hobby',
        'Adjust a plan when something changes',
        'Choose a routine to use again'
      ]
    },
    {
      title: 'Work and communication',
      description: 'Write clearer messages, prepare for meetings, and turn ideas into next steps.',
      lessons: [
        'Draft a customer reply from confirmed facts',
        'Follow up on a quote',
        'Rewrite a message for a different audience',
        'Prepare a short meeting agenda',
        'Turn rough notes into action items',
        'Draft a concise status update',
        'Create a first-pass presentation outline',
        'Practise a client conversation',
        'Review a draft for accuracy and tone',
        'Save a reusable team template'
      ]
    },
    {
      title: 'Web search and fact-checking',
      description: 'Use Search for current information and judge the sources behind an answer.',
      practice: 4,
      lessons: [
        'Decide when a question needs web search',
        'Write a search question with a place or date',
        'Find the sources cited in a sample answer',
        'Read a source excerpt and match it to the claim',
        'Recognise an original source',
        'Check dates and figures',
        'Compare two sources that disagree',
        'Ask for uncertainty to be made clear',
        'Spot a claim missing a source',
        'Write a short, evidence-based summary'
      ]
    },
    {
      title: 'Files, photos and documents',
      description: 'Ask useful questions about a sample document, screenshot, or photo.',
      practice: 5,
      lessons: [
        'Choose an in-browser sample file and open the attachment menu',
        'Remove identifying details from test material',
        'Ask for a summary of a selected section',
        'Extract actions and due dates',
        'Compare two short passages',
        'Ask what is visible in a sample photo',
        'Turn a screenshot into a checklist',
        'Check a quote against the original page',
        'Flag an unclear or missing detail',
        'Use a pasted excerpt when uploads are limited'
      ]
    },
    {
      title: 'Data, spreadsheets and code',
      description: 'Make sense of small datasets and use chat to explain simple formulas or code.',
      lessons: [
        'Read a small sample spreadsheet in the browser',
        'Spot missing values and duplicate rows',
        'Ask for a useful table',
        'Check a total against the source data',
        'Choose a chart that answers a question',
        'Read an insight and verify the numbers',
        'Write a spreadsheet formula',
        'Explain a short piece of code',
        'Use an error message to troubleshoot',
        'Repeat an analysis with pasted sample rows'
      ]
    },
    {
      title: 'Images and creative work',
      description: 'Turn an idea into an image brief and learn what to check before using a result.',
      practice: 3,
      lessons: [
        'Choose a subject for an image',
        'Describe the setting or background',
        'Specify composition and framing',
        'Describe a style, mood, or colour palette',
        'Identify the image’s intended use',
        'Compare two image briefs',
        'Revise one detail while keeping the rest',
        'Check a sample image for visual mistakes',
        'Write a short description for accessibility',
        'Keep an image brief for a later generation'
      ]
    },
    {
      title: 'Voice, study and learning',
      description: 'Practise speaking, asking for hints, and testing your own understanding.',
      lessons: [
        'Find the Voice control in the browser and try the text alternative if needed',
        'Tell dictation and a voice conversation apart',
        'Practise a short conversation in text or audio',
        'Find Study mode',
        'Ask for a hint one step at a time',
        'Explain a concept back in your own words',
        'Create a flashcard from a sample note',
        'Practise a language exchange',
        'Plan a short study session',
        'Switch to text when audio is unavailable'
      ]
    },
    {
      title: 'Projects, plugins and connected apps',
      description: 'Organise ongoing work and learn what to check before connecting an app.',
      lessons: [
        'Create a practice Project',
        'Organise conversations by purpose',
        'Set simple Project instructions',
        'Find the Plugins directory',
        'Check an app’s Free-plan and account requirements',
        'Read the permissions in a sample connection',
        'Choose a web app for one specific task',
        'Review a sample read or write action before approving',
        'Find where to manage or disconnect an app',
        'Build the same workflow with sample material and no connection'
      ]
    }
  ];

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

  function catalogue(completed) {
    return `<section class="course-catalogue" aria-labelledby="course-title">
      <div class="course-header">
        <h2 id="course-title">Course chapters</h2>
        <p>${count} chapters · ${lessonCount} planned lessons · about 15 minutes per chapter</p>
        <p>Use a web browser on Windows or macOS. Follow the shortcuts for your keyboard or use the on-screen controls.</p>
        <p>Built around ChatGPT Free. Tool limits and app access can vary. The connected-app chapter includes a practice path without a third-party account.</p>
      </div>
      <ol class="course-grid">
        ${chapters.map((chapter, index) => `<li>
          <a class="course-card" href="${chapterHref(index)}">
            <span class="course-order">Chapter ${index + 1}</span>
            <h3>${chapter.title}</h3>
            <p>${chapter.description}</p>
            <span class="course-card-foot">${isComplete(chapter, completed) ? 'Complete' : chapter.practice === undefined ? 'Outline' : 'Outline + practice'} <span aria-hidden="true">→</span></span>
          </a>
        </li>`).join('')}
      </ol>
    </section>`;
  }

  function chapterPage(index, existingLessons, completed) {
    const chapter = chapters[index];
    if (!chapter) return null;
    const practice = existingLessons[chapter.practice];
    return `<section class="course-detail" aria-labelledby="chapter-title">
      <a class="course-back" href="#learn">← All chapters</a>
      <p class="course-order">Chapter ${index + 1} of ${count}</p>
      <h1 id="chapter-title">${chapter.title}</h1>
      <p class="course-summary">${chapter.description}</p>
      <p class="course-time">${chapter.lessons.length} planned lessons · about 15 minutes</p>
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

  window.kiwiCourse = {catalogue, chapterPage, count, progress};
})();
