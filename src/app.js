
    (function () {
      const localFile=!/^https?:$/.test(location.protocol);
      const gift=document.querySelector('meta[name=gift]');
      const includedCard=gift.content;gift.content='';
      const originalDocument='<!DOCTYPE html>\n'+document.documentElement.outerHTML;
      // =========================================================
      // 1. EIGHT LUXURY STATIONERY ROLES + FOIL COLORS & QUOTES
      // =========================================================
      const ROLES = {
        crush: {
          key: 'crush',
          icon: '💘',
          toLabel: 'To: My Crush',
          name: 'Crush Edition',
          subtitle: 'Flirty, teasing & low-key chaotic',
          themeClass: 'card-theme-crush',
          foilColors: ['#e7a6b6', '#f4ccd6', '#c97b91'],
          dark: false,
          defaultSign: 'Your secret admirer (maybe)',
          confettiColors: ['#ec4899', '#f472b6', '#fbcfe8', '#d4a24c'],
          templates: [
            { emojis: ['🪧', '🚪', '🤫', '❤️', '🎄'], message: "To me, you are perfect...ly distracting. Don't tell anyone I sent you something nice.", ref: "🎬 Love Actually" },
            { emojis: ['🌿', '👀', '😳', '👉', '👈', '🎄'], message: "Accidentally stood under the mistletoe thinking of you. Just kidding... unless?", ref: "" },
            { emojis: ['🎅', '📋', '📝', '✨', '👉', '🫵'], message: "All I asked Santa for this year was your number... wait, I already have it. Coffee soon?", ref: "" },
            { emojis: ['💅', '🎀', '🎁', '🚫', '👑'], message: "You go, Glen Coco! Four candy canes for you, none for anyone else — you're clearly my favorite.", ref: "🎬 Mean Girls" },
            { emojis: ['❄️', '🔥', '☕', '😏', '🎄'], message: "Baby it's cold outside, which is a statistically great excuse for us to hang out.", ref: "" },
            { emojis: ['🌌', '⚔️', '💘', '😎', '✨'], message: "Trying to play it cool like Han Solo, so pretend I didn't smile typing this. Merry Christmas!", ref: "🎬 Star Wars" }
          ]
        },
        bestie: {
          key: 'bestie',
          icon: '🤡',
          toLabel: 'To: My Bestie',
          name: 'Bestie Edition',
          subtitle: 'Broke, sarcastic & unhinged roasts',
          themeClass: 'card-theme-bestie',
          foilColors: ['#d7b060', '#f1d898', '#b88a36'],
          dark: false,
          defaultSign: 'Your favorite menace',
          confettiColors: ['#c62828', '#d4a24c', '#fbf7ef', '#2e7d32'],
          templates: [
            { emojis: ['🔫', '😈', '🎄', '💰', '😂'], message: "Merry Christmas, ya filthy animal. (And a Happy New Year to my favorite partner in crime.)", ref: "🎬 Home Alone" },
            { emojis: ['💸', '🔥', '🎁', '😭', '❤️', '🎄'], message: "I'm broke, so this link IS your Christmas gift. Merry Christmas!", ref: "" },
            { emojis: ['🏢', '💥', '🔫', '🎅', '🤝'], message: "Yippee-ki-yay, Merry Christmas! Yes, Die Hard is a Christmas movie, and yes, you're my ride-or-die.", ref: "🎬 Die Hard" },
            { emojis: ['🎅', '📋', '❌', '😈', '👉', '❤️', '🎄'], message: "You're definitely on the naughty list, but you're still my favorite idiot. Merry Christmas!", ref: "" },
            { emojis: ['💍', '🌋', '🧙', '🤝', '🍷'], message: "I can't carry your holiday stress for you, but I can carry you. (And the wine.)", ref: "🎬 Lord of the Rings" },
            { emojis: ['🧠', '📉', '🤡', '🤝', '🤡', '🎄'], message: "Two brain cells, zero regrets. Thanks for surviving another year with me!", ref: "" },
            { emojis: ['🗑️', '🔥', '2️⃣', '0️⃣', '2️⃣', '6️⃣', '🥂', '🚀'], message: "2026 was a dumpster fire, but we made it. Cheers to 2027!", ref: "" },
            { emojis: ['🧝', '😱', '📢', '🎅', '❤️'], message: "SANTA!! I KNOW HIM!! — basically me bragging about having you as a friend.", ref: "🎬 Elf" }
          ]
        },
        lover: {
          key: 'lover',
          icon: '❤️‍🔥',
          toLabel: 'To: My Love',
          name: 'Lover Edition',
          subtitle: 'Cheeky, cozy & midnight velvet vibes',
          themeClass: 'card-theme-lover',
          foilColors: ['#d9b468', '#f5dfa6', '#aa7f32'],
          dark: true,
          defaultSign: 'Yours forever (no refunds)',
          confettiColors: ['#d4a24c', '#b91c1c', '#fde68a', '#fda4af'],
          templates: [
            { emojis: ['🎁', '🎀', '🔥', '😏', '🌙', '❤️'], message: "Spoiler alert: you're the only gift I'm excited to unwrap tonight. Merry Christmas, babe.", ref: "" },
            { emojis: ['🌌', '❤️', '😎', '✨', '🎄'], message: "Me: 'I love you.' You: 'I know.' Still obsessed with you every single holiday.", ref: "🎬 Star Wars" },
            { emojis: ['🛏️', '🥶', '🦶', '❤️', '😂', '🎄'], message: "Merry Christmas to the love of my life — even when you put your freezing cold feet on me.", ref: "" },
            { emojis: ['💚', '🏔️', '📈', '❤️', '🔥'], message: "My Grinch heart grew three sizes the day I met you. Now pass the wine.", ref: "🎬 The Grinch" },
            { emojis: ['🍷', '🛋️', '📺', '🫶', '🔒'], message: "My favorite holiday tradition is doing absolutely nothing on the couch with you.", ref: "" },
            { emojis: ['🚗', '⚡', '🕰️', '❤️', '2️⃣', '0️⃣', '2️⃣', '7️⃣'], message: "Where we're going in 2027, we don't need luck — I already hit the jackpot with you.", ref: "🎬 Back to the Future" }
          ]
        },
        mom: {
          key: 'mom',
          icon: '💐',
          toLabel: 'To: Mom',
          name: 'Mom Edition',
          subtitle: 'Warm chaos & real Santa energy',
          themeClass: 'card-theme-mom',
          foilColors: ['#df9f74', '#f4cfb3', '#b87248'],
          dark: false,
          defaultSign: 'Your favorite child',
          confettiColors: ['#d97706', '#f59e0b', '#fb7185', '#fef3c7'],
          templates: [
            { emojis: ['🎅', '🤫', '👑', '💐', '❤️', '🎄'], message: "Let's be honest Mom — you've been the real Santa in this house the entire time. Love you!", ref: "" },
            { emojis: ['📱', '📞', '😅', '❤️', '💐', '🎄'], message: "Merry Christmas Mom! Yes I'm eating enough, yes I'm wearing a jacket, and yes I'll call more in 2027.", ref: "" },
            { emojis: ['🏠', '✈️', '😱', '❤️', '🎄'], message: "Thanks for never accidentally leaving me Home Alone at Christmas. You're the best, Mom!", ref: "🎬 Home Alone" },
            { emojis: ['🍪', '🥧', '👩‍🍳', '🏆', '❤️'], message: "All I want for Christmas is your cooking and zero questions about my laundry pile.", ref: "" },
            { emojis: ['🧥', '❄️', '🗣️', '❤️', '😂'], message: "I put on a sweater before sending this just so you'd be proud of me. Merry Christmas Mom!", ref: "" },
            { emojis: ['👑', '💐', '✨', '🫶', '🎄'], message: "If being the best mom were an Olympic sport, you'd have 20 gold medals. Love you tons!", ref: "" }
          ]
        },
        dad: {
          key: 'dad',
          icon: '🛋️',
          toLabel: 'To: Dad',
          name: 'Dad Edition',
          subtitle: 'Thermostat patrol & classic quotes',
          themeClass: 'card-theme-dad',
          foilColors: ['#d2ae66', '#edd498', '#a68036'],
          dark: true,
          defaultSign: 'Your favorite kid (obviously)',
          confettiColors: ['#d4a24c', '#60a5fa', '#fbf7ef', '#c62828'],
          templates: [
            { emojis: ['🌡️', '🚫', '👆', '👀', '🎅', '😂'], message: "Merry Christmas Dad! I promise not to touch the thermostat this holiday.", ref: "" },
            { emojis: ['📺', '🛋️', '😴', '👀', '🗣️', '🎄'], message: "May your Christmas nap on the couch be legendary (and yes, we know you were 'just resting your eyes').", ref: "" },
            { emojis: ['🌌', '⚔️', '👨', '❤️', '🎄'], message: "'No, I am your father' — still the best plot twist, still the best Dad. Merry Christmas!", ref: "🎬 Star Wars" },
            { emojis: ['🏢', '💥', '🔫', '🎅', '🍿'], message: "Merry Christmas Dad! Officially agreeing with you that Die Hard is the greatest Christmas movie ever made.", ref: "🎬 Die Hard" },
            { emojis: ['🧦', '🛠️', '🎁', '😁', '❤️'], message: "Hope you get socks, snacks, and zero assembly-required gifts this year, Dad!", ref: "" },
            { emojis: ['🤵', '🌹', '🥃', '🤝', '🎄'], message: "To the Godfather of bad dad jokes — Merry Christmas, wouldn't trade you for anything.", ref: "🎬 The Godfather" }
          ]
        },
        sibling: {
          key: 'sibling',
          icon: '😈',
          toLabel: 'To: My Sibling',
          name: 'Sibling Edition',
          subtitle: 'Favorite-child rivalry & zero mercy',
          themeClass: 'card-theme-sibling',
          foilColors: ['#c2b4cf', '#e5ddf0', '#9683aa'],
          dark: false,
          defaultSign: "Mom & Dad's actual favorite",
          confettiColors: ['#9333ea', '#c084fc', '#d4a24c', '#f472b6'],
          templates: [
            { emojis: ['👑', '🥇', '😈', '🤫', '🎄'], message: "Merry Christmas! Just a friendly reminder that I am still Mom and Dad's favorite child.", ref: "" },
            { emojis: ['🔫', '😈', '🎄', '🏠', '😂'], message: "Merry Christmas, ya filthy animal. Give me back my hoodie before New Year's.", ref: "🎬 Home Alone" },
            { emojis: ['🎁', '💸', '📉', '😂', '🤝'], message: "I almost bought you a great gift, then I remembered everything you did to me in 2014. Merry Christmas!", ref: "" },
            { emojis: ['💅', '🎀', '🎁', '🚫', '😈'], message: "Four gifts for me, none for Gretchen Wieners — jk, I actually got you something decent this year.", ref: "🎬 Mean Girls" },
            { emojis: ['🏠', '👨‍👩‍👧‍👦', '👀', '🤝', '🍷'], message: "Let's form an alliance at Christmas dinner so we both survive the relatives' questions.", ref: "" },
            { emojis: ['🤡', '🧬', '🤝', '❤️', '🎄'], message: "We're stuck sharing the same DNA forever, so I guess we might as well have a Merry Christmas.", ref: "" }
          ]
        },
        coworker: {
          key: 'coworker',
          icon: '💼',
          toLabel: 'To: My Work Bestie',
          name: 'Coworker Edition',
          subtitle: 'Out-of-office energy & Slack survival',
          themeClass: 'card-theme-coworker',
          foilColors: ['#c8cdd4', '#eaedf0', '#98a0aa'],
          dark: true,
          defaultSign: 'Your work survival buddy',
          confettiColors: ['#f2cb7c', '#94a3b8', '#fbf7ef', '#c62828'],
          templates: [
            { emojis: ['🚫', '📧', '🚫', '💼', '🍷', '😴', '🎄'], message: "Ignore the boss, mute Slack, drink wine, and don't wake up until January.", ref: "" },
            { emojis: ['📧', '💀', '👀', '🙈', '🥂'], message: "Per my last email: I am emotionally unavailable until January 5th. Merry Christmas!", ref: "" },
            { emojis: ['💻', '🔒', '🏃', '💨', '🍻', '🎄'], message: "Shut the laptop and run. Everything left in Q4 is officially a 2027 problem now.", ref: "" },
            { emojis: ['💍', '🌋', '🧙', '💻', '🤝'], message: "Surviving this year's meetings with you felt like walking into Mordor. Cheers to surviving!", ref: "🎬 Lord of the Rings" },
            { emojis: ['☕', '➡️', '🍷', '🕛', '🎄'], message: "Thanks for keeping me sane all year — switching from coffee to wine at noon is legally encouraged today.", ref: "" },
            { emojis: ['📅', '🗑️', '🛋️', '🍕', '✨'], message: "Let's circle back to pretending to be productive sometime in mid-2027. Happy Holidays!", ref: "" }
          ]
        },
        family: {
          key: 'family',
          icon: '🏠',
          toLabel: 'To: The Family',
          name: 'Relatives Edition',
          subtitle: 'Dinner-table diplomacy & pie peace',
          themeClass: 'card-theme-family',
          foilColors: ['#cfa961', '#ecd396', '#a47e37'],
          dark: false,
          defaultSign: 'Your favorite relative',
          confettiColors: ['#1e6b43', '#d4a24c', '#c62828', '#e4efe2'],
          templates: [
            { emojis: ['🤵', '🌹', '🎁', '🤫', '🤝'], message: "I'm gonna make you a Christmas wish you can't refuse. Family first, always.", ref: "🎬 The Godfather" },
            { emojis: ['🏠', '👨‍👩‍👧‍👦', '❓', '💍', '❓', '🍷', '🏃'], message: "Good luck surviving the 'are you still single?' questions at Christmas dinner!", ref: "" },
            { emojis: ['🍪', '🍗', '🍷', '📈', '👖', '💥', '🎄'], message: "May your cookies be warm and your stretchy pants survive the family feast.", ref: "" },
            { emojis: ['🎁', '👀', '🤥', '😁', '🎄'], message: "Practice your 'omg I love it!' face before opening the mystery sweaters this year.", ref: "" },
            { emojis: ['🗣️', '🚫', '🥧', '🍷', '😌', '🎄'], message: "Wishing us zero dinner-table debates, unlimited pie, and maximum cozy naps.", ref: "" }
          ]
        }
      };

      const specialRecipients={
        santa:['🎅','Santa Claus','To: Santa Claus','A wish from the North Pole postbag','A believer in Christmas magic','mom','#ae3529',4],
        self:['✨','Myself','To: Myself','A quiet wish for yourself','From me, with love','mom','#83623c',5],
        galpal:['💕','Gal Pal','To: My Gal Pal','Warm wishes for a close friend','Your forever gal pal','bestie','#a04762',0],
        child:['🧸','Child','To: My Little Star','Christmas wonder for a child','With all my love','mom','#397868',2]
      };
      for(const [key,[icon,name,toLabel,subtitle,defaultSign,base]] of Object.entries(specialRecipients)){
        ROLES[key]={...ROLES[base],key,icon,name,toLabel,subtitle,defaultSign,templates:[]};
      }
      const ROLE_KEYS = ['crush', 'bestie', 'lover', 'coworker', 'mom', 'dad', 'sibling', 'family','santa','self','galpal','child'];

      const INSIDE_JOKE_PALETTE = [
        '🎄', '🎅', '🎁', '❄️', '☃️', '🦌', '✨', '🥂',
        '🍷', '🍻', '☕', '🍪', '🍕', '🍗', '🥧', '💸',
        '🔥', '🗑️', '🤡', '😈', '💀', '😭', '😂', '❤️',
        '💘', '❤️‍🔥', '🫶', '😏', '💐', '🛋️', '🌡️', '📺',
        '🏠', '👨‍👩‍👧‍👦', '🧠', '📉', '📈', '🚀', '🚫', '💼',
        '📧', '😴', '👖', '💥', '💍', '❓', '🏃', '👑',
        '🤝', '👀', '🎉', '🎬', '🔫', '🪧', '🚪', '🧝',
        '🧙', '🌋', '🤵', '🌹', '🌌', '⚔️', '💅', '🎀'
      ];

      const KEYWORD_MAP = [
        [/mom|mother|cook|sweater|laundry/i, '💐'],
        [/dad|father|thermostat|grill|nap/i, '🛋️'],
        [/sibling|brother|sister|hoodie/i, '😈'],
        [/broke|poor|money|dollar|bank|budget/i, '💸'],
        [/fire|burn|dumpster|hot|chaos/i, '🔥'],
        [/gift|present|box|unwrap/i, '🎁'],
        [/santa|claus/i, '🎅'],
        [/boss|work|job|office|slack|meeting/i, '💼'],
        [/email|mail|inbox|reply/i, '📧'],
        [/ignore|no|zero|stop|forget|skip|muted/i, '🚫'],
        [/wine|drink|drunk|champagne|cheers/i, '🍷'],
        [/coffee|latte|caffeine/i, '☕'],
        [/sleep|bed|wake|tired/i, '😴'],
        [/cookie|cake|pie|dessert/i, '🍪'],
        [/eat|food|dinner|feast|pizza/i, '🍗'],
        [/pants|diet|gym/i, '👖'],
        [/single|ring|marry|crush|mistletoe/i, '💘'],
        [/family|relatives|home|house/i, '🏠'],
        [/clown|idiot|fool/i, '🤡'],
        [/love|heart|bestie|friend|favorite|babe/i, '❤️'],
        [/snow|cold|winter|cozy|warm/i, '❄️'],
        [/2026|2027|new year/i, '🥂'],
        [/christmas|xmas|holiday|tree/i, '🎄']
      ];

      // =========================================================
      // 2. APP STATE
      // =========================================================
      let boxSession;
      /* @embed card-color.js */
      const state = {
        role: 'mom',
         flight:null,
        templateIdx: 0,
        emojis: [...ROLES.mom.templates[0].emojis],
        message: ROLES.mom.templates[0].message,
        ref: ROLES.mom.templates[0].ref || '',
        sender: ROLES.mom.defaultSign,
        activeSlotIndex: null,
        cameFromBuilder: false,
        unwrapData: null,
        lastGuess: '',
        lastScore: null
      };

      // =========================================================
      // 3. DOM REFERENCES
      // =========================================================
      const screenHero = document.getElementById('screen-hero');
      const screenResult = document.getElementById('screen-result');
      const screenBuilder = document.getElementById('screen-builder');
      const screenUnwrap = document.getElementById('screen-unwrap');
      const toastEl = document.getElementById('toast');

      const unboxOverlay = document.getElementById('unbox-overlay');
      const unboxSlotEmoji = document.getElementById('unbox-slot-emoji');
      const unboxSlotLabel = document.getElementById('unbox-slot-label');

      const heroBoxIcon = document.getElementById('hero-box-icon');
      const heroEmojiDisplay = document.getElementById('hero-emoji-display');
      const heroHintDisplay = document.getElementById('hero-hint-display');
      const btnStart = document.getElementById('btn-start');

      const btnResultHome = document.getElementById('btn-result-home');
      const resultRarityPill = document.getElementById('result-rarity-pill');
      const resultRoleHeading = document.getElementById('result-role-heading');
      const resultRoleSub = document.getElementById('result-role-sub');
      const resultStampIcon = document.getElementById('result-stamp-icon');
      const resultCard = document.getElementById('result-card');
      const resultEmojiDisplay = document.getElementById('result-emoji-display');
      const resultRefBadge = document.getElementById('result-ref-badge');
      const resultMessageDisplay = document.getElementById('result-message-display');
      const resultSignoffDisplay = document.getElementById('result-signoff-display');
      const resultScratchCanvas = document.getElementById('result-scratch-canvas');
      const resultScratchStatus = document.getElementById('result-scratch-status');
      const btnResultPeek = document.getElementById('btn-result-peek');
      const btnResultCopy = document.getElementById('btn-result-copy');
      const btnResultRedraw = document.getElementById('btn-result-redraw');
      const btnResultCustomize = document.getElementById('btn-result-customize');
      const btnResultPreview = document.getElementById('btn-result-preview');

      const btnBackHero = document.getElementById('btn-back-hero');
      const btnDrawBlindbox = document.getElementById('btn-draw-blindbox');
      const btnRandomRoast = document.getElementById('btn-random-roast');
      const templateCounter = document.getElementById('template-counter');
      const roleSelect = document.getElementById('role-bar');
      const builderCard = document.getElementById('builder-card');
      const emojiSlotsEl = document.getElementById('emoji-slots');
      const btnMovieOnly = document.getElementById('btn-movie-only');
      const btnAutoEncode = document.getElementById('btn-auto-encode');
      const pickerPanel = document.getElementById('emoji-picker-panel');
      const pickerLabel = document.getElementById('picker-label');
      const pickerGrid = document.getElementById('picker-grid');
      const btnRemoveSlot = document.getElementById('btn-remove-slot');
      const btnClosePicker = document.getElementById('btn-close-picker');
      const builderRefBadge = document.getElementById('builder-ref-badge');
      const wishInput = document.getElementById('wish-input');
      const senderInput = document.getElementById('sender-input');
      const btnCopyLink = document.getElementById('btn-copy-link');
      const btnPreviewFriend = document.getElementById('btn-preview-friend');

      const unwrapCard = document.getElementById('unwrap-card');
      const unwrapRoleTag = document.getElementById('unwrap-role-tag');
      const unwrapFromBadge = document.getElementById('unwrap-from-badge');
      const unwrapToHeading = document.getElementById('unwrap-to-heading');
      const unwrapStampIcon = document.getElementById('unwrap-stamp-icon');
      const unwrapEmojiDisplay = document.getElementById('unwrap-emoji-display');
      const unwrapGuessWrap = document.getElementById('unwrap-guess-wrap');
      const friendGuessInput = document.getElementById('friend-guess-input');
      const unwrapScratchCanvas = document.getElementById('unwrap-scratch-canvas');
      const unwrapScratchHelper = document.getElementById('unwrap-scratch-helper');
      const btnUnwrapNow = document.getElementById('btn-unwrap-now');
      const unwrapRevealedArea = document.getElementById('unwrap-revealed-area');
      const telepathyBanner = document.getElementById('telepathy-banner');
      const telepathyVerdict = document.getElementById('telepathy-verdict');
      const telepathyScore = document.getElementById('telepathy-score');
      const guessCompareBox = document.getElementById('guess-compare-box');
      const revealedGuessText = document.getElementById('revealed-guess-text');
      const revealedRealText = document.getElementById('revealed-real-text');
      const revealedRefBadge = document.getElementById('revealed-ref-badge');
      const revealedSignoff = document.getElementById('revealed-signoff');
      const btnRoastBack = document.getElementById('btn-roast-back');
      const btnCopyResult = document.getElementById('btn-copy-result');
      const unwrapBackEditWrap = document.getElementById('unwrap-back-edit-wrap');
      const btnBackToBuilder = document.getElementById('btn-back-to-builder');

      // =========================================================
      // 4. SCRATCH-OFF METALLIC FOIL ENGINE (TOUCH + MOUSE)
      // =========================================================
/* @embed card-foil.js */
      let silentOpen=false;const resultScratch = createScratchController(resultScratchCanvas, () => {
        const role = ROLES[state.role] || ROLES.bestie;
        screenResult.classList.remove("locked");resultScratchStatus.textContent = '🎉 Revealed! Ready to send';
        quizLabel(btnResultPeek,'Reveal');
        if (!silentOpen)christmasMusic.openedAfter(celebrateLandedCard(resultCard,screenResult,role.confettiColors));
      });

      const unwrapScratch = createScratchController(unwrapScratchCanvas, () => {
        finishUnwrapReveal();
      });

      // =========================================================
      // 5. UTILITIES
      // =========================================================
      let toastTimer = null;
      function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.remove('opacity-0', 'translate-y-[-8px]');
        toastEl.classList.add('opacity-100', 'translate-y-0');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toastEl.classList.remove('opacity-100', 'translate-y-0');
          toastEl.classList.add('opacity-0', 'translate-y-[-8px]');
        }, 2600);
      }

      let nearbyNotice,nearbyTimer;
      function showNearbyFeedback(trigger,message){
        if(!trigger?.isConnected){showToast(message);return}
        nearbyNotice??=Object.assign(document.createElement('div'),{className:'nearby-feedback'});
        nearbyNotice.setAttribute('role','status');
        (trigger.closest('dialog[open]')||document.body).append(nearbyNotice);
        nearbyNotice.textContent=uiPhrase(message);
        nearbyNotice.hidden=false;
        const r=trigger.getBoundingClientRect(), width=nearbyNotice.offsetWidth, height=nearbyNotice.offsetHeight;
        nearbyNotice.style.left=Math.max(8,Math.min(innerWidth-width-8,r.left+r.width/2-width/2))+'px';
        nearbyNotice.style.top=(r.top>height+14?r.top-height-7:r.bottom+7)+'px';
        clearTimeout(nearbyTimer);nearbyTimer=setTimeout(()=>{nearbyNotice.hidden=true},2300);
      }
      function copyText(text,successMsg,trigger,onCopy){
        const notify=msg=>trigger?showNearbyFeedback(trigger,msg):showToast(msg);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(()=>{onCopy?.();notify(successMsg)}).catch(()=>fallbackCopy(text,successMsg,notify,onCopy));
        } else {
          fallbackCopy(text,successMsg,notify,onCopy);
        }
      }
      function fallbackCopy(text,successMsg,notify=showToast,onCopy){
        const ta=document.createElement('textarea'),focus=document.activeElement;
        ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
        (focus?.closest('dialog[open]')||document.body).appendChild(ta);
        ta.select();
        try { const copied=document.execCommand('copy');if(copied)onCopy?.();notify(copied?successMsg:'Copy failed. Check clipboard access.'); } catch { notify('Copy failed'); }
        ta.remove();focus?.focus?.({preventScroll:true});
      }
      // Stamp and cover have independent shuffle cycles. Draw only for new cards.
      const postmarkCount=18;

      const coverDecks=/* @embed coverDecks */[];
      const coverCount=coverDecks.length;
      const activeCoverIndices=/* @embed activeCoverIndices */[];
      const hiddenDecks=new Set(/* @embed hiddenDecks */[]);
      const isSelectableDeck=id=>!hiddenDecks.has(id);
      function pairedIllustration(index){return coverDecks[index]??null}
      function matchingCover(id,preferred){
        if(pairedIllustration(preferred)===id)return preferred;
        return coverDecks.lastIndexOf(id);
      }
      function stationeryBag(count,choices=null){
        let bag=[];
        return previous=>{
          if(!bag.length){
            bag=choices?choices.slice():Array.from({length:count},(_,i)=>i);
            for(let i=count-1;i>0;i--){
              const j=Math.floor(Math.random()*(i+1));
              [bag[i],bag[j]]=[bag[j],bag[i]];
            }
            // Do not repeat the previous card when crossing a cycle boundary.
            if(bag[count-1]===previous){
              const j=Math.floor(Math.random()*(count-1));
              [bag[count-1],bag[j]]=[bag[j],bag[count-1]];
            }
          }
          return bag.pop();
        };
      }
      const nextPostmark=stationeryBag(postmarkCount);
      const nextCover=stationeryBag(activeCoverIndices.length,activeCoverIndices);
      const coverInks=/* @embed coverInks */[];
      let lastPrint;
      function setPostmark(index){
        state.postmark=index;
        document.body.dataset.postmark=String(index);
      }
      function setCoverIndex(index){
        state.coverIndex=index;
        document.body.dataset.coverIndex=String(index);
      }
      // Each new card gets an independent roll. A solid cover saves the next print for later.
      function drawStationery(roll=Math.random()){
        state.classic=roll>=.40;
        state.classicColor=null;
        setPostmark(nextPostmark(state.postmark));
        if(!state.classic){
          // All recipients share a single bag. The envelope takes the ink
          // of the selected print, so a yellow envelope needs no colour filter.
          lastPrint=nextCover(lastPrint??state.coverIndex);
          setCoverIndex(lastPrint);
        }
      }
      // The opening screen is not a card. Leave both collections full.
      setPostmark(Math.floor(Math.random()*postmarkCount));
      setCoverIndex(activeCoverIndices[Math.floor(Math.random()*activeCoverIndices.length)]);

      // These numbered texts are frozen. Do not reorder or edit share-presets-v1.json:
      // future copy revisions can add a separate dictionary without breaking old links.
      const sharePresets=/* @embed sharePresets */[];
      const sharePresetIds=new Map(sharePresets.map((message,id)=>[message,id]));
