// The emoji picker for cup stickers: tap to open, no keyboard needed, works offline. Copied from
// Rattle (src/ui/cupeditor.js), so bring fixes across by hand.

// A broad, local selection of Unicode characters (rendered by the device's own emoji font).
// shortcut: this is a curated palette, not the full OS catalog; paste other emoji or images.
const EMOJI_GROUPS = [
  ['Smileys', '😀 grinning face|😃 happy face|😄 smiling face|😁 beaming grin|😆 laughing|😅 sweat smile|😂 tears of joy|🤣 rolling laugh|🙂 slight smile|🙃 upside down|😉 wink|😊 blush|😇 angel|🥰 loved|😍 heart eyes|🤩 star eyes|😘 kiss|😗 kissing|😋 yummy|😛 tongue|😜 winking tongue|🤪 silly crazy|😝 squint tongue|🤑 money face|🤗 hug|🤭 giggle|🫢 gasp|🤫 shush|🤔 thinking|🫡 salute|🤐 zipper mouth|🤨 raised eyebrow|😐 neutral|😑 expressionless|😶 no mouth|😏 smirk|😒 unamused|🙄 eye roll|😬 grimace|😮 surprised|😱 scream|😳 flushed|🥺 pleading|🥹 holding back tears|😢 crying|😭 sobbing|😤 frustrated|😠 angry|😡 rage|🤯 mind blown|😴 sleepy|🥱 yawning|🤓 nerd|😎 sunglasses cool|🥸 disguise|🤠 cowboy|🥳 party|😵 dizzy|🤢 sick|🤮 vomiting|🤧 sneeze|🤒 fever|😷 mask|😈 devil|👿 angry devil|💀 skull|☠️ crossbones|👻 ghost|👽 alien|🤖 robot|💩 poop|🤡 clown|🎃 jack o lantern pumpkin|😺 smiling cat|😻 heart eyes cat|😹 laughing cat'],
  ['People', '👋 wave|🤚 raised hand|🖐️ fingers|✋ stop hand|🖖 vulcan salute|👌 okay|🤌 pinched fingers|✌️ peace victory|🤞 crossed fingers|🫰 finger heart|🤟 love you|🤘 rock on|🤙 call me|👈 point left|👉 point right|👆 point up|👇 point down|👍 thumbs up|👍🏻 light thumbs up|👍🏽 medium thumbs up|👍🏿 dark thumbs up|👎 thumbs down|✊ fist|👊 punch|👏 clap|🙌 celebration hands|👐 open hands|🤲 cupped hands|🤝 handshake|🙏 thank you pray|💪 strong biceps|🦾 robot arm|👀 eyes|👁️ eye|👄 lips|👅 tongue|🧠 brain|🦷 tooth|👶 baby|🧒 child|👩 woman|👨 man|🧑 person|👵 grandma|👴 grandpa|👩‍🎓 graduate|👨‍🍳 chef|👩‍🚀 astronaut|👩‍⚖️ judge|👩‍🔬 scientist|👩‍🎨 artist|👩‍💻 computer programmer|🧙 wizard witch|🧚 fairy|🧜 mermaid|🧛 vampire|🧝 elf|🦸 superhero|🥷 ninja|👰 bride|🤵 tuxedo|💃 dancer|🕺 disco dancer|🧘 meditation yoga|🏃 runner|👩‍👩‍👧 family|👨‍👩‍👧‍👧 family daughters|👯 dancing friends'],
  ['Animals & nature', '🐶 dog puppy|🐕 dog|🦮 guide dog|🐩 poodle|🐱 cat kitten|🐈 cat|🐈‍⬛ black cat|🐭 mouse|🐹 hamster|🐰 rabbit bunny|🦊 fox|🐻 bear|🐻‍❄️ polar bear|🐼 panda|🐨 koala|🐯 tiger|🦁 lion|🐮 cow|🐷 pig|🐸 frog|🐵 monkey|🦍 gorilla|🦧 orangutan|🐔 chicken|🐣 chick|🐧 penguin|🐦 bird|🦜 parrot|🐤 baby bird|🦆 duck|🦅 eagle|🦉 owl|🦇 bat|🦋 butterfly|🐝 bee|🐞 ladybug|🪲 beetle|🐌 snail|🐜 ant|🕷️ spider|🦂 scorpion|🦄 unicorn|🐴 horse|🦓 zebra|🦒 giraffe|🐘 elephant|🦏 rhino|🦛 hippo|🐪 camel|🦙 llama|🦘 kangaroo|🦥 sloth|🦦 otter|🦔 hedgehog|🦝 raccoon|🦨 skunk|🦫 beaver|🐿️ squirrel|🐺 wolf|🐢 turtle|🐍 snake|🦎 lizard|🦖 dinosaur t rex|🦕 dinosaur|🐊 crocodile|🐙 octopus|🦑 squid|🐠 tropical fish|🐟 fish|🐡 pufferfish|🐬 dolphin|🐳 whale|🦈 shark|🦭 seal|🦀 crab|🦞 lobster|🦐 shrimp|🪼 jellyfish|🐚 shell|🪸 coral|🐾 paws|🌵 cactus|🎄 christmas tree|🌲 evergreen forest|🌳 tree|🌴 palm|🌱 seedling|🌿 herb|🍀 four leaf clover|🍁 maple|🍂 autumn leaves|🍃 leaf|🪴 plant|🍄 mushroom|💐 bouquet|🌷 tulip|🌹 rose|🌺 hibiscus|🌸 cherry blossom|🌼 flower|🌻 sunflower|🪷 lotus|🌞 sun face|☀️ sunshine|🌙 crescent moon|🌕 full moon|⭐ star|🌟 glowing star|✨ sparkles|⚡ lightning|☁️ cloud|🌧️ rain|⛈️ thunderstorm|🌈 rainbow|❄️ snowflake|☃️ snowman|🔥 fire|💧 water drop|🌊 wave'],
  ['Food & drink', '🍏 green apple|🍎 red apple|🍐 pear|🍊 orange|🍋 lemon|🍌 banana|🍉 watermelon|🍇 grapes|🍓 strawberry|🫐 blueberries|🍈 melon|🍒 cherries|🍑 peach|🥭 mango|🍍 pineapple|🥥 coconut|🥝 kiwi|🍅 tomato|🥑 avocado|🥦 broccoli|🥕 carrot|🌽 corn|🌶️ pepper|🥒 cucumber|🍆 eggplant|🫒 olive|🥔 potato|🍞 bread|🥐 croissant|🥯 bagel|🥨 pretzel|🧀 cheese|🥚 egg|🍳 fried egg|🥞 pancakes|🧇 waffle|🍔 burger|🍟 fries|🍕 pizza|🌭 hot dog|🥪 sandwich|🌮 taco|🌯 burrito|🥗 salad|🥘 paella|🍝 spaghetti|🍜 ramen|🍣 sushi|🍱 bento|🥟 dumpling|🍙 rice ball|🍿 popcorn|🍦 ice cream|🍨 sundae|🍩 donut|🍪 cookie|🎂 birthday cake|🍰 cake|🧁 cupcake|🍫 chocolate|🍬 candy|🍭 lollipop|🍯 honey|☕ coffee|🍵 tea|🧋 bubble tea|🥤 soda|🧃 juice|🧊 ice|🥛 milk|🍹 tropical drink'],
  ['Activities', '🎲 dice rattle game|🎮 video game controller|🕹️ joystick|🧩 puzzle|♟️ chess|🃏 joker card|🎯 target darts|🎳 bowling|🎱 pool|🏆 trophy|🥇 gold medal|🥈 silver medal|🥉 bronze medal|🏅 medal|⚽ soccer football|🏀 basketball|🏈 american football|⚾ baseball|🥎 softball|🎾 tennis|🏐 volleyball|🏉 rugby|🥏 frisbee|🏓 ping pong|🏸 badminton|🏒 hockey|⛳ golf|🏹 archery|🎣 fishing|🥊 boxing|🛹 skateboard|🛼 roller skate|⛸️ ice skate|🎿 skis|🏂 snowboard|🏄 surfing|🚴 cycling bike|🏊 swimming|🤸 gymnastics|🏋️ weights|🧗 climbing|🪂 parachute|🎨 art palette|🎭 theater masks|🎪 circus|🎟️ ticket|🎬 movie clapper|🎤 microphone|🎧 headphones|🎼 music score|🎵 music note|🎶 music notes|🎹 piano|🥁 drum|🎷 saxophone|🎺 trumpet|🎸 guitar|🎻 violin|🪩 disco ball|🎉 party popper|🎊 confetti|🎈 balloon|🎁 gift|🎆 fireworks|🎇 sparkler|🎀 ribbon'],
  ['Travel & places', '🚗 car|🚙 suv|🚕 taxi|🚌 bus|🚎 trolley|🚓 police car|🚑 ambulance|🚒 fire engine|🚐 van|🚚 truck|🚜 tractor|🏎️ race car|🏍️ motorcycle|🛵 scooter|🚲 bicycle|🛴 scooter|🚂 train|🚄 high speed train|🚇 subway|🚊 tram|🚆 rail|✈️ plane|🛩️ small airplane|🚀 rocket|🛸 flying saucer|🚁 helicopter|⛵ sailboat|🚤 speedboat|🛥️ boat|🚢 ship|⚓ anchor|🛟 life ring|🏕️ camping|⛺ tent|🏔️ snowy mountain|⛰️ mountain|🌋 volcano|🏞️ national park|🏖️ beach|🏝️ island|🏜️ desert|🌅 sunrise|🌄 mountain sunrise|🌇 sunset city|🌃 night skyline|🌉 bridge|🌌 milky way|🏠 house|🏡 garden house|🏰 castle|🗼 tower|🗽 statue of liberty|⛩️ shrine|🏟️ stadium|🎡 ferris wheel|🎢 roller coaster|🗺️ map|🧭 compass|🌍 earth europe africa|🌎 earth americas|🌏 earth asia|🪐 planet'],
  ['Objects', '⌚ watch|📱 phone|💻 laptop|⌨️ keyboard|🖥️ computer|🖱️ mouse|📷 camera|📸 photo flash|🎥 movie camera|📺 television|📻 radio|💡 light bulb|🔦 flashlight|🕯️ candle|🔋 battery|🔌 plug|🧲 magnet|🔭 telescope|🔬 microscope|🧬 dna|🔑 key|🗝️ old key|🔒 lock|🔓 unlocked|🧰 toolbox|🔧 wrench|🔨 hammer|⚙️ gear|🪛 screwdriver|🪚 saw|🛠️ tools|💎 diamond|👑 crown|💍 ring|👓 glasses|🕶️ sunglasses|🎩 top hat|🧢 cap|👒 hat|🧣 scarf|🧤 gloves|👕 shirt|👗 dress|👟 sneaker|🥾 hiking boot|🎒 backpack|👜 handbag|🧳 suitcase|🌂 umbrella|☂️ umbrella|🪭 fan|🧸 teddy bear|🪁 kite|🪀 yo yo|🪄 magic wand|🔮 crystal ball|📚 books|📖 book|✏️ pencil|🖊️ pen|📝 memo|💌 love letter|📬 mailbox|✉️ envelope|📦 package|🗓️ calendar|⏰ alarm clock|⏳ hourglass|🧵 thread|🪡 needle|🧶 yarn|🧷 safety pin|🪞 mirror|🧼 soap|🫧 bubbles|🪥 toothbrush|🛁 bath|🛋️ couch|🛏️ bed|🪑 chair|🚪 door|🔔 bell|🛎️ service bell|🎎 dolls|🧿 evil eye|🪬 hamsa'],
  ['Symbols & flags', '❤️ red heart love|🧡 orange heart|💛 yellow heart|💚 green heart|💙 blue heart|💜 purple heart|🖤 black heart|🤍 white heart|🤎 brown heart|🩷 pink heart|🩵 light blue heart|🩶 grey heart|💔 broken heart|💕 two hearts|💖 sparkling heart|💗 growing heart|💓 beating heart|💞 revolving hearts|💝 heart ribbon|💘 cupid heart|💯 hundred|💥 boom|💫 dizzy stars|💤 sleep|💢 anger|✅ check mark|❌ cross mark|❗ exclamation|❓ question|➕ plus|➖ minus|♾️ infinity|☮️ peace|☯️ yin yang|☸️ wheel dharma|🕉️ om|✝️ cross|☪️ crescent star|✡️ star david|♻️ recycle|⚜️ fleur de lis|🎵 music|♠️ spade|♥️ heart suit|♣️ club|♦️ diamond suit|🔴 red circle|🔵 blue circle|🟢 green circle|🟡 yellow circle|🟣 purple circle|🟠 orange circle|🔶 orange diamond|🔷 blue diamond|🏳️ white flag|🏴 black flag|🏁 finish flag|🚩 red flag|🏳️‍🌈 rainbow pride flag|🏳️‍⚧️ transgender pride flag|🏴‍☠️ pirate flag|🇺🇸 united states usa|🇨🇦 canada|🇲🇽 mexico|🇬🇧 united kingdom uk|🇮🇪 ireland|🇫🇷 france|🇩🇪 germany|🇮🇹 italy|🇪🇸 spain|🇵🇹 portugal|🇳🇱 netherlands|🇯🇵 japan|🇰🇷 korea|🇨🇳 china|🇮🇳 india|🇦🇺 australia|🇳🇿 new zealand|🇧🇷 brazil|🇿🇦 south africa']
].map(([name, list]) => ({ name, entries: list.split('|').map(item => {
  const i = item.indexOf(' ');
  return { emoji: item.slice(0, i), name: item.slice(i + 1) };
}) }));

