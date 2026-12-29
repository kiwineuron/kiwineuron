(() => {
  const everyday = [
    [
      'Try egg fried rice. Grate the carrot, cook it with the peas, scramble the eggs, then add the cooked rice and heat it through. Soy sauce is optional.',
      'Flashing blue means the headphones are in pairing mode. Open Bluetooth settings on your phone and select the headphones when their name appears.',
      'The likely title is Alice’s Adventures in Wonderland by Lewis Carroll. Both clues fit. Alice follows the White Rabbit down a rabbit hole and later attends the Mad Hatter’s tea party.',
      'One option is a spinach and potato frittata. Soften the spinach, add the cooked potato and eggs, and cook until set. Oil, salt and pepper are optional pantry extras.',
      'For something warm, make a tomato and chickpea stew with diced capsicum and serve it over rice. For a different texture, roast chickpeas with capsicum and serve them over rice with chopped fresh tomato.',
      'For a cup of milk, start with a cup of unsweetened oat milk. Dried herbs are more concentrated, so start with a smaller amount and taste the topping.',
      'Turn the tūī photo into a birdwatching notebook cover, use it on a handmade bookmark, or make a fold-out card with the photo as the centrepiece.',
      'Night 1: Cook extra rice and serve it with a tomato-and-egg skillet. Night 2: Use the leftover rice for egg fried rice with greens. Night 3: Make a frittata with eggs, greens and potatoes. Shopping list: tomatoes, greens and potatoes. Eggs and rice are already on hand.',
      'Pick a secret word and give your partner one drawing to guess it. Then swap roles. To play cooperatively, try to get five shared guesses and pick a new word whenever you get stuck.',
      'Try turning on a nearby light, steadying the phone against a solid surface, or tapping the pet’s eyes on screen to set focus. Take a comparison photo after each change.'
    ],
    [
      'Example reply format: “I checked the official electricity network outage page for [suburb] at [time checked]. It reports [current status]. I also found [brief summary of recent local reports, if any]. The official page was updated at [time].” The bracketed text must come from live search results. This is a practice example, not a current outage report.',
      'The difference is NZ$16 per week. Across four weeks that is 16 × 4 = NZ$64 in this example.',
      'Desk A fits at 95 cm and NZ$120. Desk B is 5 cm too wide and NZ$20 over budget. Check chair clearance and delivery before choosing.',
      'Layout A puts the desk beneath the window and the bed along the opposite wall. Layout B puts the desk on the adjacent wall, with the chair facing sideways to the window. Both leave a path from the door. Check the desk depth and chair clearance against your own measurements.',
      'Sketch the lavender along the long edge at 50 cm spacing and the thyme at the front at 25 cm. Mark a setback from the edges before buying plants.',
      'Small bag: NZ$4.50 ÷ 0.75 kg = NZ$6.00/kg. Large bag: NZ$6.60 ÷ 1.2 kg = NZ$5.50/kg. The large bag is NZ$0.50 cheaper per kilogram.',
      '10,000 mAh describes the battery capacity. 20 W is the advertised maximum USB-C output. Check the charging standard and power your phone accepts and buy a compatible cable if you need one.',
      'Say “sit” once, reward the sit, then pause. If your dog gets distracted, move somewhere quieter and finish with one easy attempt.',
      'Warm white can make a cool room feel warmer and pick up tones in the timber. Pale sage adds colour and may look greyer in cool light. Try large swatches on two walls and look at them in daylight and under your lamps.',
      'Hello, the lamp I bought last week arrived with a cracked shade. Could you send a replacement shade? I can provide the receipt and a photo of the damage. Thanks for your help.'
    ],
    [
      '¡Hola! Bienvenido al café. ¿Qué te gustaría tomar? I’ll wait for your reply.',
      '“Yo soy estudiante” uses soy with yo. “Quiero dos cafés” needs the plural cafés. Try “Yo soy de Wellington” and “Quiero dos tés”.',
      '¡Claro! Let’s keep talking for three turns. I’ll wait until the end, then show two corrections and an example for each.',
      '“¿Podría llegar dos horas antes?” means “Could I arrive two hours earlier?” A shorter option is “¿Puedo llegar antes?”',
      '“Hey, just checking if we’re still on for Saturday at 3. No worries if not!”',
      'The library closes Thursday at 4 pm and returns to normal hours Saturday. Use the outside returns slot. The Wednesday reading group still meets at 6 pm.',
      'Sign up by Tuesday. Bring a pencil on Thursday. Still to confirm: the room.',
      'Sample Course A fits better because it’s online in the evening. Confirm enrolment dates, the full cost, and whether evening attendance is compulsory.',
      'A quarter of NZ$48 is NZ$48 ÷ 4 = NZ$12. That’s the discount. The sale price is NZ$48 − NZ$12 = NZ$36. Try the same calculation for a NZ$60 jacket.',
      'Paste your notes and one tricky topic. Ask for a short recap and one question, with the answer held until you try.'
    ]
  ];

  // Each practice has concrete example input, something to try, and an illustrative result.
  // The final two strings suggest details learners can add when they choose to refine the prompt.
  const other = [
    [
      ['A customer says their parcel arrived late. Your records confirm delivery yesterday, and you can offer to check the delay.', 'Draft a reply to the customer.', 'Thanks for getting in touch. I can see the parcel was delivered yesterday. I’m happy to look into what caused the delay.', 'confirmed delivery date', 'avoid promises'],
      ['You sent a NZ$260 quote on Monday and the customer hasn’t replied.', 'Ask for a polite follow-up.', 'Hi, just checking whether you had a chance to look at Monday’s quote. I’m happy to answer any questions.', 'quote date', 'friendly call to action'],
      ['A booking moved from 10 am to 11 am. You need to tell a customer and a teammate.', 'Ask for both versions of the message.', 'Customer: “Your booking is now at 11 am.” Teammate: “Please update the booking calendar to 11 am.”', 'two audiences', 'exact new time'],
      ['Your team has rough notes about a stock shortage, a change to next week’s shifts, and an unresolved customer complaint.', 'Turn the notes into three questions for the team to discuss.', 'Which items should we reorder? Which shifts still need cover? What can we offer the customer?', 'one question per topic', 'decisions the team needs to make'],
      ['Notes: Mo checks the stock by Tuesday. Priya updates the price list by Friday. The delivery date is still unknown.', 'Get a practical follow-up list.', 'Mo — stock check, Tuesday. Priya — price list, Friday. Delivery date — owner and deadline to confirm.', 'owners and deadlines', 'unknown details'],
      ['A website task is half finished. The missing product photos are blocking it. Maya can share them tomorrow.', 'Write a short status update.', 'Progress: halfway done. Blocker: waiting for product photos. Next step: Maya shares them tomorrow, then the page can be completed.', 'progress and blocker', 'named next step'],
      ['You have five minutes to explain a small shop’s new pickup process.', 'Ask for a short presentation outline.', '1. Why pickup is changing. 2. Show how a customer places an order. 3. Explain handover and where staff can ask questions.', 'five-minute limit', 'clear next action'],
      ['A client wants delivery tomorrow. You can confirm only that the order will be packed tomorrow.', 'Rehearse one reply and compare two tones.', 'Direct: “I can confirm packing tomorrow.” Warmer: “I understand the deadline. I can confirm packing tomorrow and will share delivery details when available.”', 'confirmed facts', 'two tones'],
      ['Draft: “We guarantee delivery Friday.” All you can confirm is that dispatch is scheduled for Thursday.', 'Ask for a wording and promises check.', 'Replace the guarantee with “Dispatch is scheduled for Thursday. We’ll share a tracking link when it’s available.”', 'identify guarantees', 'confirmed dispatch'],
      ['Your team frequently gets requests for order updates.', 'Make a reusable email template.', 'Hi [name], order [number] is currently [confirmed status]. The next update is [date or time]. Thanks, [sender].', 'placeholders', 'verified status']
    ],
    [
      ['A teammate asks both “What is a return policy?” and “What is Supplier A’s return deadline today?”', 'Separate what needs a current source from what doesn’t.', 'A policy definition can come from a general explanation. Supplier A’s current deadline needs its latest official policy.', 'current date', 'original source'],
      ['Sample quotes: Supplier A delivers to Wellington Tuesday for NZ$36. B delivers next Friday for NZ$25. You need the order by Wednesday.', 'Compare the two offers.', 'A fits the deadline and costs NZ$36. B is cheaper, but misses Wednesday. Confirm Tuesday availability before ordering.', 'location and deadline', 'compare both prices'],
      ['A sample answer cites an official supplier page and an old forum post.', 'Ask how to check the answer using those sources.', 'Open the official page first. Match the specific claim to the wording. Use the forum post only as context.', 'official supplier page', 'match exact claim'],
      ['The answer says “Delivery is free.” The sample source says “Free on orders over NZ$80.”', 'Check whether the source supports the claim.', 'The source supports free delivery only above NZ$80. The answer omitted the threshold.', 'quote the threshold', 'narrow the claim'],
      ['An article reports a new council recycling rule and links to the council’s official notice.', 'Find the best source to verify the rule.', 'Use the council notice for eligibility, accepted items, and the effective date. The article is a lead.', 'original notice', 'effective date'],
      ['A saved flyer says sale ends 15 May, but the sample official page was updated 18 May.', 'Ask for the dates to compare.', 'The flyer may be outdated. Check the current offer terms, their effective dates, and whether the item is still listed.', 'both dates', 'verify current offer'],
      ['A sample supplier FAQ says dispatch in two days. A newer product page says five days for that item.', 'Compare the sources and flag the conflict.', 'The item-specific page is more relevant and newer. List five days as the quoted estimate and confirm it with the supplier.', 'product-specific source', 'flag uncertainty'],
      ['You can confirm price and delivery, but the sample quotes don’t mention a return window.', 'Ask what the research could not confirm.', 'Confirmed: price and delivery. Unconfirmed: the return window and who pays return shipping.', 'confirmed versus unknown', 'return policy'],
      ['A sample review says a catering company can serve 50 people. Its own sample site lists capacity only for 30.', 'Choose a claim to verify before sharing.', 'Verify the claimed 50-person capacity directly. The business’s published sample confirms only 30.', 'state which claim', 'check with provider'],
      ['Two sample quotes are NZ$42 by Thursday and NZ$38 by Monday. The event is Friday.', 'Write a short recommendation with evidence.', 'Choose the Thursday quote at NZ$42 because it meets Friday’s deadline. Next step: ask the supplier to confirm Thursday in writing.', 'cite both quotes', 'next verification step']
    ],
    [
      ['Sample notice: Setup is 9 am, doors open at 10 am, and key collection is from reception.', 'Ask a specific question about the sample notice.', 'Collect the key from reception before the 9 am setup.', 'quote sample text', 'ask one direct question'],
      ['A made-up document includes “Mia Brown, 10 Example Lane, order 103”, plus a request to replace a mug.', 'Make a practice copy with identifying details removed.', 'Customer [name removed], address [removed], order [removed]. Request: replace a mug.', 'replace personal details', 'preserve useful task'],
      ['A sample handover has five notes. Your teammate needs only “Stock count due Tuesday, aisle 3”.', 'Ask for a focused summary.', 'Count the stock in aisle 3 by Tuesday. Other handover notes are outside the requested section.', 'scope the section', 'preserve deadline'],
      ['Notes: Ana calls the venue Tuesday. Jay confirms lunch Friday. Room number unconfirmed.', 'Create an owner-and-deadline table.', 'Ana | Call venue | Tuesday. Jay | Confirm lunch | Friday. Room number | Unassigned | To confirm.', 'ask for columns', 'mark unknowns'],
      ['Old notice: “Collect passes at 9.” New notice: “Collect passes at 8:30 and bring ID.”', 'Compare the two versions.', 'The time moved from 9 to 8:30. The newer notice adds an ID requirement.', 'identify versions', 'separate changed and added'],
      ['Sample photo description: a clear aisle, two boxes beside the desk, and a closed back door.', 'Write a photo-based handover note.', 'The aisle was clear. Two boxes were beside the desk, and the back door was closed.', 'facts only', 'avoid guessing'],
      ['Sample screenshot text: “Turn on notifications → Choose Weekly → Save”.', 'Turn the screenshot text into a checklist.', '1. Turn on notifications. 2. Select Weekly. 3. Save.', 'preserve order', 'keep exact labels'],
      ['A summary quotes “Submit by Tuesday.” The supplied page reads “Submit by Thursday.”', 'Check the quotation against the page.', 'The summary misquotes the deadline. The page says “Submit by Thursday.”', 'cite exact wording', 'correct deadline'],
      ['Sample minutes say “Kai books the room next week”. No day or time is provided.', 'Flag details someone should confirm.', 'Confirmed: Kai will book the room. To confirm: the booking day, time and location.', 'separate confirmed and missing', 'do not invent dates'],
      ['You can’t attach a sample notice, so paste “Workshop 2 pm, bring notebook, RSVP Monday”.', 'Get an action list using the pasted text.', 'RSVP Monday. Bring a notebook. Workshop starts at 2 pm.', 'paste useful excerpt', 'retain exact details']
    ],
    [
      ['Sample rows: Monday 4 orders, Tuesday 7 orders, Wednesday 5 orders.', 'Ask what stands out in the table.', 'Tuesday has the most orders at 7. The three-day total is 16.', 'include the rows', 'ask for a comparison'],
      ['Sample table: row 101 NZ$12, row 102 blank, row 101 NZ$12 again.', 'Check what needs fixing before totalling.', 'Row 102 has a missing amount. Order 101 appears twice. Confirm whether it’s a duplicate before adding anything.', 'flag blanks', 'flag duplicates'],
      ['Sales: tea NZ$12 and NZ$8, coffee NZ$10 and NZ$6.', 'Turn the rows into a summary by item.', 'Tea: NZ$20. Coffee: NZ$16. Total: NZ$36.', 'group by item', 'show subtotals'],
      ['A report says NZ$75. The source rows are NZ$19, NZ$26, and NZ$24.', 'Check the total from the source.', '19 + 26 + 24 = NZ$69. The report is NZ$6 higher.', 'show arithmetic', 'compare with report'],
      ['Three shop branches sold 12, 7, and 18 mugs this week.', 'Ask which chart best shows the comparison.', 'A bar chart works well: one bar per branch, with the number of mugs labelled.', 'same unit', 'compare categories'],
      ['Orders rose from 10 in Week 1 to 13 in Week 2, then fell to 11.', 'Write a plain-language trend update.', 'Orders peaked at 13 in Week 2, then fell to 11. Week 3 was still one order above Week 1.', 'verify figures', 'avoid overall growth claim'],
      ['Amounts are in cells B2 through B7.', 'Ask for a formula to add the amounts.', '=SUM(B2:B7) adds the six cells. Check that the total range includes every intended row.', 'exact cell range', 'explain formula'],
      ['A macro line is `Range("A1").Value = "Hello"`.', 'Ask what it changes before running it.', 'It writes Hello into cell A1 and replaces whatever was in that cell.', 'describe affected cell', 'warn about overwrite'],
      ['A sample sheet formula shows #DIV/0! on a row with zero units.', 'Use the error to ask for a diagnosis.', 'The formula is dividing by zero units. Check the denominator and show blank or “No units” where it’s zero.', 'include exact error', 'handle zero denominator'],
      ['Paste three sale amounts: 12, 15, 23. You don’t have the spreadsheet file.', 'Get the total and the biggest sale from these rows.', 'The total is 50 and the biggest sale is 23. The numbers are based only on the supplied rows.', 'state pasted values', 'give units or context']
    ],
    [
      ['The local library is running a free Saturday book swap for families.', 'Draft a brief for a simple flyer image.', 'Warm illustration of families exchanging books at the library, with simple shapes and space for the date and time.', 'audience and event', 'space for information'],
      ['A poster is for a beginner bicycle repair workshop.', 'Describe a scene that makes the topic clear.', 'A person in an apron adjusts a bike chain at a table, with a pump and basic tools visible.', 'one clear subject', 'relevant details'],
      ['You will add a headline yourself to a school fair graphic.', 'Ask for a composition with room for the headline.', 'Keep the top third simple and uncluttered. Place the fair stalls and people in the lower half.', 'headline placement', 'clear text area'],
      ['A thumbnail is for a gentle, beginner gardening video.', 'Choose a suitable mood and palette.', 'Use welcoming greens and warm cream highlights, with a simple potted seedling and a calm background.', 'specify mood', 'give colour palette'],
      ['The same drawing will be used in a horizontal thumbnail and a square post.', 'Ask for two format directions.', 'Wide version: keep the subject on the right with room for a title. Square version: center the subject and keep margins clear.', 'name both formats', 'change composition'],
      ['Brief A says “Make it cool.” Brief B specifies a school concert, teen audience, blue palette and room for type.', 'Ask which gives a designer more direction.', 'Brief B names the audience, event and layout needs. Write a mood or style direction into A to make it more useful.', 'compare concrete details', 'name audience'],
      ['Your garden poster design is good, but the watering can colour is wrong.', 'Ask for one change while preserving the rest.', 'Change the watering can to red. Keep the plants, layout, light and type space as they are.', 'state one change', 'list what to keep'],
      ['A sample flyer image says “Libary” and the date on it is 18 May instead of 19 May.', 'Ask for a spelling and facts check before sharing.', 'Fix “Libary” to “Library” and switch 18 May to 19 May. Check the final export again.', 'give correct source text', 'check key details'],
      ['An example drawing shows two children choosing books from a table at the library.', 'Write a short description for someone who can’t see it.', 'Two children choose books from a crowded book-swap table at the library.', 'describe key action', 'plain concise wording'],
      ['You want a reusable prompt to make club event flyers.', 'Create a one-paragraph template with places to fill in.', 'Design a [format] flyer for [event] and [audience]. Show [subject] in [palette]. Leave room for [headline and details].', 'use placeholders', 'include output format']
    ],
    [
      ['You want to explain the water cycle without looking at your notes.', 'Ask ChatGPT for a recall question to practise with.', 'What happens to water vapour when it cools? Try answering in your own words. I can give you a hint if you get stuck.', 'one clear concept', 'offer a hint before the answer'],
      ['You want to practise saying what you did yesterday. You can speak or type.', 'Set up a question you can answer in either mode.', 'What did you do yesterday afternoon? Give one sentence, then I’ll ask a follow-up.', 'give language level', 'offer text alternative'],
      ['You need to rehearse asking a receptionist to reschedule a booking.', 'Ask for a two-turn role-play.', '“Hi, how can I help?” After your reply, I’ll ask what day suits you better.', 'name the role', 'one question at a time'],
      ['You’re stuck on 3 × 12 and want a hint before the answer.', 'Ask for coaching that leaves the work to you.', 'Try splitting 12 into 10 and 2. What is 3 × 10? I’ll wait for your answer.', 'ask for a hint', 'hold back final answer'],
      ['You have to write a first paragraph for a short talk but feel stuck.', 'Ask for one manageable next step.', 'Write one sentence stating the main point you want people to remember. Share it and we can build a first paragraph.', 'one step at a time', 'wait before continuing'],
      ['Your explanation: “The Moon shines because it makes light.”', 'Ask for one correction and a question to check it.', 'The Moon reflects sunlight. What do you think happens when the Sun can’t light the part you see?', 'quote your explanation', 'ask what you missed'],
      ['Notes: roots absorb water, stems carry water, leaves absorb sunlight.', 'Turn the three facts into short flashcards.', 'What absorbs water? Roots. What carries it? Stems. What absorbs sunlight? Leaves.', 'short question and answer', 'use supplied notes only'],
      ['You’re learning French and want to order a sandwich as a beginner.', 'Set up a short exchange at the right level.', 'Bonjour ! Vous voulez quel sandwich ? Reply with a flavour, and I’ll keep the next question simple.', 'beginner level', 'specific situation'],
      ['You wrote a three-minute speech that runs too long.', 'Ask for focused, useful feedback.', 'Mark one section you could shorten and explain why. Keep the main point and opening example.', 'name feedback priority', 'keep what works'],
      ['You can now order a drink in French but are unsure about asking for the bill.', 'Make a follow-up practice plan.', 'Review one useful phrase, rehearse asking for the bill twice, and finish with a two-turn café role-play.', 'identify remaining gap', 'end with practice']
    ],
    [
      ['You’re planning a small community book swap with a date, poster and volunteer list.', 'Sketch what to keep in a ChatGPT Project.', 'Use one project named Book Swap. Keep separate conversations for the poster, volunteers, and day-of checklist.', 'clear project goal', 'name useful groups'],
      ['You have chats about budget, signs, and volunteers for the same event.', 'Create a simple system for naming and finding the chats.', 'Use titles such as “Book Swap – budget”, “Book Swap – signs”, and “Book Swap – volunteers”.', 'consistent names', 'use real topics'],
      ['You want drafts written in plain New Zealand English with dates clearly labelled.', 'Write reusable instructions for a sample project.', 'Use plain New Zealand English. Keep drafts concise. Separate confirmed dates from dates to check.', 'state tone', 'include reusable constraint'],
      ['Last time the booking, posters, and volunteer briefing each needed five days’ notice.', 'Turn that past work into a reusable checklist.', 'Five days before: confirm booking, post the poster, and brief volunteers. On the day: bring a printed checklist.', 'reuse deadlines', 'ask for template'],
      ['Your sample task is to find events on a calendar. You might use an app connection.', 'Ask how to identify an app for this specific job.', 'Search the Apps directory for calendar tools. Check the app’s description for the ability to read calendar events.', 'name the task', 'check app capabilities'],
      ['A sample calendar app says access depends on plan and account region.', 'Ask what to check before trying it on Free.', 'Check your plan, region, sign-in requirements, and whether the relevant calendar account can be connected. Use sample text if access is limited.', 'free access and region', 'text-based fallback'],
      ['A mock connection asks to “read events” and “edit events”. You only want a summary.', 'Identify what access is actually needed.', 'Reading events is relevant to a summary. Editing events is extra access. Look for a read-only option or paste sample events.', 'compare read and edit', 'least access needed'],
      ['A sample app proposes to move a meeting from Tuesday 2 pm to Thursday 4 pm.', 'Ask to review the proposed change before approval.', 'Review the meeting title, attendees, both dates and times, and whether notifications will go out before approving.', 'confirm old and new time', 'require review before approval'],
      ['You’re done testing a mock connected app and want to remove it.', 'Ask how to confirm it is disconnected.', 'Check your connected apps in settings, disconnect the specific app, then verify it is gone from the list.', 'identify exact app', 'verify it is removed'],
      ['No account is connected. Sample appointments are Monday 9 and Wednesday 2.', 'Recreate the calendar workflow with those two rows.', 'Monday 9 and Wednesday 2 are your fixed slots. Summarise the entries and flag the time zone or duration if it wasn’t supplied.', 'use supplied sample rows', 'mark missing details']
    ]
  ];
  window.kiwiDiscoveryData = {everyday, other};
})();
