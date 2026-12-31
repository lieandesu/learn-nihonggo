import type { Item, Lesson } from "../types";
import type { Note, Row } from "./notes";

export const elementaryLessons: Lesson[] = [];
export const elementaryItems: Item[] = [];
export const elementaryNotes: Record<number, Note> = {};

/** Spaces in the Japanese separate the tiles of a "put the words in order" question. `others` are further answers to accept. */
type Card = [kana: string, romaji: string, meaning: string, tip: string, written: string, ...others: string[]];
type Pattern = [title: string, question: string, correct: string, other: string, third: string, rule: string];

function unit(number: number, title: string, goal: string, cards: Card[], pattern: Pattern, note: Note, scene?: Row[]) {
  const id = `s4-l${number}`;
  const [patternTitle, question, correct, other, third, rule] = pattern;
  const options = [other, third];
  const answer = number % 3;
  options.splice(answer, 0, correct);
  const kanjiFirst = number >= 73 && number <= 79; // these lessons teach the first 50 kanji inside words
  const entries = cards.map(([kana, romaji, en, tip, written, ...others], index): Item => {
    const jp = kanjiFirst ? written : kana;
    return {
      stage: 4, lesson: number, id: `${id}-p${String(index + 1).padStart(2, "0")}`, type: "phrase",
      jp, romaji, en, note: tip, kanji: kanjiFirst || written === kana.replaceAll(" ", "") ? null : written,
      accept: [kana, written, ...others], hint: `Start with “${jp.split(" ")[0]}”`, reviewed: false,
    };
  });
  elementaryLessons.push({
    number, title, stage: 4, id, goal, scene,
    pattern: {
      title: patternTitle, examples: entries.slice(0, 2), question, options, answer, rule,
      hint: "Compare the two examples aloud and look at the small words.", reviewed: false,
    },
  });
  elementaryItems.push(...entries);
  elementaryNotes[number] = note;
}

// Write a personal profile

unit(51, "Where I live", "Write two sentences about your home and where you come from.", [
  ["マニラに すんでいます", "manira ni sunde imasu", "I live in Manila", "Swap in your own town before に.", "マニラに住んでいます"],
  ["かぞくと すんでいます", "kazoku to sunde imasu", "I live with my family", "と comes after the people you share a home with.", "家族と住んでいます"],
  ["わたしは フィリピンじんです", "watashi wa firipin-jin desu", "I'm Filipino", "Add じん after a country to say where a person is from.", "私はフィリピン人です", "フィリピンじんです"],
  ["いえは えきの ちかくです", "ie wa eki no chikaku desu", "My home is near the station", "Name the landmark, then add の ちかく.", "家は駅の近くです", "うちはえきのちかくです"],
  ["しずかな まちです", "shizuka na machi desu", "It's a quiet town", "The describing word goes before まち.", "静かな町です"],
], ["に and と with sunde imasu", "Which small word follows the place you live in?", "ni", "to", "wa",
  "Use ni after the place and to after the people. Both go straight before sunde imasu."], {
  text: [
    "すんでいます means “live” in the sense of having your home somewhere. The place takes に.",
    "On its own, と means “with”: かぞくと (with my family), ともだちと (with a friend). If you live alone, say ひとりで instead.",
    "Country plus じん names a person's nationality. Country plus ご names a language.",
  ],
  more: [
    ["ひとりで すんでいます", "hitori de sunde imasu", "I live alone"],
    ["セブから きました", "sebu kara kimashita", "I'm from Cebu"],
    ["どこに すんでいますか", "doko ni sunde imasu ka", "Where do you live?"],
    ["アパート", "apaato", "apartment"],
    ["にぎやかな まち", "nigiyaka na machi", "a lively town"],
  ],
});

unit(52, "Work and studies", "Describe your work or studies in a short message.", [
  ["かいしゃで はたらいています", "kaisha de hataraite imasu", "I work at a company", "で marks the place where the action happens.", "会社で働いています"],
  ["だいがくで べんきょうしています", "daigaku de benkyou shite imasu", "I'm studying at university", "Change the first word to name another school.", "大学で勉強しています"],
  ["しごとは かんごしです", "shigoto wa kangoshi desu", "My job is nursing", "Put the name of the job before です.", "仕事は看護師です"],
  ["しごとは たのしいです", "shigoto wa tanoshii desu", "Work is fun", "The feeling word goes last, before です.", "仕事は楽しいです"],
  ["いま にほんごを べんきょうしています", "ima nihongo o benkyou shite imasu", "I'm studying Japanese now", "Begin with the time word.", "今日本語を勉強しています", "にほんごをいまべんきょうしています"],
], ["で and work", "What does de mark in both sentences?", "The place where you do something", "The person you work with", "The time you start",
  "Put de after the place where an action happens. Working and studying are actions, so they use de."], {
  text: [
    "ています describes something you do these days, not only at this minute. はたらいています is the normal way to say you have a job somewhere.",
    "Living uses に, but working and studying use で. Living is a state. Working is an action you do in a place.",
    "To give your job, say しごとは, the job, and です. You can also skip the first part: かんごしです.",
  ],
  more: [
    ["せんせい", "sensei", "teacher"],
    ["エンジニア", "enjinia", "engineer"],
    ["てんいん", "ten'in", "shop assistant"],
    ["おしごとは なんですか", "oshigoto wa nan desu ka", "What is your job?"],
    ["しごとを さがしています", "shigoto o sagashite imasu", "I'm looking for a job"],
  ],
});

unit(53, "Favorite activities", "Write about a favorite activity and ask a friend about theirs.", [
  ["りょうりを するのが すきです", "ryouri o suru no ga suki desu", "I like cooking", "の turns the action into something you can like.", "料理をするのが好きです"],
  ["えいがを みるのが すきです", "eiga o miru no ga suki desu", "I like watching movies", "Name what you watch, then the action.", "映画を見るのが好きです"],
  ["しゅみは なんですか", "shumi wa nan desu ka", "What is your hobby?", "Ask this once you have shared your own.", "趣味は何ですか"],
  ["しゅうまつに よく はしります", "shuumatsu ni yoku hashirimasu", "I often run on weekends", "よく goes just before the action.", "週末によく走ります", "よくしゅうまつにはしります"],
  ["いっしょに しませんか", "issho ni shimasen ka", "Would you like to do it together?", "A friendly way to include someone.", "一緒にしませんか"],
], ["Liking an activity", "Which part turns an action into something you like?", "no ga suki desu", "o suki desu", "ni suki desu",
  "Put no after the plain action, then ga suki desu. Learn suru and miru as whole pieces for now."], {
  text: [
    "In lesson 13 you liked a thing: おんがくが すきです. To like doing something, use the dictionary form of the action and add のが すきです.",
    "The dictionary form is the short form you find in a dictionary: する (do), みる (watch), よむ (read). Lesson 91 explains how to find it.",
    "よく means “often”. あまり with a negative ending means “not very often”.",
  ],
  more: [
    ["ほんを よむのが すきです", "hon o yomu no ga suki desu", "I like reading books"],
    ["うたうのが すきです", "utau no ga suki desu", "I like singing"],
    ["ゲームを するのが すきです", "geemu o suru no ga suki desu", "I like playing games"],
    ["しゅみは りょこうです", "shumi wa ryokou desu", "My hobby is travel"],
    ["マリアさんは？", "maria-san wa", "And you, Maria?"],
  ],
});

unit(54, "My profile", "Combine your sentences into a profile and read it aloud.", [
  ["わたしは マリアです", "watashi wa maria desu", "I'm Maria", "Use your own name in the middle.", "私はマリアです", "マリアです"],
  ["マニラから きました", "manira kara kimashita", "I'm from Manila", "から follows the place you left.", "マニラから来ました"],
  ["まいにち にほんごを べんきょうします", "mainichi nihongo o benkyou shimasu", "I study Japanese every day", "まいにち goes first and takes no small word.", "毎日日本語を勉強します", "にほんごをまいにちべんきょうします"],
  ["にほんに いきたいです", "nihon ni ikitai desu", "I want to go to Japan", "The ending たいです says it is a wish.", "日本に行きたいです", "にほんへいきたいです"],
  ["よろしく おねがいします", "yoroshiku onegaishimasu", "Pleased to meet you (closing)", "Finish with this and a small bow.", "よろしくお願いします"],
], ["The order of a profile", "What usually comes first in a self-introduction?", "Your name", "Your wishes", "The closing phrase",
  "Give your name, where you are from, what you do, one thing about yourself, then yoroshiku onegaishimasu."], {
  text: [
    "A written profile follows the same order as a spoken one: name, origin, work or studies, a hobby or a wish, and the closing phrase.",
    "Say わたしは once at the start. After that, everyone knows the sentences are about you.",
    "Finish each sentence with the mark 。 and use 、 for a short pause.",
    "The check after this lesson covers 15 kana written from sound and 5 short sentences.",
  ],
  more: [
    ["はじめまして", "hajimemashite", "Nice to meet you"],
    ["ともだちに なりましょう", "tomodachi ni narimashou", "Let's be friends"],
    ["メッセージを ください", "messeeji o kudasai", "Please send me a message"],
    ["たんじょうびは ごがつです", "tanjoubi wa gogatsu desu", "My birthday is in May"],
  ],
});

// Build sentences

unit(55, "It is, it isn't", "Correct a mistaken introduction with です and じゃないです.", [
  ["わたしは せんせいじゃないです", "watashi wa sensei ja nai desu", "I'm not a teacher", "じゃないです replaces です to say no.", "私は先生じゃないです", "せんせいじゃないです", "わたしはせんせいではありません"],
  ["マリアさんは がくせいです", "maria-san wa gakusei desu", "Maria is a student", "は follows the person you are talking about.", "マリアさんは学生です"],
  ["きょうは やすみじゃないです", "kyou wa yasumi ja nai desu", "Today isn't a day off", "は can also follow a time word.", "今日は休みじゃないです"],
  ["ケンさんは にほんじんですか", "ken-san wa nihon-jin desu ka", "Is Ken Japanese?", "Only か at the end makes it a question.", "ケンさんは日本人ですか"],
  ["いいえ、 アメリカじんです", "iie, amerika-jin desu", "No, he's American", "The person is clear, so leave him out.", "いいえ、アメリカ人です"],
], ["です and じゃないです", "How do you turn desu into “is not”?", "ja nai desu", "desu ka", "desu ne",
  "Replace desu with ja nai desu. The rest of the sentence stays the same."], {
  text: [
    "A は B です says A is B. A は B じゃないです says A is not B. Nothing else moves.",
    "じゃありません and ではありません mean the same thing and sound more formal. You will hear all three.",
    "は marks the topic, the thing you are talking about. It often works like “as for”: きょうは やすみです is “as for today, it's a day off”.",
    "Don't say あなた for “you” if you know the person's name. Use the name with さん.",
  ],
  more: [
    ["がくせいじゃありません", "gakusei ja arimasen", "I'm not a student (more formal)"],
    ["あしたは やすみです", "ashita wa yasumi desu", "Tomorrow is a day off"],
    ["これは みずじゃないです", "kore wa mizu ja nai desu", "This isn't water"],
    ["はい、 そうです", "hai, sou desu", "Yes, that's right"],
  ],
});

unit(56, "This and that", "Point to objects, then name them with この, その and あの.", [
  ["これは わたしの かさです", "kore wa watashi no kasa desu", "This is my umbrella", "これ stands alone for something near you.", "これは私の傘です"],
  ["この かさは わたしのです", "kono kasa wa watashi no desu", "This umbrella is mine", "この needs a thing right after it.", "この傘は私のです"],
  ["それは なんですか", "sore wa nan desu ka", "What is that near you?", "それ is close to the listener.", "それは何ですか"],
  ["あの ひとは だれですか", "ano hito wa dare desu ka", "Who is that person over there?", "あの points away from you both.", "あの人は誰ですか"],
  ["その ほんは おもしろいですか", "sono hon wa omoshiroi desu ka", "Is that book interesting?", "Ask about something the listener is holding.", "その本は面白いですか"],
], ["これ or この", "Which word needs a thing right after it?", "kono", "kore", "are",
  "Use kore, sore and are alone. Use kono, sono and ano before the name of a thing or person."], {
  text: [
    "The first sound tells you the distance: こ is near you, そ is near the listener, and あ is far from both. ど asks which one.",
    "これ, それ and あれ stand in for a thing. この, その and あの go before its name.",
    "For people, use あの ひと, or the politer あの かた. Pointing at a person with これ or あれ is rude.",
  ],
  more: [
    ["どれですか", "dore desu ka", "Which one is it?"],
    ["どの かばんですか", "dono kaban desu ka", "Which bag is it?"],
    ["あれは やまです", "are wa yama desu", "That over there is a mountain"],
    ["この ペンは いくらですか", "kono pen wa ikura desu ka", "How much is this pen?"],
    ["ここ、 そこ、 あそこ", "koko, soko, asoko", "here, there, over there"],
  ],
});

unit(57, "Whose bag?", "Find out whose bag is whose using の.", [
  ["これは だれの かばんですか", "kore wa dare no kaban desu ka", "Whose bag is this?", "だれの sits where the owner's name will go.", "これは誰の鞄ですか"],
  ["ケンさんの かばんです", "ken-san no kaban desu", "It's Ken's bag", "The owner comes before の.", "ケンさんの鞄です"],
  ["わたしのじゃないです", "watashi no ja nai desu", "It's not mine", "You can drop the thing after の.", "私のじゃないです"],
  ["それは ともだちの でんわです", "sore wa tomodachi no denwa desu", "That's my friend's phone", "Two nouns joined by の, owner first.", "それは友達の電話です"],
  ["にほんごの ほんです", "nihongo no hon desu", "It's a Japanese language book", "の can also say what kind of thing it is.", "日本語の本です"],
], ["Owner の thing", "In ken-san no kaban, which word is the owner?", "The word before no", "The word after no", "The last word of the sentence",
  "Say the owner first, then no, then the thing. Drop the thing when it is clear: watashi no means mine."], {
  text: [
    "の joins two nouns, and the main one comes last. In ケンさんの かばん, the sentence is about a bag. ケンさんの only says which bag.",
    "It covers more than owning: にほんごの ほん is a book about Japanese, and とうきょうの えき is a station in Tokyo.",
    "You can chain them: わたしの ともだちの かばん is my friend's bag.",
  ],
  more: [
    ["だれのですか", "dare no desu ka", "Whose is it?"],
    ["わたしのです", "watashi no desu", "It's mine"],
    ["わたしの ともだちの かばん", "watashi no tomodachi no kaban", "my friend's bag"],
    ["えいごの せんせい", "eigo no sensei", "an English teacher"],
    ["とうきょうの えき", "toukyou no eki", "a station in Tokyo"],
  ],
});