// Search across the palette; opening the picker never focuses a text input.
export function emojiChoices(group, query = '') {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return EMOJI_GROUPS[group]?.entries ?? [];
  return EMOJI_GROUPS.flatMap(g => g.entries.filter(e =>
    terms.every(term => (e.name + ' ' + e.emoji + ' ' + g.name.toLowerCase()).includes(term))));
}

// One native modal. The selection callback decides what to do with the emoji.
export class EmojiPicker {
  constructor() {
    document.body.insertAdjacentHTML('beforeend', `<dialog class="emoji-picker" aria-label="Choose an emoji">
        <div class="sheet-heading"><h2>Choose an emoji</h2><button type="button" class="sheet-close emoji-close" aria-label="Close emoji picker" autofocus>✕</button></div>
        <input type="search" class="emoji-search" aria-label="Search emojis" placeholder="Search emojis" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search">
        <div class="emoji-groups" role="group" aria-label="Emoji categories">${EMOJI_GROUPS.map((g,i) => `<button type="button" data-emoji-group="${i}" aria-pressed="${i === 0}">${g.name}</button>`).join('')}</div>
        <div class="emoji-grid" aria-label="Emoji choices"></div>
        <p class="emoji-empty" role="status" hidden>No matching emojis. Try another word.</p>
      </dialog>`);
    this.dialog = document.querySelector('.emoji-picker');
    this.mount();
    for (const event of ['resize', 'scroll']) window.visualViewport?.addEventListener(event, () => this.fit());
  }

