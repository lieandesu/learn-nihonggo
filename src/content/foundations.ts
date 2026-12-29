import { toRomaji } from "wanakana";
import type { Item, Lesson } from "../types";

export const foundationLessons: Lesson[] = [];
export const foundationItems: Item[] = [];

type Card = [jp: string, romaji: string, meaning: string, tip: string, alternatives?: string[]];
type Pattern = [question: string, correct: string, other: string, third: string, explanation: string];

function unit(number: number, title: string, cards: Card[], pattern: Pattern, examples = [0, 1]) {
  const stage = number <= 15 ? 1 : number <= 39 ? 2 : 3;
  const id = `s${stage}-l${String(number).padStart(2, "0")}`;
  const [question, correct, other, third, rule] = pattern;
  const options = [other, third];
  const answer = number % 3;
  options.splice(answer, 0, correct);
  const entries = cards.map(([jp, romaji, en, note, alternatives = []], index): Item => ({
    stage, lesson: number, id: `${id}-p${String(index + 1).padStart(2, "0")}`,
    type: stage === 1 ? "phrase" : stage === 2 ? "reading" : "writing",
    jp, romaji, en, note, kanji: null, accept: [jp, ...alternatives], reviewed: false,
    hint: stage === 1 ? `Start with ${romaji.split(" ")[0].slice(0, 3)}` : note,
  }));
  foundationLessons.push({
    number, title, stage, id,
    pattern: {
      title, examples: examples.map(i => entries[i]), question, options, answer, rule,
      hint: "Compare the two examples aloud, one beat at a time.", reviewed: false,
    },
  });
  foundationItems.push(...entries);
}

unit(6, "Numbers 1–10", [
  ["いち", "ichi", "One", "Give the two sounds equal time.", ["一"]],
  ["に", "ni", "Two", "Keep the vowel short.", ["二"]],
  ["さん", "san", "Three", "Let the final ん take its own beat.", ["三"]],
  ["よん", "yon", "Four", "You may also hear shi.", ["四", "し"]],
  ["ご", "go", "Five", "Keep the o short and steady.", ["五"]],
  ["ろく", "roku", "Six", "Touch your tongue lightly behind your teeth.", ["六"]],
  ["なな", "nana", "Seven", "You may also hear shichi.", ["七", "しち"]],
  ["はち", "hachi", "Eight", "End with the sound in chi.", ["八"]],
  ["きゅう", "kyuu", "Nine", "Hold the last vowel for a second beat.", ["九", "く"]],
  ["じゅう", "juu", "Ten", "Blend ju, then hold the vowel.", ["十"]],
], ["How would you say 11?", "juu ichi", "ichi juu", "juu juu", "Say ten followed by the extra units. Twelve is juu ni."], [9, 0]);

unit(7, "Bigger numbers", [
  ["ひゃく", "hyaku", "100", "Blend hya into a single beat.", ["百"]],
  ["さんびゃく", "sanbyaku", "300", "The h changes to b after san.", ["三百"]],
  ["ろっぴゃく", "roppyaku", "600", "Pause before the p.", ["六百"]],
  ["はっぴゃく", "happyaku", "800", "Hold the p for an extra beat.", ["八百"]],
  ["せん", "sen", "1,000", "End with a full beat for ん.", ["千"]],
  ["いちまん", "ichi man", "10,000", "Count groups of ten thousand with man.", ["一万"]],
], ["Which part changes in sanbyaku?", "h becomes b", "ku becomes gu", "san becomes shi", "Most hundreds use hyaku. Remember sanbyaku, roppyaku and happyaku. Two groups of ten thousand make ni man."]);

unit(8, "Shopping", [
  ["いくらですか", "ikura desu ka", "How much is it?", "Point and wait for a price in yen.", ["幾らですか"]],
  ["これをください", "kore o kudasai", "This one, please", "Point to the item close to you.", ["これを下さい"]],
  ["ちょっとたかいです", "chotto takai desu", "It’s a little expensive", "Soften a comment with chotto.", ["ちょっと高いです"]],
  ["カードでいいですか", "kaado de ii desu ka", "Is paying by card OK?", "Stretch the first vowel in kaado."],
], ["Which ending asks someone to give you an item?", "o kudasai", "desu ka", "takai desu", "Put the item before をください. Say を as o. Try asking for water with mizu o kudasai."]);