/* @embed card-packing.js */
      // Classic cards can carry their drawn ink. Never accept arbitrary CSS from a link.
      const classicInk=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?value:null;
      // Bits 7–8 keep the original openings. Bit 12 adds the sleigh without changing
      // the fold (9), occasion (10–11) or previously shared cards. The optional
      // final colour is omitted when the card still uses the role's default.
      /* @embed optional-clue.js */
      const shareOpenings=['envelope','shuffle','ring','direct','sleigh'];
      const flightCities=/* @embed flightCities */[];
      const flightPlaces=new Map(flightCities.map(c=>[c[0],c]));
      const flightIcons=['💌','🤗','🎄','🎁','❤️','⭐','❄️','🦌'];
      function cleanFlight(value){
        if(!Array.isArray(value)||value.length!==3||value[0]===value[1]||!flightPlaces.has(value[0])||!flightPlaces.has(value[1])||!Number.isInteger(value[2])||value[2]<0||value[2]>=flightIcons.length)return null;
        return [...value];
      }
      function reverseFlight(value){return cleanFlight(value)?[value[1],value[0],value[2]]:null;}


      // Existing flags (0–9) and field order stay unchanged for ordinary Christmas cards.
      const cardOccasions=['','thanks','new-year'];
      const normalizeOccasion=value=>cardOccasions.includes(value)?value:'';
      function occasionWords(occasion){
        if(occasion==='thanks')return {title:'Thank You',date:'HOLIDAY THANKS',stamp:'THANKS'};
        if(occasion==='new-year')return {title:'Happy New Year',date:'NORTH POLE · 01 JAN · EXPRESS',stamp:'01 JAN'};
        return {title:'Merry Christmas',date:'NOEL  /  25 DEC',stamp:'DEC 25'};
      }
      function paintOccasion(card,occasion){
        const selected=normalizeOccasion(occasion), words=occasionWords(selected);
        if(selected)card.setAttribute('data-occasion',selected);
        else card.removeAttribute('data-occasion');
        const set=(selector,value)=>{const node=card.querySelector(selector);if(node)node.textContent=value};
        set('.post-greeting',words.title);
        set('.post-date',words.date);
        set('.postage-stamp span:last-child',words.stamp);
      }

      function cleanArtColor(value){
        return Array.isArray(value)&&value.length===2&&Number.isInteger(value[0])&&value[0]>=0&&value[0]<=180&&Number.isInteger(value[1])&&Math.abs(value[1])<=100&&!(value[0]===100&&value[1]===0)?[...value]:null;
      }
      function compactCard(obj){
        const flags=(obj.wide===true?1:0)|(obj.auto===true?2:0)|(obj.scratch===true?4:0)
          |(obj.classic===true?8:0)|(obj.voice===true?16:0)|(typeof obj.wide==='boolean'?32:0)
          |(obj.cardStyle==='editorial'?64:0)|(obj.opening==='sleigh'?4096:Math.max(0,shareOpenings.indexOf(obj.opening))<<7)|(obj.foldFormat==='portrait'?512:0)|(cardOccasions.indexOf(normalizeOccasion(obj.occasion))<<10);
        const role=Math.max(0,ROLE_KEYS.indexOf(obj.k));
        const signed=typeof obj.f==='string'&&obj.f!==ROLES[ROLE_KEYS[role]]?.defaultSign?obj.f:'';
        const fields=[2,role,flags,obj.deck??null,obj.postmark??0,obj.coverIndex??0,obj.e,obj.m,
          obj.to||'',signed,obj.r||'',obj.v||0,obj.rich||null,obj.classic===true?classicInk(obj.classicColor):null,cleanCardClue(obj.clue),cleanFlight(obj.flight)];
        if(cleanArtColor(obj.artColor)||cleanArtColor(obj.coverColor))fields.push([cleanArtColor(obj.artColor),cleanArtColor(obj.coverColor)]);
        while(fields.length>8&&['',0,null].includes(fields.at(-1)))fields.pop();
        return fields;
      }
      function expandCard(fields){
        if(![2,3].includes(fields[0])||fields.length<8||fields.length>17)return null;
        const [,role,flags,deck,postmark,coverIndex,e,m,to,f,r,v,rich,classicColor,clue,flight,colors]=fields;
        if(!Number.isInteger(role)||!Number.isInteger(flags)||flags<0||flags>7167||(flags&3072)===3072||((flags&4096)&&(flags&384)))return null;
        return {k:ROLE_KEYS[role],wide:flags&32?!!(flags&1):undefined,auto:!!(flags&2),scratch:!!(flags&4),
          classic:!!(flags&8),voice:!!(flags&16),cardStyle:flags&64?'editorial':undefined,
          deck,postmark,coverIndex,e,artColor:cleanArtColor(colors?.[0]),coverColor:cleanArtColor(colors?.[1]),m:fields[0]===3?(Number.isInteger(m)&&m>=0?sharePresets[m]:undefined):m,
          to,f,r,v:v??0,rich:rich??undefined,classicColor,clue,flight:cleanFlight(flight),opening:flags&4096?'sleigh':shareOpenings[(flags>>7)&3],...((flags&512)?{foldFormat:'portrait'}:{}),...((flags>>10)&3?{occasion:cardOccasions[(flags>>10)&3]}:{})};
      }
      function encodePayload(obj) {
        const encoder=new TextEncoder(),fields=compactCard(obj);
        let bytes=encoder.encode(JSON.stringify(fields));
        const preset=sharePresetIds.get(obj.m);
        if(preset!==undefined){
          const indexed=fields.slice();indexed[0]=3;indexed[7]=preset;
          const candidate=encoder.encode(JSON.stringify(indexed));
          if(candidate.length<bytes.length)bytes=candidate;
        }
        if(bytes.length<=maxPackedCardBytes){
          const packed=packShareCard(bytes);
          if(packed.length<bytes.length)bytes=packed;
        }
        let binary = '';
        bytes.forEach((b) => { binary += String.fromCharCode(b); });
        return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      }

      // A friend card may omit its written wish, but not both the wish and
      // its emoji. Keep existing nonempty messages and legacy links intact.
      function validMessageEmoji(value){
        return typeof value==='string'&&value.length<=90&&/^[\p{Emoji}\p{Emoji_Component}\p{M}\u200d\uFE0F]+$/u.test(value)&&/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Presentation}\u20e3]/u.test(value);
      }
      function decodePayload(str,fromCardFile=false) {
        try {
          if(typeof str!=='string'||(!fromCardFile&&str.length>60000))return null;
          let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
          while (b64.length % 4) b64 += '=';
          const binary = atob(b64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          const raw = JSON.parse(new TextDecoder().decode(bytes[0]===1?unpackShareCard(bytes):bytes));
          const parsed=Array.isArray(raw)?expandCard(raw):raw;
          if(!parsed||!Array.isArray(parsed.e)||parsed.e.length>MAX_CARD_EMOJI||parsed.e.some(e=>typeof e!=='string'||e.length>90)||
             typeof parsed.m!=='string'||(!parsed.m.trim()&&(!parsed.e.length||!parsed.e.every(validMessageEmoji))))return null;
          const k=ROLE_KEYS.includes(parsed.k)?parsed.k:'bestie';
          const field=(key,limit)=>typeof parsed[key]==='string'?parsed[key].slice(0,limit):'';
          const checkedIndex=(value,count)=>Number.isInteger(value)&&value>=0&&value<count?value:0;
          const postmark=checkedIndex(parsed.postmark,postmarkCount);
          const coverIndex=checkedIndex(parsed.coverIndex,coverCount);
          const {occasion,...safeCard}=parsed;
          const selected=normalizeOccasion(occasion);
          return {...safeCard,m:parsed.m.trim()?parsed.m:'',...(selected?{occasion:selected}:{}),k,postmark,coverIndex,artColor:cleanArtColor(parsed.artColor),coverColor:cleanArtColor(parsed.coverColor),flight:cleanFlight(parsed.flight),clue:parsed.e.length?cleanCardClue(parsed.clue):null,opening:shareOpenings.includes(parsed.opening)?parsed.opening:'envelope',
            classicColor:parsed.classic===true?classicInk(parsed.classicColor):null,to:field('to',56),f:field('f',64)||ROLES[k].defaultSign,r:field('r',100)};
        } catch (e) {
          return null;
        }
      }

const segmenter=Intl.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
function graphemes(str){
 if(segmenter)return Array.from(segmenter.segment(str),s=>s.segment);
 return str.match(/\p{Regional_Indicator}{2}|.(?:[\p{M}\p{Emoji_Modifier}]|\u200d.)*/gsu)||[];
}
/* @embed wish-emoji.js */
      function textToEmojis(text) {
        const found = [];
        const clean = text.trim();
        if (!clean) return ['🎄', '😈', '🎁', '❤️'];
        for (const [regex, emoji] of KEYWORD_MAP) {
          if (regex.test(clean) && !found.includes(emoji)) found.push(emoji);
          if (found.length >= 7) break;
        }
        if (found.length < 3) {
          for (const f of ['🎄', '😈', '🎁', '✨', '❤️']) {
            if (!found.includes(f)) found.push(f);
            if (found.length >= 4) break;
          }
        }
        return found;
      }

      function computeTelepathy(guess, actual) {
        const stop = new Set(['the', 'and', 'for', 'you', 'your', 'are', 'this', 'that', 'with', 'have', 'merry', 'christmas', 'happy', 'holidays', 'to', 'a', 'an', 'is', 'in', 'of', 'my', 'me', 'i']);
        const tokenize = (s) => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => w.length > 1 && !stop.has(w));
        const gWords = new Set(tokenize(guess));
        const aWords = new Set(tokenize(actual));
        if (gWords.size === 0 || aWords.size === 0) return { score: 37, verdict: 'Pure Chaotic Vibes 🤡' };
        let hits = 0;
        gWords.forEach((w) => {
          if (aWords.has(w)) hits++;
          else {
            for (const aw of aWords) {
              if (aw.startsWith(w.slice(0, 4)) || w.startsWith(aw.slice(0, 4))) { hits += 0.6; break; }
            }
          }
        });
        const score = Math.min(99, Math.max(18, Math.round(22 + (hits / Math.min(Math.max(aWords.size, 1), 4)) * 75)));
        if (score >= 78) return { score, verdict: 'Telepathic Soulmates 🧠✨' };
        if (score >= 52) return { score, verdict: 'Close Enough, Real Connection 😈' };
        return { score, verdict: 'Zero Clue, Pure Vibes 💀' };
      }

      const ALL_THEME_CLASSES = Object.values(ROLES).map((r) => r.themeClass);
      function applyCardTheme(el, roleKey) {
        const role = ROLES[roleKey] || ROLES.bestie;
        el.classList.remove(...ALL_THEME_CLASSES);
        el.classList.add(role.themeClass);
      }

      // =========================================================
      // 6. BLIND BOX UNBOXING
      // =========================================================
      let unboxTimer = null;
      let isUnboxing = false;

      function hideToast() {
        clearTimeout(toastTimer);
        toastEl.classList.remove('opacity-100', 'translate-y-0');
        toastEl.classList.add('opacity-0', 'translate-y-[-8px]');
      }

const deckNames=/* @embed deckNames */[];
const isTrio=id=>id>=23&&id<=25;
const isSquarePrint=id=>id>=26;
const centeredArt=id=>id===7||isTrio(id)||isSquarePrint(id);
let design=7;
function printableDesign(id,legacyStyle){
 if(legacyStyle==='panoramic-snow'||legacyStyle==='panoramic-night')return 7;
 if(!Number.isInteger(id))return 7;
 if(id>=15&&id<=22)return id-8;
 return id>=1&&!!deckNames[id]?id:7;
}
let applied=null,draft=null,drag=null;
// Left edge of each subject, including a little breathing room for the fold.
const artStarts=[0,.50,.485,.32,.315,.38,.42,0,.435,.40,.39,.39,.44,.41,.285];
const titleWidths=[0,42,39,30,27,32,35,32,37,35,34,34,37,35,23];
const layers=[...document.querySelectorAll('.village')];
function updateArtwork(){
 stopPencilPreview?.();
 const print=!applied;
 const src=applied?.src;
 const body=document.body;
 body.dataset.deck=design;
 body.dataset.front=print?'print':'simple';
 body.classList.toggle('animalCard',print&&design>=7);
 body.classList.toggle('singleArt',print&&centeredArt(design));
 body.classList.toggle('newTrio',print&&isTrio(design));
 body.classList.toggle('squarePrint',print&&isSquarePrint(design));
 body.classList.toggle('customPhoto',!!applied);
 body.style.setProperty('--art-size',(print?100/(1-(artStarts[design]||0)):100)+'%');
 body.style.setProperty('--title-width',(titleWidths[design]||37)+'cqw');
 for(const v of layers)v.style.backgroundImage=src?'url("'+src+'")':'';
 fitVisibleText();
}
function setDesign(index){
 design=printableDesign(index);
 updateArtwork();
 lift();
}
// Centered nowrap content can spill left without increasing scrollWidth.
function tapeInset(style){
 return Math.max(parseFloat(style.paddingLeft)||0,parseFloat(style.paddingRight)||0)+3;
}
function layoutEmojiRows(icons){
 const split=icons.length>8?Math.ceil(icons.length/2):icons.length;
 return [icons.slice(0,split),icons.slice(split)].filter(row=>row.length).map(row=>row.join(' ')).join('\n');
}
function fitEmojiLine(node){
 if(!node?.clientWidth||!node.textContent.trim())return;
 if(!node.isContentEditable){
  const icons=graphemes(node.textContent).filter(ch=>ch.trim());
  const rows=layoutEmojiRows(icons);
  if(rows!==node.textContent)node.textContent=rows;
 }
 const oldTransform=node.style.transform;
 node.style.removeProperty('font-size');
 node.style.transform='none';
 const range=document.createRange();
 range.selectNodeContents(node);
 try{
  for(let step=0;step<9;step++){
   const style=getComputedStyle(node);
   const inset=tapeInset(style);
   const box=node.getBoundingClientRect(),ink=range.getBoundingClientRect();
   const available=box.width-2*inset,used=ink.width,size=parseFloat(style.fontSize);
   if(available<=0||!used||!size)break;
   const lineHeight=parseFloat(style.lineHeight)||size*1.3;
   const tooTall=node.isContentEditable&&ink.height>lineHeight*1.8+size;
   if(!tooTall&&ink.left>=box.left+inset-.25&&ink.right<=box.right-inset+.25)break;
   node.style.fontSize=(size*Math.min(.96,available/used*.965))+'px';
  }
 }finally{node.style.transform=oldTransform}
}
// Fit the writing itself, not the paper or artwork. Once the minimum is
// reached, the note can grow vertically instead of cropping words.
function fitGreetingMessage(message,frameWidth,landscape){
 if(!message)return;
 message.style.removeProperty('font-size');
 if(!message.clientWidth||!frameWidth||!message.textContent.trim())return;
 const base=parseFloat(getComputedStyle(message).fontSize);
 if(!base)return;
 const target=landscape?Math.min(frameWidth*.36,message.clientWidth*.82):frameWidth*.33;
 const min=Math.min(base,landscape?Math.max(13,base*.86):Math.max(15,base*.86));
 const max=Math.max(base,Math.min(base*1.2,landscape?29:26));
 let low=min,high=max;
 for(let step=0;step<7;step++){
  const mid=(low+high)/2;
  message.style.fontSize=mid+'px';
  if(message.getBoundingClientRect().height<=target+.5)low=mid;
  else high=mid;
 }
 // Rounding down preserves the constraint at fractional CSS widths.
 message.style.fontSize=Math.max(min,Math.floor(low*10)/10)+'px';
}
function fitText(card){
 if(!card.clientWidth)return;
 const name=card.querySelector('.post-name'),emojis=card.querySelector('.post-emoji');
 card.classList.remove('long-note');
 const message=card.querySelector('.post-message');
 message?.style.removeProperty('font-size');
 const print=!wide&&document.body.dataset.front==='print';
 const frame=card.querySelector('.post-frame'),stamp=card.querySelector('.postage-stamp');
 name.style.removeProperty('font-size');
 const baseSize=parseFloat(getComputedStyle(name).fontSize);
 const maxH=print&&centeredArt(design)?frame.clientWidth*.242:print?(stamp.offsetHeight?stamp.getBoundingClientRect().top:frame.getBoundingClientRect().top+frame.clientWidth*.625)-name.getBoundingClientRect().top-frame.clientWidth*.021:baseSize*2.5;
 let size=baseSize;
 for(let n=0;n<13 && size>baseSize*.31 && (name.offsetHeight>maxH+1||name.scrollWidth>name.clientWidth+1);n++){
   size*=.91;
   name.style.fontSize=size+'px';
 }
 if(wide&&!card.classList.contains('asking')&&frame.clientHeight>frame.clientWidth*.89){
   card.classList.add('long-note');
 }
 fitGreetingMessage(message,frame.clientWidth,wide);
 fitEmojiLine(emojis);
 if(wide&&(isTrio(design)||isSquarePrint(design))){
  const illustration=card.querySelector('.village');
  const maxScale=isSquarePrint(design)?1.02:design===24?1.035:1.065;
  const fit=illustration.clientHeight*(isSquarePrint(design)?1:687/763)/Math.max(1,illustration.clientWidth);
  illustration.style.setProperty('--trio-fit',(100*Math.min(fit,maxScale))+'%');
 }
}
function fitVisibleText(){
 for (const card of [resultCard,unwrapCard])fitText(card);
}
const desktopLayout=matchMedia('(min-width: 768px), (min-width: 520px) and (orientation: landscape)');
let wide=desktopLayout.matches,manualLayout=null;
const switcher=document.createElement('div');switcher.id='layoutSwitch';
switcher.setAttribute('role','group');switcher.setAttribute('aria-label','Card layout');
switcher.innerHTML='<button type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="3" width="11" height="18" rx="2"/><path d="M9 17h6" stroke-linecap="round"/></svg><span class="layout-label">Portrait</span></button><button type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6.5" width="18" height="11" rx="2"/><path d="M15 13.5h3" stroke-linecap="round"/></svg><span class="layout-label">Landscape</span></button>';
function updateLayoutLabels(){
 for(const [i,name] of ['Portrait','Landscape'].entries()){
  const button=switcher.children[i],label=uiPhrase(name);
  button.title=label;button.setAttribute('aria-label',label);
 }
}
updateLayoutLabels();document.addEventListener('xmas-language-change',updateLayoutLabels);
const resultTopbar=screenResult.querySelector('.result-toolbar');
const resultViewport=document.createElement('div');resultViewport.className='result-viewport';
const resultStage=document.createElement('div');resultStage.className='card-result-stage-content';
resultStage.append(switcher,...[...screenResult.children].filter(child=>child!==resultTopbar));
resultViewport.append(resultStage);
resultTopbar.after(resultViewport);
function formatCard(v){
 wide=!!v;
 document.body.classList.toggle('wide',wide);
 [...switcher.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(wide)));
 fitVisibleText();
}
function recipientCardWide(data,deviceWide){
 if(data?.auto!==true&&typeof data?.wide==='boolean')return data.wide;
 return data?.foldFormat==='portrait'?false:deviceWide;
}
function activeCardWide(){
 if(document.body.classList.contains('card-recipient-stage')&&state.unwrapData)
  return recipientCardWide(state.unwrapData,desktopLayout.matches);
 return manualLayout??desktopLayout.matches;
}
function fitDevice(){
 if(document.getElementById('folio')?.open)return;
 formatCard(activeCardWide());
}
[...switcher.children].forEach((button,i)=>button.onclick=()=>{manualLayout=Boolean(i);fitDevice()});
desktopLayout.addEventListener('change',fitDevice);
addEventListener('resize',fitVisibleText);
document.fonts.addEventListener('loadingdone',fitVisibleText);
for(const input of [resultRoleHeading,resultMessageDisplay,resultSignoffDisplay,resultEmojiDisplay])input.addEventListener('input',()=>fitText(resultCard));
fitDevice();
const styleBar=document.createElement('div');styleBar.id='styles';styleBar.setAttribute('aria-label','Card design');
resultCard.before(styleBar);

let stopPencilPreview=null;
async function previewIllustration(v,editing){
 stopPencilPreview?.();
 if(!v||reduced.matches||document.body.dataset.front!=='print')return;
 const src=getComputedStyle(v).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
 if(!src)return;
 const id=design;
 if(!inkPlans[id])return;
 let stopped=false,board,request;
 function cancel(){
  if(stopped)return;
  stopped=true;board?.remove();cancelAnimationFrame(request);
  v.style.removeProperty('background-position');
  v.style.removeProperty('overflow');
  v.style.removeProperty('background-color');
  stopPencilPreview=null;
 }
 stopPencilPreview=cancel;
 v.style.backgroundPosition='-10000px center';
 v.style.backgroundColor=sketchPaper(id);
 v.style.overflow='hidden';
 try{
  const img=new Image();img.src=src;await img.decode();
  if(stopped)return;
  const sketch=pencilDrawing(img,v.clientWidth*(wide?3:2),id);
  board=sketch.board;
  board.setAttribute('aria-hidden','true');
  board.style.cssText='position:absolute;top:50%;height:auto;max-width:none;pointer-events:none';
  v.append(board);
  let lastWide,elapsed=0,prev;
  function tick(now){
   if(stopped)return;
   if(prev!=null&&!document.hidden)elapsed+=Math.min(now-prev,80)*(editing?1.65:1.3);
   prev=document.hidden?null:now;
   if(!v.clientWidth||elapsed>=sketch.duration||(editing&&!v.closest('.writing'))||reduced.matches){cancel();return}
   if(lastWide!==wide){
    lastWide=wide;
    const right=wide&&!centeredArt(id);
    const ratio=parseFloat(getComputedStyle(v).backgroundSize)||100;
    Object.assign(board.style,{width:ratio+'%',left:right?'auto':'50%',right:right?'0':'auto',
     transform:right?'translateY(-50%)':'translate(-50%,-50%)'});
   }
   xmasSfx.stroke(elapsed);sketch.advance(elapsed);request=requestAnimationFrame(tick);
  }
  request=requestAnimationFrame(tick);
 }catch(e){cancel()}
}
function lift(){
 if(wide||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(const v of layers)if(v.clientWidth&&v.closest('.writing')){
  if(document.body.dataset.front==='print')previewIllustration(v,true);
  else v.animate([{opacity:.1},{opacity:1}],{duration:320});
 }
}

setDesign(7);
const cast=[
 ['Crush','♥','#ee7394','#93254e',3,'A secret admirer','scale(.6)','scale(1.12)','scale(.91)','scale(1.08)'],
 ['Bestie','★','#bb83ff','#5439b2',4,'Party delivery','translateY(-95vh) rotate(-50deg)','translateY(8vh)','translateY(-10vh) rotate(12deg)','translateY(3vh)'],
 ['Lover','❦','#da484f','#800f36',6,'Written in the stars','rotateY(160deg) scale(.3)','rotateY(-35deg)','rotateY(30deg)','rotateY(-15deg)'],
 ['Coworker','✓','#559cba','#203f67',6,'Priority delivery','translateX(-105vw) rotate(-12deg)','translateX(8vw)','translateX(-3vw)','scaleY(.84)'],
 ['Mom','✿','#d88469','#982e45',0,'A wish in bloom','translateY(55vh) rotate(-30deg)','translateX(-5vw) rotate(9deg)','translateX(5vw) rotate(-7deg)','translateY(-2vh)'],
 ['Dad','✦','#418879','#13443a',1,'A northern light','rotateX(82deg) translateY(65vh)','rotateX(-32deg)','rotateX(16deg)','rotateX(-6deg)'],
 ['Sibling','ϟ','#ffda67','#956906',5,'Mischief inside','translateX(90vw) rotate(112deg)','translateX(-12vw) rotate(-22deg)','translateX(10vw) rotate(17deg)','translateX(-6vw) rotate(-9deg)'],
 ['Family','❄','#528ed0','#223b82',3,'Home for the holidays','scale(.16) rotate(-50deg)','scale(.6) rotate(-23deg)','scale(.92) rotate(9deg)','scale(1.04)']
];
const mailbox=unboxOverlay.querySelector('.delivery'),flight=document.createElement('div');
mailbox.before(flight);flight.className='flight';flight.append(mailbox);
const motes=document.createElement('div');motes.className='motes';unboxOverlay.append(motes);
const drawStack=document.createElement('div');drawStack.className='blind-draw-stack';
drawStack.hidden=true;drawStack.setAttribute('aria-hidden','true');
const ENVELOPE_MS=2240,ENVELOPE_RATE=2400/ENVELOPE_MS;
unboxOverlay.append(drawStack);
/* @embed accordion-shuffle.js */
/* @embed ring-shuffle.js */
/* @embed sleigh-sky.js */
/* @embed sleigh.js */
// The illustration index survives replay and sharing, independently of
// the recipient and the inside scene. Only classic cards carry separate ink.
function backInk(key){
 return state.classic?classicHue(key):coverInks[state.coverIndex];
}
// A cover is never a shuffle texture. Only showCover may expose a face.
function revealBack(key,ink=backInk(key)){
 if(reduced.matches)return null;
 return accordionBack({...shuffleBackFor(key),color:ink});
}
const MOTE_SVGS=[
 '<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
 '<svg viewBox="0 0 24 24"><polygon points="6,3 21,6 18,21 3,18"/></svg>',
 '<svg viewBox="0 0 24 24"><path d="M12 1.5l2.7 7.8L22.5 12l-7.8 2.7L12 22.5l-2.7-7.8L1.5 12l7.8-2.7z"/></svg>',
 '<svg viewBox="0 0 24 24"><path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h17A1.5 1.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-13zm2.3.5L12 11.7 19.7 6H4.3zm15.7 1.8-7.4 5.5a1 1 0 0 1-1.2 0L4 7.8V18h16V7.8z"/></svg>',
 '<svg viewBox="0 0 24 24"><path d="M12 2c2.2 0 3.8 2.1 3.2 4.3 2.1-.6 4.3 1 4.3 3.2 0 1.8-1.3 3.1-2.9 3.5 1.6.4 2.9 1.7 2.9 3.5 0 2.2-2.2 3.8-4.3 3.2.6 2.1-1 4.3-3.2 4.3s-3.8-2.2-3.2-4.3c-2.1.6-4.3-1-4.3-3.2 0-1.8 1.3-3.1 2.9-3.5-1.6-.4-2.9-1.7-2.9-3.5 0-2.2 2.2-3.8 4.3-3.2C8.2 4.1 9.8 2 12 2zm0 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>',
 '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8-5.1-4.7 6.9-.8z"/></svg>',
 '<svg viewBox="0 0 24 24"><path d="M13.5 2L4 14h6.5l-1 8L20 10h-6.5l1-8z"/></svg>',
 '<svg viewBox="0 0 24 24"><path d="M11 2h2v4.6l2.3-2.3 1.4 1.4L13 9.4V11h1.6l3.7-3.7 1.4 1.4L17.4 11H22v2h-4.6l2.3 2.3-1.4 1.4L14.6 13H13v1.6l3.7 3.7-1.4 1.4L13 17.4V22h-2v-4.6l-2.3 2.3-1.4-1.4L11 14.6V13H9.4l-3.7 3.7-1.4-1.4L6.6 13H2v-2h4.6L4.3 8.7l1.4-1.4L9.4 11H11V9.4L7.3 5.7l1.4-1.4L11 6.6V2z"/></svg>'
];
const unboxInsert=mailbox.querySelector('.insert');
const unboxMark=document.createElement('span');unboxMark.className='unbox-mark';unboxMark.setAttribute('aria-hidden','true');
unboxInsert.prepend(unboxMark);
// The original role-specific routes. Keep the path geometry separate from the opening motion.
// Family's blue envelope: silver-blue streams rise from the mouth, then fall outward.
function familyFoilArc(phase,q){
 const n=Math.round(phase*56),mirror=n%2?1:-1,lane=n>>1;
 const feather=((lane%7)-3)/3,travel=q*(.86+(lane*5%11)*.013);
 const fan=Math.sin(Math.PI*travel/2)**.62;
 const cross=mirror*(.023+.93*fan+.04*feather*Math.sin(Math.PI*travel));
 const lift=-(.60+.12*feather)*Math.sin(Math.PI*travel)+.77*travel*travel;
 return [cross,lift];
}
function classicFoilPoint(j,phase,q){
 const ang=phase*2*Math.PI,h=phase*17%1,b=ang+q*3,r=.18+.52*q;
 switch(j){
 case 0:{const size=.42+q;return [.49*Math.sin(ang)**3*size,-(13*Math.cos(ang)-5*Math.cos(2*ang)-2*Math.cos(3*ang)-Math.cos(4*ang))*size/32]}
 case 1:return [Math.cos(ang)*q*1.15,-q*(1+h)+q*q*1.62];
 case 2:return [r*Math.sin(b*2),(Math.round(phase*56)%2?1:-1)*(.23*Math.cos(2*b)+.59*q)];
 case 3:return [1.8*q-.9,(h-.5)*1.44-.26*q+.06*Math.sin(7*q+ang)];
 case 4:return [Math.cos(b)*r*(1+.34*Math.sin(5*ang)),Math.sin(b)*r*(1+.34*Math.sin(5*ang))-.32*q];
 case 5:return [(h-.5)*1.5+.2*Math.sin(b),.66-1.5*q+.1*Math.sin(b*2)];
 case 6:return [(q-.5)*1.5+.18*Math.sin(18*q+ang),(h-.5)*1.6+.12*Math.cos(14*q)];
 default:return familyFoilArc(phase,q);
 }
}
function classicFoilBounds(j,width,height){
 const regular=Math.min(width*.52,height*.64,570);
 // Use the full usable stage width independently of its height for Family's snow.
 return j===7?[Math.min(width*.48,width/2-18),height*.70]:[regular,regular];
}
function playClassicFoil(j,bright){
 const [spanX,spanY]=classicFoilBounds(j,innerWidth,innerHeight),pieces=document.createDocumentFragment();
 for(let n=0;n<56;n++){
  const bit=document.createElement('i'),phase=n/56,h=phase*17%1;
  bit.className='legacy-mote';bit.innerHTML=MOTE_SVGS[j];
  const colors=j===7?['#8cbcf3','#d9f0ff','#accdfa','#fff3d3']:[bright,'#ffdd9a','#fff2cd','#ff9d98'];
  bit.style.color=colors[n%4];
  bit.style.fontSize=(7+h*11)+'px';
  pieces.append(bit);
  const frames=Array.from({length:25},(_,i)=>{
   const t=i/24,q=j===0?1-Math.pow(1-t,2):t;
   const [x,y]=classicFoilPoint(j,phase,q);
   const strength=Math.min(1,t*6,(1-t)*5);
   return {offset:t,transform:'translate3d('+x*spanX+'px,'+y*spanY+'px,0) rotate('+(j===0?0:200*q*(.4+h))+'deg) scale('+(.64+.36*Math.sin(Math.PI*t))+')',opacity:strength*.94};
  });
  bit.animate(frames,{duration:1430/ENVELOPE_RATE,delay:(745+h*91)/ENVELOPE_RATE,easing:'linear',fill:'both'});
 }
 motes.append(pieces);
}
const workSnowflake='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8v20.4M3.2 6.9l17.6 10.2M3.2 17.1 20.8 6.9M8.8 4.3 12 7.5l3.2-3.2m-6.4 15.4 3.2-3.2 3.2 3.2M3.9 10.9l4.4-1.2-1.2-4.4m9.8 13.4-1.2-4.4 4.4-1.2M7.1 18.7l1.2-4.4-4.4-1.2m16.2-2.2-4.4-1.2 1.2-4.4" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function workSnowPoint(slot,t,width,height){
 const side=slot%2?1:-1,i=slot>>1;
 const a=(i*37%101)/100,b=((i*53+19)%103)/102;
 const fan=1-Math.pow(1-t,2.75);
 const wave=Math.sin(Math.PI*t);
 const span=Math.min(width*.475,720),rise=Math.min(height*.46,420),drop=height*.54;
 const x=side*(6+span*(.34+.64*a)*fan+(16+24*b)*Math.sin(2.9*t+b*.8)*t);
 const y=-18-rise*(.55+.43*b)*wave+drop*(.54+.46*a)*t*t;
 return [x,y];
}
function playWorkSnow(){
 const small=innerWidth<600,count=small?108:152,pieces=document.createDocumentFragment();
 const tints=['#f9fdff','#d9f0ff','#b8dcff','#e8f3ff'];
 for(let n=0;n<count;n++){
  const flake=document.createElement('i'),seed=(n*23%109)/108,soft=n%4===0;
  flake.className='work-snow';
  flake.style.color=tints[n%4];
  flake.style.fontSize=((soft?4:8)+seed*(small?10:17))+'px';
  flake.innerHTML=workSnowflake;
  pieces.append(flake);
  const frames=Array.from({length:29},(_,i)=>{
   const t=i/28,[x,y]=workSnowPoint(n,t,innerWidth,innerHeight);
   const rotation=(n*19%360)+(n%2?1:-1)*(85+seed*175)*t;
   const scale=.42+.72*Math.sin(Math.PI*t*.93);
   return {offset:t,transform:'translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+rotation.toFixed(1)+'deg) scale('+scale.toFixed(3)+')',
    opacity:Math.min(t*11,1,(1-t)*3.8)*(soft?.7:1)};
  });
  flake.animate(frames,{duration:(1320+seed*145)/ENVELOPE_RATE,delay:(685+((n*29)%189))/ENVELOPE_RATE,easing:'linear',fill:'both'});
 }
 motes.append(pieces);
}
/* @embed foil-burst.js */
function showMagic(k,ink){
 const j=specialRecipients[k]?.[7]??Math.max(0,ROLE_KEYS.indexOf(k)),tag=specialRecipients[k]?.[3]??cast[j][5];
 const bright='color-mix(in srgb, '+ink+' 68%, #fff2c7)';
 unboxOverlay.style.setProperty('--mail-ink',ink);
 unboxOverlay.style.setProperty('--hi',bright);
 unboxOverlay.style.setProperty('--lo',ink);
 const mark=k==='coworker'?workSnowflake:MOTE_SVGS[j];
 mailbox.querySelector('.wax').innerHTML=mark;
 unboxOverlay.querySelector('small').textContent='✦  '+tag.toUpperCase()+'  ✦';
 // The scene belongs inside. Leave it hidden until the actual card opens.
 unboxMark.innerHTML=mark;
 motes.replaceChildren();
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 playBurstFoil(k==='coworker'||k==='family');
 if(k==='coworker'){playWorkSnow();return}
 playClassicFoil(j,bright);
}

