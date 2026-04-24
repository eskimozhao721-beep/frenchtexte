import { useState, useEffect } from "react";

// ═══════════════════════════════════════════════════════════
//  STORAGE (localStorage — works in any browser)
// ═══════════════════════════════════════════════════════════
function saveData(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch(e) {}
}
function loadData(key, def = null) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : def;
  } catch(e) { return def; }
}

// ═══════════════════════════════════════════════════════════
//  API
// ═══════════════════════════════════════════════════════════
async function callClaude(systemPrompt, userMessage, apiKey) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }]
    })
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  const text = data.content?.map(b => b.text || "").join("") || "";
  return text.replace(/```json\n?|```\n?/g, "").trim();
}

// ═══════════════════════════════════════════════════════════
//  CURRICULUM DATA — 你好法语2 A2 (9 Units × 4 Lessons)
// ═══════════════════════════════════════════════════════════
const CURRICULUM = [
  {
    id:1, title:"Rencontres", chinese:"相识与交流", color:"#c084fc",
    lessons:[
      { id:1, title:"Bonjour !", chinese:"你好！",
        keyPoints:[
          { type:"grammaire", label:"动词 être 现在时变位", content:"je suis / tu es / il est / nous sommes / vous êtes / ils sont", example:"Je suis étudiant. Vous êtes professeur ?" },
          { type:"grammaire", label:"动词 s'appeler", content:"je m'appelle / tu t'appelles / il s'appelle / nous nous appelons / vous vous appelez / ils s'appellent", example:"Comment vous appelez-vous ? – Je m'appelle Marie." },
          { type:"vocabulaire", label:"打招呼常用语", content:"Bonjour / Bonsoir / Salut / Bonne journée / Au revoir / À bientôt / À demain" },
          { type:"phrasebook", label:"自我介绍套句", content:"Je m'appelle... / J'ai ... ans / Je suis de... / J'habite à... / Je suis [职业]" },
        ],
        delfTips:[{ level:"高", label:"口试必考", content:"自我介绍是DELF A2口试 Production orale 必考内容。要能流利介绍姓名、年龄、职业、居住地，注意动词变位准确。" }]
      },
      { id:2, title:"La famille", chinese:"家庭",
        keyPoints:[
          { type:"grammaire", label:"物主形容词（性数配合）", content:"mon/ma/mes, ton/ta/tes, son/sa/ses, notre/nos, votre/vos, leur/leurs\n注意：元音前统一用 mon/ton/son（如 mon ancienne amie）", example:"Mon père s'appelle Paul. Ma sœur est médecin. Mon ancienne école..." },
          { type:"grammaire", label:"阴阳性职业名词", content:"-eur/-euse: acteur/actrice\n-ier/-ière: infirmier/infirmière\n不变: médecin, ingénieur", example:"Elle est actrice. Il est infirmier." },
          { type:"vocabulaire", label:"家庭成员", content:"le père/la mère, le frère/la sœur, le mari/la femme, les enfants, les grands-parents, le cousin/la cousine, le neveu/la nièce" },
        ],
        delfTips:[{ level:"中", label:"书面表达", content:"描述家庭是A2书面表达常见题目。物主形容词与后接名词性数配合，而非与主语配合：son ancienne entreprise。" }]
      },
      { id:3, title:"Au travail", chinese:"职业与工作",
        keyPoints:[
          { type:"grammaire", label:"动词 faire 现在时", content:"je fais / tu fais / il fait / nous faisons / vous faites / ils font", example:"Qu'est-ce que tu fais dans la vie ? – Je fais du marketing." },
          { type:"grammaire", label:"频率副词（由高到低）", content:"toujours > souvent > assez souvent > parfois > rarement > (ne…) jamais", example:"Je fais souvent du sport. Il ne travaille jamais le dimanche." },
          { type:"vocabulaire", label:"常见职业词汇", content:"médecin, avocat(e), ingénieur(e), comptable, professeur, architecte, cuisinier/ère, serveur/euse, journaliste" },
        ],
        delfTips:[{ level:"中", label:"听力辨析", content:"听力中频率副词常用于辨别人物习惯，注意 parfois（有时）与 souvent（经常）的区别。" }]
      },
      { id:4, title:"Aimer, adorer, détester", chinese:"喜好与偏好",
        keyPoints:[
          { type:"grammaire", label:"情感动词 + 不定式", content:"aimer / adorer / détester / préférer / aimer bien + inf.", example:"J'aime faire du sport. Je déteste me lever tôt." },
          { type:"grammaire", label:"部分冠词 du/de la/de l'/des", content:"阳性: du (de l'), 阴性: de la (de l'), 复数: des\n动词 faire 后常用部分冠词", example:"Je fais du tennis, de la natation, des randonnées." },
          { type:"grammaire", label:"否定句中冠词变 de/d'", content:"否定句中 un/une/du/de la/des 均变为 de（元音前 d'）", example:"Je ne fais pas de sport. Il n'y a plus d'eau." },
        ],
        delfTips:[{ level:"高", label:"口试高频话题", content:"描述兴趣爱好是口试最常见话题，注意 aimer + nom（用冠词）vs aimer + inf.（无冠词）的区别。" }]
      },
    ]
  },
  {
    id:2, title:"Au quotidien", chinese:"日常生活", color:"#34d399",
    lessons:[
      { id:5, title:"La maison", chinese:"家与住所",
        keyPoints:[
          { type:"grammaire", label:"地点介词", content:"sur, sous, dans, devant, derrière, entre, à côté de, en face de, au bout de", example:"Le chat est sous la table. La bibliothèque est à côté de la banque." },
          { type:"vocabulaire", label:"房间与家具", content:"le salon, la cuisine, la chambre, la salle de bain, le couloir | le canapé, l'armoire, le bureau, la table de nuit" },
          { type:"grammaire", label:"il y a / il n'y a pas de", content:"il y a + 名词（有）/ il n'y a pas de（没有）", example:"Dans mon appartement, il y a deux chambres. Il n'y a pas de jardin." },
        ],
        delfTips:[{ level:"中", label:"听力描述题", content:"描述住所布局是A2听力常见题型，重点掌握空间介词的区分。" }]
      },
      { id:6, title:"Les courses", chinese:"购物买菜",
        keyPoints:[
          { type:"grammaire", label:"数量表达", content:"un kilo de, 500 grammes de, une bouteille de, un litre de, une boîte de, un paquet de", example:"Je voudrais un kilo de tomates et deux bouteilles d'eau." },
          { type:"grammaire", label:"ne…plus / ne…pas encore / ne…jamais", content:"ne…plus = 不再 | ne…pas encore = 还没 | ne…jamais = 从不", example:"Il n'y a plus de pain. Je n'ai pas encore fini." },
          { type:"vocabulaire", label:"食品分类词汇", content:"les légumes, les fruits, la viande, le poisson, les produits laitiers, les céréales, les boissons" },
        ],
        delfTips:[{ level:"高", label:"听力最高频场景", content:"购物对话是DELF A2听力最常见场景，注意数量、价格、商品类型的表达。" }]
      },
      { id:7, title:"Le repas en famille", chinese:"家庭用餐",
        keyPoints:[
          { type:"grammaire", label:"命令式 Impératif", content:"tu → 去掉s（-er动词）: Mange ! Prends !\nvous: Mangez ! Prenez !\nnous: Mangeons ! Prenons !", example:"Asseyez-vous ! Passe-moi le sel, s'il te plaît !" },
          { type:"grammaire", label:"代词 en（替换 de + 名词/数量）", content:"en 替换 du/de la/des + 名词；或表示数量", example:"– Tu veux du pain ? – Oui, j'en veux. – Combien ? – J'en veux deux." },
          { type:"vocabulaire", label:"餐桌与餐厅用语", content:"Je voudrais… / Je vais prendre… / L'addition s'il vous plaît / C'est délicieux ! / Bon appétit !" },
        ],
        delfTips:[{ level:"高", label:"口试互动场景", content:"餐厅点餐是A2口试互动最高频场景，必须掌握：点菜、询问推荐、结账的完整对话。" }]
      },
      { id:8, title:"La santé au quotidien", chinese:"日常健康",
        keyPoints:[
          { type:"grammaire", label:"avoir mal à + 定冠词 + 身体部位", content:"à + le = au, à + la = à la, à + l' = à l', à + les = aux", example:"J'ai mal à la tête / au dos / aux dents / à l'estomac." },
          { type:"grammaire", label:"il faut + 不定式（必要性）", content:"il faut（非人称主语）= 必须/需要，后接不定式", example:"Il faut dormir 8 heures. Il faut prendre ce médicament trois fois par jour." },
          { type:"vocabulaire", label:"身体部位", content:"la tête, le cou, la gorge, la poitrine, le dos, le ventre, les bras, les mains, les jambes, les pieds" },
        ],
        delfTips:[{ level:"中", label:"医疗类阅读", content:"医疗健康类文章常见于阅读理解，注意 avoir mal à 与 faire mal 的区别。" }]
      },
    ]
  },
  {
    id:3, title:"Ici et là", chinese:"此处与彼处", color:"#fbbf24",
    lessons:[
      { id:9, title:"La ville", chinese:"城市地点",
        keyPoints:[
          { type:"grammaire", label:"指示形容词", content:"阳性: ce (辅音前) / cet (元音/h muet前) | 阴性: cette | 复数: ces", example:"Ce quartier est calme. Cet hôtel est cher. Cette rue est animée." },
          { type:"vocabulaire", label:"城市常见地点", content:"la mairie, la poste, la banque, le marché, la pharmacie, la bibliothèque, le musée, la gare" },
          { type:"grammaire", label:"aller à + 地点（冠词缩合）", content:"au (à+le), à la, à l', aux (à+les)", example:"Je vais au marché, à la poste, à l'hôpital, aux urgences." },
        ],
        delfTips:[{ level:"高", label:"听力问路题", content:"问路和描述位置是A2听力高频题，掌握：tournez à gauche/droite, continuez tout droit。" }]
      },
      { id:10, title:"Les transports", chinese:"交通出行",
        keyPoints:[
          { type:"grammaire", label:"venir de + 地点（来自）", content:"Je viens de + ville/pays = 我来自…", example:"Je viens de Shanghai. Elle vient du Japon." },
          { type:"grammaire", label:"近期过去 venir de + 不定式", content:"venir de + inf. = 刚刚做了某事", example:"Je viens de rentrer. Il vient de partir." },
          { type:"vocabulaire", label:"交通工具", content:"le métro, le bus, le tramway, le train (TGV), l'avion, le vélo, la voiture, à pied, en taxi" },
        ],
        delfTips:[{ level:"中", label:"时刻表阅读", content:"交通类文章常涉及时刻表，注意区分 départ / arrivée / durée。" }]
      },
      { id:11, title:"Demander son chemin", chinese:"问路与指路",
        keyPoints:[
          { type:"grammaire", label:"指路用命令式", content:"Tournez à gauche/droite.\nPrenez la 1ère/2ème rue à gauche.\nAllez tout droit.\nTraversez le pont/la place.", example:"Pour aller à la gare ? – Prenez la 2ème rue à droite, puis continuez tout droit." },
          { type:"grammaire", label:"距离与时间表达", content:"C'est à ... minutes à pied/en voiture.\nC'est loin/près d'ici ?", example:"La boulangerie est à 5 minutes à pied, en face de la pharmacie." },
        ],
        delfTips:[{ level:"高", label:"口试互动必备", content:"问路/指路是口试互动高频场景，要能既问路又给出路线指引。" }]
      },
      { id:12, title:"Le passé composé (avoir)", chinese:"复合过去时（avoir）",
        keyPoints:[
          { type:"grammaire", label:"复合过去时构成", content:"avoir（现在时）+ 过去分词\n规则：-er → é（mangé）, -ir → i（fini）, -re → u（vendu）", example:"J'ai mangé. Tu as fini. Elle a vendu sa voiture." },
          { type:"grammaire", label:"常见不规则过去分词", content:"avoir→eu, être→été, faire→fait, prendre→pris, voir→vu, boire→bu, lire→lu, écrire→écrit, dire→dit" },
          { type:"grammaire", label:"时间标记词", content:"hier, avant-hier, la semaine dernière, le mois dernier, il y a + durée", example:"Il y a trois jours, j'ai vu un film fantastique." },
        ],
        delfTips:[{ level:"高", label:"书面表达核心", content:"复合过去时是DELF A2书面表达最重要语法点，不规则过去分词必须背熟。" }]
      },
    ]
  },
  {
    id:4, title:"Sorties et loisirs", chinese:"外出与休闲", color:"#f472b6",
    lessons:[
      { id:13, title:"Le passé composé (être)", chinese:"复合过去时（être）",
        keyPoints:[
          { type:"grammaire", label:"以 être 构成的动词", content:"aller/venir, partir/arriver, sortir/entrer/rentrer, monter/descendre, naître/mourir, rester, tomber + 所有代词式动词", example:"Je suis allé(e) au cinéma. Elle est venue hier. Il s'est levé tôt." },
          { type:"grammaire", label:"过去分词性数配合", content:"主语为阴性时+e，复数+s，阴性复数+es", example:"Il est parti. Elle est partie. Ils sont partis. Elles sont parties." },
        ],
        delfTips:[{ level:"高", label:"最常见失分点", content:"être助动词的过去分词性数配合是DELF A2书面表达最常见失分点。" }]
      },
      { id:14, title:"Le futur proche", chinese:"近将来时",
        keyPoints:[
          { type:"grammaire", label:"近将来时构成", content:"aller（现在时）+ 不定式", example:"Je vais partir demain. Nous allons manger au restaurant ce soir." },
          { type:"grammaire", label:"否定形式：ne…pas 夹住 aller", content:"ne + aller + pas + infinitif", example:"Je ne vais pas travailler ce week-end." },
          { type:"grammaire", label:"时间标记词", content:"demain, ce soir, ce week-end, la semaine prochaine, bientôt, dans + durée", example:"Dans cinq minutes, le train va partir." },
        ],
        delfTips:[{ level:"中", label:"计划类写作", content:"表达计划和意图必用近将来时，是A2写作基础句型。" }]
      },
      { id:15, title:"Faire des projets", chinese:"制定计划",
        keyPoints:[
          { type:"grammaire", label:"条件式现在时（礼貌用法）", content:"Je voudrais… = 我想要…（比 je veux 更礼貌）\nJe pourrais… / On pourrait…", example:"Je voudrais réserver une table. On pourrait aller au cinéma ?" },
          { type:"grammaire", label:"提议/建议表达", content:"On pourrait + inf. ?\nSi on + imparfait ?\nÇa te dirait de + inf. ?", example:"Si on allait au musée ? – Bonne idée ! / Je suis désolé(e), je ne peux pas." },
        ],
        delfTips:[{ level:"高", label:"口试互动核心", content:"提出建议、接受/拒绝邀请是口试互动必考场景，要会用条件式礼貌提议。" }]
      },
      { id:16, title:"L'imparfait (introduction)", chinese:"未完成过去时（入门）",
        keyPoints:[
          { type:"grammaire", label:"未完成过去时构成", content:"词干 = nous 现在时去 -ons\n词尾：-ais, -ais, -ait, -ions, -iez, -aient\n特例：être → ét-", example:"parler → parl- → je parlais, tu parlais, il parlait..." },
          { type:"grammaire", label:"两大核心用法", content:"① 描述过去的状态/背景/氛围\n② 描述过去的习惯（从前经常…）", example:"① Le ciel était bleu et il faisait chaud.\n② Quand j'étais enfant, je jouais au foot." },
          { type:"grammaire", label:"imparfait vs passé composé（关键区别）", content:"PC：一次性、具体完成的动作 ✓\nImparfait：背景/状态/习惯 ✓", example:"Il lisait（状态）quand le téléphone a sonné（动作）." },
        ],
        delfTips:[{ level:"高", label:"书面表达核心难点", content:"imparfait 与 passé composé 的配合叙事是DELF A2书面表达最重要的语法挑战。" }]
      },
    ]
  },
  {
    id:5, title:"Santé et bien-être", chinese:"健康与身心", color:"#2dd4bf",
    lessons:[
      { id:17, title:"Chez le médecin", chinese:"看医生",
        keyPoints:[
          { type:"grammaire", label:"条件式建议用法", content:"Vous devriez + inf. = 你应该（建议）\nVous pourriez + inf. = 你可以（建议）", example:"Vous devriez vous reposer. Vous pourriez prendre de l'aspirine." },
          { type:"grammaire", label:"depuis + 时间段（表持续，用现在时）", content:"J'ai [症状] depuis + durée/moment\n注意：法语用现在时，不用过去时！", example:"J'ai mal à la tête depuis hier. Je tousse depuis une semaine." },
          { type:"vocabulaire", label:"医疗相关词汇", content:"la fièvre, la toux, un rhume, une grippe, une ordonnance, un médicament, se reposer, prendre rendez-vous" },
        ],
        delfTips:[{ level:"中", label:"注意时态陷阱", content:"depuis 后用现在时是法语特点，区别于英语。DELF听力中常出现医患对话。" }]
      },
      { id:18, title:"Les adverbes en -ment", chinese:"副词 -ment 的构成",
        keyPoints:[
          { type:"grammaire", label:"规则一：阴性形式 + ment", content:"大多数形容词：取阴性形式 + ment\nlent → lente → lentement\ndoux → douce → doucement\nheureux → heureuse → heureusement", example:"Il parle lentement. Elle conduit doucement." },
          { type:"grammaire", label:"规则二：阳性以元音结尾 → 直接 + ment", content:"vrai → vraiment\nabsolu → absolument\npoli → poliment\njoli → joliment", example:"C'est vraiment délicieux ! Il répond poliment." },
          { type:"grammaire", label:"规则三：-ent → emment / -ant → amment", content:"-ent: évident→évidemment, prudent→prudemment, fréquent→fréquemment\n-ant: courant→couramment, brillant→brillamment, suffisant→suffisamment", example:"Il parle couramment français. C'est évidemment faux." },
          { type:"grammaire", label:"不规则副词", content:"bon → bien | mauvais → mal | meilleur → mieux | petit → peu", example:"Il chante bien. Je me sens mal." },
        ],
        delfTips:[{ level:"高", label:"书面表达加分项", content:"正确使用副词能大幅提升书面表达得分，DELF A2书面表达「语言丰富性」是重要评分维度。" }]
      },
      { id:19, title:"Le sport et le corps", chinese:"运动与身体",
        keyPoints:[
          { type:"grammaire", label:"代词式动词的复合过去时", content:"se + être + 过去分词\n过去分词与主语性数配合", example:"Je me suis levé(e). Elle s'est blessée. Ils se sont entraînés." },
          { type:"grammaire", label:"pour + 不定式（目的状语）", content:"pour + inf. = 为了做某事", example:"Je fais du sport pour rester en forme. Je cours pour maigrir." },
          { type:"vocabulaire", label:"运动表达", content:"faire du jogging/du vélo/de la natation/de la gym\njouer au football/au tennis/au basketball\ns'entraîner, participer à, une compétition" },
        ],
        delfTips:[{ level:"中", label:"口试常见话题", content:"运动和健康生活方式是口试口头陈述常见话题。" }]
      },
      { id:20, title:"Bien manger", chinese:"健康饮食",
        keyPoints:[
          { type:"grammaire", label:"比较级", content:"plus + adj/adv + que（更…）\nmoins + adj/adv + que（不如…）\naussi + adj/adv + que（同样…）", example:"Les légumes sont plus sains que les frites. Je mange moins vite que toi." },
          { type:"grammaire", label:"最高级", content:"le/la/les plus + adj（最…）\nle/la/les moins + adj（最不…）\n不规则：bon→le meilleur, mauvais→le pire", example:"C'est le plat le plus délicieux. C'est la recette la moins difficile." },
          { type:"vocabulaire", label:"营养与饮食", content:"équilibré, varié, sain/malsain, les protéines, les glucides, les lipides, les vitamines, bio/naturel" },
        ],
        delfTips:[{ level:"中", label:"比较类写作", content:"比较级/最高级是描述和评价事物的重要工具，不规则变化：bon→meilleur（非 plus bon）。" }]
      },
    ]
  },
  {
    id:6, title:"Travail et formation", chinese:"工作与学习", color:"#a78bfa",
    lessons:[
      { id:21, title:"Chercher un emploi", chinese:"求职",
        keyPoints:[
          { type:"grammaire", label:"关系代词 qui / que", content:"qui = 主语关系代词 | que = 宾语关系代词", example:"C'est le poste qui m'intéresse. C'est le candidat que nous cherchons." },
          { type:"vocabulaire", label:"求职相关词汇", content:"un CV, une lettre de motivation, un entretien, un poste, les compétences, l'expérience professionnelle, un CDI/CDD, le salaire" },
        ],
        delfTips:[{ level:"高", label:"书面表达常考", content:"求职信是DELF A2书面表达最常见题型，注意礼貌格式和条件式的使用。" }]
      },
      { id:22, title:"Au bureau", chinese:"在办公室",
        keyPoints:[
          { type:"grammaire", label:"代词 y（替换 à + 地点/事物）", content:"y 替换 à + 地点 或 à + 事物，置于动词前", example:"Tu vas au bureau ? – Oui, j'y vais à 9h.\nTu penses à ce projet ? – Oui, j'y pense." },
          { type:"grammaire", label:"en vs y（核心区别）", content:"en = de + 事物/量词\ny = à/dans/en + 地点 或 à + 事物", example:"Du café ? – J'en prends.\nAu bureau ? – J'y vais." },
          { type:"vocabulaire", label:"办公室常用词汇", content:"une réunion, un rendez-vous, un collègue, envoyer un mail, imprimer, sauvegarder, urgent, un délai" },
        ],
        delfTips:[{ level:"中", label:"代词考点", content:"代词 y 和 en 的区别是A2语法重点考点。" }]
      },
      { id:23, title:"La formation", chinese:"培训与进修",
        keyPoints:[
          { type:"grammaire", label:"简单将来时 futur simple", content:"构成：不定式 + 词尾 -ai/-as/-a/-ons/-ez/-ont\n不规则词干：être→ser-, avoir→aur-, aller→ir-, faire→fer-, venir→viendr-", example:"Je partirai demain. Nous aurons une réunion." },
          { type:"grammaire", label:"si + présent → futur simple（条件句）", content:"表达真实条件：如果…（将来）就会…", example:"Si tu travailles bien, tu réussiras. Si j'ai le temps, j'irai." },
        ],
        delfTips:[{ level:"高", label:"写作提升句型", content:"Futur simple 用于表达计划、预测、承诺，适当使用能提升书面表达分数。" }]
      },
      { id:24, title:"Les études", chinese:"学习与教育",
        keyPoints:[
          { type:"grammaire", label:"虚拟式 subjonctif présent（基础）", content:"构成：ils 的现在时词干 + -e/-es/-e/-ions/-iez/-ent\n常用触发词：il faut que, je veux que", example:"Il faut que tu fasses tes devoirs. Je veux qu'il vienne." },
          { type:"grammaire", label:"常用不规则虚拟式", content:"être→soit/sois, avoir→ait/aie, aller→aille, faire→fasse, pouvoir→puisse, venir→vienne" },
        ],
        delfTips:[{ level:"中", label:"A2只需基础", content:"A2阶段虚拟式只需掌握 il faut que + subjonctif，正确使用可在写作中加分。" }]
      },
    ]
  },
  {
    id:7, title:"Voyages", chinese:"旅行", color:"#fb923c",
    lessons:[
      { id:25, title:"Préparer un voyage", chinese:"准备旅行",
        keyPoints:[
          { type:"grammaire", label:"国家/城市介词（高频考点）", content:"en + 阴性国家: en France, en Chine, en Espagne\nau + 阳性国家: au Japon, au Canada\naux + 复数国家: aux États-Unis\nà + 城市: à Paris, à Tokyo", example:"Je vais en France, au Japon, aux États-Unis, à Londres." },
          { type:"vocabulaire", label:"旅行准备词汇", content:"réserver, un billet (aller-retour), un hôtel, un passeport, une valise, les bagages, une assurance voyage" },
        ],
        delfTips:[{ level:"高", label:"高频考点", content:"国家介词是DELF A2语法/写作最常见考点之一，必须背熟 en/au/aux/à 的选用规则。" }]
      },
      { id:26, title:"À l'hôtel", chinese:"在酒店",
        keyPoints:[
          { type:"grammaire", label:"COD 直接宾语代词 le/la/les", content:"替换直接宾语，置于动词前\n复合时态：过去分词需与COD性数配合", example:"Tu as réservé la chambre ? – Oui, je l'ai réservée. (配合：réservée)" },
          { type:"vocabulaire", label:"酒店相关词汇", content:"la réception, une chambre simple/double, la clé, le petit-déjeuner inclus, l'ascenseur, le wi-fi gratuit" },
        ],
        delfTips:[{ level:"高", label:"COD配合易错", content:"复合过去时中COD前置时，过去分词性数配合是高频失分点：je l'ai vue（fém.）。" }]
      },
      { id:27, title:"Les vacances", chinese:"假期",
        keyPoints:[
          { type:"grammaire", label:"imparfait + passé composé 配合叙事", content:"imparfait = 背景、天气、状态描写\npassé composé = 具体发生的事件动作", example:"Il faisait beau et nous étions heureux quand soudain il a commencé à pleuvoir." },
          { type:"vocabulaire", label:"假期度假词汇", content:"la mer, la montagne, la campagne, se détendre, se bronzer, faire de la randonnée, visiter, découvrir, un souvenir" },
        ],
        delfTips:[{ level:"高", label:"叙事写作标准模式", content:"imparfait 描述背景 + passé composé 叙述事件是A2写作叙事的标准结构，DELF必考。" }]
      },
      { id:28, title:"Raconter un voyage", chinese:"讲述旅行经历",
        keyPoints:[
          { type:"grammaire", label:"叙事连词与逻辑连接词", content:"顺序: d'abord, ensuite, puis, après, enfin, finalement\n递进: en plus, de plus\n转折: mais, par contre, pourtant, cependant", example:"D'abord, nous avons visité le Louvre. Ensuite, nous avons dîné à Montmartre." },
          { type:"phrasebook", label:"表达感受与评价", content:"C'était magnifique/incroyable/décevant/inoubliable !\nJ'ai adoré / Je n'ai pas trop aimé.\nJe recommande vivement.\nLa prochaine fois, je voudrais..." },
        ],
        delfTips:[{ level:"高", label:"口试单独陈述", content:"用连词组织旅行叙述是口试单独陈述部分的核心能力，评分中「连贯性」是重要维度。" }]
      },
    ]
  },
  {
    id:8, title:"Les achats", chinese:"购物消费", color:"#f87171",
    lessons:[
      { id:29, title:"Dans les magasins", chinese:"在商店",
        keyPoints:[
          { type:"grammaire", label:"COI 间接宾语代词 lui / leur", content:"lui = à + 单数人 | leur = à + 复数人，置于动词前", example:"Je parle à Marc → Je lui parle. J'écris à mes parents → Je leur écris." },
          { type:"vocabulaire", label:"购物套语", content:"Je cherche… / Vous avez… en taille M ? / Ça coûte combien ? / C'est trop cher. / Je le/la prends." },
        ],
        delfTips:[{ level:"中", label:"口试角色扮演", content:"购物是口试角色扮演最常见场景，准备：询问尺码、颜色、价格、付款方式。" }]
      },
      { id:30, title:"Mode et vêtements", chinese:"时尚与服装",
        keyPoints:[
          { type:"vocabulaire", label:"服装与时尚词汇", content:"un manteau, un pull, une veste, un jean, une robe, une jupe, des chaussures\nla taille (vêtement), la pointure (chaussure), la couleur, la matière" },
          { type:"grammaire", label:"双宾语代词顺序", content:"me/te/nous/vous + le/la/les\nlui/leur + le/la/les", example:"Je te le donne. Il la lui offre. Nous les leur envoyons." },
        ],
        delfTips:[]
      },
      { id:31, title:"Le budget", chinese:"预算与金钱",
        keyPoints:[
          { type:"grammaire", label:"条件式现在时（假设，与现实相反）", content:"si + imparfait → conditionnel présent\n= 如果…（现在/将来）就会…", example:"Si j'avais de l'argent, je voyagerais. Si tu voulais, tu pourrais partir." },
          { type:"vocabulaire", label:"金融与预算词汇", content:"un compte (en banque), dépenser, économiser/épargner, le loyer, les charges, le budget mensuel, un crédit" },
        ],
        delfTips:[{ level:"高", label:"假设句型加分", content:"si + imparfait + conditionnel 是A2→B1过渡语法，在写作中适当使用可明显提升分数。" }]
      },
      { id:32, title:"Internet et médias", chinese:"网络与媒体",
        keyPoints:[
          { type:"grammaire", label:"被动语态（入门）", content:"être + 过去分词（+ par + 施动者）", example:"Ce film a été tourné en France. Le site a été créé en 2010." },
          { type:"vocabulaire", label:"数字媒体词汇", content:"un site web, les réseaux sociaux, télécharger, poster/publier, partager, un abonnement, une application (appli)" },
        ],
        delfTips:[]
      },
    ]
  },
  {
    id:9, title:"Société et culture", chinese:"社会与文化", color:"#38bdf8",
    lessons:[
      { id:33, title:"L'environnement", chinese:"环境与生态",
        keyPoints:[
          { type:"grammaire", label:"il faudrait + 不定式（委婉建议）", content:"il faudrait（条件式）= 应该… 比 il faut 更委婉", example:"Il faudrait recycler plus. Il faudrait utiliser les transports en commun." },
          { type:"vocabulaire", label:"环保词汇", content:"recycler, les déchets, trier, la pollution, l'énergie renouvelable, le réchauffement climatique, économiser l'eau/l'énergie" },
        ],
        delfTips:[{ level:"高", label:"高频写作话题", content:"环境问题是DELF A2/B1最常见写作话题，准备模板：① 描述问题 ② 提出解决方案（il faudrait…）。" }]
      },
      { id:34, title:"La vie associative", chinese:"社团与公益",
        keyPoints:[
          { type:"grammaire", label:"副动词 gérondif", content:"构成：en + 现在分词（nous 现在时词干 + -ant）\n表示：同时进行的动作 / 方式 / 条件", example:"Il apprend le français en regardant des films. En travaillant plus, tu réussiras." },
          { type:"vocabulaire", label:"社团公益词汇", content:"une association, bénévole, faire du bénévolat, adhérer, s'engager, les membres, une cotisation" },
        ],
        delfTips:[{ level:"中", label:"副动词加分", content:"副动词 gérondif 是B1水平语法，在A2写作中使用可大幅提升语言丰富性评分。" }]
      },
      { id:35, title:"Fêtes et traditions", chinese:"节日与传统",
        keyPoints:[
          { type:"grammaire", label:"间接引语 discours indirect（现在时）", content:"dire que + 陈述句\ndemander si + 疑问句\ndemander de + 不定式", example:"Il dit qu'il est fatigué. Elle demande si tu viens. Je lui demande de venir." },
          { type:"vocabulaire", label:"节日传统词汇", content:"Noël, le Nouvel An, Pâques, la Fête Nationale (14 juillet), célébrer, un cadeau, se réunir, une coutume, des feux d'artifice" },
        ],
        delfTips:[{ level:"中", label:"间接引语", content:"间接引语是A2→B1过渡考点，在描述别人话语时使用，让写作更显成熟。" }]
      },
      { id:36, title:"Bilan et révision A2", chinese:"A2 总复习",
        keyPoints:[
          { type:"grammaire", label:"A2核心语法总结", content:"① PC（avoir/être）vs Imparfait\n② Futur proche vs Futur simple\n③ Adverbes en -ment\n④ Pronoms COD/COI/y/en\n⑤ Comparatif/Superlatif\n⑥ Conditionnel présent（礼貌+假设）", example:"综合运用，见各课知识点" },
          { type:"phrasebook", label:"DELF A2 口试必备套语", content:"Selon moi… / À mon avis… / Je pense que…\nD'un côté… d'un autre côté…\nEn effet… / Par exemple… / Pour conclure…" },
          { type:"phrasebook", label:"DELF A2 写作必备套语", content:"Je vous écris pour… / Je me permets de vous contacter…\nJe vous serais reconnaissant(e) de bien vouloir…\nDans l'attente de votre réponse, veuillez agréer mes salutations distinguées." },
        ],
        delfTips:[{ level:"高", label:"DELF A2 全面备考", content:"DELF A2考试4模块：听力 · 阅读 · 书面表达 · 口试\n每模块满分25分，总分≥50且每模块≥5分通过。" }]
      },
    ]
  },
];

