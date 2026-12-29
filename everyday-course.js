(() => {
  // Each row describes a practical situation, a worked prompt, and the details the coach checks.
  const content = [
    {
      title: 'Food, chores, and a calmer week',
      description: 'Decide what to do first, cook with what’s already in the kitchen, and make plans that leave breathing room.',
      outcome: 'Get a short action list, a meal idea you can make tonight, and a plan you can revise when your day changes.',
      lessons: [
        ['Pick the first three chores',
          'It’s 5 pm. You have 25 minutes. Dishes are blocking the bench, the laundry is still wet, and you also need to shop and vacuum.',
          'Ask for what to do first, in a short order that fits your time. Say what can wait.',
          'I have 25 minutes. Dishes are blocking the bench, laundry is wet, and I need to shop and vacuum. Give me the first three steps in order, with a time estimate for each. Put anything that can wait under “Later”.',
          [[/25\s*(?:min|m\b)/i,'Include the 25-minute limit.'],[/dishes.*laundry|laundry.*dishes/is,'Give it the actual chores, including dishes and laundry.'],[/first|priorit|order|three steps/i,'Ask for a short order of tasks or what to do first.']]],
        ['Find what’s blocking a task',
          'You want to cook at 6 pm. The bench needs clearing, rice takes 20 minutes, and the bins can go out any time.',
          'Give it the steps and ask what can happen at the same time.',
          'I want to cook at 6 pm. Clear the bench, start the 20-minute rice, and take the bins out. Which things depend on another step, and what can I do while the rice cooks?',
          [[/rice/i,'Include the rice.'],[/bench/i,'Include the bench that needs clearing.'],[/while|parallel|overlap|same time/i,'Ask which jobs can overlap.']]],
        ['Make a ten-minute version',
          'You meant to clean the kitchen for half an hour. You only have ten minutes now.',
          'Write a follow-up asking for a smaller plan and a clear stopping point.',
          'Make that kitchen plan fit in 10 minutes. Give me two jobs, with the most useful one first, and tell me where to stop.',
          [[/10[\s-]*(?:min|m\b)|ten[\s-]*min/i,'Tell it you only have ten minutes.'],[/stop|finish|done|enough/i,'Ask for a clear place to stop.'],[/two|2\b|one|1\b|short/i,'Limit how much you’ll tackle.']]],
        ['Turn a spoken grocery list into a prompt',
          'A voice draft came out as “spin it” instead of “spinach”. You have spinach, eggs, and cooked potatoes. The spinach needs using first.',
          'Correct the transcript and ask for one dinner from that list. Try your device’s dictation in the box if you like, or type it.',
          'I have spinach, eggs, and cooked potatoes. The spinach needs using first. Suggest one dinner using those ingredients and tell me what pantry extras, if any, it needs.',
          [[/spinach/i,'Correct “spin it” to “spinach” before sending.'],[/eggs?.*potato|potato.*eggs?/is,'Keep the eggs and potatoes in the list.'],[/use.*first|first.*use|use soon|needs using|prioriti/i,'Say the spinach should be used first.']],
          'I have spin it, eggs, and cooked potatoes. Use the spin it first. Suggest one dinner and list any pantry extras.',
          'ChatGPT’s Dictate microphone creates an editable transcript. Review ingredient names and quantities before you send it. This practice uses a sample transcript and works with typing.'],
        ['Cook what you already have',
          'You have chickpeas, half a capsicum, tomatoes, and rice. You have 20 minutes and want to skip the supermarket.',
          'Ask for two simple meals with a use-soon ingredient.',
          'I have chickpeas, half a capsicum, tomatoes, and rice. Use the capsicum first. Give me two dinners under 20 minutes using these ingredients. Mark salt, oil, and other pantry additions as optional.',
          [[/chickpea.*capsicum|capsicum.*chickpea/is,'Supply what you have, including chickpeas and capsicum.'],[/20\s*min|twenty minutes/i,'Include your 20-minute limit.'],[/optional|on hand|no shop|without shop|only (?:these|what)/i,'Make clear whether you can use pantry extras or go shopping.']]],
        ['Make a pantry swap',
          'A recipe asks for milk, but you have oat milk. It also asks for fresh herbs, but yours are dried.',
          'Ask for quantities and what might change in the recipe.',
          'This waffle recipe uses 1 cup of milk and fresh herbs in the topping. I have unsweetened oat milk and dried herbs. Suggest amounts for the swaps and explain what might change in taste or texture.',
          [[/oat milk/i,'Name the substitute you actually have.'],[/amount|quantit|ratio|cup|spoon/i,'Ask how much to use or give the original amount.'],[/texture|taste|change|result|difference/i,'Ask what the swap might change.']]],
        ['Give a recipe a clear preference',
          'You’re making weekend brunch for two. You want gluten-free waffles, have rice flour, and prefer to keep the recipe simple.',
          'Tell ChatGPT the preference, serving size, and what you already have. Ask it to flag packaged ingredients to check if needed.',
          'Suggest a simple gluten-free waffle recipe for two using rice flour. Give measured ingredients and an easy sequence. Flag any packaged ingredients I should check.',
          [[/gluten[ -]*free/i,'Name the gluten-free preference.'],[/rice flour/i,'Say which flour you already have.'],[/two|2\b/i,'Include the number of people.']]],
        ['Plan dinners and one shopping list',
          'You want three dinners. You have eggs and rice, and want one meal to use leftovers from another.',
          'Ask for the meals plus one shopping list that excludes what is already on hand.',
          'Plan three dinners using the eggs and rice I already have. Make one dinner use leftovers from another. Give me one grouped shopping list and leave out the eggs and rice.',
          [[/three|3\b/i,'State the number of dinners.'],[/leftover/i,'Ask for one dinner to reuse leftovers.'],[/shopping list.*(?:leave out|exclude|already|only)|(?:leave out|exclude|already).*shopping list/is,'Ask for one shopping list and say what to leave out.']]],
        ['Replan when an errand moves',
          'You planned groceries at 4 pm and dinner at 6 pm. Now you have a pickup at 4 pm that can’t move.',
          'Ask which part of the plan to change and include a buffer.',
          'I now have a fixed pickup at 4 pm. Groceries were at 4 pm and dinner is at 6 pm. Rework the errands around the pickup, add a travel buffer, and say what to move to tomorrow if it gets tight.',
          [[/pickup|pick.up/i,'Name the fixed pickup.'],[/4\s*p\.?m\.?|16:00/i,'Give the time of the conflict.'],[/buffer|extra time|tomorrow|can wait/i,'Ask for a buffer or a fallback.']]],
        ['Save a prompt you can reuse',
          'Every Sunday you want one quick plan for dinners and essential chores. Each week the details change.',
          'Write a template with places for ingredients, time, and priorities.',
          'Plan my week using these ingredients [ingredients], this time budget [time], and these must-do tasks [priorities]. Give three easy dinners, one shopping list, and two chores to do first. Ask a question if a key detail is missing.',
          [[/\[.+?\]|insert|fill in|placeholder/i,'Put in placeholders you can fill in next week.'],[/ingredient|meal|dinner/i,'Include a food input or result.'],[/time|priorit|must.do|chore/i,'Include a time or priority input.']]]
      ]
    },
    {
      title: 'Spending, routines, and home projects',
      description: 'Make sense of everyday spending, design routines you can keep, and take the first step on a home project.',
      outcome: 'Use sample numbers and measurements to get a clear comparison, a realistic routine, or a plan you can actually follow.',
      lessons: [
        ['Sort a sample week of spending',
          'Sample spending in NZD: groceries 72, bus 16, takeaways 28, streaming 15, and a second grocery trip 24.',
          'Ask for categories, subtotals, and one total. Use these made-up numbers.',
          'Group these NZD expenses by category: groceries 72 and 24, bus 16, takeaways 28, streaming 15. Show the items, each subtotal, and the grand total. Mark anything you’re unsure how to group.',
          [[/72.*24|24.*72/is,'Use both grocery amounts from the sample.'],[/categor|group/i,'Ask it to group the spending.'],[/subtotal|grand total|overall total/i,'Ask for totals you can verify.']]],
        ['Test a small savings change',
          'In a four-week example you spend NZ$28 a week on takeaways. You’re considering a NZ$12 weekly limit.',
          'Ask for the weekly and four-week difference with the arithmetic visible.',
          'Compare NZ$28 per week with NZ$12 per week over four weeks. Show the weekly difference, the four-week total, and the calculation. Treat this as an example budget.',
          [[/28/i,'Include the original NZ$28.'],[/12/i,'Include the proposed NZ$12.'],[/four week|4.week|4\s*\*|calculation|arithmetic/i,'Ask for the four-week result or visible arithmetic.']]],
        ['Compare two furniture options',
          'Desk A is 95 cm wide and costs NZ$120. Desk B is 110 cm wide and costs NZ$170. Your wall has 105 cm clear and your budget is NZ$150.',
          'Ask for a side-by-side comparison and a fit decision based on your limits.',
          'Compare desk A (95 cm, NZ$120) and desk B (110 cm, NZ$170) in a table. My space is 105 cm and my budget is NZ$150. Rule out anything over either limit and flag any missing details to check.',
          [[/105\s*cm/i,'Give the maximum available width.'],[/150/i,'Give the NZ$150 budget.'],[/compar|table|side.by.side|rule out/i,'Ask for a comparison or a rule-out decision.']]],
        ['Describe a better bedroom layout',
          'A 3 m by 3.5 m room needs a desk near the window and a clear path to the door. You want two possible layouts.',
          'Write a brief for a simple floor-plan sketch or a text layout. Give dimensions and the hard constraints.',
          'Suggest two simple floor-plan layouts for a 3 m by 3.5 m bedroom. Put the desk near the window, keep the door path clear, and label any furniture dimensions you had to assume.',
          [[/3\.5/i,'Use both room dimensions.'],[/window/i,'Say where the desk needs to go.'],[/door/i,'Ask it to keep the door path clear.']]],
        ['Give a garden plan room to grow',
          'You have a 2 m by 1 m sunny bed. Plant tags call for 50 cm between lavender plants and 25 cm between thyme plants.',
          'Ask for a rough layout using the supplied spacing rather than guessing new spacing.',
          'Lay out lavender and thyme in a sunny 2 m by 1 m bed. Use 50 cm spacing for lavender and 25 cm for thyme from my plant tags. Show a top-down sketch and tell me what you assumed about the edges.',
          [[/50\s*cm.*25\s*cm|25\s*cm.*50\s*cm/is,'Include both spacing measurements.'],[/bed|2\s*m/i,'Give the bed size or layout context.'],[/layout|sketch|arrang|place/i,'Ask how to arrange the plants.']]],
        ['Plan a low-pressure movement break',
          'You want to spend five minutes moving during a study break. You have a chair, a little floor space, and no equipment.',
          'Ask for a few easy choices and ways to scale down or stop.',
          'Give me three gentle movement options for a five-minute study break: I have a chair, a little space, and no equipment. Include an easier variation for each so I can choose one that feels comfortable.',
          [[/five.min|5\s*min/i,'Give the five-minute limit.'],[/chair|no equipment|space/i,'Tell it what space or equipment you have.'],[/gentle|easy|easier|comfortable/i,'Ask for a gentle or easier version.']]],
        ['Build a short evening routine',
          'You want ten minutes to put things away and get ready for tomorrow before you wind down.',
          'Ask for a small checklist with an even shorter option for busy nights.',
          'Make a 10-minute evening checklist to tidy one surface, pack my bag, and lay out tomorrow’s clothes. Give me a two-minute version for busy nights.',
          [[/10[\s-]*min|ten[\s-]*min/i,'Give the normal time limit.'],[/checklist|sequence|steps/i,'Ask for a compact checklist or sequence.'],[/two.min|2\s*min|fallback|shorter/i,'Ask for a shorter option.']]],
        ['Practise a cue with your dog',
          'You want a short practice session for “sit” at home using rewards.',
          'Ask for small steps and one way to make it easier if your dog gets distracted.',
          'Plan a three-minute at-home “sit” practice for my dog using small rewards. Give three steps and a simpler version if my dog gets distracted.',
          [[/sit/i,'State the cue you want to practise.'],[/reward|treat|positive/i,'Ask for a reward-based session.'],[/distract|simpler|easier|short/i,'Say how you want to handle distractions.']]],
        ['Shrink a home project',
          'Your goal is to reorganise a cluttered hallway. You have 20 minutes today and one empty box.',
          'Ask for a first session with no purchases and a clear finish line.',
          'Plan my first 20 minutes of tidying a cluttered hallway. I have one empty box and don’t want to buy anything. Give me three steps and describe what “done for today” looks like.',
          [[/20\s*min|twenty minutes/i,'Set the first session’s time limit.'],[/hallway|empty box/i,'Give the real area or supplies.'],[/done|stop|finish|first session/i,'Ask for a concrete finish line.']]],
        ['Make a flexible weekend plan',
          'You want to finish one project and keep Sunday afternoon free. You have one hour on Saturday and 30 minutes on Sunday morning.',
          'Ask for one priority, two time blocks, and permission to defer the rest.',
          'Help me make one hour on Saturday and 30 minutes on Sunday morning count on my hallway project. Keep Sunday afternoon free. Pick one priority and say what to defer if I run out of time.',
          [[/saturday/i,'Include the Saturday window.'],[/sunday/i,'Include the Sunday window or constraint.'],[/defer|wait|move|skip|later/i,'Ask what can be postponed.']]]
      ]
    },
    {
      title: 'Languages, messages, and getting back to study',
      description: 'Practise a language, clean up messages and long documents, and break a return to school into manageable steps.',
      outcome: 'Run a short conversation practice, extract what matters from a notice, and make a study plan around your real week.',
      lessons: [
        ['Start a language role-play',
          'You’re learning beginner Spanish and want to practise ordering a coffee. You can change the language if you like.',
          'Give ChatGPT a role and ask for one short turn at a time.',
          'Act as a café server and practise beginner Spanish with me. Ask one short question at a time and wait for my answer. Start by greeting me.',
          [[/beginner|a1|a2|basic|intermediate|advanced|level/i,'Tell it your language level.'],[/café|cafe|coffee|restaurant|shop|order/i,'Choose a real-life conversation setting.'],[/one.*time|wait|one question|turn by turn/i,'Ask it to go one turn at a time.']],
          '', 'ChatGPT Free supports audio-only Voice, subject to usage limits. The same role-play works by typing, and this practice is text-based.'],
        ['Turn corrections into practice sentences',
          'A beginner wrote “Yo es estudiante” and “Quiero dos café” in Spanish.',
          'Ask for the corrections, brief explanations, and new practice sentences using the same patterns.',
          'Correct “Yo es estudiante” and “Quiero dos café”. Explain each change in one short sentence, then give a new Spanish sentence for each pattern for me to try.',
          [[/correct|mistake|error|feedback/i,'Ask for corrections.'],[/explain|why|reason/i,'Ask why each correction is needed.'],[/new.*sentence|practice.*sentence|example.*sentence/i,'Ask for fresh practice sentences.']]],
        ['Choose when you want corrections',
          'You want to hold a three-turn conversation without being interrupted every time you make a mistake.',
          'Tell ChatGPT when and how much feedback to give.',
          'Keep our conversation going for three turns. Save corrections until the end, then show the two most useful ones, with one example sentence for each.',
          [[/end|after|until|finish/i,'Say when to give corrections.'],[/correction|correct|mistake|feedback/i,'Specify the feedback you want.'],[/two|2\b|most useful|short|limit/i,'Cap how much feedback you get.']]],
        ['Translate for a real situation',
          'You need to ask a host in Spanish whether you can arrive two hours earlier.',
          'Ask for a polite translation and a plain-English meaning you can check.',
          'Translate “Could I arrive two hours earlier?” into polite, everyday Spanish for a host. Give me the English meaning of your translation and one shorter option.',
          [[/translate|translation/i,'Ask for a translation.'],[/polite|friendly|formal|casual/i,'Give it the tone or relationship.'],[/meaning|back.translat|plain english|explain/i,'Ask for the meaning so you can check it.']]],
        ['Proofread a message in your voice',
          'Draft text: “Hey just checking if were still on for Satday at 3, no worries if not”.',
          'Ask for corrections while keeping it casual and preserving the time.',
          'Proofread: “Hey just checking if were still on for Satday at 3, no worries if not”. Fix spelling and punctuation, keep my casual voice, and keep Saturday at 3.',
          [[/proofread|spelling|grammar|punctuation/i,'Say what kind of edit you want.'],[/casual|voice|tone|friendly/i,'Tell it to keep your everyday tone.'],[/sat(?:urday|day)?\b.*\b3|\b3.*sat/is,'Include or preserve Saturday at 3.']]],
        ['Summarise a busy notice',
          'Sample notice: The library closes Thursday at 4 pm. Normal hours resume Saturday. Returns go in the outside slot. The Wednesday reading group still meets at 6 pm.',
          'Ask for three bullets with dates and actions preserved.',
          'Summarise this notice in three bullets. Preserve the days and times, and tell me what to do with returns: The library closes Thursday at 4 pm. Normal hours resume Saturday. Returns go in the outside slot. The Wednesday reading group still meets at 6 pm.',
          [[/summari|synopsis|key point/i,'Ask for the main points.'],[/three|3\b|bullet/i,'Specify a short bullet format.'],[/dates|days|time|return/i,'Tell it which details or actions to preserve.']]],
        ['Turn a notice into an action list',
          'Sample club notice: Sign up by Tuesday. Bring a pencil on Thursday. The room will be announced later.',
          'Ask for a checklist that separates confirmed details from unknowns.',
          'Turn this into a checklist: Sign up by Tuesday; bring a pencil Thursday; room announced later. Put confirmed deadlines next to each action and list the room under “Still to confirm”.',
          [[/checklist|action|to.do/i,'Ask for an action list.'],[/tuesday|thursday|deadline/i,'Ask it to preserve dates or include them.'],[/unknown|confirm|announced|missing/i,'Ask it to flag the missing room.']]],
        ['Compare two study options',
          'Sample course A is online, evenings, NZ$450. Course B is on campus, daytime, NZ$300. You can only study after work.',
          'Ask it to compare what’s supplied and list questions to check with the schools.',
          'Compare sample course A (online, evenings, NZ$450) and course B (on campus, daytime, NZ$300). I can only study after work. List the better fit and questions I should confirm about enrolment, fees, and dates.',
          [[/evening|after work/i,'Explain when you can study.'],[/450.*300|300.*450/is,'Include both example fees.'],[/question|check|confirm|verify/i,'Ask what to confirm with the provider.']]],
        ['Make a back-to-school first week',
          'You’re returning to study as an adult. You can do 20 minutes on Tuesday, Thursday, and Saturday, and want to start with basic maths.',
          'Ask for a manageable first week and a backup if you miss a day.',
          'Plan a first week back at study. I can do basic maths for 20 minutes on Tuesday, Thursday, and Saturday. Give one small task per session and a fallback if I miss one.',
          [[/20\s*min|twenty minutes/i,'Give the study time per session.'],[/maths?|subject|topic/i,'Name the skill or subject.'],[/fallback|miss|backup/i,'Ask for a backup if a session doesn’t happen.']]],
        ['Ask for a study check-in you can reuse',
          'You want a short Friday check-in that helps you review what you learned and choose what to practise next.',
          'Write a template that asks for one practice question and makes room to try it before seeing the answer.',
          'Use these notes [paste what I learned]. Give a two-line recap and one practice question about what I found hard [topic]. Wait for my answer, then explain one thing I got right and one thing to try next.',
          [[/notes|\[.+?\]|what i learned/i,'Make room for your own notes or topic.'],[/practice.*question|question|quiz/i,'Ask for an active recall question.'],[/wait|before.*answer|let me try|don.t reveal/i,'Tell it to wait for your answer before giving feedback.']]]
      ]
    }
  ];

  const key = 'kiwineuron-everyday-practice-v1';
  const memory = {};
  const route = (chapter, lesson) => '#everyday-' + (chapter + 1) + '-' + (lesson + 1);
  const place = chapter => 'last-lesson-chapter-' + chapter;
  const chapters = content.map((chapter, index) => ({
    ...chapter,
    practice: index,
    everyday: true,
    lessons: chapter.lessons.map(lesson => lesson[0])
  }));

  function readProgress() {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || '{}');
      return {...stored, ...memory};
    } catch {
      return {...memory};
    }
  }

  function saveProgress(id, change) {
    const progress = readProgress();
    memory[id] = {...progress[id], ...change};
    try {
      localStorage.setItem(key, JSON.stringify({...progress, [id]:memory[id]}));
      delete memory[id];
    } catch {}
  }

  function completedCount(chapter, progress = readProgress()) {
    return content[chapter].lessons.filter((_, index) => progress[route(chapter,index)]?.passed === true).length;
  }

  function resume(chapter) {
    const progress = readProgress();
    const lessons = content[chapter].lessons;
    const recent = progress[place(chapter)]?.index;
    if (Number.isInteger(recent) && lessons[recent] && !progress[route(chapter,recent)]?.passed) {
      return route(chapter,recent);
    }
    const unfinishedDraft = lessons.findIndex((_, index) => {
      const saved = progress[route(chapter,index)];
      return !saved?.passed && typeof saved?.draft === 'string' && saved.draft.trim();
    });
    const firstIncomplete = lessons.findIndex((_, index) => !progress[route(chapter,index)]?.passed);
    return route(chapter,unfinishedDraft >= 0 ? unfinishedDraft : Math.max(0,firstIncomplete));
  }

  function started(chapter) {
    const progress = readProgress();
    return Number.isInteger(progress[place(chapter)]?.index) || content[chapter].lessons.some((_, index) => {
      const saved = progress[route(chapter,index)];
      return saved?.passed === true || (typeof saved?.draft === 'string' && Boolean(saved.draft.trim()));
    });
  }

  function chapterLessons(index) {
    const progress = readProgress();
    const total = content[index].lessons.length;
    const completed = completedCount(index,progress);
    return `<div class="course-practice">
      <div><strong>${completed} of ${total} lessons practised</strong><p>Write a prompt and get feedback here. Try any lesson, or follow them in order.</p></div>
      <a class="course-button" href="${resume(index)}">${completed === total ? 'Review lessons' : started(index) ? 'Resume practice' : 'Start lesson 1'} →</a>
    </div>
    <div class="course-outline">
      <h2>Practice lessons</h2>
      <ol class="everyday-lesson-list">${content[index].lessons.map(([title],lesson) =>
        `<li><a href="${route(index,lesson)}">${title}<span>${progress[route(index,lesson)]?.passed ? 'Practised' : 'Start'} <span aria-hidden="true">→</span></span></a></li>`
      ).join('')}</ol>
    </div>`;
  }

  function mount(app, chapter, index, completeChapter, alreadyEarned) {
    const item = content[chapter]?.lessons[index];
    if (!item) return false;
    const [title, scenario, instruction, example, criteria, transcript, note] = item;
    const id = route(chapter,index);
    const total = content[chapter].lessons.length;
    const saved = readProgress()[id];
    saveProgress(place(chapter),{index});
    const after = index + 1 < total
      ? {href:route(chapter,index+1),label:'Next lesson →'}
      : {href:'#chapter-' + (chapter + 1),label:'Back to chapter →'};
    app.innerHTML = `<section class="course-detail everyday-activity" data-track="everyday" aria-labelledby="everyday-title">
      <a href="#chapter-${chapter + 1}">← Chapter ${chapter + 1}</a>
      <p class="course-order">Everyday life · Chapter ${chapter + 1} · Lesson ${index + 1} of ${total}</p>
      <h1 id="everyday-title" tabindex="-1">${title}</h1>
      <p class="course-time" id="everyday-count">${completedCount(chapter)} of ${total} lessons practised</p>
      <div class="card everyday-scenario"><h2>Your situation</h2><p>${scenario}</p>${note ? `<p class="muted">${note}</p>` : ''}</div>
      <form class="card everyday-prompt">
        <label for="everyday-draft">Write your prompt</label>
        <p id="everyday-instruction">${instruction}</p>
        <textarea id="everyday-draft" required rows="5" maxlength="3000" aria-describedby="everyday-instruction" placeholder="Write what you would ask ChatGPT."></textarea>
        <div class="everyday-actions">
          <button type="submit">Check my prompt</button>
          ${transcript ? '<button type="button" data-example-transcript>Load sample transcript</button>' : ''}
        </div>
      </form>
      <div class="everyday-feedback" id="everyday-feedback" role="status" aria-atomic="true"></div>
      <details class="card everyday-example">
        <summary>See a worked example</summary>
        <p>${example}</p>
      </details>
      <nav class="course-navigation" aria-label="Practice navigation">
        ${index > 0 ? `<a href="${route(chapter,index-1)}">← Previous lesson</a>` : ''}
        <a class="course-button" id="everyday-next" href="${after.href}" ${saved?.passed ? '' : 'hidden'}>${after.label}</a>
      </nav>
    </section>`;
    const form = app.querySelector('.everyday-prompt');
    const field = app.querySelector('#everyday-draft');
    const feedback = app.querySelector('#everyday-feedback');
    const next = app.querySelector('#everyday-next');
    const count = app.querySelector('#everyday-count');
    field.value = typeof saved?.draft === 'string' ? saved.draft : '';
    app.querySelector('#everyday-title').focus({preventScroll:true});
    let awarded = alreadyEarned;

    field.addEventListener('input', () => saveProgress(id,{draft:field.value}));
    app.querySelector('[data-example-transcript]')?.addEventListener('click',()=>{
      if (field.value.trim()) {
        feedback.textContent = 'Clear your draft first if you want to replace it with the sample transcript.';
        field.focus();
        return;
      }
      field.value = transcript;
      saveProgress(id,{draft:field.value});
      field.focus();
    });

    form.addEventListener('submit', event => {
      event.preventDefault();
      const draft = field.value.trim();
      if (draft.length < 15) {
        feedback.textContent = 'Write at least one short sentence about what you want ChatGPT to do.';
        return;
      }
      const result = criteria.map(([rule,tip]) => ({matches:rule.test(draft),tip}));
      const passed = result.every(check => check.matches);
      saveProgress(id,{draft:field.value,...(passed ? {passed:true} : {})});
      const done = completedCount(chapter);
      let message = passed ? 'Your prompt includes the details this practice is looking for.' : 'Try adding the missing details and check your prompt again.';
      if (passed) {
        count.textContent = done + ' of ' + total + ' lessons practised';
        next.hidden = false;
        if (done === total && !awarded) {
          completeChapter();
          awarded = true;
          message = 'Chapter complete. You earned 100 XP.';
        }
      }
      const missing = result.filter(check => !check.matches);
      feedback.innerHTML = `<p><strong>${message}</strong></p>${missing.length ? `<ul>${missing.map(check =>
        `<li>${check.tip}</li>`
      ).join('')}</ul>` : ''}`;
    });
    return true;
  }

  window.kiwiEveryday = {chapters, route, resume, started, chapterLessons, mount};
})();