const specials=[["I said I\u2019d get into the Christmas spirit. Now I need help getting out.", "\ud83d\udc27 \ud83c\udf84 \ud83d\udedf"], ["I wrapped your present all by myself. Could you untie my ears?", "\ud83d\udc30 \ud83c\udf80 \ud83c\udf81"], ["I picked out the prettiest ornament for you. I can\u2019t put it down.", "\ud83e\udebf \u2728 \ud83c\udf84"], ["I saved you half a gingerbread man. Which half was yours again?", "\ud83c\udf6a \ud83d\udc39 \ud83e\udd5b"], ["You said the tree needed more lights. I was standing too close.", "\ud83d\udc11 \ud83d\udca1 \ud83c\udf84"], ["I\u2019ll be there soon. First I have to let go.", "\ud83e\udda5 \ud83c\udf6c \u23f3"], ["A little bird told me you wanted a quiet Christmas. He\u2019s still here.", "\ud83d\udc3b \u2744\ufe0f \ud83d\udc26"], ["The sweater fits perfectly. I just have two sleeves left over.", "\ud83e\udd8a \ud83e\uddf6 \ud83c\udf81"]];

const meanings=[
'Secret crush|Meet under mistletoe|Your number, please|You’re my favorite|Hot chocolate date|Playing it cool',
'My favorite menace|This link is your gift|Die Hard movie night|Naughty but loved|I’ll carry you|Two brain cells|We survived 2026|Bragging about you',
'You’re my present|I love you. I know.|Your icy feet in bed|My heart grew|A cozy couch date|Our future together',
'Mom is Santa|A check-in call|Never left home alone|Home cooking|I wore a sweater|Gold medal mom',
'Don’t touch the heat|A Christmas nap|I am your father|Die Hard wins|No assembly needed|King of dad jokes',
'I’m the favorite|Return my hoodie|Gift budget cut|A secret present|Dinner allies|Stuck sharing DNA',
'No work, just wine|Out until January|Shut the laptop|Endless meetings|Coffee to wine|Postpone everything',
'Family comes first|Dodging questions|Stretchy pants|Fake a gift smile|Pie, not politics',
'Stuck in a wreath|Bow-tied ears|A stuck ornament|Half a cookie|Tangled in lights|A very slow arrival|A chatty bird|Two spare sleeves'
].join('|').split('|');
/* @embed meaning-quiz.js */
/* @embed pairing.js */
function showClue(box,icons){
 const clue=document.createElement('div');
 clue.className='clue';clue.textContent=icons.join(' ');
 box.prepend(clue);
}
const soundButton=/* @embed soundButton */[];
function addInlineClue(card,data,after=()=>autoReveal(true)){
 const panel=document.createElement('div');panel.className='optional-card-clue riddle';
 const reveal=guess=>{if(typeof guess==='string'&&guess)state.lastGuess=guess;panel.remove();after()};
 panel.append(makeClueButton('Guess the emoji clue',()=>showOptionalChoices(panel,data,reveal),'skipQ'),
  makeClueButton('Read the card',()=>reveal(),'skipQ'));
 card.querySelector('.scratch-wrap').before(panel);
}
/* @embed album.js */
const coverNames=/* @embed coverNames */[];
const covers=/* @embed covers */[];
const foldFocus=/* @embed foldFocus */[];
const fan=Array.from(document.querySelectorAll('.prints .mini'));
const heroCoverGroups=/* @embed heroCoverGroups */[];
const heroOnlyCovers=/* @embed heroOnlyCovers */[];
function heroCoverSource(i){return covers[i]??heroOnlyCovers[i-covers.length]?.src}
function heroOpeningGroup(){return document.documentElement?.dataset.xmasTheme==='day'?1:0}
// The holiday-first opening is the same for automatic and manual browsing.
function heroRotation(start){
 const order=heroCoverGroups.map((_,i)=>(i+start)%heroCoverGroups.length);
 ['Christmas Express','Gingerbread','Winter Lodge'].forEach((name,position)=>{
  const at=order.findIndex(i=>heroCoverTitle(heroCoverGroups[i][2])===name);
  if(at>=0)order.splice(position+1,0,order.splice(at,1)[0]);
 });
 return order;
}
function heroAutoGroupAllowed(group){
 return !heroCoverGroups[group].some(i=>/zombie|pirate|sunflower/i.test(heroCoverTitle(i)||''));
}
let heroFirstGroup=heroOpeningGroup(),heroCoverGroup=heroFirstGroup,heroCoversActive=false;
let heroCoverBag=heroRotation(heroFirstGroup).slice(1);
let heroNextGroup=null,heroNextImages=[];
const heroAutoDelay=6000;
let heroAutoTimer=null,heroAutoMail=null,heroAutoMotion=null,heroAutoHover=false,heroAutoTouch=false;
function heroAutoAllowed(){
 return heroAutoMail&&heroCoversActive&&!document.hidden&&!heroAutoMotion?.matches&&
  !heroAutoHover&&!heroAutoTouch&&!heroAutoMail.matches(':focus-visible, :has(:focus-visible), .drawing, [data-boxes] .mail');
}
function restartHeroAuto(){
 clearTimeout(heroAutoTimer);heroAutoTimer=null;
 if(!heroAutoAllowed())return;
 heroAutoTimer=setTimeout(()=>{
  heroAutoTimer=null;
  if(heroAutoAllowed()&&pickedHeroCard===null&&!heroPairAnimating)switchHeroGroupByMouse(true);
  if(heroAutoTimer===null)restartHeroAuto();
 },heroAutoDelay);
}
function installHeroAuto(mail){
 heroAutoMail=mail;
 heroAutoMotion=matchMedia('(prefers-reduced-motion: reduce)');
 heroAutoMotion.addEventListener?.('change',restartHeroAuto);
 mail.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){heroAutoHover=true;restartHeroAuto()}});
 mail.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'){heroAutoHover=false;restartHeroAuto()}});
 mail.addEventListener('focusout',()=>queueMicrotask(restartHeroAuto));
 mail.addEventListener('touchstart',()=>{heroAutoTouch=true;restartHeroAuto()},{passive:true});
 const release=e=>{if(heroAutoTouch&&!e.touches.length){heroAutoTouch=false;restartHeroAuto()}};
 document.addEventListener('touchend',release,{passive:true});
 document.addEventListener('touchcancel',release,{passive:true});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)heroAutoTouch=false;
  restartHeroAuto();
 });
}
function prepareHeroCoverGroup(){
 if(heroNextGroup!==null||!heroCoversActive||document.hidden)return;
 // Fixed themed trios cover the full library. Include the opening trio on subsequent rounds.
 if(!heroCoverBag.length)heroCoverBag=heroRotation(heroFirstGroup);
 heroNextGroup=heroCoverBag.shift();
 heroNextImages=heroCoverGroups[heroNextGroup].map(i=>{
  const img=new Image();img.src=heroCoverSource(i);return img;
 });
}
function paintHeroCovers(){
 (heroCoverOrder||heroCoverGroups[heroCoverGroup]).forEach((n,i)=>{
  const src=heroCoverSource(n);
  if(fan[i].getAttribute('src')!==src)fan[i].setAttribute('src',src);
  fan[i].setAttribute('alt',heroCoverTitle(n)+' Christmas card cover');
 });
}
function switchHeroGroupByMouse(automatic=false){
 if(!heroCoversActive||document.hidden||heroPairAnimating)return;
 if(pickedHeroCard!==null)clearPickedHeroCard();
 prepareHeroCoverGroup();
 if(automatic&&heroNextGroup!==null&&!heroAutoGroupAllowed(heroNextGroup)){
  // Keep out-of-theme covers available to deliberate swipes, not unattended rotation.
  heroCoverBag.unshift(heroNextGroup);heroNextGroup=null;heroNextImages=[];
  let index=heroCoverBag.findIndex(heroAutoGroupAllowed);
  if(index<0){
   index=heroCoverBag.length;
   heroCoverBag.push(...heroRotation(heroFirstGroup).filter(heroAutoGroupAllowed));
  }
  if(index>=heroCoverBag.length)return;
  heroCoverBag.unshift(...heroCoverBag.splice(index,1));
  prepareHeroCoverGroup();
 }
 const next=heroNextGroup,images=heroNextImages;
 if(next===null)return;
 const commit=()=>{
  if(!heroCoversActive||document.hidden||heroPairAnimating||heroNextImages!==images)return;
  if(automatic&&(!heroAutoAllowed()||pickedHeroCard!==null))return;
  if(images.some(image=>!image.complete||!image.naturalWidth))return;
  heroCoverGroup=next;heroCoverOrder=null;resetCenterCardLayer(heroMail);paintHeroCovers();
  heroNextGroup=null;heroNextImages=[];prepareHeroCoverGroup();restartHeroAuto();
 };
 const ready=()=>images.every(image=>image.complete&&image.naturalWidth);
 if(ready()){commit();return}
 Promise.allSettled(images.map(image=>image.decode())).then(()=>{
  if(heroNextImages!==images)return;
  if(ready())commit();
  else{heroNextGroup=null;heroNextImages=[];prepareHeroCoverGroup()}
 });
}
/* @embed cover-gesture.js */
/* @embed cover-pair-swap.js */

function syncHeroOpeningGroup(){
 const first=heroOpeningGroup();
 if(first===heroFirstGroup)return;
 heroFirstGroup=heroCoverGroup=first;
 heroCoverBag=heroRotation(first).slice(1);
 heroNextGroup=null;heroNextImages=[];heroCoverOrder=null;
 clearPickedHeroCard();resetCenterCardLayer(heroMail);
 paintHeroCovers();prepareHeroCoverGroup();restartHeroAuto();
}
if(document.documentElement&&typeof MutationObserver==='function'){
 new MutationObserver(syncHeroOpeningGroup).observe(document.documentElement,{attributes:true,attributeFilter:['data-xmas-theme']});
}
paintHeroCovers();
const jacket=document.getElementById('jacket');
const jacketArtSlot=jacket.querySelector('.bound');
const stampTitles=['Tinsel tree','Santa’s sleigh','Gingerbread','Holiday mailbox','Snowy cottage','Snowman','Wreath','Stockings','Toy soldier','Snow globe','Gifts','Fir tree','Kitten','Christmas car','Bells','Fox','Candy canes','Penguin'];
const bookTools=document.createElement('div');
bookTools.id='bookTools';
bookTools.innerHTML='<button type="button" id="swapWrap"><span></span>Matching sets</button><button type="button" id="swapPrint"><span></span>Choose stamp</button>';
styleBar.before(bookTools);
const album=document.createElement('section');
album.id='album';album.setAttribute('aria-labelledby','albumTitle');
album.innerHTML='<div class="album-head"><div class="album-filters"></div></div><div class="samples"></div>';
album.removeAttribute('aria-labelledby');album.setAttribute('aria-label','Artwork');
const wrapBtn=bookTools.firstElementChild,stampBtn=bookTools.lastElementChild;
function paintClassicSample(sample){
 const text=document.createElement('em');
 text.textContent='For you';
 sample.classList.add('classicWrap');
 sample.style.backgroundColor=classicHue(state.role);
 sample.replaceChildren(jacket.querySelector('.tarot-engraving').cloneNode(true),text);
}
function updateBookTools(){
 const front=wrapBtn.firstElementChild;
 front.style.backgroundImage=state.classic?'none':'url("'+covers[state.coverIndex]+'")';
 if(state.classic)paintClassicSample(front);
 else{front.replaceChildren();front.classList.remove('classicWrap');front.style.backgroundColor=''}
 stampBtn.firstElementChild.dataset.stamp=String(state.postmark);
}
/* @embed choose-set.js */
wrapBtn.onclick=()=>{if(!snapshot)beginCard();openDeskPanel('Artwork')};
stampBtn.onclick=()=>{if(!snapshot)beginCard();openDeskPanel('Stamp')};

function coverHue(key,id){
 if(specialRecipients[key])return specialRecipients[key][6];
 // The inside scene (including the older low-numbered designs) must not
 // turn a gold jacket red. Use the same configured ink as the plain back.
 if(key==='sibling')return shuffleBackFor(key).color;
 const tones={crush:'#9e2a56',bestie:'#5c3ec2',lover:'#8a143a',coworker:'#264d7a',mom:'#a1364c',dad:'#195044',family:'#2a4994'};
 return id>=7?(tones[key]||tones.crush):['#822734','#680710','#92212a','#973235','#245244','#993833','#27385a'][id];
}
function classicHue(key){
 return state.classicColor||coverHue(key,design);
}
function syncFoldFace(){
 const foldFace=document.getElementById('outside');
 foldFace.classList.toggle('plain',!!state.classic);
 // Anchor hosted artwork at the site root and leave offline data URLs intact.
 const image=state.classic?'none':'url("'+covers[state.coverIndex].replace(/^art\//,'/art/')+'")';
 foldFace.style.backgroundImage=image;
 paintArtworkColor(foldFace,'post-cover-color',state.unwrapData?.coverColor);
 foldFace.style.setProperty('--fold-focus',(foldFocus[state.coverIndex]??50)+'%');
}
const showCover=(onFinish,musical=false,tarotBack=null,still=false,sleighRhythm=false)=>{
 const index=state.coverIndex;
 const oldFocus=document.activeElement;
 const main=document.querySelector('main');
 const turn=jacket.querySelector('button');
 const mounted=performance.now();
 let job=0,last=null,elapsed=0,ended=false,turnSound=false;
 isUnboxing=true;
 let artwork=null;
 if(state.classic){
  jacket.style.setProperty('--classic-color',classicHue(state.unwrapData?.k||state.role));
 }else{
  artwork=document.createElement('img');
  artwork.alt=coverNames[index];artwork.src=covers[index];
  jacketArtSlot.append(artwork);
  paintArtworkColor(artwork,'post-jacket-color',state.unwrapData?.coverColor);
 }
 if(tarotBack){
  tarotBack.className='tarot-back';
  tarotBack.setAttribute('aria-hidden','true');
  turn.prepend(tarotBack);
  jacket.classList.add('tarot');
 }
 jacket.classList.toggle('classic',!!state.classic);
 jacket.classList.toggle('still',still);
 jacket.classList.toggle('paced-turn',!!tarotBack&&!sleighRhythm);
 jacket.hidden=false;
 main.inert=true;
 if(!unboxOverlay.classList.contains('hidden'))unboxOverlay.inert=true;
 syncFoldFace();
 turn.focus({preventScroll:true});
 const finish=()=>{
  if(ended)return;
  ended=true;cancelAnimationFrame(job);
  turn.onclick=null;
  document.removeEventListener('keydown',key);
  jacket.hidden=true;artwork?.remove();isUnboxing=false;
  if(tarotBack){
   tarotBack.remove();
   jacket.classList.remove('tarot','turning','paced-turn');
  }
  main.inert=false;unboxOverlay.inert=false;
  if(oldFocus?.isConnected && !unboxOverlay.contains(oldFocus))oldFocus.focus({preventScroll:true});
  onFinish();
 };
 function key(e){
  if(e.key==='Escape'){e.preventDefault();finish()}
 }
 document.addEventListener('keydown',key);
 turn.onclick=finish;
 function tick(now){
  if(document.hidden||(artwork&&!artwork.complete&&now-mounted<2200))last=null;
  else {
   if(last!==null)elapsed+=Math.min(90,now-last);
   last=now;
   if(tarotBack){
    if(!elapsed)jacket.classList.add('turning');
    if(!turnSound&&elapsed>=(sleighRhythm?320:430)){
     turnSound=true;
     xmasSfx.cue('turn');
    }
   }
   if(elapsed>=(tarotBack?(sleighRhythm?1450:1850):1200))return finish();
  }
  job=requestAnimationFrame(tick);
 }
 job=requestAnimationFrame(tick);
};
function openScene(key,label,done,shuffle=false,draw=null){
 if(isUnboxing)return;
 isUnboxing=true;
 xmasSfx.cue('mail');
 const overlay=unboxOverlay,main=document.querySelector('main'),skip=document.getElementById('skipOpen');
 overlay.classList.remove('hidden');main.inert=true;
 const accordion=shuffle==='accordion'&&!reduced.matches;
 const shuffling=(shuffle===true||shuffle==='on')&&!reduced.matches;
 const sleigh=shuffle==='sleigh'&&!reduced.matches;
 overlay.classList.toggle('blind-shuffling',shuffling||accordion||sleigh);
 drawStack.hidden=!(shuffling||sleigh);
 if(!reduced.matches)prepareAccordion();
 unboxSlotLabel.textContent=label;
 overlay.style.setProperty('--time',ENVELOPE_MS+'ms');
 if(!state.classic){const warm=new Image();warm.src=covers[state.coverIndex]}
 let timer=null,stopShuffle=null,back=null,finished=false;
 const cues=[];
 function sound(at,kind){
  cues.push(setTimeout(()=>xmasSfx.cue(kind),at));
 }
 skip.focus({preventScroll:true});
 function clearStage(){
  clearTimeout(timer);cues.forEach(clearTimeout);
  stopShuffle?.();stopShuffle=null;
  skip.onclick=null;
  drawStack.hidden=true;
  motes.replaceChildren();
  unboxInsert.querySelector('canvas')?.remove();
 }
 function finish(){
  if(finished)return;
  finished=true;
  clearStage();
  main.inert=false;isUnboxing=false;
  overlay.classList.add('hidden');overlay.classList.remove('blind-shuffling');
  done();
 }
 function reveal(){
  if(finished)return;
  // Move the original canvas, including the winner's exact ink and grain.
  clearStage();
  showCover(finish,true,reduced.matches?null:back,false,sleigh);
 }
 skip.onclick=event=>{if(event?.isTrusted)christmasMusic.open(event);finish()};
 if(sleigh){
  stopShuffle=playSleigh(key);
  if(stopShuffle){
   back=stopShuffle.back;
   timer=setTimeout(reveal,SLEIGH_MS);
   return;
  }
  drawStack.hidden=true;overlay.classList.remove('blind-shuffling');
 }
 if(accordion){
  // Only a newly drawn classic card can take a random colour from the pack.
  const winnerInk=state.classic&&!state.unwrapData?null:backInk(key);
  stopShuffle=playAccordionDeck(overlay,draw,shuffleBackFor(key),winnerInk);
  if(stopShuffle){
   back=stopShuffle.back;
   if(state.classic&&stopShuffle.color)state.classicColor=stopShuffle.color;
   timer=setTimeout(reveal,ACCORDION_SCENE_MS);
   return;
  }
  overlay.classList.remove('blind-shuffling');
 }
 if(shuffling){
  stopShuffle=setBlindDrawRing(key);
  if(stopShuffle){
   back=stopShuffle.back;
   for(let i=0;i<BLIND_DRAW_COUNT;i+=8)sound(ringCueTime(215+i*1250/BLIND_DRAW_COUNT),'flick');
   sound(ringCueTime(1620),'fan');sound(ringCueTime(RING_LIFT_MS+20),'lift');sound(ringCueTime(RING_LIFT_MS+420),'fan');
   timer=setTimeout(reveal,RING_SCENE_MS);
   return;
  }
  overlay.classList.remove('blind-shuffling');
 }
 const ink=backInk(key);
 back=revealBack(key,ink);
 if(back)unboxInsert.append(back);
 showMagic(key,ink);
 if(back){sound(693/ENVELOPE_RATE,'pleat');sound(1160/ENVELOPE_RATE,'lift')}
 timer=setTimeout(reveal,reduced.matches?60:ENVELOPE_MS);
}
replay.textContent='Unfold card';
replay.onclick=event=>{if(isUnboxing||snapshot||folio.open)return;christmasMusic.open(event,true);showCover(()=>unfold(false),true,revealBack(state.role))};

function blindBoxRole(avoidCurrentRole,preferredRole,currentRole,random=Math.random){
 if(!avoidCurrentRole&&ROLE_KEYS.includes(preferredRole))return preferredRole;
 const pool=ROLE_KEYS.filter(k=>k!=='family'&&(!avoidCurrentRole||k!==currentRole));
 return pool[Math.floor(random()*pool.length)];
}
function openBlindBox(avoidCurrentRole,event,preferredRole){
 if(isUnboxing)return;
 const priorMode=avoidCurrentRole&&!screenResult.classList.contains('hidden')?recipientMode:'';
 const restore=priorMode?rememberDraw():null;
 const returnToCards=priorMode&&screenResult.hasAttribute('data-gallery-print');
 boxSession?.leave();
 window.xmasMeasure?.('card_start');
 christmasMusic.open(event,true);
 stopPencilPreview?.();
 resetMaker();
 priorDraw=restore;
 if(returnToCards)screenResult.setAttribute('data-gallery-print','');
 hideToast();clearInterval(heroInterval);
 const key=blindBoxRole(avoidCurrentRole,preferredRole,state.role),role=ROLES[key];
 const mode=openingMode(state.opening);
 const draw=mode==='accordion'?accordionDraw():null;
 drawStationery(draw?.roll);
 newDelivery(key,true);
 if(priorMode){recipientMode=priorMode;if(isStrangerMode()){strangerRef=crypto.randomUUID();state.emojis=['🎄','✨','💌'];applyStrangerPresentation()}updateRecipientMode()}
 let prePic=null;
 openScene(key,state.recipient||role.toLabel.replace('To:', 'To'),()=>{
  unfold(false,prePic);
 },mode,draw);
 showScreen('result',true);
 const draft=cardData();
 if(!draft.foldFormat&&!scratchMode&&!reduced.matches&&!readLongCard(draft))prePic=makePicture(draft,true).catch(()=>null);
}
let heroInterval=null;
function renderResult(opening=false) {
        const role = ROLES[state.role] || ROLES.bestie;
        applyCardTheme(resultCard, role.key);
        paintOccasion(resultCard,state.occasion);
        paintArtworkColor(resultCard.querySelector('.village'),'friend-scene-color',state.artColor);
        resultRarityPill.textContent = `✦ ${role.name}`;
        resultRoleHeading.textContent = state.recipient||role.toLabel.replace('To:', 'To');
        resultRoleSub.textContent = role.subtitle;
        resultStampIcon.textContent = role.icon;
        resultEmojiDisplay.textContent = state.emojis.join(' ');
        resultMessageDisplay.textContent = state.message.trim();
        resultSignoffDisplay.textContent = `— ${state.sender.trim() || role.defaultSign}`;
        paintRich(editable,state.rich,[resultRoleHeading.textContent,state.message.trim(),state.sender.trim()||role.defaultSign]);
        if (state.ref) {
          resultRefBadge.textContent = state.ref;
          resultRefBadge.classList.remove('hidden');
        } else {
          resultRefBadge.classList.add('hidden');
        }
        resultScratchStatus.textContent = '✨ Scratch the foil with your finger';
        quizLabel(btnResultPeek,'Reveal');

        resultCard.classList.remove('asking','solved');
        resultCard.querySelector('.riddle')?.remove();
        screenResult.classList.remove('locked');
        fitText(resultCard);
        const fullReading=readLongCard({m:state.message});
        resultCard.classList.toggle('long-card-read',fullReading);
        btnResultPeek.hidden=fullReading;
        if(fullReading)return;
        resultScratch.paintFoil(role.foilColors);
        if(!opening)autoReveal(false);
        else if(scratchMode)screenResult.classList.add('locked');
      }

      function showScreen(name,opening=false) {

 if(name==='hero'){boxSession?.leave();clearDrawBackup()}
 document.body.classList.toggle('card-result-stage',name==='result');
 document.body.classList.toggle('card-recipient-stage',name==='unwrap');
 if(wide!==activeCardWide())fitDevice();
 if(name==='hero'||name==='builder')christmasMusic.opened();
 syncLanguagePlacement(name);
 heroCoversActive=name==='hero';
 if(!heroCoversActive){heroAutoHover=false;heroAutoTouch=false;}
 restartHeroAuto();
 if(heroCoversActive)prepareHeroCoverGroup();
 else {clearPickedHeroCard();resetCenterCardLayer(document.querySelector("#screen-hero .mail"));}
 stopPencilPreview?.();
 window.scrollTo(0,0);
        screenHero.classList.add('hidden');
        screenResult.classList.add('hidden');
        screenBuilder.classList.add('hidden');
        screenUnwrap.classList.add('hidden');
        if (name === 'hero') {
          screenHero.classList.remove('hidden');
        } else if (name === 'result') {
          clearInterval(heroInterval);
          screenResult.classList.remove('hidden');
          resultViewport.scrollTop=0;
          renderResult(opening);
        } else if (name === 'unwrap') {
          clearInterval(heroInterval);
          screenUnwrap.classList.remove('hidden');
          renderUnwrap();
        }
        showMakerStep();
      }

      // =========================================================
      // 8. BUILDER RENDER & LOGIC
      // =========================================================

      function loadRoleTemplate(roleKey,idx,updateSign){
        const role=ROLES[roleKey]||ROLES.bestie;
        const list=templatesFor(role);
        if(!snapshot)return applyTemplate(role,list[idx%list.length],updateSign);
        if(!syncDraft()){roleSelect.value=state.role;return}
        const {sender,message,rich,emojis,role:oldRole}=state;
        // A change of recipient may replace a suggested wish, never the sender's
        // own words. Suggestions for a selected print can't swap out its jacket.
        const old=ROLES[oldRole],prev=state.editionNote;
        const keep=updateSign&&message!==prev?.message&&!matchedMessages.has(message)&&!templatesFor(old).some(t=>t.message===message);
        const autoName=updateSign&&(!state.recipient||state.recipient===starterTo(old)||state.recipient===prev?.to);
        const autoSign=updateSign&&(sender===uiPhrase(old.defaultSign)||sender===prev?.from);
        const preset=updateSign&&prev?editionFor(role.key):null;
        if(autoName)state.recipient='';
        const manualIcons=state.emojiManual||state.clue;
        applyTemplate(role,preset||list[idx%list.length],autoSign,snapshot.fromCollection);
        if(preset){
         state.editionNote=preset;
         if(autoName)state.recipient=preset.to;
         if(autoSign)state.sender=preset.from;
        }
        if(keep)Object.assign(state,{message,emojis,ref:''});
        else if(updateSign&&manualIcons)state.emojis=emojis;
        state.rich=[autoName?null:rich[0],keep?rich[1]:null,autoSign?null:rich[2]];
        renderResult();paintDraft();renderBuilder();updateBookTools();
      }

      function renderBuilder({preserveCardEmoji=false}={}) {
        byId('recipient').placeholder=uiPhrase(ROLES[state.role].toLabel.replace('To:', 'To'));
        byId('recipient').value=state.recipient||'';
        const role = ROLES[state.role] || ROLES.bestie;
        applyCardTheme(builderCard, role.key);

        roleSelect.value=role.key;
        templateCounter.textContent = `${(state.templateIdx % templatesFor(role).length) + 1}/${templatesFor(role).length}`;
        if (state.ref) {
          builderRefBadge.textContent = state.ref;
          builderRefBadge.classList.remove('hidden');
        } else {
          builderRefBadge.classList.add('hidden');
        }

        if(!preserveCardEmoji&&screenResult.classList.contains('writing'))directEmoji.textContent=state.emojis.join(' ');
        emojiSlotsEl.innerHTML = '';
        state.emojis.forEach((em, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          const isSelected = state.activeSlotIndex === idx;
          btn.className = `emoji-chip text-3xl sm:text-4xl w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center cursor-pointer border ${
            isSelected
              ? 'bg-[#c62828]/25 border-[#e8c682] ring-2 ring-[#e8c682]/40'
              : role.dark
                ? 'bg-white/10 border-[#e8c682]/30 hover:border-[#e8c682]'
                : 'bg-white/85 border-black/10 hover:border-[#d4a24c]'
          }`;
          btn.setAttribute('aria-pressed',String(isSelected));
          btn.textContent = em;
          btn.title = 'Tap to swap emoji';
          btn.addEventListener('click', () => {
            state.activeSlotIndex = state.activeSlotIndex === idx ? null : idx;
            renderBuilder();
          });
          emojiSlotsEl.appendChild(btn);
        });

        if (state.emojis.length < MAX_CARD_EMOJI) {
          const addBtn = document.createElement('button');
          addBtn.type = 'button';
          const isAdding = state.activeSlotIndex === 'add';
          addBtn.className = `emoji-chip text-lg font-bold w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center cursor-pointer border border-dashed ${
            isAdding ? 'bg-[#c62828]/20 border-[#e8c682]' : 'bg-transparent border-current/30 opacity-70 hover:opacity-100'
          }`;
          addBtn.setAttribute('aria-pressed',String(isAdding));
          addBtn.textContent = '+';
          addBtn.title = 'Add another emoji';
          addBtn.addEventListener('click', () => {
            state.activeSlotIndex = state.activeSlotIndex === 'add' ? null : 'add';
            renderBuilder();
          });
          emojiSlotsEl.appendChild(addBtn);
        }

        if (state.activeSlotIndex !== null) {
          pickerPanel.classList.remove('hidden');
          if (state.activeSlotIndex === 'add') {
            pickerLabel.textContent = 'Add an inside-joke emoji:';
            btnRemoveSlot.classList.add('hidden');
          } else {
            pickerLabel.textContent = `Swap slot #${state.activeSlotIndex + 1} (${state.emojis[state.activeSlotIndex]}):`;
            btnRemoveSlot.classList.toggle('hidden', state.emojis.length <= 1);
          }
        } else {
          pickerPanel.classList.add('hidden');
        }

        if (wishInput.value !== state.message) wishInput.value = state.message;
        if (senderInput.value !== state.sender) senderInput.value = state.sender;
      }

      function buildPickerGrid() {
        pickerGrid.innerHTML = '';
        INSIDE_JOKE_PALETTE.forEach((em) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = em;
          b.className = 'w-9 h-9 rounded-xl bg-white/90 hover:bg-[#fff3dc] border border-black/10 text-xl flex items-center justify-center cursor-pointer transition-transform hover:scale-110';
          b.addEventListener('click', () => {
            if(state.activeSlotIndex!==null)state.emojiManual=true;
            if (state.activeSlotIndex === 'add') {
              if (state.emojis.length < MAX_CARD_EMOJI) state.emojis.push(em);
              state.activeSlotIndex = null;
            } else if (typeof state.activeSlotIndex === 'number') {
              state.emojis[state.activeSlotIndex] = em;
              state.activeSlotIndex = null;
            }
            renderBuilder();
          });
          pickerGrid.appendChild(b);
        });
      }