// ═══════════════════════════════════════════════════════════
//  API KEY GATE
// ═══════════════════════════════════════════════════════════
function ApiKeyGate({ onUnlock }) {
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [testing, setTesting] = useState(false);

  async function handleSubmit() {
    if (!key.trim().startsWith("sk-ant-")) { setError("请输入有效的 Anthropic API Key（以 sk-ant- 开头）"); return; }
    setTesting(true); setError("");
    try {
      await callClaude("Reply with OK only.", "test", key.trim());
      saveData("fla_apikey", key.trim());
      onUnlock(key.trim());
    } catch(e) {
      setError("Key 验证失败，请检查是否正确，或确认账户有余额。");
    }
    setTesting(false);
  }

  return (
    <div style={{ minHeight:"100vh", background:"#070b14", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');`}</style>
      <div style={{ width:"100%", maxWidth:440, padding:32 }}>
        <div style={{ textAlign:"center", marginBottom:40 }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🇫🇷</div>
          <div style={{ fontFamily:"'Playfair Display',serif", fontSize:28, color:"#f0e6c8", fontWeight:700, marginBottom:8 }}>你好法语 2</div>
          <div style={{ color:"#64748b", fontSize:14 }}>A2 学习系统 · 个人版</div>
        </div>
        <div style={{ background:"#0d111d", border:"1px solid #1e2740", borderRadius:16, padding:28 }}>
          <div style={{ fontSize:13, color:"#94a3b8", marginBottom:6, fontWeight:500 }}>Anthropic API Key</div>
          <input
            type="password"
            value={key}
            onChange={e => setKey(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            placeholder="sk-ant-api03-..."
            style={{ width:"100%", background:"#070b14", border:"1.5px solid #1e2740", borderRadius:10, color:"#e2e8f0", fontSize:14, padding:"12px 16px", fontFamily:"'DM Sans',sans-serif", marginBottom:8 }}
          />
          {error && <div style={{ color:"#f87171", fontSize:12, marginBottom:12 }}>{error}</div>}
          <button
            onClick={handleSubmit}
            disabled={testing}
            style={{ width:"100%", background:"linear-gradient(135deg,#d4af37,#a0522d)", border:"none", color:"#070b14", borderRadius:10, padding:"12px", cursor:"pointer", fontSize:14, fontWeight:700, fontFamily:"'DM Sans',sans-serif", marginTop:8, opacity: testing ? .7 : 1 }}>
            {testing ? "验证中…" : "进入学习"}
          </button>
          <div style={{ marginTop:16, fontSize:12, color:"#475569", lineHeight:1.7 }}>
            🔐 Key 只存储在你自己的浏览器本地（localStorage），不会上传到任何服务器。<br/>
            📌 获取 Key：<a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color:"#d4af37" }}>console.anthropic.com</a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
//  MAIN APP
// ═══════════════════════════════════════════════════════════
export default function App() {
  const [apiKey, setApiKey] = useState(() => loadData("fla_apikey", null));
  const [view, setView] = useState({ type: "dashboard" });
  const [progress, setProgress] = useState(() => loadData("fla_progress", {}));
  const [sidebarOpen, setSidebarOpen] = useState(true);

  async function updateProgress(key, val) {
    const np = { ...progress, [key]: val };
    setProgress(np);
    saveData("fla_progress", np);
  }

  if (!apiKey) return <ApiKeyGate onUnlock={k => setApiKey(k)} />;

  const totalLessons = 36;
  const visitedCount = CURRICULUM.flatMap(u => u.lessons).filter(l => progress[`L_${l.id}`]?.visited).length;
  const completedCount = CURRICULUM.flatMap(u => u.lessons).filter(l => progress[`L_${l.id}`]?.exerciseDone).length;
  const testedUnits = CURRICULUM.filter(u => progress[`UT_${u.id}`]?.done).length;
  const overallPct = Math.round(completedCount / totalLessons * 100);
  const sideW = sidebarOpen ? 270 : 56;

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"#070b14", fontFamily:"'DM Sans',sans-serif", color:"#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#2d3748;border-radius:99px}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .anim{animation:fadeUp .3s ease}
        .nav-item:hover{background:rgba(255,255,255,.05)!important}
        .lesson-row:hover{background:rgba(255,255,255,.04)!important}
        .card-hover:hover{transform:translateY(-2px);box-shadow:0 8px 30px rgba(0,0,0,.4)!important}
        .btn:hover{opacity:.88;transform:translateY(-1px)}
        .btn:active{transform:translateY(0)}
        input:focus{outline:none!important;border-color:#d4af37!important;box-shadow:0 0 0 2px rgba(212,175,55,.2)!important}
      `}</style>

      {/* SIDEBAR */}
      <aside style={{ width:sideW, minWidth:sideW, background:"#0d111d", borderRight:"1px solid #1e2740", display:"flex", flexDirection:"column", position:"fixed", top:0, left:0, bottom:0, zIndex:100, transition:"width .25s ease", overflow:"hidden" }}>
        <div style={{ padding:"16px 12px", borderBottom:"1px solid #1e2740", display:"flex", alignItems:"center", gap:10, cursor:"pointer" }} onClick={() => setView({type:"dashboard"})}>
          <div style={{ width:32, height:32, borderRadius:8, background:"linear-gradient(135deg,#d4af37,#a0522d)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>🇫🇷</div>
          {sidebarOpen && <div><div style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:15, color:"#f0e6c8", lineHeight:1 }}>你好法语 2</div><div style={{ fontSize:11, color:"#64748b", marginTop:2 }}>A2 学习系统</div></div>}
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background:"transparent", border:"none", color:"#64748b", cursor:"pointer", padding:"8px", textAlign:"center", fontSize:16 }}>
          {sidebarOpen ? "◀" : "▶"}
        </button>
        <div style={{ flex:1, overflowY:"auto", padding:"4px 0" }}>
          <NavItem icon="🏠" label="首页总览" active={view.type==="dashboard"} open={sidebarOpen} onClick={() => setView({type:"dashboard"})} />
          <NavItem icon="🏆" label="综合测试" active={view.type==="comprehensiveTest"} open={sidebarOpen} onClick={() => setView({type:"comprehensiveTest"})} done={progress["COMP_TEST"]?.done} />
          {CURRICULUM.map(unit => (
            <UnitNavSection key={unit.id} unit={unit} view={view} setView={setView} progress={progress} open={sidebarOpen} />
          ))}
        </div>
        {sidebarOpen && (
          <div style={{ padding:"12px 16px", borderTop:"1px solid #1e2740" }}>
            <button onClick={() => { saveData("fla_apikey", null); setApiKey(null); }}
              style={{ background:"transparent", border:"none", color:"#475569", cursor:"pointer", fontSize:11, fontFamily:"'DM Sans',sans-serif" }}>
              🔑 更换 API Key
            </button>
          </div>
        )}
      </aside>

      {/* MAIN */}
      <main style={{ marginLeft:sideW, flex:1, minHeight:"100vh", transition:"margin-left .25s ease" }}>
        {view.type==="dashboard" && <Dashboard curriculum={CURRICULUM} progress={progress} setView={setView} visitedCount={visitedCount} completedCount={completedCount} testedUnits={testedUnits} overallPct={overallPct} totalLessons={totalLessons} />}
        {view.type==="lesson" && <LessonView unitId={view.unitId} lessonId={view.lessonId} curriculum={CURRICULUM} progress={progress} updateProgress={updateProgress} setView={setView} apiKey={apiKey} />}
        {view.type==="unitTest" && <UnitTest unitId={view.unitId} curriculum={CURRICULUM} progress={progress} updateProgress={updateProgress} setView={setView} apiKey={apiKey} />}
        {view.type==="comprehensiveTest" && <ComprehensiveTest curriculum={CURRICULUM} progress={progress} updateProgress={updateProgress} setView={setView} apiKey={apiKey} />}
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, open, onClick, done }) {
  return (
    <div className="nav-item" onClick={onClick}
      style={{ padding:"8px 12px", cursor:"pointer", display:"flex", alignItems:"center", gap:10, borderRadius:6, margin:"2px 6px", background: active ? "rgba(212,175,55,.15)" : "transparent", color: active ? "#d4af37" : "#94a3b8" }}>
      <span style={{ fontSize:16, flexShrink:0 }}>{done ? "★" : icon}</span>
      {open && <span style={{ fontSize:13, fontWeight:500 }}>{label}</span>}
    </div>
  );
}

function UnitNavSection({ unit, view, setView, progress, open }) {
  const [expanded, setExpanded] = useState(view.unitId === unit.id);
  const doneCount = unit.lessons.filter(l => progress[`L_${l.id}`]?.exerciseDone).length;
  return (
    <div>
      <div onClick={() => setExpanded(!expanded)} className="nav-item"
        style={{ padding:"8px 12px", cursor:"pointer", display:"flex", alignItems:"center", gap:8, borderRadius:6, margin:"2px 6px" }}>
        <div style={{ width:8, height:8, borderRadius:"50%", background:unit.color, flexShrink:0 }} />
        {open && <>
          <span style={{ fontSize:12, color:"#cbd5e1", flex:1, fontWeight:500 }}>U{unit.id} {unit.chinese}</span>
          <span style={{ fontSize:11, color:unit.color }}>{doneCount}/{unit.lessons.length}</span>
          <span style={{ fontSize:11, color:"#475569" }}>{expanded ? "▾" : "▸"}</span>
        </>}
      </div>
      {expanded && open && (
        <div style={{ marginLeft:20 }}>
          {unit.lessons.map(l => {
            const p = progress[`L_${l.id}`] || {};
            const active = view.type==="lesson" && view.lessonId===l.id;
            return (
              <div key={l.id} className="lesson-row" onClick={() => setView({type:"lesson",unitId:unit.id,lessonId:l.id})}
                style={{ padding:"5px 8px", cursor:"pointer", display:"flex", alignItems:"center", gap:6, borderRadius:5, margin:"1px 4px", background: active ? `${unit.color}20` : "transparent" }}>
                <span style={{ fontSize:11, width:14, color: p.exerciseDone ? "#34d399" : p.visited ? "#fbbf24" : "#475569" }}>
                  {p.exerciseDone ? "✓" : p.visited ? "·" : "○"}
                </span>
                <span style={{ fontSize:12, color: active ? "#e2e8f0" : "#64748b" }}>L{l.id} {l.chinese}</span>
              </div>
            );
          })}
          <div className="lesson-row" onClick={() => setView({type:"unitTest",unitId:unit.id})}
            style={{ padding:"5px 8px", cursor:"pointer", display:"flex", alignItems:"center", gap:6, borderRadius:5, margin:"1px 4px",
              background: view.type==="unitTest" && view.unitId===unit.id ? `${unit.color}20` : "transparent" }}>
            <span style={{ fontSize:11, width:14, color: progress[`UT_${unit.id}`]?.done ? "#fbbf24" : "#475569" }}>
              {progress[`UT_${unit.id}`]?.done ? "★" : "◇"}
            </span>
            <span style={{ fontSize:12, color:"#64748b" }}>单元测试</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Dashboard ───
function Dashboard({ curriculum, progress, setView, visitedCount, completedCount, testedUnits, overallPct, totalLessons }) {
  return (
    <div className="anim" style={{ maxWidth:900, margin:"0 auto", padding:"40px 32px" }}>
      <div style={{ marginBottom:40 }}>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"2.2rem", fontWeight:700, color:"#f0e6c8", lineHeight:1.2, marginBottom:8 }}>Bonjour ! 📖</div>
        <div style={{ color:"#64748b", fontSize:14 }}>你好法语2 · A2级别 · 9单元 · 36课</div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:40 }}>
        {[
          { label:"已浏览课文", val:visitedCount, total:totalLessons, icon:"📖", color:"#a78bfa" },
          { label:"已完成练习", val:completedCount, total:totalLessons, icon:"✏️", color:"#34d399" },
          { label:"单元测试完成", val:testedUnits, total:9, icon:"📝", color:"#fbbf24" },
          { label:"整体进度", val:overallPct+"%", icon:"🎯", color:"#f87171" },
        ].map((s,i) => (
          <div key={i} className="card-hover" style={{ background:"#0d111d", border:"1px solid #1e2740", borderRadius:14, padding:"20px 16px", transition:"all .2s" }}>
            <div style={{ fontSize:24, marginBottom:8 }}>{s.icon}</div>
            <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"1.8rem", fontWeight:700, color:s.color }}>{s.val}</div>
            {s.total && <div style={{ fontSize:11, color:"#475569", marginTop:2 }}>/ {s.total}</div>}
            <div style={{ fontSize:12, color:"#64748b", marginTop:6 }}>{s.label}</div>
          </div>
        ))}
      </div>
      <div style={{ background:"#0d111d", border:"1px solid #1e2740", borderRadius:14, padding:"20px 24px", marginBottom:40 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:12 }}>
          <span style={{ fontSize:13, color:"#94a3b8", fontWeight:500 }}>整体学习进度</span>
          <span style={{ fontSize:13, color:"#d4af37", fontWeight:600 }}>{overallPct}%</span>
        </div>
        <div style={{ height:6, background:"#1e2740", borderRadius:99, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${overallPct}%`, background:"linear-gradient(90deg,#d4af37,#a0522d)", borderRadius:99, transition:"width .5s ease" }} />
        </div>
      </div>
      <div style={{ background:"linear-gradient(135deg,#0d111d,#12182a)", border:"1px solid #2d4a6b", borderRadius:14, padding:"20px 24px", marginBottom:40 }}>
        <div style={{ display:"flex", gap:16, alignItems:"flex-start" }}>
          <span style={{ fontSize:28 }}>🎓</span>
          <div>
            <div style={{ fontSize:14, fontWeight:600, color:"#60a5fa", marginBottom:6 }}>DELF A2 备考提示</div>
            <div style={{ fontSize:12, color:"#64748b", lineHeight:1.8 }}>
              DELF A2 分为4个模块：听力 · 阅读 · 书面表达 · 口语。每模块25分，总分≥50且每模块≥5分即通过。<br/>
              📌 各课标有 <span style={{ color:"#f87171", fontWeight:600 }}>🔥高</span> 和 <span style={{ color:"#fbbf24", fontWeight:600 }}>⚡中</span> 优先级的 DELF 考点，重点突击标为「高」的内容。
            </div>
          </div>
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
        {curriculum.map(unit => {
          const done = unit.lessons.filter(l => progress[`L_${l.id}`]?.exerciseDone).length;
          const pct = Math.round(done / unit.lessons.length * 100);
          return (
            <div key={unit.id} className="card-hover" style={{ background:"#0d111d", border:`1px solid ${unit.color}30`, borderRadius:14, padding:20, cursor:"pointer", transition:"all .2s" }}
              onClick={() => setView({type:"lesson",unitId:unit.id,lessonId:unit.lessons[0].id})}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                <div style={{ fontSize:11, fontWeight:600, color:unit.color, textTransform:"uppercase", letterSpacing:".08em" }}>Unit {unit.id}</div>
                {progress[`UT_${unit.id}`]?.done && <span style={{ fontSize:11, color:"#fbbf24" }}>★ 已测试</span>}
              </div>
              <div style={{ fontFamily:"'Playfair Display',serif", fontSize:14, color:"#f0e6c8", marginBottom:4 }}>{unit.title}</div>
              <div style={{ fontSize:12, color:"#64748b", marginBottom:14 }}>{unit.chinese}</div>
              <div style={{ height:3, background:"#1e2740", borderRadius:99, overflow:"hidden", marginBottom:6 }}>
                <div style={{ height:"100%", width:`${pct}%`, background:unit.color, borderRadius:99 }} />
              </div>
              <div style={{ fontSize:11, color:"#475569" }}>{done}/{unit.lessons.length} 课完成</div>
            </div>
          );
        })}
        <div className="card-hover" style={{ background:"#0d111d", border:"1px solid #d4af3740", borderRadius:14, padding:20, cursor:"pointer", transition:"all .2s", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}
          onClick={() => setView({type:"comprehensiveTest"})}>
          <div style={{ fontSize:36, marginBottom:10 }}>🏆</div>
          <div style={{ fontFamily:"'Playfair Display',serif", fontSize:14, color:"#f0e6c8", marginBottom:4 }}>全册综合考试</div>
          <div style={{ fontSize:12, color:"#64748b" }}>覆盖所有单元</div>
        </div>
      </div>
    </div>
  );
}

// ─── Lesson View ───
function LessonView({ unitId, lessonId, curriculum, progress, updateProgress, setView, apiKey }) {
  const unit = curriculum.find(u => u.id === unitId);
  const lesson = unit?.lessons.find(l => l.id === lessonId);
  const [tab, setTab] = useState("keypoints");
  const lk = `L_${lessonId}`;

  useEffect(() => {
    if (!progress[lk]?.visited) updateProgress(lk, { ...progress[lk], visited:true });
  }, [lessonId]);

  if (!lesson) return null;
  const idx = unit.lessons.findIndex(l => l.id === lessonId);
  const prev = idx > 0 ? unit.lessons[idx-1] : null;
  const next = idx < unit.lessons.length-1 ? unit.lessons[idx+1] : null;
  const typeColor = { grammaire:"#a78bfa", vocabulaire:"#34d399", phrasebook:"#fbbf24" };
  const typeLabel = { grammaire:"语法", vocabulaire:"词汇", phrasebook:"句型" };

  return (
    <div className="anim" style={{ maxWidth:820, margin:"0 auto", padding:"40px 32px" }}>
      <div style={{ marginBottom:32 }}>
        <div style={{ fontSize:12, color:unit.color, fontWeight:600, letterSpacing:".12em", textTransform:"uppercase", marginBottom:8 }}>Unit {unit.id} · {unit.title}</div>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"2rem", color:"#f0e6c8", fontWeight:700, lineHeight:1.2, marginBottom:6 }}>L{lesson.id}. {lesson.title}</div>
        <div style={{ fontSize:14, color:"#64748b" }}>{lesson.chinese}</div>
      </div>
      <div style={{ display:"flex", gap:4, marginBottom:28, borderBottom:"1px solid #1e2740" }}>
        {[{ id:"keypoints",label:"📋 知识点" },{ id:"vocab",label:"📚 词汇" },{ id:"exercises",label:"✏️ 练习" },{ id:"delf",label:"🎓 DELF重点" }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ background:"transparent", border:"none", cursor:"pointer", padding:"10px 18px", fontSize:13, fontWeight:500,
              color: tab===t.id ? "#d4af37" : "#475569", borderBottom: tab===t.id ? "2px solid #d4af37" : "2px solid transparent",
              marginBottom:-1, transition:"color .15s", fontFamily:"'DM Sans',sans-serif" }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "keypoints" && lesson.keyPoints.map((kp, i) => (
        <div key={i} style={{ background:"#0d111d", border:"1px solid #1e2740", borderRadius:14, padding:24, marginBottom:16, animation:`fadeUp .3s ease ${i*.05}s both` }}>
          <div style={{ display:"flex", gap:10, alignItems:"flex-start", marginBottom:16 }}>
            <span style={{ background:`${typeColor[kp.type]||"#64748b"}20`, color:typeColor[kp.type]||"#64748b", padding:"2px 10px", borderRadius:99, fontSize:11, fontWeight:600, flexShrink:0 }}>
              {typeLabel[kp.type]||kp.type}
            </span>
            <span style={{ fontSize:15, fontWeight:600, color:"#e2e8f0" }}>{kp.label}</span>
          </div>
          <div style={{ background:"#070b14", borderRadius:10, padding:"14px 16px", marginBottom:kp.example?12:0 }}>
            <pre style={{ fontFamily:"'DM Sans',sans-serif", fontSize:13, color:"#94a3b8", lineHeight:1.8, whiteSpace:"pre-wrap" }}>{kp.content}</pre>
          </div>
          {kp.example && (
            <div style={{ borderLeft:`3px solid ${typeColor[kp.type]||"#64748b"}`, paddingLeft:14, marginTop:12 }}>
              <div style={{ fontSize:11, color:"#475569", marginBottom:4, textTransform:"uppercase", letterSpacing:".08em" }}>例句</div>
              <pre style={{ fontFamily:"'DM Sans',sans-serif", fontSize:13, color:"#cbd5e1", lineHeight:1.8, whiteSpace:"pre-wrap", fontStyle:"italic" }}>{kp.example}</pre>
            </div>
          )}
        </div>
      ))}

      {tab === "vocab" && <VocabPanel lesson={lesson} unit={unit} progress={progress} updateProgress={updateProgress} lessonKey={lk} apiKey={apiKey} />}
      {tab === "exercises" && <ExercisePanel lesson={lesson} unit={unit} progress={progress} updateProgress={updateProgress} lessonKey={lk} apiKey={apiKey} />}

      {tab === "delf" && (
        <div>
          {lesson.delfTips.length === 0 ? (
            <div style={{ textAlign:"center", padding:60, color:"#475569" }}><div style={{ fontSize:32, marginBottom:12 }}>📖</div>本课暂无特别 DELF 考点标注</div>
          ) : lesson.delfTips.map((tip, i) => (
            <div key={i} style={{ background: tip.level==="高" ? "rgba(248,113,113,.08)" : "rgba(251,191,36,.06)", border:`1px solid ${tip.level==="高" ? "#f87171" : "#fbbf24"}40`, borderRadius:14, padding:24, marginBottom:16 }}>
              <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:12 }}>
                <span style={{ background:tip.level==="高"?"#f87171":"#fbbf24", color:"#070b14", padding:"2px 10px", borderRadius:99, fontSize:11, fontWeight:700 }}>
                  {tip.level==="高" ? "🔥 DELF重点" : "⚡ DELF考点"}
                </span>
                <span style={{ fontSize:14, fontWeight:600, color:"#e2e8f0" }}>{tip.label}</span>
              </div>
              <pre style={{ fontFamily:"'DM Sans',sans-serif", fontSize:13, color:"#94a3b8", lineHeight:1.9, whiteSpace:"pre-wrap" }}>{tip.content}</pre>
            </div>
          ))}
        </div>
      )}

      <div style={{ display:"flex", justifyContent:"space-between", marginTop:40, paddingTop:24, borderTop:"1px solid #1e2740" }}>
        {prev ? (
          <button className="btn" onClick={() => setView({type:"lesson",unitId,lessonId:prev.id})}
            style={{ background:"transparent", border:"1px solid #1e2740", color:"#94a3b8", borderRadius:10, padding:"10px 20px", cursor:"pointer", fontSize:13, fontFamily:"'DM Sans',sans-serif", transition:"all .2s" }}>
            ← L{prev.id} {prev.chinese}
          </button>
        ) : <div/>}
        {next ? (
          <button className="btn" onClick={() => setView({type:"lesson",unitId,lessonId:next.id})}
            style={{ background:`linear-gradient(135deg,${unit.color},${unit.color}aa)`, border:"none", color:"#070b14", borderRadius:10, padding:"10px 20px", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"'DM Sans',sans-serif", transition:"all .2s" }}>
            L{next.id} {next.chinese} →
          </button>
        ) : (
          <button className="btn" onClick={() => setView({type:"unitTest",unitId})}
            style={{ background:"linear-gradient(135deg,#d4af37,#a0522d)", border:"none", color:"#070b14", borderRadius:10, padding:"10px 20px", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"'DM Sans',sans-serif", transition:"all .2s" }}>
            进入单元测试 ★
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Vocab Panel ───
function VocabPanel({ lesson, unit, progress, updateProgress, lessonKey, apiKey }) {
  const [mode, setMode] = useState("browse"); // browse | quiz
  const [quizQs, setQuizQs] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [error, setError] = useState(null);

  const masteredKey = `${lessonKey}_vocab_mastered`;
  const mastered = progress[masteredKey] || {};

  function toggleMastered(id) {
    const updated = { ...mastered, [id]: !mastered[id] };
    updateProgress(masteredKey, updated);
  }

  const vocabPoints = lesson.keyPoints.filter(kp => kp.type === "vocabulaire" || kp.type === "phrasebook");
  const grammarPoints = lesson.keyPoints.filter(kp => kp.type === "grammaire");

  // Parse vocab items from content string
  function parseVocab(content) {
    return content.split(/[,，\n]/).map(s => s.trim()).filter(s => s.length > 1 && s.length < 80);
  }

  const allVocabItems = vocabPoints.flatMap((kp, ki) =>
    parseVocab(kp.content).map((item, ii) => ({ id: `${ki}_${ii}`, text: item, group: kp.label }))
  );
  const masteredCount = allVocabItems.filter(v => mastered[v.id]).length;

  async function loadQuiz() {
    setQuizLoading(true); setError(null);
    const vocabStr = vocabPoints.map(kp => `【${kp.label}】${kp.content}`).join("\n");
    const gramStr = grammarPoints.map(kp => `【${kp.label}】${kp.content}`).join("\n");
    const prompt = `为以下法语A2课程词汇生成5道词汇专项测试题：
课程：${lesson.title}（${lesson.chinese}）
词汇内容：\n${vocabStr}
相关语法：\n${gramStr}

题目要求（随机混合以下类型）：
- 词义辨析：选出与场景最匹配的词汇
- 搭配练习：动词+名词/形容词+名词搭配
- 填入正确形式：给出词根，填入正确的性/数/动词变位形式
- 造句填空：看句子语境填入合适词汇
- 近义词辨析：区分意思相近但用法不同的词

纯JSON数组，每项：{ "type": "choice"|"fill", "question": "题目（中法文结合）", "answer": "答案", "options": ["A","B","C","D"]（仅choice需要）, "explanation": "中文解释，说明为什么这样用" }
只返回JSON数组，不要markdown。`;
    try {
      const raw = await callClaude("你是法语词汇教师，只返回纯JSON数组。", prompt, apiKey);
      setQuizQs(JSON.parse(raw)); setAnswers({}); setSubmitted(false);
    } catch(e) { setError("生成失败，请重试。"); }
    setQuizLoading(false);
  }

  function submitQuiz() {
    let c = 0;
    quizQs.forEach((q, i) => {
      const ua = (answers[i]||"").trim().toLowerCase();
      const ca = q.answer.trim().toLowerCase();
      if (ua===ca || ua.includes(ca) || ca.includes(ua)) c++;
    });
    setScore(c); setSubmitted(true);
  }

  function okQ(i) {
    const ua = (answers[i]||"").trim().toLowerCase();
    const ca = quizQs[i].answer.trim().toLowerCase();
    return ua===ca || ua.includes(ca) || ca.includes(ua);
  }

  return (
    <div>
      {/* Mode switcher */}
      <div style={{ display:"flex", gap:8, marginBottom:24 }}>
        {[{ id:"browse", label:"📂 分类记忆" }, { id:"quiz", label:"🧪 词汇测试" }].map(m => (
          <button key={m.id} onClick={() => setMode(m.id)}
            style={{ background: mode===m.id ? `${unit.color}20` : "transparent", border:`1px solid ${mode===m.id ? unit.color : "#1e2740"}`,
              color: mode===m.id ? unit.color : "#64748b", borderRadius:8, padding:"8px 18px", cursor:"pointer", fontSize:13, fontFamily:"'DM Sans',sans-serif", fontWeight:500 }}>
            {m.label}
          </button>
        ))}
      </div>

      {/* BROWSE MODE */}
      {mode === "browse" && (
        <div>
          {/* Progress bar */}
          {allVocabItems.length > 0 && (
            <div style={{ background:"#0d111d", border:"1px solid #1e2740", borderRadius:12, padding:"14px 18px", marginBottom:20, display:"flex", alignItems:"center", gap:14 }}>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                  <span style={{ fontSize:12, color:"#64748b" }}>词汇掌握进度</span>
                  <span style={{ fontSize:12, color:unit.color, fontWeight:600 }}>{masteredCount} / {allVocabItems.length}</span>
                </div>
                <div style={{ height:4, background:"#1e2740", borderRadius:99 }}>
                  <div style={{ height:"100%", width:`${allVocabItems.length ? masteredCount/allVocabItems.length*100 : 0}%`, background:unit.color, borderRadius:99, transition:"width .3s" }} />
                </div>
              </div>
              <button onClick={() => updateProgress(masteredKey, {})}
                style={{ background:"transparent", border:"none", color:"#475569", cursor:"pointer", fontSize:11, fontFamily:"'DM Sans',sans-serif", flexShrink:0 }}>
                重置
              </button>
            </div>
          )}

          {/* Vocab groups */}
          {vocabPoints.length === 0 ? (
            <div style={{ textAlign:"center", padding:40, color:"#475569" }}>本课词汇已整合在知识点中，请查看「知识点」页面</div>
          ) : vocabPoints.map((kp, ki) => {
            const items = parseVocab(kp.content);
            return (
              <div key={ki} style={{ background:"#0d111d", border:"1px solid #1e2740", borderRadius:14, padding:20, marginBottom:16, animation:`fadeUp .3s ease ${ki*.06}s both` }}>
                <div style={{ fontSize:13, fontWeight:600, color:kp.type==="phrasebook" ? "#fbbf24" : "#34d399", marginBottom:14, display:"flex", alignItems:"center", gap:8 }}>
                  <span style={{ background:kp.type==="phrasebook"?"rgba(251,191,36,.15)":"rgba(52,211,153,.15)", padding:"2px 10px", borderRadius:99, fontSize:11 }}>
                    {kp.type==="phrasebook" ? "句型" : "词汇"}
                  </span>
                  {kp.label}
                </div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
                  {items.map((item, ii) => {
                    const id = `${ki}_${ii}`;
                    const done = mastered[id];
                    return (
                      <button key={ii} onClick={() => toggleMastered(id)}
                        style={{ background: done ? `${unit.color}20` : "#070b14",
                          border:`1px solid ${done ? unit.color : "#2d3748"}`,
                          color: done ? unit.color : "#94a3b8",
                          borderRadius:8, padding:"6px 12px", cursor:"pointer", fontSize:13,
                          fontFamily:"'DM Sans',sans-serif", transition:"all .15s",
                          textDecoration: done ? "none" : "none",
                          display:"flex", alignItems:"center", gap:6 }}>
                        {done && <span style={{ fontSize:10 }}>✓</span>}
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Also show grammar key vocab */}
          {grammarPoints.filter(kp => kp.content.length < 200).length > 0 && (
            <div style={{ background:"#0d111d", border:"1px solid #1e2740", borderRadius:14, padding:20, marginBottom:16 }}>
              <div style={{ fontSize:12, color:"#475569", marginBottom:12, textTransform:"uppercase", letterSpacing:".08em" }}>语法核心词汇</div>
              {grammarPoints.map((kp, i) => (
                <div key={i} style={{ marginBottom:12 }}>
                  <div style={{ fontSize:12, color:"#a78bfa", fontWeight:600, marginBottom:6 }}>{kp.label}</div>
                  <pre style={{ fontFamily:"'DM Sans',sans-serif", fontSize:12, color:"#64748b", lineHeight:1.7, whiteSpace:"pre-wrap" }}>{kp.content}</pre>
                </div>
              ))}
            </div>
          )}

          <div style={{ fontSize:11, color:"#475569", marginTop:8, textAlign:"center" }}>
            💡 点击词汇可标记为「已掌握」，绿色 = 已掌握
          </div>
        </div>
      )}

      {/* QUIZ MODE */}
      {mode === "quiz" && (
        <div>
          {!quizQs && !quizLoading && (
            <div style={{ textAlign:"center", padding:60, background:"#0d111d", borderRadius:14, border:"1px solid #1e2740" }}>
              <div style={{ fontSize:36, marginBottom:14 }}>🧪</div>
              <div style={{ fontFamily:"'Playfair Display',serif", fontSize:17, color:"#f0e6c8", marginBottom:8 }}>词汇专项测试</div>
              <div style={{ fontSize:13, color:"#64748b", marginBottom:28, maxWidth:360, margin:"0 auto 28px" }}>
                AI出5道词汇题：搭配练习、词义辨析、填入正确形式、近义词区分
              </div>
              <button className="btn" onClick={loadQuiz}
                style={{ background:`linear-gradient(135deg,${unit.color},${unit.color}aa)`, border:"none", color:"#070b14", borderRadius:12, padding:"12px 32px", cursor:"pointer", fontSize:14, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>
                生成词汇测试
              </button>
            </div>
          )}
          {quizLoading && <Spinner color={unit.color} text="正在生成词汇测试题…" />}
          {error && <ErrorBox msg={error} onRetry={loadQuiz} />}
          {quizQs && !quizLoading && (
            <div>
              {submitted && <ScoreBanner score={score} total={quizQs.length} thresholds={[4,3]} msgs={["词汇掌握优秀！","不错，继续积累。","多复习分类记忆，再来一遍！"]} />}
              {quizQs.map((q, i) => <QuestionCard key={i} q={q} i={i} answers={answers} setAnswers={setAnswers} submitted={submitted} correct={submitted ? okQ(i) : null} accentColor={unit.color} />)}
              <div style={{ display:"flex", gap:12, marginTop:8 }}>
                {!submitted ? (
                  <>
                    <button className="btn" onClick={submitQuiz}
                      style={{ background:"linear-gradient(135deg,#d4af37,#a0522d)", border:"none", color:"#070b14", borderRadius:12, padding:"12px 28px", cursor:"pointer", fontSize:14, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>
                      提交答案
                    </button>
                    <button className="btn" onClick={() => { setQuizQs(null); setAnswers({}); setSubmitted(false); }}
                      style={{ background:"transparent", border:"1px solid #1e2740", color:"#64748b", borderRadius:12, padding:"12px 20px", cursor:"pointer", fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>
                      🔄 换一批
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn" onClick={() => { setQuizQs(null); setAnswers({}); setSubmitted(false); loadQuiz(); }}
                      style={{ background:`linear-gradient(135deg,${unit.color},${unit.color}99)`, border:"none", color:"#070b14", borderRadius:12, padding:"12px 24px", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>
                      🔄 换一批
                    </button>
                    <button className="btn" onClick={() => { setQuizQs(null); setAnswers({}); setSubmitted(false); }}
                      style={{ background:"transparent", border:"1px solid #1e2740", color:"#94a3b8", borderRadius:12, padding:"12px 20px", cursor:"pointer", fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>
                      重来一遍
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Exercise Panel ───
function ExercisePanel({ lesson, unit, progress, updateProgress, lessonKey, apiKey }) {
  const [exs, setExs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true); setError(null);
    const kp = lesson.keyPoints.map(k => `【${k.label}】${k.content}`).join("\n");
    const prompt = `为以下法语A2课程生成5道练习题：
课程：${lesson.title}（${lesson.chinese}）
知识点：\n${kp}

返回纯JSON数组，每项：{ "type": "fill"|"choice"|"translate", "question": "题目", "answer": "答案", "options": ["A","B","C","D"]（仅choice需要）, "explanation": "中文解释" }
混合题型，只返回JSON数组，不要markdown。`;
    try {
      const raw = await callClaude("你是法语教师，只返回纯JSON数组，不加任何其他内容。", prompt, apiKey);
      setExs(JSON.parse(raw)); setAnswers({}); setSubmitted(false);
    } catch(e) { setError("生成失败，请重试。"); }
    setLoading(false);
  }

  function submit() {
    let c = 0;
    exs.forEach((ex, i) => {
      const ua = (answers[i]||"").trim().toLowerCase();
      const ca = ex.answer.trim().toLowerCase();
      if (ua===ca || ua.includes(ca) || ca.includes(ua)) c++;
    });
    setScore(c); setSubmitted(true);
    if (c >= 3) updateProgress(lessonKey, { ...progress[lessonKey], exerciseDone:true, score:c });
  }

  function ok(i) {
    const ua = (answers[i]||"").trim().toLowerCase();
    const ca = exs[i].answer.trim().toLowerCase();
    return ua===ca || ua.includes(ca) || ca.includes(ua);
  }

  if (!exs && !loading) return (
    <div style={{ textAlign:"center", padding:60 }}>
      <div style={{ fontSize:40, marginBottom:16 }}>✏️</div>
      <div style={{ fontFamily:"'Playfair Display',serif", fontSize:18, color:"#f0e6c8", marginBottom:8 }}>AI 生成课后练习</div>
      <div style={{ fontSize:13, color:"#64748b", marginBottom:28 }}>基于本课知识点，自动生成5道个性化练习题</div>
      <button className="btn" onClick={load} style={{ background:`linear-gradient(135deg,${unit.color},${unit.color}aa)`, border:"none", color:"#070b14", borderRadius:12, padding:"12px 32px", cursor:"pointer", fontSize:14, fontWeight:600, fontFamily:"'DM Sans',sans-serif", transition:"all .2s" }}>
        生成练习题
      </button>
    </div>
  );
  if (loading) return <Spinner color={unit.color} text="正在生成练习题…" />;
  if (error) return <ErrorBox msg={error} onRetry={load} />;

  return (
    <div>
      {submitted && <ScoreBanner score={score} total={exs.length} thresholds={[4,3]} msgs={["优秀！本课知识点掌握扎实。","不错！再复习一下错题。","还需加强，建议重新学习知识点。"]} />}
      {exs.map((ex, i) => {
        const c = submitted ? ok(i) : null;
        return (
          <QuestionCard key={i} q={ex} i={i} answers={answers} setAnswers={setAnswers} submitted={submitted} correct={c} accentColor={unit.color} />
        );
      })}
      <div style={{ display:"flex", gap:12, marginTop:8 }}>
        {!submitted ? (
          <>
            <button className="btn" onClick={submit} style={{ background:"linear-gradient(135deg,#d4af37,#a0522d)", border:"none", color:"#070b14", borderRadius:12, padding:"12px 28px", cursor:"pointer", fontSize:14, fontWeight:600, fontFamily:"'DM Sans',sans-serif", transition:"all .2s" }}>提交答案</button>
            <button className="btn" onClick={load} style={{ background:"transparent", border:"1px solid #1e2740", color:"#64748b", borderRadius:12, padding:"12px 20px", cursor:"pointer", fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>🔄 换一批</button>
          </>
        ) : (
          <>
            <button className="btn" onClick={load} style={{ background:`linear-gradient(135deg,${unit.color},${unit.color}99)`, border:"none", color:"#070b14", borderRadius:12, padding:"12px 24px", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>🔄 换一批</button>
            <button className="btn" onClick={() => { setExs(null); setAnswers({}); setSubmitted(false); }} style={{ background:"transparent", border:"1px solid #1e2740", color:"#94a3b8", borderRadius:12, padding:"12px 20px", cursor:"pointer", fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>重来一遍</button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Unit Test ───
function UnitTest({ unitId, curriculum, progress, updateProgress, setView, apiKey }) {
  const unit = curriculum.find(u => u.id === unitId);
  const [qs, setQs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true); setError(null);
    const content = unit.lessons.map(l => `L${l.id} ${l.title}：${l.keyPoints.map(k => k.label).join("、")}`).join("\n");
    const prompt = `为法语A2单元生成10道测试题：
单元：${unit.title}（${unit.chinese}）
课程内容：\n${content}

纯JSON数组，每项：{ "type": "fill"|"choice"|"translate", "question": "题目", "answer": "答案", "options": ["A","B","C","D"]（仅choice需要）, "explanation": "中文解释", "lesson_title": "所属课" }
混合题型，覆盖所有4课，只返回JSON数组。`;
    try {
      const raw = await callClaude("你是法语教师，只返回纯JSON数组，不加任何其他内容。", prompt, apiKey);
      setQs(JSON.parse(raw)); setAnswers({}); setSubmitted(false);
    } catch(e) { setError("生成失败，请重试。"); }
    setLoading(false);
  }

  function submit() {
    let c = 0;
    qs.forEach((q, i) => {
      const ua = (answers[i]||"").trim().toLowerCase();
      const ca = q.answer.trim().toLowerCase();
      if (ua===ca || ua.includes(ca) || ca.includes(ua)) c++;
    });
    setScore(c); setSubmitted(true);
    updateProgress(`UT_${unitId}`, { done:true, score:c, total:qs.length, date:new Date().toLocaleDateString() });
  }

  function ok(i) {
    const ua = (answers[i]||"").trim().toLowerCase();
    const ca = qs[i].answer.trim().toLowerCase();
    return ua===ca || ua.includes(ca) || ca.includes(ua);
  }

  return (
    <div className="anim" style={{ maxWidth:820, margin:"0 auto", padding:"40px 32px" }}>
      <div style={{ marginBottom:32 }}>
        <div style={{ fontSize:12, color:unit.color, fontWeight:600, letterSpacing:".12em", textTransform:"uppercase", marginBottom:8 }}>单元测试</div>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"2rem", color:"#f0e6c8", fontWeight:700, marginBottom:6 }}>Unit {unit.id} · {unit.title}</div>
        <div style={{ fontSize:13, color:"#64748b" }}>涵盖 L{unit.lessons[0].id}–L{unit.lessons[3].id} · 共10题</div>
      </div>
      {!qs && !loading && (
        <div style={{ textAlign:"center", padding:80, background:"#0d111d", borderRadius:16, border:"1px solid #1e2740" }}>
          <div style={{ fontSize:40, marginBottom:16 }}>📝</div>
          <div style={{ fontFamily:"'Playfair Display',serif", fontSize:18, color:"#f0e6c8", marginBottom:8 }}>单元综合测试</div>
          <div style={{ fontSize:13, color:"#64748b", marginBottom:28 }}>AI生成10道覆盖本单元所有知识点的综合测试题</div>
          <button className="btn" onClick={load} style={{ background:`linear-gradient(135deg,${unit.color},${unit.color}99)`, border:"none", color:"#070b14", borderRadius:12, padding:"12px 32px", cursor:"pointer", fontSize:14, fontWeight:600, fontFamily:"'DM Sans',sans-serif", transition:"all .2s" }}>开始单元测试</button>
          {progress[`UT_${unitId}`]?.done && <div style={{ marginTop:20, fontSize:13, color:"#64748b" }}>上次：{progress[`UT_${unitId}`].score}/{progress[`UT_${unitId}`].total} · {progress[`UT_${unitId}`].date}</div>}
        </div>
      )}
      {loading && <Spinner color={unit.color} text="正在生成测试题…" />}
      {error && <ErrorBox msg={error} onRetry={load} />}
      {qs && !loading && (
        <div>
          {submitted && <ScoreBanner score={score} total={qs.length} thresholds={[8,6]} msgs={["优秀！本单元掌握非常扎实！","良好，继续复习薄弱语法点。","需要加强，建议重新学习本单元。"]} />}
          {qs.map((q, i) => <QuestionCard key={i} q={q} i={i} answers={answers} setAnswers={setAnswers} submitted={submitted} correct={submitted ? ok(i) : null} accentColor={unit.color} showMeta={q.lesson_title} />)}
          <div style={{ display:"flex", gap:12 }}>
            {!submitted ? (
              <button className="btn" onClick={submit} style={{ background:"linear-gradient(135deg,#d4af37,#a0522d)", border:"none", color:"#070b14", borderRadius:12, padding:"12px 32px", cursor:"pointer", fontSize:14, fontWeight:600, fontFamily:"'DM Sans',sans-serif", transition:"all .2s" }}>提交测试</button>
            ) : <>
              <button className="btn" onClick={load} style={{ background:`linear-gradient(135deg,${unit.color},${unit.color}99)`, border:"none", color:"#070b14", borderRadius:12, padding:"12px 24px", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>🔄 换一批</button>
              <button className="btn" onClick={() => { setQs(null); setAnswers({}); setSubmitted(false); }} style={{ background:"transparent", border:"1px solid #1e2740", color:"#94a3b8", borderRadius:12, padding:"12px 20px", cursor:"pointer", fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>重来一遍</button>
              <button className="btn" onClick={() => setView({type:"dashboard"})} style={{ background:`linear-gradient(135deg,${unit.color},${unit.color}99)`, border:"none", color:"#070b14", borderRadius:12, padding:"12px 24px", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>返回总览</button>
            </>}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Comprehensive Test ───
function ComprehensiveTest({ curriculum, progress, updateProgress, setView, apiKey }) {
  const [qs, setQs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true); setError(null);
    const all = curriculum.map(u => `Unit${u.id} ${u.chinese}：${u.lessons.map(l => l.keyPoints.map(k => k.label).join("、")).join("；")}`).join("\n");
    const prompt = `为法语A2综合测试生成15道题，覆盖全部9单元核心语法：
${all}

纯JSON数组，每项：{ "type": "fill"|"choice"|"translate", "question": "题目", "answer": "答案", "options": ["A","B","C","D"]（仅choice需要）, "explanation": "中文解释", "unit": "所属单元" }
重点考察：PC、imparfait、adverbes-ment、代词y/en/COD/COI、比较级、条件式、国家介词。只返回JSON数组。`;
    try {
      const raw = await callClaude("你是法语教师，只返回纯JSON数组，不加任何其他内容。", prompt, apiKey);
      setQs(JSON.parse(raw)); setAnswers({}); setSubmitted(false);
    } catch(e) { setError("生成失败，请重试。"); }
    setLoading(false);
  }

  function submit() {
    let c = 0;
    qs.forEach((q, i) => {
      const ua = (answers[i]||"").trim().toLowerCase();
      const ca = q.answer.trim().toLowerCase();
      if (ua===ca || ua.includes(ca) || ca.includes(ua)) c++;
    });
    setScore(c); setSubmitted(true);
    updateProgress("COMP_TEST", { done:true, score:c, total:qs.length, date:new Date().toLocaleDateString() });
  }

  function ok(i) {
    const ua = (answers[i]||"").trim().toLowerCase();
    const ca = qs[i].answer.trim().toLowerCase();
    return ua===ca || ua.includes(ca) || ca.includes(ua);
  }

  return (
    <div className="anim" style={{ maxWidth:820, margin:"0 auto", padding:"40px 32px" }}>
      <div style={{ marginBottom:32 }}>
        <div style={{ fontSize:12, color:"#d4af37", fontWeight:600, letterSpacing:".12em", textTransform:"uppercase", marginBottom:8 }}>综合测试</div>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"2rem", color:"#f0e6c8", fontWeight:700, marginBottom:6 }}>你好法语2 · 全册综合考试</div>
        <div style={{ fontSize:13, color:"#64748b" }}>覆盖全部9单元核心语法与词汇 · 15题</div>
      </div>
      {!qs && !loading && (
        <div style={{ textAlign:"center", padding:80, background:"#0d111d", borderRadius:16, border:"1px solid #d4af3730" }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🏆</div>
          <div style={{ fontFamily:"'Playfair Display',serif", fontSize:20, color:"#f0e6c8", marginBottom:10 }}>全册综合测试</div>
          <div style={{ fontSize:13, color:"#64748b", marginBottom:30 }}>检验你的A2整体水平，覆盖所有9单元核心语法。</div>
          <button className="btn" onClick={load} style={{ background:"linear-gradient(135deg,#d4af37,#a0522d)", border:"none", color:"#070b14", borderRadius:12, padding:"14px 40px", cursor:"pointer", fontSize:15, fontWeight:700, fontFamily:"'DM Sans',sans-serif", transition:"all .2s" }}>开始综合测试</button>
          {progress["COMP_TEST"]?.done && <div style={{ marginTop:20, fontSize:13, color:"#64748b" }}>上次：{progress["COMP_TEST"].score}/{progress["COMP_TEST"].total} · {progress["COMP_TEST"].date}</div>}
        </div>
      )}
      {loading && <Spinner color="#d4af37" text="正在生成综合测试题…" />}
      {error && <ErrorBox msg={error} onRetry={load} />}
      {qs && !loading && (
        <div>
          {submitted && <ScoreBanner score={score} total={qs.length} thresholds={[12,9]} msgs={["A2水平优秀！可以准备冲击DELF A2考试了。","良好，继续复习薄弱知识点。","建议系统复习各单元，重点突破DELF考点。"]} big />}
          {qs.map((q, i) => <QuestionCard key={i} q={q} i={i} answers={answers} setAnswers={setAnswers} submitted={submitted} correct={submitted ? ok(i) : null} accentColor="#d4af37" showMeta={q.unit} />)}
          <div style={{ display:"flex", gap:12 }}>
            {!submitted ? (
              <button className="btn" onClick={submit} style={{ background:"linear-gradient(135deg,#d4af37,#a0522d)", border:"none", color:"#070b14", borderRadius:12, padding:"12px 40px", cursor:"pointer", fontSize:15, fontWeight:700, fontFamily:"'DM Sans',sans-serif" }}>提交测试</button>
            ) : <>
              <button className="btn" onClick={load} style={{ background:"linear-gradient(135deg,#d4af37,#a0522d)", border:"none", color:"#070b14", borderRadius:12, padding:"12px 24px", cursor:"pointer", fontSize:14, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>🔄 换一批</button>
              <button className="btn" onClick={() => { setQs(null); setAnswers({}); setSubmitted(false); }} style={{ background:"transparent", border:"1px solid #1e2740", color:"#94a3b8", borderRadius:12, padding:"12px 20px", cursor:"pointer", fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>重来一遍</button>
              <button className="btn" onClick={() => setView({type:"dashboard"})} style={{ background:"linear-gradient(135deg,#d4af37,#a0522d)", border:"none", color:"#070b14", borderRadius:12, padding:"12px 24px", cursor:"pointer", fontSize:14, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>返回总览</button>
            </>}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Shared UI Components ───
function QuestionCard({ q, i, answers, setAnswers, submitted, correct, accentColor, showMeta }) {
  return (
    <div style={{ background:"#0d111d", border:`1px solid ${submitted ? (correct ? "#34d39940" : "#f8717140") : "#1e2740"}`, borderRadius:14, padding:24, marginBottom:16, animation:`fadeUp .25s ease ${i*.04}s both` }}>
      <div style={{ display:"flex", gap:10, marginBottom:14 }}>
        <span style={{ width:26, height:26, borderRadius:"50%", background:`${accentColor}20`, color:accentColor, fontSize:12, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{i+1}</span>
        <div>
          {showMeta && <div style={{ fontSize:11, color:"#475569", marginBottom:4 }}>{showMeta}</div>}
          <div style={{ fontSize:14, color:"#e2e8f0", lineHeight:1.6 }}>{q.question}</div>
        </div>
      </div>
      {q.type === "choice" ? (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          {q.options?.map((opt, j) => {
            const sel = answers[i] === opt;
            const cor = submitted && opt.toLowerCase() === q.answer.toLowerCase();
            return (
              <button key={j} onClick={() => !submitted && setAnswers({ ...answers, [i]:opt })}
                style={{ background: cor ? "rgba(52,211,153,.15)" : sel && !submitted ? `${accentColor}20` : sel && submitted ? "rgba(248,113,113,.15)" : "#070b14",
                  border:`1px solid ${cor ? "#34d399" : sel && !submitted ? accentColor : sel && submitted ? "#f87171" : "#1e2740"}`,
                  color: cor ? "#34d399" : "#94a3b8", borderRadius:8, padding:"10px 14px", cursor: submitted?"default":"pointer",
                  fontSize:13, textAlign:"left", fontFamily:"'DM Sans',sans-serif", transition:"all .15s" }}>
                {opt}
              </button>
            );
          })}
        </div>
      ) : (
        <input type="text" value={answers[i]||""} onChange={e => !submitted && setAnswers({ ...answers, [i]:e.target.value })}
          onKeyDown={e => e.key==="Enter" && !submitted && document.querySelector(".submit-btn")?.click()}
          placeholder={q.type==="translate" ? "请输入法语翻译…" : "填写答案…"}
          style={{ width:"100%", background:"#070b14", border:`1.5px solid ${submitted?(correct?"#34d39960":"#f8717160"):"#1e2740"}`, borderRadius:8, color:"#e2e8f0", fontSize:14, padding:"10px 14px", fontFamily:"'DM Sans',sans-serif" }} />
      )}
      {submitted && (
        <div style={{ marginTop:12, padding:"10px 14px", background:"#070b14", borderRadius:8, fontSize:12 }}>
          <span style={{ color:correct?"#34d399":"#f87171", fontWeight:600, marginRight:8 }}>{correct?"✓ 正确":"✗ 错误"}</span>
          <span style={{ color:"#d4af37" }}>答案：{q.answer}</span>
          {q.explanation && <div style={{ color:"#64748b", marginTop:4 }}>{q.explanation}</div>}
        </div>
      )}
    </div>
  );
}

function ScoreBanner({ score, total, thresholds, msgs, big }) {
  const pct = score / total;
  const icon = pct >= thresholds[0]/total ? (big?"🏆":"🎉") : pct >= thresholds[1]/total ? "👍" : "📚";
  const msg = pct >= thresholds[0]/total ? msgs[0] : pct >= thresholds[1]/total ? msgs[1] : msgs[2];
  const color = pct >= thresholds[0]/total ? "#34d399" : pct >= thresholds[1]/total ? "#fbbf24" : "#f87171";
  return (
    <div style={{ background:`${color}10`, border:`1px solid ${color}40`, borderRadius:14, padding:"20px 24px", marginBottom:28, display:"flex", alignItems:"center", gap:16 }}>
      <span style={{ fontSize: big?40:32 }}>{icon}</span>
      <div>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize: big?24:18, color:"#f0e6c8", fontWeight:700 }}>{score} / {total}</div>
        <div style={{ fontSize:13, color:"#64748b", marginTop:4 }}>{msg}</div>
      </div>
    </div>
  );
}

function Spinner({ color, text }) {
  return (
    <div style={{ textAlign:"center", padding:80 }}>
      <div style={{ width:40, height:40, border:`3px solid ${color}40`, borderTopColor:color, borderRadius:"50%", margin:"0 auto 20px", animation:"spin 1s linear infinite" }} />
      <div style={{ color:"#64748b", fontSize:14 }}>{text}</div>
    </div>
  );
}

function ErrorBox({ msg, onRetry }) {
  return (
    <div style={{ textAlign:"center", padding:40 }}>
      <div style={{ color:"#f87171", marginBottom:16 }}>{msg}</div>
      <button onClick={onRetry} style={{ background:"#d4af37", border:"none", color:"#070b14", borderRadius:8, padding:"8px 24px", cursor:"pointer", fontFamily:"'DM Sans',sans-serif" }}>重试</button>
    </div>
  );
}