unit(9, "Eating out", [
  ["メニューをください", "menyuu o kudasai", "A menu, please", "Stretch the last vowel in menyuu."],
  ["みずをください", "mizu o kudasai", "Water, please", "Replace the thing you want before を.", ["水をください"]],
  ["おいしいです", "oishii desu", "It’s delicious", "Hold the final ii.", ["美味しいです"]],
  ["おかいけいおねがいします", "okaikei onegaishimasu", "The bill, please", "Use this when you are ready to pay.", ["お会計お願いします"]],
], ["Where does the item you want go?", "Before を", "After ください", "After です", "Keep をください and swap the noun. Try asking for coffee with koohii o kudasai."]);

unit(10, "Meals at home", [
  ["いただきます", "itadakimasu", "Before eating", "Say this just as you start a meal."],
  ["ごちそうさまでした", "gochisousama deshita", "Thank you for the meal", "Use this when you finish eating."],
  ["いってきます", "itte kimasu", "I’m heading out", "Say this to someone staying at home.", ["行ってきます"]],
  ["ただいま", "tadaima", "I’m home", "Call this out as you return."],
], ["Which phrase closes a meal?", "gochisousama deshita", "itadakimasu", "tadaima", "Use these as complete greetings. Practise the pair for meals, then the pair for leaving and returning."]);

unit(11, "Where is it?", [
  ["トイレはどこですか", "toire wa doko desu ka", "Where is the restroom?", "Start with the place you need."],
  ["えきはどこですか", "eki wa doko desu ka", "Where is the station?", "Use wa after eki.", ["駅はどこですか"]],
  ["ここです", "koko desu", "It’s here", "Point near yourself."],
  ["あそこです", "asoko desu", "It’s over there", "Point away from both people."],
], ["What asks where something is?", "doko desu ka", "koko desu", "nan desu ka", "Name the place, then add wa doko desu ka. Listen for koko nearby or asoko farther away."]);

unit(12, "Time", [
  ["いまなんじですか", "ima nanji desu ka", "What time is it now?", "Use nanji to ask about the hour.", ["今何時ですか"]],
  ["しちじです", "shichiji desu", "It’s seven o’clock", "Use shichi before ji.", ["七時です"]],
  ["くじはんです", "kuji han desu", "It’s half past nine", "Use ku before ji.", ["九時半です"]],
  ["よじです", "yoji desu", "It’s four o’clock", "Shorten yon to yo before ji.", ["四時です"]],
  ["きょう", "kyou", "Today", "Stretch the o sound.", ["今日"]],
  ["あした", "ashita", "Tomorrow", "Try adding a time after this word.", ["明日"]],
], ["What does han add after ji?", "Half an hour", "A day", "A question", "Use ji for the hour and han for thirty minutes past. Remember yoji, shichiji and kuji."], [1, 2]);

unit(13, "Likes", [
  ["アニメがすきです", "anime ga suki desu", "I like anime", "Name the interest before ga.", ["アニメが好きです"]],
  ["なにがすきですか", "nani ga suki desu ka", "What do you like?", "Use nani to ask about a thing.", ["何が好きですか"]],
  ["あまりすきじゃないです", "amari suki ja nai desu", "I don’t like it much", "Amari softens a negative reply.", ["あまり好きじゃないです"]],
], ["Which particle goes before suki?", "ga", "o", "de", "Say the thing you like, then ga suki desu. Try ongaku for music."]);

