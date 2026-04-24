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
//  CURRICULUM DATA — 你好！法语2 Le nouveau taxi! A2
//  9单元 × 4课 = 36课，词汇来自书本Vocabulaire词汇表
// ═══════════════════════════════════════════════════════════
const CURRICULUM = [
  {
    id:1, title:"Un air de famille", chinese:"都是一家人", color:"#c084fc",
    lessons:[
      { id:1, title:"Je me présente...", chinese:"自我介绍……",
        keyPoints:[
          { type:"grammaire", label:"疑问形容词 quel/quelle/quels/quelles", content:"quel + 名词（阳性单数）\nquelle + 名词（阴性单数）\nquels + 名词（阳性复数）\nquelles + 名词（阴性复数）", example:"Quel est ton numéro d'étudiant ? Quelle salle ? Quels documents avez-vous ?" },
          { type:"grammaire", label:"疑问句 l'interrogation（多种形式）", content:"Est-ce que...? （最常用）\n词序倒装：Êtes-vous étudiante ?\n疑问词 + 主语 + 动词：Où habitez-vous ?", example:"Est-ce que vous êtes nouvelles étudiantes ? Où se trouve la salle D12 ?" },
          { type:"vocabulaire", label:"L1 词汇表（书中原文）", content:"anglais n.m. 英语（可用作学科名词的形容词）\ndate n.f. 日期\nde prép. 来自于……，从……\nen prép. 在……方面（指范围）\nexpliquer v.t. 解释，说明\nhistoire n.f. 历史；历史学\ninformation n.f. 情况，材料\njeune adj. 年轻的，年轻人\nnaissance n.f. 诞生，出生\nprésentation n.f. 介绍\ntrouver(se) v.pr. 在，处在（某种状态）\nuniversité n.f. 大学\nuniversitaire adj. 大学的，大学生的" },
        ],
        delfTips:[{ level:"高", label:"口试必考：自我介绍", content:"自我介绍是DELF A2口试 Production orale 必考内容。能流利介绍：姓名、年龄、职业、居住地、兴趣爱好。注意：专业名称第一个字母要大写，且不带冠词（Je suis en Histoire）。" }]
      },
      { id:2, title:"De mère en fille", chinese:"从母亲到女儿",
        keyPoints:[
          { type:"grammaire", label:"最近过去时 le passé récent（venir de + inf.）", content:"venir de + 不定式 = 刚刚做了某事\n表示刚完成的动作", example:"Elle vient de sortir un album. Je viens de rentrer. Il vient de partir." },
          { type:"grammaire", label:"近将来时 le futur proche（aller + inf.）", content:"aller（现在时变位）+ 不定式\n= 即将要做、打算做的事", example:"Elle va bientôt jouer dans un film. Qu'est-ce que vous allez faire ?" },
          { type:"grammaire", label:"tout/toute/tous/toutes（全部）", content:"tout + 定冠词 + 名词\ntout = 一切，所有", example:"tous les personnages / toute la famille / tout le monde" },
          { type:"vocabulaire", label:"L2 词汇表（书中原文）", content:"album n.m. 唱片集\nanglais/e adj. 英国的\nbien adj.inv. 令人满意的\nchanteur/euse n. 歌手，歌唱家\ncréateur/trice n. 时装设计师\ndéfilé n.m. 纵队前进；游行，游行队伍\ndéfilé de haute couture （引）时装表演\ndifférent/e adj. 不同的\njouer v.t. 扮演\nmamie n.f. （俗，儿）奶奶，外婆\nmode n.f. 时装业\nnaître v.i. (p.p. né/née) 出生，诞生\noncle n.m. 伯父，叔父，舅父；（引）姨父，姑父\norigine n.f. 出身；血统\npassionné/e n. 狂热者，入迷者\nphotographe n. 摄影师\npersonnage n.m. 人物\nrevoir v.t. 重新看，再看（动词变位同voir）\ntante n.f. 姑母，姨母，伯母，叔母，舅母" },
        ],
        delfTips:[{ level:"中", label:"家庭与人物描述是书面表达常见题", content:"描述家庭成员和人物是A2书面表达常见题目。注意passé récent（venir de + inf.）与futur proche（aller + inf.）的区别使用。" }]
      },
      { id:3, title:"Blog", chinese:"博客",
        keyPoints:[
          { type:"grammaire", label:"重读人称代词 les pronoms toniques", content:"moi, toi, lui, elle, nous, vous, eux, elles\n用于：强调、介词后、比较句", example:"Moi, je préfère le R n'B. Et toi ? Lui, il adore le rap. C'est pour lui." },
          { type:"grammaire", label:"介词 + 国家/城市名", content:"en + 阴性国家/以元音开头的国家: en France, en Angleterre\nau + 阳性国家: au Canada, au Japon\naux + 复数国家: aux États-Unis\nà + 城市: à Paris, à Toronto, à San Francisco", example:"Il habite à Toronto, au Canada. Elle est née en Espagne." },
          { type:"vocabulaire", label:"L3 词汇表（书中原文）", content:"Aix-en-Provence （普罗旺斯地区）艾克斯（法国城市）\naméricain/e adj. 美国的；美国→n.人\nblog n.m. 博客\ncélibataire adj. 独身的；未婚的 / n. 独身者；未婚者\ncliquer v.i. （用鼠标）寻找，选择\nÉtats-Unis n.m.pl. 美国\nidentité n.f. 身份\nmédecine n.f. 医学\nmusique soul 灵歌（美国现代黑人通俗音乐）\npasser v.t. 非常过，（花时间等）\nportrait n.m. （对人物的）描绘，描写\nrap n.m. （英）吃快板，说唱音乐\nR n'B n.m. 节奏布鲁斯\nSan Francisco 旧金山（美国城市）\nToronto 多伦多（加拿大大城市）\nverre n.m. 杯中的饮品" },
        ],
        delfTips:[{ level:"高", label:"介词+国家名是高频考点", content:"国家/城市介词（en/au/aux/à）是DELF A2语法/写作最常见考点之一，必须熟练掌握规则。特别注意：en Chine / au Japon / aux États-Unis / à Pékin。" }]
      },
      { id:4, title:"Une famille en or", chinese:"完美家庭",
        keyPoints:[
          { type:"grammaire", label:"动词 envoyer 现在时变位", content:"j'envoie / tu envoies / il envoie / nous envoyons / vous envoyez / ils envoient", example:"Envoyez-nous votre candidature par e-mail !" },
          { type:"grammaire", label:"(culture) 法国文化课——电视游戏", content:"本课为文化课，重点：理解广告文体和候选申请\n综合运用本单元语法：疑问句、近将来时、重读代词", example:"Vous êtes une équipe de six personnes de la même famille ? Venez jouer !" },
          { type:"vocabulaire", label:"L4 词汇表（书中原文）", content:"candidature n.f. 候选人资格；报名参选（凭申请证明）\nen prép. 用……（指材料）/按法\nenvoyer v.t. 寄，发\néquipe n.f. 队，组\nle Mexique n.m. 墨西哥\nor n.m. 金子，黄金；（转）珍贵的东西，完美的东西\nen or 金质的；（俗）完美的，可贵的\npasser v.t. 度过\nPérou n.m. 秘鲁\nsalsa n.f. 萨尔萨舞（曲）" },
        ],
        delfTips:[{ level:"中", label:"申请类书面表达", content:"写候选申请（candidature）是A2书面表达练习类型之一，注意礼貌用语和条件式的使用。" }]
      },
    ]
  },
  {
    id:2, title:"La vie des autres", chinese:"他人的生活", color:"#34d399",
    lessons:[
      { id:5, title:"Parisiens, qui êtes-vous ?", chinese:"巴黎人，你们是谁？",
        keyPoints:[
          { type:"grammaire", label:"关系代词 qui 和 que", content:"qui = 主语关系代词（指人/物）\nque = 直接宾语关系代词（指人/物）\n注意：que在元音前缩写为qu'", example:"C'est une femme qui habite à Belleville. C'est le quartier où il est né / qui est célèbre." },
          { type:"grammaire", label:"指示代词（1）celui-ci/là, celle-ci/là等", content:"celui-ci（这个，阳性单数）/ celle-ci（阴性单数）\ncelui-là / celle-là\nPlus souvent suivi d'une relative ou d'un complément prépositionnel", example:"Ce quartier-ci est plus calme que celui-là. Celle qui habite rue du Pressoir..." },
          { type:"vocabulaire", label:"L5 词汇表（书中原文）", content:"aller (à) v.i. 适合，相配；合某人意\nAlger 阿尔及尔（阿尔及利亚首都）\narrondissement n.m. （法国大城市的）区（约第20区）\nBelleville 贝尔维尔，巴黎市第20区\nchômage n.m. 失业\ndiplôme n.m. 文凭\ndivorcé/e adj. 离婚的\nélever v.t. 抚养（动词变位同acheter）\nfemme de ménage 女佣，家政清洁工人\nle garage n.m. 汽车修理厂；车库\nhabitant/e n. 居民\nloyer n.m. 房租；租金\nmécanicien/ne n. 机械师；技工\nMontmartre 蒙马特，位于法国巴黎北部城区\npassion n.f. 酷爱，迷恋；酷爱物，迷恋物\npayer v.t. 支付，缴纳；花钱购买；付给\nplaisir n.m. 乐趣\nproposer v.t. 建议；推荐\nstudio n.m. 单间公寓，单间套房" },
        ],
        delfTips:[{ level:"高", label:"关系代词qui/que是高频语法考点", content:"关系代词是A2语法核心，在书面表达中正确使用qui/que能大幅提升句子复杂度。注意：qui做主语，que做宾语。" }]
      },
      { id:6, title:"Question de mode", chinese:"关于时尚",
        keyPoints:[
          { type:"grammaire", label:"形容词的位置 la place de l'adjectif", content:"一般：名词+形容词（后置）\n但以下形容词置于名词前：\npetit, bon, mauvais, beau, joli, jeune, vieux, nouveau, ancien, gros, long\n注意：位置不同意思也不同（grand homme ≠ homme grand）", example:"un joli tatouage / un tatouage joli\nun long voyage / un style vestimentaire classique" },
          { type:"grammaire", label:"指示代词（2）celui/celle/ceux/celles + 从句", content:"celui/celle/ceux/celles 后接 qui/que 从句，或 de + 名词\n表示：那个……的人/物", example:"Je connais celui qui est acteur. Ceux qui portent des vêtements classiques..." },
          { type:"vocabulaire", label:"L6 词汇表（书中原文）", content:"appartenance n.f. 附属，从属，隶属\nchanger (de) v.t.ind. 换，更换；改变\nclassique adj. 经典的，传统的\ncool adj.inv. 洒脱的，酷的，帅的\ndécontracté/e adj. 放松的；轻松的\ndifférence n.f. 差异，不同\nélégant/e adj. 优美的，高雅的；考究的\ngroupe n.m. 团体，集团\ns'intéresser v.pr. 感兴趣\nla mode n.f. 时尚\nmontrer v.t. 给……看；指出，指示\npartout adv. 到处，各处，处处\npersonnalité n.f. 个性，性格；人格\npiercing n.m. （英）为戴首饰的穿刺\nslogan n.m. 标语，口号\nspécialement adv. 专门，特地；特别，尤其\nsurf n.m. （英）【体】冲浪运动\ntatouage n.m. （皮肤上的）刺花纹，文身\nvestimentaire adj. 衣着的，服装的" },
        ],
        delfTips:[{ level:"中", label:"描述外貌/风格是口试常见话题", content:"描述人物外貌和穿衣风格是口试常见话题，注意形容词的位置规则，以及描述风格的词汇：classique, décontracté, élégant, branché。" }]
      },
      { id:7, title:"Une minute pour un projet", chinese:"一分钟介绍一个计划",
        keyPoints:[
          { type:"grammaire", label:"条件式现在时（1）— 礼貌用法", content:"je voudrais / je pourrais / nous pourrions\n表示礼貌的请求或建议，比直陈式更客气", example:"Je voudrais participer à votre émission. Pourriez-vous m'aider ?" },
          { type:"grammaire", label:"疑问代词 lequel/laquelle/lesquels/lesquelles", content:"替代前文已知的名词，表示「哪一个」\n与介词配合：auquel(à+lequel), duquel(de+lequel)", example:"Voici plusieurs projets. Lequel vous intéresse ? – Celui qui concerne la musique." },
          { type:"vocabulaire", label:"L7 词汇表（书中原文）", content:"aider v.t. 帮助，援助\nassociation n.f. 协会，联合会；联盟\nen banlieue n.f. 郊区，市郊\ncité n.f. 居住区；城邦，都市\ncompétition n.f. 竞赛，比赛，竞争\nle don n.m. 礼物，赠品；赠送\nhôpital n.m. 医院；收容所\ns'intéresser v.pr. 感兴趣；引起……的注意\njoyeux/se adj. 高兴的，愉快的，快乐的\nlaisser v.t. 留，剩，保留\nlycée n.m. （法国）公立高中\nlycéen/ne n. （法国）公立高中的学生\nmessage n.m. 语音信息\norganiser v.t. 组织；安排；筹备\npasser v.t. 播映（电影）；播放（节目）\nPyrénées n.f.pl. 比利牛斯山脉\nréaliser v.t. 实现，实行，完成；建立，制造\nrégion n.f. 地区\nseul adj. 唯一的，独一无二的\nspectacle n.m. 演出\nsuivant/e adj. 下述的，下列的" },
        ],
        delfTips:[{ level:"高", label:"条件式礼貌用法是口试必备", content:"口试互动场景（提出建议、表达愿望）必须使用条件式礼貌表达：je voudrais, on pourrait, vous pourriez... 这是DELF口试「语言正确性」的核心评分点。" }]
      },
      { id:8, title:"Les ados", chinese:"青少年",
        keyPoints:[
          { type:"grammaire", label:"(culture) 法国青少年文化课", content:"本课为文化课，综合运用关系代词、指示代词、条件式\n重点：理解文章、表达对青少年问题的看法", example:"Ceux qui ont de l'argent / ceux qui n'en ont pas... Qui sont-ils réellement ?" },
          { type:"vocabulaire", label:"L8 词汇表（书中原文）", content:"ado n. les ados （口）青少年（adolescent的缩写）\nagriculteur/trice n. 耕农者，从事农业的人\ncollège n.m. 初中\ncacher v.t. 藏，隐藏\ndentiste n. 牙医\nfort/e adj. 强壮的；擅长的；巨大的\nfutur/e adj. 将来的，未来的 / n.m. 未来\nle marathon n.m. 马拉松赛跑\nmétier n.m. 职业，行业\nMontpellier 蒙彼利埃（法国城市）\nouvrier/ère n. 工人\npauvre adj. 贫穷的 / n. 穷人\npauvreté n.f. 贫穷，贫苦，贫困\nPontivy 蓬蒂维（法国城镇）\npréoccupation n.f. 担心，忧虑；首先考虑的事情\nracisme n.m. 种族主义\nréellement adv. 实际上，事实上；确实，真正地\nRenault 雷诺汽车；雷诺公司\nrêve n.m. 梦；梦想；愿望\nriche adj. 有钱的 / n. 有钱人\nscience-fiction n.f. 科学幻想（小说、电影等）\ntour n.m. 圈路，环行\nvétérinaire n. 兽医" },
        ],
        delfTips:[{ level:"中", label:"青少年问题是口试话题", content:"青少年话题（préoccupations, rêves, problèmes sociaux）可能出现在口试口头陈述中，准备相关词汇和观点。" }]
      },
    ]
  },
  {
    id:3, title:"C'est bien, chez vous !", chinese:"您这儿真不错！", color:"#fbbf24",
    lessons:[
      { id:9, title:"Le logement idéal", chinese:"理想的住所",
        keyPoints:[
          { type:"grammaire", label:"关系代词 où 和 dont", content:"où = 地点/时间关系代词（= 在那里）\ndont = de + 先行词（替代 de + 名词）", example:"C'est un endroit où je me sens bien. La chose dont je rêve, c'est un jardin. Le propriétaire dont je connais le fils..." },
          { type:"vocabulaire", label:"L9 词汇表（书中原文）", content:"agrandir v.t. 增大，扩大，加大 p.p. agrandi\nbesoin n.m. 需要，需求\navoir besoin de 需要\nbruit n.m. 声音；噪音\ncadre n.m. 周围，环境，背景\nle cadre de vie 生活环境\ncentre-ville n.m. 市中心\nconfort n.m. （使生活舒适的）起居设备；舒适\nconfortable adj. 舒适的\ndisposition n.f. 安排，布置，布局，设计\nendroit n.m. 局部；地方，场所\nlocataire n. 房客，租户，承租人\npropriétaire n. 所有者，物主；房产业主；房东\nle logement n.m. 住宅，住所\nluminosité n.f. 明亮，光明；亮度\nNantes 南特（法国城市）\nsatisfait/e adj. 满意的，满足的\nsitué/e adj. 位于……的\nla taille n.f. 尺寸，大小" },
        ],
        delfTips:[{ level:"高", label:"描述住所是口试常见话题", content:"描述住所（logement）是口试和书面表达常见话题。掌握关系代词où/dont的使用，能让句子更复杂：L'appartement où j'habite est situé dans le centre-ville." }]
      },
      { id:10, title:"À bicyclette", chinese:"骑行",
        keyPoints:[
          { type:"grammaire", label:"形容词比较级 le comparatif des adjectifs", content:"plus + adj. + que（更……）\nmoins + adj. + que（不如……）\naussi + adj. + que（同样……）\n不规则：bon → meilleur(le)/aussi bon(=)/moins bon", example:"Le vélo est moins polluant que la voiture. Les cyclistes sont plus calmes que les automobilistes." },
          { type:"grammaire", label:"副词比较级 + 物主代词", content:"plus/moins/aussi + adv. + que\n物主代词：le mien, la mienne, les miens...", example:"Elle roule moins vite que lui. J'utilise mon vélo plus souvent que le sien." },
          { type:"vocabulaire", label:"L10 词汇表（书中原文）", content:"bicyclette n.f. 自行车\nabonnement n.m. 预订，订阅\ncommun/e adj. 公用的，公众的\ndangereux/se adj. 危险的；有害的\ndemi-heure n.f. 半小时\ndéposer v.t. 放下，放置；寄存，存放\ndisponible adj. 可自由使用的\négalement adv. 相同地，同等地；也，还\nenviron adv. 大约，差不多，将近\nfatigant/e adj. 累人的；讨厌的\nlibre adj. 自由的\nlibre-service n.m. 自助服务\nlocation n.f. 租赁\nmarcher v.i. （机械、仪器等）运行，运转\nmairie n.f. 市政府\nmillier n.m. 千，千数，约千数\nplus adv. 更多；更加\nstation n.f. 车站，停车站\nsystème n.m. 系统；体系；体制\ntransports n.m.pl. 交通运输业\ntransports communs 公共交通\nutilisation n.f. 利用，使用" },
        ],
        delfTips:[{ level:"中", label:"比较级是描述和评价的核心语法", content:"形容词和副词比较级是描述和评价事物必不可少的语法工具。注意不规则变化：bon → meilleur（不能说 plus bon）。" }]
      },
      { id:11, title:"Destination soleil", chinese:"阳光目的地",
        keyPoints:[
          { type:"grammaire", label:"形容词最高级 le superlatif des adjectifs", content:"le/la/les + plus/moins + adj. (+ de...)\n不规则：bon → le meilleur, mauvais → le pire", example:"Montpellier est la ville où le soleil ne se couche jamais. C'est le meilleur endroit pour vivre." },
          { type:"grammaire", label:"副词最高级 le superlatif des adverbes", content:"le + plus/moins + adv.\n不规则：bien → le mieux, mal → le moins bien", example:"C'est là qu'on vit le mieux. Il travaille le plus sérieusement de tous." },
          { type:"vocabulaire", label:"L11 词汇表（书中原文）", content:"citer v.t. 引用，援述；举（例），列举，提及\nclimat n.m. 气候\ncoucher(se) v.pr. （日、月、星辰等）沉下，落下\ncyclable adj. 供自行车和轻便摩托车行驶的\ndestination n.f. 用途；目的地，终点\nenvironnement n.m. 环境\ninstaller(s') v.pr. 安家，定居\nmoral n.m. 精神；情绪，精神状态\npartie n.f. 部分\nfaire partie de 是……的一部分，属于\npiste n.f. 跑道，专用道\npiste cyclable 自行车道\ntomber v.i. 突然成为，突然变得（后接表语）\ntomber amoureux/se (de) 开始恋爱；爱上（……）\ntramway n.m. 有轨电车\nValenciennes 瓦朗谢讷（法国城镇）" },
        ],
        delfTips:[{ level:"中", label:"最高级是描述和推荐的重要句型", content:"最高级（le plus / le meilleur）常用于推荐城市、地点和产品，是口试单独陈述的加分句型。" }]
      },
      { id:12, title:"Choix de vie", chinese:"生活选择",
        keyPoints:[
          { type:"grammaire", label:"(culture) 法国城市文化课", content:"本课介绍里尔、图卢兹、里昂等法国城市\n综合运用比较级和最高级描述城市特点", example:"Lyon est la ville qui a le plus grand nombre de cuisiniers. Lille est à 35 minutes de Bruxelles." },
          { type:"vocabulaire", label:"L12 词汇表（书中原文）", content:"Airbus n.m. 空中客车（大型亚音速客机）\ncapitale n.f. 首都，首府\ncarrefour n.m. 十字路口；（转）多种思想、文化、观点、影响、前途的汇合处\nchimie n.f. 化学\ncuisinier/ère n. 厨师\nculture n.f. 文化\neuropéen/ne adj. 欧洲的\nEurostar 欧洲之星（连接英国伦敦与法国巴黎、里尔以及比利时布鲁塞尔的高速铁路服务）\ngastronomie n.f. 美食术，美食学\nGenève 日内瓦（瑞士城市）\ninformatique adj. 信息处理的，数据处理的\nLyon 里昂（法国城市，位于法国东南部）\nlumière n.f. 光，光线，日光；灯光，照明器具\nmaximal/e adj. 最大的，最高的\nMéditerranée la地中海\nrecherche n.f. 研究\nretenir v.t. 记住，记牢（动词变位同venir）\nrose adj.inv. 玫瑰红的，粉红色的\nsanté n.f. 健康；健康状况\nséjour n.m. 起居室（多用于房产广告中）\nspatial/e adj. 宇宙间的，航天的\nThalys 塔利斯高速列车\nToulouse 图卢兹（法国南部城市）" },
        ],
        delfTips:[{ level:"高", label:"城市描述类文章常见于阅读理解", content:"描述城市的文章是DELF阅读理解常见题材，注意提取关键数据：人口数字、距离、交通方式、经济特色等。" }]
      },
    ]
  },
  {
    id:4, title:"Parcours santé", chinese:"健康之路", color:"#f472b6",
    lessons:[
      { id:13, title:"De bonnes résolutions", chinese:"正确的决定",
        keyPoints:[
          { type:"grammaire", label:"条件式现在时（2）— 假设用法", content:"si + imparfait → conditionnel présent\n= 如果……（假设）就会……", example:"Si je faisais plus de sport, j'aurais plus d'énergie. Si tu arrêtais de fumer, ce serait mieux." },
          { type:"grammaire", label:"泛指形容词 les adjectifs indéfinis", content:"certain(e)(s)（某些）/ quelques（几个）/ plusieurs（几个，多个）/ chaque（每个）/ tout/toute/tous/toutes（所有，全部）", example:"Certaines personnes font du sport. Chaque semaine, il court. Tous les jours, elle marche." },
          { type:"vocabulaire", label:"L13 词汇表（书中原文）", content:"alimentation n.f. 给食；食物，营养；食品供应\ncontrôler v.t. 检查，检验；监管，控制；节制，克制\ncultiver(se) v.pr. 提高自己的修养；增长自己的学识\ndécider (de+inf.) v.t.dir. 决定，决意\ndépenser v.t. 花费，花钱；（转）耗费，付出（时间、力气、精力等）\nemploi n.m. 就业，就业量\nentraîneur/euse n. 体育教练\nentretien n.m. 交谈，谈话\nferme adj. 坚实的，坚固的；（转）坚定的，坚决的\nfumer v.i. 吸烟\ninterviewer v.t. （记者）访问，采访\nmaître/esse n. 主人；教师\nmessagerie n.f. （电子）邮件，短信\nnote n.f. 注解，注释；笔记；分数，评语\nrègle n.f. 规则；标准；习惯；规律\nrégulièrement adv. 有规律地；按时地；经常地\nrésolution n.f. 决心；解决，解答\nrespecter v.t. 尊敬，敬重；尊重，重视；遵守，不妨碍\nsouhaiter v.t. 祝，祝愿，希望\ntimide adj. 胆怯的，不果断的，缺乏自信的\ntruc n.m. 小窍门；（俗）东西，玩意儿" },
        ],
        delfTips:[{ level:"高", label:"条件式假设是写作加分句型", content:"si + imparfait + conditionnel présent是A2→B1过渡语法，如：Si j'avais plus de temps, je ferais du sport. 在写作中适当使用能显著提升分数。" }]
      },
      { id:14, title:"Manger mieux, bouger plus", chinese:"好好吃饭，多多运动",
        keyPoints:[
          { type:"grammaire", label:"副代词 en（代替 de + 名词/数量词）", content:"en 替代 de + 名词（du/de la/des引导）\n或表示数量（j'en veux deux）\n位置：在动词前", example:"Tu manges des légumes ? – Oui, j'en mange beaucoup. / J'en mange 5 portions par jour." },
          { type:"grammaire", label:"副代词 y（代替 à/dans + 地点/事物）", content:"y 替代 à/dans + 地点，或 à + 事物\n位置：在动词前", example:"Tu vas à la gym ? – Oui, j'y vais. / Tu penses à ta santé ? – Oui, j'y pense." },
          { type:"grammaire", label:"泛指代词 les pronoms indéfinis", content:"certains/certaines（某些人/物）\nplusieurs（几个）\ntout/tous/toutes（一切/全部）\nchacun/chacune（每人/每个）\nrien（什么都不）", example:"Certains mangent trop de sucre. Chacun doit faire attention à sa santé." },
          { type:"vocabulaire", label:"L14 词汇表（书中原文）", content:"adulte n. 成年人\nappétit n.m. 食欲，胃口\narriver v.i. 到（某种程度），到达（某地等，常与介词à一起使用）\narriver à (+inf.) 终于\nau moins loc.adv. 至少\navant adv. [表示时间]以前，之前\nbouger v.i. 动，乱动；走动，移动\nconsommation n.f. 消费，消耗\nconsommer v.t. 消费；消耗；食用\néquivalent n.m. 相等物，等同物，相当的东西\nexemple n.m. 例子\npar exemple loc.adv. 例如\nféculent/e adj. 含淀粉的 / n.m. 含淀粉物质，淀粉性食物\nfiche n.f. 卡，卡片\ngras/se adj. 脂肪的，油脂的\nlaitier/ère adj. 有关乳品的；产乳的\nmatières grasses 油脂\nnutrition n.f. 营养\nquotidien/ne adj. 每日的，天天的，日常的\nrepère n.m. 标记，标志，方位标\nsel n.m. 盐\nselon prép. 根据……，按照……\nvolonté n.f. 意志，毅力；意愿，心愿，希望\nà volonté loc.adv. 随意地" },
        ],
        delfTips:[{ level:"中", label:"副代词en/y是语法重点", content:"en和y是A2阶段重要语法考点，注意：en替代de+名词/数量，y替代à+地点/事物。复合时态中两者均放在助动词前。" }]
      },
      { id:15, title:"Demain, j'arrête...", chinese:"明天，我不再……",
        keyPoints:[
          { type:"grammaire", label:"devoir + 不定式（义务/建议）", content:"devoir（直陈式）= 必须，应该\ndevoir（条件式：devrait）= 应该（建议，委婉）", example:"Tu dois arrêter de fumer. Vous devriez faire plus de sport. Il faudrait que vous consultiez un médecin." },
          { type:"grammaire", label:"虚拟式现在时 le subjonctif présent", content:"构成：ils现在时词干 + -e/-es/-e/-ions/-iez/-ent\n常见触发词：il faut que, il est important que, il vaut mieux que\n不规则：être→soit, avoir→ait, aller→aille, faire→fasse", example:"Il faut que tu fasses du sport. Il est important que vous mangiez bien." },
          { type:"vocabulaire", label:"L15 词汇表（书中原文）", content:"actuellement adv. 现时，目前，当前\nancien/ne adj. [位于名词之后]古老的；[位于名词之前]从前的，旧时的，前任的\nassocier v.t. 结合，组合，配合；联系\nassocier... à... 把……与……联系起来\nauteur n.m. 作者\ncalmer v.t. 使平静\ncigarette n.f. 香烟\nconseiller v.t. 劝告，建议\némission n.f. （广播或电视）节目，栏目，播出\névénement n.m. 事情；事件\névénement heureux 喜事，好事\néviter de + inf. 避免做……\nfumeur/euse n. 吸烟者\njuste adv. 只是\nobligation n.f. 责任，义务；必须，必要\npériode n.f. 时期，阶段\npermettre v.t. 许可，允许（动词变位同mettre）\npoids n.m. 重量，分量；体重\nprendre du poids 发胖，长胖\nrecevoir v.t. 收到，得到，领到；接受，挨到；接待，迎接\nsuccès n.m. 成功，胜利\ntabac n.m. 烟草\nbureaux de tabac 烟草店\ntuer v.t. 杀死，致死；（转）破坏，有害于；（转）累坏身体，损害健康\nvaloir v.i. 值，价值\nil vaut mieux que... 最好……，宁可……，还是……好" },
        ],
        delfTips:[{ level:"高", label:"虚拟式是A2书面表达加分语法", content:"A2阶段能使用虚拟式（尤其 il faut que + subj.）是语法能力的体现，在书面表达中适当使用可显著提升「语言丰富性」评分。" }]
      },
      { id:16, title:"La journée du sport", chinese:"运动日",
        keyPoints:[
          { type:"grammaire", label:"(review) 单元综合语法练习", content:"本课综合运用：条件式假设、副代词en/y、虚拟式\n重点：从文章中理解语法在真实语境中的运用", example:"Il faudrait que les gens bougent plus. Si on faisait plus de sport, on serait en meilleure santé." },
          { type:"vocabulaire", label:"L16 词汇表（书中原文）", content:"augmenter v.t. 增加，增大，增长\ncause n.f. 原因，起因，缘故\ndécès n.m. 死亡\ndécision n.f. 决心，决意；决定，决议\nprendre des décisions 做决定，下决心\ndéplacer(se) v.pr. 移动，走动；外出，旅行\nentraîner v.t. 招致，引起\nexercice n.m. 训练，锻炼；练习，作业\nindiquer v.t. 指，指出；表示，象征，显示\ninfluence n.f. 影响；作用\navoir une influence sur 对……有影响\nmaladie n.f. 病，疾病\nmanifeste n.m. 宣言，声明\nmanque n.m. 缺少，不足\nmode n.m. 形式，方式\nmondial/e adj. 世界的，世界性的\nnombreux/se adj. 为数众多的；许多\nparticiper (à) v.t.ind. 参加，参与\nphysique adj. 物质的，有形的；身体的，肉体的；物理的\nrisque n.m. 危险，风险；冒险（活动）\nsuffisant/e adj. 足够的，充足的" },
        ],
        delfTips:[{ level:"中", label:"健康话题是口试常见主题", content:"运动和健康生活方式是口试口头陈述常见话题。准备：你做什么运动？多久一次？有什么好处？" }]
      },
    ]
  },
  {
    id:5, title:"Allez ! Au travail !", chinese:"来吧！来工作！", color:"#2dd4bf",
    lessons:[
      { id:17, title:"Au chômage", chinese:"失业",
        keyPoints:[
          { type:"grammaire", label:"叙事时态对比：直陈式现在时/未完成过去时/复合过去时", content:"présent：现在发生的事\nimparfait：过去的状态/背景/习惯\npassé composé：过去具体完成的事件\n[区别]：imparfait = 背景，PC = 前景", example:"Je travaillais dans un bureau quand j'ai perdu mon emploi. (imparfait=状态，PC=事件)" },
          { type:"vocabulaire", label:"L17 词汇表（书中原文）", content:"accueillir v.t. 迎接，接待，招待\nactif/ve adj. 活动的，活跃的\npopulation active 劳动力总人口\naide n.f. 帮助，协助，援助\nà l'aide de loc.prép. 借用，借助（事物）\nchômeur/euse n. 失业者\ncommercial/e adj. 商业的\ncréer v.t. 创造；创建；创立；创作\nCV n.m. 履历（全称curriculum vitæ）\négal/e adj. 平等的；相等的\nétudes n.f.pl. 学业\nfaire des ménages 做保洁\nfermer v.i. 关门，停业\nimportant/e adj. 大量的，多的\nlicencier v.t. 解雇，辞退\nmoitié n.f. 半，一半；一半左右\npassionnant/e adj. 动人的，极有趣的，引人入胜的\nperdre v.t. 丢失，失去\nposte n.m. 职位，工作岗位\npresque adv. 几乎，差不多\nreprésenter v.t. 相当于，代表\nsalaire n.m. 工资，薪水\ns'en sortir （俗）摆脱，脱身\nstage n.m. 实习期，见习期；培训期\nvendeur/euse n. 销售员，商贩，摊贩；营业员，售货员，店员" },
        ],
        delfTips:[{ level:"高", label:"叙事时态配合是书面表达核心难点", content:"imparfait（背景描写）+ passé composé（事件叙述）的配合是DELF A2书面表达最重要的语法挑战，也是最常见扣分项。" }]
      },
      { id:18, title:"À mi-temps", chinese:"做半工",
        keyPoints:[
          { type:"grammaire", label:"规则一：阴性形式 + ment（一般规则）", content:"大多数形容词取阴性形式 + ment\nlent → lente → lentement\ndoux → douce → doucement\nheureux → heureuse → heureusement\nactif → active → activement", example:"Il parle lentement. Elle conduit doucement. Heureusement, il est arrivé à temps." },
          { type:"grammaire", label:"规则二：阳性以元音结尾 → 直接 + ment", content:"vrai → vraiment\nabsolu → absolument\npoli → poliment\njoli → joliment", example:"C'est vraiment délicieux ! Il répond poliment." },
          { type:"grammaire", label:"规则三：-ent → emment / -ant → amment", content:"-ent → emment：\névident → évidemment\nprudent → prudemment\ndifférent → différemment\nfréquent → fréquemment\n\n-ant → amment：\ncourant → couramment\nbrillant → brillamment\nsuffisant → suffisamment", example:"Il parle couramment français. C'est évidemment faux. Suffisamment de temps." },
          { type:"grammaire", label:"ne…que（只，仅仅）", content:"ne + 动词 + que + 名词/数量词 = 只有，仅仅\n位置：que放在被强调的成分前", example:"Il ne mange que des fruits. Je n'ai que 10 euros. Les femmes ne s'intéressent plus qu'à leur voiture." },
          { type:"vocabulaire", label:"L18 词汇表（书中原文）", content:"Angleterre n.f. 英格兰；英国\nbibliothèque n.f. 图书馆\nchoix n.m. 选择\nconcrètement adv. 具体地；实际上\ncongé n.m. 休假，假期\ndepuis prép. 自……以来，从……起（表示时间或地点）\ndifféremment adv. 不同地，有区别地\nfacilement adv. 容易地，轻易地，不费力地\ngrand/e adj. 年龄大的；长大的，成年的 / n. 成年人；大孩子\ninterroger v.t. 提问（动词变位同manger）\nmarié/e adj. 已婚的\nmi-temps n.m.inv. 半日工（制）\nà mi-temps loc.adv. 半日制，半工\nnourrice n.f. 保姆，奶妈\noccuper(s'~de) v.pr. 关心，留意，照顾\npartiel/le adj. 部分的，局部的，不完全的\nà temps partiel loc.adv. 半日制，部分时间制\nréaction n.f. （转）反应，反响\nréagir v.t.ind. （对……）作出反应（动词变位同agrandir）\nsituation n.f. 处境，状况，地位；形势，局面\nsurpris/e adj. 惊讶的，惊奇的\nsurprise n.f. 令人惊奇的事物，意想不到的事物；意想不到的礼物，令人惊喜的事\ntravailleur/euse n. 劳动者，工作者" },
        ],
        delfTips:[{ level:"高", label:"副词-ment构成是本课核心语法", content:"-ment副词的三条构成规则是DELF A2语法考点，特别是-ent→emment和-ant→amment的变化。正确使用副词能提升书面表达「语言丰富性」评分维度。" }]
      },
      { id:19, title:"Souvenirs d'école", chinese:"校园回忆",
        keyPoints:[
          { type:"grammaire", label:"被动语态 la voix passive", content:"构成：être（时态变化）+ 过去分词（+ par + 施动者）\n过去分词与主语性数配合", example:"Ce livre a été créé il y a 50 ans par deux hommes. Il est connu de tous. La ville est traversée par le fleuve." },
          { type:"grammaire", label:"depuis et il y a", content:"depuis + 时间段/时间点 = 自从……至今（现在时！）\nil y a + 时间段 = ……之前（复合过去时）\n注意：depuis用现在时，il y a用过去时", example:"Le Petit Nicolas nous fait rire depuis 50 ans. (= Il a été créé il y a 50 ans.)" },
          { type:"grammaire", label:"faire + 不定式（使役结构）", content:"faire + inf. = 让/使某人做某事\n+ 直接宾语（没有de）", example:"Ce livre nous fait rire. Le prof fait travailler les élèves. Vous la faites entrer." },
          { type:"vocabulaire", label:"L19 词汇表（书中原文）", content:"accueil n.m. 迎接，接待，招待；接待处，服务台；（网站）首页，主页\nanimateur/trice n. （社会文化活动的）组织者，推动者；节目主持人；（讨论）主持人\nanniversaire n.m. 周年纪念日\nBiarritz 比亚里茨（法国西南边境城镇）\nbizarre adj. 古怪的，稀奇的\ncréation n.f. 创作；作品\ndessin n.m. 画，图画；绘画\ndrôle adj. 滑稽的，有趣的，好笑的（位于名词后面）\nélève n. 学生\nimmédiat/e adj. 立即的，即时的\ninédit/e adj. 未出版过的；（引）从未见过或听过的\ninstituteur/trice n. 小学教师\nparaître v.i. 出现；出版，发表\nparution n.f. 出版，问世，发表\nplaire v.t.ind. 使喜爱，使高兴\npresse n.f. 出版物；（集）报刊；新闻\nprix n.m. 价格，价钱，物价；奖，奖金\nprincipal/e adj. 主要的，首要的，最重要的\nrésultats n.m.pl. 考试或选举、比赛等的结果，比赛成绩\nretouver(se) v.pr. 找回自己\nrire v.i. 笑\nunivers n.m. 宇宙，天地万物；全球，全世界；领域，天地，世界" },
        ],
        delfTips:[{ level:"中", label:"depuis用现在时是法语特点", content:"depuis后用现在时（而非过去时）是法语特点，区别于英语。DELF写作和听力中常出现此结构，注意不要误用复合过去时。" }]
      },
      { id:20, title:"Les études à l'étranger...", chinese:"留学，另一种方式的学习……",
        keyPoints:[
          { type:"grammaire", label:"(unit review) 单元综合——教育系统比较", content:"本课为文化课，综合运用：被动态、depuis/il y a、faire + inf.\n重点：理解文章、用所学语法比较不同国家教育制度", example:"Le système universitaire est très différent. Cela fait des années que ces étudiants ont quitté la France." },
          { type:"vocabulaire", label:"L20 词汇表（书中原文）", content:"Allemagne n.f. 德国\nallemand/e adj. 德国的\nallemand n.m. 德语\nbientôt adv. 不久，马上\nbritannique adj. 大不列颠的\ncarte n.f. 菜单\nà la carte loc.adv. 任选的，自由选择的，自由安排的\nChicago 芝加哥（美国城市）\ndevoir n.m. 作业\ndiscussion n.f. 讨论\nDublin 都柏林（爱尔兰首都）\néducatif/ve adj. 教育的\nexamen n.m. 考试\njob n.m. (俗）短工，零工，临时工\nlicence n.f. 学士学位\nmaîtrise n.f. 硕士学位\nmanière n.f. 方式，方法\nmatière n.f. 课程，科目\nmaths n.f.pl. (俗）数学（mathématiques的缩写）\noter v.t. (给……）评分，下评语\nobligatoire adj. 义务的，强制的；必须遵行的；必不可避免的\nparticularité n.f. 特点，特色，特殊性\nphysique n.f. 物理（学）\nplein/e adj. 满的，充满的\nredoublement n.m. 留级，重读\nrendre v.t. 还，归还；交\nStuttgart 斯图加特（德国城市）\nsuivre v.t. 关注，关照，关心，注意\ntolérant/e adj. 宽容的\ntutorat n.m. 监护制；导师辅导制\nYork 约克（英国城市）" },
        ],
        delfTips:[{ level:"中", label:"教育话题是口试可能出现的主题", content:"描述和比较不同教育体制是口试可能涉及的话题。掌握相关词汇：système universitaire, examen, diplôme, redoublement, tutorat。" }]
      },
    ]
  },
  {
    id:6, title:"Temps libre", chinese:"空闲时间", color:"#a78bfa",
    lessons:[
      { id:21, title:"Internet et vous", chinese:"互联网与你",
        keyPoints:[
          { type:"grammaire", label:"否定结构 la négation（多种形式）", content:"ne...jamais（从不）\nne...plus（不再）\nne...rien（什么都不）\nne...personne（没有人）\nne...ni...ni...（既不…也不）\n注意：rien/personne可以做主语", example:"Je ne fais jamais ça. Il ne mange plus de viande. Elle ne voit personne. Personne ne répond." },
          { type:"vocabulaire", label:"L21 词汇表（书中原文）", content:"achat n.m. 购买，买；购得物\nfaire des achats 买东西\ncocher v.t. 刻出痕迹，做标记\ndialoguer v.i. 对话，交谈\ndirectement adv. 直接地\nenregistrer v.i. 登记，注册；用仪器记录，录音；录音\nfinancièrement adv. 财政上，从财政角度来看\ninternaute n. (新）互联网使用者，网友\njamais adv. 从来没有；从不（表示否定，与ne, sans等连用）\njeu n.m. 游戏\nlecteur n.m. 读数器，读出装置，录音（像）重播设备；电脑信息读出器\nlecteur MP3 MP3播放器\nopération n.f. 作用，活动；操作，程序；行动，运动\npersonne pron.indéf. 无人，没有人（表示否定，与ne连用）\nrapidement adv. 快，迅速地\nrechercher v.t. 仔细寻找，搜索\nrien pron.indéf. 没有什么东西，没有什么事情（表示否定，与ne连用）\nspécialisé/e adj. 专门的；专业的\ntélécharger v.t. 下载（动词变位同manger）\nvidéo n.f. 录像；视频\nwebcam n.f. (网络）摄像头" },
        ],
        delfTips:[{ level:"中", label:"多种否定结构是A2语法核心", content:"各种否定结构是A2语法重点，注意复合时态中否定词的位置：il n'a jamais mangé / il n'a rien dit。在书面表达中正确使用能体现语法掌握程度。" }]
      },
      { id:22, title:"À chacun son café", chinese:"各有各的咖啡馆",
        keyPoints:[
          { type:"grammaire", label:"原因的表达 l'expression de la cause", content:"parce que + 主谓句（最常用，口语）\ncar + 主谓句（书面，原因解释）\npuisque + 主谓句（说明已知/显然的原因）\nà cause de + 名词（负面原因）\ngrâce à + 名词（正面原因）", example:"Il n'y va pas parce qu'il est fatigué. Grâce à Internet, on communique facilement. À cause de la crise, beaucoup de cafés ferment." },
          { type:"grammaire", label:"副动词 le gérondif", content:"构成：en + 现在分词（nous现在时词干 + ant）\n表示：同时性、方式、条件", example:"Il apprend le français en regardant des films. On se rencontre en allant au café. En travaillant plus, on réussit mieux." },
          { type:"vocabulaire", label:"L22 词汇表（书中原文）", content:"à cause de loc.prép. 因为，由于\naccès n.m. 进入，通向\nbistro(t) n.m. (民）酒吧间\nbronzé/e adj. （皮肤）晒黑的，勤黑的\nbronzer v.t. （把某人）晒成古铜色\ncomme si loc.conj. 好像，犹如\nconcert n.m. 音乐会\ndisparaître v.i. 消失（动词变位同paraître）\ndisparition n.f. 消失\ndommage n.m. 损失，损害；（转）遗憾，可惜\nennuyer v.t. 使厌倦，使感到无聊，使厌烦\nexotique adj. 异国的，异国情调的\nfast-food n.m. (美）快餐；快餐馆\ngrâce à loc.prép. 多亏，幸亏\ninstaller(s') v.pr. 采在，坐定\nintérieur n.m. 内部，里面；室内，屋内\njungle n.f. (英）热带丛林，热带树林\nmémoire n.f. 记性，记忆力；记忆\nnégatif/ve adj. 消极的；负面结果的；否定的\npositif/ve adj. 肯定的；积极的；正面结果的\nressembler(se) v.pr. 相像，相似\nrester v.i. 残留，预留，剩下\nretouver(se) v.pr. 重逢，再相见\nroman n.m. 小说\nsujet n.m. 问题，题目；题材，主题\ntraditionnelle adj. 传统的\ntriste adj. 伤心的，悲伤的" },
        ],
        delfTips:[{ level:"高", label:"原因表达和副动词提升写作水平", content:"gérondif（副动词）是B1水平语法，在A2写作中适当使用可大幅提升评分。parce que/car/grâce à/à cause de是DELF写作必备句型，注意各自的语义差异。" }]
      },
      { id:23, title:"Week-end", chinese:"周末",
        keyPoints:[
          { type:"grammaire", label:"(review) 副动词gérondif综合练习", content:"副动词gérondif = en + 现在分词\n用于：同时性、方式、条件", example:"En faisant du sport, on reste en bonne santé. On se détend en voyageant. En partant tôt, on évite les embouteillages." },
          { type:"vocabulaire", label:"L23 词汇表（书中原文）", content:"adapter(s'~ à) v.pr. 适应，适合\nailleurs adv. 在别处\nd'ailleurs loc.adv. （转）此外，况且；由于其他原因\nà la dernière minute, au dernier moment loc.adv. (在）最后时刻\nbut n.m. 目的，目标\ncanoë n.m. 独木舟；划独木舟运动\ncaravane n.f. （用汽车牵引的）旅行挂车\nChambéry 尚贝里（法国城市，位于萨瓦省）\nCharente-Maritime(la) 滨海夏朗德省（法国西部省份）\ncomité n.m. 委员会\nCreuse(la) 科勒兹河（法国河流）\ngagner v.t. 博得，获得，争得\nLozère(la) 洛泽尔省（法国南部省份）\nmanquer v.i. 缺少，缺乏\nmettre v.t. 穿，戴\nneige n.f. 雪\npêcher v.t. 钓（鱼），捕（鱼）（宾语有时可以省略）\nprêt/e adj. 准备好的，预备好的\npossibilité n.f. 可能，可能性；可能发生的事或情况\nprolongé/e adj. 持续时间长的；延长的，延伸的\nréduction n.f. 减少，缩减\nSavoie(la) 萨瓦地区（法国东南地区，与意大利接壤）\nski n.m. 滑雪板；滑雪运动\nvisite n.f. 参观，游览" },
        ],
        delfTips:[{ level:"中", label:"休闲活动是口试高频话题", content:"周末活动、假期计划是口试口头陈述最常见话题之一。准备：你周末通常做什么？你喜欢哪些户外活动？" }]
      },
      { id:24, title:"La fête des voisins", chinese:"邻居节",
        keyPoints:[
          { type:"grammaire", label:"(culture) 法国文化课——邻居节", content:"本课为法国社区文化课，综合运用：否定、原因、副动词\n重点：理解文章、表达对社区活动的意见", example:"L'association a imaginé cette manifestation pour réagir face à l'indifférence et à la solitude." },
          { type:"vocabulaire", label:"L24 词汇表（书中原文）", content:"autrefois adv. 过去，从前\nattirer v.t. 吸引\navoir lieu 举行，发生\nconvivialité n.f. （社交中）亲善，友善\nen bas de loc.prép. 在……下方\nface n.f. 脸，面部\nface à loc.prép. 向着，朝着，面对，在……面前\nfête n.f. 节日，节庆；快乐，欢乐，高兴，愉快\nen fête 在欢乐中，非常快乐\nindifférence n.f. 冷漠，漠不关心\nmanifestation n.f. （引）（文化、艺术的）集会；示威游行\nmillion n.m. 百万；巨大数目，无数\nobjectif n.m. 目标，目的\nparticipant/e n. 参加者\npeur n.f. 害怕，恐惧\navoir peur (de+n. / inf.) 怕，害怕\npique-nique n.m. 野餐\nregrouper v.t. 集中；再聚集\nréunir(se) v.pr. 聚集，集合，开会（动词变位同agrandir）\nsolitude n.f. 孤独，孤单；孤独感，寂寞" },
        ],
        delfTips:[{ level:"中", label:"社区活动类文章是阅读理解常见题材", content:"法国社区活动、协会类文章常见于DELF A2阅读理解。注意相关词汇：association, bénévole, adhérent, objectif, manifestation。" }]
      },
    ]
  },
  {
    id:7, title:"L'air du temps", chinese:"时代风貌", color:"#fb923c",
    lessons:[
      { id:25, title:"La télé de demain", chinese:"明天的电视",
        keyPoints:[
          { type:"grammaire", label:"将来时的两种表达方式", content:"futur proche = aller + inf.\n→ 即将发生的事、计划\n\nfutur simple = 词干 + 词尾(-ai/-as/-a/-ons/-ez/-ont)\n→ 较远的将来、预测、承诺\n不规则词干：être→ser-, avoir→aur-, aller→ir-, faire→fer-, venir→viendr-, pouvoir→pourr-", example:"Je vais regarder la télé ce soir. (proche)\nDans 10 ans, les écrans seront partout. (simple)" },
          { type:"grammaire", label:"将来时间指示词 les indicateurs de temps", content:"demain, après-demain, la semaine prochaine\nle mois prochain, l'année prochaine\ndans + durée, bientôt, prochainement, un jour", example:"Dans cinq ans, tout le monde aura un écran portable. La semaine prochaine, nous regarderons ce film." },
          { type:"vocabulaire", label:"L25 词汇表（书中原文）", content:"adapté/e adj. （对环境）适应的；合适的，适合的\nchacun pron.indéf. 每个，每位，每……（指人或物）；每一个人\nchaîne n.f. 频道\nconséquence n.f. 后果，结果\nde plus en plus (de) loc.adv. 越来越（多的）……，日益……\ndévelopper(se) v.pr. 发展\nécran n.m. 荧光屏，银幕\nennuyeux/euse adj. 使人烦恼的；使人厌倦的，使人厌烦的\nfutur n.m. 未来，将来；[语]将来时\nimage n.f. 像，影像，图像；（人或物的）画像，图片，照片\njuste adj. 公平的，公正的；正确的，正当的 / adv. 只是，仅仅\nloisir n.m. 空闲时间，闲暇时间；pl.消遣，闲暇时的活动\nmoyen n.m. 方法，办法；工具，设备，资料\nmoyens de transport 交通工具\nnul/le adj. 无价值的，无能的\noffrir(s') v.pr. 为自己提供，给自己\nplaystation n.f. 家用游戏主机\npolluant/e adj. 污染环境的\nportable adj. 可携带的，手提的\nprobablement adv. 可能，大概\nprochainement adv. 不久后，即将\nprogramme n.m. 程序表，节目单；节目\nrallumer v.t. 重新点燃；重新接通电源\nrespirer v.i. 呼吸\nridiculle adj. 可笑的，滑稽的；荒唐的，荒谬的\nsans prép. 没有，无，不\nséminaire n.m. （大学的）研究班，研讨会" },
        ],
        delfTips:[{ level:"高", label:"将来时表达是书面写作必备", content:"能区分并正确使用futur proche（即将/计划）和futur simple（预测/承诺）是A2书面写作的基本要求。在写作中表达计划/预测时需要用到。" }]
      },
      { id:26, title:"Allô ! Tu es où ?", chinese:"喂！你在哪儿？",
        keyPoints:[
          { type:"grammaire", label:"动词不定式的多种功能", content:"① 动词后 + inf.（vouloir, pouvoir, devoir, savoir, décider de...）\n② 介词后 + inf.（pour, avant de, sans, afin de, au lieu de...）\n③ 否定式：ne pas + inf.", example:"Il refuse de s'arrêter. Pour conduire, il faut se concentrer. Sans téléphoner, il conduit mieux." },
          { type:"grammaire", label:"时间顺序 la chronologie", content:"d'abord / premièrement / en premier lieu\npuis / ensuite / après (ça)\nfinalement / enfin / en dernier lieu\nautrefois / jadis / à cette époque ↔ maintenant / aujourd'hui / actuellement", example:"D'abord, il a raccroché. Ensuite, il a éteint son portable. Finalement, il a conduit sans problème." },
          { type:"vocabulaire", label:"L26 词汇表（书中原文）", content:"arrêter(s') v.pr. 停，停步，止步\nattente n.f. 等待，等候；等候时间；期待，期望\nautomobiliste n. 机动车驾驶人\nchoquer v.t. 碰，撞；使不舒服，使不愉快；（精神上）刺激，打击；顶撞，冒犯\ncomportement n.m. 行为，举止\nconcentré/e adj. （转）专心的，思想集中的，全神贯注的\nconducteur/trice n. 司机，驾驶者\ndécrocher v.t. 拿起（电话筒）\ndoubler v.t. 超（车）\néteindre v.t. 熄灭，扑灭；关掉\nétude n.f. 学，学习；研究，探讨\nfile n.f. （人，物排成的）直列，队列\nfile d'attente 排队等待的队伍\ngagner v.i. 占上风\nkit n.m. (英）配套组装元件，成套用品\nmain n.f. 手\nmain libre 车载蓝牙（以无线蓝牙技术为基础而设计研发的车内无线免提系统）\npour le moment loc.adv. 目前，暂时\npriorité n.f. （时间、次序的）先，前；优（权），先行（权）\nraccrocher v.t. [独立使用]挂断电话\nréduire v.t. 减低，减少\nroutier/ère adj. 道路的，公路的\nseconde n.f. 秒\nsécurité n.f. 安全\n(la) Sécurité routière 道路（交通）安全管理局\nsérieux/se adj. 认真的，用功的；可靠的；认真做的（指物）；严肃的；重大的\nservir (à) v.t.ind. 对……有用；用于……，用作……\nsurtout adv. 尤其，特别\nvolant n.m. 驾驶盘，方向盘；（转）驾驶汽车\nau volant loc.adv. 驾车行进中" },
        ],
        delfTips:[{ level:"中", label:"时间顺序词是书面表达必备连词", content:"叙事类写作必须使用时间顺序词（d'abord, ensuite, enfin）来组织段落结构，是DELF书面表达「连贯性」评分维度的核心要求。" }]
      },
      { id:27, title:"Situation de crise", chinese:"危机状况",
        keyPoints:[
          { type:"grammaire", label:"结果的表达 l'expression de la conséquence", content:"donc（所以）/ alors（那么）\nc'est pourquoi（因此）\npar conséquent（因此，结果）\nsi bien que + 主谓句（以至于）\ntellement + adj./adv. + que（如此……以至于）", example:"Il y a moins de lecteurs, donc les journaux ferment. La presse est tellement chère que les jeunes n'en achètent pas." },
          { type:"grammaire", label:"强调结构 la mise en relief", content:"C'est...qui... = 强调主语\nC'est...que... = 强调其他成分（宾语、时间、地点等）", example:"C'est la radio qui attire les jeunes. C'est Internet que les jeunes préfèrent. C'est hier qu'il est arrivé." },
          { type:"vocabulaire", label:"L27 词汇表（书中原文）", content:"baisser v.i. 降低，减弱（高度、价格、体力、视力等）\nces dernières années loc.adv. 最近几年\ncompter v.t. 数，计算\nconcurrence n.f. 竞争，竞赛\nconcurrencer v.t. 与……竞争（动词变位同déplacer）\ncorrectement adv. 正确地，符合规律地；合适地，端正地\ncrise n.f. 危机\nde moins en moins (de) loc.adv. 越来越少（的……），越来越不……\ndévelopper v.t. 发展\nélevé/e adj. 高的\nen attendant loc.adv. 在此期间，暂且；无论如何，反正\nen ce moment loc.adv. 此刻，现在\nexemplaire n.m. 册数；张数；份数\nfréquenter v.t. 常去，时常出入于（某人）来往\ngouverne n.m. 政府\njournale télévisé 电视新闻\nkiosque n.m. 凉亭，亭子\nkiosque (à journaux) 报亭\nlister v.t. 把……列成表，把……编成清单\nmédias n.m.pl. （美）（影响广泛的）宣传工具，大众传播媒介（指广播、电视、电影、报刊等），大众媒体，传媒\nmontrer v.t. 表明，说明，证明\npar prép. [表示时间，尤指天气]在……时候\npar tous les temps loc.adv. 在所有天气状况下，风雨无阻地\nprésent/e adj. 在场的，到场的；存在的，出现的；现时的，现在的\nproposition n.f. 提议；提案\nrapport n.m. 报告，汇报；报道\nservir v.t. 为……服务，为……尽责，伺候，服侍\nvente n.f. 卖；销售\nvie n.f. 生命力，生气，活力，活跃" },
        ],
        delfTips:[{ level:"高", label:"结果表达和强调结构提升写作层次", content:"C'est...qui/que强调结构是书面表达增分句型。donc/c'est pourquoi等结果连词是DELF写作「连贯性」的重要体现。两者结合使用能显示较高的语言能力。" }]
      },
      { id:28, title:"La presse magazine", chinese:"期刊杂志",
        keyPoints:[
          { type:"grammaire", label:"(culture) 法国报刊文化课", content:"本课为文化课，综合运用：将来时、结果表达、强调结构\n重点：理解法国报刊类型和阅读习惯", example:"C'est la presse de télévision qui se vend le mieux. Sur les dix magazines les plus vendus, on trouve sept magazines de télé." },
          { type:"vocabulaire", label:"L28 词汇表（书中原文）", content:"actualité n.f. 新闻，时事\nabonner(s') v.pr. 订阅，预订\nbande-annonce n.f. （电影或电视）预告片\nbeaux(-arts) n.m.pl. 美术\nchoc adj.inv. (俗）令人震惊的 / n.m. 冲击，撞击；冲突；抵触；（精神上的）打击\ncomparer v.t. 比较，对照\ncouverture n.f. 遮盖物，被子，毡；封面\ndestiner v.t. 预先决定给，保留给；准备供……之用，准备备……之用\néconomie n.f. 经济\nféminin/e adj. 女性的，有关女性的\ngros/se adj. 大的，粗大的；巨大的（用于一些习惯用语）；重要的，重大的，有影响的\nhebdo(madaire) n.m. 周刊，周报\njeunesse n.f. 青年时代，青春；青年一代，青少年\nlecteur/trice n. 读者\nmagazine presse people 刊载名人轶闻（特别是名人私生活）的杂志\nmasculin/e adj. 男性的，有关男性的\nnuméro n.m. 号，号数，号码 / numéro un 主要的，头号的\npoint n.m. 点；（引）要点，问题\npremière n.f. （戏剧的）首次演出，（电影的）首映\nrevue n.f. 检查，回顾；杂志，期刊\nsciences n.f.pl. 自然科学\nsite n.m. 位置；网络站点\nstar n.f. 明星\nvendu/e adj. 已出售的；被收买的\nversion n.f. 版本；译本；说法" },
        ],
        delfTips:[{ level:"中", label:"媒体类文章常见于阅读理解", content:"新闻、报刊、媒体类文章是DELF A2阅读理解常见题材。注意相关词汇：quotidien（日报）、hebdomadaire（周报）、mensuel（月刊）、abonnement（订阅）。" }]
      },
    ]
  },
  {
    id:8, title:"Bon voyage !", chinese:"旅途愉快！", color:"#f87171",
    lessons:[
      { id:29, title:"Ailleurs", chinese:"在别处",
        keyPoints:[
          { type:"grammaire", label:"复合过去时中过去分词的配合", content:"① avoir助动词：若COD在动词前（代词或que引导的从句），过去分词与COD性数配合\nLes livres qu'il a écrits... / Je les ai pris.\n② être助动词：过去分词始终与主语性数配合\nElle est partie. Elles sont arrivées.", example:"La chanson que j'ai chantée est belle. Elles sont revenues heureuses. Je l'ai rencontrée à Paris." },
          { type:"vocabulaire", label:"L29 词汇表（书中原文）", content:"apprendre à + inf. 学……，养成……习惯（动词变位同prendre）\nautomne n.m. 秋天，秋季\nautre pron.indéf. 另一个人，另一件事物；其他人，其他事物\nles autres 所有其他的人，别人\nbonheur n.m. 幸福；幸运，运气\ncas n.m. 情况\nen tout/tous cas loc.adv. 不管怎样，无论如何\nchercher v.t. 寻求，谋求\nchercher à + inf. 力图/力求做某事\ncircuit n.m. 弯曲的路，环形路线\ncircuit touristique 旅游路线\ncommuniquer v.i. 有联系，来往\ndécouverte n.f. 发现；发现物\ndécouvrir v.t. 揭开盖子；发现，发觉（动词变位同offrir）\nemmener v.t. 带走（人），领走（人）（动词变位同acheter）\nfaçon n.f. 方式，方法\nfantastique adj. （俗）难以置信的，不同寻常的\ngénial/e adj. 天才的，有才华的\nhiver n.m. 冬天，冬季\nliberté n.f. 自由\nmerveilleux/se adj. 令人赞叹的，卓越的，出色的\nnavigateur/trice n. 航海者，航海家\nprintemps n.m. 春天，春季\nséjour n.m. 逗留，旅居；逗留期" },
        ],
        delfTips:[{ level:"高", label:"过去分词配合是书面表达高频失分点", content:"复合过去时中COD前置时过去分词性数配合是DELF A2书面表达最常见失分点：je l'ai vue（fém.）/ je les ai pris（masc.pl.）/ je les ai prises（fém.pl.）。" }]
      },
      { id:30, title:"Souvenir de voyage", chinese:"旅行回忆",
        keyPoints:[
          { type:"grammaire", label:"时间标记词 les marqueurs chronologiques", content:"d'abord, puis, ensuite, après (ça), finalement, enfin\nun jour, un mois plus tard, quelque temps après\nautrefois / à cette époque / à ce moment-là", example:"D'abord, il m'a parlé de choses banales. Puis, les questions sont devenues plus personnelles. Un mois plus tard, il est réapparu." },
          { type:"grammaire", label:"时长的表达 l'expression de la durée", content:"pendant + 时间段（持续多长时间）\ndepuis + 时间点/段（从那时到现在）\nil y a + 时间段（多久以前）\ndans + 时间段（多久之后）\nune marche de deux heures（两小时的步行）", example:"Elle a voyagé pendant deux semaines. Il y a deux ans, nous nous sommes mariés. Dans dix minutes, le train part." },
          { type:"vocabulaire", label:"L30 词汇表（书中原文）", content:"âgé/e adj. 年龄为……的；上了年纪的，老年的\nagir(s'~ de) v.pr.impers. 有关系到，关系到，涉及（动词变位同agrandir）\nAvignon 阿维尼翁（法国城市）\nbanal/e adj. 平常的，平庸的，乏味的（多用于贬义）\nbavard/e adj. 话多的；多嘴的，长舌的\napparaître v.i. （突然）出现（动词变位同paraître）\ncompartiment n.m. 轮船上被隔开的小单间，火车车厢内的包间\ndétendre v.t. 使轻松，使缓和，放松（动词变位同rendre）\nénervé/e adj. (俗）愤火的\nénerver v.t. (俗）使激动；（俗）使恼火\nexplication n.f. （对难以理解的东西的）解释；（对原因、理由作出的）说明\nHaute-Savoie(la) 上萨瓦省（法国省份，位于法瑞边境）\npassage n.m. (文艺作品等的）段落，章节\nprofiter(de) v.t.ind. 利用，自……得益\nproposer à qn 向某人推荐……\nproposer de faire qch. à qn 推荐某人做某事\nquitter(se) v.pr. 分离，分别\nrécit n.m. 叙述，叙事；故事\nréapparaître v.i. 再现，重新出现（动词变位同paraître）\nreconnaître v.t. 认出，辨认出；承认（动词变位同connaître）\nredonner v.t. 归还；再给\nrencontre n.f. 碰见，遇见；会面，会见\nterminus n.m. (铁路、公共汽车等的）终点站\ntitre n.m. 书名，标题，题目\nvague adj. 不明确的，含混不清的，含糊的" },
        ],
        delfTips:[{ level:"高", label:"叙事写作的标准模式", content:"imparfait（背景/状态）+ passé composé（事件）+ 时间标记词（d'abord/puis/finalement）= DELF A2叙事写作标准结构。掌握此模式可同时满足「语言正确性」和「连贯性」两个评分维度。" }]
      },
      { id:31, title:"Album photos", chinese:"摄影集",
        keyPoints:[
          { type:"grammaire", label:"直接宾语代词 COD (le/la/les)", content:"替代直接宾语，置于动词前（复合时态放助动词前）\n过去分词与前置COD性数配合！", example:"Tu as visité Rome ? – Oui, je l'ai visitée. (la=Rome, fém.)\nTu as pris ces photos ? – Oui, je les ai prises." },
          { type:"grammaire", label:"间接宾语代词 COI (lui/leur) + 位置规则", content:"lui/leur 替代 à + 人\n位置：在动词前（复合时态放助动词前）\n双代词顺序：COD+COI → me/te/nous/vous在前，lui/leur在后\n例外：me/te/lui/leur+le/la/les时，COD在前", example:"Je lui téléphone. Je leur écris. Je le lui envoie. (le=COD先，lui=COI后)" },
          { type:"vocabulaire", label:"L31 词汇表（书中原文）", content:"album n.m. 照相簿；集邮册；纪念册；画册\nCoréen/ne n. 朝鲜人，韩国人\ndestiner v.t. 保留给，准备给\nd'un côté..., de l'autre 一边……，另一边……；一方面……，另一方面……\nédition n.f. 出版，发行；版，版本；出版业\nempêcher(s') v.pr. 自制，自禁\nne pas s'empêcher de faire qch. 忍不住做某事\nEuropéen/ne n. 欧洲人\névident/e adj. 明显的，显而易见的\nfaire plaisir à qn 使某人高兴，讨好某人\nFlorence 佛罗伦萨（意大利城市）\nhumour n.m. 幽默，幽默感\nméchant/e adj. 恶的，恶毒的，凶的\nmonument n.m. 纪念性建筑物，遗迹，古迹\nParthénon(le) 希腊雅典的帕特农神庙\nPise 比萨（意大利中西部城市）\nplanète n.f. 行星\nprendre v.t. 记录，拍摄，复制\nP(-).S(.) (拉）[Post-Scriptum的缩写形式]（信末的）又及，附言\nregard n.m. 目光，眼神；视角\nRome 罗马（意大利首都）\nshort n.m. 短运动裤\nsurprenant/e adj. 出人意料的，使人惊奇的\ntouriste n. 旅行者，观光者\nVenise 威尼斯（意大利东北部文化古都）" },
        ],
        delfTips:[{ level:"高", label:"COD/COI代词是书面表达高频考点", content:"直接宾语代词（le/la/les）和间接宾语代词（lui/leur）的正确使用是DELF A2语法必考点。尤其注意：复合过去时中COD前置时过去分词的性数配合（je l'ai achetée）。" }]
      },
      { id:32, title:"La poésie des villes", chinese:"城市诗篇",
        keyPoints:[
          { type:"grammaire", label:"(culture) 诗歌文化课", content:"本课为诗歌欣赏文化课，综合运用COD/COI代词\n重点：理解诗歌语言、表达对城市/旅行的感受\n语言功能：Raconter des souvenirs de voyages / Donner votre avis sur des comportements", example:"Des villes et encore des villes / J'ai des souvenirs de villes comme on a des souvenirs d'amours." },
          { type:"vocabulaire", label:"L32 词汇表（书中原文）", content:"adolescence n.f. 青春，青少年期（男性为14-20岁，女性为12-18岁）\nà peine loc.adv. 刚刚，才；几乎不，勉强\nà quoi bon 有什么用，何必\nardent/e adj. 燃烧的，点着的；火热的，炽热的，灼热的\naventure n.f. 意外事件，偶发事件；奇遇，惊险活动\nbrûler v.i. 燃烧，烧着；发热，发烫；（转）（内心）激动，渴望，急切\ncar conj. 因为\ncitadin/e n. 城市居民，城里人\nclocher n.m. 钟楼\ncommentaire n.m. 批注，说明；评论\ndésir n.m. 愿望，要求，欲望\némotion n.f. 感情；（引）感动，激动\nÉquateur n.m. 厄瓜多尔\néveiller(s') v.pr. 睡醒，苏醒\nfou/folle adj. 疯的，发疯的；疯狂的，狂热的，不受约束的\ngarder v.t. 保存，保管；长时间拿住，保持住；保留\nilluminer(s') v.pr. 变亮；发光，闪耀\njazz n.m. 爵士乐\nlieu n.f. 法国古里（约合4公里）\nMoscou 莫斯科（俄罗斯首都）\nPacifique(le) 太平洋\npoésie n.f. 诗，诗歌，诗词\nprose n.f. 散文\nsentiment n.m. 感情；情感，爱，爱情\nSéville 塞维利亚（西班牙安达卢西亚省首府）\ntemple n.m. 庙宇；神殿；教堂\ntour n.m. 轮值，轮班\ntour à tour loc.adv. 依次，相继，交替地，时而……时而……\ntranssibérien n.m. 西伯利亚大铁路" },
        ],
        delfTips:[{ level:"中", label:"旅行感受表达是口试加分项", content:"能用丰富的词汇表达对城市、旅行的感受（C'était magnifique / inoubliable / émouvant）是口试单独陈述评分「表达丰富性」的体现。" }]
      },
    ]
  },
  {
    id:9, title:"Vous voulez mon avis ?", chinese:"您想听我的意见吗？", color:"#38bdf8",
    lessons:[
      { id:33, title:"C'est quoi le bonheur ?", chinese:"幸福是什么？",
        keyPoints:[
          { type:"grammaire", label:"现在时中的间接引语 le discours indirect au présent", content:"直接引语 → 间接引语（présent→présent，时态不变）\ndire que + 陈述句\ndemander si + 疑问句（无倒装）\ndemander de + 不定式（转述命令）", example:"Il dit : « Je suis heureux. » → Il dit qu'il est heureux.\nElle demande : « Tu votes ? » → Elle demande si tu votes.\nIl demande : « Venez ! » → Il demande de venir." },
          { type:"vocabulaire", label:"L33 词汇表（书中原文）", content:"carrière n.f. 职业，生涯\nconformité n.f. 相似，类似；相容，一致\nen conformité avec 按照，依照，与……一致\névoquer v.t. 回忆，追忆，想起；令人想起；提及，提到\nintituler v.t. 给……题名，加标题于……\nmoral/e adj. 道德的，道德方面的\nnormal/e adj. 正常的\nparmi prép. 在……之中，在……中间\npersonnalité n.f. 要人，知名人士\npréciser v.t. 明确表达，明确指出；使清楚，明确说明\nprincipe n.m. 原则，准则\npublier v.t. 公布，发表；出版，发行\nreligieux/se n. 修会会员，修道士，修女\nreligion n.f. 宗教\nremarquer v.t. 注意，觉察，看到；指出\nréponse n.f. 回答；答案\nrésultat n.m. 结果；答案\nréussi/e adj. 做完的，成功的；出色的\nréussir v.i. 获得成功；取得成绩\nréussite n.f. 成功，成就\nsymboliser v.t. 象征，是……的象征" },
        ],
        delfTips:[{ level:"高", label:"间接引语是书面写作加分语法", content:"间接引语（discours indirect）让写作更显成熟，是DELF A2→B1过渡语法考点。转述他人观点时使用：Il dit que / Elle demande si / Il leur demande de。" }]
      },
      { id:34, title:"À voté !", chinese:"已投票！",
        keyPoints:[
          { type:"grammaire", label:"对立与让步 l'opposition et la concession", content:"对立：mais, par contre, en revanche\nalors que（而，却）, tandis que（却，然而）\n让步：même si（即使）, pourtant（然而，可是）, cependant\nmalgré（尽管）, au contraire（相反地）\ncontrairement à（与……相反）\nau lieu de（不……而……）", example:"Il s'intéresse à la politique, mais il ne vote pas. Même s'il est fatigué, il vote toujours. Contrairement à ses amis, il vote régulièrement." },
          { type:"grammaire", label:"中性指示代词 ce qui, ce que", content:"ce qui = 不定先行词 + qui（充当从句主语）\nce que = 不定先行词 + que（充当从句宾语或表语）\n用于：转述（引导间接疑问）；强调句", example:"Ce qui m'intéresse, c'est la politique. Je ne sais pas ce que tu veux. Ce qui me dérange, c'est l'abstention." },
          { type:"vocabulaire", label:"L34 词汇表（书中原文）", content:"brésilien/ne adj. 巴西的\nbureau n.m. 局，署，处，所等办公地点；行政乡，乡镇（自1789年划定为法国最小的行政单位）\ncondition n.f. 条件；状况，情况，环境\ncontinu/e adj. 连续的，不间断的\ncontrairement adv. 相反地\ncontrairement à loc.prép. 与……相反\ncourrier n.m. 邮件，信件\ndéménager v.i. 搬家，迁居（动词变位同manger）\ndéposer v.t. 提交，呈交，提呈\ndroite n.f. 右派，右翼政党\nélection n.f. 选举\nélectoral/e adj. 选举的\nempêcher v.t. 阻止，妨碍\nempêcher qn de faire qch. 阻止/妨碍某人做某事\nexprimer v.t. （用语言、文字）表达，表示；（用非语言方式）表示，表达，表现\ns'exprimer v.pr. 表现，显露，表达自己的思想\ngauche n.f. （舆论、党派的）左派，左翼\ninscrire(s') v.pr. 报名参加，进行登记（动词变位同écrire）\ninscription n.f. 登记；报名，注册\nlaisser v.t. 让，任，随，由，任凭\nmajeur/e adj. 成年的\nnécessaire adj. 必需的，必要的\noublier v.t. 忘记，忘却\noublier de faire qch. 忘记做某事\npourtant adv. 然而，可是\nprésidente n.m. （会议或社团的）主席，会长，社长；（国家政府的）总统，委员长，议长\nréinscrire(se) v.pr. 再登记（动词变位同écrire）\nremplir v.t. 装满，充满；填写，填补；使满足（动词变位同agrandir）\nretourner v.t. 退回\nsuivre v.i. 随后而至\nfaire suivre 如本人不在，请按新地址转寄（一般标注在信封上）\nvote n.m. 投票，表决，选举；选票\nbureaux de vote 投票处（站）\nvoter v.i. 投票，表决" },
        ],
        delfTips:[{ level:"高", label:"对立/让步连词是写作高频考点", content:"même si, pourtant, contrairement à等让步/对立连词是DELF A2书面表达中表达复杂观点的必备工具，也是「连贯性」评分维度的关键。正确使用这些连词能显示A2→B1过渡水平。" }]
      },
      { id:35, title:"Votre avis nous intéresse", chinese:"您的意见对我们很重要",
        keyPoints:[
          { type:"grammaire", label:"直陈式还是虚拟式？", content:"直陈式（indicatif）：表达事实、确定的事情\n虚拟式（subjonctif）：情感、愿望、义务、怀疑、必要性触发\n常见触发词：il faut que, il est important que, je veux que, il est indispensable que, bien que（尽管）", example:"Je pense qu'il vient. (indicatif, 确定的事实) \n/ Je veux qu'il vienne. (subjonctif, 愿望)" },
          { type:"vocabulaire", label:"L35 词汇表（书中原文）", content:"affirmation n.f. 作出断定的陈述\navis n.m. 见解，意见\ndéfavorisé/e adj. （经济、社会、文化等）条件差的，处于不利地位的\néducation n.f. 教育；训练\nemploi n.m. 使用；用法；职业，职位，职务\nexcessif/ve adj. 极端的；过分的\nextrêmement adv. 极端地，非常地，特别地，过分地\nfinancier/ère adj. 财政的；（个人）经济状况的，金钱的\nimpression n.f. 印象，感受\navoir l'impression de (+inf.) / que (ind.) 感觉到……，仿佛觉得……\ninciter v.t. 激励，鼓动，促使\nmentalité n.f. 思想，心理；观念\npartage n.m. 分配，分享\nplus ou moins loc.adv. 或多或少，多少有一点；大致，左右\npromotion n.f. 升级，晋级，提升\nréaliser v.t. 明白，了解，认识清楚\nresponsabilité n.f. 责任\nrôle n.m. 角色，（引）生活中的角色；职务，职责；影响，作用\nsolidarité n.f. 团结一致\nutile adj. 有用的，有益的\nvaleur n.f. 价值，价格；重要性，有用性；pl.社会准则，道德标准，审美标准" },
        ],
        delfTips:[{ level:"中", label:"虚拟式A2阶段只需掌握基础", content:"A2阶段虚拟式只需掌握il faut que + subjonctif这一最常用结构，能正确使用可在写作中加分。不需要掌握所有触发词。" }]
      },
      { id:36, title:"Une question de valeurs", chinese:"一个价值观问题",
        keyPoints:[
          { type:"grammaire", label:"(review) 综合——辩论与表达个人观点", content:"表达赞同：Je suis (tout à fait) d'accord. / Je partage cet avis.\n表达反对：Je ne suis pas d'accord. / Au contraire.\n表达个人意见：Selon moi... / À mon avis... / Pour ma part...\n表达怀疑：Je ne suis pas sûr(e) que + subj.", example:"Selon moi, les magasins devraient rester fermés le dimanche. Je ne suis pas d'accord, au contraire, je pense que c'est une bonne idée." },
          { type:"vocabulaire", label:"L36 词汇表（书中原文）", content:"accepter v.t. 接受；同意，答应\naccepter de + inf. 同意做……，答应做……，愿意做……\nà la mode loc.adv. 流行，时兴，风行一时\narrêté n.m. （政府机关的）决议，决定，法令\nautorisation n.f. 准许，允许，同意；许可证\nautoriser v.t. 准许，允许\nautoriser qn à faire qch. 准许某人做某事\ncarte n.f. 扑克牌\ncode n.m. 法典，法规；（俗）法律；规则，规章\ncode du travail 劳动法，劳工法\ndemander(se) v.pr. 自问，寻思，思忖；互问\nemployé/e n. 职员，雇员\nEssonne(l') 埃松省（法国省份，位于巴黎市南部）\nfamilial/e adj. 家庭的，家族的；家庭式的，具有家庭特点、气氛亲切的\nillustrer v.t. （引）（举例、加注）说明，阐明，表明；加插图\ninfirmier/ère n. 护士\nloi n.f. 法律，法令\nouverture n.f. 开门营业\npréfectoral/e adj. （法国）省长的，省政府的\nrefuser v.t. 拒绝\nrefuser de + inf. 拒绝做……\nsincère adj. 真诚的，诚恳的；直率的" },
        ],
        delfTips:[{ level:"高", label:"表达个人观点是口试核心能力", content:"DELF A2口试第三部分（互动）要求表达并维护自己的观点。必须掌握：selon moi / je pense que / je ne suis pas d'accord parce que / au contraire。这是口试评分「表达能力」的核心。" }]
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
//  MAIN APP — Mobile-first (iPhone 14 Pro 393px)
// ═══════════════════════════════════════════════════════════
function useMobile() {
  const [mobile, setMobile] = useState(() => typeof window !== "undefined" ? window.innerWidth < 768 : false);
  useEffect(() => {
    const fn = () => setMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return mobile;
}

export default function App() {
  const [apiKey, setApiKey] = useState(() => loadData("fla_apikey", null));
  const [view, setView] = useState({ type: "dashboard" });
  const [progress, setProgress] = useState(() => loadData("fla_progress", {}));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isMobile = useMobile();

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

  const currentUnit = view.type === "lesson" ? CURRICULUM.find(u => u.id === view.unitId) : null;

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"#070b14", fontFamily:"'DM Sans',sans-serif", color:"#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#2d3748;border-radius:99px}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideIn{from{transform:translateX(-100%)}to{transform:translateX(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .anim{animation:fadeUp .3s ease}
        .card-hover:active{opacity:.85}
        .btn:active{opacity:.8;transform:scale(.98)}
        input:focus{outline:none!important;border-color:#d4af37!important;box-shadow:0 0 0 2px rgba(212,175,55,.2)!important}
        @media(hover:hover){
          .nav-item:hover{background:rgba(255,255,255,.05)!important}
          .lesson-row:hover{background:rgba(255,255,255,.04)!important}
          .card-hover:hover{transform:translateY(-2px);box-shadow:0 8px 30px rgba(0,0,0,.4)!important}
          .btn:hover{opacity:.88;transform:translateY(-1px)}
        }
      `}</style>

      {/* DESKTOP SIDEBAR (hidden on mobile) */}
      {!isMobile && (
        <aside style={{ width:260, minWidth:260, background:"#0d111d", borderRight:"1px solid #1e2740", display:"flex", flexDirection:"column", position:"fixed", top:0, left:0, bottom:0, zIndex:100, overflow:"hidden" }}>
          <div style={{ padding:"16px 14px", borderBottom:"1px solid #1e2740", display:"flex", alignItems:"center", gap:10, cursor:"pointer" }} onClick={() => setView({type:"dashboard"})}>
            <div style={{ width:34, height:34, borderRadius:8, background:"linear-gradient(135deg,#d4af37,#a0522d)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>🇫🇷</div>
            <div><div style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:15, color:"#f0e6c8", lineHeight:1 }}>你好法语 2</div><div style={{ fontSize:11, color:"#64748b", marginTop:2 }}>A2 学习系统</div></div>
          </div>
          <div style={{ flex:1, overflowY:"auto", padding:"4px 0" }}>
            <DesktopNavItem icon="🏠" label="首页总览" active={view.type==="dashboard"} onClick={() => setView({type:"dashboard"})} />
            <DesktopNavItem icon="🏆" label="综合测试" active={view.type==="comprehensiveTest"} onClick={() => setView({type:"comprehensiveTest"})} done={progress["COMP_TEST"]?.done} />
            {CURRICULUM.map(unit => (
              <UnitNavSection key={unit.id} unit={unit} view={view} setView={setView} progress={progress} />
            ))}
          </div>
          <div style={{ padding:"12px 16px", borderTop:"1px solid #1e2740" }}>
            <button onClick={() => { saveData("fla_apikey", null); setApiKey(null); }}
              style={{ background:"transparent", border:"none", color:"#475569", cursor:"pointer", fontSize:11, fontFamily:"'DM Sans',sans-serif" }}>
              🔑 更换 API Key
            </button>
          </div>
        </aside>
      )}

      {/* MOBILE DRAWER */}
      {isMobile && drawerOpen && (
        <>
          <div onClick={() => setDrawerOpen(false)}
            style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.6)", zIndex:199 }} />
          <aside style={{ position:"fixed", top:0, left:0, bottom:0, width:"82vw", maxWidth:320, background:"#0d111d", zIndex:200, display:"flex", flexDirection:"column", animation:"slideIn .22s ease", overflowY:"auto" }}>
            <div style={{ padding:"20px 16px 14px", borderBottom:"1px solid #1e2740", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:34, height:34, borderRadius:8, background:"linear-gradient(135deg,#d4af37,#a0522d)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🇫🇷</div>
                <div><div style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:15, color:"#f0e6c8" }}>你好法语 2</div><div style={{ fontSize:11, color:"#64748b", marginTop:2 }}>A2 学习系统</div></div>
              </div>
              <button onClick={() => setDrawerOpen(false)} style={{ background:"transparent", border:"none", color:"#64748b", fontSize:22, cursor:"pointer", padding:"4px 8px" }}>✕</button>
            </div>
            <div style={{ padding:"8px 0", flex:1 }}>
              <DrawerNavItem icon="🏠" label="首页总览" active={view.type==="dashboard"} onClick={() => { setView({type:"dashboard"}); setDrawerOpen(false); }} />
              <DrawerNavItem icon="🏆" label="综合测试" active={view.type==="comprehensiveTest"} onClick={() => { setView({type:"comprehensiveTest"}); setDrawerOpen(false); }} done={progress["COMP_TEST"]?.done} />
              {CURRICULUM.map(unit => (
                <UnitNavSection key={unit.id} unit={unit} view={view} setView={(v) => { setView(v); setDrawerOpen(false); }} progress={progress} />
              ))}
            </div>
            <div style={{ padding:"14px 16px", borderTop:"1px solid #1e2740" }}>
              <button onClick={() => { saveData("fla_apikey", null); setApiKey(null); }}
                style={{ background:"transparent", border:"none", color:"#475569", cursor:"pointer", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>
                🔑 更换 API Key
              </button>
            </div>
          </aside>
        </>
      )}

      {/* MAIN CONTENT */}
      <main style={{ marginLeft: isMobile ? 0 : 260, flex:1, minHeight:"100vh", paddingBottom: isMobile ? 80 : 0 }}>
        {/* MOBILE TOP BAR */}
        {isMobile && (
          <div style={{ position:"sticky", top:0, zIndex:100, background:"#0d111d", borderBottom:"1px solid #1e2740", padding:"12px 16px", display:"flex", alignItems:"center", gap:12 }}>
            <button onClick={() => setDrawerOpen(true)}
              style={{ background:"transparent", border:"none", color:"#94a3b8", fontSize:22, cursor:"pointer", padding:"4px", display:"flex", alignItems:"center" }}>
              ☰
            </button>
            <div style={{ flex:1, display:"flex", alignItems:"center", gap:8, overflow:"hidden" }}>
              {currentUnit && (
                <span style={{ fontSize:11, color:currentUnit.color, fontWeight:600, whiteSpace:"nowrap" }}>U{currentUnit.id}</span>
              )}
              <span style={{ fontFamily:"'Playfair Display',serif", fontSize:16, color:"#f0e6c8", fontWeight:700, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                {view.type === "dashboard" ? "首页总览" :
                 view.type === "lesson" ? (() => { const u = CURRICULUM.find(x => x.id === view.unitId); const l = u?.lessons.find(x => x.id === view.lessonId); return l ? `L${l.id} ${l.chinese}` : ""; })() :
                 view.type === "unitTest" ? `U${view.unitId} 单元测试` :
                 "综合测试"}
              </span>
            </div>
            <div style={{ width:32, height:32, borderRadius:8, background:"linear-gradient(135deg,#d4af37,#a0522d)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>🇫🇷</div>
          </div>
        )}

        {view.type==="dashboard" && <Dashboard curriculum={CURRICULUM} progress={progress} setView={setView} visitedCount={visitedCount} completedCount={completedCount} testedUnits={testedUnits} overallPct={overallPct} totalLessons={totalLessons} isMobile={isMobile} />}
        {view.type==="lesson" && <LessonView unitId={view.unitId} lessonId={view.lessonId} curriculum={CURRICULUM} progress={progress} updateProgress={updateProgress} setView={setView} apiKey={apiKey} isMobile={isMobile} />}
        {view.type==="unitTest" && <UnitTest unitId={view.unitId} curriculum={CURRICULUM} progress={progress} updateProgress={updateProgress} setView={setView} apiKey={apiKey} isMobile={isMobile} />}
        {view.type==="comprehensiveTest" && <ComprehensiveTest curriculum={CURRICULUM} progress={progress} updateProgress={updateProgress} setView={setView} apiKey={apiKey} isMobile={isMobile} />}
      </main>

      {/* MOBILE BOTTOM NAV */}
      {isMobile && (
        <nav style={{ position:"fixed", bottom:0, left:0, right:0, background:"#0d111d", borderTop:"1px solid #1e2740", display:"flex", zIndex:100, paddingBottom:"env(safe-area-inset-bottom,0px)" }}>
          {[
            { icon:"🏠", label:"首页", type:"dashboard" },
            { icon:"📚", label:"课程", type:"lesson" },
            { icon:"📝", label:"单元测", type:"unitTest" },
            { icon:"🏆", label:"综合考", type:"comprehensiveTest" },
          ].map(item => {
            const isActive = view.type === item.type || (item.type === "lesson" && view.type === "lesson");
            return (
              <button key={item.type}
                onClick={() => {
                  if (item.type === "dashboard") setView({type:"dashboard"});
                  else if (item.type === "comprehensiveTest") setView({type:"comprehensiveTest"});
                  else if (item.type === "lesson") {
                    const firstUnit = CURRICULUM[0];
                    setView({type:"lesson", unitId:firstUnit.id, lessonId:firstUnit.lessons[0].id});
                  } else if (item.type === "unitTest") {
                    const u = view.unitId ? CURRICULUM.find(x => x.id === view.unitId) : CURRICULUM[0];
                    setView({type:"unitTest", unitId:u?.id || 1});
                  }
                }}
                style={{ flex:1, background:"transparent", border:"none", cursor:"pointer", padding:"10px 4px 8px", display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
                <span style={{ fontSize:20 }}>{item.icon}</span>
                <span style={{ fontSize:10, color: isActive ? "#d4af37" : "#475569", fontWeight: isActive ? 600 : 400, fontFamily:"'DM Sans',sans-serif" }}>{item.label}</span>
                {isActive && <div style={{ width:18, height:2, background:"#d4af37", borderRadius:99, marginTop:1 }} />}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}

function DesktopNavItem({ icon, label, active, onClick, done }) {
  return (
    <div className="nav-item" onClick={onClick}
      style={{ padding:"9px 14px", cursor:"pointer", display:"flex", alignItems:"center", gap:10, borderRadius:6, margin:"2px 6px", background: active ? "rgba(212,175,55,.15)" : "transparent", color: active ? "#d4af37" : "#94a3b8" }}>
      <span style={{ fontSize:16, flexShrink:0 }}>{done ? "★" : icon}</span>
      <span style={{ fontSize:13, fontWeight:500 }}>{label}</span>
    </div>
  );
}

function DrawerNavItem({ icon, label, active, onClick, done }) {
  return (
    <div className="nav-item" onClick={onClick}
      style={{ padding:"14px 20px", cursor:"pointer", display:"flex", alignItems:"center", gap:12, background: active ? "rgba(212,175,55,.12)" : "transparent", color: active ? "#d4af37" : "#94a3b8" }}>
      <span style={{ fontSize:20, flexShrink:0 }}>{done ? "★" : icon}</span>
      <span style={{ fontSize:14, fontWeight:500 }}>{label}</span>
    </div>
  );
}

function UnitNavSection({ unit, view, setView, progress }) {
  const [expanded, setExpanded] = useState(view.unitId === unit.id);
  const doneCount = unit.lessons.filter(l => progress[`L_${l.id}`]?.exerciseDone).length;
  return (
    <div>
      <div onClick={() => setExpanded(!expanded)} className="nav-item"
        style={{ padding:"10px 14px", cursor:"pointer", display:"flex", alignItems:"center", gap:8, borderRadius:6, margin:"2px 6px" }}>
        <div style={{ width:8, height:8, borderRadius:"50%", background:unit.color, flexShrink:0 }} />
        <span style={{ fontSize:13, color:"#cbd5e1", flex:1, fontWeight:500 }}>U{unit.id} {unit.chinese}</span>
        <span style={{ fontSize:11, color:unit.color }}>{doneCount}/{unit.lessons.length}</span>
        <span style={{ fontSize:11, color:"#475569" }}>{expanded ? "▾" : "▸"}</span>
      </div>
      {expanded && (
        <div style={{ marginLeft:20 }}>
          {unit.lessons.map(l => {
            const p = progress[`L_${l.id}`] || {};
            const active = view.type==="lesson" && view.lessonId===l.id;
            return (
              <div key={l.id} className="lesson-row" onClick={() => setView({type:"lesson",unitId:unit.id,lessonId:l.id})}
                style={{ padding:"10px 10px", cursor:"pointer", display:"flex", alignItems:"center", gap:8, borderRadius:5, margin:"1px 4px", background: active ? `${unit.color}20` : "transparent" }}>
                <span style={{ fontSize:12, width:14, color: p.exerciseDone ? "#34d399" : p.visited ? "#fbbf24" : "#475569" }}>
                  {p.exerciseDone ? "✓" : p.visited ? "·" : "○"}
                </span>
                <span style={{ fontSize:13, color: active ? "#e2e8f0" : "#64748b" }}>L{l.id} {l.chinese}</span>
              </div>
            );
          })}
          <div className="lesson-row" onClick={() => setView({type:"unitTest",unitId:unit.id})}
            style={{ padding:"10px 10px", cursor:"pointer", display:"flex", alignItems:"center", gap:8, borderRadius:5, margin:"1px 4px",
              background: view.type==="unitTest" && view.unitId===unit.id ? `${unit.color}20` : "transparent" }}>
            <span style={{ fontSize:12, width:14, color: progress[`UT_${unit.id}`]?.done ? "#fbbf24" : "#475569" }}>
              {progress[`UT_${unit.id}`]?.done ? "★" : "◇"}
            </span>
            <span style={{ fontSize:13, color:"#64748b" }}>单元测试</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Dashboard ───
function Dashboard({ curriculum, progress, setView, visitedCount, completedCount, testedUnits, overallPct, totalLessons, isMobile }) {
  const pad = isMobile ? "20px 16px" : "40px 32px";
  const maxW = isMobile ? "100%" : "900px";
  return (
    <div className="anim" style={{ maxWidth:maxW, margin:"0 auto", padding:pad }}>
      <div style={{ marginBottom: isMobile ? 24 : 40 }}>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize: isMobile ? "1.8rem" : "2.2rem", fontWeight:700, color:"#f0e6c8", lineHeight:1.2, marginBottom:6 }}>Bonjour ! 📖</div>
        <div style={{ color:"#64748b", fontSize:13 }}>你好法语2 · A2级别 · 9单元 · 36课</div>
      </div>

      {/* Stats grid: 2x2 on mobile, 4x1 on desktop */}
      <div style={{ display:"grid", gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(4,1fr)", gap: isMobile ? 10 : 16, marginBottom: isMobile ? 20 : 40 }}>
        {[
          { label:"已浏览", val:visitedCount, total:totalLessons, icon:"📖", color:"#a78bfa" },
          { label:"已练习", val:completedCount, total:totalLessons, icon:"✏️", color:"#34d399" },
          { label:"单元测试", val:testedUnits, total:9, icon:"📝", color:"#fbbf24" },
          { label:"整体进度", val:overallPct+"%", icon:"🎯", color:"#f87171" },
        ].map((s,i) => (
          <div key={i} className="card-hover" style={{ background:"#0d111d", border:"1px solid #1e2740", borderRadius:12, padding: isMobile ? "14px 12px" : "20px 16px", transition:"all .2s" }}>
            <div style={{ fontSize: isMobile ? 20 : 24, marginBottom:6 }}>{s.icon}</div>
            <div style={{ fontFamily:"'Playfair Display',serif", fontSize: isMobile ? "1.5rem" : "1.8rem", fontWeight:700, color:s.color }}>{s.val}</div>
            {s.total && <div style={{ fontSize:10, color:"#475569", marginTop:1 }}>/ {s.total}</div>}
            <div style={{ fontSize: isMobile ? 11 : 12, color:"#64748b", marginTop:4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div style={{ background:"#0d111d", border:"1px solid #1e2740", borderRadius:12, padding: isMobile ? "14px 16px" : "20px 24px", marginBottom: isMobile ? 16 : 40 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
          <span style={{ fontSize:13, color:"#94a3b8", fontWeight:500 }}>整体学习进度</span>
          <span style={{ fontSize:13, color:"#d4af37", fontWeight:600 }}>{overallPct}%</span>
        </div>
        <div style={{ height:6, background:"#1e2740", borderRadius:99, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${overallPct}%`, background:"linear-gradient(90deg,#d4af37,#a0522d)", borderRadius:99, transition:"width .5s ease" }} />
        </div>
      </div>

      {/* DELF tip */}
      <div style={{ background:"linear-gradient(135deg,#0d111d,#12182a)", border:"1px solid #2d4a6b", borderRadius:12, padding: isMobile ? "14px 16px" : "20px 24px", marginBottom: isMobile ? 20 : 40 }}>
        <div style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
          <span style={{ fontSize: isMobile ? 22 : 28 }}>🎓</span>
          <div>
            <div style={{ fontSize: isMobile ? 13 : 14, fontWeight:600, color:"#60a5fa", marginBottom:5 }}>DELF A2 备考提示</div>
            <div style={{ fontSize: isMobile ? 11 : 12, color:"#64748b", lineHeight:1.8 }}>
              4模块：听力 · 阅读 · 书面表达 · 口语。每模块25分，总分≥50且每模块≥5分通过。<br/>
              📌 各课标有 <span style={{ color:"#f87171", fontWeight:600 }}>🔥高</span> / <span style={{ color:"#fbbf24", fontWeight:600 }}>⚡中</span> 优先级 DELF 考点。
            </div>
          </div>
        </div>
      </div>

      {/* Unit cards: 1 col on mobile, 3 col on desktop */}
      <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3,1fr)", gap: isMobile ? 10 : 16 }}>
        {curriculum.map(unit => {
          const done = unit.lessons.filter(l => progress[`L_${l.id}`]?.exerciseDone).length;
          const pct = Math.round(done / unit.lessons.length * 100);
          return (
            <div key={unit.id} className="card-hover"
              style={{ background:"#0d111d", border:`1px solid ${unit.color}30`, borderRadius:12, padding: isMobile ? "14px 16px" : 20, cursor:"pointer", transition:"all .2s", display:"flex", flexDirection: isMobile ? "row" : "column", alignItems: isMobile ? "center" : "stretch", gap: isMobile ? 14 : 0 }}
              onClick={() => setView({type:"lesson",unitId:unit.id,lessonId:unit.lessons[0].id})}>
              {isMobile ? (
                <>
                  <div style={{ width:40, height:40, borderRadius:10, background:`${unit.color}20`, border:`1px solid ${unit.color}40`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <span style={{ fontSize:11, fontWeight:700, color:unit.color }}>U{unit.id}</span>
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:14, color:"#f0e6c8", fontWeight:600, marginBottom:2 }}>{unit.chinese}</div>
                    <div style={{ fontSize:11, color:"#64748b", marginBottom:8 }}>{unit.title}</div>
                    <div style={{ height:3, background:"#1e2740", borderRadius:99, overflow:"hidden" }}>
                      <div style={{ height:"100%", width:`${pct}%`, background:unit.color, borderRadius:99 }} />
                    </div>
                  </div>
                  <div style={{ textAlign:"right", flexShrink:0 }}>
                    <div style={{ fontSize:13, fontWeight:600, color:unit.color }}>{done}<span style={{ fontSize:10, color:"#475569" }}>/{unit.lessons.length}</span></div>
                    {progress[`UT_${unit.id}`]?.done && <div style={{ fontSize:10, color:"#fbbf24", marginTop:2 }}>★</div>}
                  </div>
                </>
              ) : (
                <>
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
                </>
              )}
            </div>
          );
        })}
        <div className="card-hover" style={{ background:"#0d111d", border:"1px solid #d4af3740", borderRadius:12, padding: isMobile ? "14px 16px" : 20, cursor:"pointer", transition:"all .2s", display:"flex", flexDirection: isMobile ? "row" : "column", alignItems:"center", justifyContent: isMobile ? "flex-start" : "center", gap: isMobile ? 14 : 8 }}
          onClick={() => setView({type:"comprehensiveTest"})}>
          <div style={{ fontSize: isMobile ? 32 : 36 }}>🏆</div>
          <div>
            <div style={{ fontFamily:"'Playfair Display',serif", fontSize: isMobile ? 15 : 14, color:"#f0e6c8", marginBottom:2 }}>全册综合考试</div>
            <div style={{ fontSize:11, color:"#64748b" }}>覆盖所有单元</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Lesson View ───
function LessonView({ unitId, lessonId, curriculum, progress, updateProgress, setView, apiKey, isMobile }) {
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
    <div className="anim" style={{ maxWidth:820, margin:"0 auto", padding: isMobile ? "16px 14px" : "40px 32px" }}>
      <div style={{ marginBottom: isMobile ? 20 : 32 }}>
        <div style={{ fontSize:11, color:unit.color, fontWeight:600, letterSpacing:".12em", textTransform:"uppercase", marginBottom:6 }}>Unit {unit.id} · {unit.title}</div>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize: isMobile ? "1.5rem" : "2rem", color:"#f0e6c8", fontWeight:700, lineHeight:1.2, marginBottom:4 }}>L{lesson.id}. {lesson.title}</div>
        <div style={{ fontSize:13, color:"#64748b" }}>{lesson.chinese}</div>
      </div>
      {/* Tab bar — scrollable on mobile */}
      <div style={{ display:"flex", gap: isMobile ? 0 : 4, marginBottom:20, borderBottom:"1px solid #1e2740", overflowX:"auto", scrollbarWidth:"none" }}>
        {[{ id:"keypoints",label:"📋 知识点" },{ id:"vocab",label:"📚 词汇" },{ id:"exercises",label:"✏️ 练习" },{ id:"delf",label:"🎓 DELF" }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ background:"transparent", border:"none", cursor:"pointer", padding: isMobile ? "10px 14px" : "10px 18px", fontSize: isMobile ? 12 : 13, fontWeight:500, whiteSpace:"nowrap", flexShrink:0,
              color: tab===t.id ? "#d4af37" : "#475569", borderBottom: tab===t.id ? "2px solid #d4af37" : "2px solid transparent",
              marginBottom:-1, transition:"color .15s", fontFamily:"'DM Sans',sans-serif" }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "keypoints" && lesson.keyPoints.map((kp, i) => (
        <div key={i} style={{ background:"#0d111d", border:"1px solid #1e2740", borderRadius:12, padding: isMobile ? "16px 14px" : 24, marginBottom:12, animation:`fadeUp .3s ease ${i*.05}s both` }}>
          <div style={{ display:"flex", gap:8, alignItems:"flex-start", marginBottom:12, flexWrap:"wrap" }}>
            <span style={{ background:`${typeColor[kp.type]||"#64748b"}20`, color:typeColor[kp.type]||"#64748b", padding:"2px 10px", borderRadius:99, fontSize:11, fontWeight:600, flexShrink:0 }}>
              {typeLabel[kp.type]||kp.type}
            </span>
            <span style={{ fontSize: isMobile ? 14 : 15, fontWeight:600, color:"#e2e8f0", lineHeight:1.4 }}>{kp.label}</span>
          </div>
          <div style={{ background:"#070b14", borderRadius:10, padding:"12px 14px", marginBottom:kp.example?10:0 }}>
            <pre style={{ fontFamily:"'DM Sans',sans-serif", fontSize: isMobile ? 12 : 13, color:"#94a3b8", lineHeight:1.9, whiteSpace:"pre-wrap" }}>{kp.content}</pre>
          </div>
          {kp.example && (
            <div style={{ borderLeft:`3px solid ${typeColor[kp.type]||"#64748b"}`, paddingLeft:12, marginTop:10 }}>
              <div style={{ fontSize:10, color:"#475569", marginBottom:4, textTransform:"uppercase", letterSpacing:".08em" }}>例句</div>
              <pre style={{ fontFamily:"'DM Sans',sans-serif", fontSize: isMobile ? 12 : 13, color:"#cbd5e1", lineHeight:1.9, whiteSpace:"pre-wrap", fontStyle:"italic" }}>{kp.example}</pre>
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

      <div style={{ display:"flex", justifyContent:"space-between", marginTop: isMobile ? 24 : 40, paddingTop:20, borderTop:"1px solid #1e2740", gap:10 }}>
        {prev ? (
          <button className="btn" onClick={() => setView({type:"lesson",unitId,lessonId:prev.id})}
            style={{ background:"transparent", border:"1px solid #1e2740", color:"#94a3b8", borderRadius:10, padding: isMobile ? "12px 14px" : "10px 20px", cursor:"pointer", fontSize: isMobile ? 12 : 13, fontFamily:"'DM Sans',sans-serif", transition:"all .2s", minHeight:44, flex:1 }}>
            ← L{prev.id} {prev.chinese}
          </button>
        ) : <div style={{ flex:1 }}/>}
        {next ? (
          <button className="btn" onClick={() => setView({type:"lesson",unitId,lessonId:next.id})}
            style={{ background:`linear-gradient(135deg,${unit.color},${unit.color}aa)`, border:"none", color:"#070b14", borderRadius:10, padding: isMobile ? "12px 14px" : "10px 20px", cursor:"pointer", fontSize: isMobile ? 12 : 13, fontWeight:600, fontFamily:"'DM Sans',sans-serif", transition:"all .2s", minHeight:44, flex:1 }}>
            L{next.id} {next.chinese} →
          </button>
        ) : (
          <button className="btn" onClick={() => setView({type:"unitTest",unitId})}
            style={{ background:"linear-gradient(135deg,#d4af37,#a0522d)", border:"none", color:"#070b14", borderRadius:10, padding: isMobile ? "12px 14px" : "10px 20px", cursor:"pointer", fontSize: isMobile ? 12 : 13, fontWeight:600, fontFamily:"'DM Sans',sans-serif", transition:"all .2s", minHeight:44, flex:1 }}>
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