unit(58, "Eat, drink, read", "Describe what you eat, drink and read.", [
  ["パンを たべます", "pan o tabemasu", "I eat bread", "を sits between the food and the action.", "パンを食べます"],
  ["おちゃを のみます", "ocha o nomimasu", "I drink tea", "Only the thing and the action change.", "お茶を飲みます"],
  ["しんぶんを よみます", "shinbun o yomimasu", "I read the newspaper", "The action always closes the sentence.", "新聞を読みます"],
  ["おんがくを ききます", "ongaku o kikimasu", "I listen to music", "を marks what you hear.", "音楽を聞きます", "音楽を聴きます"],
  ["まいばん なにを しますか", "maiban nani o shimasu ka", "What do you do every evening?", "なに takes を when it is the thing being done.", "毎晩何をしますか"],
], ["を and the action", "Where does the action go?", "At the end", "At the start", "Before o",
  "Say the thing, then o, then the action. The action always comes last, even in long sentences."], {
  text: [
    "を is read o and marks what the action happens to. English puts it after the verb: “I eat bread”. Japanese puts it before: パンを たべます.",
    "The ます form covers habits and the future. たべます is “I eat” or “I'm going to eat”.",
    "Leave out わたしは unless you need to be clear who you mean.",
    "する means “do” and works with many nouns: べんきょうを します, りょうりを します, サッカーを します.",
  ],
  more: [
    ["テレビを みます", "terebi o mimasu", "I watch TV"],
    ["てがみを かきます", "tegami o kakimasu", "I write a letter"],
    ["かいものを します", "kaimono o shimasu", "I do the shopping"],
    ["なにを たべますか", "nani o tabemasu ka", "What will you eat?"],
    ["なにも たべません", "nani mo tabemasen", "I won't eat anything"],
  ],
});

unit(59, "Did, didn't, don't", "Report what you did, skipped or usually avoid.", [
  ["きのう えいがを みました", "kinou eiga o mimashita", "I watched a movie yesterday", "ました puts the action in the past.", "昨日映画を見ました"],
  ["あさごはんを たべませんでした", "asagohan o tabemasen deshita", "I didn't eat breakfast", "The long ending says it did not happen.", "朝ご飯を食べませんでした"],
  ["おさけを のみません", "osake o nomimasen", "I don't drink alcohol", "ません covers habits as well as plans.", "お酒を飲みません", "おさけはのみません"],
  ["もう しゅくだいを しましたか", "mou shukudai o shimashita ka", "Have you done the homework yet?", "もう goes with a finished action.", "もう宿題をしましたか", "しゅくだいをもうしましたか"],
  ["いいえ、 まだです", "iie, mada desu", "No, not yet", "A short reply when something is still waiting.", "いいえ、まだです"],
], ["Four endings", "Which ending means “did not”?", "masen deshita", "mashita", "masen",
  "masu is do, masen is don't, mashita is did, and masen deshita is didn't. The front part never changes."], {
  text: [
    "One verb gives you four forms: たべます (eat), たべません (don't eat), たべました (ate) and たべませんでした (didn't eat).",
    "There are no irregular past forms to learn here. Every polite verb uses the same four endings.",
    "もう with a past verb means “already”. まだです means “not yet”.",
  ],
  more: [
    ["いきます", "ikimasu", "go, will go"],
    ["いきました", "ikimashita", "went"],
    ["いきませんでした", "ikimasen deshita", "didn't go"],
    ["もう たべました", "mou tabemashita", "I've already eaten"],
    ["きのうは なにも しませんでした", "kinou wa nani mo shimasen deshita", "I didn't do anything yesterday"],
  ],
});

unit(60, "When and where to", "Give a time and destination.", [
  ["しちじに おきます", "shichiji ni okimasu", "I get up at seven", "に follows a clock time.", "七時に起きます"],
  ["がっこうへ いきます", "gakkou e ikimasu", "I go to school", "へ is read e and points in a direction.", "学校へ行きます", "がっこうにいきます"],
  ["くじに いえに かえります", "kuji ni ie ni kaerimasu", "I go home at nine", "The first に is a time and the second a place.", "九時に家に帰ります", "くじにうちにかえります", "くじにいえへかえります"],
  ["げつようびに かいぎが あります", "getsuyoubi ni kaigi ga arimasu", "There's a meeting on Monday", "Days of the week take に.", "月曜日に会議があります"],
  ["あした どこへ いきますか", "ashita doko e ikimasu ka", "Where are you going tomorrow?", "あした stands alone, with no small word.", "明日どこへ行きますか", "あしたどこにいきますか"],
], ["に for time", "Which word needs ni after it?", "shichiji", "ashita", "kyou",
  "Clock times and days of the week take ni. Words such as today, tomorrow and every day don't."], {
  text: [
    "に pins an action to a point: a clock time, a day or a destination.",
    "Words that depend on when you are speaking take no に: きょう, あした, きのう, まいにち, いま, らいしゅう.",
    "With going, coming and returning, に and へ are both correct. に stresses the place you reach. へ stresses the direction.",
    "The usual order is time, place, then action.",
  ],
  more: [
    ["らいしゅう にほんへ いきます", "raishuu nihon e ikimasu", "I'm going to Japan next week"],
    ["なんじに ねますか", "nanji ni nemasu ka", "What time do you go to bed?"],
    ["どようびに ともだちが きます", "doyoubi ni tomodachi ga kimasu", "A friend is coming on Saturday"],
    ["ごごじゅうじ", "gogo juuji", "10 p.m."],
    ["ごぜんろくじ", "gozen rokuji", "6 a.m."],
  ],
});

unit(61, "Where you do it", "Explain where you study and how you travel.", [
  ["としょかんで べんきょうします", "toshokan de benkyou shimasu", "I study at the library", "で follows the place of the action.", "図書館で勉強します"],
  ["バスで いきます", "basu de ikimasu", "I go by bus", "で also follows what you use.", "バスで行きます"],
  ["はしで たべます", "hashi de tabemasu", "I eat with chopsticks", "A tool takes the same small word.", "箸で食べます"],
  ["えきまで あるいて いきます", "eki made aruite ikimasu", "I walk to the station", "On foot is あるいて, without で.", "駅まで歩いて行きます", "えきまであるきます"],
  ["どこで かいましたか", "doko de kaimashita ka", "Where did you buy it?", "Ask this about something new you notice.", "どこで買いましたか"],
], ["で for place and means", "What does de show in basu de ikimasu?", "How you travel", "Where you live", "When you leave",
  "Put de after the place where you do something, or after the thing you do it with."], {
  text: [
    "で has two everyday jobs. It marks where an action happens and what you use to do it: a vehicle, a tool or a language.",
    "Compare に and で. としょかんに いきます goes to the library. としょかんで べんきょうします does something there.",
    "まで means “as far as” or “until”.",
  ],
  more: [
    ["でんしゃで いきます", "densha de ikimasu", "I go by train"],
    ["にほんごで はなします", "nihongo de hanashimasu", "I speak in Japanese"],
    ["スーパーで かいました", "suupaa de kaimashita", "I bought it at the supermarket"],
    ["いえから えきまで", "ie kara eki made", "from home to the station"],
    ["なんで いきますか", "nan de ikimasu ka", "How will you get there?"],
  ],
});

unit(62, "Also, and, such as", "Add a matching item and make lists.", [
  ["わたしも がくせいです", "watashi mo gakusei desu", "I'm a student too", "も takes the place of は.", "私も学生です"],
  ["パンと たまごを かいました", "pan to tamago o kaimashita", "I bought bread and eggs", "と gives the whole list.", "パンと卵を買いました"],
  ["パンや くだものを かいました", "pan ya kudamono o kaimashita", "I bought bread, fruit and so on", "や leaves room for more things.", "パンや果物を買いました"],
  ["コーヒーも ください", "koohii mo kudasai", "Coffee too, please", "Add this to an order you have started.", "コーヒーも下さい", "コーヒーもおねがいします"],
  ["ともだちと いきました", "tomodachi to ikimashita", "I went with a friend", "After a person, と says who came along.", "友達と行きました"],
], ["と or や", "Which word shows the list is only part of it?", "ya", "to", "mo",
  "to lists everything. ya gives a few examples. mo means also, and it replaces wa, ga or o."], {
  text: [
    "も means “also”. It replaces は, が and を, so never say はも or をも. Other small words stay: にほんにも いきました.",
    "と joins nouns only. It can't join two sentences, so don't use it for “I ate and I slept”. Lesson 95 shows how to do that.",
    "や lists a few examples. You will often hear など (“and so on”) after the last one.",
  ],
  more: [
    ["わたしも", "watashi mo", "me too"],
    ["パンや たまごなど", "pan ya tamago nado", "bread, eggs and so on"],
    ["にくも さかなも たべます", "niku mo sakana mo tabemasu", "I eat both meat and fish"],
    ["ケンさんと マリアさん", "ken-san to maria-san", "Ken and Maria"],
    ["だれと いきますか", "dare to ikimasu ka", "Who are you going with?"],
  ],
});

unit(63, "In the room", "Describe a room and who is in it.", [
  ["つくえの うえに ほんが あります", "tsukue no ue ni hon ga arimasu", "There's a book on the desk", "Things that don't move by themselves use あります.", "机の上に本があります", "ほんがつくえのうえにあります"],
  ["へやに ねこが います", "heya ni neko ga imasu", "There's a cat in the room", "People and animals use います.", "部屋に猫がいます", "ねこがへやにいます"],
  ["まどが ふたつ あります", "mado ga futatsu arimasu", "There are two windows", "The count goes just before the verb.", "窓が二つあります"],
  ["だれも いません", "dare mo imasen", "There's nobody here", "だれも pairs with a negative ending.", "誰もいません"],
  ["かぎは どこに ありますか", "kagi wa doko ni arimasu ka", "Where are the keys?", "Use は for something you both know about.", "鍵はどこにありますか"],
], ["あります and います", "Which verb would you use for a dog?", "imasu", "arimasu", "desu",
  "Use arimasu for things and plants, and imasu for people and animals. The place takes ni."], {
  text: [
    "Both verbs mean “there is”. あります is for things, plants and events. います is for people and animals.",
    "The order is place に, thing が, verb. To say where a known thing is, start with it: かぎは つくえの うえに あります.",
    "Position words follow の: つくえの うえ (on the desk), いすの した (under the chair), かばんの なか (in the bag).",
    "The same verbs also say what you have: きょうだいが います is “I have brothers or sisters”.",
  ],
  more: [
    ["いすの した", "isu no shita", "under the chair"],
    ["かばんの なか", "kaban no naka", "inside the bag"],
    ["ドアの まえ", "doa no mae", "in front of the door"],
    ["ベッドの となり", "beddo no tonari", "next to the bed"],
    ["じかんが ありません", "jikan ga arimasen", "I have no time"],
  ],
});

unit(64, "Expensive then, cheap now", "Describe a price now and yesterday.", [
  ["この みせは たかいです", "kono mise wa takai desu", "This shop is expensive", "Describing words ending in い go straight before です.", "この店は高いです"],
  ["きのうは たかくなかったです", "kinou wa takakunakatta desu", "It wasn't expensive yesterday", "Two changes in one ending: not, and past.", "昨日は高くなかったです"],
  ["やすくないです", "yasukunai desu", "It's not cheap", "Drop い and add くない.", "安くないです"],
  ["ホテルは たかかったです", "hoteru wa takakatta desu", "The hotel was expensive", "Drop い and add かった.", "ホテルは高かったです"],
  ["あたらしい かばんを かいました", "atarashii kaban o kaimashita", "I bought a new bag", "Before a noun, the word keeps its い.", "新しい鞄を買いました"],
], ["い-adjectives", "What is “was expensive”?", "takakatta desu", "takai deshita", "takaku desu",
  "Drop the last i. Add kunai for not, katta for was, and kunakatta for was not. Then add desu."], {
  text: [
    "Words such as たかい carry the tense themselves: たかい, たかくない, たかかった, たかくなかった. です only makes them polite and never changes.",
    "Never say たかいでした. Put the past in the word: たかかったです.",
    "いい (good) uses its older form よい everywhere else: よくない, よかった, よくなかった.",
    "たかい also means tall or high.",
  ],
  more: [
    ["よかったです", "yokatta desu", "It was good"],
    ["よくないです", "yokunai desu", "It's not good"],
    ["おいしかったです", "oishikatta desu", "It was delicious"],
    ["おおきい、 ちいさい", "ookii, chiisai", "big, small"],
    ["きょうは いそがしくないです", "kyou wa isogashikunai desu", "I'm not busy today"],
  ],
});

unit(65, "Quiet or lively", "Describe a neighborhood.", [
  ["この まちは しずかです", "kono machi wa shizuka desu", "This town is quiet", "Before です there is no な.", "この町は静かです"],
  ["きれいな こうえんが あります", "kirei na kouen ga arimasu", "There's a beautiful park", "な joins the describing word to a noun.", "きれいな公園があります"],
  ["えきまえは にぎやかです", "ekimae wa nigiyaka desu", "The area by the station is lively", "まえ means the space in front.", "駅前はにぎやかです"],
  ["あまり べんりじゃないです", "amari benri ja nai desu", "It's not very convenient", "Say no the same way as with a noun.", "あまり便利じゃないです"],
  ["むかしは しずかでした", "mukashi wa shizuka deshita", "It used to be quiet", "The past sits in でした.", "昔は静かでした"],
], ["な-adjectives", "When does shizuka need na?", "Before a noun", "Before desu", "At the end of a question",
  "Use na only when the word sits right before a noun. For not and was, change desu instead."], {
  text: [
    "Words such as しずか and べんり behave like nouns: しずかです, しずかじゃないです, しずかでした.",
    "Add な when the word comes right before a noun: しずかな まち.",
    "きれい and ゆうめい end in an い sound but belong here. Say きれいじゃないです, never きれくないです.",
    "きれい means both “beautiful” and “clean”.",
  ],
  more: [
    ["ゆうめいな おてら", "yuumei na otera", "a famous temple"],
    ["げんきですか", "genki desu ka", "How are you?"],
    ["たいへんでした", "taihen deshita", "It was hard work"],
    ["かんたんな しつもん", "kantan na shitsumon", "an easy question"],
    ["ひまじゃないです", "hima ja nai desu", "I'm not free"],
  ],
});

unit(66, "Like, want, understand", "Say what you like, want or understand.", [
  ["ねこが すきです", "neko ga suki desu", "I like cats", "が marks what you feel something about.", "猫が好きです"],
  ["あたらしい くつが ほしいです", "atarashii kutsu ga hoshii desu", "I want new shoes", "ほしい is for things, not actions.", "新しい靴が欲しいです"],
  ["にほんごが すこし わかります", "nihongo ga sukoshi wakarimasu", "I understand a little Japanese", "わかります takes が, not を.", "日本語が少し分かります", "すこしにほんごがわかります"],
  ["なにが ほしいですか", "nani ga hoshii desu ka", "What do you want?", "Fine with friends. In a shop, staff use politer words.", "何が欲しいですか"],
  ["からい ものは すきじゃないです", "karai mono wa suki ja nai desu", "I don't like spicy food", "は often replaces が in a negative reply.", "辛い物は好きじゃないです"],
], ["が with feelings", "Which small word goes with hoshii and wakarimasu?", "ga", "o", "ni",
  "Liking, wanting and understanding describe a state, so the thing takes ga instead of o."], {
  text: [
    "In English these are verbs with an object. In Japanese the thing is closer to “is liked” or “is wanted”, so it takes が.",
    "The same goes for being good or bad at something: うたが じょうずです (good at singing), うたが へたです.",
    "ほしいです describes your own wish. For someone else, Japanese uses other forms, so ask about their wish rather than stating it.",
    "ほしい changes like any い word: ほしくないです, ほしかったです.",
  ],
  more: [
    ["だいすきです", "daisuki desu", "I love it"],
    ["りょうりが じょうずですね", "ryouri ga jouzu desu ne", "You're good at cooking"],
    ["えいごが わかりますか", "eigo ga wakarimasu ka", "Do you understand English?"],
    ["なにも ほしくないです", "nani mo hoshikunai desu", "I don't want anything"],
    ["じかんが ほしいです", "jikan ga hoshii desu", "I want time"],
  ],
});