unit(14, "Daily life", [
  ["がくせいです", "gakusei desu", "I’m a student", "Use this to describe your role.", ["学生です"]],
  ["にほんごをべんきょうしています", "nihongo o benkyou shite imasu", "I’m studying Japanese", "Pause briefly after nihongo o.", ["日本語を勉強しています"]],
  ["すこしはなせます", "sukoshi hanasemasu", "I can speak a little", "Use sukoshi to describe a small amount.", ["少し話せます"]],
], ["Which part describes an ongoing activity?", "shite imasu", "gakusei", "sukoshi", "Use benkyou shite imasu for ongoing study. Put what you study before を."]);

unit(15, "Put it together", [
  ["はじめまして", "hajimemashite", "Nice to meet you", "Open your introduction with this greeting."],
  ["フィリピンからきました", "firipin kara kimashita", "I’m from the Philippines", "Give your origin after your name.", ["フィリピンから来ました"]],
  ["おんがくがすきです", "ongaku ga suki desu", "I like music", "Share an interest before asking about theirs.", ["音楽が好きです"]],
  ["よろしくおねがいします", "yoroshiku onegaishimasu", "Pleased to meet you (closing)", "Use this to finish your introduction.", ["よろしくお願いします"]],
], ["Which phrase belongs at the start of a first meeting?", "hajimemashite", "tadaima", "gochisousama deshita", "Greet, give your name and origin, then share your studies and a hobby. Close politely and ask a question."], [0, 3]);

// Each row introduces a set of symbols, then uses them in words.
type Word = [jp: string, meaning: string, reading?: string];
function row(number: number, title: string, kana: string, tip: string, words: Word[], contrast: string) {
  const symbols: Card[] = Array.from(kana, jp => {
    const sound = jp === "を" || jp === "ヲ" ? "o" : toRomaji(jp);
    return [jp, sound, `Sound “${sound}”`, tip];
  });
  const vocabulary: Card[] = words.map(([jp, en, reading]) => [jp, reading ?? toRomaji(jp).toLowerCase(), en, tip]);
  const [target, other, third] = [...contrast];
  const example = words.find(([jp]) => jp.includes(target))!;
  unit(number, title, [...symbols, ...vocabulary], [
    `Which symbol appears in the word for “${example[1]}”?`, target, other, third, tip,
  ], [symbols.length, symbols.length + 1]);
}