  fit() {
    const dialog = this.dialog;
    const viewport = window.visualViewport;
    if (!dialog?.open || !viewport) return;
    dialog.style.setProperty('--picker-height', `${Math.floor(viewport.height)}px`);
    dialog.style.setProperty('--picker-center', `${viewport.offsetTop + viewport.height / 2}px`);
  }

  close() {
    if (!this.dialog.open) return;
    this.dialog.querySelector('input')?.blur();
    this.dialog.close();
    this.opener?.focus({ preventScroll: true });
    this.choose = null;
  }

  open(opener, choose, current = null) {
    if (this.dialog.open) return;
    this.opener = opener;
    this.choose = choose;
    this.current = current;
    this.group = Math.max(0, EMOJI_GROUPS.findIndex(g => g.entries.some(e => e.emoji === current)));
    this.dialog.querySelector('.emoji-search').value = '';
    this.draw();
    this.dialog.showModal();
    this.dialog.querySelectorAll('[data-emoji-group]')[this.group]?.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
    this.fit();
    this.dialog.querySelector('.emoji-close').focus({ preventScroll: true });
  }

  mount() {
    const dialog = this.dialog;
    const search = dialog.querySelector('.emoji-search');
    const grid = dialog.querySelector('.emoji-grid');
    const empty = dialog.querySelector('.emoji-empty');
    const groups = [...dialog.querySelectorAll('[data-emoji-group]')];
    let choices = [];
    this.draw = () => {
      choices = emojiChoices(this.group, search.value);
      groups.forEach((btn, i) => btn.setAttribute('aria-pressed', String(!search.value.trim() && i === this.group)));
      grid.innerHTML = choices.map((e, i) =>
        `<button type="button" data-emoji-index="${i}" aria-label="${e.name}" title="${e.name}"${this.current ? ` aria-pressed="${e.emoji === this.current}"` : ''}>${e.emoji}</button>`).join('');
      empty.hidden = !!choices.length;
      grid.scrollTop = 0;
      groups[this.group]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    };
    dialog.querySelector('.emoji-close').addEventListener('click', () => this.close());
    dialog.addEventListener('cancel', e => { e.preventDefault(); this.close(); });
    dialog.addEventListener('click', e => {
      const category = e.target.closest('[data-emoji-group]');
      const choice = e.target.closest('[data-emoji-index]');
      if (category) {
        this.group = Number(category.dataset.emojiGroup);
        search.value = '';
        this.draw();
      } else if (choice) {
        const emoji = choices[Number(choice.dataset.emojiIndex)]?.emoji;
        if (!emoji || !this.choose) return;
        const choose = this.choose;
        this.close();
        choose(emoji);
      } else if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) this.close();
      }
    });
    search.addEventListener('input', this.draw);
    search.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); search.blur(); } });
  }
}