unit(67, "Weekend wishes", "Say what you want to do this weekend.", [
  ["うみに いきたいです", "umi ni ikitai desu", "I want to go to the sea", "Replace ます with たいです.", "海に行きたいです", "うみへいきたいです"],
  ["すしを たべたいです", "sushi o tabetai desu", "I want to eat sushi", "You will hear が in place of を too.", "寿司を食べたいです", "すしがたべたいです"],
  ["しゅうまつ なにを したいですか", "shuumatsu nani o shitai desu ka", "What do you want to do this weekend?", "Fine to ask a friend.", "週末何をしたいですか", "しゅうまつなにがしたいですか", "しゅうまつになにをしたいですか"],
  ["いえで ゆっくり したいです", "ie de yukkuri shitai desu", "I want to relax at home", "ゆっくり means slowly, without rushing.", "家でゆっくりしたいです", "うちでゆっくりしたいです"],
  ["きょうは でかけたくないです", "kyou wa dekaketakunai desu", "I don't want to go out today", "たい changes just like たかい.", "今日は出かけたくないです"],
], ["たいです", "How do you say you want to do something?", "Change masu to tai desu", "Add hoshii desu to masu", "Change masu to mashita",
  "Take the part before masu and add tai desu. For a thing you want, use ga hoshii desu instead."], {
  text: [
    "いきます becomes いきたいです, and たべます becomes たべたいです. The part before ます stays as it is.",
    "たい behaves like an い word: いきたくないです (don't want to go), いきたかったです (wanted to go).",
    "Use たいです for yourself and in questions to friends. With a teacher or customer, asking about their wishes this way can sound too direct.",
  ],
  more: [
    ["いきたくないです", "ikitakunai desu", "I don't want to go"],
    ["いきたかったです", "ikitakatta desu", "I wanted to go"],
    ["にほんで はたらきたいです", "nihon de hatarakitai desu", "I want to work in Japan"],
    ["なにか のみたいです", "nani ka nomitai desu", "I want something to drink"],
    ["もっと はなしたいです", "motto hanashitai desu", "I want to talk more"],
  ],
});

unit(68, "Inviting a friend", "Invite a friend and suggest an activity.", [
  ["いっしょに ばんごはんを たべませんか", "issho ni bangohan o tabemasen ka", "Would you like to have dinner together?", "A negative question makes a gentle invitation.", "一緒に晩ご飯を食べませんか"],
  ["いいですね。 いきましょう", "ii desu ne. ikimashou", "Sounds good. Let's go", "ましょう agrees and gets you moving.", "いいですね。行きましょう"],
  ["えいがを みませんか", "eiga o mimasen ka", "Would you like to see a movie?", "Leave space for the other person to refuse.", "映画を見ませんか"],
  ["えきで あいましょう", "eki de aimashou", "Let's meet at the station", "で marks the place where it happens.", "駅で会いましょう"],
  ["すみません、 ちょっと…", "sumimasen, chotto...", "Sorry, that's a bit difficult", "Let your voice trail off. Nobody expects a reason.", "すみません、ちょっと…"],
], ["ませんか and ましょう", "Which is the gentler way to invite someone?", "masen ka", "mashou", "mashita ka",
  "Ask first with masen ka. Once the other person agrees, use mashou to settle the plan."], {
  text: [
    "ませんか asks whether the other person would like to. ましょう assumes you both agree, like “let's”.",
    "ましょうか offers to do something for someone or suggests it softly: いきましょうか.",
    "Japanese speakers rarely refuse with a plain no. ちょっと… with a trailing voice is enough, and the other person will understand.",
  ],
  more: [
    ["コーヒーを のみませんか", "koohii o nomimasen ka", "Would you like to get coffee?"],
    ["やすみましょう", "yasumimashou", "Let's take a break"],
    ["はじめましょう", "hajimemashou", "Let's begin"],
    ["また こんど", "mata kondo", "Maybe another time"],
    ["ぜひ", "zehi", "I'd love to"],
  ],
});

unit(69, "Making the て-form", "Turn familiar verbs into the て-form.", [
  ["たべて ください", "tabete kudasai", "Please eat", "Drop ます and add て.", "食べて下さい"],
  ["まって ください", "matte kudasai", "Please wait", "まちます changes its middle to a held っ.", "待って下さい"],
  ["よんで ください", "yonde kudasai", "Please read it", "よみます takes んで.", "読んで下さい"],
  ["かいて ください", "kaite kudasai", "Please write it", "かきます takes いて.", "書いて下さい"],
  ["いって ください", "itte kudasai", "Please go", "いきます is the one exception.", "行って下さい"],
], ["て-form", "What is the te-form of nomimasu?", "nonde", "nomite", "notte",
  "Look at the sound before masu. Bi, mi and ni become nde. I, chi and ri become tte. Ki becomes ite, gi becomes ide, and shi becomes shite. Many e verbs just add te."], {
  text: [
    "The て-form links a verb to whatever comes next: a request, an ongoing action or a second verb. It is worth learning well.",
    "First, verbs with an “e” sound before ます add て: たべます, たべて. A few with “i” do the same: みます, みて and おきます, おきて.",
    "For the rest, look at the sound before ます. い, ち, り become って. び, み, に become んで. き becomes いて, ぎ becomes いで, and し becomes して.",
    "いきます is the exception: いって. The two irregular verbs are します, して and きます, きて.",
  ],
  more: [
    ["かいます、 かって", "kaimasu, katte", "buy"],
    ["かえります、 かえって", "kaerimasu, kaette", "return home"],
    ["のみます、 のんで", "nomimasu, nonde", "drink"],
    ["およぎます、 およいで", "oyogimasu, oyoide", "swim"],
    ["はなします、 はなして", "hanashimasu, hanashite", "speak"],
    ["します、 して", "shimasu, shite", "do"],
    ["きます、 きて", "kimasu, kite", "come"],
  ],
});

unit(70, "Requests and right now", "Ask for something and say what you're doing.", [
  ["ゆっくり はなして ください", "yukkuri hanashite kudasai", "Please speak slowly", "ください after a て-form asks for an action.", "ゆっくり話して下さい"],
  ["いま ごはんを たべています", "ima gohan o tabete imasu", "I'm eating now", "ています shows it is still going on.", "今ご飯を食べています"],
  ["ここに なまえを かいて ください", "koko ni namae o kaite kudasai", "Please write your name here", "に marks where the writing ends up.", "ここに名前を書いて下さい", "なまえをここにかいてください"],
  ["なにを していますか", "nani o shite imasu ka", "What are you doing?", "Also a way to ask what someone does for a living.", "何をしていますか"],
  ["あめが ふっています", "ame ga futte imasu", "It's raining", "Rain takes が and a verb for falling.", "雨が降っています"],
], ["てください and ています", "Which ending says the action is happening now?", "te imasu", "te kudasai", "masen ka",
  "The same te-form does both jobs. Add kudasai to ask, and imasu to describe what is going on."], {
  text: [
    "ください after a て-form asks someone to do something. Add すみません at the front, or use てくださいませんか, to be softer.",
    "ています covers actions in progress and things you do these days: いま よんでいます, だいがくで べんきょうしています.",
    "Some verbs describe a result instead: けっこんしています is “I'm married”, not “I'm getting married”.",
    "In fast speech, ています often shrinks to てます.",
  ],
  more: [
    ["もういちど いって ください", "mou ichido itte kudasai", "Please say it again"],
    ["みせて ください", "misete kudasai", "Please show me"],
    ["てつだって ください", "tetsudatte kudasai", "Please help me"],
    ["けっこんしています", "kekkon shite imasu", "I'm married"],
    ["まだ たべていません", "mada tabete imasen", "I haven't eaten yet"],
  ],
});

unit(71, "Because", "Explain a choice.", [
  ["いそがしいですから、 いきません", "isogashii desu kara, ikimasen", "I'm busy, so I'm not going", "The reason comes first, then から.", "忙しいですから、行きません", "いそがしいからいきません"],
  ["やすいですから、 これを かいます", "yasui desu kara, kore o kaimasu", "It's cheap, so I'll buy this", "Pause a little after から.", "安いですから、これを買います", "やすいからこれをかいます"],
  ["どうしてですか", "doushite desu ka", "Why is that?", "Use a soft voice so it doesn't sound like blame.", "どうしてですか"],
  ["つかれましたから、 やすみます", "tsukaremashita kara, yasumimasu", "I'm tired, so I'll rest", "The reason can be in the past.", "疲れましたから、休みます", "つかれたからやすみます"],
  ["あめですから、 タクシーで いきましょう", "ame desu kara, takushii de ikimashou", "It's raining, so let's go by taxi", "After a noun, keep です before から.", "雨ですから、タクシーで行きましょう"],
], ["から for reasons", "Where does the reason go?", "Before kara", "After kara", "At the very end",
  "Say the reason, add kara, then say the result. In English order it is “busy, so not going”."], {
  text: [
    "から after a sentence means “so” or “because”. Japanese gives the reason first.",
    "You have met another から, meaning “from”. That one follows a noun: うちから. The reason から follows a whole sentence.",
    "You can answer with only the reason: いそがしいですから.",
    "ので means the same and sounds softer, so it suits apologies: いそがしいので…",
  ],
  more: [
    ["いそがしいですから", "isogashii desu kara", "Because I'm busy"],
    ["すきですから", "suki desu kara", "Because I like it"],
    ["じかんが ありませんから、 はしります", "jikan ga arimasen kara, hashirimasu", "There's no time, so I'll run"],
    ["だから", "dakara", "that's why"],
  ],
});

unit(72, "Sentence workshop", "Correct five errors, then build sentences of your own.", [
  ["がっこうで べんきょうします", "gakkou de benkyou shimasu", "I study at school", "Check the small word for the place of an action.", "学校で勉強します"],
  ["ねこが います", "neko ga imasu", "There's a cat", "Is it a thing or a living creature?", "猫がいます"],
  ["きのう ほんを よみました", "kinou hon o yomimashita", "I read a book yesterday", "The ending should match the time word.", "昨日本を読みました"],
  ["たかかったです", "takakatta desu", "It was expensive", "Put the past inside the describing word.", "高かったです"],
  ["しずかな まちが すきです", "shizuka na machi ga suki desu", "I like quiet towns", "Look for what joins the describing word to the noun.", "静かな町が好きです"],
  ["つかれましたから、 いえに かえりたいです", "tsukaremashita kara, ie ni kaeritai desu", "I'm tired, so I want to go home", "Three patterns in one: a reason, a place and a wish.", "疲れましたから、家に帰りたいです", "つかれたからいえにかえりたいです"],
], ["Checking a sentence", "Which part should you check last?", "The ending", "The first word", "The spacing",
  "Read each sentence three times: once for the small words, once for describing words, and once for the ending."], {
  text: [
    "Most mistakes at this level fall into five groups: で or に for places, あります or います, the tense, the past of い words, and な before a noun.",
    "When you build a sentence, choose the action first and put it at the end. Then add the thing, the place and the time in front of it.",
    "Spaces help you while you learn. Normal Japanese has none, because kanji show where words begin.",
  ],
  more: [
    ["ともだちと こうえんで あそびました", "tomodachi to kouen de asobimashita", "I had fun with a friend at the park"],
    ["あしたは いそがしくないです", "ashita wa isogashikunai desu", "I'm not busy tomorrow"],
    ["この へやは きれいじゃないです", "kono heya wa kirei ja nai desu", "This room isn't clean"],
    ["らいねん にほんに いきたいです", "rainen nihon ni ikitai desu", "I want to go to Japan next year"],
  ],
}, [
  ["がっこうに べんきょうします", "gakkou ni benkyou shimasu", "Mistake 1. Meant: I study at school"],
  ["ねこが あります", "neko ga arimasu", "Mistake 2. Meant: There's a cat"],
  ["きのう ほんを よみます", "kinou hon o yomimasu", "Mistake 3. Meant: I read a book yesterday"],
  ["たかいでした", "takai deshita", "Mistake 4. Meant: It was expensive"],
  ["しずか まちが すきです", "shizuka machi ga suki desu", "Mistake 5. Meant: I like quiet towns"],
]);

// Use it in conversation, with the first 50 kanji

unit(73, "Convenience store", "Shop at a convenience store and read quantities and prices.", [
  ["みずを にほん ください", "mizu o nihon kudasai", "Two bottles of water, please", "Long things such as bottles are counted with ほん.", "水を 二本 ください"],
  ["おにぎりを みっつ ください", "onigiri o mittsu kudasai", "Three rice balls, please", "For small things you can count with つ.", "おにぎりを 三つ ください"],
  ["ぜんぶで ごひゃくえんです", "zenbu de gohyaku en desu", "It's 500 yen altogether", "The digit goes before 百.", "全部で 五百円です"],
  ["せんえんで おねがいします", "sen en de onegaishimasu", "Out of a thousand yen, please", "Say this as you hand over a note.", "千円で お願いします", "千円でおねがいします"],
  ["はっぴゃくきゅうじゅうえんです", "happyaku kyuujuu en desu", "It's 890 yen", "Listen for the held p sound.", "八百九十円です"],
  ["ふくろは いりますか", "fukuro wa irimasu ka", "Do you need a bag?", "Answer はい or いいえ、だいじょうぶです.", "袋は 要りますか", "袋はいりますか"],
], ["Counting in a shop", "Where does the number go?", "Right before kudasai", "Before the thing", "After kudasai",
  "Name the thing, add o, then the number, then kudasai. The number takes no small word of its own."], {
  text: [
    "Kanji show meaning, and one kanji can have several readings. Learn each one inside a word, such as 三つ or 五百円.",
    "Japanese counts with a small word that fits the shape. つ is for small things, 本 for long things and 枚 for flat things. Lesson 82 has more.",
    "One to nine with つ are hitotsu, futatsu, mittsu, yottsu, itsutsu, muttsu, nanatsu, yattsu, kokonotsu. Ten is too.",
    "On price tags you will usually see 円 after the number, or ¥ in front of it.",
  ],
  more: [
    ["一", "ichi", "one"], ["二", "ni", "two"], ["三", "san", "three"], ["四", "yon", "four"], ["五", "go", "five"],
    ["六", "roku", "six"], ["七", "nana", "seven"], ["八", "hachi", "eight"], ["九", "kyuu", "nine"], ["十", "juu", "ten"],
    ["百", "hyaku", "hundred"], ["千", "sen", "thousand"], ["一万", "ichi man", "ten thousand"], ["円", "en", "yen"],
  ],
}, [
  ["おにぎり 百五十円", "onigiri hyaku gojuu en", "Rice ball, 150 yen"],
  ["お茶 百六十円", "ocha hyaku rokujuu en", "Tea, 160 yen"],
  ["サンドイッチ 三百二十円", "sandoitchi sanbyaku nijuu en", "Sandwich, 320 yen"],
  ["お弁当 五百八十円", "obentou gohyaku hachijuu en", "Boxed lunch, 580 yen"],
]);

