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
          'You have eggs, frozen peas, leftover cooked rice, and a carrot. You want a dinner you can make without shopping. Open the real <a href="https://eggs.ca/recipes/easy-egg-fried-rice/" target="_blank" rel="noopener noreferrer">Egg Farmers of Canada egg fried rice recipe</a>, then ask ChatGPT to adapt it to what you have and identify any source ingredients you are missing before suggesting changes.',
          'Name the ingredients you have, say you do not want to shop, and point ChatGPT to the real recipe. Ask it to be clear about missing source ingredients and any changes.',
          'Use this recipe as the starting point: https://eggs.ca/recipes/easy-egg-fried-rice/. I have eggs, frozen peas, leftover cooked rice, and a carrot, and I do not want to shop. Adapt the source recipe to what I have, list any source ingredients I am missing, and do not call them optional unless the source does.',
          [[/eggs?/i,'Include the eggs.'],[/rice/i,'Tell it you already have cooked rice.'],[/without shop|do not want to shop|no shop|without buying/i,'Say that you do not want to shop.'],[/recipe|source|link/i,'Base the suggestion on the linked real recipe.']]],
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
          'The microphone transcript below says “spin it”, but you meant “spinach”. Correct the transcript, then use the <a href="https://www.healthyfood.com/healthy-recipes/potato-and-spinach-frittata/" target="_blank" rel="noopener noreferrer">Healthy Food Guide potato and spinach frittata</a> as the real recipe to adapt. Ask ChatGPT how to use your spinach first, what ingredients you are missing, and what changes if you leave them out.',
          'The spinach needs using soon. Ask ChatGPT to adapt the linked frittata recipe to your ingredients, identify what you are missing, and separate source ingredients from any suggested changes.',
          'Use this real potato and spinach frittata recipe as your starting point: https://www.healthyfood.com/healthy-recipes/potato-and-spinach-frittata/. I have spinach, eggs and cooked potatoes. Adapt the source recipe to use my spinach first, identify ingredients I am missing, and label any suggested changes clearly.',
          [[/spinach/i,'Correct “spin it” to “spinach” before sending.'],[/eggs?.*potato|potato.*eggs?/is,'Keep the eggs and potatoes in the list.'],[/use.*first|first.*use|use soon|needs using|prioriti/i,'Say the spinach should be used first.'],[/recipe|source|link/i,'Base the suggestion on the linked real recipe.']],
          'I have spin it, eggs and cooked potatoes. What can I make for dinner?',
          'In the message below, change “spin it” to “spinach”, then click “Try it”. You can do the whole exercise in this text box.'],
        ['Cook what you already have',
          'Ask ChatGPT to compare two real recipes: <a href="https://www.capsicana.co.uk/recipes/brazilian-chickpea-curry" target="_blank" rel="noopener noreferrer">Capsicana Brazilian chickpea curry</a> and <a href="https://www.pepperbowl.com/chickpea-stuffed-peppers/" target="_blank" rel="noopener noreferrer">Pepper Bowl chickpea stuffed peppers</a>. You have chickpeas, half a capsicum, tomatoes, and rice. Ask how to adapt each recipe to use the capsicum first, and to identify anything else you would need.',
          'Give ChatGPT both recipe links and your ingredient list. Ask it to compare the two source recipes, use the capsicum first, and separate ingredients you have from ingredients you would need.',
          'Compare these two real recipes: https://www.capsicana.co.uk/recipes/brazilian-chickpea-curry and https://www.pepperbowl.com/chickpea-stuffed-peppers/. I have chickpeas, half a capsicum, tomatoes, and rice. Which recipe is easier to adapt to use my capsicum first? List the ingredients I have, anything else the chosen source recipe needs, and any changes you suggest.',
          [[/chickpea.*capsicum|capsicum.*chickpea/is,'Supply what you have, including chickpeas and capsicum.'],[/two|2\b/i,'Ask ChatGPT to compare two options.'],[/recipe|source|link/i,'Include the real recipe sources.'],[/need|missing|extra|shopping/i,'Ask what ingredients you would still need.']]],
        ['Make a pantry swap',
          'Open the <a href="https://www.goodto.com/recipes/cheese-and-herb-scones" target="_blank" rel="noopener noreferrer">GoodtoKnow cheese and herb scones recipe</a>, which lists milk and chopped parsley, and the <a href="https://www.floraprofessional.com/en-gb/recipe/cheeze-and-herb-scones-249387" target="_blank" rel="noopener noreferrer">Flora Professional cheeze and herb scones recipe</a>, which uses oat milk and dried herbs. You have unsweetened oat milk and dried parsley. Ask ChatGPT to compare what the two real recipes say and which source matches your ingredients more closely. Do not ask it to invent conversion amounts.',
          'Give ChatGPT both source links and your ingredients. Ask it to compare the listed ingredients and point out that the recipes have other differences too, rather than treating them as identical recipes.',
          'Compare these real recipes: https://www.goodto.com/recipes/cheese-and-herb-scones and https://www.floraprofessional.com/en-gb/recipe/cheeze-and-herb-scones-249387. I have unsweetened oat milk and dried parsley. Which source recipe already matches those ingredients more closely? List what each source says and note other differences. Do not invent a conversion or new recipe.',
          [[/oat milk/i,'Name the ingredient you have.'],[/dried parsley|dried herbs/i,'Name the dried herb you have.'],[/compare|which.*(?:fit|match)|more closely/i,'Ask ChatGPT to compare the sources.'],[/recipe|source|link/i,'Use real linked recipes rather than inventing one.']]],
        ['Brainstorm a gift using what you have',
          'Ask ChatGPT for three small handmade gift ideas for a birdwatching friend. Use spare card, coloured pencils, and a photo you took of a tūī.',
          'Tell ChatGPT about the person and the materials so the ideas feel personal.',
          'Suggest three small handmade gifts for a birdwatching friend. All I have is card, coloured pencils, and a photo of a tūī. Say how I could use the photo in each idea.',
          [[/bird/i,'Include your friend’s interest.'],[/card|pencil|photo/i,'Say which materials you have.'],[/three|3\b/i,'Ask for a few ideas you can choose between.']]],
        ['Plan three dinners and reuse leftovers',
          'Ask ChatGPT to plan three dinners using these real recipes as references: <a href="https://www.nslhd.health.nsw.gov.au/Cancer/Documents/publications/Recipe-English.pdf#page=13" target="_blank" rel="noopener noreferrer">NSW Health tomato and eggs with rice</a>, <a href="https://eggs.ca/recipes/easy-egg-fried-rice/" target="_blank" rel="noopener noreferrer">Egg Farmers of Canada egg fried rice</a>, and <a href="https://www.healthyfood.com/healthy-recipes/potato-and-spinach-frittata/" target="_blank" rel="noopener noreferrer">Healthy Food Guide potato and spinach frittata</a>. You already have eggs and rice. Ask ChatGPT to cook extra rice for the first dinner, reuse it in the second, and list anything else you need.',
          'Give ChatGPT the three source links, explain that you have eggs and rice, and ask for one combined shopping list. Say explicitly that cooked extra rice from dinner one should be safely stored and used for the fried rice on dinner two.',
          'Plan three dinners using these real recipes as references: https://www.nslhd.health.nsw.gov.au/Cancer/Documents/publications/Recipe-English.pdf#page=13, https://eggs.ca/recipes/easy-egg-fried-rice/, and https://www.healthyfood.com/healthy-recipes/potato-and-spinach-frittata/. I already have eggs and rice. Plan extra rice for dinner one and use the safely chilled leftovers in dinner two. Give me one shopping list for everything else, and link each dinner to its source recipe.',
          [[/three|3\b/i,'Ask for three dinners.'],[/extra rice|leftover rice/i,'Say which ingredient to make extra and reuse.'],[/shopping list.*(?:everything else|leave out|exclude|already)|(?:everything else|leave out|exclude|already).*shopping list/is,'Ask for one list of the other ingredients.'],[/recipe|source|link/i,'Include the real recipe sources.']]],
        ['Adapt a party game for two',
          'Ask ChatGPT to adapt your drawing-and-guessing game for two people using paper and pencils. Request turn-taking rules and a cooperative version without points.',
          'Ask for two-player rules that preserve the drawing and guessing.',
          'Adapt a team drawing-and-guessing game for two people using paper and pencils. Give us a way to take turns and a cooperative version where we can play without points.',
          [[/two|2\b/i,'Give the number of players.'],[/draw|guess/i,'Name what to keep about the game.'],[/cooperat|take turns|points|rule/i,'Ask for rules you can try.']]],
        ['Get more out of a phone camera',
          'Ask ChatGPT for three free changes you can test to make less blurry evening photos of your stationary pet with your current phone. Ask how to compare the results.',
          'Give ChatGPT the conditions and ask for simple changes you can test.',
          'My phone photos of my pet indoors in the evening are blurry, even when the pet is still. Give me three free, model-independent things I can try and tell me how to tell which helped.',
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
          'Ask ChatGPT to compare two desks: A is 95 cm wide and costs NZ$120; B is 110 cm and costs NZ$170. Your wall has 105 cm clear and your budget is NZ$150. Ask which fits both limits and what else to check.',
          'Ask for a side-by-side comparison and a fit decision based on your limits.',
          'Compare desk A (95 cm, NZ$120) and desk B (110 cm, NZ$170) in a table. My space is 105 cm and my budget is NZ$150. Rule out anything over either limit and flag any missing details to check.',
          [[/105\s*cm/i,'Give the maximum available width.'],[/150/i,'Give the NZ$150 budget.'],[/compar|table|side.by.side|rule out/i,'Ask for a comparison or a rule-out decision.']]],
        ['Watch ChatGPT suggest two room layouts',
          'Ask ChatGPT to suggest two layouts for an empty 3 m by 3.5 m bedroom. You want to fit a bed, a desk near the window, and a chair. Ask it to keep a clear path from the door and show each option as a simple top-down floor plan.',
          'Write a brief for a simple floor-plan sketch or a text layout. Give dimensions and the hard constraints.',
          'I have an empty 3 m by 3.5 m bedroom. I want to add a bed, a desk near the window, and a chair. Suggest two different top-down floor-plan layouts, keep a clear path from the door, and label any furniture sizes you assume.',
          [[/3\.5/i,'Use both room dimensions.'],[/window/i,'Say where the desk needs to go.'],[/door/i,'Ask it to keep the door path clear.']]],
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
          'Ask ChatGPT to explain this power-bank listing in plain English: “10,000 mAh; 20 W USB-C output; cable sold separately”. Ask what to check to make sure it suits your phone.',
          'Ask what each detail means and what you need to check about your phone and cable.',
          'Explain these power-bank specs for a first-time buyer: 10,000 mAh, 20 W USB-C output, cable sold separately. What do they mean in practice, and what should I check on my phone and cable before I buy?',
          [[/10[,]?000|capacity/i,'Include the advertised capacity.'],[/usb.c|20\s*w/i,'Give the output spec.'],[/check|compatib|phone/i,'Ask what you need to confirm for your phone.']]],
        ['Practise a cue with your dog',
          'Ask ChatGPT for a short, reward-based at-home exercise to practise “sit” with your dog, plus an easier version for when your dog gets distracted.',
          'Ask for small steps and one way to make it easier if your dog gets distracted.',
          'Suggest an at-home “sit” exercise for my dog using small rewards. Give three steps and a simpler version if my dog gets distracted.',
          [[/sit/i,'State the cue you want to practise.'],[/reward|treat|positive/i,'Ask for a reward-based session.'],[/distract|simpler|easier|short/i,'Say how you want to handle distractions.']]],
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
      ? `<g class="room-furniture"><rect x="129" y="39" width="98" height="37" rx="4"/><text x="178" y="62" text-anchor="middle">Desk</text><rect x="49" y="91" width="93" height="64" rx="7"/><text x="95" y="126" text-anchor="middle">Bed</text><circle cx="180" cy="101" r="15"/><text x="180" y="105" text-anchor="middle">Chair</text></g><path class="room-walkway" d="M88 169 L103 145 L103 88 L120 78"/>`
      : `<g class="room-furniture"><rect x="48" y="40" width="94" height="62" rx="7"/><text x="95" y="75" text-anchor="middle">Bed</text><rect x="218" y="78" width="43" height="76" rx="4"/><text x="240" y="119" text-anchor="middle" transform="rotate(-90 240 119)">Desk</text><circle cx="194" cy="113" r="15"/><text x="194" y="117" text-anchor="middle">Chair</text></g><path class="room-walkway" d="M88 169 L105 148 L105 119 L171 119"/>`;
    return `<svg class="room-layout-plan" viewBox="0 0 320 218" role="img" aria-label="${empty ? 'Empty bedroom floor plan with a window on the top wall and a door at the lower left' : `Bedroom floor plan, option ${layout.toUpperCase()}, showing furniture and a clear path from the door`}">
      <rect class="room-floor" x="40" y="30" width="240" height="150" rx="2"/>
      <path class="room-wall" d="M40 180V30H280V180M40 180H57M96 180H280"/>
      <path class="room-window" d="M135 30H220M135 24V36M220 24V36"/>
      <text class="room-label" x="178" y="18" text-anchor="middle">Window</text>
      <path class="room-door" d="M57 180V141A39 39 0 0 1 96 180"/>
      <text class="room-label" x="76" y="205" text-anchor="middle">Door</text>
      <text class="room-label" x="160" y="201" text-anchor="middle">3.5 m</text>
      <text class="room-label" x="20" y="105" text-anchor="middle" transform="rotate(-90 20 105)">3 m</text>
      ${furniture}
    </svg>`;
  }

  function mount(app, chapter, index, title, trackName, onXP) {
    const {scenario,goal,result,example,criteria,tips,transcript,note,tip} = task(chapter,index,title);
    const demo = content[chapter]?.demo === index;
    const roomLayoutDemo = chapter === 1 && index === 3;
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
        ${roomLayoutDemo ? `<p>ChatGPT suggested two ways to place the furniture while leaving a route from the door.</p><div class="room-layout-options"><article><h3>Option A · Desk by the window</h3>${roomLayoutDiagram('a')}<p>Put the desk under the window, with the bed along the opposite wall and the chair beside the desk.</p></article><article><h3>Option B · Desk on the side wall</h3>${roomLayoutDiagram('b')}<p>Put the desk against the side wall, with the bed opposite and the chair turned toward the window.</p></article></div><p class="muted">These are rough examples. Check your actual furniture sizes and walking space.</p>` : `<p>${result}</p>`}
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
      const ranges = result.matched.map(({match})=>[match.index,match.index+match[0].length]).sort((a,b)=>a[0]-b[0]);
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
      answerReview.innerHTML='<h2>'+heading+' · '+result.score+'/10</h2><p class="answer-review-key"><span class="answer-key-correct">Green</span> marks details your answer included. <span class="answer-key-missing">Red</span> lists details to add.</p><p class="answer-review-text">'+(marked||'<span class="muted">No answer text to review.</span>')+'</p>'+missing+'<p class="answer-improve"><strong>For a more useful response</strong> Include the relevant context, constraints, and what you want ChatGPT to give you. A few specific details help it tailor the answer to you.</p>';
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
