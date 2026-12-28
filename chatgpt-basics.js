(() => {
  const platform = navigator.userAgentData?.platform || navigator.platform || '';
  const touchApple = /iPad|iPhone|iPod/i.test(platform)
    || (/^Mac/i.test(platform) && navigator.maxTouchPoints > 1);
  const keyboard = touchApple || navigator.userAgentData?.mobile ? null
    : /^Win/i.test(platform) ? {name: 'Windows', modifier: 'Ctrl', enter: 'Enter'}
    : /^Mac/i.test(platform) ? {name: 'macOS', modifier: 'Command', enter: 'Return'}
    : null;
  const searchKeys = keyboard && `${keyboard.modifier} + K`;
  const pasteKeys = keyboard && `${keyboard.modifier} + V`;
  const lineBreakKeys = keyboard && `Shift + ${keyboard.enter}`;

  const activities = [
    {
      title: 'Send your first message', task: 'Ask a question about an everyday topic and send it in the practice chat.',
      hint: 'Why do leaves change colour in autumn?', feature: 'Send', needs: ['send'],
      check: text => /\b(why|what|how|when|where|can|could|does|is)\b/i.test(text),
      tip: 'Start with a question word like “why” or “how”, then name the thing you’re asking about.'
    },
    {
      title: 'Ask a follow-up in the same chat', task: 'Read the reply about leaves. Ask a second question about something in that reply.',
      hint: 'What happens to the green pigment when it gets colder?', feature: 'Conversation context', needs: ['send'],
      seed: 'leaves', check: text => /\b(leaves?|pigments?|green|colour|color|autumn|that|it|earlier)\b/i.test(text),
      tip: 'Point to a detail in the reply, such as the green pigment. That makes it clearer what you want to explore.'
    },
    {
      title: 'Ask for a simpler explanation', task: 'Ask the chat to explain the idea in plain language.',
      hint: 'Can you explain chlorophyll in simple words for a beginner?', feature: 'Follow-up', needs: ['send'],
      seed: 'leaves', check: text => /\b(simple|simpler|plain|beginner|easy|everyday|jargon)\b/i.test(text),
      tip: 'Say what “easier” means to you. Try “Use simple words for a beginner”.'
    },
    {
      title: 'Ask for one example', task: 'Ask for an example you could see on a walk or at home.',
      hint: 'Give me one example of an autumn colour I might see on a walk.', feature: 'Follow-up', needs: ['send'],
      seed: 'leaves', check: text => /\b(example|show|instance|imagine)\b/i.test(text),
      tip: 'Name the kind of example you want, such as something you could notice on a walk.'
    },
    {
      title: 'Choose how the answer looks', task: 'Ask for a short answer in a list or table.',
      hint: 'List three things plants need in bullet points.', feature: 'Response format', needs: ['send'],
      check: text => /\b(bullets?|list|table|points|numbered)\b/i.test(text),
      tip: 'Name the format you want and give it a length, such as “three bullet points”.'
    },
    {
      title: 'Correct a misunderstanding', task: 'The reply assumes you meant outdoor plants. Send a message that corrects it.',
      hint: 'I meant an indoor plant. Can you explain it for a pot by a window?', feature: 'Conversation context', needs: ['send'],
      seed: 'leaves', check: text => /\b(meant|instead|actually|correction|indoor)\b/i.test(text),
      tip: 'State the revised detail directly so the chat knows what to change.'
    },
    {
      title: 'Edit a message you already sent', task: 'Use Edit on the message in the chat. Change it into a more specific question and save the edit.',
      hint: 'Why do green leaves on indoor plants sometimes turn yellow?', feature: 'Edit message', needs: ['edit'],
      seed: 'leaves', check: text => /\b(indoor|yellow|houseplants?|window|autumn|winter|when|sometimes)\b/i.test(text),
      tip: 'Add one detail that narrows the question. The practice reply updates after you save the edit.'
    },
    {
      title: 'Try another reply', task: 'Use Retry on the sample reply. Compare the two versions, then write one thing that changed in the practice note.',
      hint: 'The second reply used a shorter explanation.', feature: 'Retry reply', needs: ['retry', 'note'],
      seed: 'leaves', note: true, check: text => /\b(shorter|longer|example|detail|simpler|second|word|different|clearer)\b/i.test(text),
      tip: 'Name one visible difference, such as wording, length, or an example.'
    },
    {
      title: 'Keep a useful reply', task: `Select Copy on a sample reply. ${pasteKeys ? `In the practice note, press ${pasteKeys} or choose Paste from the text menu.` : 'Choose Paste from the text menu in the practice note.'} Keep one useful sentence or a short excerpt.`,
      hint: 'Copy the reply, then paste the part you want to keep.', feature: 'Copy reply', needs: ['copy', 'note'],
      seed: 'leaves', note: true, check: text => /\b(leaf|leaves|pigment|plant|chlorophyll|colour|color)\b/i.test(text),
      tip: 'Paste a specific sentence you would keep. That gives you something useful to refer back to.'
    },
    {
      title: 'Start a fresh conversation', task: 'Select New chat, then send a question on a different topic.',
      hint: 'Why does bread dough need time to rise?', feature: 'New chat', needs: ['new', 'send-new'],
      seed: 'leaves', check: text => !/\b(leaf|leaves|chlorophyll|pigment)\b/i.test(text),
      tip: 'Try a genuinely new topic so you can see how a fresh conversation starts.'
    },
    {
      title: 'Open an earlier conversation', task: 'Find Autumn leaves in the chat list and open it. Ask one new question in that conversation.',
      hint: 'Can you remind me what makes the green colour fade?', feature: 'Chat history', needs: ['open-leaves', 'send-leaves'],
      seed: 'history', check: text => /\b(leaves?|green|pigments?|colour|color|that|autumn)\b/i.test(text),
      tip: 'Pick up something already discussed in that chat so you can practise continuing a thread.'
    },
    {
      title: 'Rename a chat', task: 'Use Rename on the current chat. Give it a short title that will be easy to find later.',
      hint: 'Autumn leaf colours', feature: 'Rename chat', needs: ['rename'],
      seed: 'leaves', check: text => text.trim().split(/\s+/).length >= 2 && text.length <= 36,
      tip: 'Choose a short title with two or three words you’re likely to remember.'
    },
    {
      title: 'Search chat history', task: `${searchKeys ? `Press ${searchKeys} or select Search chats.` : 'Select Search chats.'} Search for bread or dough and open the matching chat.`,
      hint: 'dough', feature: 'Chat history search', needs: ['search-bread'],
      seed: 'history', check: text => /\b(bread|dough|baking)\b/i.test(text),
      tip: 'Use a distinctive word from the chat title or messages. The shortcut opens history search on the ChatGPT website for signed-in users.'
    },
    {
      title: 'Add a line break without sending', task: `Write a two-line message. ${lineBreakKeys ? `Press ${lineBreakKeys} or select Add line break.` : 'Select Add line break.'} When you’re ready, select Send.`,
      hint: 'Topic: Indoor plants.\nQuestion: Which ones suit a sunny window?', feature: 'Line break', needs: ['send'],
      check: text => /\n\s*\S/.test(text), requiredText: true,
      tip: 'Put the topic on one line and your question on the next so each is easy to spot.'
    },
    {
      title: 'Stop a response', task: 'Send a practice message and use Stop while the reply is being written. The lab waits several seconds so you have time to try it.',
      hint: 'Tell me about how houseplants grow.', feature: 'Stop response', needs: ['send', 'stop'],
      check: text => text.trim().split(/\s+/).length >= 4,
      tip: 'Try an open question with enough detail to start a response, then watch for Stop.'
    },
    {
      title: 'Try the Search tool', task: 'Open Tools and choose Search. Ask a question that could benefit from up-to-date information. The practice reply shows what to look for in a sourced answer.',
      hint: 'What’s the current opening time for the Wellington Botanic Garden?', feature: 'Search tool', needs: ['tool-search', 'send-search'],
      check: text => /\b(current|today|latest|now|open|opening|recent|this week|this year)\b/i.test(text),
      tip: 'Say which place or date you care about. When using real search results, open the original source to check the details.'
    },
    {
      title: 'Ask about an attached file', task: 'Open Tools and choose Sample file. Send a question about the attached practice notes.',
      hint: 'What actions and due dates are in these meeting notes?', feature: 'File attachment', needs: ['tool-file', 'send-file'],
      check: text => /\b(notes?|file|document|action|actions|due|summary|summaris[ez]e)\b/i.test(text),
      tip: 'Tell the chat what to look for in the file, such as actions or due dates.'
    },
    {
      title: 'Try an image request', task: 'Open Tools and choose Images. Describe one thing you want to see. This activity practises choosing the tool and entering a request.',
      hint: 'Create an illustration of a kiwi in a fern clearing.', feature: 'Images tool', needs: ['tool-images', 'send-images'],
      check: text => /\b(image|illustration|draw|picture|photo|create|illustrate)\b/i.test(text),
      tip: 'Start by naming what you want to see. You’ll practise refining images in the dedicated images lesson.'
    },
    {
      title: 'Try a Temporary Chat', task: 'Choose Temporary chat and send a harmless practice question. Return to a saved chat to see how it differs from a chat that stays in the list.',
      hint: 'Tell me a riddle about a bicycle.', feature: 'Temporary Chat', needs: ['temporary', 'send-temporary', 'leave-temporary'],
      seed: 'leaves', check: text => text.trim().split(/\s+/).length >= 4,
      tip: 'Use a fictional or everyday topic. Check the Temporary label before sending, then return to your saved chat.'
    },
    {
      title: 'Put the basics together', task: 'Start a new chat, send a question on any everyday topic, then send a follow-up in that same conversation.',
      hint: 'Why do cyclists change gears? Follow-up: Which gear helps on a hill?', feature: 'New chat and follow-up', needs: ['new', 'follow-up'],
      check: text => /\b(why|what|how|when|where|can|could|tell|explain|show)\b/i.test(text),
      tip: 'Refer to something from your first message or reply so the follow-up moves the conversation forward.'
    }
  ];

  const everydayUses = [
    'get a quick starting point when you’re stuck on a household task, a hobby, or a practical question.',
    'keep the context in the same chat while you narrow down what to do next.',
    'make unfamiliar advice easier to follow when the explanation gets too technical.',
    'turn a broad idea into an example you can picture or try at home.',
    'ask for a list you can check off or a table you can compare at a glance.',
    'correct a wrong assumption quickly so the next answer fits your situation.',
    'improve the original question when you realise you left out a detail.',
    'get an alternative wording or explanation when the first version is hard to use.',
    'keep a useful instruction, recipe step, or idea in the notes you already use.',
    'start a new chat for a different task so old details don’t carry over.',
    'pick up a plan you’ve already started without typing the background again.',
    'give recurring plans clear names so you can spot them in your history.',
    'find a recipe, checklist, or earlier plan when you remember a word from it.',
    'separate your goal from your constraints so a detailed request is easier to read.',
    'stop a long or off-track reply and make your next instruction clearer.',
    'check opening hours or other changing details, then confirm them on the official page.',
    'pull out an action list from sample notes instead of reading through them again.',
    'sketch a first idea for a hobby project, card, or event flyer.',
    'try a one-off question that you don’t need in your usual chat list.',
    'ask and refine one practical question the same way you would with a helpful person.'
  ];

  const storageKey = 'kiwineuron-chatgpt-lab-v2';
  const maxLength = 900;
  const sampleNotes = 'Weekend project notes\nSam will check the shed measurements by Friday.\nAri will pick up the supplies on Saturday morning.\nThe paint colour still needs to be confirmed.';
  const sampleReply = 'Leaves look green because they contain chlorophyll. In autumn, some plants make less chlorophyll, so other colours become easier to see.';
  const eventNames = {
    send: 'Send a message in the practice chat.',
    edit: 'Choose Edit on the existing message and save a change.',
    retry: 'Select Retry under the sample reply.',
    copy: 'Select Copy under the sample reply.',
    note: 'Write and save a practice note.',
    new: 'Select New chat.',
    'send-new': 'Send a message after opening a new chat.',
    'send-leaves': 'Send a follow-up inside the Autumn leaves chat.',
    'open-leaves': 'Open Autumn leaves from the chat list.',
    rename: 'Choose Rename, type a different title, and save it.',
    'search-bread': 'Open Bread practice from the search results.',
    stop: 'Select Stop while the sample reply is being written.',
    'tool-search': 'Choose Search from Tools.',
    'send-search': 'Send a message with Search selected.',
    'tool-file': 'Choose Sample file from Tools.',
    'send-file': 'Send a question with the sample file attached.',
    'tool-images': 'Choose Images from Tools.',
    'send-images': 'Send your description with Images selected.',
    temporary: 'Open a Temporary chat.',
    'send-temporary': 'Send a message in the Temporary chat.',
    'leave-temporary': 'Open a saved chat after you’ve tried the Temporary chat.',
    'follow-up': 'Send two messages in the same new chat.'
  };

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const words = (value, count) => value.trim().split(/\s+/).slice(0, count).join(' ');
  const message = (role, text) => ({role, text});

  function lessonBanner(title, subtitle, earned) {
    return `<div class="lesson-banner">
      <div>
        <a class="lesson-back" href="#learn">← All chapters</a>
        <h1>${title}</h1>
        <p>${subtitle}</p>
        <span class="lesson-xp">${earned ? '100 XP earned' : 'Earn 100 XP'}</span>
      </div>
    </div>`;
  }

  function loadExample(field, example, status) {
    if (field.value.trim()) {
      status.textContent = 'Your draft is still here. Clear it to load the example.';
    } else {
      field.value = example;
      field.dispatchEvent(new Event('input', {bubbles: true}));
      status.textContent = 'Example loaded. Edit it to make it your own.';
    }
    field.focus();
  }

  function makeRun(activity) {
    const leaves = {id: 'leaves', title: 'Autumn leaves', messages: [message('user','Why do leaves change colour in autumn?'), message('assistant',sampleReply)]};
    const bread = {id: 'bread', title: 'Bread practice', messages: [message('user','Why does dough rise?'), message('assistant','Yeast makes small bubbles of gas in the dough, which make it expand.')]};
    const chats = activity.seed === 'history' ? [bread, leaves] : activity.seed === 'leaves' ? [leaves]
      : [{id: 'initial', title: 'Practice chat', messages: []}];
    return {chats, activeId: chats[0].id, performed: {}, draft: '', note: '', mode: '', checked: false};
  }

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved && Number.isInteger(saved.step) && saved.step >= 0 && saved.step < activities.length && Array.isArray(saved.runs)) {
        return saved;
      }
    } catch {}
    return {step: 0, runs: [], finished: false};
  }

  function sampleAnswer(run, text, alternate = false) {
    if (run.mode === 'file') return 'From the sample notes: Sam will check the shed measurements by Friday. Ari will pick up supplies on Saturday morning. The paint colour still needs confirmation.';
    if (run.mode === 'search') return 'Sample search response: opening hours and other time-sensitive details can change. In ChatGPT Search, look for a source link, open the official page and check when it was updated.';
    if (run.mode === 'images') return `Sample image brief: “${words(text, 18)}”. In the dedicated images lesson, you’ll build on a brief like this by specifying style and composition.`;
    if (/\b(simple|simpler|plain|beginner|jargon)\b/i.test(text)) return 'In simple words: the green colour in some leaves fades, so yellows and oranges are easier to see.';
    if (/\b(table)\b/i.test(text)) return 'What a plant needs   Why it helps\nLight                         Helps the plant make food\nWater                        Helps carry nutrients\nSpace                        Gives roots room to grow';
    if (/\b(bullets?|list|points)\b/i.test(text)) return '• Light helps a plant make food.\n• Water helps carry nutrients.\n• Space gives the roots room to grow.';
    if (/\b(example|instance)\b/i.test(text)) return 'A common example is a deciduous tree with leaves that turn yellow as the weather cools.';
    if (/\b(indoor|houseplants?|window|yellow)\b/i.test(text)) return 'For an indoor plant, yellowing leaves can have several causes. One useful detail to check is how wet the soil has been.';
    if (/\b(bread|dough|yeast)\b/i.test(text)) return 'As yeast feeds, it produces gas. Some of that gas gets trapped in the dough, making it expand.';
    if (/\b(bike|bicycle|cyclists?|gears?)\b/i.test(text)) return 'A lower bike gear makes each turn of the pedals easier, which can help when going uphill.';
    if (/\b(leaves?|pigments?|chlorophyll|autumn|plants?)\b/i.test(text)) return alternate
      ? 'Think of the green pigment like a colour that covers the others. When there is less of it, yellow and orange colours can show through.' : sampleReply;
    return `You sent “${words(text, 12)}”. Try asking a follow-up, adding one detail, or asking for an example.`;
  }

  let keyListener;
  let responseTimer;
  window.mountChatGPTBasics = function mountChatGPTBasics(app, completeLesson, earned = false) {
    clearTimeout(responseTimer);
    if (keyListener) window.removeEventListener('keydown', keyListener);
    const progress = loadProgress();
    let searchOpen = false;
    let searchTerm = '';
    let editIndex = -1;
    let renaming = false;
    let toolsOpen = false;
    let currentReply = '';
    let temporaryChat = null;
    let replyStopped = false;
    let replyForNote = '';

    function save() {
      try {
        localStorage.setItem(storageKey, JSON.stringify(progress));
      } catch {}
    }

    function activeRun() {
      const activity = activities[progress.step];
      return progress.runs[progress.step] ??= makeRun(activity);
    }

    function activeChat(run = activeRun()) {
      return temporaryChat || run.chats.find(chat => chat.id === run.activeId) || run.chats[0];
    }

    function signal(name, value = true) {
      const run = activeRun();
      run.performed[name] = value;
      run.checked = false;
      save();
    }

    function focus(selector) {
      if (selector) app.querySelector(selector)?.focus();
    }

    function stopPending() {
      clearTimeout(responseTimer);
      currentReply = '';
      replyStopped = false;
    }

    function resetPanels() {
      stopPending();
      temporaryChat = null;
      searchOpen = toolsOpen = renaming = false;
      searchTerm = '';
      editIndex = -1;
      replyForNote = '';
    }

    function render(focusTarget) {
      const main = lessonBanner('ChatGPT basics', 'Get something useful done while learning the chat tools. Your work saves on this device.', earned || progress.finished);
      if (progress.finished) {
        app.innerHTML = `<section class="lesson lesson-adventure basics-practice">${main}
          <div class="card lesson-complete">
            <h2 tabindex="-1">Lesson complete</h2>
            <p>You practised 20 ways to ask, refine, and reuse everyday answers. Next, turn a rough request into a useful plan.</p>
            <div class="basics-actions">
              <a class="basics-primary" href="#chapter-2">Next chapter →</a>
              <button class="basics-secondary" type="button" data-action="review">Review activities</button>
            </div>
          </div>
        </section>`;
        app.querySelector('[data-action="review"]').onclick = () => {
          progress.finished = false;
          progress.step = 0;
          save();
          render('.basics-question');
        };
        focus(focusTarget === '.basics-question' ? 'h2' : focusTarget);
        return;
      }

      const activity = activities[progress.step];
      const run = activeRun();
      const chat = activeChat(run);
      const step = progress.step + 1;
      const ready = activity.needs.every(need => run.performed[need]) && (!activity.requiredText || activity.check(run.lastText || ''));
      const canLoadExample = activity.needs.includes('send') || run.mode && activity.needs.includes('send-' + run.mode) || editIndex >= 0;
      app.innerHTML = `<section class="lesson lesson-adventure basics-practice">
        ${main}
        <div class="lesson-layout">
          <div class="lesson-side">
            <div class="basics-progress">
              <strong>Activity ${step} of ${activities.length}</strong>
              <progress aria-label="Current activity" value="${step}" max="${activities.length}"></progress>
              <div class="lesson-trail" aria-hidden="true">${activities.map((_, index) => `<span class="${index + 1 === step ? 'current' : index + 1 < step ? 'visited' : ''}"></span>`).join('')}</div>
            </div>
            <div class="card basics-task">
              <h2 class="basics-question" tabindex="-1">${activity.title}</h2>
              <p>${activity.task}</p>
              <p class="lesson-use-case"><strong>Use it to</strong> ${everydayUses[progress.step]}</p>
              <details class="basics-example"><summary>See an example</summary><p>${escape(activity.hint)}</p>
                ${canLoadExample ? '<button type="button" class="basics-secondary" data-action="use-example">Load example into chat</button>' : ''}
              </details>
            </div>
        <details class="basics-shortcuts"><summary>Keyboard shortcuts</summary>
          ${keyboard ? `<p><strong>${keyboard.name}</strong> · <kbd>${searchKeys}</kbd> opens chat search, <kbd>Esc</kbd> closes it, and <kbd>${pasteKeys}</kbd> pastes into the note. In the practice chat, <kbd>${keyboard.enter}</kbd> sends a message and <kbd>${lineBreakKeys}</kbd> starts a new line.</p>` : ''}
          <p>Use the on-screen controls to complete every activity. For example, select Search chats to search or Send to send your message.</p>
        </details>
          </div>
          <div class="lesson-workspace">
        <section class="basics-lab" aria-label="Practice chat">
          <div class="lab-toolbar">
            <strong>Practice chat</strong>
            <button type="button" class="basics-secondary" data-action="new">New chat</button>
            <button type="button" class="basics-secondary" data-action="search" aria-expanded="${searchOpen}">Search chats</button>
            <button type="button" class="basics-secondary" data-action="temporary">Temporary chat</button>
          </div>
          ${searchOpen ? `<div class="lab-search"><label for="lab-search">Search chat history</label>
            <input id="lab-search" type="search" autocomplete="off" value="${escape(searchTerm)}">
            ${keyboard ? `<p class="lab-keyboard"><kbd>Esc</kbd> closes search.</p>` : ''}</div>` : ''}
          <div class="lab-chat-list" aria-label="Saved practice chats"></div>
          <div class="lab-chat-heading">
            ${renaming ? `<form class="lab-rename"><label for="lab-title">Chat name</label><input id="lab-title" maxlength="55" required value="${escape(chat.title)}"><button type="submit">Save name</button><button class="basics-secondary" type="button" data-action="cancel-rename">Cancel</button></form>`
              : `<strong>${escape(chat.title)}</strong>${chat.temporary ? '<span>Temporary chat</span>' : '<button class="basics-secondary" type="button" data-action="rename">Rename</button>'}`}
          </div>
          <div class="lab-messages" aria-label="Conversation">
            ${chat.messages.length ? chat.messages.map((entry, i) => `
              <article class="lab-message lab-${entry.role}">
                <strong>${entry.role === 'user' ? 'You' : 'Practice reply'}${entry.role === 'user' ? '' : '<span class="lab-reply-mark" aria-hidden="true">✦</span>'}</strong>
                <p>${escape(entry.text)}</p>
                <div class="lab-message-actions">
                  ${entry.role === 'user' ? `<button type="button" class="basics-secondary" data-action="edit" data-index="${i}">Edit</button>`
                    : `<button type="button" class="basics-secondary" data-action="retry" data-index="${i}">Retry</button>
                    <button type="button" class="basics-secondary" data-action="copy" data-index="${i}">Copy</button>`}
                </div>
              </article>`).join('') : '<p class="lab-empty">Write a message to start this conversation.</p>'}
            ${currentReply ? '<p role="status">Writing a sample reply…</p>' : ''}
            ${replyStopped ? '<p role="status">Response stopped.</p>' : ''}
          </div>
          <form class="lab-compose">
            <div class="lab-tool-area">
              <button type="button" class="basics-secondary" data-action="tools" aria-expanded="${toolsOpen}">Tools</button>
              ${run.mode ? `<span class="lab-chip">${{search:'Search',file:'Weekend plans.txt',images:'Images'}[run.mode]}</span>
                <button type="button" class="basics-secondary" data-action="clear-tool">Clear tool</button>` : ''}
              ${toolsOpen ? '<div class="lab-tools"><button type="button" class="basics-secondary" data-action="tool" data-mode="search">Search</button><button type="button" class="basics-secondary" data-action="tool" data-mode="file">Sample file</button><button type="button" class="basics-secondary" data-action="tool" data-mode="images">Images</button></div>' : ''}
            </div>
            ${run.mode === 'file' ? `<details class="basics-example"><summary>Read the sample file</summary><p class="lab-file">${sampleNotes}</p></details>` : ''}
            <label for="lab-message">${editIndex >= 0 ? 'Edit your message' : 'Your message'}</label>
            <textarea id="lab-message" maxlength="${maxLength}" rows="3" required>${escape(run.draft)}</textarea>
            <div class="basics-actions">
              ${currentReply ? '<button type="button" data-action="stop">Stop</button>' : `<button type="submit">${editIndex >= 0 ? 'Save edit' : 'Send'}</button>`}
              ${activity.feature === 'Line break' ? '<button type="button" class="basics-secondary" data-action="line-break">Add line break</button>' : ''}
              ${editIndex >= 0 ? '<button type="button" class="basics-secondary" data-action="cancel-edit">Cancel edit</button>' : ''}
            </div>
          </form>
          <p class="lab-announcement" role="status"></p>
        </section>
        ${activity.note ? `<form class="card lab-note"><label for="lab-note">Your practice note</label>
          <textarea id="lab-note" rows="3" maxlength="${maxLength}" required>${escape(run.note)}</textarea>
          ${replyForNote ? '<button type="button" class="basics-secondary" data-action="insert-reply">Insert reply into note</button>' : ''}
          <button type="submit" class="basics-secondary">Save note</button></form>` : ''}
        ${run.checked ? feedback(activity, run, ready) : ''}
        <div class="basics-navigation">
          ${progress.step ? '<button type="button" class="basics-secondary" data-action="back">← Previous activity</button>' : ''}
          <button type="button" class="basics-secondary" data-action="check">Get feedback</button>
          ${ready && run.checked ? `<button type="button" data-action="next">${step === activities.length ? 'Finish lesson' : 'Next activity →'}</button>` : ''}
        </div>
          </div>
        </div>
      </section>`;

      const section = app.querySelector('.basics-practice');
      renderChatList();
      section.addEventListener('click', handleClick);
      section.addEventListener('submit', handleSubmit);
      section.addEventListener('input', handleInput);
      section.addEventListener('keydown', event => {
        if (event.target.id === 'lab-message' && event.key === 'Enter' && !event.shiftKey
          && !event.ctrlKey && !event.altKey && !event.metaKey && !event.isComposing && !currentReply
          && (keyboard || matchMedia('(pointer: fine)').matches)) {
          event.preventDefault();
          event.target.form.querySelector('button[type="submit"]')?.click();
        }
      });
      focus(focusTarget);
    }

    function feedback(activity, run, ready) {
      const evidence = run.lastText || '';
      const missing = activity.needs.filter(need => !run.performed[need]);
      const excerpt = evidence ? `<p>You wrote <q>${escape(words(evidence, 19))}${evidence.trim().split(/\s+/).length > 19 ? '…' : ''}</q></p>` : '';
      let suggestion = activity.tip;
      if (evidence && activity.check(evidence)) {
        const count = evidence.trim().split(/\s+/).length;
        if (activity.feature === 'Response format' && !/\b([1-9]|one|two|three|four|five)\b/i.test(evidence)) {
          suggestion = 'You chose a format. Add a number, such as three bullets, so the reply has a clear length.';
        } else if (activity.feature === 'Search tool' && !/\b(in|at|for|on)\b/i.test(evidence)) {
          suggestion = 'You asked for a current answer. Add a location, organisation, or date to narrow the search.';
        } else if ((evidence.match(/\?/g) || []).length > 1 && activity.feature !== 'New chat and follow-up') {
          suggestion = 'You asked more than one question. Try one question first, then use the next message to follow up.';
        } else if (count < 5 && !activity.note && !run.performed.rename && !run.performed['search-bread']) {
          suggestion = 'You gave the chat a starting point. Add one concrete detail to help it respond to your situation.';
        }
      }
      const nextAction = missing.length ? `<ul>${missing.map(need => `<li>${eventNames[need]}</li>`).join('')}</ul>` : '';
      return `<section class="card basics-feedback" aria-labelledby="lab-feedback" aria-live="polite">
        <h2 id="lab-feedback" tabindex="-1">${ready ? 'Feedback' : 'One more thing to try'}</h2>
        ${excerpt}<p>${suggestion}</p>${nextAction}
        ${!ready && !missing.length ? '<p>Edit your message or send a new one with a line break, then check again.</p>' : ''}
        ${ready && evidence && !activity.check(evidence) ? `<p><strong>Try this:</strong> ${activity.hint}</p>` : ''}
      </section>`;
    }

    function renderChatList() {
      const run = activeRun();
      const list = app.querySelector('.lab-chat-list');
      if (!list) return;
      list.hidden = !searchOpen && run.chats.length === 1 && run.chats[0].id === 'initial' && !temporaryChat;
      const term = searchTerm.trim().toLowerCase();
      const chats = run.chats.filter(chat => !searchOpen || !term || [chat.title, ...chat.messages.map(m => m.text)].some(v => v.toLowerCase().includes(term)));
      list.innerHTML = chats.map(chat => `<button type="button" class="basics-secondary" data-action="open" data-id="${escape(chat.id)}" aria-current="${!temporaryChat && run.activeId === chat.id}">${escape(chat.title)}</button>`).join('')
        || '<span>No matching chats.</span>';
    }

    function timestampName(run) {
      return 'Chat ' + (run.chats.length + 1);
    }

    function handleClick(event) {
      const button = event.target.closest('[data-action]');
      if (!button) return;
      const action = button.dataset.action;
      const run = activeRun();
      const chat = activeChat(run);
      const index = Number(button.dataset.index);
      if (action === 'new') {
        resetPanels();
        const title = timestampName(run);
        const fresh = {id: 'new-' + run.chats.length, title, messages: []};
        run.chats.push(fresh);
        run.activeId = fresh.id;
        run.mode = '';
        signal('new');
        render('#lab-message');
      } else if (action === 'temporary') {
        resetPanels();
        temporaryChat = {id:'temporary', title:'Temporary chat', messages:[], temporary:true};
        run.mode = '';
        signal('temporary');
        render('#lab-message');
      } else if (action === 'search') {
        searchOpen = !searchOpen;
        searchTerm = '';
        render(searchOpen ? '#lab-search' : '[data-action="search"]');
      } else if (action === 'open') {
        if (temporaryChat && run.performed['send-temporary']) signal('leave-temporary');
        const query = searchTerm.trim();
        if (searchOpen && query && button.dataset.id === 'bread') {
          run.lastText = query;
          signal('search-bread');
        }
        resetPanels();
        run.activeId = button.dataset.id;
        if (run.activeId === 'leaves') signal('open-leaves');
        save();
        render('#lab-message');
      } else if (action === 'rename' || action === 'cancel-rename') {
        renaming = action === 'rename';
        render(renaming ? '#lab-title' : '[data-action="rename"]');
      } else if (action === 'tools' || action === 'tool' || action === 'clear-tool') {
        if (action === 'tool') {
          run.mode = button.dataset.mode;
          signal('tool-' + run.mode);
        } else if (action === 'clear-tool') {
          run.mode = '';
          save();
        }
        toolsOpen = action === 'tools' && !toolsOpen;
        render(toolsOpen ? '.lab-tools button' : '#lab-message');
      } else if (action === 'edit' || action === 'cancel-edit') {
        const editing = action === 'edit' && chat.messages[index]?.role === 'user';
        editIndex = editing ? index : -1;
        run.draft = editing ? chat.messages[index].text : '';
        render('#lab-message');
      } else if (action === 'retry') {
        const earlier = chat.messages.slice(0, index).reverse().find(m => m.role === 'user');
        if (!earlier) return;
        const original = sampleAnswer(run, earlier.text);
        const alternate = sampleAnswer(run, earlier.text, true);
        const replacement = alternate === original
          ? 'Another way to look at it: ' + original : alternate;
        chat.messages[index] = message('assistant', chat.messages[index].text === replacement ? original : replacement);
        signal('retry');
        render(`[data-action="retry"][data-index="${index}"]`);
      } else if (action === 'copy') {
        copyReply(chat.messages[index].text, run);
      } else if (action === 'use-example') {
        loadExample(app.querySelector('#lab-message'), activities[progress.step].hint, app.querySelector('.lab-announcement'));
      } else if (action === 'line-break') {
        const field = app.querySelector('#lab-message');
        if (field.value.length - (field.selectionEnd - field.selectionStart) < maxLength) {
          field.setRangeText('\n', field.selectionStart, field.selectionEnd, 'end');
          run.draft = field.value;
          save();
        }
        field.focus();
      } else if (action === 'insert-reply') {
        const note = app.querySelector('#lab-note');
        const separator = note.value.trim() ? '\n' : '';
        note.value = (note.value + separator + replyForNote).slice(0, maxLength);
        run.note = note.value;
        save();
        note.focus();
      } else if (action === 'stop') {
        stopPending();
        replyStopped = true;
        signal('stop');
        render('[data-action="check"]');
      } else if (action === 'check') {
        run.checked = true;
        save();
        render('#lab-feedback');
      } else if (action === 'back' || action === 'next') {
        resetPanels();
        if (action === 'back') progress.step--;
        else if (progress.step < activities.length - 1) progress.step++;
        else {
          completeLesson();
          progress.finished = true;
          earned = true;
        }
        save();
        render('.basics-question');
      }
    }

    async function copyReply(text, run) {
      let copied = false;
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {}
      if (!app.querySelector('.basics-lab') || run !== activeRun()) return;
      signal('copy');
      if (!copied && activities[progress.step].note) {
        replyForNote = text;
        render('[data-action="insert-reply"]');
      }
      app.querySelector('.lab-announcement').textContent = copied ? 'Reply copied.'
        : replyForNote ? 'Clipboard unavailable. You can insert the reply into your practice note.'
        : 'Clipboard unavailable. You can select the reply text and copy it from the text menu.';
    }

    function handleSubmit(event) {
      event.preventDefault();
      const form = event.target;
      const run = activeRun();
      const chat = activeChat(run);
      const input = form.querySelector('textarea, input');
      const value = input?.value.trim().slice(0, maxLength);
      if (!value) return;
      if (form.matches('.lab-rename')) {
        if (value === chat.title) return;
        chat.title = value;
        renaming = false;
        run.lastText = value;
        signal('rename');
        render('[data-action="check"]');
      } else if (form.matches('.lab-note')) {
        run.note = value;
        run.lastText = value;
        signal('note');
        render('[data-action="check"]');
      } else if (form.matches('.lab-compose') && !currentReply) {
        run.draft = '';
        run.lastText = value;
        replyStopped = false;
        if (editIndex >= 0) {
          if (chat.messages[editIndex].text === value) {
            run.draft = value;
            render('#lab-message');
            app.querySelector('.lab-announcement').textContent = 'Change the message before saving the edit.';
            return;
          }
          chat.messages.splice(editIndex, chat.messages.length - editIndex, message('user',value), message('assistant',sampleAnswer(run,value)));
          editIndex = -1;
          signal('edit');
        } else {
          chat.messages.push(message('user', value));
          if (chat.messages.length > 16) chat.messages.splice(0, chat.messages.length - 16);
          signal('send');
          if (run.mode) signal('send-' + run.mode);
          if (chat.temporary) signal('send-temporary');
          if (chat.id === 'leaves') signal('send-leaves');
          if (chat.id.startsWith('new-')) signal('send-new');
          if (chat.id.startsWith('new-') && chat.messages.filter(entry => entry.role === 'user').length >= 2) signal('follow-up');
          const reply = sampleAnswer(run,value);
          if (activities[progress.step].needs.includes('stop') && !run.performed.stop) {
            currentReply = reply;
            responseTimer = setTimeout(() => {
              if (!app.querySelector('.basics-lab')) return;
              chat.messages.push(message('assistant', reply));
              currentReply = '';
              save();
              render('#lab-message');
            }, 5200);
          } else {
            chat.messages.push(message('assistant', reply));
          }
        }
        save();
        render(currentReply ? '[data-action="stop"]' : '#lab-message');
      }
    }

    function handleInput(event) {
      const input = event.target;
      const run = activeRun();
      if (input.id === 'lab-search') {
        searchTerm = input.value;
        renderChatList();
      } else if (input.id === 'lab-message') {
        run.draft = input.value;
        save();
      } else if (input.id === 'lab-note') {
        run.note = input.value;
        save();
      }
    }

    keyListener = event => {
      if (!app.querySelector('.basics-lab') || document.querySelector('dialog[open]')) return;
      if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && !event.isComposing && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchOpen = true;
        render('#lab-search');
      } else if (event.key === 'Escape' && searchOpen) {
        event.preventDefault();
        searchOpen = false;
        render('[data-action="search"]');
      }
    };
    window.addEventListener('keydown', keyListener);
    render();
  };
  const topicCriteria = {
    1: [
      [/\b(write|draft|explain|summari[sz]e|help|make|create|plan|compare|recommend|list|organise|organize|give)\b/i, 'Start with an action, such as “draft”, “plan”, or “compare”.'],
      [/\b(for|given|because|about|who|context|audience|customer|team|student)\b/i, 'Say who the answer is for or add a detail about the situation.'],
      [/\b(table|list|bullets?|words?|sentences?|format|under|within|limit)\b/i, 'Tell ChatGPT the output format or one limit, such as a short bullet list.']
    ],
    2: [
      [/\b(plan|schedule|priorit|organis|organiz|task|time|week|day)\w*/i, 'Name the task, routine, or time period you want help organising.'],
      [/\b(hour|hours|minutes?|am|pm|monday|friday|weekday|weekend|deadline|available|before)\b/i, 'Add your available time or an actual deadline.'],
      [/\b(priority|priorities|important|breaks?|buffer|must|first|realistic)\b/i, 'Identify the highest priority or ask for breaks and buffer time.']
    ],
    3: [
      [/\b(show|illustrat|draw|image|picture|create|design|photo|painting)\w*/i, 'Say that you want an image and name its main subject.'],
      [/\b(background|foreground|centre|center|close-up|wide|portrait|landscape|frame|composition)\b/i, 'Describe where the subject sits or what belongs in the background.'],
      [/\b(style|colour|color|light|lighting|watercolour|watercolor|minimal|poster|illustration|realistic|palette)\b/i, 'Give a style, mood, lighting choice, or intended use.']
    ],
    4: [
      [/\b(find|research|compare|check|verify|look up|sources?|facts?)\b/i, 'State the specific claim or question you want to research.'],
      [/\b(sources?|citations?|evidence|references?|links?|official|primary)\b/i, 'Ask for original sources or links you can open yourself.'],
      [/\b(current|recent|date|latest|published|independent|verify|uncertaint|conflict)\w*/i, 'Add a date range, ask for conflicting evidence, or ask for uncertainties to be flagged.']
    ],
    5: [
      [/\b(summari[sz]e|extract|rewrite|review|compare|organise|organize|list|identify)\b/i, 'Say what you want done with the document, such as extracting action items.'],
      [/\b(document|file|notes|draft|report|text|memo|sample|attachment|policy)\b/i, 'Describe which document or section to focus on.'],
      [/\b(table|bullets?|points|uncertaint|flag|quote|page|format|list|confidential|anonymi[sz])\w*/i, 'Ask for a format, page references, or uncertain details to be flagged.']
    ]
  };

  window.mountKiwiLessonPractice = function mountKiwiLessonPractice(container, lessonIndex, example) {
    const key = 'kiwineuron-practice-draft-' + lessonIndex;
    container.innerHTML = `<form>
      <label for="topic-prompt">Your practice prompt</label>
      <textarea id="topic-prompt" rows="3" maxlength="${maxLength}" required></textarea>
      <div class="basics-actions"><button type="submit" class="basics-secondary">Get prompt feedback</button></div>
      <div class="topic-feedback" aria-live="polite"></div>
    </form>`;
    const form = container.querySelector('form');
    const input = form.querySelector('textarea');
    const result = form.querySelector('.topic-feedback');
    const exampleButton = container.parentElement.querySelector('.lesson-load-example');
    try { input.value = localStorage.getItem(key) || ''; } catch {}
    input.addEventListener('input', () => {
      try { localStorage.setItem(key, input.value); } catch {}
    });
    if (exampleButton) {
      exampleButton.addEventListener('click', () => loadExample(input, example, result));
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      const draft = input.value.trim();
      if (!draft) return;
      const tips = topicCriteria[lessonIndex].filter(([pattern]) => !pattern.test(draft)).map(([, tip]) => tip);
      const note = tips.length
        ? `<ul>${tips.map(tip => `<li>${tip}</li>`).join('')}</ul>`
        : '<p>Your prompt has the main details for this activity. Try adding one example of what a useful answer would look like.</p>';
      result.innerHTML = `<strong>Feedback</strong><p>You wrote <q>${escape(words(draft, 20))}${draft.split(/\s+/).length > 20 ? '…' : ''}</q></p>${note}`;
    });
  };

  window.mountKiwiTopicLesson = function mountKiwiTopicLesson(app, index, lesson, earned, complete, next) {
    const [title, , description, example, question, choices, correct] = lesson;
    const theme = ['fern', 'fern', 'sunrise', 'berry', 'sky', 'gold'][index];
    app.innerHTML = `<section class="lesson lesson-adventure basics-practice topic-lesson" data-lesson-theme="${theme}">
      ${lessonBanner(escape(title), escape(description), earned)}
      <div class="lesson-layout">
        <section class="card basics-activity" aria-labelledby="practice-title">
          <h2 id="practice-title">Try it yourself</h2>
          <p>Write your own prompt and get feedback here.</p>
          <details class="basics-example">
            <summary>See an example</summary>
            <p class="lesson-example-text">${escape(example)}</p>
            <button type="button" class="basics-secondary lesson-load-example">Load example into practice</button>
          </details>
          <div id="lesson-practice"></div>
        </section>
        <section class="card lesson-check" aria-labelledby="check-title">
          <h2 id="check-title">Quick check</h2>
          <p>${escape(question)}</p>
          <div class="lesson-options">
            ${choices.map((option, i) => `<button type="button" class="option" data-i="${i}">
              <span class="lesson-option-mark" aria-hidden="true">${'ABC'[i]}</span><span>${escape(option)}</span>
            </button>`).join('')}
          </div>
          <p class="lesson-check-feedback" id="feedback" role="status"></p>
          <button type="button" id="next" hidden>Next chapter →</button>
        </section>
      </div>
    </section>`;
    window.mountKiwiLessonPractice(app.querySelector('#lesson-practice'), index, example);
    const options = [...app.querySelectorAll('.option')];
    const feedback = app.querySelector('#feedback');
    const continueButton = app.querySelector('#next');
    for (const option of options) {
      option.addEventListener('click', () => {
        const right = Number(option.dataset.i) === correct;
        for (const choice of options) choice.removeAttribute('data-result');
        option.dataset.result = right ? 'correct' : 'try-again';
        if (!right) {
          feedback.textContent = 'Try again. Use the example to help you choose.';
          return;
        }
        complete();
        feedback.textContent = earned ? 'Correct! Lesson complete. You’ve already earned its XP.' : 'Correct! Lesson complete. +100 XP';
        app.querySelector('.lesson-xp').textContent = '100 XP earned';
        continueButton.hidden = false;
        for (const choice of options) choice.disabled = true;
      });
    }
    continueButton.addEventListener('click', next);
  };

})();