// Reserve five lines of 30 Latin-width columns in the compact B fold.
 // Use a stable reference width: rotating a phone must not change saved cards.
 function automaticFoldFormat(message){
  let lines=0;
  for(const line of String(message??'').trim().split(/\r?\n/)){
   let columns=0;
   for(const ch of graphemes(line)){
    columns+=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Extended_Pictographic}\p{Regional_Indicator}\u3000-\u303f\uff00-\uffef]/u.test(ch)?2:1;
    if(columns>150)return 'portrait';
   }
   lines+=Math.max(1,Math.ceil(columns/30));
   if(lines>5)return 'portrait';
  }
  return undefined;
 }
 function cardData(){
  const message=state.message.trim();
  return {
   wide,auto:manualLayout===null,scratch:scratchMode,deck:design,cardStyle:'editorial',
   postmark:state.postmark,coverIndex:state.coverIndex,artColor:cleanArtColor(state.artColor),classic:!!state.classic,
   classicColor:state.classic?state.classicColor:null,
   opening:state.opening||'ring',...(state.occasion?{occasion:state.occasion}:{}),foldFormat:automaticFoldFormat(message),clue:state.clue,flight:cleanFlight(state.flight),rich:state.rich,v:selection,to:state.recipient||'',k:state.role,
   e:[...state.emojis],m:message,...(isStrangerMode()&&state.strangerWishIcons?.length?{wish:[...state.strangerWishIcons]}:{}),
   f:state.sender.trim()||ROLES[state.role].defaultSign,r:state.ref||''
 };
}
function getCurrentCardUrl(data){
 return (typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)?location.origin:'https://animatedxmascards.com')+'/c/#card='+encodePayload(data);
}
/* @embed share-opening.js */
// Limit the transport, not the message. Over-budget messages are sent as files.
function needsCardFile(url){return url.length>8000}
const longCardFileNote='This message is too long for a reliable link. Save the card file to keep every word.';
function readLongCard(data){return data.m.length>720||data.m.split('\n').length>20}
function updateShareLabels(){
 const label=localFile?'Save card file':'Copy link';
 btnResultCopy.textContent=applied?(localFile?'File (no photo)':'Link (no photo)'):label;
 btnCopyLink.firstElementChild.textContent=applied?label+' without photo':label;
}
function shareCard(event){
 const trigger=event.currentTarget;
 if(snapshot&&!syncDraft())return;
 if(!localFile&&applied&&!window.confirm(uiPhrase("Your photo stays on this device. The link won’t include it. Use Save PNG to keep it on the card. Copy the link anyway?")))return;
 const draft=cardData();
 const saveFile=localFile||needsCardFile(getCurrentCardUrl(draft));
 chooseOpening(draft,saveFile?'Save card file':'Copy link',async data=>{
  const url=saveFile?'':getCurrentCardUrl(data);
  if(url&&!needsCardFile(url)){
   copyText(url,applied?'Link copied without photo. Save the image to include it.':'Card link copied!',trigger,()=>window.xmasMeasure?.('card_link_copied'));
   return;
  }
  // A file URL is private to this device. Package only the intended card.
  if(!await downloadInteractiveCard(data,'Holiday-Card.html'))return;
  showNearbyFeedback(trigger,applied?'Card file excludes your photo. Save the PNG to include it.':'Send the HTML file to open in a browser.');
 },{onSelect:opening=>{state.opening=opening},preview:(data,gesture)=>previewCard(snapshot?'builder':'result',gesture,data),note:saveFile&&!localFile?longCardFileNote:undefined});

}
function downloadInteractiveCard(data,filename){
 const html=originalDocument.replace('<meta name="gift" content="">','<meta name="gift" content="'+encodePayload(data)+'">');
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=filename;
 (document.querySelector('dialog[open]')||document.body).append(a);
 a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
 return true;
}
 function playRecipientOpening(data){
 const play=()=>playRecipientOpeningBase(data);
 if(data.flight)return emojiFlight.arrive(data.flight,play);
 play();
 }
 function openingMode(opening){
  return opening==='sleigh'?'sleigh':opening==='shuffle'?'accordion':opening==='ring'?'on':false;
 }
 function playRecipientOpeningBase(data){
 const unwrap=()=>showScreen('unwrap');
 if(data.opening==='direct'||reduced.matches){showCover(unwrap,true,null,true);return}
 const mode=openingMode(data.opening);
 openScene(data.k,data.to||ROLES[data.k].toLabel,unwrap,mode,mode==='accordion'?accordionDraw():null);
}
function previewCard(from,event,data=cardData()){
 if(isUnboxing)return;
 state.cameFromBuilder=true;
 state.previewFrom=from;
 state.unwrapData=data;
 christmasMusic.open(event,true);
 playRecipientOpening(data);
}

      // =========================================================
      // 9. UNWRAP RENDER & SCRATCH REVEAL
      // =========================================================
      const popup=document.querySelector('#picture'), save=popup.querySelector('a'), send=popup.querySelector('#sendPNG'), note=popup.querySelector('.picture-note');
const saveCardFile=popup.querySelector('#savePictureCard'),pictureStatus=popup.querySelector('#picture-status'),pictureCopyLink=popup.querySelector('#pictureCopyLink');
const pictureActions=popup.querySelector('.picture-actions'),pictureHeading=popup.querySelector('b');
pictureHeading.id='picture-heading';
const shareSettings=document.createElement('div');shareSettings.className='creator-share-settings';shareSettings.hidden=true;
const openingRow=document.createElement('div');openingRow.className='creator-opening-row';
const openingTitle=document.createElement('span'),changeOpening=document.createElement('button');changeOpening.type='button';changeOpening.setAttribute('aria-haspopup','dialog');
openingRow.append(openingTitle,changeOpening);shareSettings.append(openingRow);pictureHeading.after(shareSettings);
const shareIcons={
 link:'M10 13a4 4 0 0 0 6 1l3-3a4 4 0 0 0-6-6l-2 2m3 4a4 4 0 0 0-6-1l-3 3a4 4 0 0 0 6 6l2-2',
 image:'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 8h.1',
 upload:'M12 16V3m-4 4 4-4 4 4M5 12v7h14v-7',
 film:'M4 5h16v14H4zM7 5v14m10-14v14m-6-9 4 2-4 2z',
 file:'M6 3h8l4 4v14H6zM14 3v5h4m-9 4h6m-6 4h6'
};
function creatorAction(node,key,text){
 if(!node.querySelector('.creator-action-text')){
  node.removeAttribute('data-quiz-label');
  node.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+shareIcons[key]+'"/></svg><span class="creator-action-text"></span>';
 }
 quizLabel(node.lastElementChild,text);
}
function setCopyLabel(text){creatorAction(pictureCopyLink,'link',text)}
const openingNames={sleigh:'Santa’s sleigh',envelope:'Classic envelope',ring:'Ring shuffle',shuffle:'Accordion shuffle',direct:'Show the cover'};
const openingName=data=>openingNames[data?.opening]||openingNames.envelope;
function updateShareOpening(){openingTitle.textContent=uiPhrase('Opening')+': '+uiPhrase(openingName(pictureData))}
const animateButton=popup.querySelector('#makeCardVideo'),clipPlayer=popup.querySelector('#cardVideoPreview'),
 clipSave=popup.querySelector('#saveCardVideo'),clipProgress=popup.querySelector('#cardVideoProgress');
let videoJob=null,clipUrl=null,photo=null;
function releaseCardVideo(){
 videoJob?.abort();videoJob=null;
 clipPlayer.pause();clipPlayer.removeAttribute('src');clipPlayer.load();clipPlayer.hidden=true;
 if(clipUrl)URL.revokeObjectURL(clipUrl);
 clipUrl=null;clipSave.removeAttribute('href');clipSave.hidden=true;
 clipProgress.hidden=true;if(photo)photo.hidden=!file||popup.classList.contains('creator-share');animateButton.disabled=false;
}
/* @embed download-animation.js */
animateButton.onclick=async()=>{
 const saved=pictureData;
 if(!saved||videoJob)return;
 const data=pictureIsRecipient?saved:{...saved,opening:state.opening??saved.opening??'ring'};
 releaseCardVideo();
 const job=videoJob=new AbortController();
 animateButton.disabled=true;clipProgress.hidden=false;clipProgress.value=0;
 quizLabel(pictureStatus,'Creating animation… Keep this tab open.');
 try{
  const blob=await renderCardVideo(data,job.signal,value=>{if(videoJob===job)clipProgress.value=value});
  if(videoJob!==job||!popup.open)return;
  const ext=blob.type==='video/mp4'?'MP4':'WebM';
  clipUrl=URL.createObjectURL(blob);
  clipPlayer.src=clipUrl;clipPlayer.hidden=false;if(photo)photo.hidden=true;
  clipSave.href=clipUrl;clipSave.download='Christmas-Card.'+ext.toLowerCase();clipSave.hidden=false;
  quizLabel(clipSave,ext==='MP4'?'Save MP4':'Save WebM');
  quizLabel(pictureStatus,'Animation ready. This video has no sound.');
  clipSave.focus({preventScroll:true});
 }catch(e){
  if(videoJob===job&&e.name!=='AbortError')quizLabel(pictureStatus,
    e.message==='unsupported'?'Video export is not available in this browser. Try Chrome or Safari.':
    e.message==='background'?'Keep this tab open and try again.':
    e.message==='media-size'?'The card is too tall for a readable video. Save the card file to keep every word.':'Could not create the animation. Try again.');
 }finally{
  if(videoJob===job){videoJob=null;animateButton.disabled=false;clipProgress.hidden=true}
 }
};
let file,pictureData,pictureIsRecipient=false,pictureRequest=0,pictureFailed=false;
function imagePendingFeedback(){
 quizLabel(pictureStatus,pictureFailed?'Could not create a readable image. You can still save the card file.':'Preparing image…');
}
save.onclick=event=>{
 if(!file){event.preventDefault();imagePendingFeedback();return}
 completeHandoff('Download started. Attach the file to your message.');
};
clipSave.onclick=()=>{if(clipUrl)completeHandoff('Download started. Attach the file to your message.')};
pictureCopyLink.onclick=()=>{
 const data=pictureData;
 if(!data)return;
 const url=pictureIsRecipient?receivedCardLink(data,location.pathname,location.hash,state.cameFromBuilder):getCurrentCardUrl(data);
 if(localFile||needsCardFile(url)){
  quizLabel(pictureStatus,longCardFileNote);
  return;
 }
 const copy=url=>copyText(url,'Card link copied!',pictureCopyLink,()=>{
  quizLabel(pictureStatus,'Card link copied!');if(popup.classList.contains('creator-share'))setCopyLabel('Link copied!');
  if(pictureData===data&&popup.open)completeHandoff('Link copied. Paste it into your chat.');
  window.xmasMeasure?.('card_link_copied');
 });
 if(applied&&(!pictureIsRecipient||state.cameFromBuilder)&&!window.confirm(uiPhrase("Your photo stays on this device. The link won’t include it. Use Save PNG to keep it on the card. Copy the link anyway?")))return;
 if(pictureIsRecipient||popup.classList.contains('creator-share')){copy(url);return}
 chooseOpening(data,'Copy link',chosen=>{
  const selected=getCurrentCardUrl(chosen);
  if(needsCardFile(selected))quizLabel(pictureStatus,longCardFileNote);else copy(selected);
 },{onSelect:opening=>{state.opening=opening}});
};
changeOpening.onclick=()=>{
 const initial=pictureData;if(!initial)return;
 chooseOpening(initial,'Apply',chosen=>{
  pictureData=chosen;state.opening=chosen.opening;boxSession?.store();
  releaseCardVideo();updateShareOpening();setCopyLabel('Copy interactive link');showShareChoices();
 },{creator:true,preview:(draft,event)=>{popup.close();previewCard('result',event,draft)}});
};
document.addEventListener('xmas-language-change',()=>{if(popup.open&&popup.classList.contains('creator-share'))updateShareOpening()});
popup.onclose=()=>{
 if(popup.open)return;
 if(saveCardFile.parentElement===shareSettings)pictureActions.append(saveCardFile);
 showMakerStep();
 if(popup.contains(btnCopyResult)){
  btnCopyResult.classList.remove('preview-copy-text');
  btnCopyResult.remove();
 }
 pictureRequest++;pictureFailed=false;
 releaseCardVideo();
 if(save.href)URL.revokeObjectURL(save.href);
 save.removeAttribute('href');photo?.remove();photo=null;file=null;pictureData=null;pictureIsRecipient=false;pictureStatus.textContent='';
};
send.onclick=async()=>{
 const request=pictureRequest;
 if(!file){imagePendingFeedback();return}
 try{
  if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});if(popup.open&&pictureRequest===request)completeHandoff('Image shared.');return}
  if(navigator.clipboard?.write&&typeof ClipboardItem==='function'){
   await navigator.clipboard.write([new ClipboardItem({'image/png':file})]);
   if(popup.open&&pictureRequest===request)completeHandoff('Image copied. Paste it into your message.');return;
  }
 }catch(e){if(e.name==='AbortError')return}
 quizLabel(pictureStatus,'Save the PNG first, then attach it to your message.');
};
saveCardFile.onclick=()=>{
 const picture=pictureData;
 if(!picture)return;
 const download=async data=>{
  saveCardFile.disabled=true;
  try{
   const ok=await downloadInteractiveCard(data,'Holiday-Card.html');
   if(pictureData===picture&&ok)completeHandoff('Download started. Attach the file to your message.');
   if(pictureData===picture)quizLabel(pictureStatus,ok?'Card file saved. Open it in a browser.':'Could not save the card file. Try again.');
  }catch{if(pictureData===picture)quizLabel(pictureStatus,'Could not save the card file. Try again.')}
  finally{saveCardFile.disabled=false}
 };
 if(popup.classList.contains('creator-share'))void download(picture);
 else chooseOpening(picture,'Save card file',download);
};
const byId=id=>document.getElementById(id),chooser=byId('coverFile'),oldCropBox=byId('cropBox'),cropBox=document.createElement('section');
cropBox.id='cropBox';cropBox.className='inline-crop';cropBox.hidden=true;cropBox.setAttribute('aria-labelledby','cropTitle');
cropBox.append(...oldCropBox.childNodes);oldCropBox.replaceWith(cropBox);
const crop=byId('cropImage'),brush=crop.getContext('2d'),zoom=cropBox.querySelector('[type=range]'),greeting=cropBox.querySelector('[type=checkbox]');
function closeEditorCrop(){cropBox.hidden=true;draft=null;drag=null;brush.clearRect(0,0,crop.width,crop.height)}

function refreshPhoto(){
 const active=!!applied;
 byId('miniCover').hidden=!active;
 if(active)byId('miniCover').src=applied.src;else byId('miniCover').removeAttribute('src');
 updateArtwork();
 byId('uploadCover').querySelector('span').textContent=uiPhrase(active?'Change photo':'Upload photo');
 for(const id of ['recrop','defaultArt','localHint'])byId(id).hidden=!active;
 updateShareLabels();
}
function drawCover(){
 if(!draft)return;
 const {img}=draft,W=crop.width,H=crop.height;
 const k=Math.max(W/img.naturalWidth,H/img.naturalHeight)*Number(zoom.value);
 const w=k*img.naturalWidth,h=k*img.naturalHeight;
 const limit=(p,m)=>Math.max(-m,Math.min(m,p));
 draft.dx=limit(draft.dx,(w-W)/2);draft.dy=limit(draft.dy,(h-H)/2);
 brush.fillStyle='#fff8e6';brush.fillRect(0,0,W,H);
 brush.imageSmoothingQuality='high';
 brush.drawImage(img,(W-w)/2+draft.dx,(H-h)/2+draft.dy,w,h);
 if(greeting.checked){
 const fade=brush.createLinearGradient(0,0,0,H*.64);fade.addColorStop(0,'#050d1fa8');fade.addColorStop(1,'#050d1f00');
 brush.fillStyle=fade;brush.fillRect(0,0,W,H*.64);
 brush.save();brush.fillStyle='#fff9e9';brush.font='137px Pen,serif';brush.textAlign='center';brush.shadowColor='#231911ba';brush.shadowBlur=14;brush.fillText(occasionWords(state.occasion).title,720,175,1250);brush.restore()
 }
}
function editCover(item){
 if(!snapshot)beginCard();openDeskPanel('Photo');draft={...item};zoom.value=draft.zoom;greeting.checked=draft.title;cropBox.hidden=false;drawCover();document.fonts.load('137px Pen').then(drawCover)
}
byId('uploadCover').onclick=()=>chooser.click();
chooser.onchange=async()=>{
 const f=chooser.files[0];chooser.value='';if(!f)return;
 if(!/^image\/(jpeg|png|webp)$/.test(f.type))return showToast('Choose a JPG, PNG or WebP image.');
 const url=URL.createObjectURL(f),img=new Image();
 try{img.src=url;await img.decode();editCover({img,zoom:1,title:false,dx:0,dy:0})}
 catch{showToast('Could not open photo. Try a JPG or PNG.')}
 finally{URL.revokeObjectURL(url)}
};
crop.onpointerdown=e=>{crop.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId}};
crop.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 draft.dx+=(e.clientX-drag.x)*crop.width/crop.clientWidth;draft.dy+=(e.clientY-drag.y)*crop.height/crop.clientHeight;
 drag.x=e.clientX;drag.y=e.clientY;drawCover()
};
crop.onlostpointercapture=()=>drag=null;
crop.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return;e.preventDefault();
 draft.dx+=({ArrowLeft:-16,ArrowRight:16}[e.key]||0);draft.dy+=({ArrowUp:-16,ArrowDown:16}[e.key]||0);drawCover()
};
zoom.oninput=greeting.onchange=drawCover;
byId('cropApply').onclick=()=>{
 drawCover();applied={...draft,zoom:zoom.value,title:greeting.checked,src:crop.toDataURL('image/jpeg',.94)};
 refreshPhoto();closeEditorCrop()
};
byId('cropCancel').onclick=closeEditorCrop;
byId('recrop').onclick=()=>editCover(applied);
byId('defaultArt').onclick=()=>{applied=null;refreshPhoto()};
// Measure a clean copy in the same layout as the card. Using the browser's line
// breaks keeps styled text, composed emoji and CJK identical in print and in motion.
function measureCard(data,portrait=false,letterOnly=false){
 const wasWide=wide,bodyWasWide=document.body.classList.contains('wide');
 if(portrait){wide=false;document.body.classList.remove('wide')}
 try{return measureCardLayout(data,portrait,letterOnly)}
 finally{if(portrait){wide=wasWide;document.body.classList.toggle('wide',bodyWasWide)}}
}
function measureCardLayout(data,portrait,letterOnly=false){
 const card=resultCard.cloneNode(true);
 paintOccasion(card,data.occasion);
 card.classList.remove('asking','solved');
 if(letterOnly)card.classList.add('full-fold-letter-measure');
 card.querySelectorAll('canvas,.riddle,#inlinePhoto').forEach(el=>el.remove());
 const insets=innerWidth<=480&&innerHeight>innerWidth?16:32;
 const activeWidth=portrait?Math.max(240,Math.min(innerWidth-insets,448)):(resultCard.clientWidth||unwrapCard.clientWidth||Math.min(innerWidth-insets,wide?750:448));
 card.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;transition:none;width:'+activeWidth+'px';
 card.setAttribute('aria-hidden','true');card.inert=true;
 const find=sel=>card.querySelector(sel);
 paintRich([find('.post-name'),find('.post-message'),find('.post-sign')],data.rich,
   [data.to||ROLES[data.k].toLabel.replace('To:', 'To'),data.m,data.f]);
 if(!data.m.trim())find('.post-message').removeAttribute('contenteditable');
 const emojiTape=find('.post-emoji');
 emojiTape.textContent=data.e.join(' ');
 emojiTape.removeAttribute('contenteditable');
 emojiTape.style.transform='none';
 document.body.append(card);
 try{
  fitText(card);
  if(letterOnly){
   const frame=find('.post-frame'),message=find('.post-message'),note=find('.scratch-wrap');
   const within=getComputedStyle(frame),emoji=find('.post-emoji');
   const outer=el=>{const cs=getComputedStyle(el);return el.offsetHeight+(parseFloat(cs.marginBlockStart)||0)+(parseFloat(cs.marginBlockEnd)||0)};
   const ceiling=Math.max(1,frame.clientHeight-(parseFloat(within.paddingTop)||0)-(parseFloat(within.paddingBottom)||0)-outer(emoji)-card.clientWidth*.035);
   note.dataset.readingLimit=String(ceiling);
   const density=graphemes(data.m.trim()).length, width=card.clientWidth;
   const initial=Math.max(15,Math.min(28,width*(density<85?.068:density<185?.058:.052)));
   message.style.fontSize=initial+'px';
   let fs=initial;
   while(note.scrollHeight>ceiling&&fs>15){fs=Math.max(15,fs-1);message.style.fontSize=fs+'px'}
  }
  const bounds=card.getBoundingClientRect();
  // Keep tall, manually broken messages within mobile canvas memory limits.
  const W=2*Math.floor(Math.min(1200,7200*bounds.width/bounds.height)/2);
  const scale=W/bounds.width,H=2*Math.ceil(bounds.height*scale/2);
  function box(el){
   const r=el.getBoundingClientRect();
   return {x:(r.left-bounds.left)*scale,y:(r.top-bounds.top)*scale,w:r.width*scale,h:r.height*scale};
  }
  const frame=box(find('.post-frame')),art=box(find('.village')),stamp=box(find('.postage-stamp'));
  stamp.src=getComputedStyle(find('.postage-stamp')).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
  stamp.cancel=getComputedStyle(find('.postage-stamp'),'::after').backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
  const centerImage=document.body.dataset.front==='print'&&centeredArt(design);
  const divider=box(find('.post-divider')),tapeNode=find('.post-emoji'),tape=box(tapeNode),note=box(find('.scratch-wrap'));
  const messageNode=find('.post-message'),messageStyle=getComputedStyle(messageNode);
  const messageFont=parseFloat(messageStyle.fontSize)||0;
  const messageLineHeight=parseFloat(messageStyle.lineHeight)||messageFont*1.38||1;
  const messageLines=Math.round(messageNode.getBoundingClientRect().height/messageLineHeight);
  const readingMetrics={font:messageFont*scale,lines:messageLines,...(letterOnly?{overflow:note.h>Number(find('.scratch-wrap').dataset.readingLimit)*scale+2}: {})};
  tape.inset=tapeInset(getComputedStyle(tapeNode))*scale;
  const lines=[],range=document.createRange();
  for(const key of ['post-date','post-greeting','post-name','post-emoji','post-message','post-sign']){
   const root=find('.'+key);
   if(!root.offsetHeight)continue;
   const isEmoji=key==='post-emoji';
   const phase=(key==='post-message'||key==='post-sign')?'secret':'intro';
   const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
   while(walk.nextNode()){
    const node=walk.currentNode,style=getComputedStyle(node.parentElement);
    const size=parseFloat(style.fontSize)*scale;
    const font=style.fontStyle+' '+style.fontWeight+' '+size+'px '+style.fontFamily;
    const under=style.textDecorationLine.includes('underline');
    const color=style.color,spaced=parseFloat(style.letterSpacing)>0;
    let offset=0,line=null,emojiRow=0;
    for(const ch of graphemes(style.textTransform==='uppercase'?node.data.toUpperCase():node.data)){
     range.setStart(node,offset);offset+=ch.length;range.setEnd(node,offset);
     const r=range.getBoundingClientRect();
     if(ch==='\n'){emojiRow++;continue}
     if(!r.width||!r.height)continue;
     const x=(r.left-bounds.left)*scale,y=(r.top+r.height/2-bounds.top)*scale,w=r.width*scale;
     if(!line||isEmoji||spaced||Math.abs(line.y-y)>size*.18){
      line={text:'',x,y,width:0,font,color,size,phase,under,isEmoji,emojiRow,letters:[]};
      lines.push(line);
     }
     line.text+=ch;
     line.width=x+w-line.x;
     line.letters.push({ch,x,y,w});
    }
   }
  }
  const artStyle=getComputedStyle(find('.village'));
  const src=artStyle.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
  return {W,H,frame,art,stamp,divider,tape,note,lines,src,centerImage,readingMetrics,foldWide:wide,
   artFactor:parseFloat(artStyle.backgroundSize)/100||1,blend:artStyle.mixBlendMode,
   front:document.body.dataset.front};
 }finally{card.remove()}
}
/* @embed pencils.js */
/* @embed pencils-extra.js */
const sketchPaper=id=>id===66?'#f8dfad':artPaper(id);
// Position the paper first, press the cancellation second. Once the handstamp
// lifts, commit both impressions to the sheet so later replays of the ink can't double-print them.
function postOffice(box,stamp,cancel){
 const {x,y,w,h}=box;
 const clamp=n=>Math.min(1,Math.max(0,n));
 const top=800,land=1250,press=1830,end=2240;
 let set=false;
 function print(g){
  g.drawImage(stamp,x,y,w,h);
  g.drawImage(cancel,x,y,w,h);
 }
 function impact(g,x,y,r,f){
  if(f<=0||f>=1)return;
  g.save();g.translate(x,y);g.globalAlpha=.85*(1-f);
  g.strokeStyle='#be7722';g.lineWidth=w*.012;g.lineCap='round';
  for(let i=0;i<10;i++){
   g.rotate(Math.PI/5);
   g.beginPath();g.moveTo(r*(1.05+.37*f),0);g.lineTo(r*(1.25+.54*f),0);g.stroke();
  }
  g.restore();
 }
 function handstamp(g,cx,cy,r,lift,squash){
  g.save();g.translate(cx-r*.9*lift,cy-r*2.45*lift);
  g.rotate(-.27-.27*lift);
  g.scale(r*(1+lift*.57+squash*.08),r*(1+lift*.57-squash*.08));
  function oval(x,y,rx,ry,fill){
   g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fillStyle=fill;g.fill();
  }
  g.shadowColor='#451d1499';g.shadowOffsetY=(.09+.34*lift)*r;g.shadowBlur=(.13+.4*lift)*r;
  oval(0,0,1.06,.98,'#522d21');g.shadowColor='transparent';
  const brass=g.createLinearGradient(-1,-.2,1,-.4);
  ['#8b5429','#ffe39a','#b6823c','#75411e','#efba67'].forEach((v,i)=>brass.addColorStop(i/4,v));
  oval(0,-.10,1.05,.98,brass);
  oval(0,-.14,.98,.91,'#783923');
  oval(0,-.17,.92,.86,'#4d291f');
  oval(0,-.2,.73,.64,brass);
  oval(0,-.28,.59,.54,'#391e16');
  const wood=g.createRadialGradient(-.21,-.93,.025,0,-.58,.75);
  ['#e9ac71','#b96237','#863b22','#4b1b13','#351911'].forEach((v,i)=>wood.addColorStop(i/4,v));
  oval(0,-.63,.65,.69,wood);
  oval(-.195,-.996,.14,.053,'rgba(255,239,202,.44)');
  g.restore();
 }
 return {
  end,
  commit(g,ms){
   if(!set&&ms>=end){print(g);set=true}
  },
  draw(g,ms){
   if(set||ms<top)return;
   if(ms>=end){print(g);return}
   const f=clamp((ms-top)/(land-top)),air=1-f*f;
   const bounce=Math.sin(clamp((ms-land)/236)*Math.PI*2)*Math.exp(-Math.max(ms-land,0)/104);
   g.save();g.translate(x+w*(.675+air*.49),y+h*(.48-air*1.66));
   g.rotate(-.48*air-.055*bounce);
   g.scale(1+air*.59+.15*bounce,1+.52*air-.21*bounce);
   g.globalAlpha=clamp(f*3.4);
   if(air>0){
    g.shadowColor='#3e210e59';g.shadowBlur=w*.14*air;g.shadowOffsetY=h*.42*air;
   }
   g.drawImage(stamp,-w*.675,-h*.48,w,h);
   g.restore();
   impact(g,x+.675*w,y+.48*h,w*.43,(ms-land)/245);
   if(ms<1500)return;
   const lift=ms<press?1-Math.pow((ms-1500)/(press-1500),2):Math.pow(clamp((ms-press-82)/325),1.7);
   const hit=clamp((ms-press)/165),cx=x+.271*w,cy=y+.579*h;
   if(ms>=press){
    g.save();g.globalAlpha=.8+.2*hit;g.translate(cx,cy);
    const s=1+.07*Math.sin(Math.PI*hit);
    g.scale(s,s);g.drawImage(cancel,x-cx,y-cy,w,h);g.restore();
    impact(g,cx,cy,w*.26,(ms-press)/250);
   }
   g.save();g.globalAlpha=clamp((ms-1500)/90)*clamp((end-ms)/94);
   handstamp(g,cx,cy,w*.268,lift,Math.sin(Math.PI*hit));g.restore();
  }
 };
}

// Extend the print's own paper into its gutters, not the illustrated subject.
function printPaperGutters(g,image,box,x,y,w,h){
 const right=box.x+box.w,bottom=box.y+box.h,iw=image.naturalWidth,ih=image.naturalHeight;
 const top=Math.max(0,y-box.y),foot=Math.max(0,bottom-y-h),left=Math.max(0,x-box.x),side=Math.max(0,right-x-w);
 if(!iw||!ih||Math.max(top,foot,left,side)<.75)return;
 const sample=document.createElement('canvas');sample.width=24;sample.height=24;
 const sc=sample.getContext('2d',{willReadFrequently:true});sc.drawImage(image,0,0,24,24);
 let pixels;
 try{pixels=sc.getImageData(0,0,24,24).data}catch{return}
 function paper(coords){
  const opaque=coords.map(([cx,cy])=>4*(cy*24+cx)).filter(i=>pixels[i+3]>=248);
  if(opaque.length<coords.length*.86)return null;
  const values=[0,1,2].map(c=>opaque.map(i=>pixels[i+c]).sort((a,b)=>a-b)[opaque.length>>1]);
  return {solid:'rgb('+values.join(',')+')',clear:'rgba('+values.join(',')+',0)'};
 }
 const indices=Array.from({length:24},(_,i)=>i);
 function fillGap(gap,horizontal,near,sx,sy,sw,sh,dx,dy,dw,dh,coords){
  if(gap<.75)return;
  const tint=paper(coords);if(!tint)return;
  // Most of the gutter is plain paper. Only the first few pixels borrow the exact
  // edge of the original image, preventing a hard line where the two meet.
  g.fillStyle=tint.solid;
  if(horizontal)g.fillRect(box.x,dy,box.w,dh);else g.fillRect(dx,box.y,dw,box.h);
  const fade=Math.min(gap,Math.max(3,Math.min(box.w,box.h)*.032));
  const start=horizontal?(near?dy+dh:dy):(near?dx+dw:dx);
  const end=start+(near?-fade:fade);
  if(horizontal)g.drawImage(image,sx,sy,sw,sh,dx,Math.min(start,end),dw,fade);
  else g.drawImage(image,sx,sy,sw,sh,Math.min(start,end),dy,fade,dh);
  const ramp=horizontal?g.createLinearGradient(0,start,0,end):g.createLinearGradient(start,0,end,0);
  ramp.addColorStop(0,tint.clear);ramp.addColorStop(1,tint.solid);g.fillStyle=ramp;
  if(horizontal)g.fillRect(dx,Math.min(start,end),dw,fade);else g.fillRect(Math.min(start,end),dy,fade,dh);
 }
 // Side fills go first so the top and bottom paper can own the outer corners.
 fillGap(left,false,true,0,0,1,ih,box.x,y,left,h,indices.map(i=>[0,i]));
 fillGap(side,false,false,iw-1,0,1,ih,x+w,y,side,h,indices.map(i=>[23,i]));
 fillGap(top,true,true,0,0,iw,1,x,box.y,w,top,indices.map(i=>[i,0]));
 fillGap(foot,true,false,0,ih-1,iw,1,x,y+h,w,foot,indices.map(i=>[i,23]));
}