unit(74, "At the restaurant", "Order from a menu, check the total and write what you chose.", [
  ["なにを たべますか", "nani o tabemasu ka", "What will you eat?", "食 looks like a covered dish of food.", "何を 食べますか"],
  ["おちゃを のみます", "ocha o nomimasu", "I'll drink tea", "飲 is 食 with a person opening their mouth.", "お茶を 飲みます"],
  ["たべものは なにが ありますか", "tabemono wa nani ga arimasu ka", "What food do you have?", "物 means a thing, so this is an eating thing.", "食べ物は 何が ありますか"],
  ["のみものは みずで いいです", "nomimono wa mizu de ii desu", "Water is fine to drink", "で いいです accepts a simple choice.", "飲み物は 水で いいです"],
  ["ぜんぶで いくらですか", "zenbu de ikura desu ka", "How much is it in total?", "Ask this when you check the bill.", "全部で いくらですか"],
  ["もう たべました", "mou tabemashita", "I've already eaten", "Only the kana ending changes.", "もう 食べました"],
], ["Kanji plus kana endings", "Which part of 食べます changes for the past?", "The kana ending", "The kanji 食", "Both parts",
  "The kanji holds the meaning and stays the same. The kana after it carry the tense."], {
  text: [
    "In 食べます, 食 carries the idea of eating and べます is the ending. That is why reading kanji and knowing your endings work together.",
    "Add 物 (thing) to make a noun: 食べ物 is food and 飲み物 is a drink.",
    "食 also appears in longer words, where it is read しょく: 食事 (しょくじ, a meal) and 食堂 (しょくどう, a canteen).",
    "Staff may ask なんめいさまですか (how many people?). Answer ひとりです, ふたりです or さんにんです.",
  ],
  more: [
    ["食べます", "tabemasu", "eat"], ["飲みます", "nomimasu", "drink"], ["食べ物", "tabemono", "food"], ["飲み物", "nomimono", "a drink"],
    ["食事", "shokuji", "a meal"],
    ["おすすめは なんですか", "osusume wa nan desu ka", "What do you recommend?"],
    ["これと これを ください", "kore to kore o kudasai", "This and this, please"],
  ],
}, [
  ["ラーメン 八百円", "raamen happyaku en", "Ramen, 800 yen"],
  ["カレー 七百円", "karee nanahyaku en", "Curry, 700 yen"],
  ["お茶 二百円", "ocha nihyaku en", "Tea, 200 yen"],
  ["ジュース 三百円", "juusu sanbyaku en", "Juice, 300 yen"],
]);

unit(75, "Trains and timetables", "Ask for a train and read a timetable.", [
  ["いま なんじですか", "ima nanji desu ka", "What time is it now?", "時 follows a number to give the hour.", "今 何時ですか"],
  ["つぎの でんしゃは くじ じゅっぷんです", "tsugi no densha wa kuji juppun desu", "The next train is at 9:10", "Ten minutes is じゅっぷん, or じっぷん.", "次の 電車は 九時 十分です", "つぎのでんしゃはくじじっぷんです"],
  ["げつようびに いきます", "getsuyoubi ni ikimasu", "I'll go on Monday", "月 is the moon, as in “Monday”.", "月曜日に 行きます"],
  ["どようびと にちようびは やすみです", "doyoubi to nichiyoubi wa yasumi desu", "Saturday and Sunday are days off", "土 is earth and 日 is the sun.", "土曜日と 日曜日は 休みです"],
  ["とうきょうまで なんぷんですか", "toukyou made nanpun desu ka", "How many minutes is it to Tokyo?", "分 is read ふん or ぷん after a number.", "東京まで 何分ですか"],
  ["ことし にほんに いきます", "kotoshi nihon ni ikimasu", "I'm going to Japan this year", "今年 has a reading of its own.", "今年 日本に 行きます"],
], ["Days in kanji", "Which kanji means fire and starts Tuesday?", "火", "水", "木",
  "The days follow sun, moon, fire, water, wood, gold and earth: 日, 月, 火, 水, 木, 金, 土."], {
  text: [
    "Each day is one kanji plus 曜日 (ようび): 日月火水木金土. Calendars show only the first kanji.",
    "Hours are number plus 時. Watch 四時 (yoji), 七時 (shichiji) and 九時 (kuji).",
    "Minutes are number plus 分. The sound switches between ふん and ぷん: いっぷん, にふん, さんぷん, よんぷん, ごふん, ろっぷん, ななふん, はっぷん, きゅうふん, じゅっぷん.",
    "日 and 月 also count days and months: 一月 (ichigatsu) is January.",
  ],
  more: [
    ["日曜日", "nichiyoubi", "Sunday"], ["月曜日", "getsuyoubi", "Monday"], ["火曜日", "kayoubi", "Tuesday"], ["水曜日", "suiyoubi", "Wednesday"],
    ["木曜日", "mokuyoubi", "Thursday"], ["金曜日", "kin'youbi", "Friday"], ["土曜日", "doyoubi", "Saturday"],
    ["今", "ima", "now"], ["四時", "yoji", "four o'clock"], ["五分", "gofun", "five minutes"], ["一年", "ichinen", "one year"],
  ],
}, [
  ["東京 九時十分", "toukyou kuji juppun", "Tokyo, 9:10"],
  ["京都 九時四十分", "kyouto kuji yonjuppun", "Kyoto, 9:40"],
  ["大阪 十時五分", "oosaka juuji gofun", "Osaka, 10:05"],
  ["土・日は 八時から", "do nichi wa hachiji kara", "Saturday and Sunday, from 8:00"],
]);

unit(76, "Meeting people", "Meet someone and introduce family or friends.", [
  ["こちらは ともだちの ケンさんです", "kochira wa tomodachi no ken-san desu", "This is my friend Ken", "こちら is the polite word for introducing a person.", "こちらは 友だちの ケンさんです", "こちらは友達のケンさんです"],
  ["ちちと ははです", "chichi to haha desu", "These are my father and mother", "Use these two for your own parents.", "父と 母です"],
  ["かぞくは よにんです", "kazoku wa yonin desu", "There are four people in my family", "Count people with 人, read にん.", "家族は 四人です"],
  ["あの おんなの ひとは だれですか", "ano onna no hito wa dare desu ka", "Who is that woman?", "女の人 is politer than 女 alone.", "あの 女の 人は だれですか", "あの女の人は誰ですか"],
  ["おとこの こが ふたり います", "otoko no ko ga futari imasu", "There are two boys", "Two people is ふたり, a special reading.", "男の 子が 二人 います"],
  ["おかあさんは おげんきですか", "okaasan wa ogenki desu ka", "How is your mother?", "Use this longer word for someone else's parent.", "お母さんは お元気ですか", "おかあさんはげんきですか"],
], ["Your family, my family", "Which word do you use for your own mother when talking to others?", "haha", "okaasan", "onna",
  "Use chichi and haha for your own parents, and otousan and okaasan for other people's."], {
  text: [
    "Family words come in pairs. The short one is for your own family when you talk to outsiders. The one with お and さん is for theirs.",
    "At home, you call your own parents お父さん and お母さん.",
    "One person is ひとり and two is ふたり. From three on, add にん: さんにん, よにん, ごにん.",
    "女 and 男 alone can sound rude about someone present. Add の人 for adults and の子 for children.",
  ],
  more: [
    ["人", "hito", "person"], ["男", "otoko", "male, man"], ["女", "onna", "female, woman"], ["子", "ko", "child"],
    ["父", "chichi", "my father"], ["母", "haha", "my mother"], ["友", "tomo", "friend (in 友だち, tomodachi)"],
    ["お父さん", "otousan", "father, Dad"], ["お母さん", "okaasan", "mother, Mum"], ["一人", "hitori", "one person"], ["二人", "futari", "two people"],
  ],
});

unit(77, "Plans and directions", "Make plans and follow directions.", [
  ["いっしょに いきませんか", "issho ni ikimasen ka", "Would you like to come along?", "行 is the kanji for going.", "いっしょに 行きませんか", "一緒に行きませんか"],
  ["ともだちが うちに きます", "tomodachi ga uchi ni kimasu", "A friend is coming to my place", "来 is read き here and く in くる.", "友だちが うちに 来ます", "友達がうちに来ます", "友達が家に来ます"],
  ["えきの なかで まっています", "eki no naka de matte imasu", "I'm waiting inside the station", "中 is a box with a line through its middle.", "駅の 中で 待っています"],
  ["そとに でて ください", "soto ni dete kudasai", "Please go outside", "外 is the opposite of 中.", "外に 出て ください"],
  ["うえの かいに あります", "ue no kai ni arimasu", "It's on the floor above", "上 has its short line above the ground.", "上の 階に あります"],
  ["かいだんの したに います", "kaidan no shita ni imasu", "I'm at the bottom of the stairs", "下 has its short line below the ground.", "階段の 下に います"],
], ["Positions in kanji", "Which kanji means inside?", "中", "外", "上",
  "Link position words with no: eki no naka, tsukue no ue. Then add ni for where something is, or de for an action there."], {
  text: [
    "上 and 下 are simple pictures: a mark above or below a line. 中 is a line through the centre of a box.",
    "The kanji 来 has three readings to know: 来ます (kimasu), 来る (kuru) and 来ない (konai).",
    "Go and come follow the speaker. If a friend calls you to their place, you answer いま いきます, literally “I'm going now”.",
  ],
  more: [
    ["上", "ue", "above, on top"], ["下", "shita", "below, under"], ["中", "naka", "inside"], ["外", "soto", "outside"],
    ["行きます", "ikimasu", "go"], ["来ます", "kimasu", "come"], ["来年", "rainen", "next year"],
    ["まっすぐ いって ください", "massugu itte kudasai", "Please go straight ahead"],
    ["みぎに まがって ください", "migi ni magatte kudasai", "Please turn right"],
    ["ひだり", "hidari", "left"],
  ],
});

unit(78, "Hobbies and school", "Discuss hobbies and school.", [
  ["にほんの えいがを みます", "nihon no eiga o mimasu", "I watch Japanese movies", "見 is an eye on two legs.", "日本の 映画を 見ます"],
  ["まいにち おんがくを ききます", "mainichi ongaku o kikimasu", "I listen to music every day", "聞 is an ear between two gates.", "毎日 音楽を 聞きます", "毎日音楽を聴きます", "おんがくをまいにちききます"],
  ["せんせいと はなしました", "sensei to hanashimashita", "I talked with the teacher", "話 has the kanji for “say” on its left.", "先生と 話しました"],
  ["だいがくで なにを まなびましたか", "daigaku de nani o manabimashita ka", "What did you learn at university?", "学 is read まな in this verb and がく in nouns.", "大学で 何を 学びましたか"],
  ["がくせいの とき、 テニスを しました", "gakusei no toki, tenisu o shimashita", "I played tennis when I was a student", "とき marks the time something was true.", "学生の とき、 テニスを しました", "学生の時、テニスをしました"],
  ["もういちど きいて ください", "mou ichido kiite kudasai", "Please listen once more", "聞いて can also mean ask.", "もう一度 聞いて ください"],
], ["One kanji, two readings", "How is 学 read in 学生?", "gaku", "mana", "sei",
  "Joined to another kanji, 学 is read gaku. Followed by kana, as in 学びます, it is read mana."], {
  text: [
    "Most kanji have two kinds of reading. Alone or with kana endings, they usually take the Japanese reading: 話します (hanashimasu). Joined to other kanji, they usually take the reading that came from Chinese: 電話 (denwa).",
    "You don't need to memorise a list of readings. Learn whole words, and the patterns appear over time.",
    "聞きます means both “listen” and “ask”. With a person and に, it means ask: せんせいに ききます.",
  ],
  more: [
    ["見ます", "mimasu", "see, watch"], ["聞きます", "kikimasu", "listen, ask"], ["話します", "hanashimasu", "speak, talk"],
    ["学校", "gakkou", "school"], ["学生", "gakusei", "student"], ["先生", "sensei", "teacher"], ["電話", "denwa", "telephone"],
    ["じゅぎょうは どうでしたか", "jugyou wa dou deshita ka", "How was the class?"],
  ],
});

unit(79, "A different size", "Ask for help finding a different size or price.", [
  ["もう すこし おおきいのは ありますか", "mou sukoshi ookii no wa arimasu ka", "Do you have a slightly bigger one?", "の stands in for the thing on the shelf.", "もう少し 大きいのは ありますか"],
  ["ちいさい サイズを ください", "chiisai saizu o kudasai", "A small size, please", "小 is one line with a drop on each side.", "小さい サイズを ください"],
  ["これは ちょっと たかいです", "kore wa chotto takai desu", "This is a little expensive", "高 looks like a tall tower.", "これは ちょっと 高いです"],
  ["もっと やすいのは ありますか", "motto yasui no wa arimasu ka", "Do you have a cheaper one?", "もっと means more.", "もっと 安いのは ありますか"],
  ["あたらしいのは どれですか", "atarashii no wa dore desu ka", "Which one is the new one?", "どれ picks from three or more.", "新しいのは どれですか"],
  ["だいがくの ちかくに やすい みせが あります", "daigaku no chikaku ni yasui mise ga arimasu", "There's a cheap shop near the university", "大 is read だい in this word.", "大学の 近くに 安い 店が あります"],
], ["の for one", "What does no mean in ookii no?", "One, as in “a big one”", "Not", "My",
  "After a describing word, no stands in for a thing you both can see. With a na word, keep na: kirei na no."], {
  text: [
    "When the thing is obvious, replace it with の: 大きいの (a big one), 赤いの (a red one).",
    "Ask politely by describing what you want instead of refusing what you have. もう少し 大きいのは ありますか is softer than これは 小さいです.",
    "To try clothes on, ask しちゃくしても いいですか. Lesson 98 covers this pattern.",
    "The check covers 25 phrases written with the first 50 kanji. Before it, act out three short scenes: a shop, a station and a first meeting.",
  ],
  more: [
    ["大きい", "ookii", "big"], ["小さい", "chiisai", "small"], ["高い", "takai", "expensive, tall"], ["安い", "yasui", "cheap"], ["新しい", "atarashii", "new"],
    ["ほかの いろは ありますか", "hoka no iro wa arimasu ka", "Do you have other colours?"],
    ["ちょうど いいです", "choudo ii desu", "It's just right"],
    ["これに します", "kore ni shimasu", "I'll take this one"],
  ],
}, [
  ["みせ・ 「小さいのは ありますか」", "mise. chiisai no wa arimasu ka", "Scene 1, a shop: ask for a small one, ask the price and pay"],
  ["えき・ 「東京まで 何分ですか」", "eki. toukyou made nanpun desu ka", "Scene 2, a station: ask how long it takes and when the next train leaves"],
  ["かいしゃ・ 「はじめまして」", "kaisha. hajimemashite", "Scene 3, work: talk about yourself for two minutes, then ask two questions"],
]);

// Daily routines and getting around