row(16, "Five vowels", "あいうえお", "Read left to right. Give each vowel one steady beat. Look for two separate strokes in い.", [
  ["あお", "blue"], ["いえ", "house"], ["うえ", "above"],
], "いえう");
row(17, "The K row", "かきくけこ", "Add k to each vowel. The open angle く points left and こ has two separate curves.", [
  ["かお", "face"], ["ここ", "here"], ["きく", "to listen"],
], "くけか");
row(18, "The S row", "さしすせそ", "Say shi for し. Count the bars across the top. Look for one in さ and two in き.", [
  ["さけ", "salmon"], ["すし", "sushi"], ["そこ", "there"],
], "さきち");
row(19, "The T row", "たちつてと", "Listen for chi and tsu. The bottom of ち curves to the right, while さ curls back to the left.", [
  ["ちかてつ", "subway"], ["くつ", "shoes"], ["した", "below"],
], "ちきさ");
row(20, "The N row", "なにぬねの", "Follow the last curl in ぬ. The character め has no little loop there.", [
  ["いぬ", "dog"], ["ねこ", "cat"], ["なつ", "summer"],
], "ぬめね");
row(21, "The H row", "はひふへほ", "Spot two bars on the right in ほ and one in は. Say fu softly with both lips. As particles, は sounds like wa and へ like e.", [
  ["はな", "flower"], ["ほし", "star"], ["ふね", "boat"],
], "ほはけ");
row(22, "The M row", "まみむめも", "Look at the finish. め sweeps out, while ぬ ends with a loop.", [
  ["あめ", "rain"], ["みみ", "ear"], ["くも", "cloud"],
], "めぬの");
row(23, "The Y row", "やゆよ", "Only three full-size Y symbols are in everyday use. Look for the crossing stroke in ゆ.", [
  ["やま", "mountain"], ["ゆき", "snow"], ["よこ", "side"],
], "ゆよや");
row(24, "The R row", "らりるれろ", "Tap your tongue lightly. Look for a loop at the bottom of る. Leave it open for ろ.", [
  ["さる", "monkey"], ["いろ", "color"], ["とり", "bird"],
], "るろそ");
row(25, "Wa, the object marker and n", "わをん", "ね ends in a loop, れ trails out and わ curves back. Give ん a beat. Say を as o, は as wa and へ as e when they mark a phrase.", [
  ["わたし", "I / me"], ["ほん", "book"], ["ほんをよむ", "read a book", "hon o yomu"],
  ["わたしは", "as for me", "watashi wa"], ["えきへ", "to the station", "eki e"],
], "われね");
row(26, "Dots and circles", "がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ", "Two short marks change K to G, S to Z, T to D and H to B. A circle makes H into P. じ and ぢ sound alike, as do ず and づ.", [
  ["かぎ", "key"], ["えんぴつ", "pencil"], ["みず", "water"], ["かばん", "bag"],
], "ぴひび");
row(27, "Small っ", "", "Pause for one beat before the next consonant. A full-size つ has a vowel of its own.", [
  ["きて", "come here"], ["きって", "postage stamp"], ["がっこう", "school"], ["ざっし", "magazine"],
], "っつし");
row(28, "Blended sounds", "", "Small ゃ, ゅ and ょ blend with the previous symbol in one beat. Compare きや (two) with きゃ (one).", [
  ["きゃく", "guest"], ["しゅみ", "hobby"], ["きょう", "today"], ["おちゃ", "tea"],
], "ゅゆょ");
row(29, "Long vowels", "", "Hold a long vowel for two beats. In many words おう sounds like a long o and えい like a long e.", [
  ["おばさん", "aunt"], ["おばあさん", "grandmother"], ["おじさん", "uncle"], ["おじいさん", "grandfather"], ["せんせい", "teacher"],
], "あおい");

row(30, "Katakana vowels and K", "アイウエオカキクケコ", "Katakana often marks borrowed words. Compare the single corner of コ with the two crossing lines in キ.", [
  ["ココア", "cocoa"], ["カキ", "oyster"], ["イカ", "squid"],
], "コエキ");
row(31, "Katakana S and T", "サシスセソタチツテト", "The short strokes in シ sit down the left side. In ツ they sit across the top.", [
  ["スシ", "sushi"], ["テスト", "test"], ["アイス", "ice cream"], ["ツキ", "luck"],
], "シツソ");
row(32, "Katakana N and H", "ナニヌネノハヒフヘホ", "ニ has two horizontal lines. Add the crossing stroke to フ to make ヌ.", [
  ["ナイフ", "knife"], ["テニス", "tennis"], ["ホテル", "hotel"], ["ハチ", "bee"],
], "フヌノ");
row(33, "Katakana M and Y", "マミムメモヤユヨ", "The three strokes of ミ slope gently. ヨ has a straight right edge.", [
  ["メモ", "memo"], ["タイヤ", "tire"], ["ハム", "ham"],
], "メムマ");
row(34, "Katakana R, W and N", "ラリルレロワヲン", "The long stroke rises from the left in ン and falls from the top in ソ. ヲ is rare and sounds like o.", [
  ["レストラン", "restaurant"], ["ソフト", "software"], ["ワイン", "wine"],
], "ンソシ");
row(35, "Marked katakana", "ガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ", "Look at the upper right. Two ticks make バ and a small circle makes パ.", [
  ["バス", "bus"], ["ピザ", "pizza"], ["ドア", "door"], ["パン", "bread"],
], "ピビヒ");
row(36, "Small ッ", "", "The small ッ holds the next consonant for a beat. Check the size before you read.", [
  ["バッグ", "bag"], ["カップ", "cup"], ["ベッド", "bed"], ["チケット", "ticket"],
], "ッツシ");
row(37, "Katakana blends", "", "Read シ with small ャ as sha and チ with small ョ as cho. Small vowels also form blends such as ファ.", [
  ["シャツ", "shirt"], ["チョコ", "chocolate"], ["ジャム", "jam"], ["ファン", "fan", "fan"],
], "ョヨャ");
row(38, "The long mark ー", "", "Hold the vowel just before each line for one more beat. Tap four beats for コーヒー.", [
  ["コーヒー", "coffee"], ["ケーキ", "cake"], ["チーズ", "cheese"], ["ジュース", "juice"],
], "ーイッ");
row(39, "At the café", "", "Read the entire menu aloud first. Listen for the longer vowels and check small kana before placing your order.", [
  ["トースト", "toast"], ["カフェラテ", "café latte", "kaferate"], ["サンドイッチ", "sandwich"], ["ミルク", "milk"], ["レモンティー", "lemon tea", "remontii"],
], "ィイェ");

