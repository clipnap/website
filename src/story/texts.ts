/** Everything the home page says and shows as an example. */
export const hero = 'Clipnap follows what works in your topic, tells you what to post, edits your videos and photos and posts them. No footage? It draws the video for you. Coming soon for iPhone and Android.';

export const steps = [
  {
    name: 'Ideas',
    title: 'It tells you what to post',
    text: 'It follows what is rising in your topic and explains why. Then it turns that into six ideas a week, in your tone, each with a script.',
    also: [ 'Type or say your own idea', 'Scripts with every shot written out', 'Trend radar for each network' ],
    hint: 'Tap a trend on the moon'
  },
  {
    name: 'Film',
    title: 'You film, talk, or let it draw',
    text: 'Read the script next to the lens. Or tell the story like a voice message. Or describe an idea and get an animated video, with no camera at all.',
    also: [ 'Your own character in every video', 'You approve the drawings first', 'A bank of clips to reuse' ],
    hint: 'Press the red button'
  },
  {
    name: 'Edit',
    title: 'It makes the edit',
    text: 'Videos and photos, for posts and stories. Edit on your own, with help, or let Clipnap do all of it.',
    also: [ 'Three versions of every video', 'Say what to change in your own words', 'Captions and photos in your colors' ],
    hint: 'Tap the pink words to cut them'
  },
  {
    name: 'Write',
    title: 'It writes the caption',
    text: 'In your tone and the language you post in. Every network gets its own version. A risky claim is flagged before anyone sees it.',
    also: [ 'Three cover images to pick from', 'Hashtags that fit the post', 'The first comment' ],
    hint: 'Something is wrong here. Fix it'
  },
  {
    name: 'Schedule',
    title: 'It plans the week',
    text: 'Reels, photos, carousels, stories and animated videos, each at the time that works best for you. It tells you when a day is empty.',
    also: [ 'Move a post and the times follow', 'See how your profile will look', 'A weekly goal that fits your time' ],
    hint: 'Drag your video to another day'
  },
  {
    name: 'Post',
    title: 'It posts, or asks first',
    text: 'You choose how much runs by itself. Risky claims and paid partnerships always wait for you.',
    also: [ 'Instagram, YouTube Shorts, TikTok and more', 'Post by hand in three taps', 'A comment gets an answer' ],
    hint: 'Press the button and watch'
  },
  {
    name: 'Learn',
    title: 'It tells you what worked',
    text: 'One score, one short summary a week, and one thing to do next. That goes straight into next week’s ideas.',
    also: [ 'Compared only with your own average', 'Which first lines work for you', 'What holds your profile back' ],
    hint: 'Drag along the curve'
  }
];

export const trends = [
  {
    name: 'Opens with a question',
    rising: true,
    x: 36,
    y: 30,
    size: 42.9,
    why: 'People see themselves in the first second and stay for the answer.'
  },
  { name: 'Under 15 seconds', rising: true, x: 72, y: 35, size: 34.9, why: 'The whole tip fits before people swipe on.' },
  { name: '3 mistakes', rising: true, x: 63, y: 70, size: 38.3, why: 'Everyone wants to check if they make them.' },
  { name: 'Long intros', rising: false, x: 29, y: 70, size: 28.6, why: 'People leave before the point. Start with the result.' }
];