unit(80, "A weekday", "Describe a weekday from waking up to bedtime, then ask about a partner’s routine.", [
  ["まいあさ ろくじに おきます", "maiasa rokuji ni okimasu", "I get up at six every morning", "まいあさ takes no に, but the clock time does.", "毎朝六時に起きます", "ろくじにまいあさおきます"],
  ["シャワーを あびます", "shawaa o abimasu", "I take a shower", "Showers have a verb of their own.", "シャワーを浴びます"],
  ["はちじに いえを でます", "hachiji ni ie o demasu", "I leave home at eight", "を marks the place you leave.", "八時に家を出ます", "はちじにうちをでます"],
  ["よる じゅういちじに ねます", "yoru juuichiji ni nemasu", "I go to bed at eleven at night", "よる goes in front of the clock time.", "夜十一時に寝ます"],
  ["まいにち なんじに おきますか", "mainichi nanji ni okimasu ka", "What time do you get up every day?", "Swap the last word to ask about other habits.", "毎日何時に起きますか"],
], ["Order in a day", "Which small word follows the place you leave?", "o", "ni", "de",
  "Times take ni, the place you leave takes o, and mai at the front of a word means every."], {
  text: [
    "まい means “every”: まいあさ (morning), まいばん (evening), まいにち (day), まいしゅう (week). None of them take に.",
    "To link the parts of a day, use それから (and then) at the start of the next sentence.",
    "ごろ makes a time approximate: しちじごろ is “around seven”.",
  ],
  more: [
    ["それから", "sore kara", "and then"],
    ["しちじごろ", "shichiji goro", "around seven"],
    ["はを みがきます", "ha o migakimasu", "I brush my teeth"],
    ["ひるごはん", "hirugohan", "lunch"],
    ["しごとは ごじに おわります", "shigoto wa goji ni owarimasu", "Work finishes at five"],
  ],
});

unit(81, "Dates and birthdays", "Read a calendar aloud, including irregular dates and birthdays.", [
  ["たんじょうびは いつですか", "tanjoubi wa itsu desu ka", "When is your birthday?", "いつ asks for any point in time.", "誕生日はいつですか"],
  ["しがつ ついたちです", "shigatsu tsuitachi desu", "It's April 1st", "The first day has a name of its own.", "四月一日です"],
  ["くがつ はつかです", "kugatsu hatsuka desu", "It's September 20th", "This date doesn't use the number at all.", "九月二十日です"],
  ["きょうは なんにちですか", "kyou wa nannichi desu ka", "What's the date today?", "なん plus にち asks for the day of the month.", "今日は何日ですか"],
  ["コンサートは いつかです", "konsaato wa itsuka desu", "The concert is on the 5th", "Don't mix this up with いつか, someday. The spelling is the same.", "コンサートは五日です"],
], ["Months and dates", "Which month is shigatsu?", "April", "July", "September",
  "Months are number plus gatsu: April is shigatsu, July shichigatsu, September kugatsu. The first ten dates have their own names."], {
  text: [
    "Learn dates one to ten as words: ついたち, ふつか, みっか, よっか, いつか, むいか, なのか, ようか, ここのか, とおか.",
    "From eleven on, use number plus にち: じゅういちにち. Three more are irregular: じゅうよっか (14th), はつか (20th) and にじゅうよっか (24th).",
    "Months are regular, but watch しがつ, しちがつ and くがつ.",
    "Dates go from big to small: year, month, day, weekday.",
  ],
  more: [
    ["ふつか", "futsuka", "the 2nd"], ["みっか", "mikka", "the 3rd"], ["よっか", "yokka", "the 4th"], ["むいか", "muika", "the 6th"],
    ["なのか", "nanoka", "the 7th"], ["ようか", "youka", "the 8th"], ["ここのか", "kokonoka", "the 9th"], ["とおか", "tooka", "the 10th"],
    ["じゅうよっか", "juuyokka", "the 14th"],
    ["おたんじょうび おめでとう ございます", "otanjoubi omedetou gozaimasu", "Happy birthday"],
  ],
}, [
  ["4月1日（水） にゅうがくしき", "shigatsu tsuitachi, suiyoubi, nyuugakushiki", "Wednesday, April 1: school entrance ceremony"],
  ["4月8日（水） テスト", "shigatsu youka, suiyoubi, tesuto", "Wednesday, April 8: test"],
  ["4月14日（火） マリアの たんじょうび", "shigatsu juuyokka, kayoubi, maria no tanjoubi", "Tuesday, April 14: Maria's birthday"],
  ["4月20日（月） やすみ", "shigatsu hatsuka, getsuyoubi, yasumi", "Monday, April 20: day off"],
]);

unit(82, "Counting things", "Count people, flat items and long objects when ordering supplies.", [
  ["かみを じゅうまい ください", "kami o juumai kudasai", "Ten sheets of paper, please", "まい counts flat things.", "紙を十枚ください"],
  ["ペンを さんぼん ください", "pen o sanbon kudasai", "Three pens, please", "ほん becomes ぼん after さん.", "ペンを三本ください"],
  ["がくせいが よにん います", "gakusei ga yonin imasu", "There are four students", "Four people is よにん, not よんにん.", "学生が四人います"],
  ["ノートを にさつ かいました", "nooto o nisatsu kaimashita", "I bought two notebooks", "さつ counts anything bound like a book.", "ノートを二冊買いました"],
  ["ぜんぶで いくつ ありますか", "zenbu de ikutsu arimasu ka", "How many are there in total?", "いくつ goes with the general つ counter.", "全部でいくつありますか"],
], ["Counters", "Which counter goes with tickets and shirts?", "mai", "hon", "satsu",
  "Pick the counter by shape: mai for flat, hon for long, satsu for books, nin for people. The number goes right before the verb."], {
  text: [
    "A number usually needs a counter that fits the thing. If you don't know it, use ひとつ, ふたつ, みっつ for objects.",
    "ほん changes its sound: いっぽん, にほん, さんぼん, よんほん, ごほん, ろっぽん, ななほん, はっぽん, きゅうほん, じゅっぽん.",
    "まい never changes, so it is an easy one to start with.",
    "Ask with なん plus the counter: なんにん, なんまい, なんぼん.",
  ],
  more: [
    ["いっぽん", "ippon", "one long thing"],
    ["きってを ごまい ください", "kitte o gomai kudasai", "Five stamps, please"],
    ["なんにんですか", "nannin desu ka", "How many people?"],
    ["ねこが にひき います", "neko ga nihiki imasu", "There are two cats"],
    ["コーヒーを さんばい のみました", "koohii o sanbai nomimashita", "I drank three cups of coffee"],
  ],
});

unit(83, "How often?", "Ask how often someone exercises and summarize their answer.", [
  ["よく うんどうしますか", "yoku undou shimasu ka", "Do you exercise often?", "よく sits before the action.", "よく運動しますか"],
  ["しゅうに にかい はしります", "shuu ni nikai hashirimasu", "I run twice a week", "Give the period, then に, then the count.", "週に二回走ります"],
  ["ときどき およぎます", "tokidoki oyogimasu", "I sometimes swim", "ときどき needs no small word.", "時々泳ぎます"],
  ["あまり ジムに いきません", "amari jimu ni ikimasen", "I don't go to the gym much", "あまり needs a negative ending.", "あまりジムに行きません", "ジムにあまりいきません"],
  ["ぜんぜん うんどうしません", "zenzen undou shimasen", "I never exercise", "The strongest negative of the group.", "全然運動しません"],
], ["Words for how often", "Which word needs a negative ending?", "amari", "itsumo", "tokidoki",
  "From most to least: itsumo, yoku, tokidoki, amari, zenzen. The last two need a verb ending in masen."], {
  text: [
    "かい counts times. Put the period and に in front: いちにちに さんかい (three times a day), つきに いっかい (once a month).",
    "あまり and ぜんぜん set up a negative ending. Leaving the ending positive sounds unfinished.",
    "To summarise what someone told you, repeat the key part and add ね: しゅうに にかいですね.",
  ],
  more: [
    ["いつも", "itsumo", "always"],
    ["つきに いっかい", "tsuki ni ikkai", "once a month"],
    ["いちにちに さんかい", "ichinichi ni sankai", "three times a day"],
    ["どのくらい しますか", "dono kurai shimasu ka", "How much do you do it?"],
    ["しゅうに にかいですね", "shuu ni nikai desu ne", "Twice a week, right?"],
  ],
});

unit(84, "Opening hours", "Read opening hours and explain when a shop closes for the day.", [
  ["なんじに あきますか", "nanji ni akimasu ka", "What time does it open?", "The opposite verb is しまります.", "何時に開きますか"],
  ["ごご はちじに しまります", "gogo hachiji ni shimarimasu", "It closes at 8 p.m.", "ごご goes in front of the hour.", "午後八時に閉まります"],
  ["くじから ごじまでです", "kuji kara goji made desu", "It's from nine to five", "から gives the start and まで the end.", "九時から五時までです"],
  ["すいようびは やすみです", "suiyoubi wa yasumi desu", "It's closed on Wednesdays", "The same word means a day off.", "水曜日は休みです"],
  ["ひるやすみは なんじからですか", "hiruyasumi wa nanji kara desu ka", "What time does the lunch break start?", "Ask with から to get the beginning.", "昼休みは何時からですか"],
], ["から and まで", "Which word marks the closing time in a range?", "made", "kara", "ni",
  "Say the start with kara and the end with made. For a single point in time, use ni with akimasu or shimarimasu."], {
  text: [
    "Signs use kanji: 営業時間 (えいぎょうじかん) is opening hours, 定休日 (ていきゅうび) is the regular closing day.",
    "ごぜん is a.m. and ごご is p.m. Both go before the time. Many signs use the 24-hour clock instead, such as 20:00.",
    "Restaurants often have a “last order” time, ラストオーダー, thirty minutes before closing.",
  ],
  more: [
    ["えいぎょう じかん", "eigyou jikan", "opening hours"],
    ["ていきゅうび", "teikyuubi", "regular closing day"],
    ["いま あいていますか", "ima aite imasu ka", "Are you open now?"],
    ["もう しまりました", "mou shimarimashita", "It has already closed"],
    ["きょうは なんじまでですか", "kyou wa nanji made desu ka", "Until what time are you open today?"],
  ],
}, [
  ["えいぎょうじかん 10:00〜20:00", "eigyou jikan, juuji kara hachiji made", "Opening hours, 10 a.m. to 8 p.m."],
  ["土・日 9:00〜18:00", "do nichi, kuji kara rokuji made", "Saturday and Sunday, 9 a.m. to 6 p.m."],
  ["ひるやすみ 14:00〜15:00", "hiruyasumi, niji kara sanji made", "Closed for lunch, 2 to 3 p.m."],
  ["ていきゅうび 水曜日", "teikyuubi, suiyoubi", "Closed on Wednesdays"],
]);

unit(85, "Taking the bus", "Ask about a bus route and repeat the stop where you need to get off.", [
  ["この バスは えきに いきますか", "kono basu wa eki ni ikimasu ka", "Does this bus go to the station?", "Ask the driver before you step on.", "このバスは駅に行きますか", "このバスはえきへいきますか"],
  ["どこで おりますか", "doko de orimasu ka", "Where do I get off?", "Getting off happens at a place, so use で.", "どこで降りますか"],
  ["みっつめで おりて ください", "mittsume de orite kudasai", "Please get off at the third stop", "め turns a count into first, second, third.", "三つ目で降りてください"],
  ["さくらまちで おりますね", "sakuramachi de orimasu ne", "I get off at Sakuramachi, right?", "Repeating the name with ね checks you heard it.", "桜町で降りますね"],
  ["つぎの バスは なんぷんに きますか", "tsugi no basu wa nanpun ni kimasu ka", "How many minutes past does the next bus come?", "Buses run on fixed minutes, so ask for なんぷん.", "次のバスは何分に来ますか"],
], ["Getting on and off", "Which small word goes before orimasu for the stop?", "de", "o", "wa",
  "Say the stop with de when you mean where you get off. Say basu o orimasu for getting off the bus itself."], {
  text: [
    "のります (get on) takes に: バスに のります. おります (get off) takes を for the vehicle and で for the stop.",
    "ね at the end checks that you both agree. It is the quickest way to confirm what you heard.",
    "On many buses you take a numbered ticket as you get on and pay as you get off. In some cities you pay first.",
  ],
  more: [
    ["バスに のります", "basu ni norimasu", "I get on the bus"],
    ["バスていは どこですか", "basutei wa doko desu ka", "Where is the bus stop?"],
    ["ここで のりかえて ください", "koko de norikaete kudasai", "Please change here"],
    ["つぎ、 とまります", "tsugi, tomarimasu", "Stopping at the next stop"],
    ["おります！", "orimasu", "I'm getting off! (to people in the way)"],
  ],
});

unit(86, "Reading a map", "Read a simple map and give directions using landmarks.", [
  ["まっすぐ いって ください", "massugu itte kudasai", "Please go straight", "Point ahead as you say it.", "まっすぐ行ってください"],
  ["つぎの かどを みぎに まがって ください", "tsugi no kado o migi ni magatte kudasai", "Turn right at the next corner", "を marks the corner and に the side.", "次の角を右に曲がってください"],
  ["ぎんこうの となりに あります", "ginkou no tonari ni arimasu", "It's next to the bank", "The landmark comes first, then の.", "銀行の隣にあります"],
  ["はしを わたって ください", "hashi o watatte kudasai", "Please cross the bridge", "を marks what you go across.", "橋を渡ってください"],
  ["ひだりがわに みえます", "hidarigawa ni miemasu", "You'll see it on the left side", "がわ means side.", "左側に見えます"],
], ["Directions", "In migi ni magatte, what does ni mark?", "The side you turn to", "The time you turn", "The corner",
  "The place you move through takes o. The direction you turn takes ni. Finish with te kudasai."], {
  text: [
    "Three verbs give most directions: いって (go), まがって (turn) and わたって (cross).",
    "を marks the space you move through: かどを まがります, はしを わたります, みちを あるきます.",
    "Many streets in Japan have no name, so people use landmarks: a bank, a school, the second traffic light (ふたつめの しんごう).",
    "はし also means chopsticks. The two words differ in pitch.",
  ],
  more: [
    ["しんごう", "shingou", "traffic light"],
    ["ふたつめの しんごう", "futatsume no shingou", "the second traffic light"],
    ["えきの まえに あります", "eki no mae ni arimasu", "It's in front of the station"],
    ["あるいて ごふんです", "aruite gofun desu", "It's five minutes on foot"],
    ["みちに まよいました", "michi ni mayoimashita", "I'm lost"],
  ],
}, [
  ["えき → まっすぐ → 一つ目の かどを みぎ", "eki, massugu, hitotsume no kado o migi", "From the station: straight, then right at the first corner"],
  ["ぎんこう → はしを わたる", "ginkou, hashi o wataru", "Pass the bank, then cross the bridge"],
  ["ひだりがわ： びょういん", "hidarigawa, byouin", "On the left: the hospital"],
]);

