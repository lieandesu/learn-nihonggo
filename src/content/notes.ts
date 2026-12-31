import { elementaryNotes } from "./elementary";

export type Row = [jp: string, romaji: string, en: string];
export interface Note {
  text: string[];
  /** Symbols to show in a grid, separated by spaces, when the lesson has none of its own. */
  chart?: string;
  /** Extra words and sentences. Not reviewed by a Japanese speaker, like the lessons. */
  more: Row[];
}

export const topics = [
  { title: "Greetings and manners", lessons: [1, 2, 10] },
  { title: "Introducing yourself", lessons: [3, 13, 14, 15] },
  { title: "Asking and understanding", lessons: [4, 5] },
  { title: "Numbers, prices and time", lessons: [6, 7, 12] },
  { title: "Out and about", lessons: [8, 9, 11] },
  { title: "Hiragana", lessons: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29] },
  { title: "Katakana", lessons: [30, 31, 32, 33, 34, 35, 36, 37, 38, 39] },
  { title: "Writing and typing", lessons: [40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50] },
  { title: "Writing about yourself", lessons: [51, 52, 53, 54] },
  { title: "Building sentences", lessons: [55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72] },
  { title: "First kanji in conversation", lessons: [73, 74, 75, 76, 77, 78, 79] },
  { title: "Daily routines and getting around", lessons: [80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90] },
  { title: "Casual speech and rules", lessons: [91, 92, 93, 94, 95, 96, 97, 98, 99, 100] },
  { title: "Plans and invitations", lessons: [101, 102, 103, 104, 105, 106, 107, 108, 109, 110] },
];