// A-fold artwork: remove only pale, near-neutral or transparent border space.
function foldArtBounds(rgba,w,h){
 let l=w,t=h,r=-1,b=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,rgb=[rgba[i],rgba[i+1],rgba[i+2]];
  if(rgba[i+3]<14||(Math.min(...rgb)>236&&Math.max(...rgb)-Math.min(...rgb)<21))continue;
  l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
 }
 if(r<l||b<t||(r-l+1)*(b-t+1)<w*h*.035)return [0,0,1,1];
 return [Math.max(0,l/w-.035),Math.max(0,t/h-.035),Math.min(1,(r+1)/w+.035),Math.min(1,(b+1)/h+.035)];
}
function foldArtPlacement([l,t,r,b],ratio,panelRatio=.75){
 if(!Number.isFinite(ratio)||ratio<=0)return null;
 const span=r-l, rise=b-t;
 const width=Math.min(.90/span,.88*ratio/(panelRatio*rise),1.68);
 const height=width*panelRatio/ratio;
 return {width,left:.5-width*(l+r)/2,top:.48-height*(t+b)/2};
}
function fitFoldIllustration(image,keepWhole=false,panelRatio=.75){
 const ratio=image.naturalWidth/image.naturalHeight;
 let bounds=[0,0,1,1];
 if(!keepWhole){
  try{
   const c=document.createElement('canvas');c.width=128;c.height=128;
   const g=c.getContext('2d',{willReadFrequently:true});
   g.drawImage(image,0,0,128,128);
   bounds=foldArtBounds(g.getImageData(0,0,128,128).data,128,128);
  }catch{} // A blocked or unavailable pixel read must never hide the artwork.
 }
 const place=foldArtPlacement(bounds,ratio,panelRatio);
 if(place)Object.assign(image.style,{width:place.width*100+'%',left:place.left*100+'%',top:place.top*100+'%'});
}
async function makePicture(data,live=false,portrait=false,video=false,letterOnly=false){
 await Promise.all([document.fonts.load('100px Pen'),document.fonts.load('48px Kalam')]);
 const {W,H,frame,art,stamp,divider,tape,note,lines,src,centerImage,readingMetrics,foldWide,artFactor,blend,front}=measureCard(data,portrait,letterOnly);
 const artId=design;
 const image=new Image(),postage=new Image();image.src=src;
 const cancellation=new Image();
 if(stamp.w){postage.src=stamp.src;cancellation.src=stamp.cancel}
 await Promise.all([image.decode(),...(stamp.w?[postage.decode(),cancellation.decode()]:[])]);
 if(cleanArtColor(data.artColor))await tintPicture(image,data.artColor);
 const seal=stamp.w?postOffice(stamp,postage,cancellation):null;
 if(W<180||H>7250)throw Error('media-size');
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const base=c.getContext('2d'),ink=document.createElement('canvas'),glyphs=[];
 if(live){ink.width=W;ink.height=H}
 const pen=live?ink.getContext('2d'):base;
 const u=frame.w/100;
 function line(x,y,x2,y2,color,width=1,dashed=false){
  base.save();base.strokeStyle=color;base.lineWidth=width;
  if(dashed)base.setLineDash([u*.96,u*.98]);
  base.beginPath();base.moveTo(x,y);base.lineTo(x2,y2);base.stroke();base.restore();
 }
 function label(str,x,y,size,color,align='center'){
  base.save();base.fillStyle=color;base.textAlign=align;base.textBaseline='middle';
  base.font='bold '+size+'px Georgia,serif';base.fillText(str,x,y);base.restore();
 }
 if(!letterOnly){
 base.fillStyle='#fff3dc';base.fillRect(0,0,W,H);
 base.save();base.translate(W/2,H/2);base.rotate(Math.PI/4);
 const length=Math.hypot(W,H),stride=u*3;
 for(let i=-4*Math.ceil(length/(4*stride));i<length/stride;i+=2){
  base.fillStyle=i%4===0?'#c6343c':'#255c52';
  base.fillRect(i*stride,-length,stride,length*2);
 }
 base.restore();
 base.save();
 base.beginPath();
 if(base.roundRect)base.roundRect(frame.x,frame.y,frame.w,frame.h,1.7*u);
 else base.rect(frame.x,frame.y,frame.w,frame.h);
 base.clip();
 }else base.save();
 const paper=base.createLinearGradient(0,0,W,H);
 paper.addColorStop(0,'#fffdf4');paper.addColorStop(.57,'#fcf4e2');paper.addColorStop(1,'#f8ebd3');
 base.fillStyle=paper;base.fillRect(0,0,W,H);
 base.save();base.beginPath();base.rect(art.x,art.y,art.w,art.h);base.clip();
 if(blend==='multiply')base.globalCompositeOperation='multiply';
 const dw=art.w*artFactor,dh=dw*image.naturalHeight/image.naturalWidth;
 const dx=foldWide&&front==='print'&&!centerImage?art.x+art.w-dw:art.x+(art.w-dw)/2;
 base.imageSmoothingQuality='high';
 const dy=art.y+(art.h-dh)/2;
 if(front==='print'&&!applied&&blend!=='multiply')printPaperGutters(base,image,art,dx,dy,dw,dh);
 const animateArt=!letterOnly&&live&&front==='print'&&!!inkPlans[artId]&&(video||!reduced.matches);
 if(animateArt){
  base.fillStyle=sketchPaper(artId);
  base.fillRect(dx,dy,dw,dh);
 }
 if(!animateArt&&!letterOnly)base.drawImage(image,dx,dy,dw,dh);
 base.restore();
 const gold='#b48b49';
 if(foldWide){
  line(art.x-.2*u,frame.y+frame.h*.05,art.x-.2*u,frame.y+frame.h*.95,'#a47a4480',.22*u,true);
  line(note.x,note.y,note.x,note.y+note.h,'#a12e2959',.38*u);
  label('★   N O R T H  P O L E  P O S T    ·    P A R  A V I O N',frame.x+4.1*u,frame.y+frame.h-2.7*u,1.1*u,'#936240','left');
 }else if(!letterOnly)label('·   N O R T H   P O L E   P O S T   ·',W/2,frame.y+frame.h-3.7*u,1.8*u,'#936240');
 if(!live)seal?.commit(base,Infinity);
 if(divider.w && divider.h){
  const cx=divider.x+divider.w/2,cy=divider.y+divider.h/2;
  for(const sign of [-1,1])line(cx+sign*2.5*u,cy,cx+sign*divider.w/2,cy,'#b4864499',.19*u,foldWide);
  label('✦',cx,cy,(foldWide?1.8:2.4)*u,gold);
 }
 if(tape.w){
  const {x,y,w,h}=tape;
  base.fillStyle='#c3985c10';base.fillRect(x,y,w,h);
  for(let t=0;t<2;t++){
   for(let j=0;j<(w-2*u)/(3*u);j++){
    base.fillStyle=(j+t)%2?'#2c60533d':'#b238303d';
    base.fillRect(x+u+j*3*u,y+(t?h-.95*u:.75*u),1.1*u,.22*u);
   }
   const gap=(foldWide?1.2:2.65)*u;
   label('✦',x+(t?w-gap:gap),y+h/2,u*(foldWide?1:1.7),'#bc955eb3');
  }
 }
 base.restore();
 base.save();base.globalCompositeOperation='overlay';base.globalAlpha=.22;
 base.fillStyle=getNoisePattern(base,38);base.fillRect(0,0,W,H);base.restore();
 // Browser emoji ink metrics can differ from DOM selection advances. Fit the
 // each glyph row to the tape's inset and preserve its center in live paint.
 const emojiRows=new Map();
 for(const run of lines){
  if(!run.isEmoji||!run.text.trim())continue;
  if(!emojiRows.has(run.emojiRow))emojiRows.set(run.emojiRow,[]);
  emojiRows.get(run.emojiRow).push(run);
 }
 if(tape.w)for(const emojiRuns of emojiRows.values()){
  let left=Infinity,right=-Infinity;
  for(const run of emojiRuns){
   pen.font=run.font;
   const m=pen.measureText(run.text),w=m.width||1;
   const start=run.x+(run.width-w)/2;
   run.drawX=start;run.advance=w;
   left=Math.min(left,start-Math.max(0,m.actualBoundingBoxLeft||0));
   right=Math.max(right,start+Math.max(w,m.actualBoundingBoxRight||0));
  }
  const factor=Math.min(1,Math.max(1,tape.w-2*tape.inset)/(right-left||1));
  const mid=(left+right)/2,center=tape.x+tape.w/2;
  for(const run of emojiRuns){run.drawX=center+(run.drawX-mid)*factor;run.fit=factor}
 }
 const secretInk={left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity};
 for(const run of lines){
  const {text,x,y,width,font,color,size,phase,under,isEmoji,letters}=run;
  if(!text.trim())continue;
  pen.font=font;pen.textBaseline='middle';pen.textAlign='left';pen.fillStyle=color;
  const inkMetrics=pen.measureText(text),measured=inkMetrics.width||1;
  if(letterOnly&&phase==='secret'){
   secretInk.left=Math.min(secretInk.left,x-Math.max(0,inkMetrics.actualBoundingBoxLeft||0)*width/measured);
   secretInk.right=Math.max(secretInk.right,x+Math.max(measured,inkMetrics.actualBoundingBoxRight||0)*width/measured);
   secretInk.top=Math.min(secretInk.top,y-Math.max(size*.52,inkMetrics.actualBoundingBoxAscent||0));
   secretInk.bottom=Math.max(secretInk.bottom,y+Math.max(size*.52,inkMetrics.actualBoundingBoxDescent||0));
  }
  pen.save();pen.translate(isEmoji?(run.drawX??x):x,y);
  pen.scale(isEmoji?(run.fit??1):width/measured,1);
  pen.fillText(text,0,0);
  if(under)pen.fillRect(0,size*.52,measured,Math.max(1,size*.045));
  pen.restore();
  if(live)for(const letter of letters){
   const rawW=pen.measureText(letter.ch).width||1;
   glyphs.push({...letter,...(isEmoji?{x:run.drawX??letter.x,w:rawW*(run.fit??1)}:{}),h:size*1.35,font,color,phase,space:!letter.ch.trim(),under,isEmoji,rawW,
      sx:isEmoji?(run.fit??1):letter.w/rawW,sy:1});
  }
 }
 if(letterOnly)label('·  NORTH POLE POST  ·',W/2,H*.963,Math.max(10,2.05*u),'#936240','center');
 const secretBox={minY:note.y,maxY:note.y+note.h,center:(note.x+note.w/2)/W,width:note.w/W,ink:letterOnly&&Number.isFinite(secretInk.left)?secretInk:null};
 if(live)return {base:c,ink,glyphs,secretBox,readingMetrics,foldWide,seal,...(letterOnly?{foldArt:image,foldStamp:stamp}:{}),
    sketch:animateArt?sketchOnCard(base,image,art,dx,dy,dw,dh,artId,blend,frame):null};

 return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('PNG')),'image/png'));
}
for(const section of [screenResult,screenBuilder,screenUnwrap]){
 const button=document.createElement('button');
 button.className='photoAction';button.textContent='Save or share image';
 if(section===screenUnwrap)button.id='friendImage';
 section.querySelector('.stationery-card').after(button);
 if(section===screenUnwrap)continue; // Recipient sharing is a direct copy action.
 button.onclick=async()=>{
  if(popup.open)return;
  if(section===screenResult&&isStrangerMode()){await sendStrangerCard();return}
  const data=section===screenUnwrap&&state.unwrapData?state.unwrapData:cardData();
  const request=++pictureRequest;
  pictureData=data;pictureIsRecipient=section===screenUnwrap;pictureFailed=false;
  const creator=section===screenResult||section===screenUnwrap;
  popup.classList.toggle('creator-share',creator);shareSettings.hidden=!creator;
  popup.setAttribute('aria-labelledby',pictureHeading.id);
  quizLabel(pictureHeading,creator?(localFile?'Share your card':'Send to a Friend'):'Save or share');
  if(creator){pictureHeading.tabIndex=-1;pictureHeading.setAttribute('autofocus','')}
  else{pictureHeading.removeAttribute('tabindex');pictureHeading.removeAttribute('autofocus')}
  if(creator){
   shareSettings.prepend(pictureCopyLink);setCopyLabel('Copy interactive link');
   pictureActions.append(animateButton,saveCardFile);
   quizLabel(changeOpening,'Change');updateShareOpening();
   creatorAction(save,'image','Save PNG');creatorAction(send,'upload','Share image');
   creatorAction(animateButton,'film','Animation');creatorAction(saveCardFile,'file','Card file');
  }else{
   pictureActions.insertBefore(saveCardFile,animateButton);pictureActions.insertBefore(pictureCopyLink,clipSave);quizLabel(pictureCopyLink,'Copy link');
   quizLabel(save,'Save PNG');quizLabel(send,'Share image');quizLabel(animateButton,'Download animation');quizLabel(saveCardFile,'Save card file');
  }
  changeOpening.hidden=pictureIsRecipient;
  if(pictureIsRecipient){
   btnCopyResult.classList.add('preview-copy-text');
   pictureActions.after(btnCopyResult);
  }
  if(photo)photo.hidden=true;
  quizLabel(pictureStatus,'Preparing image…');
  note.hidden=creator;
  quizLabel(note,'The PNG is a still image. The card file keeps the interactive card.');
  popup.showModal();
  if(creator&&!pictureIsRecipient)showShareChoices();
  try{
    const blob=await makePicture(data);
    if(request!==pictureRequest||!popup.open)return;
    file=new File([blob],'Christmas-Card.png',{type:'image/png'});
    const imageUrl=URL.createObjectURL(blob);
    save.href=imageUrl;
    if(!creator){
     photo=document.createElement('img');
     photo.alt='Christmas card with the revealed message';
     photo.src=imageUrl;photo.hidden=!clipPlayer.hidden;
     clipPlayer.before(photo);
    }
    if(!videoJob&&clipSave.hidden){pictureStatus.removeAttribute('data-quiz-label');pictureStatus.textContent=''}
  }catch(e){
    if(request!==pictureRequest||!popup.open)return;
    console.error(e);pictureFailed=true;
    if(!videoJob&&clipSave.hidden)imagePendingFeedback();
  }
 };

}


const exportRow=document.createElement('div');
exportRow.className='exportRow';
btnResultCopy.before(exportRow);
const imageButton=screenResult.querySelector('.photoAction');
quizLabel(imageButton,'Share');
btnResultCopy.textContent='Copy link';
exportRow.append(imageButton,btnResultCopy);
/* @embed christmas-music.js */
const musicButton=document.createElement('button');
musicButton.id='global-christmas-music';musicButton.type='button';musicButton.className='christmas-music';
musicButton.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linejoin="round"><path d="M9 18V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="15" rx="3" ry="2"/></svg>';
byId('globalLanguage').prepend(musicButton);
const christmasMusic=createChristmasMusic([musicButton]);
const spell=document.getElementById('spell'), pick=q=>spell.querySelector(q), play=pick('#perform'), info=pick('output'), modes=[...spell.querySelectorAll('.modes button')];
let tone=0,voiceText='',voiceRun=0,source,frame,utter,selection=0;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const stage=pick('canvas'),shareVoice=pick('#share-voice-card'),voiceShareStatus=pick('#voice-share-status');
const wandIcon='<svg class="voice-wand-icon" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 21 12-12 3 3L6 24z" transform="translate(0 -2)"/><path d="M16 2v5m-2.5-2.5h5M21 7v4m-2-2h4M8 4v4M6 6h4"/></svg>';
const voicePortrait=document.createElement('img');
voicePortrait.className='voice-portrait';voicePortrait.alt='';voicePortrait.hidden=true;
let voicePortraitUrl=null,voicePortraitRun=0,voicePortraitRevision=0,voiceCardData=null,voiceCardOwner=false;
let voiceEndedDuringEntrance=null,voiceStartTimer,preferVoiceDevice=false;
function clearVoicePortrait(){
 voicePortraitRun++;voicePortraitRevision++;voicePortrait.onload=null;voicePortrait.onerror=null;
 if(voicePortraitUrl)URL.revokeObjectURL(voicePortraitUrl);
 voicePortraitUrl=null;voicePortrait.hidden=true;voicePortrait.removeAttribute('src');
}
function drawVoicePortrait(data){
 clearVoicePortrait();
 const run=voicePortraitRun;
 stage.hidden=true;fallback.hidden=false;
 makePicture(data,false,true).then(blob=>{
  if(run!==voicePortraitRun||!spell.open)return;
  voicePortraitUrl=URL.createObjectURL(blob);
  voicePortrait.onload=()=>{
   if(run!==voicePortraitRun||!spell.open)return;
   voicePortraitRevision++;
   if(!spell.classList.contains('live')&&!voiceEntrance&&!voiceSpent)showVoiceRest();
   else if(letterUnavailable&&!voiceSpent)showPaperCard();
  };
  voicePortrait.src=voicePortraitUrl;
 }).catch(()=>{});
}
function voiceSharePayload(data,style){
 return {...data,voice:true,v:[0,1,2].includes(style)?style:0};
}
function voiceShareUrl(data){
 return getCurrentCardUrl(data);
}
async function copyVoiceUrl(url){
 try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);return true}}
 catch{}
 const input=document.createElement('textarea');
 input.value=url;input.className='voice-clipboard-helper';spell.append(input);input.select();
 try{return document.execCommand('copy')}catch{return false}finally{input.remove();shareVoice.focus()}
}
shareVoice.textContent=localFile?'Save voice card':'Share voice card';
shareVoice.onclick=()=>{
 if(!voiceCardData)return;
 const draft=voiceSharePayload(voiceCardOwner?{...voiceCardData,opening:state.opening||'ring'}:voiceCardData,tone);
 const saveFile=localFile||needsCardFile(voiceShareUrl(draft));
 chooseOpening(draft,saveFile?'Save voice card':'Share voice card',sendVoiceCard,{
  onSelect:voiceCardOwner?opening=>{state.opening=opening}:undefined,note:saveFile&&!localFile?longCardFileNote:undefined
 });

};
async function sendVoiceCard(data){
 const url=voiceShareUrl(data);
 if(localFile||needsCardFile(url)){if(await downloadInteractiveCard(data,'Voice-Christmas-Card.html'))voiceShareStatus.textContent=uiPhrase('Voice card file saved');return}
 if(navigator.share){
  try{await navigator.share({title:'A voice Christmas card',url});return}
  catch(e){if(e?.name==='AbortError')return}
 }
 const ok=await copyVoiceUrl(url);
 if(ok)window.xmasMeasure?.('card_link_copied');
 voiceShareStatus.textContent=uiPhrase(ok?(voiceCardOwner&&applied?'Link copied without the photo':'Voice card link copied'):'Unable to copy the voice card link');
}
const rig=document.createElement('div'),paper=document.createElement('div'),fallback=document.createElement('div');
rig.className='voiceRig';paper.className='foldingPage';fallback.className='paperJaw';
const spellSnow=document.createElement('canvas');spellSnow.className='spellSnow';spellSnow.setAttribute('aria-hidden','true');
const spellSnowCtx=spellSnow.getContext('2d');
function snowfallWeather(ms){
 const swell=(1-Math.cos(2*Math.PI*ms/20000))/2;
 return {size:.68+.74*swell,coverage:.54+.46*swell,drift:.74+.45*swell};
}
function snowFade(coverage,gate){
 return Math.max(0,Math.min(1,(coverage-gate)/.18));
}
const spellFlakes=Array.from({length:62},(_,i)=>({
 gate:Math.random(),
 x:Math.random(),y:Math.random(),
 r:0.9+Math.random()*2.3,
 vy:0.00018+Math.random()*0.00048,
 vx:(Math.random()-0.5)*0.00014,
 phase:Math.random()*6.28,
 amp:0.00012+Math.random()*0.00022,
 alpha:0.25+Math.random()*0.6,
 gold:i%9===0
}));
function resizeSpellSnow(){
 const dpr=Math.min(devicePixelRatio||1,2);
 spellSnow.width=Math.max(1,Math.floor(innerWidth*dpr));
 spellSnow.height=Math.max(1,Math.floor(innerHeight*dpr));
}
function drawSpellSnow(ms){
 if(!spellSnowCtx||reduced.matches)return;
 const w=spellSnow.width,h=spellSnow.height;
 if(!w||!h)return;
 spellSnowCtx.clearRect(0,0,w,h);
 const t=ms*0.001,dpr=Math.min(devicePixelRatio||1,2),weather=snowfallWeather(ms);
 for(const f of spellFlakes){
  f.y+=f.vy*16*weather.drift;
  f.x+=f.vx*16+Math.sin(t*0.9+f.phase)*f.amp*16;
  if(f.y>1.04){f.y=-0.04;f.x=Math.random();}
  if(f.x<-0.04)f.x=1.04; else if(f.x>1.04)f.x=-0.04;
  const fade=snowFade(weather.coverage,f.gate);
  if(!fade)continue;
  spellSnowCtx.beginPath();
  spellSnowCtx.arc(f.x*w,f.y*h,f.r*dpr*weather.size,0,6.283);
  spellSnowCtx.fillStyle=f.gold?`rgba(248,220,152,${(f.alpha*.75*fade).toFixed(2)})`:`rgba(240,248,246,${(f.alpha*fade).toFixed(2)})`;
  spellSnowCtx.fill();
 }
}
addEventListener('resize',()=>{if(spell.open)resizeSpellSnow()});
spell.append(spellSnow,paper,rig);rig.append(stage,fallback,voicePortrait);fallback.hidden=true;
let originCard,flightRect,paperFlight,turning=false,progress=0;
let voiceEntrance=false,pendingFolioVoice=null;
/* @embed voice-interaction.js */
function voiceSwallowPose(t){
 const smooth=(lo,hi)=>{const z=Math.max(0,Math.min(1,(t-lo)/(hi-lo)));return z*z*(3-2*z)};
 const lift=smooth(0,.30),curl=smooth(.11,.72),bite=smooth(.51,.89),gulp=smooth(.78,1);
 return {
  approach:smooth(0,.85), lift:lift*(1-bite), curl, bite, gulp,
  roll:-13*lift+21*curl-8*bite,
  sx:(1+.12*lift)*(1-.93*bite),sy:(1+.08*lift)*(1-.97*bite),
  paper:1-smooth(.77,.93), howler:smooth(.16,.58),
  jaw:.88*smooth(.26,.65)*(1-smooth(.74,.91))+.38*smooth(.88,.97),
  follow:1+.12*gulp-.12*smooth(.88,1), controls:smooth(.87,1)
 };
}
function pose(x){
 progress=x;
 const v=voiceSwallowPose(x),r=flightRect,cx=r.x+r.width/2,cy=r.y+r.height/2;
 const dx=innerWidth/2-cx,dy=(innerHeight-120)/2-cy;
 const bump=Math.min(innerHeight*.115,82)*v.lift;
 const fit=Math.min(1,innerWidth*.79/r.width,(innerHeight-100)/r.height);
 const depth=1-(1-fit)*v.approach;
 paper.style.cssText='top:'+cy+'px;left:'+cx+'px;width:'+r.width+'px;height:'+r.height+'px;transform:translate(-50%,-50%) translate('+dx*v.approach+'px,'+(dy*v.approach-bump)+'px) rotate('+v.roll+'deg) scale('+(depth*v.sx)+','+(depth*v.sy)+');opacity:'+v.paper;
 [...paper.children].forEach((half,j)=>{
  half.style.transform='rotateX('+((j?-1:1)*v.curl*61)+'deg)';
  half.style.setProperty('--shade',v.curl*.28);
 });
 if(x>.16&&(!rig.classList.contains('howling')||restingVoice)){showVoiceHowler()}
 rig.style.transform='translate(-50%,-50%) rotate('+(-5*(1-v.approach))+'deg) scale('+(.83+.17*v.approach)*v.follow+')';
 rig.style.opacity=v.howler;
 mouth(v.jaw);
 spell.style.setProperty('--dim',String(.25+.75*v.approach));spell.style.setProperty('--ctrl',String(v.controls));
}
function fly(to){
 cancelAnimationFrame(paperFlight);
 const start=performance.now(),from=progress,dur=reduced.matches?0:Math.abs(to-from)*(to?1440:760);
 function step(now){
  const f=dur?Math.min(1,(now-start)/dur):1;
  pose(from+(to-from)*f);
  if(f<1){paperFlight=requestAnimationFrame(step);return}
  voiceEntrance=false;
  if(to){
   paper.style.visibility='hidden';
   if(voiceEndedDuringEntrance===voiceRun)endHowler(voiceRun);
   else if(!spell.classList.contains('live'))showVoiceRest();
  }else{
   originCard.style.visibility='';paper.replaceChildren();spell.close();turning=false;
  }
 }
 step(start);
}
function home(){
 if(turning||!spell.open)return;
 if(voiceSpent){originCard.style.visibility='';spell.close();return}
 clearHowlerShards();releaseLook();
 turning=true;voiceEntrance=true;halt(true);
 const landing=originCard.getBoundingClientRect();if(!voiceReturnFolio&&landing.width>0&&landing.height>0)flightRect=landing;
 paper.style.visibility='';fly(0);
}
function startFoldVoice(el){
 christmasMusic.voice(true);
 const snapshot=pendingFolioVoice;pendingFolioVoice=null;
 voiceReturnFolio=!!snapshot?.restoreFolio;clearHowlerShards();lookYaw=lookPitch=0;
 originCard=el;flightRect=snapshot?.rect||el.getBoundingClientRect();fallback.textContent=voiceText;voiceShareStatus.textContent='';
 paper.replaceChildren();
 paper.style.visibility='';
 for(let i=0;i<2;i++){
  const panel=document.createElement('div');
  const copy=snapshot?.image?document.createElement('canvas'):el.cloneNode(true);
  if(snapshot?.image){
   copy.width=snapshot.image.width;copy.height=snapshot.image.height;
   copy.getContext('2d').drawImage(snapshot.image,0,0);
  }else copy.querySelectorAll('canvas').forEach(n=>n.remove());
  copy.style.cssText+=';width:100%;position:absolute;left:0;top:'+(i?'-100%':'0')+';margin:0;transition:none;animation:none;visibility:visible';
  panel.append(copy);paper.append(panel);
 }
 progress=0;voiceEntrance=true;restingVoice=true;
 paper.inert=true;spell._opener=document.activeElement;spell.showModal();drawVoicePortrait(voiceCardData);resizeSpellSnow();syncSnow();el.style.visibility='hidden';mouth(0);fly(1);
 speakLetter();
}

