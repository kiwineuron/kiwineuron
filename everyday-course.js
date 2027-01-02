(() => {
  // Each row describes a practical situation, a worked prompt, and the details the coach checks.
  const content = [
    {
      title: 'Food, hobbies, and everyday problem-solving',
      demo: 2,
      description: 'Make dinner from whatever you have, troubleshoot everyday problems, and get useful ideas for hobbies and gifts.',
      outcome: 'Turn a few ingredients, a manual excerpt, or a half-remembered clue into a useful answer.',
      lessons: [
        ['Make dinner from random ingredients',
          'You have cold cooked rice, eggs, frozen peas, a carrot, broccoli, onion, garlic and soy sauce. Ask ChatGPT to turn those ingredients into a dinner recipe with quantities and clear steps.',
          'List the ingredients you have, mention the rice is already cooked and cold, and ask for measured quantities and a cooking order.',
          'I have cold cooked rice, eggs, frozen peas, a carrot, broccoli, onion, garlic and soy sauce. Give me a dinner recipe using these ingredients, with quantities and clear steps.',
          [[/eggs?/i,'Include the eggs.'],[/rice/i,'Mention the cooked rice.'],[/peas|carrot|broccoli/i,'Name the vegetables you have.'],[/recipe|dinner/i,'Ask for a recipe for dinner.'],[/step|method|amount|quantit/i,'Ask for usable quantities or steps.']]],
        ['Decode a blinking light',
          'Use ChatGPT to work out what to try when your headphones will not connect. Give it this guide: “flashing blue = pairing; solid blue = connected.” Your headphones are flashing blue.',
          'Give ChatGPT the clue and the guide excerpt, then ask what to try.',
          'My headphones are flashing blue and won’t connect. The guide says “flashing blue = pairing; solid blue = connected.” Explain what the light means and give one thing to try on my phone.',
          [[/flash/i,'Describe what the light is doing.'],[/pairing/i,'Give the relevant line from the guide.'],[/phone|bluetooth|try/i,'Ask for a next step you can try.']]],
        ['Watch ChatGPT work with half-remembered clues',
          'Ask ChatGPT to identify the likely children’s book from these clues: a girl falls down a rabbit hole and attends an unusual tea party. Ask it to explain which clues match.',
          'Try swapping in your own clues and asking ChatGPT to explain why each suggestion fits.',
          'What’s the children’s book where a girl falls down a rabbit hole and attends an unusual tea party? Give me the most likely title and explain which clues match.',
          [[/book|title/i,'Name the kind of thing you’re trying to identify.'],[/clue|remember/i,'Include the details you remember.'],[/explain|fit|uncertain|unsure/i,'Ask what fits and where the answer is uncertain.']]],
        ['Fix a word ChatGPT misheard',
          'The microphone transcript below says “spin it”, but you meant “spinach”. Correct the transcript. You have spinach, six eggs, three cooked potatoes, spring onions, grated cheese, garlic salt, pepper, dried chilli flakes and spray oil. Ask ChatGPT to turn them into a frittata recipe and use the spinach first.',
          'Correct the ingredient name, list the items and amounts you know, and ask for a frittata recipe with quantities and clear steps.',
          'The voice transcript said “spin it”; I meant spinach. I have spinach, six eggs, three cooked potatoes, spring onions, grated cheese, garlic salt, pepper, dried chilli flakes and spray oil. Use the spinach first and give me a frittata recipe with quantities and clear steps.',
          [[/spinach/i,'Correct “spin it” to “spinach” before sending.'],[/eggs?.*potato|potato.*eggs?/is,'Keep the eggs and potatoes in the list.'],[/use.*first|first.*use|use soon|needs using|prioriti/i,'Say the spinach should be used first.'],[/recipe|frittata/i,'Ask for a frittata recipe.'],[/step|method|amount|quantit/i,'Ask for usable quantities or steps.']],
          'I have spin it, eggs and cooked potatoes. What can I make for dinner?',
          'In the message below, change “spin it” to “spinach”, then click “Try it”. You can do the whole exercise in this text box.'],
        ['Cook what you already have',
          'You have three capsicums, cooked chickpeas, cooked rice, diced tomatoes, onion, garlic, cumin, cayenne, oil, salt and coriander. Ask ChatGPT to turn them into a stuffed capsicum dinner recipe with quantities and clear steps.',
          'List the ingredients, say the rice and chickpeas are already cooked, and ask for a recipe with a clear order and oven temperature.',
          'I have three capsicums, cooked chickpeas, cooked rice, diced tomatoes, onion, garlic, cumin, cayenne, oil, salt and coriander. Give me a stuffed capsicum dinner recipe with quantities, oven temperature and clear steps.',
          [[/chickpea/i,'Include the chickpeas.'],[/capsicum|pepper/i,'Name the capsicums.'],[/rice/i,'Include the cooked rice.'],[/recipe|dinner/i,'Ask for a dinner recipe.'],[/step|method|temperature|amount|quantit/i,'Ask for usable quantities or cooking directions.']]],
        ['Make cheese and herb scones',
          'You have self-raising flour, baking powder, salt, black pepper, butter, chopped parsley, cheddar, milk and an egg. Ask ChatGPT to turn them into a savoury scone recipe with quantities and baking steps.',
          'List the ingredients and ask for quantities, oven temperature and clear baking steps.',
          'I have self-raising flour, baking powder, salt, black pepper, butter, chopped parsley, cheddar, milk and an egg. Give me a cheese and herb scone recipe with quantities, oven temperature and clear steps.',
          [[/flour/i,'Include the flour.'],[/parsley|herb/i,'Name the herbs.'],[/cheddar|cheese/i,'Include the cheese.'],[/recipe|scone/i,'Ask for a scone recipe.'],[/step|method|temperature|amount|quantit/i,'Ask for quantities or baking steps.']]],
        ['Brainstorm a gift using what you have',
          'Ask ChatGPT for three small handmade gift ideas for a birdwatching friend. Use spare card, coloured pencils, and a photo you took of a blackbird.',
          'Tell ChatGPT about the person and the materials so the ideas feel personal.',
          'Suggest three small handmade gifts for a birdwatching friend. All I have is card, coloured pencils, and a photo of a blackbird. Say how I could use the photo in each idea.',
          [[/bird/i,'Include your friend’s interest.'],[/card|pencil|photo/i,'Say which materials you have.'],[/three|3\b/i,'Ask for a few ideas you can choose between.']]],
        ['Plan three dinners and reuse leftovers',
          'You have eggs and rice, and want a three-night dinner plan. Ask ChatGPT to use extra rice from dinner one in dinner two, then give you one shopping list for anything else you will need.',
          'Ask for three nights, describe how the rice should be reused, and request one combined shopping list. Ask how to cool and store the extra cooked rice safely.',
          'Plan three dinners for me. I have eggs and rice. Cook extra rice for the first dinner and use the safely chilled leftovers in the second dinner. Give me one shopping list for everything else I need.',
          [[/three|3\b/i,'Ask for three dinners.'],[/extra rice|leftover rice/i,'Say which ingredient to make extra and reuse.'],[/shopping list.*(?:everything else|leave out|exclude|already)|(?:everything else|leave out|exclude|already).*shopping list/is,'Ask for one list of the other ingredients.'],[/store|chill|cool|refrigerat/i,'Ask how to store cooked rice safely.']]],
        ['Adapt a party game for two',
          'Ask ChatGPT to adapt your drawing-and-guessing game for two people using paper and pencils. Request turn-taking rules and a cooperative version without points.',
          'Ask for two-player rules that preserve the drawing and guessing.',
          'Adapt a team drawing-and-guessing game for two people using paper and pencils. Give us a way to take turns and a cooperative version where we can play without points.',
          [[/two|2\b/i,'Give the number of players.'],[/draw|guess/i,'Name what to keep about the game.'],[/cooperat|take turns|points|rule/i,'Ask for rules you can try.']]],
        ['Get more out of a phone camera',
          'Your evening photos of your pet look blurry. Ask ChatGPT for three ways to improve them using your current phone, and ask how to compare the results.',
          'Give ChatGPT the conditions and ask for simple changes you can test.',
          'My evening photos of my pet are blurry. I’m using my current phone. Suggest three camera settings or techniques I can try, and tell me how to compare the results.',
          [[/evening|indoors|low light/i,'Describe the lighting.'],[/blurr/i,'Describe the problem you can see.'],[/test|try|one.*time|compar/i,'Ask for something you can test or compare.']]]
      ]
    },
    {
      title: 'Spending, shopping, and home projects',
      demo: 3,
      description: 'Compare prices, make sense of product choices, and try ideas for your space, garden, or pet.',
      outcome: 'Use sample prices and measurements to compare options, picture a room layout, and get advice you can test.',
      lessons: [
        ['Check for a local power outage',
          'Ask ChatGPT to search for current power outage reports in your suburb after your power flickered twice and came back on. Have it check the official network outage page and recent local reports, and give source links and update times.',
          'Ask ChatGPT to search for current reports in your suburb. Tell it to check the official network outage page, include recent local reports, and give links and update times.',
          'My power flickered twice in [suburb and city] during the last hour, then came back on. Search the web for current reported power outages or network faults in my area. Check the official electricity network outage page first, then recent local reports. Link the sources and say when they were updated. If nothing is reported, say that clearly.',
          [[/suburb|city|area|location/i,'Give the suburb, city, or area to search.'],[/official|network|outage page/i,'Ask it to check the electricity network’s official outage page.'],[/updated|recent|current|when|time/i,'Ask for recent information and when the sources were updated.']],
          '', 'ChatGPT Search is available on Free. A practice sample appears after your attempt. For a real search, use your suburb and check the linked official outage page.'],
        ['Test a small savings change',
          'Ask ChatGPT to calculate how much you would save each week and over four weeks if you reduce takeaways from NZ$28 to a NZ$12 weekly limit. Ask it to show the calculation.',
          'Ask how much you would save each week and over four weeks, and ask ChatGPT to show the calculation.',
          'I spend NZ$28 per week on takeaways and am considering a NZ$12 weekly limit. How much would I save each week and over a period of four weeks? Show the calculation. Treat this as an example budget.',
          [[/28/i,'Include the original NZ$28.'],[/12/i,'Include the proposed NZ$12.'],[/four week|4.week|4\s*\*|calculation|arithmetic/i,'Ask for the four-week result or visible arithmetic.']]],
        ['Compare two furniture options',
          'You need a desk for a small room. The space is 105 cm wide and 60 cm deep, and your budget is NZ$150. Desk A is 90 cm wide by 45 cm deep, costs NZ$120 and has no drawers. Desk B is 100 cm by 55 cm, costs NZ$145 and has two drawers. Ask ChatGPT to compare workspace, storage and remaining clearance, then list what to measure before buying.',
          'Give ChatGPT the room limits, desk dimensions, prices and storage differences. Ask it to compare the trade-offs and identify what you should measure before choosing.',
          'I need a desk for a small room. The space is 105 cm wide by 60 cm deep, and my budget is NZ$150. Desk A is 90 cm by 45 cm, costs NZ$120 and has no drawers. Desk B is 100 cm by 55 cm, costs NZ$145 and has two drawers. Compare their workspace, storage and remaining clearance, then tell me what to measure before I choose.',
          [[/105\s*cm.*60\s*cm|60\s*cm.*105\s*cm/i,'Give both measurements of the available space.'],[/150/i,'Give your NZ$150 budget.'],[/90\s*cm|45\s*cm/i,'Include Desk A’s size.'],[/100\s*cm|55\s*cm/i,'Include Desk B’s size.'],[/drawer|storage/i,'Include the storage difference.'],[/clearance|measure|check/i,'Ask what space or measurements to check before buying.']]],
        ['Watch ChatGPT suggest two room layouts',
          'Ask ChatGPT to plan an empty 3 m by 3.5 m bedroom using furniture with realistic dimensions: a 2 m long bed, bedside table, desk, chair, dresser, and bean bag. Ask for two top-down layouts that keep a clear path from the door, with every item drawn to scale.',
          'Write a brief for a simple floor-plan sketch or a text layout. Give dimensions and the hard constraints.',
          'I have an empty 3 m by 3.5 m bedroom. Plan two different top-down layouts with a 2 m × 1.5 m bed, a 1 m × 0.6 m desk near the window, a 0.5 m × 0.5 m chair, a 0.45 m × 0.4 m bedside table, a 0.9 m × 0.45 m dresser, and a 0.8 m × 0.8 m bean bag. Draw every item to scale, avoid overlaps, and keep a clear walking path from the door.',
          [[/3\s*m.*3\.5|3\.5\s*m.*3/i,'Use both room dimensions.'],[/2\s*m|200\s*cm/i,'Specify the bed is 2 m long.'],[/bedside|dresser|bean.?bag/i,'Include the additional bedroom furniture.'],[/window/i,'Say where the desk needs to go.'],[/door|path|route/i,'Ask it to keep the door path clear.'],[/scale|dimension|size/i,'Ask for realistic dimensions and a scaled plan.']]],
        ['Give a garden plan room to grow',
          'Ask ChatGPT to lay out lavender and thyme in your sunny 2 m by 1 m garden bed. Use the plant-tag spacing: 50 cm for lavender and 25 cm for thyme. Ask for a simple top-down sketch.',
          'Ask for a rough layout using the supplied spacing rather than guessing new spacing.',
          'Lay out lavender and thyme in a sunny 2 m by 1 m bed. Use 50 cm spacing for lavender and 25 cm for thyme from my plant tags. Show a top-down sketch and tell me what you assumed about the edges.',
          [[/50\s*cm.*25\s*cm|25\s*cm.*50\s*cm/is,'Include both spacing measurements.'],[/bed|2\s*m/i,'Give the bed size or layout context.'],[/layout|sketch|arrang|place/i,'Ask how to arrange the plants.']]],
        ['Compare different pack sizes',
          'Ask ChatGPT to compare 750 g of oats for NZ$4.50 with 1.2 kg for NZ$6.60. Request the price per kilogram and ask which bag is cheaper per kilogram.',
          'Ask for the same unit on both prices and have ChatGPT show the calculation.',
          'Compare 750 g of oats at NZ$4.50 with 1.2 kg at NZ$6.60. Show the price per kilogram and the calculation for each. Which bag has the lower price per kilogram?',
          [[/750/i,'Include the smaller pack size.'],[/1\.2|1200/i,'Include the larger pack size.'],[/per.*kilo|per.*kg|unit price/i,'Ask for the same unit price for both.']]],
        ['Turn product specs into plain English',
          'You are considering a power bank labelled “10,000 mAh; 20 W USB-C output; cable sold separately”. Ask ChatGPT to explain the labels in plain English and explain which ends of a charging cable need to fit the power bank and your phone.',
          'Ask what battery capacity and USB-C output mean in everyday terms. Ask how to match the cable ends to the power bank and your phone, and who to contact if you are unsure.',
          'Explain this power-bank listing in plain English: 10,000 mAh; 20 W USB-C output; cable sold separately. What does the battery capacity mean? What does USB-C output mean? Explain that one end of the cable must fit the power bank’s USB-C port and the other end must fit my phone. If I am still unsure, tell me to check with my phone provider.',
          [[/10[,]?000|capacity/i,'Explain the advertised 10,000 mAh capacity.'],[/usb.c|20\s*w/i,'Explain the 20 W USB-C output.'],[/cable/i,'Explain that the cable ends must fit the power bank and phone.'],[/phone|connector|end/i,'Mention the end that connects to the phone.'],[/provider|unsure|check/i,'Suggest checking with the phone provider if unsure.']]],
        ['Practise a cue with your dog',
          'You are teaching your dog to sit for the first time. Ask ChatGPT for precise, beginner-friendly steps, including exactly how to move a treat in your hand so your dog follows it into a sit, and what to change if your dog gets distracted.',
          'Tell ChatGPT this is your first time teaching “sit”. Ask for the starting position, where to hold the treat, the direction to move your hand, when to praise and reward, when to say “sit”, and an easier way to practise if your dog gets distracted.',
          'I’m teaching my dog to sit for the first time. Give me clear, step-by-step instructions using a small treat. Start with my dog standing; explain where to hold the treat and how to move my hand so my dog follows it into a sit. Tell me exactly when to praise and give the treat, when to add the word “sit”, how to keep practice short, and what to change if my dog gets distracted.',
          [[/sit/i,'State the cue you want to teach.'],[/first time|beginner|new to/i,'Tell ChatGPT you are new to this.'],[/treat|reward/i,'Ask for a treat or reward-based method.'],[/hand|move|arc|follow/i,'Ask for the hand movement that guides the dog.'],[/(when|as soon|moment|instant).{0,35}(praise|reward|treat)|bottom.{0,30}floor/i,'Ask when to praise and reward the sit.'],[/when.{0,20}say|say.{0,20}sit|add.{0,20}cue/i,'Ask when to add the word “sit”.'],[/short|session|regular/i,'Ask how to keep practice manageable.'],[/distract|easier|quiet/i,'Ask how to make the exercise easier if your dog gets distracted.']]],
        ['Compare colours before you buy paint',
          'Ask ChatGPT to compare warm white and pale sage paint in a small room with cool morning light and a warm timber floor. Ask how to test samples before buying.',
          'Ask how both colours might look in that room and suggest a way to check before buying.',
          'Compare warm white and pale sage for a small room with cool morning light and a warm timber floor. Describe how each might feel and suggest how to test samples in the room.',
          [[/white.*sage|sage.*white/is,'Name both colours.'],[/light|timber/i,'Describe the light or the floor.'],[/test|swatch|sample/i,'Ask how to check the colours in your room.']]],
        ['Draft a message about a faulty purchase',
          'Ask ChatGPT to draft a polite message to the shop: a lamp you bought last week arrived with a cracked shade. You have the receipt and a photo, and want a replacement shade.',
          'Ask ChatGPT to draft a clear message with the facts and the resolution you want.',
          'Write a polite message to the shop. The lamp I bought last week arrived with a cracked shade. I can send the receipt and a photo. Ask if they can send a replacement shade.',
          [[/crack|damage/i,'Describe what arrived damaged.'],[/receipt|photo/i,'Mention the receipt or the photo.'],[/replac/i,'Say what you’d like the shop to do.']]]
      ]
    },
    {
      title: 'Languages, messages, and getting back to study',
      demo: 5,
      description: 'Practise a language, clean up messages and long documents, and use ChatGPT to explain things you’re learning.',
      outcome: 'Run a short conversation practice, extract what matters from a notice, and get an explanation at a level that suits you.',
      lessons: [
        ['Start a language role-play',
          'Ask ChatGPT to role-play a café server so you can practise ordering a coffee in beginner Spanish. Ask it to use one short question at a time and wait for your reply.',
          'Give ChatGPT a role and ask for one short turn at a time.',
          'Act as a café server and practise beginner Spanish with me. Ask one short question at a time and wait for my answer. Start by greeting me.',
          [[/beginner|a1|a2|basic|intermediate|advanced|level/i,'Tell it your language level.'],[/café|cafe|coffee|restaurant|shop|order/i,'Choose a real-life conversation setting.'],[/one.*time|wait|one question|turn by turn/i,'Ask it to go one turn at a time.']],
          '', 'ChatGPT Free supports audio-only Voice, subject to usage limits. The same role-play works by typing, and this practice is text-based.'],
        ['Turn corrections into practice sentences',
          'Ask ChatGPT to correct “Yo es estudiante” and “Quiero dos café”, briefly explain each correction, then give you one new practice sentence for each pattern.',
          'Ask for the corrections, brief explanations, and new practice sentences using the same patterns.',
          'Correct “Yo es estudiante” and “Quiero dos café”. Explain each change in one short sentence, then give a new Spanish sentence for each pattern for me to try.',
          [[/correct|mistake|error|feedback/i,'Ask for corrections.'],[/explain|why|reason/i,'Ask why each correction is needed.'],[/new.*sentence|practice.*sentence|example.*sentence/i,'Ask for fresh practice sentences.']]],
        ['Choose when you want corrections',
          'Ask ChatGPT to have a three-turn conversation with you, save corrections until the end, and then show the two most useful corrections with an example for each.',
          'Tell ChatGPT when and how much feedback to give.',
          'Keep our conversation going for three turns. Save corrections until the end, then show the two most useful ones, with one example sentence for each.',
          [[/end|after|until|finish/i,'Say when to give corrections.'],[/correction|correct|mistake|feedback/i,'Specify the feedback you want.'],[/two|2\b|most useful|short|limit/i,'Cap how much feedback you get.']]],
        ['Translate for a real situation',
          'Ask ChatGPT to translate “Could I arrive two hours earlier?” into polite, everyday Spanish for a host. Ask for the English meaning and one shorter option too.',
          'Ask for a polite translation and a plain-English meaning you can check.',
          'Translate “Could I arrive two hours earlier?” into polite, everyday Spanish for a host. Give me the English meaning of your translation and one shorter option.',
          [[/translate|translation/i,'Ask for a translation.'],[/polite|friendly|formal|casual/i,'Give it the tone or relationship.'],[/meaning|back.translat|plain english|explain/i,'Ask for the meaning so you can check it.']]],
        ['Proofread a message in your voice',
          'Ask ChatGPT to proofread this message, fix spelling and punctuation, keep your casual voice, and preserve Saturday at 3: “Hey just checking if were still on for Satday at 3, no worries if not”.',
          'Ask for corrections while keeping it casual and preserving the time.',
          'Proofread: “Hey just checking if were still on for Satday at 3, no worries if not”. Fix spelling and punctuation, keep my casual voice, and keep Saturday at 3.',
          [[/proofread|spelling|grammar|punctuation/i,'Say what kind of edit you want.'],[/casual|voice|tone|friendly/i,'Tell it to keep your everyday tone.'],[/sat(?:urday|day)?\b.*\b3|\b3.*sat/is,'Include or preserve Saturday at 3.']]],
        ['Watch ChatGPT untangle a busy notice',
          'Ask ChatGPT to summarise this notice briefly, preserve the days and times, and say what to do with returns: “The library closes Thursday at 4 pm. Normal hours resume Saturday. Returns go in the outside slot. The Wednesday reading group still meets at 6 pm.”',
          'Ask for a short summary with dates and actions preserved.',
          'Summarise this notice briefly. Preserve the days and times, and tell me what to do with returns. The library closes Thursday at 4 pm. Normal hours resume Saturday. Returns go in the outside slot. The Wednesday reading group still meets at 6 pm.',
          [[/summari|synopsis|key point/i,'Ask for the main points.'],[/brief|short|bullet/i,'Say how short you want the summary to be.'],[/dates|days|time|return/i,'Tell it which details or actions to preserve.']]],
        ['Turn a notice into an action list',
          'Ask ChatGPT to turn this club notice into a checklist, preserve the deadlines, and mark the room as still to confirm: “Sign up by Tuesday. Bring a pencil on Thursday. The room will be announced later.”',
          'Ask for a checklist that separates confirmed details from unknowns.',
          'Turn this into a checklist: Sign up by Tuesday; bring a pencil Thursday; room announced later. Put confirmed deadlines next to each action and list the room under “Still to confirm”.',
          [[/checklist|action|to.do/i,'Ask for an action list.'],[/tuesday|thursday|deadline/i,'Ask it to preserve dates or include them.'],[/unknown|confirm|announced|missing/i,'Ask it to flag the missing room.']]],
        ['Compare two study options',
          'Ask ChatGPT to compare two sample courses and choose the better fit for someone who can study only after work: A is online in the evening for NZ$450; B is on campus in the daytime for NZ$300. Ask what details to confirm.',
          'Ask it to compare what’s supplied and list questions to check with the schools.',
          'Compare sample course A (online, evenings, NZ$450) and course B (on campus, daytime, NZ$300). I can only study after work. List the better fit and questions I should confirm about enrolment, fees, and dates.',
          [[/evening|after work/i,'Explain when you can study.'],[/450.*300|300.*450/is,'Include both example fees.'],[/question|check|confirm|verify/i,'Ask what to confirm with the provider.']]],
        ['Get an explanation using something familiar',
          'Ask ChatGPT to explain a 25% discount on a NZ$48 jacket using the idea of a quarter. Ask it to show the discount and sale price, then give you a similar example to try.',
          'Give ChatGPT something you already know and ask it to connect that to the new idea.',
          'Explain a 25% discount on a NZ$48 jacket using what I know about quarters. Show the amount off and the new price, then give me one similar example to try.',
          [[/25|quarter/i,'Include the percentage or the idea of a quarter.'],[/48/i,'Give the jacket price.'],[/explain|show|example/i,'Ask for an explanation or a worked example.']]],
        ['Ask for a study check-in you can reuse',
          'Ask ChatGPT to turn your notes and one tricky topic into a short recap and one practice question. Tell it to wait for your answer before showing feedback.',
          'Write a template that asks for one practice question and makes room to try it before seeing the answer.',
          'Use these notes [paste what I learned]. Give a two-line recap and one practice question about what I found hard [topic]. Wait for my answer, then explain one thing I got right and one thing to try next.',
          [[/notes|\[.+?\]|what i learned/i,'Make room for your own notes or topic.'],[/practice.*question|question|quiz/i,'Ask for an active recall question.'],[/wait|before.*answer|let me try|don.t reveal/i,'Tell it to wait for your answer before giving feedback.']]]
      ]
    }
  ];

  const {everyday, other} = window.kiwiDiscoveryData;
  const legacyChapters = [0, 1, 2, undefined, 4, 5, undefined, 3];
  const key = 'kiwineuron-everyday-practice-v1';
  const memory = {};
  const attemptXP = 10;
  const bonusXP = 5;
  const route = (chapter, lesson) => '#' + (chapter < 3 ? 'everyday-' : 'practice-') + (chapter + 1) + '-' + (lesson + 1);
  const place = chapter => 'last-lesson-chapter-' + chapter;
  const numberOfLessons = chapter => chapter < 3 ? content[chapter].lessons.length : other[chapter-3].length;
  const chapters = content.map((chapter, index) => ({
    ...chapter,
    practice: index,
    lessons: chapter.lessons.map(lesson => lesson[0])
  }));

  function readProgress() {
    try {
      return {...JSON.parse(localStorage.getItem(key) || '{}'), ...memory};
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

  function tried(item) {
    return item?.attempted === true || item?.passed === true;
  }

  function completedCount(chapter, progress = readProgress()) {
    let count = 0;
    for (let i=0; i<numberOfLessons(chapter); i++) {
      if (tried(progress[route(chapter,i)])) count++;
    }
    return count;
  }

  function earned(legacy) {
    const progress = readProgress();
    const practice = [];
    let xp = new Set(legacy.filter(id => Number.isInteger(id) && id >= 0 && id < 6)).size * 100;
    for (let chapter=0; chapter<10; chapter++) {
      for (let lesson=0; lesson<numberOfLessons(chapter); lesson++) {
        const entry = progress[route(chapter,lesson)];
        const id = 10*chapter + lesson;
        if (entry?.attempted || (entry?.passed && !legacy.includes(legacyChapters[chapter]))) {
          const score = Number.isInteger(entry?.score) ? Math.max(0,Math.min(attemptXP,entry.score)) : attemptXP;
          practice.push(3000 + id*11 + score);
          xp += score;
        }
        if (entry?.refined && (entry?.revisionScore === undefined || entry.revisionScore === attemptXP) && tried(entry)) {
          practice.push(5000 + id);
          xp += bonusXP;
        }
      }
    }
    return {xp,practice};
  }

  function resume(chapter) {
    const progress = readProgress();
    const total = numberOfLessons(chapter);
    const recent = progress[place(chapter)]?.index;
    if (Number.isInteger(recent) && recent >= 0 && recent < total && !tried(progress[route(chapter,recent)])) {
      return route(chapter,recent);
    }
    for (let i=0; i<total; i++) if (!tried(progress[route(chapter,i)])) return route(chapter,i);
    return route(chapter,0);
  }

  function started(chapter) {
    return Number.isInteger(readProgress()[place(chapter)]?.index) || completedCount(chapter) > 0;
  }

  function chapterLessons(index, titles) {
    const progress = readProgress();
    const completed = completedCount(index,progress);
    const total = numberOfLessons(index);
    const demo = content[index]?.demo;
    return `<div class="course-practice">
      <div><strong>${completed} of ${total} lessons completed</strong><p>${demo === undefined ? 'Try each task here.' : 'Try the tasks here and explore one worked example.'} First attempts earn 0–${attemptXP} XP based on the lesson details you include. A fully correct second attempt earns ${bonusXP} more.</p></div>
      <a class="course-button" href="${resume(index)}">${completed === total ? 'Review lessons' : started(index) ? 'Resume practice' : 'Start lesson 1'} →</a>
    </div>
    <div class="course-outline"><h2>Lessons</h2><ol class="everyday-lesson-list">${titles.map((title,lesson) => {
      const status = progress[route(index,lesson)];
      const label = status?.refined ? 'Bonus earned' : tried(status) ? 'Completed' : lesson === demo ? 'Demo' : 'Start';
      return `<li><a href="${route(index,lesson)}">${title}<span>${label} <span aria-hidden="true">→</span></span></a></li>`;
    }).join('')}</ol></div>`;
  }

  function task(chapter,index,title) {
    if (chapter < 3) {
      const [name,scenario,instruction,example,criteria,transcript,note] = content[chapter].lessons[index];
      return {title:name,scenario,example,criteria,transcript,note,tip:instruction,result:everyday[chapter][index]};
    }
    const [scenario,goal,result,...tips] = other[chapter-3][index];
    return {title,scenario,goal,result,tips};
  }

  function roomLayoutDiagram(layout) {
    const empty = layout === 'empty';
    const furniture = empty ? '' : layout === 'a'
      ? `<g class="room-furniture"><rect x="190" y="38" width="72" height="43" rx="3"/><text x="226" y="63" text-anchor="middle">Desk</text><rect x="208" y="84" width="36" height="36" rx="5"/><text x="226" y="105" text-anchor="middle">Chair</text><rect x="80" y="38" width="108" height="144" rx="6"/><text x="134" y="107" text-anchor="middle">Bed</text><text x="134" y="122" text-anchor="middle">2 m long</text><rect x="48" y="50" width="32" height="29" rx="3"/><text x="64" y="61" text-anchor="middle" style="font-size:8px"><tspan x="64">Bedside</tspan><tspan x="64" dy="9">table</tspan></text><rect x="256" y="112" width="32" height="65" rx="3"/><text x="272" y="147" text-anchor="middle" transform="rotate(-90 272 147)">Dresser</text><ellipse class="beanbag" cx="258" cy="212" rx="29" ry="29"/><text x="258" y="216" text-anchor="middle">Bean bag</text></g>`
      : `<g class="room-furniture"><rect x="48" y="38" width="72" height="43" rx="3"/><text x="84" y="63" text-anchor="middle">Desk</text><rect x="66" y="84" width="36" height="36" rx="5"/><text x="84" y="105" text-anchor="middle">Chair</text><rect x="178" y="38" width="108" height="144" rx="6"/><text x="232" y="107" text-anchor="middle">Bed</text><text x="232" y="122" text-anchor="middle">2 m long</text><rect x="146" y="38" width="32" height="29" rx="3"/><text x="162" y="49" text-anchor="middle" style="font-size:8px"><tspan x="162">Bedside</tspan><tspan x="162" dy="9">table</tspan></text><rect x="48" y="135" width="32" height="65" rx="3"/><text x="64" y="167" text-anchor="middle" transform="rotate(-90 64 167)">Dresser</text><ellipse class="beanbag" cx="258" cy="212" rx="29" ry="29"/><text x="258" y="216" text-anchor="middle">Bean bag</text></g>`;
    return `<svg class="room-layout-plan" viewBox="0 0 320 285" role="img" aria-label="${empty ? 'Empty 3.5 by 3 metre bedroom floor plan with a window on the top wall and a door at the lower left' : `Bedroom floor plan, option ${layout.toUpperCase()}, with furniture drawn to scale and a clear path from the door`}">
      <rect class="room-floor" x="40" y="30" width="252" height="216" rx="2"/>
      <path class="room-wall" d="M40 246V30H292V246M40 246H57M96 246H292"/>
      <path class="room-window" d="M125 30H210M125 24V36M210 24V36"/>
      <text class="room-label" x="168" y="18" text-anchor="middle">Window</text>
      <path class="room-door" d="M57 246V207A39 39 0 0 1 96 246"/>
      <text class="room-label" x="76" y="271" text-anchor="middle">Door</text>
      <text class="room-label" x="166" y="266" text-anchor="middle">3.5 m</text>
      <text class="room-label" x="20" y="138" text-anchor="middle" transform="rotate(-90 20 138)">3 m</text>
      ${furniture}
    </svg>`;
  }

  function gardenPlanDiagram() {
    const lavender = [90,170,250,330].map(x => `<g class="garden-lavender"><path d="M${x} 95v13"/><circle cx="${x}" cy="84" r="5"/><circle cx="${x-7}" cy="89" r="5"/><circle cx="${x+7}" cy="89" r="5"/><circle cx="${x-5}" cy="97" r="5"/><circle cx="${x+5}" cy="97" r="5"/></g>`).join('');
    const thyme = [70,110,150,190,230,270,310,350].map(x => `<g class="garden-thyme"><path d="M${x} 157v12"/><ellipse cx="${x-5}" cy="158" rx="5" ry="3"/><ellipse cx="${x+5}" cy="164" rx="5" ry="3"/><ellipse cx="${x-5}" cy="169" rx="5" ry="3"/></g>`).join('');
    return `<figure class="garden-plan-figure"><svg class="garden-plan" viewBox="0 0 420 250" role="img" aria-label="Top-down sketch of a 2 metre by 1 metre garden bed. Four lavender plants are in a row along the back long edge, spaced 50 centimetres centre to centre. Eight thyme plants are in a front row, spaced 25 centimetres centre to centre.">
      <text class="garden-dimension" x="210" y="20" text-anchor="middle">2 m</text>
      <path class="garden-measure" d="M50 29h320m0-4v8m-320-4v8"/>
      <text class="garden-dimension" x="20" y="125" text-anchor="middle" transform="rotate(-90 20 125)">1 m</text>
      <path class="garden-measure" d="M34 45v160m-4 0h8m-4-160h8"/>
      <rect class="garden-soil" x="50" y="45" width="320" height="160" rx="7"/>
      <text class="garden-row-label" x="210" y="65" text-anchor="middle">Lavender · 50 cm between plants</text>
      ${lavender}
      <path class="garden-spacing" d="M90 114h80m-80-5v10m80-10v10"/>
      <text class="garden-spacing-label" x="130" y="129" text-anchor="middle">50 cm</text>
      <text class="garden-row-label" x="210" y="141" text-anchor="middle">Thyme · 25 cm between plants</text>
      ${thyme}
      <path class="garden-spacing" d="M70 179h40m-40-5v10m40-10v10"/>
      <text class="garden-spacing-label" x="90" y="194" text-anchor="middle">25 cm</text>
      <text class="garden-edge-label" x="210" y="224" text-anchor="middle">Top-down · sunny garden bed · spacing measured plant-centre to plant-centre</text>
    </svg></figure>`;
  }

  function mount(app, chapter, index, title, trackName, onXP) {
    const {scenario,goal,result,example,criteria,tips,transcript,note,tip} = task(chapter,index,title);
    const demo = content[chapter]?.demo === index;
    const roomLayoutDemo = chapter === 1 && index === 3;
    const gardenPlanReply = chapter === 1 && index === 4;
    const paintColourReply = chapter === 1 && index === 8;
    const id = route(chapter,index);
    const total = numberOfLessons(chapter);
    let saved = readProgress()[id] || {};
    saveProgress(place(chapter),{index});
    const after = index + 1 < total
      ? {href:route(chapter,index+1),label:'Next lesson →'}
      : {href:'#chapter-' + (chapter + 1),label:'Back to chapter →'};
    app.innerHTML = `<section class="course-detail everyday-activity" aria-labelledby="everyday-title">
      <a href="#chapter-${chapter+1}">← Chapter ${chapter+1}</a>
      <p class="course-order">${trackName} · Chapter ${chapter+1} · Lesson ${index+1} of ${total}</p>
      <h1 id="everyday-title" tabindex="-1">${title}</h1>
      <p class="course-time" id="everyday-count"></p>
      <div class="card everyday-scenario"><h2>${demo ? 'See how it works' : 'Your task'}</h2><p>${scenario}</p>${goal ? `<p>${goal}</p>` : ''}
      ${note ? `<p class="muted">${note}</p>` : ''}
      </div>
      ${demo ? `<section class="card">
        ${roomLayoutDemo ? `<div class="room-layout-start"><h2>The empty room</h2><p>A 3 m by 3.5 m bedroom, with a window on one wall and the door near the opposite corner.</p>${roomLayoutDiagram('empty')}</div>` : ''}
        <h2>Example prompt</h2><p id="discovery-example-prompt">${example}</p>
      <button type="button" id="discovery-show">See the reply · +${attemptXP} XP</button>
      </section>` : `<form class="card everyday-prompt">
        <label for="everyday-draft">${transcript ? 'Edit the sample message' : 'What would you ask ChatGPT?'}</label>
        <p>${transcript ? '' : 'Try it in your own words. '}Your XP depends on how many of the lesson details your response includes.</p>
        <textarea id="everyday-draft" required rows="4" maxlength="3000" placeholder="Write your first attempt."></textarea>
        <div class="everyday-actions"><button type="submit">Try it</button></div>
      </form>`}
      <section class="card answer-review" id="answer-review" aria-live="polite" hidden></section>
      <div class="everyday-feedback" id="everyday-feedback" role="status"></div>
      <section class="card discovery-reply" id="discovery-reply" hidden>
        <h2 id="discovery-reply-title" tabindex="-1">What this can do</h2>
        <p class="muted">Sample ChatGPT reply for this situation</p>
        ${roomLayoutDemo ? `<p>Both layouts keep a clear route from the door. Each bedside table is fully shown and labeled, and sits alongside the bed’s long edge near a wall.</p><div class="room-layout-options"><article><h3>Option A · Desk on the right</h3>${roomLayoutDiagram('a')}<p>The bedside table is between the left wall and the bed’s long edge. The desk is on the right side, with its chair centered just below it.</p></article><article><h3>Option B · Bed on the right</h3>${roomLayoutDiagram('b')}<p>The bedside table sits at the bed’s top-left corner along its side. The desk is turned 90° on the left wall, with its chair centered below; the dresser is also turned 90°, and the blue bean bag sits at the bottom right.</p></article></div><p class="muted">Furniture is drawn to scale: bed 2 × 1.5 m; desk 1 × 0.6 m; chair 0.5 × 0.5 m; bedside table 0.45 × 0.4 m; dresser 0.9 × 0.45 m; bean bag 0.8 × 0.8 m. Check your own room and furniture measurements before arranging them.</p>` : gardenPlanReply ? gardenPlanDiagram() : paintColourReply ? `<div class="discovery-reply-content">${result}</div><figure class="paint-sample-figure"><button type="button" id="paint-image-open" class="paint-sample-open" aria-label="Expand bedroom comparison photo and zoom in"><img src="./paint-comparison-bedroom.png" alt="Side-by-side bedroom comparison: warm white walls on the left and pale sage walls on the right, with notes about each colour below"><span>Click to expand and zoom in to read the notes</span></button></figure><dialog class="paint-photo-dialog" id="paint-photo-dialog" aria-labelledby="paint-photo-title"><div class="paint-photo-heading"><h2 id="paint-photo-title">Warm white vs pale sage</h2><button type="button" id="paint-photo-close" aria-label="Close expanded photo">×</button></div><div class="paint-photo-stage"><img id="paint-photo-full" src="./paint-comparison-bedroom.png" alt="Expanded bedroom comparison with warm white and pale sage walls, and descriptions of both colours"></div><div class="paint-photo-controls"><button type="button" id="paint-zoom-out" aria-label="Zoom out">−</button><span id="paint-zoom-level" aria-live="polite">100%</span><button type="button" id="paint-zoom-in" aria-label="Zoom in">+</button></div></dialog>` : `<div class="discovery-reply-content">${result}</div>`}
        <div class="everyday-actions">
          <a id="everyday-next" class="course-button" href="${after.href}">${after.label}</a>
          <button type="button" id="discovery-expand" aria-expanded="false" aria-controls="discovery-refine">${demo ? 'Try your own prompt' : 'Refine your prompt'} · +${bonusXP} XP</button>
        </div>
      </section>
      <section class="card discovery-refine" id="discovery-refine" hidden>
        <h2>Go a little further</h2>
        ${tip ? `<p>${tip}</p>` : ''}
        <p id="discovery-coach"></p>
        ${example && !demo ? `<details class="everyday-example"><summary>See a possible rewrite</summary><p>${example}</p></details>` : ''}
        <form id="discovery-revision">
          <label for="discovery-second">${demo ? 'Write your own prompt' : 'Revise your prompt'}</label>
          <textarea id="discovery-second" rows="4" maxlength="3000" required></textarea>
          <div class="everyday-actions"><button type="submit">${demo ? 'Save your prompt' : 'Save revision'}</button></div>
        </form>
        <p id="discovery-bonus" role="status"></p>
      </section>
      ${index > 0 ? `<nav class="course-navigation" aria-label="Practice navigation"><a href="${route(chapter,index-1)}">← Previous lesson</a></nav>` : ''}
    </section>`;
    const find = selector => app.querySelector(selector);
    const field = find('#everyday-draft');
    const show = find('#discovery-show');
    const feedback = find('#everyday-feedback');
    const answerReview = find('#answer-review');
    const reply = find('#discovery-reply');
    const coach = find('#discovery-coach');
    const refine = find('#discovery-refine');
    const expand = find('#discovery-expand');
    const second = find('#discovery-second');
    const bonus = find('#discovery-bonus');
    const count = find('#everyday-count');
    const paintDialog = find('#paint-photo-dialog');
    if (paintDialog) {
      const photo = find('#paint-photo-full');
      const level = find('#paint-zoom-level');
      let zoom = 1;
      const setZoom = value => {
        zoom = Math.max(1,Math.min(2.5,value));
        photo.style.transform = 'scale(' + zoom + ')';
        level.textContent = Math.round(zoom * 100) + '%';
      };
      find('#paint-image-open').addEventListener('click',() => {
        setZoom(1);
        paintDialog.showModal();
        find('#paint-photo-close').focus();
      });
      find('#paint-photo-close').addEventListener('click',() => paintDialog.close());
      find('#paint-zoom-in').addEventListener('click',() => setZoom(zoom + .25));
      find('#paint-zoom-out').addEventListener('click',() => setZoom(zoom - .25));
      paintDialog.addEventListener('click',event => {
        if (event.target === paintDialog) paintDialog.close();
      });
    }
    const update = change => {
      saveProgress(id,change);
      saved = readProgress()[id];
    };
    const normalise = text => text.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    const firstPrompt = () => demo ? example : saved.first || field.value;
    const setCount = () => { count.textContent = completedCount(chapter) + ' of ' + total + ' lessons completed'; };
    const showReward = () => {
      reply.hidden = !tried(saved);
      if (show) show.hidden = tried(saved);
      if (expand && !demo) expand.hidden = !(Number.isFinite(saved.score) && saved.score < 10);
      if (saved.refined) expand.textContent = demo ? 'Review your prompt · bonus earned' : 'Review your revision · bonus earned';
      setCount();
    };
    const getAdvice = draft => {
      const suggestions = criteria?.filter(([rule]) => !rule.test(draft)).map(([,text]) => text);
      if (suggestions?.length) return suggestions.join(' ');
      if (tips) return 'To sharpen your prompt, consider ' + tips.join(' and ') + '.';
      return 'Try one change that would make the reply easier to use. Give it one more detail or ask for a more practical format.';
    };
    const scorePrompt = draft => {
      const checks = criteria || tips?.map(tip => {
        const words = tip.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) || [];
        const ignored = new Set(['include','including','give','name','state','ask','tell','say','clear','short','specific','actual','real','useful','details','detail','result','context','supplied','provided','whether','which','what','thing','things','first','second','third','option','options','simple','small','plain','sample','practice','practise','explain','keep','make','show','write','provide','avoid']);
        const terms = [...new Set(words.filter(word=>!ignored.has(word)).map(word=>word.replace(/(?:ing|ed|es|s)$/,'')))];
        const rule = new RegExp(terms.map(term=>term.replace(/[.*+?^\\{}()|[\]\\]/g,'\\$&')).join('|'),'i');
        return [rule,tip];
      }) || [];
      const results = checks.map(([rule,description]) => {
        rule.lastIndex = 0;
        return {description:description || 'Include this detail in your prompt.',match:rule.exec(draft)};
      });
      const matched = results.filter(item=>item.match);
      const missing = results.filter(item=>!item.match);
      return {score:checks.length ? Math.round(matched.length*10/checks.length) : 10,matched,missing};
    };
    const escapeHTML = text => text.replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
    const showAnswerReview = (draft,result,heading='How your answer matched the lesson') => {
      const ranges = result.matched.map(({match})=>{
        let start=match.index,end=start+match[0].length;
        start-=draft.slice(0,start).match(/[\p{L}\p{N}_]+$/u)?.[0].length||0;
        end+=draft.slice(end).match(/^[\p{L}\p{N}_]+/u)?.[0].length||0;
        return [start,end];
      }).sort((a,b)=>a[0]-b[0]);
      let marked='',cursor=0;
      for(const [start,end] of ranges){
        if(start<cursor) continue;
        marked+=escapeHTML(draft.slice(cursor,start))+'<mark class="answer-correct">'+escapeHTML(draft.slice(start,end))+'</mark>';
        cursor=end;
      }
      marked+=escapeHTML(draft.slice(cursor));
      const missing=result.missing.length
        ? '<h3>Details to add</h3><ul class="answer-missing">'+result.missing.map(({description})=>'<li><strong>'+escapeHTML(description)+'</strong><span>Without this detail, ChatGPT may give a less useful or less relevant answer.</span></li>').join('')+'</ul>'
        : '<p class="answer-all-correct">You included all the details this lesson was looking for.</p>';
      const improvement=result.missing.length
        ? '<p class="answer-improve"><strong>For a more useful response</strong> Include the relevant context, constraints, and what you want ChatGPT to give you. A few specific details help it tailor the answer to you.</p>'
        : '';
      answerReview.innerHTML='<h2>'+heading+' · '+result.score+'/10</h2><p class="answer-review-key"><span class="answer-key-correct">Green</span> marks details your answer included. <span class="answer-key-missing">Red</span> lists details to add.</p><p class="answer-review-text">'+(marked||'<span class="muted">No answer text to review.</span>')+'</p>'+missing+improvement;
      answerReview.hidden=false;
    };

    if (field) field.value = typeof saved.draft === 'string' ? saved.draft : transcript || '';
    showReward();
    find('#everyday-title').focus({preventScroll:true});
    field?.addEventListener('input',()=>update({draft:field.value}));
    second.addEventListener('input',()=>update({revisionDraft:second.value}));
    show?.addEventListener('click',()=>{
      if (tried(saved)) return;
      update({attempted:true});
      feedback.textContent = 'Demo complete. +' + attemptXP + ' XP. You can move on now or try your own prompt.';
      onXP();
      showReward();
      find('#discovery-reply-title').focus();
    });
    find('.everyday-prompt')?.addEventListener('submit',event=>{
      event.preventDefault();
      if (!field.value.trim()) {
        feedback.textContent = 'Try asking something about the task first.';
        return;
      }
      if (!tried(saved)) {
        const result = scorePrompt(field.value);
        const score = result.score;
        showAnswerReview(field.value,result);
        update({attempted:true, score, first:field.value, draft:field.value, revisionDraft:''});
        feedback.textContent = 'Your lesson score is ' + score + ' out of ' + attemptXP + '. You earned ' + score + ' XP. ' + (score === 10 ? 'Your response covers all the lesson details.' : 'Check the example reply for details you could add.') + ' You can move on now or try again for +5 XP if your second answer meets the full rubric.';
        onXP();
      } else {
        showAnswerReview(saved.first || field.value,scorePrompt(saved.first || field.value));
        feedback.textContent = 'Your first score is saved. Review the example reply, then try again for +5 XP if your revision meets the full rubric.';
      }
      showReward();
    });
    expand.addEventListener('click',()=>{
      refine.hidden = !refine.hidden;
      expand.setAttribute('aria-expanded',String(!refine.hidden));
      if (!refine.hidden) {
        coach.textContent = demo ? 'Use a different example or add a detail you’d want ChatGPT to consider.' : getAdvice(firstPrompt());
        second.value = saved.revisionDraft || saved.revision || (demo ? '' : firstPrompt());
        bonus.textContent = saved.refined ? 'You’ve already earned this lesson’s bonus XP.' : '';
        second.focus();
      }
    });
    find('#discovery-revision').addEventListener('submit',event=>{
      event.preventDefault();
      const draft = second.value.trim();
      if (!tried(saved) || !normalise(draft) || normalise(draft) === normalise(firstPrompt())) {
        bonus.textContent = demo ? 'Try a prompt of your own before saving.' : 'Change the wording or add a detail before saving your second attempt.';
        return;
      }
      const result = scorePrompt(draft);
      const score = result.score;
      showAnswerReview(draft,result,'How your revision matched the lesson');
      if (score < 10) {
        bonus.textContent = 'Your revision scores ' + score + ' out of 10. Add the missing lesson details, then try again. No bonus XP yet.';
        coach.textContent = getAdvice(draft);
        return;
      }
      const newBonus = !saved.refined;
      update({refined:true, revisionScore:10, revision:draft, revisionDraft:second.value});
      coach.textContent = getAdvice(draft);
      const savedMessage = demo ? 'Prompt saved.' : 'Revision saved.';
      bonus.textContent = newBonus ? savedMessage + ' +' + bonusXP + ' XP. You can move on when you’re ready.' : savedMessage;
      if (newBonus) onXP();
      showReward();
    });
  }

  window.kiwiEveryday = {chapters, route, resume, started, chapterLessons, mount, completedCount, earned};
})();
