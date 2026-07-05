// Otomatik oluşturuldu — ilk açılış / çevrimdışı yedek veri.
// Güncel veri Google Sheets'ten senkronize edilir (Ayarlar > Google Sheet).
const KK_DEFAULT_SHEET_ID = "18JxJJcoR39LMvDuGAN3omov-R-iq8hqxNN-34EzfY0U";
const KK_BUNDLED_WORDS = [
 {
  "kanji": "先生",
  "reading": "sensei",
  "meaning": "teacher"
 },
 {
  "kanji": "先月",
  "reading": "sengetsu",
  "meaning": "last month"
 },
 {
  "kanji": "お先に失礼します",
  "reading": "osakini shitsureishimasu",
  "meaning": "Sorry, but I'll be leaving now"
 },
 {
  "kanji": "学生",
  "reading": "gakusei",
  "meaning": "student"
 },
 {
  "kanji": "生活",
  "reading": "seikatsu",
  "meaning": "life"
 },
 {
  "kanji": "誕生日",
  "reading": "tanjōbi",
  "meaning": "birthday"
 },
 {
  "kanji": "生徒",
  "reading": "seito",
  "meaning": "student, pupil"
 },
 {
  "kanji": "学校",
  "reading": "gakkō",
  "meaning": "school"
 },
 {
  "kanji": "日本人",
  "reading": "nihonjin",
  "meaning": "Japanese person"
 },
 {
  "kanji": "外国人",
  "reading": "gaikokujin",
  "meaning": "foreigner"
 },
 {
  "kanji": "〜人",
  "reading": "~nin",
  "meaning": "counter for people"
 },
 {
  "kanji": "大人",
  "reading": "otona",
  "meaning": "adult"
 },
 {
  "kanji": "外国",
  "reading": "gaikoku",
  "meaning": "foreign country"
 },
 {
  "kanji": "男の人",
  "reading": "otoko no hito",
  "meaning": "man"
 },
 {
  "kanji": "男の子",
  "reading": "otoko no ko",
  "meaning": "boy"
 },
 {
  "kanji": "女の人",
  "reading": "onna no hito",
  "meaning": "women"
 },
 {
  "kanji": "かの女",
  "reading": "ka no jō",
  "meaning": "she, girlfriend"
 },
 {
  "kanji": "女の子",
  "reading": "onna no ko",
  "meaning": "girl"
 },
 {
  "kanji": "子ども",
  "reading": "kodomo",
  "meaning": "child, children"
 },
 {
  "kanji": "友だち",
  "reading": "tomodachi",
  "meaning": "friend"
 },
 {
  "kanji": "お父さん",
  "reading": "otō-san",
  "meaning": "father (standard)"
 },
 {
  "kanji": "父上",
  "reading": "chichiue",
  "meaning": "father (the most formal)"
 },
 {
  "kanji": "お母さん",
  "reading": "okaa-san",
  "meaning": "mother (standard)"
 },
 {
  "kanji": "有名な",
  "reading": "yūmeina",
  "meaning": "famous"
 },
 {
  "kanji": "名前",
  "reading": "namae",
  "meaning": "name"
 },
 {
  "kanji": "えい語",
  "reading": "eigo",
  "meaning": "english"
 },
 {
  "kanji": "〜ほん",
  "reading": "~hon",
  "meaning": "counter for thin and long things"
 },
 {
  "kanji": "何時",
  "reading": "nanji",
  "meaning": "what time"
 },
 {
  "kanji": "何時間",
  "reading": "nanjikan",
  "meaning": "how many hours"
 },
 {
  "kanji": "何事語",
  "reading": "nani go",
  "meaning": "what language"
 },
 {
  "kanji": "九時",
  "reading": "kuji",
  "meaning": "9 o'clock"
 },
 {
  "kanji": "四時間",
  "reading": "yojikan",
  "meaning": "4 hours"
 },
 {
  "kanji": "時計",
  "reading": "tokei",
  "meaning": "watch, clock"
 },
 {
  "kanji": "五分",
  "reading": "gofun",
  "meaning": "5 minutes"
 },
 {
  "kanji": "三十分",
  "reading": "sanjūfun",
  "meaning": "30 minutes"
 },
 {
  "kanji": "半分",
  "reading": "hanbun",
  "meaning": "half"
 },
 {
  "kanji": "時間",
  "reading": "jikan",
  "meaning": "time"
 },
 {
  "kanji": "一週間",
  "reading": "ichishūkan",
  "meaning": "one week"
 },
 {
  "kanji": "AとBの間",
  "reading": "A to B no aida",
  "meaning": "between A and B"
 },
 {
  "kanji": "この間",
  "reading": "konoaida",
  "meaning": "the other day"
 },
 {
  "kanji": "間に合う",
  "reading": "maniou",
  "meaning": "be in time"
 },
 {
  "kanji": "七時半",
  "reading": "shichi jihan",
  "meaning": "seven-thirty"
 },
 {
  "kanji": "一時間半",
  "reading": "ichijikanhan",
  "meaning": "one hour and a half"
 },
 {
  "kanji": "午後",
  "reading": "gogo",
  "meaning": "afternoon"
 },
 {
  "kanji": "午前",
  "reading": "gozen",
  "meaning": "morning"
 },
 {
  "kanji": "前",
  "reading": "mae",
  "meaning": "front"
 },
 {
  "kanji": "名前",
  "reading": "namae",
  "meaning": "name"
 },
 {
  "kanji": "後で",
  "reading": "atode",
  "meaning": "after, later"
 },
 {
  "kanji": "後ろ",
  "reading": "ushiro",
  "meaning": "back, behind"
 },
 {
  "kanji": "今月",
  "reading": "kongetsu",
  "meaning": "this month"
 },
 {
  "kanji": "今",
  "reading": "ima",
  "meaning": "now"
 },
 {
  "kanji": "今日",
  "reading": "kyō",
  "meaning": "today"
 },
 {
  "kanji": "今朝",
  "reading": "kesa",
  "meaning": "this morning"
 },
 {
  "kanji": "先週",
  "reading": "senshū",
  "meaning": "last week"
 },
 {
  "kanji": "来週",
  "reading": "raishū",
  "meaning": "next week"
 },
 {
  "kanji": "一年",
  "reading": "ichi nen",
  "meaning": "one year"
 },
 {
  "kanji": "去年",
  "reading": "kyonen",
  "meaning": "last year"
 },
 {
  "kanji": "今年",
  "reading": "kotoshi",
  "meaning": "this year"
 },
 {
  "kanji": "来年",
  "reading": "rainen",
  "meaning": "next year"
 },
 {
  "kanji": "半年",
  "reading": "hantoshi",
  "meaning": "half a year"
 },
 {
  "kanji": "毎年",
  "reading": "mainen",
  "meaning": "every year"
 },
 {
  "kanji": "毎月",
  "reading": "maitsuki",
  "meaning": "every month"
 },
 {
  "kanji": "毎日",
  "reading": "mainichi",
  "meaning": "every day"
 },
 {
  "kanji": "少し",
  "reading": "sukoshi",
  "meaning": "a little"
 },
 {
  "kanji": "少ない",
  "reading": "sukunai",
  "meaning": "few, a little"
 },
 {
  "kanji": "小学校",
  "reading": "shōgakkō",
  "meaning": "elementary school"
 },
 {
  "kanji": "大変な",
  "reading": "taihenna",
  "meaning": "terrible"
 },
 {
  "kanji": "大切な",
  "reading": "taisetsuna",
  "meaning": "precious, important"
 },
 {
  "kanji": "安全な",
  "reading": "anzenna",
  "meaning": "safe"
 },
 {
  "kanji": "安心する",
  "reading": "anshinsuru",
  "meaning": "feel relieved"
 },
 {
  "kanji": "高校",
  "reading": "kōkō",
  "meaning": "high school"
 },
 {
  "kanji": "新聞",
  "reading": "shinbun",
  "meaning": "newspaper"
 },
 {
  "kanji": "社長",
  "reading": "shachō",
  "meaning": "president"
 },
 {
  "kanji": "みじかい",
  "reading": "mijikai",
  "meaning": "short"
 },
 {
  "kanji": "会社",
  "reading": "kaisha",
  "meaning": "company"
 },
 {
  "kanji": "社員",
  "reading": "shain",
  "meaning": "employee"
 },
 {
  "kanji": "中学校",
  "reading": "chūgakkō",
  "meaning": "junior high school"
 },
 {
  "kanji": "一日中",
  "reading": "ichi nichi jū",
  "meaning": "all day"
 },
 {
  "kanji": "聞こえる",
  "reading": "kikoeru",
  "meaning": "hear"
 },
 {
  "kanji": "出る",
  "reading": "deru",
  "meaning": "get out, leave"
 },
 {
  "kanji": "出す",
  "reading": "desu",
  "meaning": "put out, send out"
 },
 {
  "kanji": "入口",
  "reading": "iriguchi",
  "meaning": "entrance"
 },
 {
  "kanji": "入れる",
  "reading": "ireru",
  "meaning": "put into"
 },
 {
  "kanji": "東京",
  "reading": "tōkyo",
  "meaning": "Tokyo"
 },
 {
  "kanji": "北海道",
  "reading": "hokkaidō",
  "meaning": "Hokkaido"
 },
 {
  "kanji": "上手な",
  "reading": "jōzuna",
  "meaning": "skillfull, good at"
 },
 {
  "kanji": "上着",
  "reading": "uwagi",
  "meaning": "jacket"
 },
 {
  "kanji": "地下鉄",
  "reading": "chikatetsu",
  "meaning": "subway"
 },
 {
  "kanji": "下手な",
  "reading": "hetana",
  "meaning": "unskillfull, not good at"
 },
 {
  "kanji": "休む",
  "reading": "yasumu",
  "meaning": "take a time off, rest"
 },
 {
  "kanji": "休み",
  "reading": "yasumi",
  "meaning": "day off"
 },
 {
  "kanji": "昼休み",
  "reading": "hiruyasumi",
  "meaning": "lunch break"
 },
 {
  "kanji": "見学",
  "reading": "kengaku",
  "meaning": "field trip"
 },
 {
  "kanji": "見物",
  "reading": "kenbutsu",
  "meaning": "sight seeing"
 },
 {
  "kanji": "見える",
  "reading": "mieru",
  "meaning": "be visible"
 },
 {
  "kanji": "見る",
  "reading": "miru",
  "meaning": "see, look"
 },
 {
  "kanji": "見せる",
  "reading": "miseru",
  "meaning": "to show"
 },
 {
  "kanji": "言う",
  "reading": "iu",
  "meaning": "to say"
 },
 {
  "kanji": "言葉",
  "reading": "kotoba",
  "meaning": "word"
 },
 {
  "kanji": "銀行",
  "reading": "ginkō",
  "meaning": "bank"
 },
 {
  "kanji": "旅行",
  "reading": "ryokō",
  "meaning": "trip"
 },
 {
  "kanji": "行く",
  "reading": "iku",
  "meaning": "to go"
 },
 {
  "kanji": "辞書",
  "reading": "jisho",
  "meaning": "dictionary"
 },
 {
  "kanji": "書く",
  "reading": "kaku",
  "meaning": "to write"
 },
 {
  "kanji": "読む",
  "reading": "yomu",
  "meaning": "to read"
 },
 {
  "kanji": "買う",
  "reading": "kau",
  "meaning": "to buy"
 },
 {
  "kanji": "買いもの",
  "reading": "kaimono",
  "meaning": "shopping"
 },
 {
  "kanji": "来る",
  "reading": "kuru",
  "meaning": "to come"
 },
 {
  "kanji": "立つ",
  "reading": "tatsu",
  "meaning": "to stand"
 },
 {
  "kanji": "食事",
  "reading": "shokuji",
  "meaning": "meal"
 },
 {
  "kanji": "食堂",
  "reading": "shokudō",
  "meaning": "cafeteria"
 },
 {
  "kanji": "食料品",
  "reading": "shokuryōhin",
  "meaning": "groceries"
 },
 {
  "kanji": "食べる",
  "reading": "taberu",
  "meaning": "to eat"
 },
 {
  "kanji": "食べもの",
  "reading": "tabemono",
  "meaning": "food (noun)"
 },
 {
  "kanji": "飲む",
  "reading": "nomu",
  "meaning": "to drink"
 },
 {
  "kanji": "飲みもの",
  "reading": "nomimono",
  "meaning": "drink (noun)"
 },
 {
  "kanji": "電車",
  "reading": "densha",
  "meaning": "train"
 },
 {
  "kanji": "電気",
  "reading": "denki",
  "meaning": "electricty"
 },
 {
  "kanji": "電話",
  "reading": "denwa",
  "meaning": "telephone"
 },
 {
  "kanji": "会話",
  "reading": "kaiwa",
  "meaning": "conversation"
 },
 {
  "kanji": "話す",
  "reading": "hanasu",
  "meaning": "to talk"
 },
 {
  "kanji": "話",
  "reading": "hanashi",
  "meaning": "talk, discussion"
 },
 {
  "kanji": "花びん",
  "reading": "kabin",
  "meaning": "flower vase"
 },
 {
  "kanji": "花火",
  "reading": "hanabi",
  "meaning": "firework"
 },
 {
  "kanji": "天気",
  "reading": "tenki",
  "meaning": "weather"
 },
 {
  "kanji": "病気",
  "reading": "byōki",
  "meaning": "illness, disease"
 },
 {
  "kanji": "元気",
  "reading": "genki",
  "meaning": "healthy"
 },
 {
  "kanji": "耳",
  "reading": "mimi",
  "meaning": "ear"
 },
 {
  "kanji": "て",
  "reading": "te",
  "meaning": "hand"
 },
 {
  "kanji": "お手洗い",
  "reading": "otearai",
  "meaning": "bathroom, toilet"
 },
 {
  "kanji": "足",
  "reading": "ashi",
  "meaning": "leg, foot"
 },
 {
  "kanji": "足りる",
  "reading": "tariru",
  "meaning": "be enough, be sufficient"
 },
 {
  "kanji": "足す",
  "reading": "tasu",
  "meaning": "add"
 },
 {
  "kanji": "目",
  "reading": "me",
  "meaning": "eye"
 },
 {
  "kanji": "一つ目,二つ目,三つ目,..",
  "reading": "hitotsume, futatsume, mittsume,..",
  "meaning": "first, second, third,.."
 },
 {
  "kanji": "力持ち",
  "reading": "chikaramochi",
  "meaning": "powerful person"
 },
 {
  "kanji": "牛肉",
  "reading": "gyūniku",
  "meaning": "beef"
 },
 {
  "kanji": "牛乳",
  "reading": "gyūnyū",
  "meaning": "milk"
 },
 {
  "kanji": "魚や",
  "reading": "sakanaya",
  "meaning": "fish shop"
 },
 {
  "kanji": "喫茶店",
  "reading": "kissaten",
  "meaning": "tea (and coffe) shop"
 },
 {
  "kanji": "店",
  "reading": "mise",
  "meaning": "shop"
 },
 {
  "kanji": "道",
  "reading": "michi",
  "meaning": "road"
 },
 {
  "kanji": "門",
  "reading": "mon",
  "meaning": "gate"
 },
 {
  "kanji": "専門",
  "reading": "senmon",
  "meaning": "special field"
 },
 {
  "kanji": "雨",
  "reading": "ame",
  "meaning": "rain"
 },
 {
  "kanji": "空気",
  "reading": "kūki",
  "meaning": "air"
 },
 {
  "kanji": "空港",
  "reading": "kūkō",
  "meaning": "airport"
 },
 {
  "kanji": "空",
  "reading": "sora",
  "meaning": "sky"
 },
 {
  "kanji": "白",
  "reading": "shiro",
  "meaning": "white (noun)"
 },
 {
  "kanji": "白い",
  "reading": "shiroi",
  "meaning": "white (adjective)"
 }
];