row(40, "Write hiragana · vowels to S", "あいうえおかきくけこさしすせそ", "Follow the numbered strokes. Leave room below the bars of き and さ for the final curve.", [
  ["あさ", "morning"], ["いけ", "pond"],
], "さきち");
row(41, "Write hiragana · T to H", "たちつてとなにぬねのはひふへほ", "Keep the loop of ぬ small. Check the height of the bars in は and ほ.", [
  ["はな", "flower"], ["ほし", "star"],
], "はほけ");
row(42, "Write hiragana · M to N", "まみむめもやゆよらりるれろわをん", "Keep ろ open and give る a loop. For ん, change direction before you reach the baseline.", [
  ["よる", "night"], ["やま", "mountain"],
], "るろれ");
row(43, "Write hiragana words", "", "Use a full square per symbol. Place small kana low in their squares and keep dots clear of the base.", [
  ["かぎ", "key"], ["きって", "postage stamp"], ["きょう", "today"], ["おばあさん", "grandmother"], ["えんぴつ", "pencil"],
], "ぎきさ");
row(44, "Write katakana · vowels to S", "アイウエオカキクケコサシスセソ", "Let the last stroke of シ rise from the lower left. Keep the angles sharp.", [
  ["スシ", "sushi"], ["ココア", "cocoa"],
], "シツソ");
row(45, "Write katakana · T to H", "タチツテトナニヌネノハヒフヘホ", "Start the long stroke of ツ near the top right and sweep down. Compare it with シ.", [
  ["ナイフ", "knife"], ["ツナ", "tuna"],
], "ツシソ");
row(46, "Write katakana · M to N", "マミムメモヤユヨラリルレロワヲン", "Start the long stroke of ン low on the left. For ソ start high on the right.", [
  ["メロン", "melon"], ["ミルク", "milk"],
], "ンソシ");
row(47, "Write five loanwords", "", "Use one square for ー. Make small kana clearly smaller than their neighbors.", [
  ["ケーキ", "cake"], ["シャツ", "shirt"], ["バッグ", "bag"], ["ジュース", "juice"], ["チョコ", "chocolate"],
], "ッツシ");
row(48, "Type hiragana", "", "Use your Japanese keyboard or the built-in converter. Double the consonant for っ, type kya for きゃ and use n' before a vowel for ん.", [
  ["ほん", "book"], ["きって", "postage stamp"], ["きゃく", "guest"], ["しゅみ", "hobby"], ["てんいん", "shop assistant", "ten'in"],
], "っつて");
row(49, "Switch scripts", "", "Choose a script before converting. In katakana use a hyphen for ー. Read back the result and fix any wrong character.", [
  ["ねこ", "cat"], ["ネクタイ", "necktie"], ["おちゃ", "tea"], ["カード", "card", "ka-do"], ["コップ", "drinking glass"],
], "カかガ");
row(50, "Your name in katakana", "", "Write the sounds of a name. Use ー for a held vowel and small kana for blends. Each person can choose their own spelling.", [
  ["マリア", "Maria"], ["アンナ", "Anna"], ["ジョン", "John"], ["ミカ", "Mika"], ["ルイ", "Rui"],
], "ンソシ");
