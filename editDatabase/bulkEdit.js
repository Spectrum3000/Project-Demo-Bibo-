const fs = require('node:fs');
const path = require('node:path');
const { cert, getApps, initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const localized = (en, fil) => ({ en, fil });

function question(promptEn, promptFil, keywordsEn, keywordsFil) {
  const answerKeywords = { en: keywordsEn, fil: keywordsFil };
  return {
    prompt: localized(promptEn, promptFil),
    answerKeywords,
    relevanceKeywords: {
      en: [...keywordsEn],
      fil: [...keywordsFil],
    },
  };
}

const rounds = [
  {
    variant: 1,
    difficulty: 1,
    level: 'pre-a1',
    passages: [
      {
        title: localized("Maya's Blue Kite", 'Ang Asul na Saranggola ni Maya'),
        passage: localized(
          'Maya has a blue kite. She goes to the park with her brother. The wind lifts the kite. Maya holds the string while her brother runs.',
          'May asul na saranggola si Maya. Pumunta siya sa parke kasama ang kapatid niya. Itinaas ng hangin ang saranggola. Hinawakan ni Maya ang pisi habang tumatakbo ang kapatid niya.',
        ),
      },
      {
        title: localized("Piko's Little Plant", 'Maliit na Halaman ni Piko'),
        passage: localized(
          'Piko plants a bean seed in a small pot. He puts the pot by a sunny window. Every morning, he gives the seed water. Soon, a green shoot appears.',
          'Nagtanim si Piko ng buto ng monggo sa maliit na paso. Inilagay niya ang paso sa tabi ng maaraw na bintana. Tuwing umaga, dinidiligan niya ang buto. Di nagtagal, may sumibol na berdeng usbong.',
        ),
      },
      {
        title: localized('A Warm Lunch', 'Mainit na Baon'),
        passage: localized(
          'Nena puts rice and a mango in a lunch box. She takes it to her father at work. He smiles and shares the mango with Nena.',
          'Naglagay si Nena ng kanin at mangga sa kahon ng baon. Dinala niya ito sa tatay niya sa trabaho. Ngumiti ang tatay niya at pinagsaluhan nila ang mangga.',
        ),
      },
    ],
    questions: [
      question('What color is Maya’s kite?', 'Anong kulay ng saranggola ni Maya?', ['blue'], ['asul']),
      question('Where does Maya fly the kite?', 'Saan pinapalipad ni Maya ang saranggola?', ['park'], ['parke']),
      question('Who goes to the park with Maya?', 'Sino ang sumama kay Maya sa parke?', ['brother'], ['kapatid']),
      question('What does Piko plant?', 'Ano ang itinanim ni Piko?', ['bean'], ['monggo']),
      question('When does Piko water the seed?', 'Kailan dinidiligan ni Piko ang buto?', ['morning'], ['umaga']),
      question('What fruit does Nena bring?', 'Anong prutas ang dala ni Nena?', ['mango'], ['mangga']),
      question('Who receives the lunch at work?', 'Sino ang tumanggap ng baon sa trabaho?', ['father'], ['tatay']),
    ],
  },
  {
    variant: 2,
    difficulty: 1,
    level: 'pre-a1',
    passages: [
      {
        title: localized('Ben and the Yellow Duck', 'Si Ben at ang Dilaw na Bibe'),
        passage: localized(
          'Ben and Ana visit a pond. They see a small yellow duck. It swims near the reeds. Ben waves while Ana takes a photo.',
          'Pumunta sina Ben at Ana sa lawa. Nakakita sila ng maliit na dilaw na bibe. Lumangoy ito malapit sa mga tambo. Kumaway si Ben habang kumukuha ng litrato si Ana.',
        ),
      },
      {
        title: localized("Lio's Green Cup", 'Ang Berdeng Tasa ni Lio'),
        passage: localized(
          'Lio has a green cup. He drinks water after playing. He washes the cup and puts it on the table.',
          'May berdeng tasa si Lio. Umiinom siya ng tubig pagkatapos maglaro. Hinuhugasan niya ang tasa at inilalagay sa mesa.',
        ),
      },
      {
        title: localized('The Little Dog', 'Ang Maliit na Aso'),
        passage: localized(
          'A little dog sits by the gate. Rafi gives it a bowl of water. The dog wags its tail and follows Rafi home.',
          'Umupo ang isang maliit na aso sa tabi ng tarangkahan. Binigyan ito ni Rafi ng isang mangkok ng tubig. Ikinawag ng aso ang buntot nito at sumunod kay Rafi pauwi.',
        ),
      },
    ],
    questions: [
      question('What animal do Ben and Ana see?', 'Anong hayop ang nakita nina Ben at Ana?', ['duck'], ['bibe']),
      question('What color is the duck?', 'Anong kulay ng bibe?', ['yellow'], ['dilaw']),
      question('Where does the duck swim?', 'Saan lumalangoy ang bibe?', ['reeds'], ['tambo']),
      question('What color is Lio’s cup?', 'Anong kulay ng tasa ni Lio?', ['green'], ['berde']),
      question('What does Lio drink?', 'Ano ang iniinom ni Lio?', ['water'], ['tubig']),
      question('Who gives water to the dog?', 'Sino ang nagbigay ng tubig sa aso?', ['Rafi'], ['Rafi']),
      question('Where does the dog follow Rafi?', 'Saan sumunod ang aso kay Rafi?', ['home'], ['bahay']),
    ],
  },
  {
    variant: 1,
    difficulty: 2,
    level: 'a1',
    passages: [
      {
        title: localized('Mia’s School Garden', 'Hardin ni Mia sa Paaralan'),
        passage: localized(
          'On Monday, Mia’s class planted sunflowers behind the school. They loosened the soil and placed one seed in each small hole. Mia made a paper sign so nobody would step on the garden. The class watered the seeds before going home. A week later, tiny green leaves appeared.',
          'Noong Lunes, nagtanim ng mga sunflower ang klase ni Mia sa likod ng paaralan. Niluwagan nila ang lupa at naglagay ng isang buto sa bawat maliit na hukay. Gumawa si Mia ng karatulang papel para walang makatapak sa hardin. Diniligan ng klase ang mga buto bago umuwi. Makalipas ang isang linggo, sumibol ang maliliit na berdeng dahon.',
        ),
      },
      {
        title: localized('Carlo’s Library Visit', 'Pagpunta ni Carlo sa Aklatan'),
        passage: localized(
          'After school, Carlo went to the library to return two books. He chose a book about whales because he wanted to learn how they communicate. At home, he told his cousin about a whale’s song. His cousin drew a whale while Carlo read another page.',
          'Pagkatapos ng klase, pumunta si Carlo sa aklatan upang magsauli ng dalawang aklat. Pumili siya ng aklat tungkol sa mga balyena dahil gusto niyang malaman kung paano nakikipag-usap ang mga ito. Ikinuwento niya sa pinsan niya ang awit ng balyena. Gumuhit ng balyena ang pinsan niya habang nagbabasa pa si Carlo.',
        ),
      },
      {
        title: localized('The Friday Match', 'Ang Laro ng Biyernes'),
        passage: localized(
          'The school football match was planned for Friday. Heavy rain covered the field, so the coach moved the players to the gym. They practised passing the ball indoors and planned to play outside the next week. Before leaving, Aya collected the cones and put them in the equipment box.',
          'Nakatakda sa Biyernes ang paligsahan sa football ng paaralan. Nabasa nang husto ang palaruan dahil sa ulan, kaya inilipat ng coach ang mga manlalaro sa gym. Nagsanay silang magpasa ng bola sa loob at nagplanong maglaro sa labas sa susunod na linggo. Bago umalis, tinipon ni Aya ang mga cone at inilagay sa kahon ng kagamitan.',
        ),
      },
    ],
    questions: [
      question('What flowers did Mia’s class plant?', 'Anong mga bulaklak ang itinanim ng klase ni Mia?', ['sunflower'], ['sunflower']),
      question('Where is the garden?', 'Nasaan ang hardin?', ['behind', 'school'], ['likod', 'paaralan']),
      question('Why did Mia make a sign?', 'Bakit gumawa ng karatula si Mia?', ['step'], ['matapakan']),
      question('Why did Carlo choose a book about whales?', 'Bakit pumili si Carlo ng aklat tungkol sa mga balyena?', ['communicate'], ['makipag-usap']),
      question('Who drew a whale?', 'Sino ang gumuhit ng balyena?', ['cousin'], ['pinsan']),
      question('Where did the players practise?', 'Saan nagsanay ang mga manlalaro?', ['gym'], ['gym']),
      question('What did Aya collect?', 'Ano ang tinipon ni Aya?', ['cones'], ['cone']),
    ],
  },
  {
    variant: 2,
    difficulty: 2,
    level: 'a1',
    passages: [
      {
        title: localized('Sara at the Bakery', 'Si Sara sa Panaderya'),
        passage: localized(
          'Sara visited the bakery with her grandfather on Saturday. She chose a loaf of bread for breakfast and waited while the baker packed it. The shop was busy, so Sara held the door for an older neighbour. The neighbour thanked her and carried the warm bread home.',
          'Pumunta si Sara sa panaderya kasama ang lolo niya noong Sabado. Pumili siya ng isang tinapay para sa almusal at naghintay habang ibinabalot ito ng panadero. Maraming mamimili kaya ipinagbukas ni Sara ng pinto ang matandang kapitbahay. Nagpasalamat ito at iniuwi ang mainit na tinapay.',
        ),
      },
      {
        title: localized('A Class Trip to the Museum', 'Paglalakbay ng Klase sa Museo'),
        passage: localized(
          'The class took a bus to the town museum. Their guide showed them a fossil shell and explained how it had formed long ago. The pupils wrote notes in small books. Before they left, the guide gave each child a paper map of the museum.',
          'Sumakay ng bus ang klase papunta sa museo ng bayan. Ipinakita ng gabay ang isang fossil na kabibe at ipinaliwanag kung paano ito nabuo noong unang panahon. Nagsulat ng mga tala ang mga mag-aaral sa maliliit na kuwaderno. Bago sila umalis, binigyan ng gabay ang bawat bata ng mapa ng museo.',
        ),
      },
      {
        title: localized('The Puppy at the Bus Stop', 'Ang Tuta sa Hintuan ng Bus'),
        passage: localized(
          'On the way to school, Jun heard a soft bark near the bus stop. A small brown puppy was hiding under a bench. Jun noticed an address on its collar. He and his sister brought the puppy to the nearby house. The owner thanked them and gave them each an orange.',
          'Papunta sa paaralan, nakarinig si Jun ng mahinang tahol malapit sa hintuan ng bus. Nagtago sa ilalim ng bangko ang isang maliit na kayumangging tuta. Napansin ni Jun ang address sa kuwelyo nito. Dinala nila ng kapatid niya ang tuta sa kalapit na bahay. Nagpasalamat ang may-ari at binigyan sila ng tig-isang kahel.',
        ),
      },
    ],
    questions: [
      question('What did Sara choose at the bakery?', 'Ano ang pinili ni Sara sa panaderya?', ['bread'], ['tinapay']),
      question('Why did Sara wait?', 'Bakit naghintay si Sara?', ['busy'], ['marami']),
      question('Who did Sara help at the door?', 'Sino ang tinulungan ni Sara sa may pinto?', ['neighbour'], ['kapitbahay']),
      question('Where did the class go by bus?', 'Saan pumunta ang klase sakay ng bus?', ['museum'], ['museo']),
      question('What did the guide show the pupils?', 'Ano ang ipinakita ng gabay sa mga mag-aaral?', ['fossil', 'shell'], ['fossil', 'kabibe']),
      question('Where was the puppy hiding?', 'Saan nagtatago ang tuta?', ['bench'], ['bangko']),
      question('What was on the puppy’s collar?', 'Ano ang nasa kuwelyo ng tuta?', ['address'], ['address']),
    ],
  },
  {
    variant: 1,
    difficulty: 3,
    level: 'a2',
    passages: [
      {
        title: localized('The Community Garden Plan', 'Plano para sa Hardin ng Pamayanan'),
        passage: localized(
          'The community garden had a problem: after several sunny days, the soil dried quickly. Leila suggested collecting rainwater in covered barrels. Her neighbours placed the barrels beneath the roof’s drainpipe and marked a water-level line on each one. During the next dry week, the group used the stored water on the youngest plants. By the end of summer, more seedlings had survived, so the neighbours decided to add another barrel.',
          'Nagkaroon ng problema ang hardin ng pamayanan: mabilis matuyo ang lupa matapos ang ilang maaraw na araw. Iminungkahi ni Leila na mag-ipon ng tubig-ulan sa mga bariles na may takip. Inilagay ng mga kapitbahay ang mga ito sa ilalim ng alulod at nilagyan ng guhit na panukat ng tubig. Noong sumunod na tuyong linggo, ginamit nila ang naipong tubig sa pinakabatang mga halaman. Pagsapit ng katapusan ng tag-init, mas maraming punla ang nabuhay kaya nagpasya silang magdagdag ng isa pang bariles.',
        ),
      },
      {
        title: localized('The Library Repair Club', 'Samahan sa Pagkukumpuni ng Aklatan'),
        passage: localized(
          'Several storybooks in the school library had loose covers. Omar and his friends asked the librarian if they could help. She showed them how to use paper tape and write a repair note inside each book. Omar wanted to replace the damaged books, but the librarian explained that careful repairs would let everyone keep borrowing the stories. The club spent two afternoons fixing them. Later, the students made a shelf label so readers could find the repaired books easily.',
          'Natanggal ang mga pabalat ng ilang aklat ng kuwento sa aklatan ng paaralan. Tinanong ni Omar at ng mga kaibigan niya ang katiwala ng aklatan kung maaari silang tumulong. Itinuro niya kung paano gumamit ng papel na tape at magsulat ng tala ng pagkukumpuni sa bawat aklat. Nais ni Omar na palitan ang mga sirang aklat, ngunit ipinaliwanag ng katiwala na maaari pa ring hiramin ng lahat ang mga ito kapag inayos. Dalawang hapon silang nagkumpuni. Pagkatapos, gumawa sila ng karatula para madaling makita ang mga aklat.',
        ),
      },
      {
        title: localized('A Detour by the River', 'Paglihis ng Daan sa Ilog'),
        passage: localized(
          'On Saturday, Inez and her uncle planned to ride along the river path. A notice at the bridge said the path was closed for repairs, so they checked a town map before choosing another route. Their new road passed a small farm, where they stopped to buy apples. The detour was longer, but they reached the picnic area before lunch. Inez enjoyed seeing the farm, and her uncle marked the route on his map for next time.',
          'Noong Sabado, binalak nina Inez at ng tiyuhin niya na magbisikleta sa daan sa tabi ng ilog. Nakasulat sa karatula sa tulay na sarado ang daan dahil kinukumpuni ito, kaya tiningnan nila ang mapa ng bayan at pumili ng ibang ruta. Dumaan ang bagong daan sa isang maliit na bukid kung saan bumili sila ng mansanas. Mas mahaba ang liko ngunit nakarating sila sa pook-piknik bago magtanghalian. Nagustuhan ni Inez ang bukid, kaya minarkahan ng tiyuhin niya ang ruta sa mapa.',
        ),
      },
    ],
    questions: [
      question('What happened to the garden soil after sunny days?', 'Ano ang nangyari sa lupa ng hardin matapos ang maaraw na mga araw?', ['dried'], ['natuyo']),
      question('What did Leila suggest collecting?', 'Ano ang iminungkahing ipunin ni Leila?', ['rainwater'], ['tubig-ulan']),
      question('Where did the neighbours put the barrels?', 'Saan inilagay ng mga kapitbahay ang mga bariles?', ['drainpipe'], ['alulod']),
      question('What was wrong with some library books?', 'Ano ang problema sa ilang aklat sa aklatan?', ['covers'], ['pabalat']),
      question('What did the club use to fix the books?', 'Ano ang ginamit ng samahan sa pagkukumpuni ng mga aklat?', ['tape'], ['tape']),
      question('Why did Inez and her uncle choose another route?', 'Bakit pumili sina Inez at ang tiyuhin niya ng ibang ruta?', ['repairs'], ['kinukumpuni']),
      question('What did they buy at the farm?', 'Ano ang binili nila sa bukid?', ['apples'], ['mansanas']),
    ],
  },
  {
    variant: 2,
    difficulty: 3,
    level: 'a2',
    passages: [
      {
        title: localized('A Cooler Classroom', 'Mas Preskong Silid-Aralan'),
        passage: localized(
          'During a warm week, Sami’s classroom became stuffy by afternoon. The class made a reminder chart to check that unused lights were off and windows were open when the weather allowed. Their teacher compared the room temperature at the start and end of the week. The room felt cooler on Friday, although the chart could not show which change helped most. The pupils decided to keep recording what they noticed before making another change.',
          'Sa isang mainit na linggo, naging kulob ang silid-aralan ni Sami pagsapit ng hapon. Gumawa ang klase ng talaan para maalalang patayin ang mga ilaw na hindi ginagamit at buksan ang mga bintana kapag maganda ang panahon. Inihambing ng guro ang temperatura sa simula at dulo ng linggo. Mas presko ang silid noong Biyernes, ngunit hindi ipinakita ng talaan kung aling pagbabago ang pinakamalaking tulong. Nagpasya ang mga mag-aaral na patuloy na magtala bago sumubok ng panibagong pagbabago.',
        ),
      },
      {
        title: localized('Rosa’s Market Stall', 'Tindahan ni Rosa sa Palengke'),
        passage: localized(
          'Rosa helped her grandfather prepare his market stall. They arranged vegetables in small groups and wrote the prices on cards. When a customer asked about the beans, Rosa explained that they had been picked that morning. At midday, a sudden shower sent shoppers beneath the awnings. Rosa covered the basket of tomatoes first, then helped her grandfather move the price cards indoors. After the rain stopped, they reopened the stall without losing any produce.',
          'Tinulungan ni Rosa ang lolo niya sa paghahanda ng puwesto sa palengke. Pinangkat nila ang mga gulay at isinulat ang mga presyo sa mga kard. Nang magtanong ang mamimili tungkol sa mga sitaw, ipinaliwanag ni Rosa na pinitas ang mga ito noong umaga. Pagsapit ng tanghali, naghanap ng silong sa ilalim ng mga tolda ang mga mamimili dahil sa biglang ulan. Tinakpan muna ni Rosa ang basket ng mga kamatis at pagkatapos ay tinulungan ang lolo niyang ilipat sa loob ang mga kard ng presyo. Nang tumigil ang ulan, muli nilang binuksan ang puwesto.',
        ),
      },
      {
        title: localized('Malik’s Paper Bridge', 'Tulay na Papel ni Malik'),
        passage: localized(
          'Before the science fair, Malik tested his paper bridge with coins. The first design bent after only three coins, so he folded the paper into a wider shape. His partner suggested adding a second layer, but Malik wanted to test one change at a time. The wider bridge held six coins. They recorded the result and prepared an explanation for the judges. Malik was pleased not because his bridge held the most weight, but because each test helped them understand what made it stronger.',
          'Bago ang science fair, sinubukan ni Malik ang tulay niyang papel gamit ang mga barya. Yumuko ang unang disenyo matapos lagyan ng tatlong barya kaya tiniklop niya ang papel para lumapad ito. Iminungkahi ng kasama niya na magdagdag ng ikalawang suson, ngunit nais ni Malik na paisa-isang pagbabago lang ang subukan. Nakayanan ng mas malapad na tulay ang anim na barya. Itinala nila ang resulta at naghanda ng paliwanag para sa mga hurado. Ikinatuwa ni Malik hindi dahil pinakamaraming bigat ang kinaya ng tulay niya, kundi dahil naunawaan nila kung paano ito tumibay.',
        ),
      },
    ],
    questions: [
      question('What problem did Sami’s class notice?', 'Anong problema ang napansin ng klase ni Sami?', ['stuffy'], ['kulob']),
      question('What did the pupils check to see was off?', 'Ano ang sinuri ng mga mag-aaral kung nakapatay?', ['lights'], ['ilaw']),
      question('What did the teacher compare during the week?', 'Ano ang inihambing ng guro sa loob ng isang linggo?', ['temperature'], ['temperatura']),
      question('What did Rosa cover first when it rained?', 'Ano ang unang tinakpan ni Rosa nang umulan?', ['tomatoes'], ['kamatis']),
      question('Where did shoppers go during the shower?', 'Saan pumunta ang mga mamimili habang umuulan?', ['awnings'], ['tolda']),
      question('How many coins bent Malik’s first bridge?', 'Ilang barya ang nagpabaluktot sa unang tulay ni Malik?', ['three'], ['tatlo']),
      question('Why did Malik test one change at a time?', 'Bakit paisa-isang pagbabago ang sinubukan ni Malik?', ['understand'], ['maunawaan']),
    ],
  },
];

const legacyTemplateIds = [
  'template_difficulty_1_placeholder',
  'template_difficulty_2_placeholder',
  'template_difficulty_3_placeholder',
];

function documentId(round, kind, index) {
  return `speaking_v${round.variant}_d${round.difficulty}_${round.level}_${kind}_${String(index + 1).padStart(3, '0')}`;
}

function buildRecords() {
  const records = [];
  const templateIds = [];
  for (const round of rounds) {
    if (round.passages.length !== 3 || round.questions.length < 3) {
      throw new Error(`Set ${round.variant}, difficulty ${round.difficulty} must have three passages and at least three questions.`);
    }

    const passages = round.passages.map((_, index) => ({
      id: documentId(round, 'passage', index),
    }));
    const questions = round.questions.map((_, index) => ({
      id: documentId(round, 'question', index),
    }));

    const baseTemplateId = `speaking_v${round.variant}_d${round.difficulty}_${round.level}_template`;
    for (let rotation = 0; rotation < questions.length; rotation++) {
      const templateId = rotation === 0
        ? baseTemplateId
        : `${baseTemplateId}_${String(rotation + 1).padStart(2, '0')}`;
      const questionIds = Array.from({ length: 3 }, (_, index) =>
        questions[(rotation + index) % questions.length].id,
      );
      templateIds.push(templateId);
      records.push({
        collection: 'roundTemplates',
        id: templateId,
        data: {
          difficulty: round.difficulty,
          passageIds: passages.map(({ id }) => id),
          questionIds,
        },
      });
    }
  }
  return { records, templateIds };
}

function assertLocalizedText(value, context) {
  if (
    !value
    || typeof value.en !== 'string'
    || value.en.trim().length === 0
    || typeof value.fil !== 'string'
    || value.fil.trim().length === 0
  ) {
    throw new Error(`${context} must contain non-empty English and Filipino text.`);
  }
}

function assertLocalizedKeywords(value, context) {
  if (
    !value
    || !Array.isArray(value.en)
    || value.en.length === 0
    || !value.en.every((keyword) => typeof keyword === 'string' && keyword.trim().length > 0)
    || !Array.isArray(value.fil)
    || value.fil.length === 0
    || !value.fil.every((keyword) => typeof keyword === 'string' && keyword.trim().length > 0)
  ) {
    throw new Error(`${context} must contain non-empty English and Filipino keyword arrays.`);
  }
}

function validateRecords(records) {
  const seenPaths = new Set();
  for (const record of records) {
    const recordPath = `${record.collection}/${record.id}`;
    if (seenPaths.has(recordPath)) throw new Error(`Duplicate document ID: ${recordPath}`);
    seenPaths.add(recordPath);

    if (record.collection === 'roundTemplates') {
      if (
        record.data.passageIds.length !== 3
        || new Set(record.data.passageIds).size !== 3
        || record.data.questionIds.length !== 3
        || new Set(record.data.questionIds).size !== 3
      ) {
        throw new Error(`${recordPath} must reference three unique passages and three unique questions.`);
      }
    } else {
      throw new Error(`Unsupported collection: ${record.collection}`);
    }
  }
}

function splitIntoChunks(values, size) {
  const chunks = [];
  for (let index = 0; index < values.length; index += size) {
    chunks.push(values.slice(index, index + size));
  }
  return chunks;
}

function arraysEqual(left, right) {
  return Array.isArray(left)
    && Array.isArray(right)
    && left.length === right.length
    && left.every((value, index) => value === right[index]);
}

function matchesRecord(record, data) {
  return data.difficulty === record.data.difficulty
    && arraysEqual(data.passageIds, record.data.passageIds)
    && arraysEqual(data.questionIds, record.data.questionIds);
}

function parseMode(args) {
  if (args.length === 0 || (args.length === 1 && args[0] === '--dry-run')) return 'dry-run';
  if (args.length === 1 && args[0] === '--write') return 'write';
  if (args.length === 1 && args[0] === '--verify') return 'verify';
  if (args.length === 1 && args[0] === '--validate-only') return 'validate-only';
  throw new Error('Usage: node .\\editDatabase\\bulkEdit.js [--dry-run | --write | --verify | --validate-only]');
}

async function getSnapshots(db, references) {
  const snapshots = [];
  for (const chunk of splitIntoChunks(references, 450)) {
    snapshots.push(...await db.getAll(...chunk));
  }
  return snapshots;
}

function checkManagedReplacement(record, snapshot) {
  if (!snapshot.exists) return;
  const data = snapshot.data();
  const context = snapshot.ref.path;
  if (record.collection !== 'roundTemplates' || data.difficulty !== record.data.difficulty) {
    throw new Error(`Refusing to replace unexpected document ${context}.`);
  }
}

function filterItemOrder(itemOrder, passageIds, questionIds, context) {
  if (!Array.isArray(itemOrder)) {
    throw new Error(`${context} itemOrder must be an array when present.`);
  }
  const selected = new Set([
    ...passageIds.map((id) => `readingPassage:${id}`),
    ...questionIds.map((id) => `openEndedQuestion:${id}`),
  ]);
  const filtered = itemOrder.filter((reference) => {
    if (
      !reference
      || (reference.kind !== 'readingPassage' && reference.kind !== 'openEndedQuestion')
      || typeof reference.id !== 'string'
    ) {
      throw new Error(`${context} contains an invalid itemOrder entry.`);
    }
    return selected.has(`${reference.kind}:${reference.id}`);
  });
  const keys = filtered.map((reference) => `${reference.kind}:${reference.id}`);
  if (
    keys.length !== 6
    || new Set(keys).size !== 6
    || [...selected].some((key) => !keys.includes(key))
  ) {
    throw new Error(`${context} itemOrder cannot be preserved for its selected 3+3 items.`);
  }
  return filtered.map(({ kind, id }) => ({ kind, id }));
}

function normalizeExistingTemplate(snapshot) {
  const data = snapshot.data();
  if (![0, 1, 2, 3].includes(data.difficulty)) return null;
  const context = snapshot.ref.path;
  if (
    !Array.isArray(data.passageIds)
    || !data.passageIds.every((id) => typeof id === 'string' && id.length > 0)
    || !Array.isArray(data.questionIds)
    || !data.questionIds.every((id) => typeof id === 'string' && id.length > 0)
    || data.passageIds.length < 3
    || data.questionIds.length < 3
  ) {
    throw new Error(`Cannot normalize ${context}; it must already reference at least three passages and questions.`);
  }
  const passageIds = data.passageIds.slice(0, 3);
  const questionIds = data.questionIds.slice(0, 3);
  if (new Set(passageIds).size !== 3 || new Set(questionIds).size !== 3) {
    throw new Error(`Cannot normalize ${context}; its first three references must be unique.`);
  }
  const itemOrder = data.itemOrder === undefined
    ? undefined
    : filterItemOrder(data.itemOrder, passageIds, questionIds, context);
  const normalizedData = {
    difficulty: data.difficulty,
    passageIds,
    questionIds,
    ...(itemOrder ? { itemOrder } : {}),
  };
  if (
    arraysEqual(data.passageIds, passageIds)
    && arraysEqual(data.questionIds, questionIds)
    && JSON.stringify(data.itemOrder) === JSON.stringify(itemOrder)
  ) {
    return null;
  }
  return { collection: 'roundTemplates', id: snapshot.id, data: normalizedData };
}

function preserveExistingItemOrder(record, snapshot) {
  if (!snapshot.exists || snapshot.data().itemOrder === undefined) return record;
  return {
    ...record,
    data: {
      ...record.data,
      itemOrder: filterItemOrder(
        snapshot.data().itemOrder,
        record.data.passageIds,
        record.data.questionIds,
        snapshot.ref.path,
      ),
    },
  };
}

async function buildLegacyCleanup(db) {
  const allTemplates = await db.collection('roundTemplates').get();
  const legacyTemplates = allTemplates.docs.filter((snapshot) =>
    legacyTemplateIds.includes(snapshot.id),
  );

  for (const templateSnapshot of legacyTemplates) {
    const data = templateSnapshot.data();
    const expectedDifficulty = Number(templateSnapshot.id.match(/difficulty_(\d)/u)?.[1]);
    if (
      data.difficulty !== expectedDifficulty
      || !Array.isArray(data.passageIds)
      || !Array.isArray(data.questionIds)
    ) {
      throw new Error(`Refusing to delete malformed legacy template ${templateSnapshot.ref.path}.`);
    }
  }

  return {
    allTemplates: allTemplates.docs,
    deletions: legacyTemplates.map((template) => template.ref),
    legacyTemplateCount: legacyTemplates.length,
  };
}

async function validateTemplateSources(db, templates) {
  const sourceMap = new Map();
  for (const template of templates) {
    const data = template.data;
    if (![0, 1, 2, 3].includes(data.difficulty)) continue;
    if (
      !Array.isArray(data.passageIds)
      || data.passageIds.length !== 3
      || new Set(data.passageIds).size !== 3
      || !Array.isArray(data.questionIds)
      || data.questionIds.length !== 3
      || new Set(data.questionIds).size !== 3
    ) {
      throw new Error(`roundTemplates/${template.id} must contain exactly three unique passage and question IDs.`);
    }
    for (const id of data.passageIds) {
      const key = `readingPassages/${id}`;
      const existing = sourceMap.get(key);
      if (existing && existing.difficulty !== data.difficulty) {
        throw new Error(`${key} is referenced by templates at different difficulty levels.`);
      }
      sourceMap.set(key, {
        collection: 'readingPassages',
        id,
        difficulty: data.difficulty,
      });
    }
    for (const id of data.questionIds) {
      const key = `openEndedQuestions/${id}`;
      const existing = sourceMap.get(key);
      if (existing && existing.difficulty !== data.difficulty) {
        throw new Error(`${key} is referenced by templates at different difficulty levels.`);
      }
      sourceMap.set(key, {
        collection: 'openEndedQuestions',
        id,
        difficulty: data.difficulty,
      });
    }
  }

  const sourceRecords = [...sourceMap.values()];
  const references = sourceRecords.map(({ collection, id }) => db.collection(collection).doc(id));
  const snapshots = await getSnapshots(db, references);
  snapshots.forEach((snapshot, index) => {
    const record = sourceRecords[index];
    if (!snapshot.exists) {
      throw new Error(`Template references missing document ${record.collection}/${record.id}.`);
    }
    const data = snapshot.data();
    const context = `${record.collection}/${record.id}`;
    if (data.active_status !== true || data.difficulty !== record.difficulty) {
      throw new Error(`${context} must be active and have difficulty ${record.difficulty}.`);
    }
    if (record.collection === 'readingPassages') {
      assertLocalizedText(data.title, `${context} title`);
      assertLocalizedText(data.passage, `${context} passage`);
    } else {
      assertLocalizedText(data.prompt, `${context} prompt`);
      if (data.answerKeywords !== undefined) {
        assertLocalizedKeywords(data.answerKeywords, `${context} answerKeywords`);
      }
      if (data.relevanceKeywords !== undefined) {
        assertLocalizedKeywords(data.relevanceKeywords, `${context} relevanceKeywords`);
      }
    }
  });
  return sourceRecords.length;
}

async function buildReplacementPlan(db, records, templateIds) {
  const cleanup = await buildLegacyCleanup(db);
  const expectedTemplateIds = new Set(templateIds);
  const existingById = new Map(cleanup.allTemplates.map((snapshot) => [snapshot.id, snapshot]));
  const requestedRecords = records.map((record) =>
    preserveExistingItemOrder(
      record,
      existingById.get(record.id) ?? { exists: false },
    ),
  );
  const normalizedRecords = cleanup.allTemplates
    .filter((snapshot) =>
      !legacyTemplateIds.includes(snapshot.id) && !expectedTemplateIds.has(snapshot.id),
    )
    .map(normalizeExistingTemplate)
    .filter(Boolean);
  const writeRecords = [...requestedRecords, ...normalizedRecords];
  const references = writeRecords.map(({ collection, id }) => db.collection(collection).doc(id));
  const snapshots = await getSnapshots(db, references);
  snapshots.forEach((snapshot, index) => checkManagedReplacement(writeRecords[index], snapshot));

  const recordsById = new Map(writeRecords.map((record) => [record.id, record]));
  const finalTemplates = cleanup.allTemplates
    .filter((snapshot) => !legacyTemplateIds.includes(snapshot.id))
    .map((snapshot) => ({
      id: snapshot.id,
      data: recordsById.get(snapshot.id)?.data ?? snapshot.data(),
    }));
  for (const record of requestedRecords) {
    if (!existingById.has(record.id)) finalTemplates.push({ id: record.id, data: record.data });
  }
  const sourceDocumentCount = await validateTemplateSources(db, finalTemplates);
  const operations = writeRecords.length + cleanup.deletions.length;
  if (operations > 450) {
    throw new Error(`Replacement needs ${operations} writes; limit it to 450 operations per atomic batch.`);
  }
  return {
    records: writeRecords,
    deletions: cleanup.deletions,
    existingRecords: snapshots.filter((snapshot) => snapshot.exists).length,
    legacyTemplateCount: cleanup.legacyTemplateCount,
    normalizedTemplateCount: normalizedRecords.length,
    sourceDocumentCount,
  };
}

async function verifyReplacement(db, records) {
  const references = records.map(({ collection, id }) => db.collection(collection).doc(id));
  const snapshots = await getSnapshots(db, references);
  for (let index = 0; index < records.length; index++) {
    const snapshot = snapshots[index];
    if (!snapshot.exists || !matchesRecord(records[index], snapshot.data())) {
      throw new Error(`Verification failed for ${records[index].collection}/${records[index].id}.`);
    }
  }

  const legacyTemplateRefs = legacyTemplateIds.map((id) =>
    db.collection('roundTemplates').doc(id),
  );
  const legacySnapshots = await getSnapshots(db, legacyTemplateRefs);
  const remaining = legacySnapshots.filter((snapshot) => snapshot.exists);
  if (remaining.length > 0) {
    throw new Error(`Verification found legacy templates: ${remaining.map((snapshot) => snapshot.ref.path).join(', ')}`);
  }
  const diagnosticTemplates = await db.collection('roundTemplates')
    .where('difficulty', '==', 0)
    .get();
  if (diagnosticTemplates.empty) {
    throw new Error('Verification failed: no difficulty 0 diagnostic template remains.');
  }
  const allTemplates = await db.collection('roundTemplates').get();
  const verifiedTemplates = allTemplates.docs
    .filter((snapshot) => [0, 1, 2, 3].includes(snapshot.data().difficulty))
    .map((snapshot) => ({ id: snapshot.id, data: snapshot.data() }));
  for (const template of verifiedTemplates) {
    const data = template.data;
    if (
      !Array.isArray(data.passageIds)
      || data.passageIds.length !== 3
      || new Set(data.passageIds).size !== 3
      || !Array.isArray(data.questionIds)
      || data.questionIds.length !== 3
      || new Set(data.questionIds).size !== 3
    ) {
      throw new Error(`Verification found a template without exactly three passages and questions: roundTemplates/${template.id}.`);
    }
    if (data.itemOrder !== undefined) {
      const filtered = filterItemOrder(
        data.itemOrder,
        data.passageIds,
        data.questionIds,
        `roundTemplates/${template.id}`,
      );
      if (JSON.stringify(filtered) !== JSON.stringify(data.itemOrder)) {
        throw new Error(`Verification found an invalid itemOrder in roundTemplates/${template.id}.`);
      }
    }
  }
  const sourceDocumentCount = await validateTemplateSources(db, verifiedTemplates);
  console.log(
    `Verified ${records.length} generated templates and ${verifiedTemplates.length} total templates with 3 passages and 3 questions. `
    + `All ${diagnosticTemplates.size} diagnostic template(s) and ${sourceDocumentCount} referenced passage/question documents remain available.`,
  );
}

async function run() {
  const mode = parseMode(process.argv.slice(2));
  const { records, templateIds } = buildRecords();
  validateRecords(records);
  console.log(`Validated ${records.length} 3+3 template variations across ${rounds.length} source sets.`);
  if (mode === 'validate-only') {
    console.log('Validation-only mode: no Firestore connection or writes performed.');
    return;
  }

  const credentialPath = path.join(__dirname, 'service-account.json');
  if (!fs.existsSync(credentialPath)) {
    throw new Error(`Missing Firebase Admin credentials at ${credentialPath}.`);
  }
  const serviceAccount = JSON.parse(fs.readFileSync(credentialPath, 'utf8'));
  if (getApps().length === 0) initializeApp({ credential: cert(serviceAccount) });
  const db = getFirestore();
  if (mode === 'verify') {
    await verifyReplacement(db, records);
    return;
  }

  const plan = await buildReplacementPlan(db, records, templateIds);

  console.log(`Found ${plan.existingRecords} existing managed templates and ${plan.normalizedTemplateCount} other templates to normalize.`);
  console.log(`Validated ${plan.sourceDocumentCount} existing passage/question documents; none will be modified or deleted.`);
  console.log(`The operation will remove ${plan.deletions.length} legacy template document(s) only.`);
  if (mode === 'dry-run') {
    console.log('Dry run complete. Firestore was not modified. Use --write to update templates.');
    return;
  }

  const batch = db.batch();
  for (const { collection, id, data } of plan.records) {
    batch.set(db.collection(collection).doc(id), data, { merge: true });
  }
  for (const reference of plan.deletions) batch.delete(reference);
  await batch.commit();
  console.log(
    `Updated ${plan.records.length} round templates and removed ${plan.deletions.length} legacy template document(s). `
    + 'No reading passage or open-ended question documents were modified or deleted.',
  );
}

run().catch((error) => {
  console.error('Could not prepare or replace speaking rounds:', error);
  process.exitCode = 1;
});