unit(87, "Weather and clothes", "Describe the weather and recommend something to wear.", [
  ["きょうは さむいですね", "kyou wa samui desu ne", "It's cold today, isn't it?", "ね invites the other person to agree.", "今日は寒いですね"],
  ["あしたは ゆきが ふるでしょう", "ashita wa yuki ga furu deshou", "It will probably snow tomorrow", "でしょう makes a forecast, not a promise.", "明日は雪が降るでしょう"],
  ["コートを きた ほうが いいです", "kooto o kita hou ga ii desu", "You should wear a coat", "The past form plus ほうが いい gives advice.", "コートを着た方がいいです"],
  ["かさを もって いって ください", "kasa o motte itte kudasai", "Please take an umbrella", "もって いく is to carry something along.", "傘を持って行ってください"],
  ["ごごから はれます", "gogo kara haremasu", "It clears up from the afternoon", "から gives the starting point.", "午後から晴れます"],
], ["Advice", "Which form comes before hou ga ii desu for advice?", "The plain past", "The masu form", "The te-form",
  "Use the plain past, such as kita or itta, then hou ga ii desu. It sounds like “it would be better to”."], {
  text: [
    "Talking about the weather is a common way to open a conversation. さむいですね and あついですね are enough.",
    "た ほうが いいです gives fairly strong advice. For a light suggestion, say コートは どうですか.",
    "Wearing has several verbs: きます for the upper body, はきます for trousers and shoes, かぶります for hats.",
    "きます can also mean “come”. The kanji differ: 着ます and 来ます.",
  ],
  more: [
    ["あついですね", "atsui desu ne", "It's hot, isn't it?"],
    ["くもりです", "kumori desu", "It's cloudy"],
    ["かぜが つよいです", "kaze ga tsuyoi desu", "The wind is strong"],
    ["くつを はきます", "kutsu o hakimasu", "I put on shoes"],
    ["ぼうしを かぶります", "boushi o kaburimasu", "I put on a hat"],
  ],
});

unit(88, "Comparing two", "Compare two apartments with より and ほうが.", [
  ["この アパートの ほうが ひろいです", "kono apaato no hou ga hiroi desu", "This apartment is bigger", "のほうが follows the winner.", "このアパートの方が広いです"],
  ["えきから ちかい ほうが いいです", "eki kara chikai hou ga ii desu", "Closer to the station is better", "ほうが can follow a describing word directly.", "駅から近い方がいいです"],
  ["やちんは あちらより やすいです", "yachin wa achira yori yasui desu", "The rent is cheaper than that one", "より follows the loser.", "家賃はあちらより安いです"],
  ["どちらの ほうが しずかですか", "dochira no hou ga shizuka desu ka", "Which is quieter?", "どちら asks about exactly two.", "どちらの方が静かですか", "どちらがしずかですか"],
  ["どちらも いいです", "dochira mo ii desu", "Both are good", "も after どちら covers the pair.", "どちらもいいです"],
], ["より and ほうが", "Which word follows the one that is less?", "yori", "hou ga", "dochira",
  "A no hou ga says A has more. B yori says compared with B. You can use either alone or both together."], {
  text: [
    "Japanese describing words don't change to compare. There is no “-er”. Instead, ほうが and より show which side is which.",
    "The full pattern is A の ほうが B より, and you can leave out whichever side is obvious.",
    "より works a little like “than”, but it comes after the word: バスより is “than the bus”.",
  ],
  more: [
    ["でんしゃの ほうが はやいです", "densha no hou ga hayai desu", "The train is faster"],
    ["バスより はやいです", "basu yori hayai desu", "It's faster than the bus"],
    ["おなじです", "onaji desu", "It's the same"],
    ["もっと ひろい へや", "motto hiroi heya", "a bigger room"],
    ["ふるいですが、 ひろいです", "furui desu ga, hiroi desu", "It's old, but it's spacious"],
  ],
});

unit(89, "The favorite", "Choose a favorite from three options and explain why with 一番.", [
  ["なつが いちばん すきです", "natsu ga ichiban suki desu", "I like summer best", "いちばん goes right before the describing word.", "夏が一番好きです"],
  ["たべものの なかで なにが いちばん すきですか", "tabemono no naka de nani ga ichiban suki desu ka", "What food do you like best?", "の なかで sets the group to choose from.", "食べ物の中で何が一番好きですか"],
  ["ラーメンが いちばん おいしいです", "raamen ga ichiban oishii desu", "Ramen is the tastiest", "The winner takes が.", "ラーメンが一番おいしいです"],
  ["やすくて おいしいですから", "yasukute oishii desu kara", "Because it's cheap and tasty", "くて joins two describing words.", "安くておいしいですから", "やすくておいしいから"],
  ["この みっつの なかで どれが いいですか", "kono mittsu no naka de dore ga ii desu ka", "Which of these three is best?", "どれ is for three or more things.", "この三つの中でどれがいいですか"],
], ["いちばん", "Which word do you use to ask about three or more things?", "dore", "dochira", "dare",
  "Name the group with no naka de, then put ichiban before the describing word. Use dore for things and dare for people."], {
  text: [
    "いちばん literally means “number one”. Before a describing word it makes “the most”.",
    "To join two い words, change the first い to くて: やすくて おいしい. For な words and nouns, use で: しずかで きれい.",
    "Choose the question word by the group: だれ for people, どこ for places, いつ for times, どれ for things in front of you, and なに for an open category.",
  ],
  more: [
    ["だれが いちばん せが たかいですか", "dare ga ichiban se ga takai desu ka", "Who is the tallest?"],
    ["しずかで きれいです", "shizuka de kirei desu", "It's quiet and clean"],
    ["いちばん ちかい えき", "ichiban chikai eki", "the nearest station"],
    ["はる、 なつ、 あき、 ふゆ", "haru, natsu, aki, fuyu", "spring, summer, autumn, winter"],
  ],
});

unit(90, "Recommend your town", "Write a short recommendation for a visitor to your town.", [
  ["わたしの まちには うみが あります", "watashi no machi ni wa umi ga arimasu", "My town has the sea", "には sets the town as the topic.", "私の町には海があります"],
  ["うみは とても きれいです", "umi wa totemo kirei desu", "The sea is very beautiful", "とても makes a description stronger.", "海はとてもきれいです"],
  ["さかなが おいしくて やすいです", "sakana ga oishikute yasui desu", "The fish is tasty and cheap", "くて joins two good points.", "魚がおいしくて安いです"],
  ["あさ いった ほうが いいです", "asa itta hou ga ii desu", "You should go in the morning", "Give a reason in the next sentence.", "朝行った方がいいです"],
  ["ぜひ きて ください", "zehi kite kudasai", "Please do come", "ぜひ makes the invitation warm.", "是非来てください"],
], ["A good recommendation", "Which phrase makes the invitation warmer?", "zehi", "amari", "mada",
  "Say what is there, describe it, give one tip, then invite the reader with zehi kite kudasai."], {
  text: [
    "には puts the place in the spotlight: わたしの まちには… means “in my town, there is…”.",
    "A useful shape for short writing is place, one thing to see, one thing to eat, one tip and an invitation.",
    "とても goes with positive sentences. In a negative one, use あまり.",
    "Read your text aloud when you finish. If you run out of breath, split the sentence.",
  ],
  more: [
    ["おすすめは いちばです", "osusume wa ichiba desu", "I recommend the market"],
    ["やまも あります", "yama mo arimasu", "There are mountains too"],
    ["いちばん ゆうめいな ところ", "ichiban yuumei na tokoro", "the most famous place"],
    ["しゃしんを とって ください", "shashin o totte kudasai", "Please take photos"],
    ["あめの ひは やめた ほうが いいです", "ame no hi wa yameta hou ga ii desu", "It's better not to go on a rainy day"],
  ],
});

// Casual speech and everyday rules

unit(91, "Dictionary form", "Find the dictionary forms of familiar verbs in a short entry.", [
  ["まいにち ほんを よむ", "mainichi hon o yomu", "I read books every day", "よみます ends in み, so it becomes む.", "毎日本を読む", "ほんをまいにちよむ"],
  ["あさ コーヒーを のむ", "asa koohii o nomu", "I drink coffee in the morning", "のみます also swaps み for む.", "朝コーヒーを飲む"],
  ["しちじに ごはんを たべる", "shichiji ni gohan o taberu", "I eat at seven", "たべます drops ます and adds る.", "七時にご飯を食べる"],
  ["ともだちに あう", "tomodachi ni au", "I meet a friend", "Meeting someone takes に.", "友達に会う"],
  ["よる べんきょうする", "yoru benkyou suru", "I study at night", "します is one of two irregular verbs.", "夜勉強する"],
], ["Finding a verb", "What is the dictionary form of kakimasu?", "kaku", "kakiru", "kakeru",
  "Change the i sound before masu to u: yomimasu, yomu. Verbs with an e sound before masu take ru: tabemasu, taberu."], {
  text: [
    "Dictionaries list verbs in their plain form. Friends and family use it when they talk, and diaries and notes use it too.",
    "First group: change the い sound before ます to an う sound. かきます, かく. はなします, はなす. いきます, いく. かいます, かう.",
    "Second group: drop ます and add る. たべます, たべる. ねます, ねる. みます, みる. おきます, おきる.",
    "Two verbs are irregular: します, する and きます, くる.",
  ],
  more: [
    ["いく", "iku", "to go"], ["かう", "kau", "to buy"], ["はなす", "hanasu", "to speak"], ["まつ", "matsu", "to wait"],
    ["かえる", "kaeru", "to return home"], ["みる", "miru", "to see, to watch"], ["ねる", "neru", "to sleep"], ["くる", "kuru", "to come"],
  ],
}, [
  ["食べる【たべる】 ごはんを 食べる。", "taberu. gohan o taberu", "to eat. To have a meal"],
  ["飲む【のむ】 水を 飲む。", "nomu. mizu o nomu", "to drink. To drink water"],
  ["行く【いく】 学校に 行く。", "iku. gakkou ni iku", "to go. To go to school"],
]);

unit(92, "Plain “don't”", "Use the plain negative form to describe habits among friends.", [
  ["テレビは みない", "terebi wa minai", "I don't watch TV", "Drop ます and add ない.", "テレビは見ない", "テレビをみない"],
  ["おさけは のまない", "osake wa nomanai", "I don't drink", "The み of のみます becomes ま.", "お酒は飲まない", "おさけをのまない"],
  ["あしたは いかない", "ashita wa ikanai", "I'm not going tomorrow", "The き of いきます becomes か.", "明日は行かない"],
  ["ぜんぜん わからない", "zenzen wakaranai", "I have no idea", "ぜんぜん pushes the negative to the limit.", "全然分からない"],
  ["きょうは なにも しない", "kyou wa nani mo shinai", "I'm not doing anything today", "します becomes しない.", "今日は何もしない"],
], ["ない", "What is the plain negative of kakimasu?", "kakanai", "kakinai", "kakenai",
  "Change the i sound before masu to a and add nai. Verbs with an e sound just swap masu for nai: tabenai."], {
  text: [
    "First group: change the sound before ます to an “a” sound and add ない. かきます, かかない. よみます, よまない.",
    "When there is only い, as in かいます, it becomes わ: かわない.",
    "Second group: swap ます for ない. たべない, みない. Irregular: しない and こない.",
    "あります is the odd one. Its negative is just ない: じかんが ない (there's no time).",
  ],
  more: [
    ["たべない", "tabenai", "don't eat"], ["かわない", "kawanai", "don't buy"], ["こない", "konai", "don't come"],
    ["じかんが ない", "jikan ga nai", "There's no time"],
    ["いかない？", "ikanai", "Want to go? (casual invitation)"],
  ],
});

unit(93, "A day trip", "Use the plain past form to recount a day trip.", [
  ["きのう かまくらに いった", "kinou kamakura ni itta", "I went to Kamakura yesterday", "Change the て of いって to た.", "昨日鎌倉に行った", "きのうかまくらへいった"],
  ["おおきな だいぶつを みた", "ooki na daibutsu o mita", "I saw a big statue of Buddha", "みて becomes みた.", "大きな大仏を見た", "おおきいだいぶつをみた"],
  ["うみで しゃしんを とった", "umi de shashin o totta", "I took photos by the sea", "とって becomes とった.", "海で写真を撮った"],
  ["ひるに そばを たべた", "hiru ni soba o tabeta", "I had soba for lunch", "たべて becomes たべた.", "昼にそばを食べた"],
  ["とても たのしかった", "totemo tanoshikatta", "It was a lot of fun", "Without です, the sentence is casual.", "とても楽しかった"],
], ["Plain past", "How do you make the plain past from the te-form?", "Change te to ta", "Add ta to masu", "Change te to nai",
  "If you know the te-form, you know this one: itte, itta and yonde, yonda. The plain “didn't” is nakatta: ikanakatta."], {
  text: [
    "Take the て-form and change the last vowel: いって becomes いった, よんで becomes よんだ, して becomes した.",
    "For “didn't”, change ない to なかった: いかなかった, たべなかった.",
    "い words drop です: たのしかった. な words and nouns use だった: きれいだった, あめだった.",
    "Diaries and messages to friends are full of these forms.",
  ],
  more: [
    ["ほんを よんだ", "hon o yonda", "I read a book"],
    ["なにも かわなかった", "nani mo kawanakatta", "I didn't buy anything"],
    ["いい てんきだった", "ii tenki datta", "The weather was good"],
    ["ともだちと はなした", "tomodachi to hanashita", "I talked with a friend"],
    ["つかれた！", "tsukareta", "I'm worn out!"],
  ],
});

unit(94, "Friend or teacher?", "Ask a friend a casual question, then restate it politely for a teacher.", [
  ["きょう なに する？", "kyou nani suru", "What are you doing today? (to a friend)", "No か. Let your voice rise at the end.", "今日何する？"],
  ["きょう なにを しますか", "kyou nani o shimasu ka", "What will you do today? (polite)", "を and ますか come back in polite speech.", "今日何をしますか"],
  ["もう たべた？", "mou tabeta", "Have you eaten yet? (to a friend)", "A single verb can be a full question.", "もう食べた？"],
  ["うん、 たべた", "un, tabeta", "Yeah, I have", "うん is the casual はい.", "うん、食べた"],
  ["もう たべましたか", "mou tabemashita ka", "Have you already eaten? (polite)", "Use this with a teacher or at work.", "もう食べましたか"],
], ["Casual questions", "How do you ask a casual question?", "Raise your voice at the end", "Add ka to every verb", "Add desu to the verb",
  "Use the plain form with a rising voice. For a teacher, go back to masu and ka."], {
  text: [
    "Use casual speech with friends, family and children. With teachers, staff and people you have just met, stay with です and ます.",
    "Casual speech drops small words such as を and は when the meaning is clear: なに する？",
    "うん is “yeah” and ううん is “nope”. The second has a dip in the middle.",
    "Start politely. When someone wants to be casual, they will often say so, or switch first.",
  ],
  more: [
    ["ううん、 まだ", "uun, mada", "No, not yet"],
    ["どこ いく？", "doko iku", "Where are you going?"],
    ["いっしょに いく？", "issho ni iku", "Want to come along?"],
    ["これ、 おいしいね", "kore, oishii ne", "This is good, isn't it?"],
    ["ごめん", "gomen", "Sorry (casual)"],
  ],
});

