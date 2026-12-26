(() => {
  const activities = [
    {
      title: 'How do you send your first message?',
      task: 'Open ChatGPT in another tab. Type a question in your own words, then copy or retype it into ChatGPT’s message box and send it. Use a harmless topic you are curious about.',
      example: 'Why do some leaves change colour in autumn?'
    },
    {
      title: 'How do you ask a follow-up?',
      task: 'Stay in the same chat. Ask a question that refers to the reply you just got. Try using “that” or “it” instead of repeating your full topic.',
      example: 'What causes that to happen?'
    },
    {
      title: 'What do you do when a word is unfamiliar?',
      task: 'Choose a word or phrase from the reply. Ask ChatGPT to explain what it means in this conversation.',
      example: 'What does “pigment” mean here?'
    },
    {
      title: 'How do you ask to see an example?',
      task: 'Ask for one everyday example of the idea you’re exploring. Compare the example with the earlier explanation.',
      example: 'Can you give me one example I might notice on a walk?'
    },
    {
      title: 'How can ChatGPT ask you a question?',
      task: 'Ask ChatGPT to ask you one friendly question about your topic. When it replies, answer its question in the same chat and see how the conversation changes.',
      example: 'Ask me one question about what I find interesting about plants.'
    },
    {
      title: 'How do you correct a misunderstanding?',
      task: 'Change or correct a detail from your current conversation. Send the correction as a new message and see which part of the response changes.',
      example: 'I meant leaves on indoor plants. Can you explain from there?'
    },
    {
      title: 'How do you get another response?',
      task: 'Ask for another version of an earlier reply. If you see a Retry or similar action under a response, you can try that as well and compare the two versions.',
      example: 'Can you explain the same thing in a different way?'
    },
    {
      title: 'How do you edit something you sent?',
      task: 'Write a replacement for one of your earlier messages. Look for an Edit action on the message you sent and use it if available. If you can’t find it, send your replacement as a new message.',
      example: 'Why do some trees keep their leaves in winter?'
    },
    {
      title: 'How do you keep just part of a reply?',
      task: 'Select a sentence from a reply or use its Copy action if you want the whole response. Paste one useful sentence into the practice box below.',
      example: 'Paste a sentence you’d want to remember.',
      note: true
    },
    {
      title: 'How do you start a fresh conversation?',
      task: 'Choose New chat in ChatGPT. Send a question on a different topic and notice where the new conversation appears.',
      example: 'Why do some bread recipes ask you to let the dough rest?'
    },
    {
      title: 'How do you go back to your first chat?',
      task: 'Open your first conversation from the sidebar if it’s available, or switch to its tab if you kept it open. Ask one more question about the original topic. You can practise with the current chat if your earlier one is unavailable.',
      example: 'What detail about this topic surprised you most?'
    },
    {
      title: 'How do you give a conversation a useful name?',
      task: 'Think of a short title that would help you recognise one of your practice chats later. Look for a Rename action in the chat’s menu if available.',
      example: 'Autumn leaves practice',
      note: true,
      label: 'Your chat title'
    },
    {
      title: 'How do you find an old conversation?',
      task: 'Pick a distinctive word from one of the chats you started. Enter it in ChatGPT’s sidebar Search if available and open a matching conversation. If Search is unavailable, practise choosing a useful search word and revisit a chat from the sidebar or an open tab.',
      example: 'dough',
      note: true,
      label: 'Your search word',
      help: 'https://help.openai.com/en/articles/10056348-finding-your-chats-projects-and-files-in-chatgpt'
    },
    {
      title: 'What would you check before sharing a chat?',
      task: 'Choose a practice chat that only contains fictional or public information. Look for Share if available. Type one thing you would check before sharing the conversation with anyone. You can leave the chat unshared.',
      example: 'I’d check all the messages for names and personal details.',
      note: true,
      help: 'https://help.openai.com/en/articles/7925741-chatgpt-shared-links-faq'
    },
    {
      title: 'How do you turn speech into a typed message?',
      task: 'Draft a short question. If your ChatGPT message box has a Dictate microphone, say the question, read the transcribed text and edit it before sending. You can type the same question if dictation is unavailable.',
      example: 'Why does my mug feel warmer than the room? Use a simple example.',
      help: 'https://help.openai.com/en/articles/12168547-voice-dictation-faq'
    },
    {
      title: 'What is a voice conversation like?',
      task: 'Write an opening line for a short conversation. If Start Voice is available and you’re comfortable using your microphone, say your opening line and ask a follow-up aloud. You can try the same exchange in text.',
      example: 'Let’s practise saying hello in Italian. Can you say it first?',
      help: 'https://help.openai.com/en/articles/20001274-chatgpt-voice'
    },
    {
      title: 'Where would you add a photo or file?',
      task: 'Look for the plus button or attachment options beside the message box. Type an example of a harmless file or photo you could use for practice later. You can finish this activity by exploring the menu.',
      example: 'A photo of a drawing I made.',
      note: true,
      help: 'https://help.openai.com/en/articles/8555545-uploading-files-audio-and-videos-to-chatgpt'
    },
    {
      title: 'What other tools are available to you?',
      task: 'Look around the message box or open the tools menu if shown. Pick one option you see, such as Search or Images, and write what you would like to try with it in a later lesson. If you only see text chat, write a question you could ask there.',
      example: 'I’d like to try Search when I need up-to-date information.',
      note: true
    },
    {
      title: 'Where would you start a Temporary Chat?',
      task: 'Open a new chat and look for Temporary Chat if offered. Type a harmless practice message below and send it there if you want to try the feature. A regular chat is fine if the option isn’t available.',
      example: 'Tell me a short riddle about a bicycle.',
      help: 'https://help.openai.com/en/articles/8914046-temporary-chat-in-chatgpt'
    },
    {
      title: 'Can you start and steer a chat on your own?',
      task: 'Choose a fresh topic. Write your opening question and the follow-up you might send. Try the opening in ChatGPT, read the reply, then adjust your follow-up before sending it. Save both messages below before finishing.',
      example: 'First: Why do cyclists change gears? Follow-up: What would I change when going uphill?'
    }
  ];

  const storageKey = 'kiwineuron-chatgpt-basics-v1';
  const maxLength = 1500;

  function loadProgress() {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    } catch {}
    const drafts = activities.map((_, i) => typeof saved?.drafts?.[i] === 'string'
      ? saved.drafts[i].slice(0, maxLength) : '');
    const requested = Number.isInteger(saved?.step) ? saved.step : 0;
    const missing = drafts.findIndex(draft => !draft.trim());
    const lastAllowed = missing === -1 ? activities.length - 1 : missing;
    return {
      drafts,
      step: Math.min(Math.max(requested, 0), lastAllowed),
      finished: saved?.finished === true && missing === -1
    };
  }

  window.mountChatGPTBasics = function mountChatGPTBasics(app, completeLesson) {
    const progress = loadProgress();
    const total = activities.length;

    function save() {
      try {
        localStorage.setItem(storageKey, JSON.stringify(progress));
      } catch {}
    }

    function show(focus = false) {
      const lessonIntro = `
        <a class="basics-back" href="#learn">← All lessons</a>
        <p class="eyebrow">LESSON 1</p>
        <h1>ChatGPT basics</h1>`;

      if (progress.finished) {
        app.innerHTML = `<section class="lesson basics-practice">
          ${lessonIntro}
          <div class="card">
            <h2 tabindex="-1">Lesson complete</h2>
            <p>You’ve worked through all ${total} activities. In the next lesson, you’ll practise writing better prompts.</p>
            <div class="basics-actions">
              <a class="basics-primary" href="#lesson-1">Continue to Writing better prompts →</a>
              <button class="basics-secondary" type="button" data-review>Review activities</button>
            </div>
          </div>
        </section>`;
        app.querySelector('[data-review]').onclick = () => {
          progress.finished = false;
          progress.step = 0;
          save();
          show(true);
        };
      } else {
        showActivity(lessonIntro);
      }

      if (focus) app.querySelector('.basics-practice h2').focus();
    }

    function showActivity(lessonIntro) {
      const activity = activities[progress.step];
      const step = progress.step + 1;
      app.innerHTML = `<section class="lesson basics-practice">
        ${lessonIntro}
        <p>Work through ${total} short activities. Keep ChatGPT open in another tab and come back here to record your practice. Use fictional details and harmless topics.</p>
        <div class="basics-progress">
          <strong>Activity ${step} of ${total}</strong>
          <progress aria-label="Current activity" value="${step}" max="${total}"></progress>
        </div>
        <form class="card basics-activity">
          <h2 tabindex="-1">${activity.title}</h2>
          <p>${activity.task}</p>
          <details class="basics-example">
            <summary>See an example</summary>
            <p>${activity.example}</p>
          </details>
          <label for="basics-response">${activity.label || (activity.note ? 'Your practice note' : 'Your message')}</label>
          <textarea id="basics-response" rows="4" maxlength="${maxLength}" required></textarea>
          <div class="basics-actions">
            ${activity.note ? '' : '<button class="basics-secondary" type="button" data-copy>Copy my message</button>'}
            <a class="basics-chat" href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT ↗</a>
            ${activity.help ? `<a class="basics-chat" href="${activity.help}" target="_blank" rel="noopener">ChatGPT help ↗</a>` : ''}
          </div>
          <p class="basics-status" role="status"></p>
          <div class="basics-actions basics-navigation">
            ${step > 1 ? '<button class="basics-secondary" type="button" data-back>← Previous activity</button>' : ''}
            <button type="submit">${step === total ? 'Finish lesson' : 'Next activity →'}</button>
          </div>
        </form>
      </section>`;

      const form = app.querySelector('.basics-activity');
      const response = form.querySelector('textarea');
      const status = form.querySelector('[role="status"]');
      const copy = form.querySelector('[data-copy]');
      const back = form.querySelector('[data-back]');
      response.value = progress.drafts[progress.step];
      if (copy) copy.disabled = !response.value.trim();
      response.addEventListener('input', () => {
        progress.drafts[progress.step] = response.value;
        response.setCustomValidity('');
        status.textContent = '';
        if (copy) copy.disabled = !response.value.trim();
        save();
      });

      if (copy) copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(response.value.trim());
          status.textContent = 'Copied. Paste it into your ChatGPT tab.';
        } catch {
          response.focus();
          response.select();
          status.textContent = 'Your message is selected. Copy it with your keyboard or device menu.';
        }
      };

      if (back) back.onclick = () => {
        progress.step--;
        save();
        show(true);
      };

      form.addEventListener('submit', event => {
        event.preventDefault();
        if (!response.value.trim()) {
          response.setCustomValidity('Write something for this activity before continuing.');
          response.reportValidity();
          return;
        }
        if (step < total) {
          progress.step++;
        } else {
          const missing = progress.drafts.findIndex(draft => !draft.trim());
          if (missing >= 0) {
            progress.step = missing;
          } else {
            completeLesson();
            progress.finished = true;
          }
        }
        save();
        show(true);
      });
    }

    show();
  };
})();