/** Every topic has three ideas, one for each rising trend. The idea a visitor picks travels through all the steps. */
export const topics = [
  {
    name: 'Coffee',
    tags: '#homecoffee #coffeetips',
    claim: 'It also cures headaches.',
    kind: 'a health claim',
    comment: 'GRIND',
    reply: 'Hi! Here is the grind chart I promised.',
    ideas: [
      {
        hook: 'Do you also keep your beans in the fridge?',
        body: 'Take them out. The fridge is damp and beans soak up every smell.',
        threads: 'Your fridge is ruining good coffee.',
        youtube: 'Why you should not keep coffee in the fridge'
      },
      {
        hook: 'One dial. Better espresso.',
        body: 'Too sour? Grind finer. Too bitter? Grind coarser.',
        threads: 'You don’t need a new machine. You need one dial.',
        youtube: 'How to fix sour or bitter espresso'
      },
      {
        hook: '3 mistakes that make coffee bitter.',
        body: 'Water that is too hot. A grind that is too fine. Brewing for too long.',
        threads: 'Bitter coffee is not strong coffee.',
        youtube: 'Why is my coffee bitter? 3 reasons'
      }
    ]
  },
  {
    name: 'Fitness',
    tags: '#strengthtraining #formcheck',
    claim: 'You will lose 10 kilos in a week.',
    kind: 'a promise nobody can keep',
    comment: 'WARMUP',
    reply: 'Hi! Here is the warm-up I promised.',
    ideas: [
      {
        hook: 'Do your heels lift when you squat?',
        body: 'Put two small plates under them. Then work on your ankles.',
        threads: 'It’s not your squat. It’s your ankles.',
        youtube: 'How to squat without lifting your heels'
      },
      {
        hook: 'One cue. A better push-up.',
        body: 'Squeeze your glutes before you go down. Your hips stop sagging.',
        threads: 'Push-ups start in your glutes.',
        youtube: 'Push-up form: one fix'
      },
      {
        hook: '3 mistakes in your first deadlift.',
        body: 'The bar is too far away. You look up. You pull too fast.',
        threads: 'The bar should touch your legs. Yes, really.',
        youtube: 'Deadlift mistakes for beginners'
      }
    ]
  },
  {
    name: 'Hair',
    tags: '#hairtips #fringe',
    claim: 'It makes lost hair grow back.',
    kind: 'a health claim',
    comment: 'CLIP',
    reply: 'Hi! Here are the clips I use.',
    ideas: [
      {
        hook: 'Does your fringe split by noon?',
        body: 'Dry it first, before the rest. Brush it left, then right.',
        threads: 'Dry the fringe first. Always.',
        youtube: 'How to stop your fringe from splitting'
      },
      {
        hook: 'One clip. Ten seconds. Done.',
        body: 'Twist the hair up. Slide the clip in from below.',
        threads: 'Ten seconds is enough for good hair.',
        youtube: '10 second claw clip hairstyle'
      },
      {
        hook: '3 mistakes with dry shampoo.',
        body: 'You spray too close. You rub it in at once. You use it on wet hair.',
        threads: 'Dry shampoo is not the problem. The way you spray it is.',
        youtube: 'How to use dry shampoo the right way'
      }
    ]
  },
  {
    name: 'Repairs',
    tags: '#diy #homerepair',
    claim: 'You will save 5,000 dollars a year.',
    kind: 'a promise about money',
    comment: 'TOOLS',
    reply: 'Hi! Here is the tool list I promised.',
    ideas: [
      {
        hook: 'Does your tap still drip at night?',
        body: 'Turn the water off. Open the tap and change the small rubber washer.',
        threads: 'That drip is one rubber ring.',
        youtube: 'How to fix a dripping tap'
      },
      {
        hook: 'One pencil line. A straight shelf.',
        body: 'Draw it with a level, not by eye. Then drill on the line.',
        threads: 'Nobody has a straight eye. Use a level.',
        youtube: 'How to hang a shelf straight'
      },
      {
        hook: '3 mistakes when you hang a shelf.',
        body: 'No level. The wrong plug for the wall. Too much weight on the end.',
        threads: 'Your shelf is fine. Your wall plug is not.',
        youtube: '3 mistakes when hanging a shelf'
      }
    ]
  }
];
export type Topic = (typeof topics)[number];
export type Idea = Topic['ideas'][number];

/** What to learn from a moment in the video, up to that percent of its length. */
export const lessons: [number, string][] = [
  [ 12, 'Your first line holds them.' ],
  [ 32, 'Most people leave here. Say the tip sooner.' ],
  [ 72, 'These people want the answer.' ],
  [ 101, 'They watched to the end. Make a follow-up.' ]
];