unit(95, "A recipe", "Join actions with the て-form to explain a recipe.", [
  ["たまごを わって、 まぜます", "tamago o watte, mazemasu", "Crack the eggs and mix them", "The て-form links the first step to the next.", "卵を割って、混ぜます"],
  ["やさいを あらって、 きります", "yasai o aratte, kirimasu", "Wash the vegetables and cut them", "Only the last verb shows politeness.", "野菜を洗って、切ります"],
  ["フライパンで さんぷん やきます", "furaipan de sanpun yakimasu", "Fry it in a pan for three minutes", "A length of time takes no small word.", "フライパンで三分焼きます"],
  ["さいごに しおを いれます", "saigo ni shio o iremasu", "Add salt at the end", "さいごに marks the last step.", "最後に塩を入れます", "しおをさいごにいれます"],
  ["つくってから、 すぐ たべて ください", "tsukutte kara, sugu tabete kudasai", "Eat it right after you make it", "て plus から means after doing.", "作ってから、すぐ食べてください"],
], ["Linking steps", "Which verb in the chain shows the tense?", "The last one", "The first one", "Every one",
  "Put each earlier verb in the te-form and finish with one masu verb. Add kara after te to stress the order."], {
  text: [
    "The て-form joins actions in the order they happen. You can link two or three before it gets heavy.",
    "Only the final verb carries the tense and the politeness: おきて、 たべて、 でかけました.",
    "Words such as まず (first), つぎに (next) and さいごに (last) help the listener follow.",
    "てから means “after doing”: てを あらってから、 たべます.",
  ],
  more: [
    ["まず", "mazu", "first of all"],
    ["つぎに", "tsugi ni", "next"],
    ["おゆを わかします", "oyu o wakashimasu", "Boil the water"],
    ["てを あらってから、 たべます", "te o aratte kara, tabemasu", "I eat after washing my hands"],
    ["できました！", "dekimashita", "It's ready!"],
  ],
});

unit(96, "Things like that", "Describe a weekend with たり〜たりする.", [
  ["ほんを よんだり、 おんがくを きいたり します", "hon o yondari, ongaku o kiitari shimasu", "I do things like reading and listening to music", "Take the plain past and add り each time.", "本を読んだり、音楽を聞いたりします"],
  ["かいものを したり、 えいがを みたり しました", "kaimono o shitari, eiga o mitari shimashita", "I did some shopping, watched a movie and so on", "Only the last verb goes into the past.", "買い物をしたり、映画を見たりしました"],
  ["しゅうまつは なにを しましたか", "shuumatsu wa nani o shimashita ka", "What did you do over the weekend?", "A natural question for a Monday.", "週末は何をしましたか"],
  ["そうじを したり しました", "souji o shitari shimashita", "I did some cleaning, among other things", "One たり alone hints at more.", "掃除をしたりしました"],
  ["あめが ふったり やんだりしています", "ame ga futtari yandari shite imasu", "It keeps raining on and off", "Two opposite verbs show something switching.", "雨が降ったりやんだりしています", "雨が降ったり止んだりしています"],
], ["たり、たり", "What does the pattern tell the listener?", "These are a few examples", "This is the exact order", "This is a request",
  "Add ri to the plain past of each verb and end with shimasu. The order doesn't matter, unlike the te-form."], {
  text: [
    "たり gives examples, like や does for nouns. It says “I did things such as…” and leaves room for others.",
    "Form it from the plain past: よんだ, よんだり. した, したり. Always finish with します or しました.",
    "Use the て-form when the order matters and たり when it doesn't.",
  ],
  more: [
    ["たべたり のんだり しました", "tabetari nondari shimashita", "We ate and drank and so on"],
    ["いったり きたり", "ittari kitari", "going back and forth"],
    ["ねたり、 ゲームを したり します", "netari, geemu o shitari shimasu", "I do things like sleeping and playing games"],
    ["のんびりしました", "nonbiri shimashita", "I took it easy"],
  ],
});

unit(97, "Have you ever?", "Talk about a past experience using たことがある.", [
  ["にほんに いった ことが ありますか", "nihon ni itta koto ga arimasu ka", "Have you ever been to Japan?", "The plain past comes before こと.", "日本に行ったことがありますか", "にほんへいったことがありますか"],
  ["はい、 いちど あります", "hai, ichido arimasu", "Yes, once", "You don't need to repeat the whole question.", "はい、一度あります"],
  ["なっとうを たべた ことが ありません", "nattou o tabeta koto ga arimasen", "I've never eaten natto", "Change only the last word to say no.", "納豆を食べたことがありません", "なっとうをたべたことがないです"],
  ["ふじさんに のぼった ことが あります", "fujisan ni nobotta koto ga arimasu", "I've climbed Mount Fuji", "The mountain you go up takes に.", "富士山に登ったことがあります"],
  ["どうでしたか", "dou deshita ka", "How was it?", "The natural follow-up question.", "どうでしたか"],
], ["Experience", "Which verb form comes before koto ga arimasu?", "The plain past", "The dictionary form", "The masu form",
  "Plain past plus koto ga arimasu says you have done it at some point. For a set time, use the normal past instead."], {
  text: [
    "こと means “thing” or “matter”, so the pattern is literally “the matter of having gone exists”.",
    "Don't use it with a specific time such as きのう. For that, say きのう いきました.",
    "To answer, はい、 あります or いいえ、 ありません is enough. Add いちど (once) or なんども (many times).",
  ],
  more: [
    ["なんども あります", "nando mo arimasu", "Many times"],
    ["まだ ありません", "mada arimasen", "Not yet"],
    ["おんせんに はいった ことが ありますか", "onsen ni haitta koto ga arimasu ka", "Have you ever been in a hot spring?"],
    ["きいた ことが あります", "kiita koto ga arimasu", "I've heard of it"],
  ],
});

unit(98, "May I?", "Ask permission with てもいい and interpret the response.", [
  ["しゃしんを とっても いいですか", "shashin o totte mo ii desu ka", "May I take a photo?", "て-form, then も いいですか.", "写真を撮ってもいいですか"],
  ["ここに すわっても いいですか", "koko ni suwatte mo ii desu ka", "May I sit here?", "The place you sit takes に.", "ここに座ってもいいですか"],
  ["はい、 どうぞ", "hai, douzo", "Yes, go ahead", "An open hand goes with this.", "はい、どうぞ"],
  ["すみません、 ここは ちょっと…", "sumimasen, koko wa chotto...", "Sorry, not here", "The unfinished sentence is a polite no.", "すみません、ここはちょっと…"],
  ["しちゃくしても いいですか", "shichaku shite mo ii desu ka", "May I try this on?", "Use it in a clothes shop.", "試着してもいいですか"],
], ["てもいい", "What does chotto... mean as a reply?", "A polite no", "A happy yes", "A request to wait",
  "Ask with the te-form plus mo ii desu ka. Douzo means yes. A trailing chotto or a drawn-in breath means no."], {
  text: [
    "てもいい literally says “even if I do it, it's good”. Adding か asks for permission.",
    "Yes sounds like どうぞ, いいですよ or だいじょうぶです.",
    "No is often indirect: ちょっと…, すみません…, or それは…. Thank the person and don't press.",
  ],
  more: [
    ["いいですよ", "ii desu yo", "That's fine"],
    ["はいっても いいですか", "haitte mo ii desu ka", "May I come in?"],
    ["でんわを つかっても いいですか", "denwa o tsukatte mo ii desu ka", "May I use the phone?"],
    ["もう かえっても いいですよ", "mou kaette mo ii desu yo", "You can go home now"],
  ],
});

unit(99, "Rules and signs", "Read a rule and explain a restriction with てはいけない.", [
  ["ここで たばこを すっては いけません", "koko de tabako o sutte wa ikemasen", "You must not smoke here", "は is read wa in this pattern.", "ここでたばこを吸ってはいけません"],
  ["ここに くるまを とめては いけません", "koko ni kuruma o tomete wa ikemasen", "You must not park here", "The spot where the car ends up takes に.", "ここに車を止めてはいけません", "ここに車を停めてはいけません"],
  ["はいっては いけません", "haitte wa ikemasen", "You must not enter", "The sign for this says 立入禁止.", "入ってはいけません"],
  ["しゃしんは だめです", "shashin wa dame desu", "No photos allowed", "だめ is short and direct.", "写真はだめです"],
  ["くつを ぬいで ください", "kutsu o nuide kudasai", "Please take off your shoes", "Look for a step up and a shoe shelf.", "靴を脱いでください"],
], ["てはいけません", "How do you say something is not allowed?", "te wa ikemasen", "te mo ii desu", "te imasu",
  "Take the te-form and add wa ikemasen. It states a rule, so use it to explain, not to scold someone older."], {
  text: [
    "てはいけません is strong. Parents, teachers and signs use it. To explain a rule to a guest, say すみません first, or use だめです with a soft voice.",
    "On signs, look for 禁止 (きんし, prohibited): 禁煙 (きんえん) is no smoking and 立入禁止 (たちいりきんし) is no entry.",
    "In casual speech ては becomes ちゃ: たべちゃ だめ (don't eat it).",
  ],
  more: [
    ["きんえん", "kin'en", "no smoking"],
    ["きんし", "kinshi", "prohibited"],
    ["さわっては いけません", "sawatte wa ikemasen", "You must not touch"],
    ["たべちゃ だめ", "tabecha dame", "Don't eat it (casual)"],
    ["ここでは しずかに して ください", "koko de wa shizuka ni shite kudasai", "Please be quiet here"],
  ],
}, [
  ["としょかんの きまり", "toshokan no kimari", "Library rules"],
  ["たべものは だめです。", "tabemono wa dame desu", "No food"],
  ["でんわを つかっては いけません。", "denwa o tsukatte wa ikemasen", "You must not use your phone"],
  ["みずは のんでも いいです。", "mizu wa nonde mo ii desu", "You may drink water"],
]);

unit(100, "Please don't", "Ask someone to avoid an action with ないでください.", [
  ["ここで しゃしんを とらないで ください", "koko de shashin o toranaide kudasai", "Please don't take photos here", "Plain negative plus で ください.", "ここで写真を撮らないでください", "しゃしんをここでとらないでください"],
  ["しんぱいしないで ください", "shinpai shinaide kudasai", "Please don't worry", "Kind words use the same pattern.", "心配しないでください"],
  ["わすれないで ください", "wasurenaide kudasai", "Please don't forget", "Useful before a trip or a meeting.", "忘れないでください"],
  ["まだ たべないで ください", "mada tabenaide kudasai", "Please don't eat yet", "まだ says the time will come.", "まだ食べないでください"],
  ["むりを しないで ください", "muri o shinaide kudasai", "Please don't push yourself", "Say this to someone tired or unwell.", "無理をしないでください", "むりしないでください"],
], ["ないで", "What is the request “please don't go”?", "ikanaide kudasai", "itte kudasai", "ikimasen kudasai",
  "Take the plain negative, add de, then kudasai. It is softer than te wa ikemasen, which states a rule."], {
  text: [
    "Start from the ない form in lesson 92 and add で ください: とらない, とらないで ください.",
    "Friends drop ください: いかないで (don't go).",
    "To be softer, give the reason first: あぶないですから、 はいらないで ください (it's dangerous, so please don't go in).",
  ],
  more: [
    ["いかないで", "ikanaide", "Don't go (casual)"],
    ["あぶないですから、 はいらないで ください", "abunai desu kara, hairanaide kudasai", "It's dangerous, so please don't go in"],
    ["ここに おかないで ください", "koko ni okanaide kudasai", "Please don't leave it here"],
    ["きに しないで ください", "ki ni shinaide kudasai", "Don't let it bother you"],
  ],
});

// Plans and invitations

unit(101, "What I can do", "Describe what you can do with ことができる.", [
  ["ピアノを ひく ことが できます", "piano o hiku koto ga dekimasu", "I can play the piano", "The dictionary form comes before こと.", "ピアノを弾くことができます"],
  ["かんじを よむ ことが できますか", "kanji o yomu koto ga dekimasu ka", "Can you read kanji?", "Change できます to change the answer.", "漢字を読むことができますか"],
  ["すこし だけ できます", "sukoshi dake dekimasu", "Only a little", "だけ sets the limit.", "少しだけできます"],
  ["およぐ ことが できません", "oyogu koto ga dekimasen", "I can't swim", "One verb carries the no.", "泳ぐことができません"],
  ["ここで よやくする ことが できます", "koko de yoyaku suru koto ga dekimasu", "You can make a reservation here", "It covers what is possible as well as skills.", "ここで予約することができます"],
], ["ことができる", "Which form comes before koto ga dekimasu?", "The dictionary form", "The te-form", "The plain past",
  "Dictionary form plus koto ga dekimasu says you can. With a noun, skip koto: tenisu ga dekimasu."], {
  text: [
    "できます means “can do”. After a noun use が: スキーが できます. After a verb, こと turns the action into a noun first.",
    "It covers both ability and what a place allows, so you will see it on notices.",
    "In conversation people more often use the shorter form in the next lesson.",
  ],
  more: [
    ["りょうりが できます", "ryouri ga dekimasu", "I can cook"],
    ["うんてんが できますか", "unten ga dekimasu ka", "Can you drive?"],
    ["まだ できません", "mada dekimasen", "I can't do it yet"],
    ["カードで はらう ことが できます", "kaado de harau koto ga dekimasu", "You can pay by card"],
  ],
});

unit(102, "Is it available?", "Use potential verbs to ask which services are available.", [
  ["ここで カードが つかえますか", "koko de kaado ga tsukaemasu ka", "Can I use a card here?", "つかいます changes い to え.", "ここでカードが使えますか"],
  ["えいごが はなせますか", "eigo ga hanasemasu ka", "Can you speak English?", "The thing you can do takes が.", "英語が話せますか"],
  ["きっぷは どこで かえますか", "kippu wa doko de kaemasu ka", "Where can I buy a ticket?", "かいます becomes かえます.", "切符はどこで買えますか"],
  ["あした こられますか", "ashita koraremasu ka", "Can you come tomorrow?", "きます is irregular here.", "明日来られますか"],
  ["ここでは たべられません", "koko de wa taberaremasen", "You can't eat here", "Second-group verbs add られ.", "ここでは食べられません"],
], ["Potential verbs", "What is “can read”?", "yomemasu", "yomimasu", "yomaremasu",
  "Change the i sound before masu to e: yomimasu, yomemasu. Verbs such as tabemasu become taberaremasu. The object usually takes ga."], {
  text: [
    "First group: change the い sound before ます to an え sound. いきます, いけます. のみます, のめます.",
    "Second group: add られ. たべます, たべられます. みます, みられます. Irregular: します, できます and きます, こられます.",
    "Many people drop the ら in speech and say たべれます. Write the full form.",
    "Potential verbs belong to the second group, so their plain forms are つかえる and つかえない.",
  ],
  more: [
    ["いけます", "ikemasu", "can go"], ["いけません", "ikemasen", "can't go"], ["よめません", "yomemasen", "can't read it"],
    ["ワイファイが つかえますか", "waifai ga tsukaemasu ka", "Can I use the Wi-Fi?"],
    ["よやくが できますか", "yoyaku ga dekimasu ka", "Can I make a reservation?"],
  ],
});