export const notes: Record<number, Note> = {
  ...elementaryNotes,
  1: {
    text: [
      "Greetings follow the time of day. Say ohayou gozaimasu in the morning, konnichiwa from late morning, and konbanwa once it is dark.",
      "With friends and family, plain ohayou is enough. Add gozaimasu for teachers, shop staff and people you don't know well. Konnichiwa and konbanwa have no longer form. People don't usually say those two to their own family.",
      "The last は in こんにちは and こんばんは is read wa. It is the same は that marks a topic, which you meet in lesson 3.",
      "Konbanwa is for meeting someone. When you leave to sleep, say oyasuminasai instead.",
    ],
    more: [
      ["おはよう", "ohayou", "Morning! (casual)"],
      ["またあした", "mata ashita", "See you tomorrow"],
      ["おやすみなさい", "oyasuminasai", "Good night (before sleeping)"],
      ["さようなら", "sayounara", "Goodbye (for a longer parting)"],
    ],
  },
  2: {
    text: [
      "Sumimasen does three jobs: it gets someone's attention, makes a small apology, and thanks someone for going to some trouble. With friends and family, gomen nasai is the usual way to say sorry.",
      "Onegaishimasu asks someone to do something for you, or accepts an offer. When you ask for a thing, such as water, you will often hear kudasai instead. Lesson 8 covers that.",
      "Daijoubu desu can mean “I'm fine” or “no, thank you”. A small wave of the hand makes the “no” clear.",
      "Arigatou by itself is casual. Doumo at the front makes the thanks stronger.",
    ],
    more: [
      ["どうもありがとうございます", "doumo arigatou gozaimasu", "Thank you very much"],
      ["どういたしまして", "dou itashimashite", "You're welcome"],
      ["ごめんなさい", "gomen nasai", "I'm sorry"],
      ["はい、おねがいします", "hai, onegaishimasu", "Yes, please"],
      ["いいえ、だいじょうぶです", "iie, daijoubu desu", "No, thank you"],
    ],
  },
  3: {
    text: [
      "The pattern A は B です means “A is B”. は is read wa here and marks what you are talking about. です closes the sentence politely, and works for am, is and are.",
      "Japanese drops whatever is obvious. When you introduce yourself, everyone knows you mean you, so “Maria desu” sounds more natural than the full sentence.",
      "から means from, and it comes after the place: Firipin kara. Kimashita means came.",
      "Add san to other people's names to be polite. Never add it to your own.",
      "A first meeting has a fixed order: hajimemashite, your name, where you are from, then yoroshiku onegaishimasu.",
    ],
    more: [
      ["わたし", "watashi", "I, me"],
      ["から", "kara", "from"],
      ["マリアです", "maria desu", "I'm Maria"],
      ["わたしはフィリピンじんです", "watashi wa firipin-jin desu", "I'm Filipino"],
      ["マリアさんはがくせいです", "maria-san wa gakusei desu", "Maria is a student"],
    ],
  },
  4: {
    text: [
      "Polite action words end in masu. Change only the ending and you get “not”, the past, and “did not”. The part before it stays the same, so one word gives you four.",
      "The same masu form covers now and later: tabemasu is “I eat” and also “I will eat”.",
      "Wakarimashita is the past form, “it has become clear”. Use it when you have just understood something.",
      "Hai means “that's right”, not always “yes”. If someone asks “You don't eat meat?” and you don't, answer hai.",
      "People also say hai while listening. It shows they hear you, and it doesn't always mean they agree.",
    ],
    more: [
      ["たべます", "tabemasu", "eat, will eat"],
      ["たべません", "tabemasen", "don't eat, won't eat"],
      ["たべました", "tabemashita", "ate"],
      ["たべませんでした", "tabemasen deshita", "didn't eat"],
      ["ゆっくりおねがいします", "yukkuri onegaishimasu", "Slowly, please"],
      ["ちょっとまってください", "chotto matte kudasai", "Please wait a moment"],
    ],
  },
  5: {
    text: [
      "To ask a question, say the normal polite sentence and add か at the end. Nothing else moves, so eki desu (it's a station) becomes eki desu ka (is it a station?).",
      "Kore is something near you, sore is near the person you are talking to, and are is away from both of you.",
      "The question word sits where the answer will go: kore wa nan desu ka, kore wa hon desu.",
      "“What” is nan before desu, and nani before most small words such as ga and o.",
      "You can stop halfway when the rest is obvious. Onamae wa? is short for “As for your name, what is it?”.",
    ],
    more: [
      ["それはなんですか", "sore wa nan desu ka", "What is that? (near you)"],
      ["あれはえきですか", "are wa eki desu ka", "Is that a station? (over there)"],
      ["はい、えきです", "hai, eki desu", "Yes, it's a station"],
      ["いいえ、ちがいます", "iie, chigaimasu", "No, it isn't"],
      ["だれ", "dare", "who"],
      ["どこ", "doko", "where"],
      ["いつ", "itsu", "when"],
    ],
  },
  6: {
    text: [
      "Learn one to ten and you can count to 99. Tens go first: 20 is “two ten”, and 35 is “three ten five”.",
      "Three numbers have two readings: 4 is yon or shi, 7 is nana or shichi, and 9 is kyuu or ku. For counting and phone numbers, yon, nana and kyuu are the safe choice.",
      "Zero is zero or rei. Read phone numbers one digit at a time.",
    ],
    more: [
      ["ゼロ", "zero", "0"],
      ["じゅういち", "juu ichi", "11"],
      ["じゅうよん", "juu yon", "14"],
      ["にじゅう", "ni juu", "20"],
      ["さんじゅうご", "san juu go", "35"],
      ["きゅうじゅうきゅう", "kyuu juu kyuu", "99"],
    ],
  },
  7: {
    text: [
      "Say the biggest part first: 1,500 is sen go hyaku, “thousand, five hundred”.",
      "Some sounds change to make the number easier to say. Learn these as whole words: sanbyaku (300), roppyaku (600), happyaku (800), sanzen (3,000) and hassen (8,000).",
      "100 and 1,000 are just hyaku and sen, with no “one” in front. 10,000 does need it: ichi man.",
      "Japanese counts big numbers in groups of ten thousand. 20,000 is “two man” and 100,000 is “ten man”.",
      "For prices, add en (yen) at the end.",
    ],
    more: [
      ["にひゃく", "ni hyaku", "200"],
      ["ごひゃくえん", "go hyaku en", "500 yen"],
      ["せんごひゃく", "sen go hyaku", "1,500"],
      ["さんぜん", "sanzen", "3,000"],
      ["はっせん", "hassen", "8,000"],
      ["いちまんにせん", "ichi man ni sen", "12,000"],
      ["じゅうまん", "juu man", "100,000"],
    ],
  },
  8: {
    text: [
      "To ask for a thing, name it and add o kudasai. を marks what you want and is read o.",
      "If you don't know the word, point and say kore (this one here) or sore (the one near you).",
      "The number goes after を: kore o futatsu kudasai. For small objects, count hitotsu, futatsu, mittsu.",
      "De ii desu ka asks whether something is all right. Put the way you want to pay in front.",
      "Staff greet you with irasshaimase as you come in. You don't need to answer, and a small nod is fine.",
      "Chotto softens what you say. Chotto… with a pause is often a polite no.",
    ],
    more: [
      ["いらっしゃいませ", "irasshaimase", "Welcome (said by staff)"],
      ["みるだけです", "miru dake desu", "I'm just looking"],
      ["これをふたつください", "kore o futatsu kudasai", "Two of these, please"],
      ["もっとやすいのはありますか", "motto yasui no wa arimasu ka", "Do you have a cheaper one?"],
      ["げんきんでいいですか", "genkin de ii desu ka", "Is cash OK?"],
      ["ふくろはいりますか", "fukuro wa irimasu ka", "Do you need a bag? (said by staff)"],
    ],
  },
  9: {
    text: [
      "At the door you will be asked how many people you are. Answer hitori desu for one or futari desu for two.",
      "Call the staff with sumimasen. It isn't rude, even across the room.",
      "Order with the same pattern as shopping: the item, then o kudasai, with the number before kudasai.",
      "You don't tip in Japan. In many places you take the bill to the till and pay there.",
      "Say oishii desu while you eat and oishikatta desu afterwards. As you leave, gochisousama deshita thanks the staff.",
    ],
    more: [
      ["なんめいさまですか", "nanmei-sama desu ka", "How many people? (said by staff)"],
      ["ふたりです", "futari desu", "Two people"],
      ["おすすめはなんですか", "osusume wa nan desu ka", "What do you recommend?"],
      ["コーヒーをふたつください", "koohii o futatsu kudasai", "Two coffees, please"],
      ["たまごがたべられません", "tamago ga taberaremasen", "I can't eat eggs"],
      ["おいしかったです", "oishikatta desu", "It was delicious"],
    ],
  },
  10: {
    text: [
      "These phrases come in pairs, and each has its own moment. Learn them whole. A word-for-word translation doesn't help much.",
      "Itadakimasu comes before the first bite. It thanks everyone behind the food. Gochisousama deshita closes the meal.",
      "The person leaving says itte kimasu, “I'll go and come back”, and the person staying answers itterasshai. Coming back, tadaima is answered with okaerinasai.",
      "Say ojama shimasu when you step into someone else's home.",
    ],
    more: [
      ["いってらっしゃい", "itterasshai", "Take care (to someone leaving)"],
      ["おかえりなさい", "okaerinasai", "Welcome home"],
      ["おじゃまします", "ojama shimasu", "May I come in? (entering a home)"],
      ["ごちそうさま", "gochisousama", "Thanks for the meal (casual)"],
    ],
  },
  11: {
    text: [
      "Put the place first, then wa doko desu ka: “As for the station, where is it?”.",
      "Here, there and over there follow the same idea as kore, sore, are. Koko is near you, soko is near the other person, asoko is away from both.",
      "To ask whether there is one at all, use wa arimasu ka.",
      "の joins two nouns, with the main one last: eki no mae is “the front of the station”.",
      "Begin with sumimasen when you stop a stranger. If you miss the answer, say mou ichido onegaishimasu.",
    ],
    more: [
      ["そこです", "soko desu", "It's there (near you)"],
      ["みぎ", "migi", "right"],
      ["ひだり", "hidari", "left"],
      ["まっすぐいってください", "massugu itte kudasai", "Go straight, please"],
      ["コンビニはありますか", "konbini wa arimasu ka", "Is there a convenience store?"],
      ["えきのまえです", "eki no mae desu", "It's in front of the station"],
    ],
  },
  12: {
    text: [
      "The hour is a number plus ji. Three of them don't use the usual counting form: yoji (4), shichiji (7) and kuji (9).",
      "Add han for half past. Put gozen in front for the morning (AM) and gogo for the afternoon and evening (PM).",
      "Kara means from and made means until. Both come after the time.",
      "The days of the week all end in youbi.",
    ],
    more: [
      ["ごごさんじです", "gogo sanji desu", "It's 3 PM"],
      ["くじからごじまで", "kuji kara goji made", "from nine to five"],
      ["きのう", "kinou", "yesterday"],
      ["げつようび", "getsuyoubi", "Monday"],
      ["かようび", "kayoubi", "Tuesday"],
      ["すいようび", "suiyoubi", "Wednesday"],
      ["もくようび", "mokuyoubi", "Thursday"],
      ["きんようび", "kin'youbi", "Friday"],
      ["どようび", "doyoubi", "Saturday"],
      ["にちようび", "nichiyoubi", "Sunday"],
    ],
  },
  13: {
    text: [
      "In English you like something. In Japanese the thing itself “is liked”, so it takes が: anime ga suki desu.",
      "To say you don't, change desu to ja nai desu. In these sentences は often replaces が.",
      "Amari means “not much”, and it always needs a negative ending after it.",
      "と joins nouns, like “and”.",
      "Suki desu said to a person can sound like you are in love with them, so name the thing you mean.",
    ],
    more: [
      ["ねこがすきですか", "neko ga suki desu ka", "Do you like cats?"],
      ["いぬとねこがすきです", "inu to neko ga suki desu", "I like dogs and cats"],
      ["おんがくがだいすきです", "ongaku ga daisuki desu", "I love music"],
      ["サッカーはすきじゃないです", "sakkaa wa suki ja nai desu", "I don't like soccer"],
      ["どんなおんがくがすきですか", "donna ongaku ga suki desu ka", "What kind of music do you like?"],
    ],
  },
  14: {
    text: [
      "An action word ending in te imasu describes something going on now, or something you do regularly. Benkyou shite imasu can mean you are studying this minute or that you are learning these days.",
      "Where you live and work also use this form: sunde imasu, hataraite imasu.",
      "を marks what the action is done to: nihongo o benkyou shite imasu.",
      "Hanasemasu means can speak. The language usually takes が.",
      "For a job or role, the simple pattern from lesson 3 is enough: gakusei desu.",
    ],
    more: [
      ["まいにちべんきょうしています", "mainichi benkyou shite imasu", "I study every day"],
      ["とうきょうにすんでいます", "toukyou ni sunde imasu", "I live in Tokyo"],
      ["はたらいています", "hataraite imasu", "I work, I'm working"],
      ["かいしゃいんです", "kaishain desu", "I'm an office worker"],
      ["えいごがはなせます", "eigo ga hanasemasu", "I can speak English"],
      ["にほんごがすこしはなせます", "nihongo ga sukoshi hanasemasu", "I can speak a little Japanese"],
    ],
  },
  15: {
    text: [
      "You now have every piece of a one-minute introduction. The usual order is: greeting, name, where you are from, what you do, what you like, closing.",
      "Leave out watashi wa after the first sentence. Repeating it sounds stiff.",
      "When the other person says yoroshiku onegaishimasu first, answer with kochira koso, “the pleasure is mine”.",
      "Then ask something back. Nani ga suki desu ka works with almost anyone.",
      "Here is a full introduction to read aloud. Change the parts that aren't true for you.",
    ],
    more: [
      ["はじめまして。マリアです。", "hajimemashite. maria desu.", "Nice to meet you. I'm Maria."],
      ["フィリピンからきました。", "firipin kara kimashita.", "I'm from the Philippines."],
      ["がくせいです。", "gakusei desu.", "I'm a student."],
      ["にほんごをべんきょうしています。", "nihongo o benkyou shite imasu.", "I'm studying Japanese."],
      ["おんがくがすきです。", "ongaku ga suki desu.", "I like music."],
      ["よろしくおねがいします。", "yoroshiku onegaishimasu.", "Pleased to meet you."],
      ["こちらこそ、よろしくおねがいします", "kochira koso, yoroshiku onegaishimasu", "The pleasure is mine (a reply)"],
      ["おしごとはなんですか", "oshigoto wa nan desu ka", "What do you do for work?"],
    ],
  },
  16: {
    text: [
      "Japanese uses three scripts together. Hiragana writes Japanese words and grammar endings, katakana writes borrowed words, and kanji carry meanings. Start with hiragana, because it can write any Japanese sound.",
      "Each symbol is one sound and one beat. The five vowels never change: a as in father, i as in machine, u as in flute but with relaxed lips, e as in met, o as in more.",
      "Every other row is a consonant plus these five vowels in the same order: a, i, u, e, o.",
    ],
    more: [["いい", "ii", "good"], ["あう", "au", "to meet"]],
  },
  17: {
    text: [
      "Put k in front of each vowel: ka, ki, ku, ke, ko.",
      "In print, the lower part of き is often joined to the bars. By hand it is usually written with a gap, so both shapes are the same letter.",
    ],
    more: [["あか", "aka", "red"], ["えき", "eki", "station"], ["いけ", "ike", "pond"], ["かく", "kaku", "to write"]],
  },
  18: {
    text: [
      "The second symbol breaks the pattern: し is shi, not si.",
      "The u in す is often almost silent. That is why desu sounds like “dess” and suki like “ski”.",
    ],
    more: [["あさ", "asa", "morning"], ["しお", "shio", "salt"], ["いす", "isu", "chair"], ["せかい", "sekai", "world"]],
  },
  19: {
    text: [
      "Two symbols break the pattern: ち is chi and つ is tsu.",
      "For tsu, start as if to say “cats” and keep only the end. It is one beat.",
    ],
    more: [["たかい", "takai", "high, expensive"], ["つき", "tsuki", "moon"], ["とけい", "tokei", "clock, watch"], ["おとこ", "otoko", "man"]],
  },
  20: {
    text: [
      "This row is regular: na, ni, nu, ne, no.",
      "の is also one of the most useful small words. It joins two nouns, like 's in English: watashi no hon is “my book”.",
    ],
    more: [["なに", "nani", "what"], ["にく", "niku", "meat"], ["あに", "ani", "(my) older brother"], ["この", "kono", "this …"]],
  },
  21: {
    text: [
      "ふ sits between hu and fu. Blow softly through both lips, without touching your teeth.",
      "は and へ change their sound when they work as small grammar words: は is read wa and へ is read e. Inside ordinary words they stay ha and he.",
    ],
    more: [["ひと", "hito", "person"], ["はは", "haha", "(my) mother"], ["ふく", "fuku", "clothes"], ["はし", "hashi", "chopsticks, or bridge"]],
  },
  22: {
    text: [
      "This row is regular: ma, mi, mu, me, mo.",
      "も is also a small word meaning “too”: watashi mo is “me too”.",
    ],
    more: [["まち", "machi", "town"], ["むし", "mushi", "insect"], ["め", "me", "eye"], ["なまえ", "namae", "name"]],
  },
  23: {
    text: [
      "There are only three: ya, yu, yo.",
      "Look at their size. Written small, they blend with the symbol before them. You will learn those in lesson 28.",
    ],
    more: [["へや", "heya", "room"], ["ゆめ", "yume", "dream"], ["よむ", "yomu", "to read"], ["やすみ", "yasumi", "a break, a day off"]],
  },
  24: {
    text: [
      "The Japanese r is a single light tap of the tongue, close to the r in Filipino. It sits between an English r, l and d.",
      "Japanese has no separate L, so borrowed words with L use this row too.",
    ],
    more: [["くるま", "kuruma", "car"], ["はる", "haru", "spring"], ["よる", "yoru", "night"], ["ろく", "roku", "six"], ["れきし", "rekishi", "history"]],
  },
  25: {
    text: [
      "を is used for one job only: marking what an action is done to. It sounds the same as お.",
      "ん is the only consonant that stands alone, and it takes a full beat: ni-ho-n is three. Before p, b and m it sounds more like m.",
      "That completes the 46 basic hiragana. The next lessons only add marks and small letters to symbols you already know.",
    ],
    more: [
      ["かわ", "kawa", "river"], ["にほん", "nihon", "Japan"], ["みかん", "mikan", "mandarin orange"],
      ["わたしのほん", "watashi no hon", "my book"], ["ほんをかう", "hon o kau", "to buy a book"],
    ],
  },
  26: {
    text: [
      "Two small marks make a sound heavier: k becomes g, s becomes z, t becomes d and h becomes b. A small circle turns h into p.",
      "There is no new shape to learn. If you can read か, you can read が.",
      "じ and ぢ are both ji, and ず and づ are both zu. Nearly all words use じ and ず.",
    ],
    more: [
      ["ごはん", "gohan", "rice, a meal"], ["でんわ", "denwa", "telephone"], ["ともだち", "tomodachi", "friend"],
      ["じかん", "jikan", "time"], ["かぜ", "kaze", "wind, or a cold"], ["さんぽ", "sanpo", "a walk"],
    ],
  },
  27: {
    text: [
      "Small っ has no sound of its own. Hold your mouth ready for the next consonant, wait one beat, then say it.",
      "Romaji shows it as a double consonant: きって is kitte.",
      "The wait changes the meaning. Kite is “come here” and kitte is “stamp”, so don't rush it.",
    ],
    more: [["もっと", "motto", "more"], ["きっぷ", "kippu", "ticket"], ["まって", "matte", "wait"], ["けっこん", "kekkon", "marriage"], ["いっぱい", "ippai", "full, a lot"]],
  },
  28: {
    text: [
      "Take a symbol from the i column (き, し, ち and so on) and add a small ゃ, ゅ or ょ. The two together make one beat.",
      "Size matters. びょういん with a small ょ is a hospital. びよういん with a full-size よ is a beauty salon.",
      "The grid shows all the common blends.",
    ],
    chart: "きゃ きゅ きょ しゃ しゅ しょ ちゃ ちゅ ちょ にゃ にゅ にょ ひゃ ひゅ ひょ みゃ みゅ みょ りゃ りゅ りょ ぎゃ ぎゅ ぎょ じゃ じゅ じょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ",
    more: [
      ["しゃしん", "shashin", "photo"], ["りょこう", "ryokou", "travel"], ["べんきょう", "benkyou", "study"],
      ["びょういん", "byouin", "hospital"], ["びよういん", "biyouin", "beauty salon"],
    ],
  },
  29: {
    text: [
      "A long vowel lasts two beats and changes the word: yuki is snow, yuuki is courage.",
      "Long a, i and u add the same vowel: ああ, いい, うう.",
      "Long o is usually written おう, and long e is usually written えい. Say them as one held sound.",
      "A few common words use おお instead, such as ookii (big). Learn those one by one.",
    ],
    more: [
      ["おかあさん", "okaasan", "mother"], ["おとうさん", "otousan", "father"], ["おおきい", "ookii", "big"],
      ["ゆき", "yuki", "snow"], ["ゆうき", "yuuki", "courage"], ["くうき", "kuuki", "air"],
    ],
  },
  30: {
    text: [
      "Katakana has the same sounds as hiragana with different shapes, so you are only learning new pictures.",
      "Use it for borrowed words, foreign names and places, and sound effects. It also makes a word stand out, a little like italics.",
      "Some pairs look alike in both scripts, such as か and カ, or き and キ. Katakana is straighter and sharper.",
    ],
    more: [["キウイ", "kiui", "kiwi fruit"], ["カカオ", "kakao", "cacao"]],
  },
  31: {
    text: [
      "シ (shi) and ツ (tsu) are the pair people mix up most. In シ the short strokes line up on the left. In ツ they line up along the top.",
      "Borrowed words follow Japanese sounds, so say them aloud when you don't recognise them. Tesuto is easier to hear than to read.",
    ],
    more: [["サイト", "saito", "website"], ["テキスト", "tekisuto", "textbook, text"], ["タコス", "takosu", "tacos"]],
  },
  32: {
    text: [
      "ノ is a single stroke, and several others grow from it. Compare ノ, フ and ヌ slowly.",
      "ハ is two strokes that lean apart. ヘ looks almost the same as hiragana へ.",
      "The f sound in borrowed words uses フ.",
    ],
    more: [["ネクタイ", "nekutai", "necktie"], ["ツナ", "tsuna", "tuna"], ["ナイト", "naito", "night"]],
  },
  33: {
    text: [
      "マ and ム are the pair to watch. マ has its corner at the top right. ム has a flat base.",
      "メ is two crossing strokes. Compare it with ナ, which has a level bar.",
      "モ looks close to hiragana も, with straight lines.",
    ],
    more: [["トマト", "tomato", "tomato"], ["マスク", "masuku", "mask"], ["タイム", "taimu", "time (in sport)"], ["モモ", "momo", "peach"]],
  },
  34: {
    text: [
      "ソ (so) and ン (n) differ like ツ and シ. In ソ the long stroke comes down from the top. In ン it rises from the bottom.",
      "Both L and R become this row, so “light” and “right” are the same word in katakana.",
      "You have now seen all 46 basic katakana.",
    ],
    more: [["カメラ", "kamera", "camera"], ["トイレ", "toire", "toilet"], ["アメリカ", "amerika", "America"], ["ロシア", "roshia", "Russia"]],
  },
  35: {
    text: [
      "The two marks and the small circle work exactly as they do in hiragana: カ becomes ガ, ハ becomes バ or パ.",
      "Long borrowed words are often cut short. Pasokon is “personal computer” and terebi is “television”.",
      "Some look familiar but mean something else. Arubaito, from German, is a part-time job.",
    ],
    more: [
      ["テレビ", "terebi", "TV"], ["バナナ", "banana", "banana"], ["ビル", "biru", "building"],
      ["パソコン", "pasokon", "computer"], ["アルバイト", "arubaito", "part-time job"],
    ],
  },
  36: {
    text: [
      "Small ッ is the same one-beat pause as small っ.",
      "Japanese words can't end in t, d, p or g, so English words with a short vowel often get a pause and an extra vowel: bed is beddo, cup is kappu.",
    ],
    more: [["ネット", "netto", "the internet"], ["ポケット", "poketto", "pocket"], ["ロボット", "robotto", "robot"], ["サッカー", "sakkaa", "soccer"], ["クッキー", "kukkii", "cookie"]],
  },
  37: {
    text: [
      "Small ャ, ュ and ョ blend as they do in hiragana.",
      "Katakana also uses small vowels for sounds Japanese didn't have: ファ is fa, フィ is fi, フェ is fe and フォ is fo. Say each in one beat.",
    ],
    chart: "キャ キュ キョ シャ シュ ショ チャ チュ チョ ジャ ジュ ジョ",
    more: [["ニュース", "nyuusu", "news"], ["メニュー", "menyuu", "menu"], ["キャンプ", "kyanpu", "camping"], ["シャワー", "shawaa", "shower"], ["ジョギング", "jogingu", "jogging"]],
  },
  38: {
    text: [
      "ー holds the vowel before it for one more beat. In vertical writing the line stands upright.",
      "It changes meanings: biru is a building and biiru is a beer.",
      "English words ending in er, ar or or usually end in a long a: suupaa, konpyuutaa.",
    ],
    more: [
      ["ビール", "biiru", "beer"], ["ビル", "biru", "building"], ["スーパー", "suupaa", "supermarket"],
      ["タクシー", "takushii", "taxi"], ["コンピューター", "konpyuutaa", "computer"],
    ],
  },
  39: {
    text: [
      "Café menus are mostly katakana, which makes them good reading practice.",
      "Read each word aloud, slowly, then a little faster. Most will turn into an English word you know.",
      "Order with o kudasai from lesson 8. To choose hot or iced, say hotto de or aisu de, then onegaishimasu.",
    ],
    more: [
      ["ホットコーヒー", "hotto koohii", "hot coffee"], ["アイスコーヒー", "aisu koohii", "iced coffee"],
      ["オレンジジュース", "orenji juusu", "orange juice"], ["チーズケーキ", "chiizu keeki", "cheesecake"], ["サラダ", "sarada", "salad"],
      ["ホットでおねがいします", "hotto de onegaishimasu", "Hot, please"],
    ],
  },
  40: {
    text: [
      "Two rules cover most strokes: go from top to bottom, and from left to right. A bar that crosses a downstroke usually comes first.",
      "Strokes end in one of three ways: a firm stop, a small hook, or a sweep that fades out. Look at how each one finishes.",
      "The right order makes your writing easier to read, and helps handwriting tools recognise it.",
    ],
    more: [["あお", "ao", "blue"], ["かさ", "kasa", "umbrella"], ["すいか", "suika", "watermelon"]],
  },
  41: {
    text: [
      "Many symbols here end in a loop: な, ぬ, ね, は and ほ. Keep it small and flat, near the bottom.",
      "は, ほ and け start with the same tall stroke on the left. Write it first.",
    ],
    more: [["ねこ", "neko", "cat"], ["ひと", "hito", "person"], ["ふね", "fune", "boat"]],
  },
  42: {
    text: [
      "ね, れ and わ share their left side and differ only in how the right side ends: a loop, a flick outwards, or a curve inwards.",
      "る and ろ are the same except for the loop at the end of る.",
      "り is two strokes. The left is short and the right is long.",
    ],
    more: [["ゆめ", "yume", "dream"], ["わたし", "watashi", "I, me"], ["さむらい", "samurai", "samurai"]],
  },
  43: {
    text: [
      "Imagine each symbol in a square of the same size. Even spacing makes writing look neat.",
      "Small letters such as っ and ょ get their own square. Write them at about half size in the lower left.",
      "Add the two marks or the circle last, at the top right.",
    ],
    more: [["がっこう", "gakkou", "school"], ["おちゃ", "ocha", "tea"], ["ざっし", "zasshi", "magazine"]],
  },
  44: {
    text: [
      "Katakana strokes are straight, with clear corners. Avoid the soft curves of hiragana.",
      "For シ, write the two short strokes down the left side, then sweep the long one up from the bottom left.",
      "For ソ, the short stroke is at the top left and the long one comes down from the top right.",
    ],
    more: [["キウイ", "kiui", "kiwi fruit"], ["アイス", "aisu", "ice cream"], ["イカ", "ika", "squid"]],
  },
  45: {
    text: [
      "For ツ, write the two short strokes along the top, then bring the long one down from the top right.",
      "ナ and メ cross in different ways. ナ has a level bar with a stroke through it.",
      "ト is a tall line first, then a short stroke on the right.",
    ],
    more: [["テスト", "tesuto", "test"], ["テニス", "tenisu", "tennis"], ["ネクタイ", "nekutai", "necktie"]],
  },
  46: {
    text: [
      "ン follows シ: the long stroke rises from the bottom left. ソ follows ツ: it comes down from the top.",
      "ラ, フ, ワ and ク all share a corner at the top right. Check what sits above or beside it.",
      "ロ is a small square in three strokes.",
    ],
    more: [["ワイン", "wain", "wine"], ["カメラ", "kamera", "camera"], ["トイレ", "toire", "toilet"]],
  },
  47: {
    text: [
      "The long mark ー is one level stroke in the middle of its own square. When you write from top to bottom, make it a vertical line.",
      "Small ッ, ャ, ュ and ョ go in the lower left of their square, about half size.",
      "Say the word as you write, one symbol per beat, with small ャ, ュ and ョ joined to the symbol before.",
    ],
    more: [["コーヒー", "koohii", "coffee"], ["ポケット", "poketto", "pocket"], ["メニュー", "menyuu", "menu"]],
  },
  48: {
    text: [
      "You type Japanese by typing romaji. The keyboard turns it into hiragana, the space bar offers kanji, and Enter accepts your choice.",
      "Type what is written, not what you hear. こんにちは is konnichiha, the small word は is ha, へ is he and を is wo.",
      "Double a consonant for っ. Type nn for ん when a vowel or y follows. Use the hyphen key for ー.",
      "On an iPhone, add it under Settings, General, Keyboard, Keyboards. On Android, add Japanese in your keyboard's language settings.",
    ],
    more: [["がっこう", "gakkou", "school"], ["りょこう", "ryokou", "travel"], ["でんわ", "denwa", "telephone"]],
  },
  49: {
    text: [
      "Choose the script by where the word comes from. Japanese words and grammar go in hiragana, and borrowed words and foreign names go in katakana.",
      "Real sentences mix them. In terebi o mimasu, only “TV” is in katakana.",
      "Later, kanji will replace many hiragana words. The endings stay in hiragana.",
    ],
    more: [
      ["テレビをみます", "terebi o mimasu", "I watch TV"], ["コーヒーをください", "koohii o kudasai", "Coffee, please"],
      ["カードでおねがいします", "kaado de onegaishimasu", "By card, please"],
    ],
  },
  50: {
    text: [
      "Write how your name sounds, not how it is spelled. Say it slowly and split it into beats.",
      "Japanese syllables end in a vowel or n, so extra vowels appear: Chris becomes Kurisu. After t and d the extra vowel is usually o.",
      "Sounds that Japanese lacks move to the nearest one: L becomes r, V is often b, and “th” becomes s or z.",
      "Put a dot ・ between your first name and family name.",
      "There can be more than one good spelling. Pick one and keep it.",
    ],
    more: [
      ["クリス", "kurisu", "Chris"], ["マイケル", "maikeru", "Michael"], ["サラ", "sara", "Sarah"], ["ホセ", "hose", "Jose"],
      ["グレース", "gureesu", "Grace"], ["デイビッド", "deibiddo", "David"], ["マリア・サントス", "maria santosu", "Maria Santos"],
    ],
  },
};