export const features: [string, [string, string][]][] = [
  [
    'Come up with ideas',
    [
      [ 'Trend radar', 'What is rising in your topic, and why.' ],
      [ 'Six ideas a week', 'Each with a format, a day and a length.' ],
      [ 'A script for each one', 'What to say and what to show, shot by shot.' ],
      [ 'Your tone', 'It learns how you talk and which words you never use.' ],
      [ 'Film with the script', 'The text rolls beside the lens.' ],
      [ 'A view of each network', 'What works on YouTube Shorts is not what works on Instagram.' ]
    ]
  ],
  [
    'Edit my videos',
    [
      [ 'Three versions', 'A proven one, a fast one and an experiment.' ],
      [ 'Say what to change', '“Faster, bigger captions, start with the finished dish.”' ],
      [ 'Cut by deleting words', 'Delete a sentence and it leaves the video.' ],
      [ 'Captions and covers', 'In your colors, with three covers to pick from.' ],
      [ 'Carousels', 'Slides made from the same script.' ],
      [ 'YouTube Shorts', 'The same video, ready for Shorts too.' ],
      [ 'Full timeline', 'Every layer, for those who want it.' ]
    ]
  ],
  [
    'Edit my photos',
    [
      [ 'On your own', 'Light, angle, crop and text, with your fingers.' ],
      [ 'With help', 'It says what bothers the eye. You tap to fix it.' ],
      [ 'Do it for me', 'One tap. Then compare before and after.' ],
      [ 'Posts and stories', 'One photo, cut to fit both.' ],
      [ 'Clean it up', 'Take out what should not be there.' ],
      [ 'Your look', 'Your colors and font on every photo.' ]
    ]
  ],
  [
    'Make videos without a camera',
    [
      [ 'Animated videos', 'One sentence becomes a drawn story with a voice.' ],
      [ 'Six styles', 'Pixel, comic, 3D, chalk, flat or pencil.' ],
      [ 'Your own character', 'The same face and clothes in every video.' ],
      [ 'Storyboard first', 'You approve the drawings before the video is made.' ],
      [ 'Fix one frame', 'Say what is wrong and only that frame changes.' ],
      [ 'Voice message to post', 'Talk for 45 seconds. It finds the point.' ],
      [ 'Clip bank', 'Film once a month, post all month.' ]
    ]
  ],
  [
    'Post for me',
    [
      [ 'Caption, hashtags, time', 'Filled in when the video is ready.' ],
      [ 'Claim check', 'Risky lines about health or money are stopped.' ],
      [ 'Autopilot', 'Three levels, from “you lead” to “it runs”.' ],
      [ 'By hand in three taps', 'For when you want to add a sound yourself.' ],
      [ 'All your networks', 'One post, rewritten for each one.' ],
      [ 'Comment to message', 'Someone comments a word and gets what you promised.' ],
      [ 'Profile preview', 'See the grid before the post goes out.' ]
    ]
  ],
  [
    'Show me what works',
    [
      [ 'Profile score', 'Reach, watch time, interaction and rhythm in one number.' ],
      [ 'Weekly summary', 'What went well and one thing to do next.' ],
      [ 'Every post explained', 'Next to your own average, never someone else’s.' ],
      [ 'What works for you', 'First lines, lengths and topics, ranked.' ],
      [ 'Profile check', 'What stops people from following, with a fix.' ],
      [ 'Goal and streak', 'Weekly, with a pause for holidays.' ]
    ]
  ],
  [
    'Run my clients’ accounts',
    [
      [ 'A profile for each brand', 'Separate tone, calendar and results.' ],
      [ 'One shared calendar', 'Everything that waits, in one place.' ],
      [ 'Approval from a link', 'The client needs no account.' ],
      [ 'Reports', 'One page a month, sent by itself.' ],
      [ 'Team roles', 'Some write drafts, one person approves.' ],
      [ 'Import a spreadsheet', 'Up to 100 posts at once.' ]
    ]
  ]
];