unit(103, "Plans and schedules", "Explain a plan using つもり and confirm a scheduled event with 予定.", [
  ["らいねん にほんに いく つもりです", "rainen nihon ni iku tsumori desu", "I intend to go to Japan next year", "つもり is a decision in your own mind.", "来年日本に行くつもりです", "らいねんにほんへいくつもりです"],
  ["かいぎは さんじの よていです", "kaigi wa sanji no yotei desu", "The meeting is scheduled for three", "よてい is on a timetable. A noun needs の.", "会議は三時の予定です"],
  ["ひこうきは ごごに つく よていです", "hikouki wa gogo ni tsuku yotei desu", "The plane is due to arrive in the afternoon", "A verb goes straight before よてい.", "飛行機は午後に着く予定です"],
  ["ことしは かわない つもりです", "kotoshi wa kawanai tsumori desu", "I don't plan to buy one this year", "Put the plain negative before つもり.", "今年は買わないつもりです"],
  ["なつやすみの よていは ありますか", "natsuyasumi no yotei wa arimasu ka", "Do you have plans for the summer holiday?", "Asking about よてい is polite and neutral.", "夏休みの予定はありますか"],
], ["つもり and よてい", "Which word fits a train timetable?", "yotei", "tsumori", "tai",
  "Tsumori is your own intention. Yotei is an arrangement or schedule. Both follow the plain form of a verb."], {
  text: [
    "つもり is personal: you have made up your mind. よてい is arranged, often with other people.",
    "Both come after a plain verb: いく つもり, いかない つもり, いく よてい. After a noun, よてい takes の.",
    "Asking a superior about their つもり can sound like a challenge. Ask about their よてい.",
  ],
  more: [
    ["よていが あります", "yotei ga arimasu", "I have plans"],
    ["まだ きめていません", "mada kimete imasen", "I haven't decided yet"],
    ["どう する つもりですか", "dou suru tsumori desu ka", "What do you intend to do?"],
    ["よていどおりです", "yotei doori desu", "It's going to plan"],
  ],
});

unit(104, "Writing an invitation", "Write an invitation with a time, place and activity.", [
  ["どようびに おはなみを します", "doyoubi ni ohanami o shimasu", "We're having a cherry blossom picnic on Saturday", "Open with the day and the activity.", "土曜日にお花見をします"],
  ["いっしょに いきませんか", "issho ni ikimasen ka", "Won't you come with us?", "The invitation itself is one short line.", "一緒に行きませんか"],
  ["じかんは じゅういちじからです", "jikan wa juuichiji kara desu", "It starts at eleven", "から gives the start and leaves the end open.", "時間は十一時からです"],
  ["ばしょは うえの こうえんです", "basho wa ueno kouen desu", "The place is Ueno Park", "ばしょ is the word for a location.", "場所は上野公園です"],
  ["へんじを まっています", "henji o matte imasu", "I look forward to your reply", "A friendly last line.", "返事を待っています"],
], ["Parts of an invitation", "What goes with jikan wa?", "The time", "The place", "The activity",
  "Give the activity, invite, then list the time and place on their own lines. Close by asking for a reply."], {
  text: [
    "Keep the facts easy to find. Many people write じかん： and ばしょ： as a list.",
    "Say what kind of event it is and who is coming, so the reader can decide.",
    "Open a message to a friend with their name: ケンさん、 こんにちは. End with your own name.",
  ],
  more: [
    ["じかん", "jikan", "time"], ["ばしょ", "basho", "place"],
    ["だれでも きて いいです", "dare demo kite ii desu", "Anyone may come"],
    ["あめの ときは うちで します", "ame no toki wa uchi de shimasu", "If it rains, we'll do it at my place"],
    ["きんようびまでに へんじを ください", "kin'youbi made ni henji o kudasai", "Please reply by Friday"],
  ],
}, [
  ["ケンさん、 こんにちは。", "ken-san, konnichiwa", "Hello Ken"],
  ["日曜日に カレーを つくります。 うちに きませんか。", "nichiyoubi ni karee o tsukurimasu. uchi ni kimasen ka", "I'm making curry on Sunday. Would you like to come over?"],
  ["じかん： 12時", "jikan, juuniji", "Time: 12:00"],
  ["マリア", "maria", "Maria"],
]);

unit(105, "Saying yes", "Accept an invitation and ask what to bring.", [
  ["よろこんで いきます", "yorokonde ikimasu", "I'd be happy to go", "よろこんで shows real pleasure.", "喜んで行きます"],
  ["さそって くれて、 ありがとう", "sasotte kurete, arigatou", "Thanks for inviting me", "て くれて says someone did it for you.", "誘ってくれて、ありがとう", "さそってくれてありがとうございます"],
  ["なにを もって いきましょうか", "nani o motte ikimashou ka", "What shall I bring?", "ましょうか offers to help.", "何を持って行きましょうか"],
  ["のみものを もって いきます", "nomimono o motte ikimasu", "I'll bring drinks", "もって いく moves away from where you are now.", "飲み物を持って行きます"],
  ["たのしみに しています", "tanoshimi ni shite imasu", "I'm looking forward to it", "Learn this one as a set phrase.", "楽しみにしています"],
], ["Offering to bring something", "Which ending offers to do something?", "mashou ka", "masen ka", "mashita ka",
  "Say yes first, thank the person, then offer with mashou ka. Close with tanoshimi ni shite imasu."], {
  text: [
    "A good yes has three parts: accept, thank and offer.",
    "もって いく means to take something along, and もって くる means to bring it here. Choose by direction from the speaker.",
    "て くれて thanks someone for an action: てつだって くれて、 ありがとう (thanks for helping me).",
    "A small gift for the host is called てみやげ. Something to share, such as sweets, is ideal.",
  ],
  more: [
    ["もちろん！", "mochiron", "Of course!"],
    ["なにも いりません", "nani mo irimasen", "You don't need to bring anything"],
    ["ともだちも いっしょに いって いいですか", "tomodachi mo issho ni itte ii desu ka", "May a friend come too?"],
    ["てつだって くれて、 ありがとう", "tetsudatte kurete, arigatou", "Thanks for helping me"],
  ],
});

unit(106, "Saying no kindly", "Decline politely and suggest another date.", [
  ["ざんねんですが、 いけません", "zannen desu ga, ikemasen", "Unfortunately, I can't go", "が softens what comes next.", "残念ですが、行けません"],
  ["その ひは しごとが あります", "sono hi wa shigoto ga arimasu", "I have work that day", "One short reason is plenty.", "その日は仕事があります"],
  ["らいしゅうは どうですか", "raishuu wa dou desu ka", "How about next week?", "Offering another time shows you mean it.", "来週はどうですか"],
  ["にちようびなら いけます", "nichiyoubi nara ikemasu", "If it's Sunday, I can go", "なら picks out the one that works.", "日曜日なら行けます"],
  ["また さそって ください", "mata sasotte kudasai", "Please invite me again", "Keeps the door open.", "また誘ってください"],
], ["A kind no", "What does ga do in zannen desu ga?", "It softens the bad news", "It marks the subject", "It asks a question",
  "Show regret, give one reason, then suggest another date. The ga at the end of a phrase works like a gentle “but”."], {
  text: [
    "A refusal in Japanese is often three steps: regret, reason, alternative.",
    "が after です means “but” or “I'm afraid”. It prepares the listener for bad news.",
    "なら means “if it's…”: どようびなら だいじょうぶです.",
    "You can keep the reason vague. ちょっと ようじが あって… (I have something to do) is normal and polite.",
  ],
  more: [
    ["ちょっと ようじが あります", "chotto youji ga arimasu", "I have something to take care of"],
    ["ほんとうに ざんねんです", "hontou ni zannen desu", "It's a real pity"],
    ["べつの ひは どうですか", "betsu no hi wa dou desu ka", "How about another day?"],
    ["つぎは かならず いきます", "tsugi wa kanarazu ikimasu", "I'll definitely go next time"],
  ],
});

unit(107, "A changed time", "Listen to a changed meeting time and confirm the new details.", [
  ["じかんが かわりました", "jikan ga kawarimashita", "The time has changed", "が marks the thing that is different now.", "時間が変わりました"],
  ["さんじじゃなくて、 よじです", "sanji ja nakute, yoji desu", "It's not three, it's four", "The new detail comes second.", "三時じゃなくて、四時です"],
  ["よじに かわりましたね", "yoji ni kawarimashita ne", "So it's been changed to four", "Repeat the new time and add ね.", "四時に変わりましたね"],
  ["ばしょは おなじですか", "basho wa onaji desu ka", "Is the place the same?", "Check what has stayed as it was.", "場所は同じですか"],
  ["わかりました。 ありがとう ございます", "wakarimashita. arigatou gozaimasu", "Understood. Thank you", "Say this only once the details are clear.", "分かりました。ありがとうございます"],
], ["Not this but that", "In A ja nakute B desu, which one is right?", "B", "A", "Both",
  "Ja nakute corrects the old detail and the new one follows. Repeat it back with ne to confirm."], {
  text: [
    "かわります means something changes by itself or has been changed. かえます means you change it: じかんを かえます.",
    "The new time takes に: よじに かわりました.",
    "When you hear a change on the phone, repeat the time, the day and the place. It prevents most mistakes, especially with しちじ and いちじ.",
  ],
  more: [
    ["じかんを かえても いいですか", "jikan o kaete mo ii desu ka", "May I change the time?"],
    ["いちじですか、 しちじですか", "ichiji desu ka, shichiji desu ka", "One o'clock or seven o'clock?"],
    ["もういちど おねがいします", "mou ichido onegaishimasu", "Once more, please"],
    ["ちゅうしに なりました", "chuushi ni narimashita", "It has been cancelled"],
  ],
});

unit(108, "Group chat", "Read a group chat and find the final meeting point.", [
  ["どこに あつまる？", "doko ni atsumaru", "Where are we meeting?", "Casual, so there is no か.", "どこに集まる？"],
  ["きたぐちは こんでいるよ", "kitaguchi wa konde iru yo", "The north exit is crowded", "よ gives the others new information.", "北口は混んでいるよ", "きたぐちはこんでるよ"],
  ["じゃあ、 みなみぐちに しよう", "jaa, minamiguchi ni shiyou", "OK, let's make it the south exit", "に する chooses one thing.", "じゃあ、南口にしよう"],
  ["りょうかい", "ryoukai", "Got it", "Common in messages between friends.", "了解"],
  ["ごふん おくれる", "gofun okureru", "I'll be five minutes late", "Plain form, because the readers are friends.", "五分遅れる"],
], ["Deciding in a chat", "Which phrase makes the final choice?", "ni shiyou", "konde iru yo", "doko ni",
  "Look for ni shiyou or ni suru. The last place that nobody objects to is the final one."], {
  text: [
    "Chats use plain forms, few small words and short lines. よ tells people something new, and ね looks for agreement.",
    "しよう is the casual form of しましょう. In the same way, いこう is “let's go” and たべよう is “let's eat”.",
    "Use りょうかい with friends. To a boss or customer, write しょうちしました or わかりました.",
  ],
  more: [
    ["いこう", "ikou", "let's go"], ["たべよう", "tabeyou", "let's eat"],
    ["いま どこ？", "ima doko", "Where are you now?"],
    ["もう ついた", "mou tsuita", "I'm here already"],
    ["ちょっと まって", "chotto matte", "Wait a second"],
  ],
}, [
  ["ケン： きたぐちに 11時で いい？", "ken. kitaguchi ni juuichiji de ii", "Ken: North exit at 11 OK?"],
  ["マリア： きたぐちは こんでいるよ", "maria. kitaguchi wa konde iru yo", "Maria: The north exit is crowded"],
  ["ケン： じゃあ、 みなみぐちの カフェの まえに しよう", "ken. jaa, minamiguchi no kafe no mae ni shiyou", "Ken: OK, let's say in front of the café at the south exit"],
  ["ユキ： りょうかい。 ごふん おくれる", "yuki. ryoukai. gofun okureru", "Yuki: Got it. I'll be five minutes late"],
]);

unit(109, "The new plan", "Write a revised plan and ask everyone to confirm.", [
  ["よていが かわりました", "yotei ga kawarimashita", "The plan has changed", "Put the main news in the first line.", "予定が変わりました"],
  ["どようびから にちようびに かえます", "doyoubi kara nichiyoubi ni kaemasu", "I'm moving it from Saturday to Sunday", "から is the old day and に the new one.", "土曜日から日曜日に変えます"],
  ["ばしょは かわりません", "basho wa kawarimasen", "The place stays the same", "Say what has not moved, too.", "場所は変わりません"],
  ["この よていで いいですか", "kono yotei de ii desu ka", "Is this plan all right?", "で いいですか checks that everyone accepts.", "この予定でいいですか"],
  ["あしたまでに へんじを ください", "ashita made ni henji o kudasai", "Please reply by tomorrow", "までに sets a deadline.", "明日までに返事をください"],
], ["まで and までに", "Which one sets a deadline?", "made ni", "made", "kara",
  "Made means until, for something that continues. Made ni means by, for something done once before that time."], {
  text: [
    "Lead with the change, then list the new details, then ask for a reply. Readers often look only at the first line.",
    "まで and までに are easy to mix up. ごじまで まちます: I wait the whole time until five. ごじまでに きます: I come at some point before five.",
    "すみませんが at the start is a polite way to open when a change causes trouble.",
  ],
  more: [
    ["ごじまで まちます", "goji made machimasu", "I'll wait until five"],
    ["ごじまでに きます", "goji made ni kimasu", "I'll come by five"],
    ["かくにんして ください", "kakunin shite kudasai", "Please check"],
    ["ごめいわくを おかけします", "gomeiwaku o okake shimasu", "Sorry for the trouble"],
  ],
});

unit(110, "Running late", "Leave a short voice message about a delay. Then listen to a changed plan and write back to confirm it.", [
  ["もしもし、 マリアです", "moshimoshi, maria desu", "Hello, this is Maria", "もしもし is only for the phone.", "もしもし、マリアです"],
  ["でんしゃが おくれています", "densha ga okurete imasu", "The train is running late", "ています shows it is still happening.", "電車が遅れています"],
  ["じゅっぷんぐらい おくれます", "juppun gurai okuremasu", "I'll be about ten minutes late", "ぐらい softens the exact number.", "十分ぐらい遅れます", "じっぷんぐらいおくれます", "じゅっぷんくらいおくれます"],
  ["さきに はじめて ください", "saki ni hajimete kudasai", "Please start without me", "さきに means ahead of others.", "先に始めてください"],
  ["ついたら、 でんわします", "tsuitara, denwa shimasu", "I'll call when I arrive", "たら means once that has happened.", "着いたら、電話します"],
], ["たら", "What does tsuitara say?", "Once I arrive", "Before I arrive", "Because I arrived",
  "Take the plain past and add ra. The first action finishes, then the second one follows."], {
  text: [
    "A voice message needs four things: who you are, what happened, how late you will be and what the others should do.",
    "Add ら to the plain past to say “when” or “if”: ついたら, おわったら, あめが ふったら.",
    "Apologise at the end with すみません, or ほんとうに すみません if people are waiting because of you.",
    "The checkpoint after this lesson mixes speaking, sentence building, listening and reading from the whole Elementary stage.",
  ],
  more: [
    ["おわったら、 れんらくします", "owattara, renraku shimasu", "I'll contact you when it's over"],
    ["ほんとうに すみません", "hontou ni sumimasen", "I'm truly sorry"],
    ["いま むかっています", "ima mukatte imasu", "I'm on my way"],
    ["しつれいします", "shitsurei shimasu", "Goodbye (ending a polite call)"],
  ],
}, [
  ["もしもし、 ユキです。 よていが かわりました。", "moshimoshi, yuki desu. yotei ga kawarimashita", "Hello, it's Yuki. The plan has changed."],
  ["かいぎは にじじゃなくて、 よじです。", "kaigi wa niji ja nakute, yoji desu", "The meeting is at four, not two."],
  ["ばしょも かわりました。 としょかんの まえです。", "basho mo kawarimashita. toshokan no mae desu", "The place has changed too. It's in front of the library."],
  ["だいじょうぶですか。 へんじを ください。", "daijoubu desu ka. henji o kudasai", "Is that all right? Please reply."],
]);