let renderLetter,level=0,letterFrame=0,letterRendering=false,letterUnavailable=false,restingVoice=true;
function showVoiceRest(){
 cancelAnimationFrame(letterFrame);letterRendering=false;
 restingVoice=true;rig.classList.remove('howling');stage.hidden=true;
 showPaperCard();
}
function showPaperCard(){
 const ready=voicePortrait.complete&&voicePortrait.naturalWidth>0;
 voicePortrait.hidden=!ready;fallback.hidden=ready;
}
function showVoiceHowler(){
 restingVoice=false;rig.classList.add('howling');voicePortrait.hidden=true;
 stage.hidden=letterUnavailable;fallback.hidden=true;
 if(letterUnavailable)showPaperCard();
 mouth(0);
}
function usePaperHowler(){
 letterUnavailable=true;letterRendering=false;renderLetter=null;
 cancelAnimationFrame(letterFrame);stage.hidden=true;
 fallback.textContent=voiceText;showPaperCard();
}
function mouth(a){
 level=a;rig.style.setProperty('--jaw',String(1+.15*a));
 if(stage.hidden||!spell.open||letterRendering)return;
 try{renderLetter??=buildLetter()}catch(e){console.warn(e);usePaperHowler();return}
 letterRendering=true;
 function update(ms){
  if(!spell.open||stage.hidden||!renderLetter){letterRendering=false;return}
  renderLetter(reduced.matches?0:ms*.001,level);
  letterFrame=requestAnimationFrame(update);
 }
 letterFrame=requestAnimationFrame(update);
}
// Use the same PNG the voice viewer shows, fitted inside the moving mouth without cropping.
function paintHowlerPostcard(ctx,image,W,H){
 if(!image.complete||!image.naturalWidth||!image.naturalHeight)return false;
 const scale=Math.min(W*.76/image.naturalWidth,H*.78/image.naturalHeight);
 const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(image,(W-w)/2,(H-h)/2,w,h);
 return true;
}
function buildLetter(){
 const T=THREE,R=new T.WebGLRenderer({canvas:stage,alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 stage.addEventListener('webglcontextlost',e=>{e.preventDefault();usePaperHowler();},{once:true});
 R.setSize(innerWidth<550?780:1120,innerWidth<550?702:1008,false);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,10/9,.1,40),book=new T.Group();
 scene.add(book);cam.position.set(0,.25,11.35);cam.lookAt(0,0,0);
 const page=document.createElement('canvas');page.width=1024;page.height=1280;
 const ctx=page.getContext('2d'),tex=new T.CanvasTexture(page);tex.anisotropy=4;
 let last='',voicePostmark=-1,lastPortrait=-1;
 const voiceStamp=new Image();
 voiceStamp.onload=()=>{last=null};
 function write(){
 lastPortrait=voicePortraitRevision;
 if(voicePostmark!==state.postmark){
   voicePostmark=state.postmark;
   const stamp=resultCard.querySelector('.postage-stamp');
   const src=getComputedStyle(stamp).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
   if(src)voiceStamp.src=src;
   else voiceStamp.removeAttribute('src');
 }
 const gbg=ctx.createLinearGradient(0,0,1024,1280);
 gbg.addColorStop(0,'#fffdf4');gbg.addColorStop(0.55,'#fcf4e2');gbg.addColorStop(1,'#f6e8cc');
 ctx.fillStyle=gbg;ctx.fillRect(0,0,1024,1280);
 if(paintHowlerPostcard(ctx,voicePortrait,page.width,page.height)){
  stage.dataset.voiceSurface='postcard';
  tex.needsUpdate=true;last=voiceText;return;
 }
 stage.dataset.voiceSurface='text';
 // North Pole Airmail diagonal stripes along left & right edges to match Hero & Result Postcard
 ctx.save();
 for(const edgeX of [0, 996]){
  ctx.save();ctx.beginPath();ctx.rect(edgeX,0,28,1280);ctx.clip();
  ctx.fillStyle='#fff3dc';ctx.fillRect(edgeX,0,28,1280);
  for(let sy=-60;sy<1340;sy+=56){
   ctx.fillStyle='#c6343c';ctx.beginPath();ctx.moveTo(edgeX,sy);ctx.lineTo(edgeX+28,sy+14);ctx.lineTo(edgeX+28,sy+30);ctx.lineTo(edgeX,sy+16);ctx.closePath();ctx.fill();
   ctx.fillStyle='#255c52';ctx.beginPath();ctx.moveTo(edgeX,sy+28);ctx.lineTo(edgeX+28,sy+42);ctx.lineTo(edgeX+28,sy+58);ctx.lineTo(edgeX,sy+44);ctx.closePath();ctx.fill();
  }
  ctx.restore();
 }
 ctx.strokeStyle='rgba(186,145,78,0.42)';ctx.lineWidth=3;ctx.strokeRect(42,36,940,1208);
 // Match the postage on the folded postcard.
 ctx.fillStyle='#a63a2c';ctx.font='bold 24px Georgia,serif';ctx.textAlign='left';
 ctx.fillText('★  NORTH POLE POST  ★',86,96);
 if(voiceStamp.complete&&voiceStamp.naturalWidth)ctx.drawImage(voiceStamp,792,50,162,126);
 ctx.restore();
 ctx.fillStyle='#321d1a';ctx.textAlign='left';
 let size=96,lines=[];
 do{ctx.font=size+'px Kalam,serif';lines=[''];
 for(const token of voiceText.split(/(\s+|[\u3400-\u9fff])/u)){
 if(ctx.measureText(lines.at(-1)+token).width>760)lines.push('');
 lines[lines.length-1]+=token
 }
 if(lines.length*size*1.16<860)break;size-=4
 }while(size>34);
 let y=615-(lines.length-1)*size*.54;
 lines.forEach((l,i)=>ctx.fillText(l.trim(),128+6*Math.sin(i*7),y+i*size*1.08,768));
 ctx.fillStyle='#9c3326';ctx.font='italic 62px Kalam,serif';ctx.textAlign='center';
 ctx.fillText('Merry Christmas!',512,1150,680);
 tex.needsUpdate=true;last=voiceText
 }
 document.fonts.load('83px Kalam').then(()=>last='');
 const shapes=[],sin=Math.sin,cos=Math.cos,abs=Math.abs,pow=Math.pow;
 let h=1.7,A=0,t=0,sw=0;
 function surface(n,m,color,fn,ink=false,satin=false){
 const geom=new T.PlaneGeometry(1,1,n,m),pos=geom.attributes.position,oc=new T.BufferAttribute(new Float32Array(pos.count),1);
 geom.setAttribute('shade',oc);
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{sheet:{value:tex},tint:{value:new T.Vector3(...color)}},
 vertexShader:'attribute float shade; varying float ao; varying vec2 st; varying vec3 N; void main(){st=uv;ao=shade;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D sheet; uniform vec3 tint; varying vec3 N; varying vec2 st; varying float ao;
 void main(){vec3 n=normalize(N);if(n.z<0.)n=-n;
 vec3 l=normalize(vec3(-.55,.88,.65));float diff=.78+.27*dot(l,n)+.08*n.z;
 float spec=pow(max(dot(normalize(l+vec3(0.,0.,1.)),n),0.),${satin?'16.':'32.'});
 float noise=fract(sin(dot(floor(st*vec2(970.,950.)),vec2(12.9898,78.233)))*43758.5453)-.5;
 vec3 c=tint*${ink?'texture2D(sheet,st).rgb':'vec3(1.)'};
 gl_FragColor=vec4((c*diff+spec*${satin?'.25':'.08'}+noise*.044)*ao,1.);}`});
 const mesh=new T.Mesh(geom,material);mesh.frustumCulled=false;book.add(mesh);
 shapes.push(()=>{let k=0;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 const [x,y,z,q=1]=fn(2*i/n-1,j/m);
 pos.setXYZ(k,x,y,z);oc.setX(k++,q)
 }pos.needsUpdate=oc.needsUpdate=true;geom.computeVertexNormals()})
 }
 const red=[.11,.35,.285],lining=[1,.988,.958],fold=(u)=>abs((u+1)*6-Math.round((u+1)*6));
 function spine(v){return -.80+.69*cos(2*Math.PI*(v-.47))+.13*sin(v*11)+.1*A}
 surface(14,30,red,(u,v)=>[u*2.18,(1-2*v)*h,spine(v)-.15+.20*pow(u,4),.52+.39*abs(u)-.16*sin(v*6)]);
 surface(20,38,lining,(u,v)=>[u*1.85,(1-2*v)*(h-.07),spine(v)+.09+.13*u*u+.025*sin(14*u+4*v),1.07-.34*pow(abs(2*v-1),2)-.15*Math.exp(-40*(u-.1)*(u-.1))*v],true);
 for(const s of [-1,1]){
 surface(30,10,red,(u,v)=>{
 const edge=pow(abs(u),5),peak=pow(Math.max(0,1-abs(u+.55)/.34),1.7),dip=Math.max(0,1-abs(u-.51)/.19);
 const lift=s===1?(.62*peak+.32*pow(Math.max(0,u),11)+.12*dip):.09*edge;
 return [u*(2.18+.08*v),s*(h+lift*pow(v,3)-.22*v+.08*sin(u*3+1)*v+.045*sin(v*4)),(spine(s===1?0:1)-.15+.20*pow(u,4))*(1-v)+v*(1.23+.18*pow(u,4)),1-.18*(1-v)-.11*edge]
 });
 surface(32,8,lining,(u,v)=>{
 const crease=fold(u),width=1.82+.04*sin(v*3),edge=pow(abs(u),3);
 return [u*width,s*(h-.27-v*(.45+.07*cos(u*4))+.08*sin(u*3+1)),1.02+.13*edge+.006*sin(v*2.7)-.025*crease+.06*sin(u*4),.98-.22*pow(1-v,3)-.08*crease]
 });
 surface(32,8,lining,(u,v)=>[u*1.82,s*(h-.07-.20*v+.08*sin(u*3+1)*v-.14*sin(v*3)),(spine(s===1?0:1)+.09+.13*u*u)*(1-v)+v*(1.02+.13*pow(abs(u),3)-.025*fold(u)+.06*sin(u*4)),.6+.27*v])
 }
 surface(14,28,[.86,.66,.28],(u,v)=>{
 const tip=Math.max(0,1-abs(u))*Math.max(0,v-.88);
 return [.195*u+.17*v+.16*sin(v*4+t*3)*v,.08-v*(h+.19)+tip*1.42+.12*u*v+.10*sw*v*v,spine(.48)+.15+v*2.60+.22*sin(v*5.8)+.22*sw*v-.08*u*v+.03*cos(u*2.1),.93+.10*cos(v*16)-.25*pow(1-v,6)-.18*pow(abs(u),12)]
 },false,true);
 return (time,amp)=>{
 if(last!==voiceText||voicePostmark!==state.postmark||lastPortrait!==voicePortraitRevision)write();
 t=time;A+=.67*(amp-A);sw=.5*sin(7*t)+.5*A;
 h=1.07+[2.05,1.39,1.81][tone]*A+.10*sin(t*3);
 book.rotation.set(.265+.06*cos(t*2.6)-A*.06+lookPitch,.44+.16*sin(t*1.85)+A*.09+lookYaw,.06*sin(t*3.4)-.04+A*.042*sin(21*t));
 book.position.y=.08*sin(3*t)+.15*A+.14;
 shapes.forEach(f=>f());R.render(scene,cam)
 }
}
function halt(keepHowler=false){
 voiceRun++;clearTimeout(voiceStartTimer);voiceEndedDuringEntrance=null;cancelAnimationFrame(frame);disconnectNarration?.();disconnectNarration=null;if(source){source.onended=source.onerror=null;source.pause();source.removeAttribute("src");source=null}
 if(utter){utter=null;speechSynthesis.cancel()}
 spell.classList.remove('live');if(!keepHowler){showVoiceRest();mouth(0)}play.textContent='Play again';info.textContent='Choose a reading style';
}
function styleVoice(i){
 tone=i;spell.dataset.tone=i;modes.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
// Built-in English readings synthesized locally using Piper, en_US-lessac-medium.
const readings=/* @embed readings.json */{};
const _audioUrls=new Map();
function getAudioUrl(key,b64){
 let url=_audioUrls.get(key);
 if(!url){
  const bin=atob(b64),bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
  _audioUrls.set(key,url);
 }
 return url;
}
window.addEventListener('pagehide',()=>{_audioUrls.forEach(u=>URL.revokeObjectURL(u));_audioUrls.clear();});
/* @embed voice-effects.js */
let disconnectNarration;
const synth=window.speechSynthesis;
synth?.getVoices();
// Start playback inside the user's tap. Waiting for the illustration or
// entrance animation here loses the media gesture on iOS.
function speakLetter(){
 const language=/\p{Script=Hiragana}|\p{Script=Katakana}/u.test(voiceText)?'ja-JP':/\p{Script=Han}/u.test(voiceText)?'zh-CN':activeLanguage==='es'?'es-ES':'en-US';
 halt(voiceEntrance||!restingVoice);delete info.dataset.error;const id=voiceRun;
 const fail=message=>{if(id===voiceRun){halt(voiceEntrance);info.dataset.error='1';info.textContent=message}};
 const blocked=()=>fail('Voice could not start. Tap Play again to retry.');
 function started(){
  if(id!==voiceRun)return false;
  clearTimeout(voiceStartTimer);info.textContent='Reading aloud';
  if(!voiceEntrance)showVoiceHowler();
  return true;
 }
 function finished(){
  if(id!==voiceRun)return;
  clearTimeout(voiceStartTimer);
  if(voiceEntrance){voiceEndedDuringEntrance=id;return}
  endHowler(id);
 }
 spell.classList.add('live');play.textContent='Stop';info.textContent='Preparing voice…';
 voiceStartTimer=setTimeout(blocked,5200);
 const style=narrationStyles[tone]||narrationStyles[0];
 if(preferVoiceDevice||!Object.hasOwn(readings,voiceText)){
  if(!synth||!window.SpeechSynthesisUtterance)return fail('No voice available for this text. Check your device speech settings.');
  try{
   const u=utter=new SpeechSynthesisUtterance(voiceText);
   const best=chooseNarrator(synth.getVoices(),language,style);
   if(best)u.voice=best;
   u.lang=best?.lang||language;styleDeviceReading(u,style);
   u.onstart=()=>{if(!started())return;const tick=()=>{if(id!==voiceRun)return;mouth(.51+.34*Math.sin(performance.now()/65));frame=requestAnimationFrame(tick)};tick()};
   u.onerror=blocked;u.onend=()=>{if(id===voiceRun){utter=null;finished()}};
   synth.speak(u);
  }catch{blocked()}
  return;
 }
 const [clip,levels]=readings[voiceText];
 try{
  const sound=source=new Audio(getAudioUrl(voiceText,clip));
  styleRecording(sound,style);
  const appleTouch=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(!appleTouch)disconnectNarration=connectNarration(sound,style);
  const failedClip=()=>{if(id===voiceRun){preferVoiceDevice=Boolean(synth&&window.SpeechSynthesisUtterance);blocked()}};
  sound.onerror=failedClip;
  sound.onended=()=>{if(id===voiceRun){source=null;finished()}};
  Promise.resolve(sound.play()).then(()=>{
   if(!started())return;
   function tick(){if(id!==voiceRun)return;mouth(Math.min(1,1.26*(levels[Math.floor(sound.currentTime*25)]||0)/100));frame=requestAnimationFrame(tick)}tick();
  },failedClip);
 }catch{blocked()}
}
modes.forEach((b,i)=>b.onclick=()=>{if(turning||voiceEntrance)return;prepareNarrator();clearHowlerShards();selection=i;if(voiceCardOwner)talking.classList.add('voice-chosen');styleVoice(i);speakLetter()});
play.onclick=()=>{if(progress<1||turning||voiceEntrance)return;if(spell.classList.contains('live'))halt();else{prepareNarrator();clearHowlerShards();speakLetter()}};
spell.onclose=()=>{
 cancelAnimationFrame(paperFlight);voiceEntrance=false;clearHowlerShards();releaseLook();halt();clearVoicePortrait();voiceCardData=null;
 christmasMusic.voice(false);syncSnow();
 if(voiceReturnFolio&&folio.open)folioRead.focus({preventScroll:true});else spell._opener?.focus?.({preventScroll:true});
 voiceReturnFolio=false;
};
pick('.dismiss').onclick=home;
spell.oncancel=e=>{e.preventDefault();home()};
const dockMicIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6"/></svg>';
for(const section of [screenResult,screenBuilder,screenUnwrap]){
 const b=document.createElement('button');b.className='voiceBtn voice-wand';b.type='button';
 b.innerHTML=section===screenResult
  ? dockMicIcon+'<span>Voice</span>'
  : wandIcon+'<span>Voice card</span>';
 (section===screenResult?exportRow:section.querySelector('.photoAction')).before(b);
 b.onclick=()=>{
 const d=section===screenUnwrap?state.unwrapData:null;
 shareVoice.hidden=(section===screenResult&&isStrangerMode())||document.documentElement.hasAttribute('data-stranger-preview');
 voiceCardOwner=!d;voiceCardData=d||cardData();preferVoiceDevice=false;
 voiceText=voiceCardData.m||voiceCardData.e.join(' ');
 pick('blockquote').textContent=voiceText;
 styleVoice([0,1,2].includes(d?.v)?d.v:selection);
 prepareNarrator();setVoiceBackLabel(spell,pendingFolioVoice?'Back to card':section===screenBuilder?'Back to editor':'Back to card');
 startFoldVoice(section===screenUnwrap?unwrapCard:section===screenBuilder?builderCard:resultCard)
 }
}

function renderUnwrap() {
        const data = state.unwrapData || {
          k: state.role,
          e: state.emojis,
          m: state.message.trim(),
          f: state.sender.trim() || ROLES[state.role].defaultSign,
          r: state.ref || ''
        };
        const role = ROLES[data.k] || ROLES.bestie;
        applyCardTheme(unwrapCard, role.key);
        paintOccasion(unwrapCard,data.occasion);
        paintArtworkColor(unwrapCard.querySelector('.village'),'recipient-scene-color',data.artColor);
        unwrapRoleTag.textContent = `${role.icon} ${role.name}`;
        screenUnwrap.querySelector('.voice-wand span').textContent=uiPhrase(data.voice===true?'Play voice card':'Voice card');
        unwrapFromBadge.textContent = `From ${data.f}`;
        unwrapToHeading.textContent = (typeof data.to==='string'&&data.to)||role.toLabel.replace('To:', 'To');
        unwrapStampIcon.textContent = role.icon;
        unwrapEmojiDisplay.textContent = data.e.join(' ');
        revealedRealText.textContent = data.m;
        revealedSignoff.textContent = `— ${data.f}`;
        paintRich([unwrapToHeading,revealedRealText,revealedSignoff],data.rich,[unwrapToHeading.textContent,data.m,data.f]);
        if (data.r) {
          revealedRefBadge.textContent = data.r;
          revealedRefBadge.classList.remove('hidden');
        } else {
          revealedRefBadge.classList.add('hidden');
        }

        friendGuessInput.value = '';
        unwrapGuessWrap.classList.add('hidden');
        unwrapScratchHelper.classList.remove('hidden');
        unwrapRevealedArea.classList.add('hidden');
        unwrapBackEditWrap.hidden=true;
        screenUnwrap.classList.toggle('friend-preview',state.cameFromBuilder);
        syncFriendDock(state.cameFromBuilder);
        screenUnwrap.toggleAttribute('data-no-foil',state.cameFromBuilder&&data.scratch!==true);
        btnBackToBuilder.querySelector('[data-back-label]').textContent=uiPhrase(state.previewFrom==='builder'?'Back to editor':'Back to card');

        unwrapCard.classList.remove('asking','solved');
        unwrapCard.querySelectorAll('.riddle,.optional-card-clue').forEach(n=>n.remove());
        screenUnwrap.classList.add('locked');
        state.lastGuess='';state.lastScore=null;
        fitText(unwrapCard);
        // The chat already animated the envelope; show the actual card, not another reveal flow.
        if(window.parent!==window&&location.pathname==='/c/'&&new URLSearchParams(location.hash.slice(1)).has('post')){
          unwrapEmojiDisplay.hidden=!data.e.length;
          unwrapScratch.paintFoil(role.foilColors);
          autoReveal(true);
          return;
        }
        const fullReading=readLongCard(data);
        unwrapCard.classList.toggle('long-card-read',fullReading);
        if(fullReading){
          // Don't allocate a giant scratch surface. Keep the optional clue on the card.
          if(cardClueOrder(data)){
           unwrapCard.classList.add('asking');
           addInlineClue(unwrapCard,data,()=>{
            unwrapCard.classList.remove('asking');
            finishUnwrapReveal();
           });
           unwrapScratchHelper.classList.add('hidden');
           christmasMusic.opened();
          }else finishUnwrapReveal();
          return;
        }
        unwrapScratch.paintFoil(role.foilColors);
        if(data.scratch===true&&data.foldFormat!=='portrait'||reduced.matches&&cardClueOrder(data)){
          if(cardClueOrder(data))addInlineClue(unwrapCard,data);
          christmasMusic.opened();
        }else unfold(true);
      }

      function finishUnwrapReveal() {
 if(/^#card=/.test(location.hash)&&state.unwrapData)window.xmasMeasure?.('card_reveal_complete');
 screenUnwrap.classList.remove("locked");
        const data = state.unwrapData || {
          k: state.role,
          e: state.emojis,
          m: state.message.trim(),
          f: state.sender.trim() || ROLES[state.role].defaultSign,
          r: state.ref || ''
        };
        const role = ROLES[data.k] || ROLES.bestie;
        const guess = friendGuessInput.value.trim();
        if(guess)state.lastGuess = guess;

        unwrapGuessWrap.classList.add('hidden');
        unwrapScratchHelper.classList.add('hidden');

        if (guess&&data.m.trim()) {
          const result = computeTelepathy(guess, data.m);
          state.lastScore = result.score;
          telepathyScore.textContent = `${result.score}%`;
          telepathyVerdict.textContent = result.verdict;
          revealedGuessText.textContent = `“${guess}”`;
          telepathyBanner.classList.remove('hidden');
          guessCompareBox.classList.remove('hidden');
          unwrapRevealedArea.classList.remove('hidden');
        } else {
          state.lastScore = null;
          telepathyBanner.classList.add('hidden');
          guessCompareBox.classList.add('hidden');
          unwrapRevealedArea.classList.add('hidden');
        }

        if (!silentOpen)christmasMusic.openedAfter(celebrateLandedCard(unwrapCard,screenUnwrap,data.occasion==='new-year'?['#ffe4ac','#fff5df','#87dabb','#aedaff','#ff9dba']:role.confettiColors));
      }

      // =========================================================
      // 10. EVENT LISTENERS
      // =========================================================
      btnStart.addEventListener('click', event => openBlindBox(false,event));
      const heroMail = document.querySelector('#screen-hero .mail');
      if (heroMail) {
        installHeroCoverGesture(heroMail);
        installHeroPairSelection(heroMail);
        installHeroAuto(heroMail);
        const triggerHeroDraw = event => {
          if(isUnboxing||heroMail.classList.contains('drawing'))return;
          christmasMusic.open(event);
          heroMail.classList.add('drawing');
          setTimeout(() => { heroMail.classList.remove('drawing'); openBlindBox(false); }, 130);
        };
        heroMail.addEventListener('click',e=>{
          if(!e.target.closest('#hero-wax-shuffle'))triggerHeroDraw(e);
        });
      }
      btnDrawBlindbox.addEventListener('click', event => {
        if(boxSession)return boxSession.next();
        if(endCard(true))openBlindBox(true,event);
      });

      btnResultHome.addEventListener('click', () => {
        if(boxSession&&snapshot&&!endCard(true))return;
        try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
        showScreen('hero');
      });

      btnResultPeek.addEventListener('click', () => {
        if(screenResult.classList.contains('locked')&&!resultScratch.isRevealed())resultScratch.forceReveal();
      });

      btnResultCopy.addEventListener('click',shareCard);

      btnResultRedraw.addEventListener('click', event => boxSession?boxSession.next():openBlindBox(true,event));
      const recipient=byId('recipient');
recipient.oninput=()=>{
 const name=recipient.value.trim();
 if(snapshot){
  resultRoleHeading.textContent=name||ROLES[state.role].toLabel.replace('To:', 'To');
  fitText(resultCard);
 }else state.recipient=name;
};
const row=document.createElement('div');row.className='editRow';
const talking=screenResult.querySelector('.voiceBtn');
screenResult.append(row);row.append(btnResultCustomize,talking);

btnResultCustomize.textContent=uiPhrase('Edit');
const editable=[resultRoleHeading,resultMessageDisplay,resultSignoffDisplay];
const titles=['Recipient','Message','Signature'], limits=[28,null,32];
const cover=resultCard.querySelector('.village');
function paintArtworkColor(element,id,value){
 if(!element)return;
 const color=cleanArtColor(value);
 if(color)element.style.filter=installColorFilter(document,id,color);
 else element.style.removeProperty('filter');
}
async function tintPicture(image,value){
 const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);
 const p=g.getImageData(0,0,c.width,c.height),m=colorMatrix(value).split(' ').map(Number),d=p.data;
 for(let i=0;i<d.length;i+=4){const r=d[i],gg=d[i+1],b=d[i+2];d[i]=m[0]*r+m[1]*gg+m[2]*b+m[4]*255;d[i+1]=m[5]*r+m[6]*gg+m[7]*b+m[9]*255;d[i+2]=m[10]*r+m[11]*gg+m[12]*b+m[14]*255}
 g.putImageData(p,0,0);image.src=c.toDataURL('image/png');await image.decode();
}
function bindArtColor(element,get,change,finished=()=>{}){
 element.style.touchAction='none';element.style.cursor='move';element.tabIndex=0;element.draggable=false;
 const label=()=>({zh:'上下调饱和度，左右调冷暖，双击还原',ja:'上下で彩度、左右で色温度、ダブルタップで戻す',es:'Arrastra para cambiar saturación y temperatura; doble toque para restaurar'}[String(activeLanguage).slice(0,2)]||'Drag up/down for saturation, left/right for warmth; double-click to reset');
 const localize=()=>{element.title=label();element.setAttribute('aria-label',label())};
 localize();document.addEventListener('xmas-language-change',localize);
 let drag=null,movedUntil=0,lastTap=0,clickTimer;
 const commit=(value,axis)=>{change(value);const lang=String(activeLanguage).slice(0,2),words={zh:['饱和度','冷暖','原色'],ja:['彩度','色温度','元の色'],es:['Saturación','Temperatura','Color original']}[lang]||['Saturation','Warmth','Original color'];
  showNearbyFeedback(element,axis==='y'?words[0]+' '+value[0]+'%':axis==='x'?words[1]+' '+(value[1]>0?'+':'')+value[1]:words[2])};
 element.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:safeColor(get()),axis:null};element.setPointerCapture(e.pointerId)});
 element.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.axis){if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y'}clearTimeout(clickTimer);commit(dragColor(drag.start,dx,dy,drag.axis),drag.axis);movedUntil=performance.now()+350});
 const end=e=>{if(drag?.id!==e.pointerId)return;if(drag.axis){movedUntil=performance.now()+350;finished()}drag=null};
 element.addEventListener('pointerup',end);element.addEventListener('pointercancel',end);element.addEventListener('lostpointercapture',end);
 // Preserve the existing tap-to-edit action, suppress it after a drag or reset.
 element.addEventListener('click',e=>{const now=performance.now();if(now<movedUntil){e.preventDefault();e.stopImmediatePropagation();return}
  if(e.detail===0)return;
  if(now-lastTap<320&&lastTap){clearTimeout(clickTimer);lastTap=0;e.preventDefault();e.stopImmediatePropagation();commit(neutralColor());finished();return}
  lastTap=now;if(element.onclick){const handler=element.onclick;e.preventDefault();e.stopImmediatePropagation();clickTimer=setTimeout(()=>{lastTap=0;handler.call(element,e)},330)}
 },true);
 element.addEventListener('keydown',e=>{const keys={ArrowUp:[0,-8,'y'],ArrowDown:[0,8,'y'],ArrowLeft:[-8,0,'x'],ArrowRight:[8,0,'x']};if(e.key==='Home'){e.preventDefault();commit(neutralColor());finished()}else if(keys[e.key]){e.preventDefault();commit(dragColor(safeColor(get()),...keys[e.key]),keys[e.key][2]);finished()}});
}
bindArtColor(cover,()=>state.artColor,value=>{state.artColor=cleanArtColor(value);paintArtworkColor(cover,'friend-scene-color',state.artColor)},()=>{if(!snapshot)boxSession?.store()});

const palette=['#9d3024','#193f38','#30578c','#905b15'];
let snapshot=null,activeText,storedRange;
function validated(runs,txt){
 return Array.isArray(runs)&&runs.length<=400&&runs.every(r=>Array.isArray(r)&&typeof r[0]==='string'&&Number.isInteger(r[1])&&(r[2]===''||palette.includes(r[2])))&&runs.map(r=>r[0]).join('')===txt?runs:[[txt,0,'']]
}
function paintRich(nodes,rich,values,edit=false){
 nodes.forEach((el,i)=>{
  el.replaceChildren();
  if(i===1&&!String(values[i]??'').trim())return;
  if(!edit&&i)el.append(i===1?'“':'— ');
  for(const [txt,f,c] of validated(rich?.[i],values[i])){
   const span=document.createElement('span');span.textContent=txt;
   if(f&1)span.style.fontWeight='bold';
   if(f&2)span.style.fontStyle='italic';
   if(f&4)span.style.textDecoration='underline';
   if(c)span.style.color=c;
   el.append(span)
  }
  if(!edit&&i===1)el.append('”')
 })
}
const _colorCtx=document.createElement('canvas').getContext('2d');
function collect(el){
 const out=[];
 function walk(node,flags=0,color=''){
  if(node.nodeType!==3&&node.nodeType!==1)return;
  if(node.nodeType===3||node.nodeName==='BR'){
   const text=node.nodeType===3?node.data.replace(/\u00a0/g,' '):'\n';
   if(text)out.push([text,flags,color]);return
  }
  const st=node.style,tag=node.nodeName;
  if(/^(B|STRONG)$/.test(tag)||/bold|[6-9]00/.test(st.fontWeight))flags|=1;
  if(/^(I|EM)$/.test(tag)||st.fontStyle==='italic')flags|=2;
  if(tag==='U'||st.textDecoration.includes('underline'))flags|=4;
  const col=node.getAttribute('color')||st.color;
  if(col){_colorCtx.fillStyle='#000000';_colorCtx.fillStyle=col;if(palette.includes(_colorCtx.fillStyle))color=_colorCtx.fillStyle}
  if((tag==='DIV'||tag==='P')&&out.length&&!out.at(-1)[0].endsWith('\n'))out.push(['\n',0,'']);
  node.childNodes.forEach(n=>walk(n,flags,color))
 }
 el.childNodes.forEach(n=>walk(n));
 while(out.length&&!(out[0][0]=out[0][0].trimStart()))out.shift();
 while(out.length&&!(out.at(-1)[0]=out.at(-1)[0].trimEnd()))out.pop();
 return out
}
const bar=document.createElement('div');bar.id='inkbar';
bar.innerHTML='<button data-c="bold" title="Bold"><b>B</b></button><button data-c="italic" title="Italic"><i>I</i></button><button data-c="underline" title="Underline"><u>U</u></button>'+palette.map((c,i)=>'<button aria-label="'+['Red','Green','Blue','Gold'][i]+'" data-c="foreColor" data-v="'+c+'" style="--ink:'+c+'"></button>').join('')+'<button data-c="removeFormat" title="Clear formatting">Clear</button>';
resultCard.before(bar);
document.addEventListener('selectionchange',()=>{
 if(!snapshot)return;
 const sel=getSelection(),el=editable.find(e=>e.contains(sel.anchorNode)&&e.contains(sel.focusNode));
 if(el&&sel.rangeCount){activeText=el;storedRange=sel.getRangeAt(0).cloneRange()}
});
bar.onmousedown=e=>e.preventDefault();
bar.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(!activeText||!storedRange){showToast('Select some text on the card first.');return}
 const r=storedRange;activeText.focus({preventScroll:true});const sel=getSelection();sel.removeAllRanges();sel.addRange(r);
 document.execCommand(b.dataset.c,false,b.dataset.v||null)
};
editable.forEach((el,i)=>{
 el.setAttribute('aria-label',titles[i]);el.dataset.hint=i===1?uiPhrase('Message (optional)'):uiPhrase(titles[i]);
 el.onpaste=e=>{if(snapshot){e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain').replace(i===1?/\r/g:/[\r\n]/g,' '))}};
 el.ondrop=e=>{if(snapshot)e.preventDefault()};
 el.onbeforeinput=e=>{if(snapshot&&!e.isComposing&&['insertParagraph','insertLineBreak'].includes(e.inputType)){e.preventDefault();if(i===1)document.execCommand('insertLineBreak');else el.blur()}}
});
/* @embed writing-desk.js */
/* @embed emoji-globe.js */
/* @embed emoji-flight.js */
const directEmoji=resultEmojiDisplay;
directEmoji.dataset.hint='Add emoji';
directEmoji.onpaste=e=>{if(snapshot){e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain').replace(/[\r\n]+/g,' '))}};
directEmoji.addEventListener('input',()=>{if(snapshot)state.emojiManual=true});
function updateWishEmoji(text,force=false){
 if(!force&&(state.emojiManual||clueEnabled.checked))return;
 const next=suggestWishEmojis(text);
 if(!next&&!force)return;
 state.emojis=next||fillCardEmojis(textToEmojis(text));
 state.activeSlotIndex=null;
 renderBuilder();
 fitText(resultCard);
}
const draftFoldNote=document.createElement('p');
 draftFoldNote.className='draft-auto-fold';draftFoldNote.setAttribute('role','status');draftFoldNote.hidden=true;
 resultCard.before(draftFoldNote);
 function updateDraftFold(text){
  const full=automaticFoldFormat(text)==='portrait';
  draftFoldNote.hidden=!full;
  if(full&&!draftFoldNote.textContent)quizLabel(draftFoldNote,'Long message · Using the full portrait fold');
  if(!full)draftFoldNote.textContent='';
 }
 function updateDraftMessage(){
  if(!snapshot)return;
  const text=resultMessageDisplay.innerText;
  if(isStrangerMode()){snapshot.strangerWishDraft=text;fitText(resultCard);return}
  updateDraftFold(text);updateWishEmoji(text);
 }
 resultMessageDisplay.addEventListener('input',e=>{if(!e.isComposing)updateDraftMessage()});
 resultMessageDisplay.addEventListener('compositionend',updateDraftMessage);
 directEmoji.ondrop=e=>{if(snapshot)e.preventDefault()};
directEmoji.onkeydown=e=>{if(snapshot&&e.key==='Enter'){e.preventDefault();directEmoji.blur()}};
function beginCard(recipientRole=null){
 clearDrawBackup();
 window.xmasMeasure?.('card_start');
 stopPencilPreview?.();
 const fromHero=!screenHero.classList.contains('hidden');
 if(fromHero){
  resetMaker();
  drawStationery();
  newDelivery(recipientRole??state.role);
  if(recipientRole==='santa'){
   const role=ROLES.santa;
   const starter=templatesFor(role).find(t=>t.presetId==='1-santa');
   if(starter)applyTemplate(role,starter,true);
  }
  showScreen('result');
 }
 if(!recipientMode)recipientMode='friend';
 if(isStrangerMode())applyStrangerPresentation();
 resultCard.classList.remove("asking","solved");resultCard.querySelector(".riddle")?.remove();screenResult.classList.remove("locked");autoReveal(false);
 const values=[resultRoleHeading.textContent,state.message.trim(),state.sender.trim()||ROLES[state.role].defaultSign];
 snapshot={applied,design,scratchMode,fromHero,fromCollection:!!boxSession||screenResult.hasAttribute('data-gallery-print'),original:{...state,emojis:[...state.emojis]}};
 updateBookTools();activeText=storedRange=null;
 screenResult.classList.add('writing');
 editorHeader.append(btnResultCustomize);
 btnResultCustomize.textContent=uiPhrase('Done');
 resetClueEditor();
 draftFoil.checked=scratchMode;syncFoilEditor();
 renderBuilder();
 paintDraft(values);
 emojiFlight.refresh();
 if(isStrangerMode())prepareStrangerEmojiTools();
 showMakerStep();
 resultViewport.scrollTop=0;
 lift();
}
function paintDraft(values=[state.recipient||ROLES[state.role].toLabel.replace('To:', 'To'),state.message,state.sender]){
 if(snapshot&&isStrangerMode()&&snapshot.strangerWishDraft!==undefined)values=[values[0],snapshot.strangerWishDraft,values[2]];
 paintRich(editable,state.rich,values,true);
 if(isStrangerMode())draftFoldNote.hidden=true;else updateDraftFold(values[1]);
 recipient.value=state.recipient||'';
 directEmoji.textContent=state.emojis.join(' ');
 for(const el of editable)el.contentEditable=isStrangerMode()&&el!==resultMessageDisplay?'false':'true';
 directEmoji.contentEditable='true';
 fitText(resultCard);
}
function syncDraft(){
  if(isStrangerMode()){
   if(!convertStrangerInput()||!convertStrangerWish())return false;
   const icons=graphemes(directEmoji.innerText.replace(/\s/g,''));
   if(!strangerCatalog||!strangerWish||!icons.length||icons.length>MAX_CARD_EMOJI||!icons.every(strangerCatalog.isAcceptedEmoji)||!strangerWish.validBrandRuns(icons)){
    openDeskPanel('Emoji');strangerStatus.textContent=uiPhrase('Use 1 to 16 emoji');strangerInput.focus({preventScroll:true});return false
   }
   state.emojis=icons;applyStrangerPresentation();return true;
  }
  const runs=editable.map(collect),texts=runs.map(rr=>rr.map(r=>r[0]).join(''));
  for(let i=0;i<3;i++){
   if(i!==1&&(!texts[i]||(limits[i]!==null&&texts[i].length>limits[i]))){
    showToast(uiPhrase(limits[i]===null?'Write a message first.':titles[i]+' must contain 1–'+limits[i]+' characters'));
    editable[i].focus();return false
   }
  }
  const str=directEmoji.innerText.replace(/\s/g,'');
  const icons=graphemes(str);
  if(icons.length<1||icons.length>MAX_CARD_EMOJI||(!texts[1]&&!icons.every(validMessageEmoji))){showToast(uiPhrase('Use 1 to 16 emoji'));directEmoji.focus();return false}
  const clue=clueEnabled.checked?cleanCardClue(clueFields.map(input=>input.value)):null;
  if(clueEnabled.checked&&(!clue||!icons.length)){
   openDeskPanel('Emoji');
   showToast(uiPhrase('Add emoji and three different answers, or turn the clue off.'));
   (icons.length?clueFields.find(input=>!input.value.trim())||clueFields[0]:directEmoji).focus();
   return false;
  }
  state.clue=clue;
  scratchMode=draftFoil.checked;
  if(state.message!==texts[1])state.ref='';
  [state.recipient,state.message,state.sender]=texts;
  if(state.recipient===ROLES[state.role].toLabel.replace('To:', 'To'))state.recipient='';
  const fixed=matchedMessages.get(state.message);
  if(fixed&&fixed!==design&&!snapshot.fromCollection)pairArtwork(fixed);
  state.emojis=icons;state.rich=runs;recipient.value=state.recipient
  return true
}
function endCard(save){
 if(save&&!syncDraft())return false;
 if(!save){
  Object.assign(state,snapshot.original);
  setPostmark(state.postmark);setCoverIndex(state.coverIndex);
  applied=snapshot.applied;scratchMode=snapshot.scratchMode;setDesign(snapshot.design);refreshPhoto();
 }
 closeTools();resultCard.classList.remove('draft-foil-enabled');strangerTools.hidden=true;draftFoldNote.hidden=true;
 for(const el of [...editable,directEmoji])el.removeAttribute('contenteditable');
 stopPencilPreview?.();screenResult.classList.remove('writing');
 snapshot=null;row.prepend(btnResultCustomize);btnResultCustomize.textContent=uiPhrase('Edit');
 renderResult();
 if(save){reviewed=true;handoff='';refreshStrangerAfterEdit();boxSession?.store()}
 showMakerStep();
 resultViewport.scrollTop=0;
 return true
}
btnResultCustomize.onclick=()=>snapshot?endCard(true):beginCard();
cancel.onclick=()=>{const fromHero=snapshot?.fromHero;if(endCard(false)&&fromHero)showScreen('hero')};

      btnResultPreview.addEventListener('click',event=>previewCard('result',event));

// Both screens use the same action-menu component; only the actions differ.
function makeCardActions(groups){
 const cardActions=document.createElement('details'),moreActions=document.createElement('summary'),actionPanel=document.createElement('div');
 cardActions.className='result-more';
 const label=document.createElement('span');label.className='result-action-label';quizLabel(label,groups.label??'More actions');
 moreActions.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>';
 moreActions.append(label);
 actionPanel.id=groups.id;actionPanel.className='result-menu-panel';
 moreActions.setAttribute('aria-controls',actionPanel.id);
 for(const actions of groups.items){
  const group=document.createElement('div');group.className='result-action-group';
  group.append(...actions);actionPanel.append(group);
 }
 cardActions.append(moreActions,actionPanel);
 const close=(focus=false)=>{if(!cardActions.open)return;cardActions.open=false;if(focus)moreActions.focus()};
 actionPanel.addEventListener('click',e=>{if(e.target.closest('button'))close(actionPanel.contains(document.activeElement))});
 document.addEventListener('pointerdown',e=>{if(!cardActions.contains(e.target))close()});
 cardActions.addEventListener('keydown',e=>{if(e.key==='Escape'&&cardActions.open){e.preventDefault();close(true)}});
 return cardActions;
}
function styleGiftAction(button,text){
 button.className='draw-again';
 button.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#ffedca" stroke-width="1.55" stroke-linejoin="round"><path fill="#f46670" d="M4 10h16v11H4z"/><path fill="#ff7b79" d="M2.5 7h19v4h-19z"/><path d="M12 7v14m0-14C7.2 7 5.8 5.4 6.7 3.6c1.1-2.2 4-.5 5.3 3.4Zm0 0c4.8 0 6.2-1.6 5.3-3.4-1.1-2.2-4-.5-5.3 3.4Z"/></svg><span></span>';
 quizLabel(button.lastElementChild,text);
}
const previousActions=btnResultRedraw.parentElement;
/* @embed result-wax-seal.js */
styleWaxRedraw(btnResultRedraw);
btnResultPreview.className='result-preview-direct';
btnResultPreview.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.7-6.5 10-6.5 10 6.5 10 6.5-3.7 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg><span></span>';
quizLabel(btnResultPreview.lastElementChild,'Preview');
row.append(btnResultRedraw,btnResultPreview,imageButton);
imageButton.setAttribute('aria-haspopup','dialog');
replay.remove();
imageButton.classList.add('send-primary');
previousActions.remove();exportRow.remove();

function receivedCardLink(data,path,hash,preview){
 // Forward an existing card intact, including its original framing and share art.
 if(!preview&&['/','/c/','/share/rabbit/'].includes(path)&&/^#card=[A-Za-z0-9_-]+$/.test(hash))
  return (typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)?location.origin:'https://animatedxmascards.com')+path+hash;
 return getCurrentCardUrl(data);
}
const friendRow=byId('recipient-actions');
const friendHeader=document.createElement('div');friendHeader.className='friend-preview-header';
const friendLeft=document.createElement('div');friendLeft.className='recipient-top-left';
const friendPreferences=document.createElement('div');friendPreferences.className='friend-preview-controls';
const previewSfx=screenResult.querySelector('#result-preferences .hero-sound');
if(previewSfx)friendPreferences.append(previewSfx.cloneNode(true));
friendHeader.append(friendLeft,friendPreferences);
screenUnwrap.prepend(friendHeader);
screenUnwrap.classList.add('recipient-redesign');
const friendVoice=screenUnwrap.querySelector('.voice-wand');
const friendImage=byId('friendImage');
function replayRecipientCard(event){
 if(!state.unwrapData||isUnboxing||folio.open)return;
 christmasMusic.open(event,true);
 playRecipientOpening(state.unwrapData);
}
const friendReplay=makeClueButton('Replay',replayRecipientCard,'card-back recipient-replay');
friendReplay.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 2.6 6.9M3 11V5m0 6h6"/><path d="m11 9 5 3-5 3z"/></svg><span></span>';
friendReplay.removeAttribute('data-quiz-label');
quizLabel(friendReplay.lastElementChild,'Replay');
friendVoice.innerHTML=dockMicIcon+'<span></span>';
quizLabel(friendVoice.lastElementChild,'Voice');
quizLabel(friendImage,'Copy link');
quizLabel(btnCopyResult,'Copy message');
styleWaxRedraw(btnRoastBack,'Send Back','recipientDockWax');
friendImage.classList.add('send-primary');
friendImage.onclick=()=>{
 const data=state.unwrapData;
 if(!data)return;
 const fromPreview=state.cameFromBuilder;
 const url=receivedCardLink(data,location.pathname,location.hash,fromPreview);
 // The original recipient link is known to work; do not re-encode it.
 if(fromPreview&&needsCardFile(url)){
  showNearbyFeedback(friendImage,'This card is too long to copy as a link. Return to the editor to save the card file.');
  return;
 }
 const message=fromPreview&&applied?'Link copied without the photo':'Card link copied!';
 copyText(url,message,friendImage,()=>window.xmasMeasure?.('card_link_copied'));
};
const dockReplay=makeClueButton('Replay',replayRecipientCard,'recipient-dock-replay');
dockReplay.innerHTML=friendReplay.querySelector('svg').outerHTML+'<span></span>';
dockReplay.removeAttribute('data-quiz-label');
quizLabel(dockReplay.lastElementChild,'Replay');
const dockSave=makeClueButton('Save',async()=>{
 const data=state.unwrapData;
 if(!data||dockSave.disabled)return;
 dockSave.disabled=true;
 dockSave.setAttribute('aria-busy','true');
 quizLabel(dockSave.lastElementChild,'Saving…');
 try{
  const blob=await makePicture(data);
  if(state.unwrapData!==data||screenUnwrap.classList.contains('hidden'))return;
  const url=URL.createObjectURL(blob);
  const imageLink=document.createElement('a');
  imageLink.href=url;imageLink.download='Christmas-Card.png';imageLink.hidden=true;
  document.body.append(imageLink);imageLink.click();imageLink.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  showNearbyFeedback(dockSave,'PNG download started');
 }catch{
  if(state.unwrapData===data)showNearbyFeedback(dockSave,'Could not save the image. Try again.');
 }finally{
  dockSave.disabled=false;dockSave.removeAttribute('aria-busy');quizLabel(dockSave.lastElementChild,'Save');
 }
},'recipient-dock-save');
dockSave.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-4-4 4 4 4-4M5 15v5h14v-5"/></svg><span></span>';
dockSave.removeAttribute('data-quiz-label');
quizLabel(dockSave.lastElementChild,'Save');
function copyWish(control){
 const data=state.unwrapData;
 if(data)copyText((data.m||data.e.join(' '))+'\n— '+data.f,'Message copied',control);
}
const dockCopy=makeClueButton('Copy message',()=>copyWish(dockCopy),'recipient-copy-message');
dockCopy.removeAttribute('data-quiz-label');
dockCopy.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 6V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1"/></svg><span></span>';
quizLabel(dockCopy.lastElementChild,'Copy message');
btnCopyResult.remove();
screenUnwrap.querySelector('.own-card')?.setAttribute('hidden','');
function syncFriendDock(preview){
 // In a preview the header leads back to the maker. For a received card it
 // already offers replay, leaving room for a local copy of the greeting.
 friendRow.replaceChildren(friendVoice,dockSave,btnRoastBack,preview?dockReplay:dockCopy,friendImage);
 quizLabel(btnRoastBack.lastElementChild,preview?'Edit':'Send Back');
 btnBackToBuilder.hidden=!preview;
 if(preview){
  friendLeft.replaceChildren(btnBackToBuilder);
 }else friendLeft.replaceChildren(friendReplay);
}

      btnBackHero.addEventListener('click', () => showScreen('result'));

      roleSelect.addEventListener('change',()=>loadRoleTemplate(roleSelect.value,0,true));
      btnRandomRoast.addEventListener('click', () => loadRoleTemplate(state.role, state.templateIdx + 1, false));

      btnMovieOnly.addEventListener('click', () => {
        const list = templatesFor(ROLES[state.role]);
        const movieIndices = list.map((t, i) => (t.ref ? i : -1)).filter((i) => i >= 0);
        if (movieIndices.length === 0) return;
        const nextIdx = movieIndices.find((i) => i > state.templateIdx) ?? movieIndices[0];
        loadRoleTemplate(state.role, nextIdx, false);

      });

      btnAutoEncode.addEventListener('click', () => {
        state.emojiManual=false;
        updateWishEmoji(resultMessageDisplay.innerText,true);
        showToast('Matched emojis to your message ✨');
      });

      btnRemoveSlot.addEventListener('click', () => {
        if (typeof state.activeSlotIndex === 'number' && state.emojis.length > 1) {
          state.emojiManual=true;
          state.emojis.splice(state.activeSlotIndex, 1);
          state.activeSlotIndex = null;
          renderBuilder();
        }
      });

      btnClosePicker.addEventListener('click', () => {
        state.activeSlotIndex = null;
        renderBuilder();
      });

      wishInput.addEventListener('input', (e) => {
        state.message = e.target.value;
        updateWishEmoji(state.message);
        const fixed=matchedMessages.get(state.message.trim());
        if(fixed&&fixed!==design&&!snapshot.fromCollection)pairArtwork(fixed);
        state.ref = '';
        builderRefBadge.classList.add('hidden');
      });

      senderInput.addEventListener('input', (e) => { state.sender = e.target.value; });

      btnCopyLink.addEventListener('click',shareCard);
      btnPreviewFriend.addEventListener('click',event=>{if(syncDraft()){closeTools();previewCard('builder',event)}});

      btnUnwrapNow.addEventListener('click', () => unwrapScratch.forceReveal());
      friendGuessInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') unwrapScratch.forceReveal();
      });

      btnRoastBack.addEventListener('click', event => {
        if(state.cameFromBuilder){
          btnBackToBuilder.click();
          if(!snapshot)beginCard();
          return;
        }
        if(snapshot)endCard(false);
        state.cameFromBuilder = false;
        const reverse=reverseFlight(state.unwrapData?.flight);
        state.unwrapData = null;
        try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
        if(reverse){
          showScreen('hero');beginCard('bestie');state.flight=null;emojiFlight.refresh();return;
        }
        openBlindBox(false,event);
      });

      btnCopyResult.addEventListener('click',()=>copyWish(btnCopyResult));

      btnBackToBuilder.addEventListener('click', () => {
        state.cameFromBuilder=false;state.unwrapData=null;
        showScreen('result');if(snapshot)paintDraft();
      });

      // =========================================================
      // 11. The voice letter owns its own snow above its paper.
      let spellSnowRaf=0;
      function syncSnow(){
        if(spellSnowRaf)cancelAnimationFrame(spellSnowRaf);
        spellSnowRaf=0;
        if(document.hidden||reduced.matches||!spell.open)return;
        function loop(ms){
          spellSnowRaf=0;
          if(document.hidden||reduced.matches||!spell.open)return;
          drawSpellSnow(ms);spellSnowRaf=requestAnimationFrame(loop);
        }
        spellSnowRaf=requestAnimationFrame(loop);
      }
      document.addEventListener('visibilitychange',syncSnow);
      reduced.addEventListener('change',syncSnow);
      /* @embed card-guide.js */
      /* @embed mail-drafts.js */
      /* @embed creator-guide.js */
      byId('btn-hero-create')?.addEventListener('click', () => beginCard());
      syncSnow();
      buildPickerGrid();

      updateShareLabels();
      const folio=byId('folio'),sheet=byId('sheet'),leaf=byId('leaf'),skipFold=byId('skipFold'),folioFoil=byId('folioFoil'),folioQuiz=byId('folioQuiz'),folioHint=byId('folioHint'),folioRevealBtn=byId('folioRevealBtn'),folioRead=byId('folio-read-letter');
const shuffleButton=byId('hero-wax-shuffle');
let waxTurn;
// Select once per new card. Reopening the preview, exporting or sharing never rerolls it.
const shufflePreferenceKey='north-pole-opening-v3';
let shuffleDraws='random';
try{
 const saved=localStorage.getItem(shufflePreferenceKey);
 if(['ring','envelope','shuffle','sleigh'].includes(saved))shuffleDraws=saved;
}catch{}
function drawOpening(choice=shuffleDraws,roll=Math.random()){
 if(choice!=='random')return choice;
 if(roll<.45)return 'sleigh';
 // Divide the remaining 55% into three equal intervals, independent of the art draw.
 return roll<19/30?'envelope':roll<49/60?'ring':'shuffle';
}
function renderShuffleChoice(){
 const label=uiPhrase(shuffleDraws==='random'?'Random opening':openingNames[shuffleDraws]);
 shuffleButton.setAttribute('aria-label',uiPhrase('Envelope seal')+' · '+label);
 shuffleButton.setAttribute('aria-pressed',String(shuffleDraws!=='random'));
 shuffleButton.dataset.shuffleMode=shuffleDraws;
 if(shuffleDraws==='shuffle')prepareAccordion();
 return label;
}
renderShuffleChoice();
document.addEventListener('xmas-language-change',renderShuffleChoice);
shuffleButton.onclick=e=>{
 e.stopPropagation();
 shuffleDraws=nextShuffleChoice(shuffleDraws);
 showNearbyFeedback(shuffleButton,renderShuffleChoice());
 waxTurn?.cancel();
 if(!reduced.matches)waxTurn=shuffleButton.animate(
  [{transform:'rotate(-10deg)'},{transform:'rotate(350deg)'}],
  {duration:440,easing:'cubic-bezier(.22,.73,.26,1)'});
 try{localStorage.setItem(shufflePreferenceKey,shuffleDraws)}catch{}
};
let scratchMode=false,foldRun=0,folioContext=null;
const folioDesk=byId('desk');
// Keep the question centered in the stage, independent of the hinge or note position.
folioDesk.append(folioQuiz);
// Paper from the card's shoulders, then two taller side jets of gold stars.
// Confetti runs in its own layer inside the active dialog when answering a quiz.
let stopCelebration=null;
function celebrateLandedCard(card,sec,colors=['#f76f76','#f7c963','#87dabb','#fff0c5','#9acaf2'],quick=false){
 if(reduced.matches||document.hidden||!window.confetti?.create)return null;
 stopCelebration?.();
 return new Promise(resolve=>{
  const modal=sec===folio;
  function visible(){
   if(document.hidden)return false;
   if(modal)return folio.open&&!reduced.matches;
   if(reduced.matches||folio.open||isUnboxing)return false;
   return !sec.classList.contains('hidden');
  }
  const layer=document.createElement('canvas');
  layer.setAttribute('aria-hidden','true');
  layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:39';
  const fire=window.confetti.create(layer,{resize:true,disableForReducedMotion:true});
  const watch=new MutationObserver(()=>{if(!visible())stop()});
  let frame,timer;
  function stop(){
   if(stopCelebration!==stop)return;
   stopCelebration=null;
   clearTimeout(timer);cancelAnimationFrame(frame);
   watch.disconnect();
   document.removeEventListener('visibilitychange',stop);
   reduced.removeEventListener('change',stop);
   fire.reset();layer.remove();resolve();
  }
  stopCelebration=stop;
  document.addEventListener('visibilitychange',stop);
  reduced.addEventListener('change',stop);
  watch.observe(sec,{attributes:true,attributeFilter:['class','open']});
  frame=requestAnimationFrame(()=>{
   const bounds=card.getBoundingClientRect();
   if(!visible()||!bounds.width||!bounds.height){stop();return}
   (modal?folio:document.body).append(layer);
   const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
   const w=layer.clientWidth,h=layer.clientHeight;
   const count=Math.round(clamp(36+w*h/37000,46,88)*(quick?.62:1));
   const speed=clamp(h*.052+11,29,98);
   const y=clamp((bounds.top+bounds.height*.69)/h,.48,.78);
   const bursts=[];
   function wave(stars){
    if(!visible()){stop();return}
    for(const side of [-1,1]){
     // A narrower cone on tall screens keeps both arcs in view.
     const angle=clamp(Math.atan2(w*.31,h*.64)*180/Math.PI,12,53);
     const x=clamp((bounds.left+bounds.width*(.5+side*.25))/w,.21,.79);
     bursts.push(fire({
      particleCount:count,colors:stars?['#ffdc84','#ffeac3','#edac48','#fffbea']:colors,
      shapes:stars?['star','circle','square']:['square','square','circle'],
      origin:stars?{x:.5+side*.46,y:Math.max(.73,y)}:{x,y},
      angle:90+side*angle*(stars?.86:-.58),spread:stars?44:55+angle,
      startVelocity:speed*(stars?1.08:.83),decay:.938,gravity:clamp(h/765,.85,1.65),
      ticks:quick?72:109,scalar:(stars?.84:1.08)*(w<550?.86:1)
     }));
    }
    if(stars)Promise.allSettled(bursts).then(stop);
   }
   wave(false);
   timer=setTimeout(()=>wave(true),quick?100:165);
  });
 });
}
function finishFold({forVoice=false,readFull=false}={}){
 xmasSfx.stop();
 const ctx=folioContext;
 if(!ctx)return;

 ++foldRun;
 folioContext=null;
 clearTimeout(ctx.timer);
 ctx.dispose?.();
 ctx.stopFoil?.();
 folioFoil.hidden=true;folioFoil.classList.remove('cleared');
 folioFoil.width=folioFoil.height=1;
 folioQuiz.hidden=true;folioQuiz.classList.remove('fade-out');folioQuiz.replaceChildren();byId('folioTryClue').hidden=true;byId('folioTryClue').onclick=null;
 folioRevealBtn.hidden=true;folioRevealBtn.onclick=null;folioRead.hidden=true;
 skipFold.hidden=false;skipFold.classList.remove('done-ready');quizLabel(skipFold,'Skip');
 folioHint.textContent='';
 if(folio.open)folio.close();
 folio.style.removeProperty('height');folio.style.removeProperty('top');
 folioDesk.classList.remove('portrait-fold-desk');
 const card=ctx.friend?unwrapCard:resultCard,sec=ctx.friend?screenUnwrap:screenResult;
 card.classList.remove('asking','solved');card.querySelector('.riddle')?.remove();
 sec.classList.remove('locked');
 autoReveal(ctx.friend);
 if(wide!==activeCardWide())fitDevice();
 syncSnow();
 if(readFull){
  const message=card.querySelector('.post-message');
  message?.setAttribute('tabindex','-1');message?.focus({preventScroll:true});
 }else ctx.opener?.focus?.({preventScroll:true});
 if(!forVoice)christmasMusic.openedAfter(celebrateLandedCard(card,sec));
 else christmasMusic.opened();
}
folio.oncancel=e=>{e.preventDefault();finishFold()};
folio.onclose=()=>{if(!folio.open)finishFold()};
skipFold.onclick=finishFold;
folio.addEventListener('click',e=>{
 if(folioContext&&e.target.closest('#sheet,#folioQuiz,#folioRevealBtn,#skipFold')&&!e.target.closest('#folio-read-letter'))christmasMusic.open(e);
},true);
folioRead.onclick=()=>{
 const ctx=folioContext;
 if(!ctx||folioRead.hidden)return;
 const section=ctx.friend?screenUnwrap:screenResult;
  pendingFolioVoice={...captureFolioVoice(),restoreFolio:true};
 xmasSfx.stop();
 try{section.querySelector('.voice-wand')?.click()}finally{pendingFolioVoice=null}
};
function captureFolioVoice(){
 if(reduced.matches)return null;
 const rect=sheet.getBoundingClientRect(),parts=sheet.querySelectorAll('#upper canvas,#lower canvas');
 if(rect.width<1||rect.height<1||parts.length!==2)return null;
 const image=document.createElement('canvas'),dpr=Math.min(devicePixelRatio||1,1.5);
 image.width=Math.ceil(rect.width*dpr);image.height=Math.ceil(rect.height*dpr);
 const g=image.getContext('2d');
 if(!g)return null;
 g.scale(dpr,dpr);
 for(const part of parts){
  const pos=part.getBoundingClientRect();
  g.drawImage(part,Math.round(pos.x-rect.x),Math.round(pos.y-rect.y),Math.ceil(pos.width),Math.ceil(pos.height));
 }
 return {rect,image};
}
// The revealed paper is a mouse shortcut; the Read letter button remains
// the keyboard and touch entry, and the paper never steals scratch gestures.
sheet.addEventListener('click',e=>{
 if(e.pointerType==='mouse'&&!folioRead.hidden)folioRead.click();
});
function autoReveal(friend){
 const foil=friend?unwrapScratch:resultScratch;
 if(!foil.isRevealed()){
  silentOpen=true;
  try{foil.forceReveal()}finally{silentOpen=false}
 }
}
function needsFullSizeCard(metrics,displayWidth,canvasWidth,viewportWidth){
 return !!metrics&&metrics.lines>=6&&viewportWidth<=680
  &&canvasWidth>0&&displayWidth>0&&metrics.font*displayWidth/canvasWidth<14;
}
// Cover the painted blessing and signature, with room for the decorative rim.
function veilForInk(ink,W,H){
 const axis=(low,high,space,pad,min,edge)=>{
  const size=Math.min(space-2*edge,Math.max(min,high-low+2*pad));
  return {start:Math.max(edge,Math.min((low+high-size)/2,space-edge-size)),size};
 };
 const x=axis(ink.left,ink.right,W,W*.05,W*.55,W*.045);
 const y=axis(ink.top,ink.bottom,H,H*.036,H*.13,H*.035);
 return {left:x.start,width:x.size,top:y.start,height:y.size};
}
async function unfold(friend=false,prePicture=null){
 if(snapshot||folio.open)return;
 stopPencilPreview?.();
 syncFoldFace();
 const run=++foldRun;
 const data=friend?state.unwrapData:cardData();
 const role=ROLES[data.k]||ROLES.bestie;
 const ctx=folioContext={friend,opener:document.activeElement};
 if(readLongCard(data)){finishFold({readFull:true});return}
 if(reduced.matches){finishFold();return;}
 sheet.style.visibility='hidden';
 folioHint.textContent='Unfolding your card…';
 try{
  const fullFold=data.foldFormat==='portrait';
  folio.classList.toggle('full-fold-audio',fullFold);
  folio.showModal();
  syncSnow();
  const pic=(fullFold?null:(prePicture?await prePicture:null))||await makePicture(data,true,fullFold,false,fullFold);
  const {base,glyphs,secretBox}=pic;
  if(run!==foldRun)return;
  const W=base.width,H=base.height,half=H/2;
  const foldWide=!fullFold&&pic.foldWide;
  const portraitFront=foldWide?null:byId('outside').cloneNode(true);
  if(portraitFront){
   portraitFront.id='portrait-front';
   portraitFront.setAttribute('aria-hidden','true');
   portraitFront.style.visibility='hidden';
   folioDesk.append(portraitFront);
  }
  const fullFoldPage=fullFold?document.createElement('div'):null;
  if(fullFoldPage){
   fullFoldPage.className='full-fold-upper';
   fullFoldPage.setAttribute('aria-hidden','true');
   const artPage=document.createElement('div');artPage.className='full-fold-inside';
   const header=document.createElement('div');header.className='full-fold-heading';
   const titles=document.createElement('div');
   const greeting=document.createElement('p');greeting.className='full-fold-greeting';greeting.textContent=occasionWords(data.occasion).title.toUpperCase();
   const name=document.createElement('p');name.className='full-fold-recipient';
   paintRich([name],data.rich,[data.to||role.toLabel.replace('To:', 'To')]);
   titles.append(greeting,name);
   if(data.occasion==='new-year'){
    const date=document.createElement('small');date.className='full-fold-occasion-date';date.textContent=occasionWords(data.occasion).date;titles.append(date);
   }
   const post=document.createElement('span');post.className='full-fold-postmark';
   for(const src of [pic.foldStamp?.src,pic.foldStamp?.cancel]){
    if(!src)continue;
    const mark=document.createElement('img');mark.src=src;mark.alt='';post.append(mark);
   }
   header.append(titles,post);
   const well=document.createElement('div');well.className='full-fold-artwell';
   const art=pic.foldArt;art.className='full-fold-illustration';art.alt='';
   well.append(art);artPage.append(header,well);fullFoldPage.append(artPage);
   fullFoldPage.append(portraitFront);
   folioDesk.append(fullFoldPage);
   folioDesk.classList.add('full-fold-desk');
  }
  sheet.classList.toggle('vertical-fold',!foldWide);
  folioDesk.classList.toggle('portrait-fold-desk',!foldWide);
  const pieces=['upper','lower'].map((key,i)=>{
   const canvas=byId(key).querySelector('canvas');canvas.width=foldWide?W/2:W;canvas.height=foldWide?H:half;
   const g=canvas.getContext('2d');
   g.translate(foldWide?-i*W/2:0,foldWide?0:-i*half);g.drawImage(base,0,0);return g
  });
  // Offscreen accumulated writing canvas so every finished letter stays razor-sharp
  const written=document.createElement('canvas');written.width=W;written.height=H;
  const wctx=written.getContext('2d');

  const roleIdx=specialRecipients[data.k]?.[7]??Math.max(0,ROLE_KEYS.indexOf(data.k));
  const coverColor=backInk(data.k);
  sheet.style.setProperty('--cover',coverColor);
  portraitFront?.style.setProperty('--portrait-ink',coverColor);
  folio.style.setProperty('--folio-lo',cast[roleIdx]?cast[roleIdx][3]:'#3b2f45');
  let previewWidth=0;
  const useFullSize=()=>!!pic.readingMetrics?.overflow||!!(fullFold&&secretBox.ink&&(secretBox.ink.top<H*.035||secretBox.ink.bottom>H*.965||secretBox.ink.left<W*.045||secretBox.ink.right>W*.955))||needsFullSizeCard(pic.readingMetrics,previewWidth,W,innerWidth);
  function portraitTransform(open){
   const width=Math.max(.018,Math.abs(Math.cos(Math.PI*open)));
   return 'scaleX('+width+')';
  }
  // Reserve the actual controls height. Keep all answers reachable, including
  // when rotation or the virtual keyboard makes the available area shorter.
  function size(){
   if(run!==foldRun)return;
   const dw=folioDesk.clientWidth,dh=folioDesk.clientHeight;
   if(!dw||!dh)return;
   const ratio=W/H;
   const fitWidth=foldWide?dw*.98:Math.max(1,dw-12);
   if(fullFoldPage){
    const w=Math.min(fitWidth,dh*.96*.75,490),h=w*4/3;
    previewWidth=w;
    const panel={width:w+'px',height:h+'px',left:(dw-w)/2+'px'};
    if(folioDesk.style){
     folioDesk.style.setProperty('--airmail-width',panel.width);
     folioDesk.style.setProperty('--airmail-height',h*2+'px');
     folioDesk.style.setProperty('--airmail-left',panel.left);
     folioDesk.style.setProperty('--airmail-edge',w*.017+'px');
    }
    Object.assign(fullFoldPage.style,panel,{top:'0px'});
    Object.assign(sheet.style,panel,{top:h+'px'});
    return;
   }
   const w=Math.min(fitWidth,dh*.96*ratio,foldWide?920:490);
   const h=w/ratio;
   previewWidth=w;
   if(portraitFront){
    const coverWidth=Math.min(w,dh*.96*.75),coverHeight=coverWidth*4/3;
    Object.assign(portraitFront.style,{width:coverWidth+'px',height:coverHeight+'px',
     left:(dw-coverWidth)/2+'px',top:(dh-coverHeight)/2+'px'});
   }
   Object.assign(sheet.style,{width:w+'px',height:h+'px',left:(dw-w)/2+'px',top:(dh-h)/2+'px'});
  }
  const viewport=window.visualViewport;
  function resizeStage(){
   // Keep dvh authoritative on rotation. Only override it for an open keyboard.
   const keyboard=viewport&&viewport.scale===1&&viewport.height<innerHeight-40&&
     folioQuiz.contains(document.activeElement);
   folio.style.height=keyboard?viewport.height+'px':'';
   folio.style.top=keyboard?viewport.offsetTop+'px':'';
   size();
   if(!folioRevealBtn.hidden)quizLabel(folioRevealBtn,useFullSize()?'Read full card':'Reveal message');
  }
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(size):null;
  observer?.observe(folioDesk);
  window.addEventListener('resize',resizeStage);
  viewport?.addEventListener('resize',resizeStage);
  viewport?.addEventListener('scroll',resizeStage);
  folioQuiz.addEventListener('focusout',resizeStage);
  ctx.dispose=()=>{
   observer?.disconnect();
   portraitFront?.remove();
   if(fullFoldPage){
    fullFoldPage.remove();folioDesk.classList.remove('full-fold-desk','full-fold-open');folioDesk.scrollTop=0;
   }
   window.removeEventListener('resize',resizeStage);
   viewport?.removeEventListener('resize',resizeStage);
   viewport?.removeEventListener('scroll',resizeStage);
   folioQuiz.removeEventListener('focusout',resizeStage);
  };
  resizeStage();
  const upperShade=byId('upper').lastElementChild,lowerShade=byId('lower').lastElementChild;
  const bound=x=>Math.min(1,Math.max(0,x)),smooth=x=>x*x*(3-2*x);

  const introGlyphs=glyphs.filter(gl=>gl.phase==='intro');
  const secretGlyphs=glyphs.filter(gl=>gl.phase==='secret');

  function scheduleGlyphs(list,startMs,perCharMs){
   let cur=startMs;
   for(const gl of list){
    if(gl.space){gl.start=cur;gl.dur=0;cur+=perCharMs*0.55;continue;}
    const isScript=/Pen/.test(gl.font);
    const dur=gl.isEmoji?130:(isScript?perCharMs*1.25:perCharMs);
    gl.start=cur;gl.dur=dur;gl.done=false;
    const pause=/[.,!?—]/.test(gl.ch)?perCharMs*1.6:0;
    cur+=dur*0.86+pause;
   }
   return cur+140;
  }

  const introStartMs=920;
  const sketchStart=pic.seal?1660:680;
  const sketchEnd=pic.sketch?sketchStart+pic.sketch.duration:0;
  const introEnd=Math.max(pic.seal?.end||0,sketchEnd,scheduleGlyphs(introGlyphs,introStartMs,44));

  function drawGlyphOn(ctx2d,gl,frac){
   if(gl.space||frac<=0)return;
   ctx2d.save();
   if(gl.isEmoji){
    const s=0.35+0.65*smooth(frac);
    ctx2d.translate(gl.x+gl.w/2,gl.y);
    ctx2d.scale(gl.sx*s,gl.sy*s);
    ctx2d.globalAlpha=Math.min(1,frac*1.8);
    ctx2d.textAlign='center';ctx2d.textBaseline='middle';
    ctx2d.font=gl.font;ctx2d.fillStyle=gl.color;
    ctx2d.fillText(gl.ch,0,0);
   }else{
    if(frac<1){
     ctx2d.beginPath();
     ctx2d.rect(gl.x-4,gl.y-gl.h,gl.w*frac+6,gl.h*2);
     ctx2d.clip();
    }
    ctx2d.translate(gl.x,gl.y);
    ctx2d.scale(gl.sx,gl.sy);
    ctx2d.textAlign='left';ctx2d.textBaseline='middle';
    ctx2d.font=gl.font;ctx2d.fillStyle=gl.color;
    ctx2d.fillText(gl.ch,0,0);
    if(gl.under)ctx2d.fillRect(0,27,gl.rawW,2);
   }
   ctx2d.restore();
  }

  function compositeCard(activeList,nowMs){
   let nib=null;
   for(const gl of activeList){
    if(gl.space||gl.done)continue;
    if(nowMs>=gl.start+gl.dur){
     drawGlyphOn(wctx,gl,1);
     gl.done=true;
    }
   }
   const maxPiece=pieces.length;
   for(let i=0;i<maxPiece;i++){
    const g=pieces[i];
    g.drawImage(base,0,0);
    g.drawImage(written,0,0);
    pic.seal?.draw(g,nowMs);
    for(const gl of activeList){
     if(gl.space||gl.done||nowMs<gl.start)continue;
     const frac=bound((nowMs-gl.start)/gl.dur);
     drawGlyphOn(g,gl,frac);
     if(!gl.isEmoji&&frac>0&&frac<1){
      nib={x:gl.x+gl.w*frac,y:gl.y+gl.h*0.14};
     }
    }
    if(nib){
     g.save();
     const rg=g.createRadialGradient(nib.x,nib.y,1,nib.x,nib.y,18);
     rg.addColorStop(0,'rgba(255,232,160,0.95)');
     rg.addColorStop(0.45,'rgba(212,148,66,0.45)');
     rg.addColorStop(1,'rgba(212,148,66,0)');
     g.fillStyle=rg;g.beginPath();g.arc(nib.x,nib.y,18,0,Math.PI*2);g.fill();
     g.restore();
    }
   }
  }

  function revealSecretGlyphs(){
   if(run!==foldRun)return;

   if(useFullSize()){finishFold({readFull:true});return}
   folioFoil.classList.add('cleared');
   folioRevealBtn.hidden=true;
   folioHint.textContent='✒️ Writing your message…';
   if(!secretGlyphs.length){
    folioHint.textContent='✦ All revealed ✦';
    skipFold.textContent='Continue to card →';
    skipFold.classList.add('done-ready');folioRead.hidden=false;
    return;
   }
   const totalDur=scheduleGlyphs(secretGlyphs,120,42);
   let sStart=null;
   function renderSecret(now){
    if(run!==foldRun)return;
    if(sStart===null)sStart=now;
    const el=now-sStart;
    compositeCard(secretGlyphs,el);
    if(el<totalDur){
     requestAnimationFrame(renderSecret);
    }else{
     // Restore full runs with the same shaping and spacing as the saved card.
     for(const g of pieces){g.drawImage(base,0,0);g.drawImage(pic.ink,0,0)}
     folioHint.textContent='✦ Every word revealed — take a moment to enjoy ✦';
     skipFold.textContent='Continue to card →';
     skipFold.classList.add('done-ready');folioRead.hidden=false;
    }
   }
   requestAnimationFrame(renderSecret);
  }

  function mountFolioFoil(){
   if(run!==foldRun)return;
   if(!secretGlyphs.length){revealSecretGlyphs();return;}
   size();
   if(fullFold&&secretBox.ink){
    const veil=veilForInk(secretBox.ink,W,H);
    for(const [key,value] of Object.entries(veil)){
     folioFoil.style[key]=(100*value/(['left','width'].includes(key)?W:H))+'%';
    }
   }else{
    const midY=(secretBox.minY+secretBox.maxY)/2;
    const boxH=Math.min(H*.26,Math.max(140,(secretBox.maxY-secretBox.minY)*.76));
    folioFoil.style.left=(100*(secretBox.center-secretBox.width*.46))+'%';
    folioFoil.style.width=(92*secretBox.width)+'%';
    folioFoil.style.top=((midY-boxH/2)/H*100)+'%';
    folioFoil.style.height=(boxH/H*100)+'%';
   }
   folioFoil.classList.remove('cleared');
   folioFoil.hidden=false;

   const rect=folioFoil.getBoundingClientRect();
   const fw=Math.max(220,Math.round(rect.width)),fh=Math.max(96,Math.round(rect.height));
   const dpr=Math.min(window.devicePixelRatio||1,2);
   folioFoil.width=fw*dpr;folioFoil.height=fh*dpr;
   const fctx=folioFoil.getContext('2d',{willReadFrequently:true});
   fctx.setTransform(dpr,0,0,dpr,0,0);

   // Randomly choose between Gold Foil Scratch (50%) and Candle Flame Heat-Reveal (50%)
   const useFlame=Math.random()<0.5;
   folioFoil.setAttribute('aria-label',useFlame?'Glide the flame to reveal the message':'Scratch the gold foil to reveal the message');
   let done=false,strokes=0,flameRaf=0,activeId=null,last=null;
   function cleanup(){
    cancelAnimationFrame(flameRaf);
    if(activeId!==null&&folioFoil.hasPointerCapture?.(activeId))folioFoil.releasePointerCapture(activeId);
    activeId=null;last=null;
    folioFoil.onpointerdown=folioFoil.onpointermove=folioFoil.onpointerup=null;
    folioFoil.onpointercancel=folioFoil.onpointerleave=folioFoil.onlostpointercapture=null;
    ctx.stopFoil=null;
   }
   ctx.stopFoil=cleanup;
   function finishReveal(){
    if(done||run!==foldRun)return;
    done=true;
    cleanup();
    revealSecretGlyphs();
   }
   folioRevealBtn.onclick=finishReveal;
   quizLabel(folioRevealBtn,useFullSize()?'Read full card':'Reveal message');
   folioRevealBtn.hidden=false;
   function pt(e){
    const r=folioFoil.getBoundingClientRect();
    return {x:(e.clientX-r.left)*(fw/r.width),y:(e.clientY-r.top)*(fh/r.height)};
   }
   function check(maskCtx){
    if(done||run!==foldRun)return;
    const c=maskCtx.canvas,d=maskCtx.getImageData(0,0,c.width,c.height).data;
    let clear=0;
    for(let i=3;i<d.length;i+=16)if(d[i]<128)clear++;
    if(clear>=d.length/16*.18)finishReveal();
   }
   function trace(draw,maskCtx){
    function move(e){
     const point=pt(e);
     draw(point,last);
     last=point;
     if(++strokes%3===0)check(maskCtx);
    }
    folioFoil.onpointerdown=e=>{
     if(activeId!==null||e.button!==0)return;
     activeId=e.pointerId;last=null;
     folioFoil.setPointerCapture?.(activeId);
     move(e);
    };
    folioFoil.onpointermove=e=>{
     if(activeId===e.pointerId||(useFlame&&e.pointerType==='mouse'&&activeId===null))move(e);
    };
    folioFoil.onpointerup=folioFoil.onpointercancel=folioFoil.onlostpointercapture=e=>{
     if(e.pointerId!==activeId)return;
     if(e.type==='pointerup')move(e);
     activeId=null;last=null;
     check(maskCtx);
    };
   }
   if(!useFlame){
    // === MODE A: METALLIC GOLD FOIL SCRATCH ===
    folioFoil.style.cursor='crosshair';
    const grad=fctx.createLinearGradient(0,fh,fw,0);
    ['#9e6e29','#efc86e','#fff1b5','#c28a35','#e9bc62','#fff3be','#b57f30'].forEach((c,i)=>grad.addColorStop(i/6,c));
    fctx.fillStyle=grad;fctx.fillRect(0,0,fw,fh);
    const pat=getNoisePattern(fctx,54);
    if(pat){fctx.save();fctx.globalCompositeOperation='overlay';fctx.globalAlpha=0.38;fctx.fillStyle=pat;fctx.fillRect(0,0,fw,fh);fctx.restore();}
    fctx.strokeStyle='#69420c88';fctx.setLineDash([4,3]);fctx.strokeRect(7,7,fw-14,fh-14);fctx.setLineDash([]);
    fctx.fillStyle='#56350f';fctx.textAlign='center';fctx.textBaseline='middle';
    fctx.font='italic bold '+Math.max(14,Math.min(20,Math.round(fw/16)))+'px Georgia,serif';
    fctx.fillText(rect.width<210?'✦  Scratch here  ✦':'✦  Scratch gold foil to reveal  ✦',fw/2,fh/2,fw-32);

    folioHint.textContent='✨ Scratch a little gold foil to unveil every word';
    if(!useFullSize())quizLabel(folioRevealBtn,'Reveal message');

    trace((p,from)=>{
     fctx.globalCompositeOperation='destination-out';
     fctx.lineCap='round';fctx.lineJoin='round';fctx.lineWidth=Math.max(30,Math.min(44,fw/10));
     fctx.beginPath();
     if(from){fctx.moveTo(from.x,from.y);fctx.lineTo(p.x,p.y);fctx.stroke()}
     else{fctx.arc(p.x,p.y,fctx.lineWidth/2,0,Math.PI*2);fctx.fill()}
    },fctx);
   }else{
    // === MODE B: CANDLE FLAME HEAT-REVEAL (INVISIBLE INK) ===
    folioFoil.style.cursor='none';
    const mask=document.createElement('canvas');mask.width=fw;mask.height=fh;
    const mctx=mask.getContext('2d',{willReadFrequently:true});

    const bg=mctx.createLinearGradient(0,0,fw,fh);
    bg.addColorStop(0,'#f5e7cb');bg.addColorStop(0.5,'#efe0c0');bg.addColorStop(1,'#e8d5b0');
    mctx.fillStyle=bg;mctx.fillRect(0,0,fw,fh);
    const pat=getNoisePattern(mctx,32);
    if(pat){mctx.save();mctx.globalCompositeOperation='overlay';mctx.globalAlpha=0.28;mctx.fillStyle=pat;mctx.fillRect(0,0,fw,fh);mctx.restore();}
    mctx.strokeStyle='rgba(154,99,59,0.42)';mctx.setLineDash([5,4]);mctx.strokeRect(7,7,fw-14,fh-14);mctx.setLineDash([]);
    mctx.fillStyle='#7b4827';mctx.textAlign='center';mctx.textBaseline='middle';
    mctx.font='italic bold '+Math.max(13,Math.min(19,Math.round(fw/17)))+'px Georgia,serif';
    mctx.fillText(rect.width<210?'Glide to reveal':'Glide the flame to reveal',fw/2,fh*.24,fw-28);

    folioHint.textContent='🔥 Glide the candle flame over the card to light up the message';
    if(!useFullSize())quizLabel(folioRevealBtn,'Light all 🔥');

    let fx=fw*0.24,fy=fh*0.58,active=false;
    const embers=[];

    function warmAt(p){
     if(done)return;
     fx=p.x;fy=p.y;
     const rad=Math.max(26,Math.min(38,fw/9));
     const rg=mctx.createRadialGradient(p.x,p.y,rad*0.18,p.x,p.y,rad);
     rg.addColorStop(0,'rgba(0,0,0,1)');
     rg.addColorStop(0.65,'rgba(0,0,0,0.75)');
     rg.addColorStop(1,'rgba(0,0,0,0)');
     mctx.save();
     mctx.globalCompositeOperation='destination-out';
     mctx.fillStyle=rg;mctx.beginPath();mctx.arc(p.x,p.y,rad,0,Math.PI*2);mctx.fill();
     mctx.restore();
     if(embers.length<28&&Math.random()<0.65){
      embers.push({x:p.x+(Math.random()-0.5)*10,y:p.y-6,vx:(Math.random()-0.5)*0.6,vy:-0.7-Math.random()*1.1,life:1,r:1.3+Math.random()*1.8});
     }
    }
    trace((p,from)=>{
     active=true;
     if(from){
      const steps=Math.min(48,Math.ceil(Math.hypot(p.x-from.x,p.y-from.y)/12));
      for(let i=1;i<steps;i++)warmAt({x:from.x+(p.x-from.x)*i/steps,y:from.y+(p.y-from.y)*i/steps});
     }
     warmAt(p);
    },mctx);
    folioFoil.onpointerleave=()=>{if(activeId===null){active=false;last=null;check(mctx)}};
    function drawCandle(now){
     if(done||run!==foldRun)return;
     const t=now*0.008;
     if(!active){
      // Gentle inviting bobbing flame before user glides
      fx=fw*0.5+Math.sin(t*0.35)*fw*0.18;
      fy=fh*0.66+Math.cos(t*0.55)*fh*0.05;
     }
     fctx.clearRect(0,0,fw,fh);
     fctx.drawImage(mask,0,0,fw,fh);

     // Warm candlelight halo
     const flick=1+0.08*Math.sin(t*3.1)+0.05*Math.cos(t*5.7);
     const sway=Math.sin(t*2.4)*2.2;
     const auraR=46*flick;
     const aura=fctx.createRadialGradient(fx,fy-6,2,fx,fy-6,auraR);
     aura.addColorStop(0,'rgba(255,220,120,0.58)');
     aura.addColorStop(0.45,'rgba(255,138,38,0.24)');
     aura.addColorStop(1,'rgba(255,110,20,0)');
     fctx.fillStyle=aura;fctx.beginPath();fctx.arc(fx,fy-6,auraR,0,Math.PI*2);fctx.fill();

     // Rising ember sparks
     for(let i=embers.length-1;i>=0;i--){
      const em=embers[i];
      em.x+=em.vx+Math.sin(t+i)*0.15;em.y+=em.vy;em.life-=0.028;
      if(em.life<=0){embers.splice(i,1);continue;}
      fctx.fillStyle=`rgba(255,${Math.round(165+80*em.life)},70,${em.life.toFixed(2)})`;
      fctx.beginPath();fctx.arc(em.x,em.y,em.r*em.life,0,Math.PI*2);fctx.fill();
     }

     // Outer teardrop flame
     fctx.save();
     fctx.translate(fx,fy);
     const fhLen=24*flick,fwHalf=9.5*flick;
     const fg=fctx.createLinearGradient(0,4,0,-fhLen);
     fg.addColorStop(0,'#e84c0e');fg.addColorStop(0.45,'#ff9a1f');fg.addColorStop(0.85,'#ffe878');fg.addColorStop(1,'#fffdf2');
     fctx.fillStyle=fg;
     fctx.beginPath();
     fctx.moveTo(0,5);
     fctx.bezierCurveTo(fwHalf,4,fwHalf*0.9,-fhLen*0.42,sway,-fhLen);
     fctx.bezierCurveTo(-fwHalf*0.9,-fhLen*0.42,-fwHalf,4,0,5);
     fctx.fill();

     // Bright inner core
     fctx.fillStyle='rgba(255,253,235,0.92)';
     fctx.beginPath();
     fctx.moveTo(0,2);
     fctx.bezierCurveTo(fwHalf*0.45,1,fwHalf*0.35,-fhLen*0.3,sway*0.45,-fhLen*0.58);
     fctx.bezierCurveTo(-fwHalf*0.35,-fhLen*0.3,-fwHalf*0.45,1,0,2);
     fctx.fill();

     // Tiny candle wick & wax nub below flame
     fctx.strokeStyle='#3d2414';fctx.lineWidth=1.8;fctx.beginPath();fctx.moveTo(0,5);fctx.lineTo(0,9);fctx.stroke();
     fctx.fillStyle='#fff4dc';fctx.fillRect(-4.5,9,9,10);
     fctx.fillStyle='#e8cfa3';fctx.fillRect(1.5,9,3,10);
     fctx.restore();

     flameRaf=requestAnimationFrame(drawCandle);
    }
    flameRaf=requestAnimationFrame(drawCandle);
   }
  }

  function mountFolioQuiz(){
   if(run!==foldRun)return;
   if(!cardClueOrder(data)){
    if(friend&&state.cameFromBuilder&&data.scratch!==true)revealSecretGlyphs();
    else mountFolioFoil();
    return;
   }
   const play=byId('folioTryClue');
   play.hidden=false;
   folioHint.textContent=uiPhrase('There’s an emoji clue on this card.');
   quizLabel(skipFold,'Read the card');
   play.onclick=()=>{
    if(run!==foldRun)return;
    play.hidden=true;skipFold.hidden=true;
    showOptionalChoices(folioQuiz,data,guess=>{
     if(run!==foldRun)return;
     if(guess)state.lastGuess=guess;
     finishFold();
    });
    size();
   };
   size();
  }

  let start=null,soundedStamp=false;
  const easeOutCubic=t=>1-Math.pow(1-t,3);
  // Some WebKit versions paint the reverse face after the page lies flat.
  const front=byId('upper'),back=byId('outside');
  function showFace(isOpen){
   if(fullFoldPage){
    portraitFront.style.visibility=isOpen?'hidden':'visible';
    fullFoldPage.firstElementChild.style.visibility=isOpen?'visible':'hidden';
    sheet.style.visibility='visible';
    front.style.visibility='inherit';
    back.style.visibility='hidden';
   }else if(portraitFront){
    portraitFront.style.visibility=isOpen?'hidden':'visible';
    sheet.style.visibility=isOpen?'visible':'hidden';
    front.style.visibility='inherit';
    back.style.visibility='hidden';
   }else{
    front.style.visibility=isOpen?'inherit':'hidden';
    back.style.visibility=isOpen?'hidden':'inherit';
   }
  }
  showFace(false);
  sheet.style.transform='none';
  leaf.style.transform=foldWide?'translateZ(1px) rotateY(179.8deg)':'none';
  if(fullFoldPage){
   fullFoldPage.style.transform='scaleY(-1)';
   folioDesk.scrollTop=parseFloat(sheet.style.height)||0;
  }
  if(foldWide){
   sheet.style.transform='translateX(-22%) rotateZ(-2.5deg) scale(0.95)';
   sheet.style.visibility='visible';
  }
  function renderIntro(now){
   if(run!==foldRun)return;
   if(start===null){start=now;xmasSfx.cue('turn')}
   const ms=(now-start)*1.5;
   const k=easeOutCubic(bound((ms-40)/1480)),open=1-k;
   showFace(open<=.5);
   if(fullFoldPage){
    const h=parseFloat(sheet.style.height)||0,dh=folioDesk.clientHeight;
    const low=Math.max(0,h-dh/2),bottom=Math.max(low,2*h-dh);
    if(open>.0005){
     const cos=Math.cos(Math.PI*open);
     fullFoldPage.style.transform='scaleY('+(Math.sign(cos||1)*Math.max(.018,Math.abs(cos)))+')';
     folioDesk.scrollTop=bottom-(bottom-low)*Math.sin(k*Math.PI);
    }else if(ms<1550){
     fullFoldPage.style.transform='none';
     folioDesk.classList.add('full-fold-open');
     folioDesk.scrollTop=0;
    }
   }
   if(open>0.0005){
    if(foldWide){
     leaf.style.transform='translateZ(1px) rotateY('+(179.8*open)+'deg)';
     sheet.style.transform='translateX('+(-22*open)+'%) rotateZ('+(-2.5*open)+'deg) scale('+(1-.12*Math.sin(k*Math.PI))+')';
    }else if(!fullFoldPage){
     const transform=portraitTransform(open);
     if(open>.5)portraitFront.style.transform=transform;
     else sheet.style.transform=transform;
    }
    upperShade.style.opacity=.24+open*.76;
    lowerShade.style.backgroundSize=foldWide?'100% 100%,'+(4+96*open*open)+'% 100%':'100% 100%,100% '+(4+96*open*open)+'%';
    lowerShade.style.opacity=.28+open*.72;
   }else{
    leaf.style.transform=foldWide?'translateZ(1px) rotateY(0deg)':'none';
    sheet.style.transform='none';
    upperShade.style.opacity=.24;lowerShade.style.opacity=.28;
   }
   if(pic.seal&&!soundedStamp&&ms>=1830){soundedStamp=true;if(ms<2140)xmasSfx.cue('stamp')}
   if(pic.sketch)xmasSfx.stroke(ms-sketchStart);
   pic.sketch?.paint(ms-sketchStart);
   // Portrait stamps can overlap the changing artwork. Keep the seal as a separate
   // layer until the final sketch is down so the paper cannot erase the postmark.
   if(ms>=sketchEnd)pic.seal?.commit(base.getContext('2d'),ms);
   if(ms>=680)compositeCard(introGlyphs,ms);
   if(ms<Math.max(introEnd,1650)){
    requestAnimationFrame(renderIntro);
   }else{
    // Use the fully shaped title and emoji, keeping the note concealed.
    wctx.clearRect(0,0,W,H);
    wctx.save();wctx.beginPath();wctx.rect(0,0,W,secretBox.minY);wctx.clip();
    wctx.drawImage(pic.ink,0,0);wctx.restore();
    compositeCard([],introEnd);
    leaf.style.transform=foldWide?'translateZ(1px) rotateY(0deg)':'none';
    sheet.style.transform='none';
    upperShade.style.opacity=.24;lowerShade.style.opacity=.28;
    mountFolioQuiz();
   }
  }
  requestAnimationFrame(renderIntro);
 }catch(e){if(run===foldRun){console.error(e);finishFold()}}
}


const hashMatch = window.location.hash.match(/^#card=([A-Za-z0-9_-]+)$/);
      function postPreset(){
        if(localFile||location.pathname!=='/c/')return;
        const postParams=new URLSearchParams(location.hash.slice(1));
        const image=postParams.get('post')?.padStart(2,'0');
        if(!image)return;
        const coverIndex=covers.indexOf('/art/'+image+'.webp');
        if(coverIndex<0)return;
        const deck=pairedIllustration(coverIndex);
        const original=sceneNotes.get(deck)?.find(activeSceneWish);
        let {message,emojis}=original?localNote(original):{message:'Merry Christmas!',emojis:['🎄','✨','🎁','❤️','💌']};
        let to='🎄';
        try{const icons=JSON.parse(postParams.get('em')||'null');
          if(Array.isArray(icons)&&icons.length&&icons.length<=MAX_CARD_EMOJI&&icons.every(x=>typeof x==='string'&&x.length<=90&&/^[\p{Emoji}\p{Emoji_Component}\p{M}\u200d\uFE0F]+$/u.test(x))){
            emojis=icons;
            const g=strangerGreeting(Number(image),postParams.get('lang')||document.documentElement.lang.slice(0,2));message=g.message;to=g.to;
          }
        }catch{}
        try{const wish=JSON.parse(postParams.get('wish')||'null');if(Array.isArray(wish)&&wish.length&&wish.length<=MAX_CARD_EMOJI&&wish.every(x=>typeof x==='string'&&x.length<=90&&/^[\p{Emoji}\p{Emoji_Component}\p{M}\u200d\uFE0F]+$/u.test(x)))message=wish.join(' ')}catch{}
        const isPreview=postParams.get('preview')==='1';
        if(window.parent!==window)btnRoastBack.addEventListener('click',e=>{
          e.stopImmediatePropagation();if(!isPreview)window.parent.postMessage('emoji-post-reply',location.origin);
        },true);
        if(isPreview){btnRoastBack.hidden=true;document.documentElement.setAttribute('data-stranger-preview','')}
        let coverColor=null;try{coverColor=cleanArtColor(JSON.parse(postParams.get('color')))}catch{}
        return encodePayload({deck,coverIndex,postmark:Math.max(0,Math.min(17,Number(postParams.get('stamp'))||0))|0,artColor:coverColor,k:'bestie',auto:!isPreview||!postParams.has('wide'),wide:postParams.get('wide')==='1',cardStyle:'editorial',opening:'direct',
          m:message,e:emojis.length?emojis:[],f:'Emoji Post 💌',to});
      }
      const packed=hashMatch?.[1]||includedCard||postPreset();
      if(packed){
        const decoded=decodePayload(packed,localFile&&packed===includedCard&&!hashMatch);
        if(decoded){
          state.unwrapData=decoded;
          setPostmark(decoded.postmark);setCoverIndex(decoded.coverIndex);state.classic=decoded.classic===true;
          state.classicColor=decoded.classicColor;
          manualLayout=decoded.auto===true||typeof decoded.wide!=='boolean'?null:decoded.wide;
          fitDevice();scratchMode=decoded.scratch===true;
          restorePair(decoded);
          state.cameFromBuilder=false;
          // Reuse the exact same staging as Friend preview; never redraw a saved card.
          playRecipientOpening(decoded);
          return;
        }
        showToast('This card could not be opened. Check that the link is complete.');
      }

      showScreen('hero');
      if(openStrangerRoute())return;
      if(!localFile&&['/','/christmas-cards/'].includes(location.pathname)&&new URLSearchParams(location.search).get('flight')==='1'){
        location.replace('/emoji-connect/');
      }
    })();
  
