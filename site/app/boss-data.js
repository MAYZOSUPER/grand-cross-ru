// Boss guides reference exact versions from the RU catalog.
const bossGroups = {"beasts":"Демонические существа","death":"Смертельный поединок","guild":"Битва боссов рыцарских орденов","challenge":"Особые бои","final":"Финальные боссы","legend":"Легендарные боссы","event":"Боссы событий","chapter":"Боссы глав","disaster":"Семь Катастроф"};
const bossCatalog = {
  "bird": {
    group: "beasts",
    name: "Хрёсвельг · ярусы 1–3",
    bench: "beast",
    needs: ["damage","support"],
    advice: "На последней фазе первого яруса приготовь карты против высокой обороны.",
    source: "https://gamewith.jp/7taizai/article/show/292589",
    teams: [
      {"ids":[328802,329802,314905,328501],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/292589","date":"2026-09-29","refs":[541674,565144,393645,537268]},
      {"ids":[328501,329502,327101,315204],"label":"Фарм","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/292589","date":"2026-09-29","refs":[537268,561078,498548,538649]},
      {"ids":[328401,328002,326501,326201],"label":"Фарм","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/292589","date":"2026-09-29","refs":[531139,525733,486102,480045]},
      {"ids":[371002,325502,323102,313305],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/292589","date":"2026-09-29","refs":[250813,459257,423170,348325]},
    ]
  },
  "bird4": {
    group: "beasts",
    name: "Невероятный Хрёсвельг",
    bench: "beast",
    needs: ["damage","cleanse"],
    advice: "Во второй фазе сохрани три карты второго ранга. В третьей фазе важен эффект атакующего умения.",
    source: "https://gamewith.jp/7taizai/article/show/292589",
    teams: [
      {"ids":[325201,315404,379003,325902],"label":"Состав из гайда","stage":"Ярус 4","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/292589","date":"2026-09-29","refs":[457841,492852,257611,469761]},
      {"ids":[325201,325803,311802,325902],"label":"Состав из гайда","stage":"Ярус 4","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/292589","date":"2026-09-29","refs":[457841,469760,305057,469761]},
    ]
  },
  "deer": {
    group: "beasts",
    name: "Эйктюрнир · ярусы 1–3",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Перед серией атак сверь порядок атрибутов на фазе.",
    source: "https://gamewith.jp/7taizai/article/show/316741",
    teams: [
      {"ids":[325101,328901,328501,314905],"label":"Фарм","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/316741","date":"2026-10-21","refs":[455015,546085,537268,393645]},
      {"ids":[315404,323102,327801,313305],"label":"Фарм","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/316741","date":"2026-10-21","refs":[492852,423170,520144,348325]},
      {"ids":[328802,328602,328501,314905],"label":"Фарм","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/316741","date":"2026-10-21","refs":[541674,541675,537268,393645]},
    ]
  },
  "eikthyrnir": {
    group: "beasts",
    name: "Невероятный Эйктюрнир",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Проверь порядок атрибутов и подготовку карт для четвёртого яруса.",
    source: "https://gamewith.jp/7taizai/article/show/316741",
    teams: [
      {"ids":[315404,327002,325201,313305],"label":"Состав из гайда","stage":"Ярус 4","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/316741","date":"2026-10-21","refs":[492852,490961,457841,348325]},
      {"ids":[327902,315404,325201,314702],"label":"Ragnarok","stage":"Ярус 4","by":"StashGG","source":"https://stashgg.com/7ds-grand-cross/teams/","date":"2026-11","note":"Состав с Локи."},
    ]
  },
  "wolves": {
    group: "beasts",
    name: "Сколль и Хати · ярусы 1–3",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Сохраняй карты под нужную цель и следи за очередностью убийства волков.",
    source: "https://gamewith.jp/7taizai/article/show/348922",
    teams: [
      {"ids":[313305,330401,315404,327801],"label":"Фарм","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/348922","date":"2026-10-23","refs":[348325,578277,492852,520144]},
      {"ids":[330301,328401,325602,326001],"label":"Фарм","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/348922","date":"2026-10-23","refs":[572954,531139,464679,474562]},
    ]
  },
  "wolves4": {
    group: "beasts",
    name: "Невероятные Сколль и Хати",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Сверь условия четвёртого яруса и подготовку Тонар по гайду.",
    source: "https://gamewith.jp/7taizai/article/show/348922",
    teams: [
      {"ids":[330401,330301,314702,389006],"label":"Состав из гайда","stage":"Ярус 4","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/348922","date":"2026-10-23","refs":[578277,572954,385418,567536]},
      {"ids":[329802,314905,326102,389006],"label":"Состав из гайда","stage":"Ярус 4","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/348922","date":"2026-10-23","refs":[565144,393645,477554,567536]},
    ]
  },
  "snake": {
    group: "beasts",
    name: "Нидхёгг",
    bench: "beast",
    needs: ["damage","heal"],
    advice: "Проверь снятие стойки, лечение и управление шкалой босса.",
    source: "https://gamewith.jp/7taizai/article/show/385528",
    teams: [
      {"ids":[314702,328401,391004,300219],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/385528","date":"2026-09-29","refs":[385418,531139,411921,181826]},
      {"ids":[328802,326102,314905,328501],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/385528","date":"2026-09-29","refs":[541674,477554,393645,537268]},
      {"ids":[313305,325201,315404,327801],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/385528","date":"2026-09-29","refs":[348325,457841,492852,520144]},
      {"ids":[323501,392003,327601,327702],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/385528","date":"2026-09-29","refs":[431617,290432,511066,515092]},
    ]
  },
  "rat": {
    group: "beasts",
    name: "Рататоск",
    bench: "beast",
    needs: ["damage","heal"],
    advice: "В выбранной стратегии проверь, чем переводить Рататоска между пнями.",
    source: "https://gamewith.jp/7taizai/article/show/443006",
    teams: [
      {"ids":[329502,300219,378006,312904],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/443006","date":"2026-11-13","refs":[561078,181826,444630,484726]},
      {"ids":[328901,330301,378006,312904],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/443006","date":"2026-11-13","refs":[546085,572954,444630,484726]},
      {"ids":[327002,315404,330301,312904],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/443006","date":"2026-11-13","refs":[490961,492852,572954,484726]},
      {"ids":[327101,329202,329103,370007],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/443006","date":"2026-11-13","refs":[498548,557263,557264,245854]},
      {"ids":[323501,361004,378006,300219],"label":"Прохождение игрока","stage":"Ярусы 1–3","by":"Gustavo(G) · форум Netmarble","source":"https://forum.netmarble.com/7ds_en/view/235/293430","date":"2024-10-07","note":"Автор использует LR Элизабет. Кровотечение, отравление и шок перемещают босса между пнями."},
    ]
  },
  "surtr": {
    group: "beasts",
    name: "Сурт и изначальное пламя",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Проверь, кто отвечает за снятие стойки и поддержание усилений на выбранной фазе.",
    source: "https://gamewith.jp/7taizai/article/show/578439",
    teams: [
      {"ids":[330602,330802,330902,330202],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/578439","date":"2026-11-10","refs":[585650,585652,585651,569133]},
      {"ids":[314706,313305,330401,330301],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/578439","date":"2026-11-10","refs":[583484,348325,578277,572954]},
      {"ids":[329502,312505,324701,311906],"label":"Состав из гайда","stage":"Ярусы 1–3","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/578439","date":"2026-11-10","refs":[561078,320116,442851,577175]},
      {"ids":[330401,330502,313305,327002],"label":"Пример для испытания","stage":"Ярус 3","by":"Netmarble","source":"https://forum.netmarble.com/7ds_en/view/1/320628","date":"2026-10-10","note":"Тематический состав из октябрьского испытания."},
      {"ids":[330401,327801,313305,314706],"label":"Ragnarok","stage":"Ярусы 1–3","by":"StashGG","source":"https://stashgg.com/7ds-grand-cross/teams/","date":"2026-11","note":"Проверь развитие Фрейра, указанное в источнике."},
    ]
  },
  "red": {
    group: "death",
    name: "Красные Демоны · Адская",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Показан отряд одного игрока. В совместном бою действия и отряд напарника согласуются отдельно.",
    source: "https://gamewith.jp/7taizai/article/show/173775",
    attr: 3,
    teams: [
      {"ids":[355002,310408,303803,301105],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/173775","date":"2021-12-02","refs":[205354,150346,150365,150743]},
      {"ids":[300509,303803,310211,301105],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/173775","date":"2021-12-02","refs":[151156,150365,158090,150743]},
      {"ids":[310408,303803,300509,301105],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/173775","date":"2021-12-02","refs":[150346,150365,151156,150743]},
    ]
  },
  "gray": {
    group: "death",
    name: "Серые Демоны · Адская",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Показан отряд одного игрока. В совместном бою действия и отряд напарника согласуются отдельно.",
    source: "https://gamewith.jp/7taizai/article/show/172796",
    attr: 2,
    teams: [
      {"ids":[300617,301205,300506,302804],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/172796","date":"2021-12-02","refs":[232820,150355,150336,150730]},
      {"ids":[300617,379003,373002,333002],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/172796","date":"2021-12-02","refs":[232820,257611,247584,175062]},
      {"ids":[301205,300708,300506,302804],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/172796","date":"2021-12-02","refs":[150355,150750,150336,150730]},
    ]
  },
  "howlex": {
    group: "death",
    name: "Демоническое существо Хоулекс · Адская",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Показан отряд одного игрока. В совместном бою действия и отряд напарника согласуются отдельно.",
    source: "https://gamewith.jp/7taizai/article/show/173537",
    attr: 1,
    teams: [
      {"ids":[300609,320002,359002,301106],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/173537","date":"2022-11-09","refs":[151266,188412,234960,150744]},
      {"ids":[300609,310103,312002,301106],"label":"Испытано автором","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/173537","date":"2022-11-09","refs":[151266,150488,181822,150744]},
      {"ids":[300609,310103,300405,300207],"label":"Испытано автором","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/173537","date":"2022-11-09","refs":[151266,150488,165531,154547]},
    ]
  },
  "bellmoth": {
    group: "death",
    name: "Белмот · Адская",
    bench: "raid",
    needs: ["cleanse","damage"],
    advice: "Показан отряд одного игрока. В совместном бою действия и отряд напарника согласуются отдельно.",
    source: "https://gamewith.jp/7taizai/article/show/269991",
    attr: 2,
    teams: [
      {"ids":[373002,300617,324801,320004],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/269991","date":"2026-11-30","refs":[247584,232820,451019,188413]},
      {"ids":[373002,324801,326102,389002],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/269991","date":"2026-11-30","refs":[247584,451019,477554,284881]},
    ]
  },
  "original": {
    group: "death",
    name: "Изначальный Демон · Адская",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Показан отряд одного игрока. В совместном бою действия и отряд напарника согласуются отдельно.",
    source: "https://gamewith.jp/7taizai/article/show/345023",
    attr: 1,
    teams: [
      {"ids":[324701,311104,304905,304811],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/345023","date":"2026-11-30","refs":[442851,351788,193207,186596]},
      {"ids":[314502,312102,311104,304811],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/345023","date":"2026-11-30","refs":[376362,313939,351788,186596]},
      {"ids":[324202,324102,314302,304811],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/345023","date":"2026-11-30","refs":[396254,396253,369892,186596]},
      {"ids":[300609,311104,312102,304811],"label":"Состав из гайда","stage":"Адская · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/345023","date":"2026-11-30","refs":[151266,351788,313939,186596]},
    ]
  },
  "indura": {
    group: "death",
    name: "Индра Воздаяния · Хаос",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Показан отряд одного игрока. В совместном бою действия и отряд напарника согласуются отдельно.",
    source: "https://gamewith.jp/7taizai/article/show/495138",
    teams: [
      {"ids":[329802,314905,328802,311306],"label":"Состав из гайда","stage":"Хаос · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/495138","date":"2026-11-30","refs":[565144,393645,541674,518027]},
      {"ids":[313304,330301,330401,371002],"label":"Состав из гайда","stage":"Хаос · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/495138","date":"2026-11-30","refs":[506911,572954,578277,250813]},
    ]
  },
  "induraex": {
    group: "death",
    name: "Индра Воздаяния · Экстремальная",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Показан отряд одного игрока. В совместном бою действия и отряд напарника согласуются отдельно.",
    source: "https://gamewith.jp/7taizai/article/show/495138",
    teams: [
      {"ids":[326201,391005,326501,312304],"label":"Состав из гайда","stage":"Экстремальная · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/495138","date":"2026-11-30","refs":[480045,288894,486102,481565]},
      {"ids":[326501,328002,328401,345007],"label":"Состав из гайда","stage":"Экстремальная · свой отряд","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/495138","date":"2026-11-30","refs":[486102,525733,531139,425509]},
    ]
  },
  "einek": {
    group: "guild",
    name: "Эйнек",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Состав для набора очков зависит от сложности и заданий сезона.",
    source: "https://gamewith.jp/7taizai/article/show/170694",
    teams: [
      {"ids":[328501,329103,326102,323602],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/170694","date":"2026-08-24","refs":[537268,557264,477554,435313]},
      {"ids":[326102,328501,353002,314905],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/170694","date":"2026-08-24","refs":[477554,537268,212391,393645]},
      {"ids":[327101,326902,326001,329103],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/170694","date":"2026-08-24","refs":[498548,494900,474562,557264]},
    ]
  },
  "kelak": {
    group: "guild",
    name: "Келак",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Состав для набора очков зависит от сложности и заданий сезона.",
    source: "https://gamewith.jp/7taizai/article/show/178900",
    teams: [
      {"ids":[328602,311906,326102,315202],"label":"Набор очков","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/178900","date":"2026-09-21","refs":[541675,577175,477554,400601]},
      {"ids":[328401,326001,329402,330301],"label":"Набор очков","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/178900","date":"2026-09-21","refs":[531139,474562,560184,572954]},
      {"ids":[388004,326102,314905,328501],"label":"Набор очков","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/178900","date":"2026-09-21","refs":[471445,477554,393645,537268]},
      {"ids":[300617,345002,320002,340002],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/178900","date":"2026-09-21","refs":[232820,180370,188412,190730]},
    ]
  },
  "akumu": {
    group: "guild",
    name: "Акуму",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Состав для набора очков зависит от сложности и заданий сезона.",
    source: "https://gamewith.jp/7taizai/article/show/219612",
    teams: [
      {"ids":[328802,326102,324701,312504],"label":"Набор очков","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/219612","date":"2026-06-01","refs":[541674,477554,442851,436763]},
      {"ids":[328501,314905,315204,326102],"label":"Набор очков","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/219612","date":"2026-06-01","refs":[537268,393645,538649,477554]},
      {"ids":[345007,391004,326501,328401],"label":"Набор очков","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/219612","date":"2026-06-01","refs":[425509,411921,486102,531139]},
    ]
  },
  "belgius": {
    group: "guild",
    name: "Бельгиус",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Состав для набора очков зависит от сложности и заданий сезона.",
    source: "https://gamewith.jp/7taizai/article/show/263260",
    teams: [
      {"ids":[315204,312504,326102,328802],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/263260","date":"2026-06-22","refs":[538649,436763,477554,541674]},
      {"ids":[327101,326001,326902,301210],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/263260","date":"2026-06-22","refs":[498548,474562,494900,155320]},
      {"ids":[344009,371002,325803,327002],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/263260","date":"2026-06-22","refs":[463327,250813,469760,490961]},
    ]
  },
  "canopus": {
    group: "guild",
    name: "Канопус",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Состав для набора очков зависит от сложности и заданий сезона.",
    source: "https://gamewith.jp/7taizai/article/show/482552",
    teams: [
      {"ids":[329103,341002,328802,326102],"label":"Набор очков","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/482552","date":"2026-07-31","refs":[557264,190731,541674,477554]},
      {"ids":[327801,327101,305102,312406],"label":"Набор очков","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/482552","date":"2026-07-31","refs":[520144,498548,203665,514230]},
      {"ids":[328401,328002,323404,345007],"label":"Набор очков","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/482552","date":"2026-07-31","refs":[531139,525733,532423,425509]},
    ]
  },
  "dk": {
    group: "challenge",
    name: "Битва с Королем Демонов · Хаос",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Отряды A и B чередуются в бою. Сохрани карты второго отряда для следующего правила.",
    source: "https://gamewith.jp/7taizai/article/show/431807",
    paired: true,
    playerGuide: "https://forum.netmarble.com/7ds_en/view/209/288390",
    teams: [
      {"ids":[329103,315204,326102,312005],"label":"Состав из гайда","stage":"Хаос","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/431807","date":"2026-10-09","pair":1,"side":"A","refs":[557264,538649,477554,170518]},
      {"ids":[329502,312504,329302,324701],"label":"Состав из гайда","stage":"Хаос","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/431807","date":"2026-10-09","pair":1,"side":"B","refs":[561078,436763,557265,442851]},
    ]
  },
  "dkhell": {
    group: "challenge",
    name: "Битва с Королем Демонов · Адская",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Сверь действия для каждого правила. В карточке гайда отряды A и B показаны парой.",
    source: "https://gamewith.jp/7taizai/article/show/431807",
    paired: true,
    playerGuide: "https://forum.netmarble.com/7ds_en/view/209/288390",
    teams: [
      {"ids":[305102,312406,327002,327801],"label":"Состав из гайда","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/431807","date":"2026-10-09","pair":2,"side":"A","refs":[203665,514230,490961,520144]},
      {"ids":[385002,323501,392003,327702],"label":"Состав из гайда","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/431807","date":"2026-10-09","pair":2,"side":"B","refs":[269513,431617,290432,515092]},
      {"ids":[328401,323501,392003,327702],"label":"Состав из гайда","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/431807","date":"2026-10-09","pair":3,"side":"A","refs":[531139,431617,290432,515092]},
      {"ids":[325502,324701,371002,313305],"label":"Состав из гайда","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/431807","date":"2026-10-09","pair":3,"side":"B","refs":[459257,442851,250813,348325]},
    ]
  },
  "deity": {
    group: "challenge",
    name: "Битва с Верховным Божеством",
    bench: "beast",
    needs: ["aoe","damage"],
    advice: "Распредели атаки между посланниками и боссом до истечения лимита ходов.",
    source: "https://gamewith.jp/7taizai/article/show/561432",
    teams: [
      {"ids":[330401,313305,379003,327002],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/561432","date":"2026-10-21","refs":[578277,348325,257611,490961]},
      {"ids":[328501,314905,329302,326102],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/561432","date":"2026-10-21","refs":[537268,393645,557265,477554]},
      {"ids":[329502,312005,379003,312505],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/561432","date":"2026-10-21","refs":[561078,170518,257611,320116]},
    ]
  },
  "final162116": {
    group: "final",
    name: "Гаутер",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/162116",
    rotation: true,
    teams: [
      {"ids":[327702,372004,310211,303604],"label":"Из рейтинга игроков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/162116","date":"2025-09-03","refs":[515092,512872,158090,150722]},
      {"ids":[327101,326001,326902,301210],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/162116","date":"2025-09-03","refs":[498548,474562,494900,155320]},
      {"ids":[327702,326201,325302,388004],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/162116","date":"2025-09-03","refs":[515092,480045,461706,471445]},
    ]
  },
  "final180683": {
    group: "final",
    name: "Мерлин",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/180683",
    rotation: true,
    teams: [
      {"ids":[387002,386002,340006,302904],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/180683","date":"2021-07-23","refs":[279465,276862,253017,150727]},
      {"ids":[304905,320002,318004,301106],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/180683","date":"2021-07-23","refs":[193207,188412,195134,150744]},
      {"ids":[300609,312002,305002,300207],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/180683","date":"2021-07-23","refs":[151266,181822,164104,154547]},
      {"ids":[310309,300617,320002,301106],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/180683","date":"2021-07-23","refs":[170519,232820,188412,150744]},
    ]
  },
  "final183554": {
    group: "final",
    name: "Кинг",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/183554",
    rotation: true,
    teams: [
      {"ids":[321005,304805,300617,310206],"label":"Состав из гайда","stage":"Legend","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/183554","date":"2021-04-23","refs":[184878,162109,232820,151158]},
      {"ids":[305015,304805,300617,371002],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/183554","date":"2021-04-23","refs":[241491,162109,232820,250813]},
      {"ids":[304805,312005,305015,310206],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/183554","date":"2021-04-23","refs":[162109,170518,241491,151158]},
    ]
  },
  "final186687": {
    group: "final",
    name: "Мелиодас и Элизабет",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/186687",
    rotation: true,
    teams: [
      {"ids":[327402,323602,326102,353002],"label":"Набор очков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/186687","date":"2025-12-08","refs":[504644,435313,477554,212391]},
      {"ids":[328401,328002,312304,371002],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/186687","date":"2025-12-08","refs":[531139,525733,481565,250813]},
      {"ids":[392003,328401,327601,388004],"label":"Фарм","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/186687","date":"2025-12-08","refs":[290432,531139,511066,471445]},
      {"ids":[392003,328401,325302,388004],"label":"Фарм","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/186687","date":"2025-12-08","refs":[290432,531139,461706,471445]},
    ]
  },
  "final200092": {
    group: "final",
    name: "Диана",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/200092",
    rotation: true,
    teams: [
      {"ids":[311202,305015,369002,300207],"label":"Состав из гайда","stage":"Legend","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/200092","date":"2022-02-17","refs":[292421,241491,241490,154547]},
      {"ids":[342004,341006,339002,311302],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/200092","date":"2022-02-17","refs":[231854,293475,176992,293474]},
      {"ids":[342004,311006,366002,305002],"label":"Набор очков","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/200092","date":"2022-02-17","refs":[231854,173665,229855,164104]},
      {"ids":[311006,349002,310105,304508],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/200092","date":"2022-02-17","refs":[173665,199881,174230,155323]},
    ]
  },
  "final208063": {
    group: "final",
    name: "Тайзу",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/208063",
    rotation: true,
    teams: [
      {"ids":[313305,382002,313602,371002],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/208063","date":"2023-08-11","refs":[348325,263670,361466,250813]},
      {"ids":[359002,312602,391005,300207],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/208063","date":"2023-08-11","refs":[234960,327573,288894,154547]},
      {"ids":[301208,356002,311902,303604],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/208063","date":"2023-08-11","refs":[223466,218789,308710,150722]},
    ]
  },
  "final215946": {
    group: "final",
    name: "Бан и Эллейн",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/215946",
    rotation: true,
    teams: [
      {"ids":[323602,325602,323901,353002],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/215946","date":"2025-04-10","refs":[435313,464679,438214,212391]},
      {"ids":[324701,324002,323602,371002],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/215946","date":"2025-04-10","refs":[442851,440597,435313,250813]},
    ]
  },
  "final228134": {
    group: "final",
    name: "Эсканор",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/228134",
    rotation: true,
    teams: [
      {"ids":[326201,325302,324002,388004],"label":"Фарм","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/228134","date":"2025-01-17","refs":[480045,461706,440597,471445]},
      {"ids":[326201,391005,312304,345007],"label":"Фарм","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/228134","date":"2025-01-17","refs":[480045,288894,481565,425509]},
    ]
  },
  "final245925": {
    group: "final",
    name: "Гилсандер и его команда",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/245925",
    rotation: true,
    teams: [
      {"ids":[315002,325302,372002,371002],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/245925","date":"2024-12-10","refs":[174229,461706,249195,250813]},
      {"ids":[325101,325302,313802,373006],"label":"Автопрохождение","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/245925","date":"2024-12-10","refs":[455015,461706,365810,379585]},
      {"ids":[313602,325803,325101,373006],"label":"Автопрохождение","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/245925","date":"2024-12-10","refs":[361466,469760,455015,379585]},
    ]
  },
  "final262721": {
    group: "final",
    name: "Иерихон и Гила",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/262721",
    rotation: true,
    teams: [
      {"ids":[386002,340006,387002,302904],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/262721","date":"2021-12-16","refs":[276862,253017,279465,150727]},
      {"ids":[300617,300204,340002,304303],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/262721","date":"2021-12-16","refs":[232820,154546,190730,150747]},
      {"ids":[359002,300617,311006,310206],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/262721","date":"2021-12-16","refs":[234960,232820,173665,151158]},
    ]
  },
  "final267976": {
    group: "final",
    name: "Галан и Мерасцилла",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/267976",
    rotation: true,
    teams: [
      {"ids":[324701,310211,324002,371002],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/267976","date":"2025-03-20","refs":[442851,158090,440597,250813]},
      {"ids":[310211,325302,324002,371002],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/267976","date":"2025-03-20","refs":[158090,461706,440597,250813]},
      {"ids":[312504,312402,300219,305102],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/267976","date":"2025-03-20","refs":[436763,316623,181826,203665]},
      {"ids":[315002,326201,325302,303204],"label":"Автопрохождение","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/267976","date":"2025-03-20","refs":[174229,480045,461706,150723]},
    ]
  },
  "final276926": {
    group: "final",
    name: "Дерриер и Монспиет",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/276926",
    rotation: true,
    teams: [
      {"ids":[312602,391005,310211,303604],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/276926","date":"2022-07-26","refs":[327573,288894,158090,150722]},
      {"ids":[387002,386002,311602,302904],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/276926","date":"2022-07-26","refs":[279465,276862,302488,150727]},
      {"ids":[369002,300617,359002,333002],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/276926","date":"2022-07-26","refs":[241490,232820,234960,175062]},
      {"ids":[369002,386002,311006,333002],"label":"Состав сообщества","stage":"Ротация Дерриер и Монспиета","by":"7DS Grand Cross Wiki","source":"https://7dsgc.fandom.com/wiki/Commandments_Final_Bosses","date":"","note":"Деспирс в запасе."},
    ]
  },
  "final284231": {
    group: "final",
    name: "Хендриксен и Дрейфус",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/284231",
    rotation: true,
    teams: [
      {"ids":[300617,356002,372002,333002],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/284231","date":"2021-06-18","refs":[232820,218789,249195,175062]},
      {"ids":[356002,300617,311006,333002],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/284231","date":"2021-06-18","refs":[218789,232820,173665,175062]},
      {"ids":[369002,356002,300617,333002],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/284231","date":"2021-06-18","refs":[241490,218789,232820,175062]},
    ]
  },
  "final286780": {
    group: "final",
    name: "Долор и Глоксиния",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/286780",
    rotation: true,
    teams: [
      {"ids":[300508,314302,300617,333002],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/286780","date":"2023-03-20","refs":[182943,369892,232820,175062]},
      {"ids":[342002,300617,300204,333002],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/286780","date":"2023-03-20","refs":[196725,232820,154546,175062]},
      {"ids":[387002,314502,318004,333002],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/286780","date":"2023-03-20","refs":[279465,376362,195134,175062]},
    ]
  },
  "final290529": {
    group: "final",
    name: "Зелдрис и Эстаросса",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/290529",
    rotation: true,
    teams: [
      {"ids":[300617,391005,387002,333002],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/290529","date":"2021-08-16","refs":[232820,288894,279465,175062]},
    ]
  },
  "final346529": {
    group: "final",
    name: "Хоук",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/346529",
    rotation: true,
    teams: [
      {"ids":[323602,348002,323901,353002],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/346529","date":"2024-04-02","refs":[435313,186598,438214,212391]},
      {"ids":[391005,312602,300219,345007],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/346529","date":"2024-04-02","refs":[288894,327573,181826,425509]},
    ]
  },
  "final363317": {
    group: "final",
    name: "Сариэль",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/363317",
    rotation: true,
    teams: [
      {"ids":[311902,312202,300617,310422],"label":"Набор очков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/363317","date":"2022-09-16","refs":[308710,344770,232820,325242]},
      {"ids":[311403,361002,312202,301307],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/363317","date":"2022-09-16","refs":[295057,224292,344770,151264]},
      {"ids":[311403,312703,305015,301307],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/363317","date":"2022-09-16","refs":[295057,330694,241491,151264]},
      {"ids":[369002,391005,300617,301307],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/363317","date":"2022-09-16","refs":[241490,288894,232820,151264]},
    ]
  },
  "final372948": {
    group: "final",
    name: "Тармиэль",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/372948",
    rotation: true,
    teams: [
      {"ids":[312202,312302,391005,310422],"label":"Набор очков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/372948","date":"2022-11-15","refs":[344770,315161,288894,325242]},
      {"ids":[300617,311202,312302,310422],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/372948","date":"2022-11-15","refs":[232820,292421,315161,325242]},
      {"ids":[312703,305015,314302,301307],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/372948","date":"2022-11-15","refs":[330694,241491,369892,151264]},
      {"ids":[314302,312302,303807,310422],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/372948","date":"2022-11-15","refs":[369892,315161,150746,325242]},
    ]
  },
  "final384280": {
    group: "final",
    name: "Людошиэль",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/384280",
    rotation: true,
    teams: [
      {"ids":[323202,382002,313602,371002],"label":"Набор очков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/384280","date":"2023-11-14","refs":[423171,263670,361466,250813]},
      {"ids":[312703,311403,382002,371002],"label":"Набор очков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/384280","date":"2023-11-14","refs":[330694,295057,263670,250813]},
      {"ids":[314905,314502,347002,310422],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/384280","date":"2023-11-14","refs":[393645,376362,186597,325242]},
      {"ids":[347002,315202,312005,386004],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/384280","date":"2023-11-14","refs":[186597,400601,170518,402765]},
    ]
  },
  "final399524": {
    group: "final",
    name: "Чандлер",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/399524",
    rotation: true,
    teams: [
      {"ids":[391005,312602,359002,300207],"label":"Набор очков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/399524","date":"2023-05-24","refs":[288894,327573,234960,154547]},
      {"ids":[314302,324202,324102,310422],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/399524","date":"2023-05-24","refs":[369892,396254,396253,325242]},
      {"ids":[303807,324202,324102,310422],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/399524","date":"2023-05-24","refs":[150746,396254,396253,325242]},
      {"ids":[313703,312402,310211,302904],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/399524","date":"2023-05-24","refs":[361465,316623,158090,150727]},
    ]
  },
  "final409632": {
    group: "final",
    name: "Кьюзак",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/409632",
    rotation: true,
    teams: [
      {"ids":[311202,300617,322004,300207],"label":"Из рейтинга игроков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/409632","date":"2023-07-21","refs":[292421,232820,207373,154547]},
      {"ids":[312005,311202,386004,310422],"label":"Набор очков","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/409632","date":"2023-07-21","refs":[170518,292421,402765,325242]},
      {"ids":[314202,313802,313602,371002],"label":"Автопрохождение","stage":"Адская","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/409632","date":"2023-07-21","refs":[369891,365810,361466,250813]},
    ]
  },
  "final459369": {
    group: "final",
    name: "Королева Хель",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/459369",
    rotation: true,
    teams: [
      {"ids":[324701,324002,323302,371002],"label":"Из рейтинга игроков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/459369","date":"2024-08-22","refs":[442851,440597,423172,250813]},
      {"ids":[313305,324002,323302,371002],"label":"Из рейтинга игроков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/459369","date":"2024-08-22","refs":[348325,440597,423172,250813]},
      {"ids":[325201,313305,373006,371002],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/459369","date":"2024-08-22","refs":[457841,348325,379585,250813]},
    ]
  },
  "final520609": {
    group: "final",
    name: "Тор",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/520609",
    rotation: true,
    teams: [
      {"ids":[327402,323602,326102,353002],"label":"Из рейтинга игроков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/520609","date":"2025-09-26","refs":[504644,435313,477554,212391]},
      {"ids":[313305,327801,305102,373006],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/520609","date":"2025-09-26","refs":[348325,520144,203665,379585]},
      {"ids":[327302,327402,326102,353002],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/520609","date":"2025-09-26","refs":[504643,504644,477554,212391]},
    ]
  },
  "final539734": {
    group: "final",
    name: "Мерлин и Эсканор",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. При повторном появлении проверь задания на очки и правила сложности.",
    source: "https://gamewith.jp/7taizai/article/show/539734",
    rotation: true,
    teams: [
      {"ids":[372004,328401,323404,312304],"label":"Из рейтинга игроков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/539734","date":"2026-01-16","refs":[512872,531139,532423,481565]},
      {"ids":[328401,326501,323404,312304],"label":"Из рейтинга игроков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/539734","date":"2026-01-16","refs":[531139,486102,532423,481565]},
    ]
  },
  "legendEst": {
    group: "legend",
    name: "Эстаросса, Заповедь Любви",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Сверь сложность и модификаторы противника в окне боя.",
    source: "https://gamewith.jp/7taizai/article/show/562847",
    rotation: true,
    teams: [
      {"ids":[300219,372004,325902,323302],"label":"Из рейтинга игроков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/562847","date":"2026-06-12","refs":[181826,512872,469761,423172]},
      {"ids":[315304,328002,323404,391004],"label":"Из рейтинга игроков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/562847","date":"2026-06-12","refs":[496614,525733,532423,411921]},
      {"ids":[392003,323501,314007,388004],"label":"Фарм","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/562847","date":"2026-06-12","refs":[290432,431617,188415,471445]},
      {"ids":[328501,329302,326102,314905],"label":"Состав игрока для набора очков","stage":"Рейтинговая ротация","by":"BrightLight(G) · форум Netmarble","source":"https://forum.netmarble.com/7ds_en/view/286/318672","date":"2026-06-05","note":"Автор использует щит суперприёма Мерлин и Эсканора перед суперприёмом LR Рокси. Насиенс отвечает за лечение и снятие ослаблений."},
    ]
  },
  "legendMel": {
    group: "legend",
    name: "Мерасцилла, Заповедь Веры",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Сверь сложность и модификаторы противника в окне боя.",
    source: "https://gamewith.jp/7taizai/article/show/574950",
    rotation: true,
    teams: [
      {"ids":[328501,323901,326102,315204],"label":"Из рейтинга игроков","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/574950","date":"2026-09-04","refs":[537268,438214,477554,538649]},
      {"ids":[328401,326001,324903,330301],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/574950","date":"2026-09-04","refs":[531139,474562,452282,572954]},
      {"ids":[329103,329202,329002,370007],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/574950","date":"2026-09-04","refs":[557264,557263,550768,245854]},
    ]
  },
  "legendDer": {
    group: "legend",
    name: "Дерриер, Заповедь Целомудрия",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Netmarble запланировала открытие после обслуживания 9 декабря 2026 года. Правила и составы зависят от сложности.",
    source: "https://forum.netmarble.com/7ds_en/view/1/321448",
    rotation: true,
    teams: [
    ]
  },
  "aboru": {
    group: "event",
    name: "Абору",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Четыре героя выходят на поле. В событии 7,5-летия выбирай две ежедневные задачи.",
    source: "https://gamewith.jp/7taizai/article/show/289091",
    calendar: "https://forum.netmarble.com/7ds_en/view/1/321517",
    start: "2026-11-26",
    end: "2026-12-22",
    originalName: "Aboru",
    nameProof: {"label":"Карта артефакта CR-044 · RU","url":"https://7dshub.com/api/artifact/card?lang=ru"},
    teams: [
      {"ids":[345007,331001,330802,326501],"label":"Автопрохождение","stage":"Автопрохождение","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/289091","date":"2026-12-03","refs":[425509,590166,585652,486102]},
      {"ids":[326102,330602,329802,330002],"label":"Автопрохождение","stage":"Автопрохождение","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/289091","date":"2026-12-03","refs":[477554,585650,565144,565146]},
    ]
  },
  "kimara": {
    group: "event",
    name: "Демон Кимара",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Четыре героя выходят на поле. В событии 7,5-летия выбирай две ежедневные задачи.",
    source: "https://gamewith.jp/7taizai/article/show/191574",
    calendar: "https://forum.netmarble.com/7ds_en/view/1/321517",
    start: "2026-12-02",
    end: "2026-12-22",
    originalName: "Demon Kimara",
    nameProof: {"label":"Карта артефакта CR-013 · RU","url":"https://7dshub.com/api/artifact/card?lang=ru"},
    teams: [
      {"ids":[327002,330401,313305,330301],"label":"Автопрохождение","stage":"Автопрохождение","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/191574","date":"2026-12-03","refs":[490961,578277,348325,572954]},
      {"ids":[345007,331001,330802,326501],"label":"Автопрохождение","stage":"Автопрохождение","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/191574","date":"2026-12-03","refs":[425509,590166,585652,486102]},
      {"ids":[326102,329103,330602,330002],"label":"Автопрохождение","stage":"Автопрохождение","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/191574","date":"2026-12-03","refs":[477554,557264,585650,565146]},
      {"ids":[351003,303807,300609,311006],"label":"Состав сообщества","stage":"Предыдущая ротация","by":"7DS Grand Cross Wiki","source":"https://7dsgc.fandom.com/wiki/Event_Bosses","date":"","note":"Архивный вариант. В текущем событии проверь две выбранные задачи."},
    ]
  },
  "graeon": {
    group: "event",
    name: "Graeon",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Четыре героя выходят на поле. В событии 7,5-летия выбирай две ежедневные задачи.",
    source: "https://gamewith.jp/7taizai/article/show/241919",
    calendar: "https://forum.netmarble.com/7ds_en/view/1/321517",
    start: "2026-12-09",
    opensAt: "2026-12-09T07:00:00Z",
    end: "2026-12-22",
    originalName: "Graeon",
    teams: [
      {"ids":[312406,327902,305102,327801],"label":"Состав из гайда","stage":"Прошлая ротация","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/241919","date":"2026-01-22","refs":[514230,522520,203665,520144]},
      {"ids":[328501,311205,353002,326001],"label":"Состав из гайда","stage":"Прошлая ротация","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/241919","date":"2026-01-22","refs":[537268,346467,212391,474562]},
      {"ids":[328401,327601,373006,392003],"label":"Состав из гайда","stage":"Прошлая ротация","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/241919","date":"2026-01-22","refs":[531139,511066,379585,290432]},
    ]
  },
  "chapter1": {
    group: "chapter",
    name: "Глава 1 · Гилсандер",
    bench: "raid",
    needs: ["aoe","damage"],
    advice: "Состав для прохождения волн и вызова демона.",
    source: "https://7dsgc.fandom.com/wiki/Boss_Battle",
    teams: [
      {"ids":[311006,300921,310105,null],"label":"Основа для фарма","stage":"Обычные этапы глав","by":"7DS Grand Cross Wiki","source":"https://7dsgc.fandom.com/wiki/Blue_Lillia","date":"","note":"Опубликованы три героя на поле. Запас подбирается из твоего пула."},
    ]
  },
  "chapter2": {
    group: "chapter",
    name: "Глава 2 · Голгиус",
    bench: "raid",
    needs: ["aoe","damage"],
    advice: "Состав для прохождения волн и вызова демона.",
    source: "https://7dsgc.fandom.com/wiki/Boss_Battle",
    teams: [
      {"ids":[311006,300921,310105,null],"label":"Основа для фарма","stage":"Обычные этапы глав","by":"7DS Grand Cross Wiki","source":"https://7dsgc.fandom.com/wiki/Blue_Lillia","date":"","note":"Опубликованы три героя на поле. Запас подбирается из твоего пула."},
    ]
  },
  "chapter3": {
    group: "chapter",
    name: "Глава 3 · Хельбрам",
    bench: "raid",
    needs: ["aoe","damage"],
    advice: "Состав для прохождения волн и вызова демона.",
    source: "https://7dsgc.fandom.com/wiki/Boss_Battle",
    teams: [
      {"ids":[311006,300921,310105,null],"label":"Основа для фарма","stage":"Обычные этапы глав","by":"7DS Grand Cross Wiki","source":"https://7dsgc.fandom.com/wiki/Blue_Lillia","date":"","note":"Опубликованы три героя на поле. Запас подбирается из твоего пула."},
    ]
  },
  "chapter4": {
    group: "chapter",
    name: "Глава 4 · Хаузер",
    bench: "raid",
    needs: ["aoe","damage"],
    advice: "Состав для прохождения волн и вызова демона.",
    source: "https://7dsgc.fandom.com/wiki/Boss_Battle",
    teams: [
      {"ids":[311006,300921,310105,null],"label":"Основа для фарма","stage":"Обычные этапы глав","by":"7DS Grand Cross Wiki","source":"https://7dsgc.fandom.com/wiki/Blue_Lillia","date":"","note":"Опубликованы три героя на поле. Запас подбирается из твоего пула."},
    ]
  },
  "chapter5": {
    group: "chapter",
    name: "Глава 5 · Слейдер",
    bench: "raid",
    needs: ["aoe","damage"],
    advice: "Состав для прохождения волн и вызова демона.",
    source: "https://7dsgc.fandom.com/wiki/Boss_Battle",
    teams: [
      {"ids":[311006,300921,310105,null],"label":"Основа для фарма","stage":"Обычные этапы глав","by":"7DS Grand Cross Wiki","source":"https://7dsgc.fandom.com/wiki/Blue_Lillia","date":"","note":"Опубликованы три героя на поле. Запас подбирается из твоего пула."},
    ]
  },
  "chapter6": {
    group: "chapter",
    name: "Глава 6 · Хендриксен",
    bench: "raid",
    needs: ["aoe","damage"],
    advice: "Состав для прохождения волн и вызова демона.",
    source: "https://7dsgc.fandom.com/wiki/Boss_Battle",
    teams: [
      {"ids":[311006,300921,310105,null],"label":"Основа для фарма","stage":"Обычные этапы глав","by":"7DS Grand Cross Wiki","source":"https://7dsgc.fandom.com/wiki/Blue_Lillia","date":"","note":"Опубликованы три героя на поле. Запас подбирается из твоего пула."},
    ]
  },
  "disasterlillia": {
    group: "disaster",
    name: "Лиллия",
    bench: "raid",
    needs: ["damage","aoe"],
    advice: "В этой ротации в отряд против Лиллии нельзя поставить героев группы «Семь Катастроф». Подбор учитывает это ограничение.",
    source: "https://gamewith.jp/7taizai/article/show/193511",
    rotation: true,
    recommended: [312002,304905,300921,300609],
    excludedJob: 1,
    teams: [
      {"ids":[304905,320002,300609,305002],"label":"Отряд игрока для прохождения","stage":"Экстремальная · архивная ротация","by":"UYA15 · JP","source":"https://siimgurakuro.jp/2020/11/02/%E3%80%90%E3%82%A4%E3%83%99%E3%83%B3%E3%83%88%E3%83%9C%E3%82%B9%E6%88%A6%E3%80%91%E3%83%AA%E3%83%AA%E3%82%A2%EF%BC%88extreme%EF%BC%89%E6%94%BB%E7%95%A5/","date":"2020-11-02","note":"Мелиодас и Дерриер наносят урон, Гаутер повышает ранги карт. Автор использовал отряд для автобоя с полностью пробуждёнными героями. Если отряд не выживает, автор советует снимать ослабление Лиллии, повышающее получаемый урон.","screen":"https://siimgurakuro.jp/wp-content/uploads/2020/11/img_3585_r.jpg"},
    ]
  },
  "disastershin": {
    group: "disaster",
    name: "Шин",
    bench: "raid",
    needs: ["damage","aoe"],
    advice: "Архив ротаций. Гайд показывает особенности этой версии боя.",
    source: "https://gamewith.jp/7taizai/article/show/193511",
    rotation: true,
    recommended: [312002,304905,300921,300609],
    teams: [
      {"ids":[312002,305002,300609,301106],"label":"Люди с усилением Артура","stage":"Фарм этапа","by":"Altema · JP","source":"https://altema.jp/nanatsunotaizai/bosssin","date":"2021-08-24","note":"Состав для архивной ротации."},
    ]
  },
  "disasterroxy": {
    group: "disaster",
    name: "Рокси",
    bench: "raid",
    needs: ["damage","aoe"],
    advice: "Архив ротаций. Гайд показывает особенности этой версии боя.",
    source: "https://gamewith.jp/7taizai/article/show/193511",
    rotation: true,
    recommended: [310405,303803,305010],
    teams: [
      {"ids":[300305,305102,317004,301105],"label":"Гиганты для новичка","stage":"Фарм этапа","by":"Altema · JP","source":"https://altema.jp/nanatsunotaizai/bossrokishi","date":"2021-08-24","note":"Состав для архивной ротации."},
    ]
  },
  "disastermono": {
    group: "disaster",
    name: "Моно",
    bench: "raid",
    needs: ["damage","aoe"],
    advice: "Архив ротаций. Гайд показывает особенности этой версии боя.",
    source: "https://gamewith.jp/7taizai/article/show/193511",
    rotation: true,
    recommended: [310405,303803,300509],
    teams: [
      {"ids":[305010,300606,303803,301105],"label":"Блокировка ослаблений","stage":"Фарм этапа","by":"Altema · JP","source":"https://altema.jp/nanatsunotaizai/bossmono","date":"2021-08-24","note":"Состав для архивной ротации."},
    ]
  },
  "disastervalenti": {
    group: "disaster",
    name: "Валенти",
    bench: "raid",
    needs: ["damage","aoe"],
    advice: "Архив ротаций. Гайд показывает особенности этой версии боя.",
    source: "https://gamewith.jp/7taizai/article/show/193511",
    rotation: true,
    recommended: [312002,304905,300405],
    teams: [
      {"ids":[304905,320002,321005,310309],"label":"Отряд игрока для прохождения","stage":"Экстремальная · архивная ротация","by":"UYA15 · JP","source":"https://siimgurakuro.jp/2020/04/02/%E3%80%90%E3%82%A4%E3%83%99%E3%83%B3%E3%83%88%E3%83%9C%E3%82%B9%E6%88%A6%E3%80%91%E3%83%90%E3%83%AC%E3%83%B3%E3%83%86%E3%82%A3%EF%BC%88extreme%EF%BC%89%E6%94%BB%E7%95%A5/","date":"2020-04-02","note":"У Валенти высокая защита. Автор выбирает Мелиодаса Лоствейна для урона и проходит бой без лекаря. В этой ротации Валенти уязвима к заморозке и окаменению.","screen":"https://siimgurakuro.jp/wp-content/uploads/2020/04/img_2588_r.jpg"},
    ]
  },
  "disastereastin": {
    group: "disaster",
    name: "Эстин",
    bench: "raid",
    needs: ["damage","aoe"],
    advice: "Архив ротаций. Гайд показывает особенности этой версии боя.",
    source: "https://gamewith.jp/7taizai/article/show/193511",
    rotation: true,
    recommended: [312005,321005,320004,301307],
    teams: [
      {"ids":[310309,321005,312005,301109],"label":"Отряд игрока для прохождения","stage":"Экстремальная · архивная ротация","by":"UYA15 · JP","source":"https://siimgurakuro.jp/2020/04/02/%E3%80%90%E3%82%A4%E3%83%99%E3%83%B3%E3%83%88%E3%83%9C%E3%82%B9%E6%88%A6%E3%80%91%E3%82%A4%E3%83%BC%E3%82%B9%E3%83%86%E3%82%A3%E3%83%B3%EF%BC%88extreme%EF%BC%89%E6%94%BB%E7%95%A5/","date":"2020-04-02","note":"Эстин крадёт деление шкалы суперприёма при атаке. Эсканор наносит урон обычными картами с преимуществом атрибута. Если отряду не хватает выживаемости, автор советует взять лекаря.","screen":"https://siimgurakuro.jp/wp-content/uploads/2020/04/img_2574_r.jpg"},
    ]
  },
  "gloom": {
    group: "event",
    name: "Демоническое существо Тьмы",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Сверь условия задания события перед входом в бой.",
    source: "https://gamewith.jp/7taizai/article/show/257764",
    rotation: true,
    originalName: "Demonic Beast Gloom",
    nameProof: {"label":"Карта артефакта CR-009 · RU","url":"https://7dshub.com/api/artifact/card?lang=ru"},
    teams: [
      {"ids":[326102,330002,328501,315204],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/257764","date":"2026-09-03","refs":[477554,565146,537268,538649]},
      {"ids":[329502,330102,315204,312005],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/257764","date":"2026-09-03","refs":[561078,569132,538649,170518]},
    ]
  },
  "baruja": {
    group: "event",
    name: "Baruja",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Сверь условия задания события перед входом в бой.",
    source: "https://gamewith.jp/7taizai/article/show/320368",
    rotation: true,
    originalName: "Baruja",
    teams: [
      {"ids":[312005,329502,315204,327101],"label":"Автопрохождение","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/320368","date":"2026-09-03","refs":[170518,561078,538649,498548]},
      {"ids":[328401,326001,329402,330301],"label":"Автопрохождение","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/320368","date":"2026-09-03","refs":[531139,474562,560184,572954]},
      {"ids":[329402,329202,370007,329103],"label":"Автопрохождение","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/320368","date":"2026-09-03","refs":[560184,557263,245854,557264]},
    ]
  },
  "malek": {
    group: "event",
    name: "Солдат-демон Малек",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Сверь условия задания события перед входом в бой.",
    source: "https://gamewith.jp/7taizai/article/show/205433",
    rotation: true,
    originalName: "Demon Soldier Malek",
    nameProof: {"label":"Карта артефакта CR-012 · RU","url":"https://7dshub.com/api/artifact/card?lang=ru"},
    teams: [
      {"ids":[315204,330202,312005,329502],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/205433","date":"2026-09-03","refs":[538649,569133,170518,561078]},
      {"ids":[329103,329802,315204,328501],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/205433","date":"2026-09-03","refs":[557264,565144,538649,537268]},
      {"ids":[326001,329202,327101,329103],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/205433","date":"2026-09-03","refs":[474562,557263,498548,557264]},
    ]
  },
  "kamoshida": {
    group: "event",
    name: "[Когнитивная проекция] Камошида",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Сверь условия задания события перед входом в бой.",
    source: "https://gamewith.jp/7taizai/article/show/585964",
    rotation: true,
    originalName: "[Cognitive Projection] Kamoshida",
    nameProof: {"label":"Сведения о противнике · экран RU","url":"https://hedwig-cf.netmarble.com/forum-common/nanagb/7ds_en/e4f76bc9dc2b417681808d4c0eaa6c3d_1794211698276.png"},
    teams: [
      {"ids":[314905,330802,330902,330602],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/585964","date":"2026-11-13","refs":[393645,585652,585651,585650]},
      {"ids":[329802,312005,330002,330602],"label":"Фарм","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/585964","date":"2026-11-13","refs":[565144,170518,565146,585650]},
      {"ids":[330002,330802,330902,330602],"label":"Состав из гайда","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/585964","date":"2026-11-13","refs":[565146,585652,585651,585650]},
      {"ids":[330703,330802,330902,330602],"label":"Состав из гайда","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/585964","date":"2026-11-13","refs":[585653,585652,585651,585650]},
    ]
  },
  "purinpu": {
    group: "event",
    name: "Purinpu",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Сверь условия задания события перед входом в бой.",
    source: "https://gamewith.jp/7taizai/article/show/187400",
    rotation: true,
    originalName: "Purinpu",
    teams: [
      {"ids":[372004,315204,327101,311403],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/187400","date":"2026-04-10","refs":[512872,538649,498548,295057]},
      {"ids":[315204,328802,314905,388004],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/187400","date":"2026-04-10","refs":[538649,541674,393645,471445]},
      {"ids":[327101,301210,305102,373006],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/187400","date":"2026-04-10","refs":[498548,155320,203665,379585]},
    ]
  },
  "camila": {
    group: "disaster",
    name: "Камила",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. Гайд показывает особенности этой версии боя.",
    source: "https://gamewith.jp/7taizai/article/show/235457",
    rotation: true,
    teams: [
      {"ids":[369002,301109,317002,333002],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/235457","date":"2022-09-14","refs":[241490,150341,208042,175062]},
      {"ids":[312005,301109,300506,303503],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/235457","date":"2022-09-14","refs":[170518,150341,150336,150745]},
    ]
  },
  "awakenedlillia": {
    group: "disaster",
    name: "Пробуждённая Лиллия",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Архив ротаций. Гайд показывает особенности этой версии боя.",
    source: "https://gamewith.jp/7taizai/article/show/193321",
    rotation: true,
    teams: [
      {"ids":[328802,326102,315204,311306],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/193321","date":"2026-02-26","refs":[541674,477554,538649,518027]},
      {"ids":[328501,327302,328802,353002],"label":"Состав из гайда","stage":"","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/193321","date":"2026-02-26","refs":[537268,504643,541674,212391]},
    ]
  },
  "legendRoxy": {
    group: "legend",
    name: "Безумная Рокси",
    bench: "beast",
    needs: ["aoe","cleanse"],
    advice: "Для очков сохрани массовые атаки и снятие ослаблений на вторую фазу.",
    source: "https://gamewith.jp/7taizai/article/show/548860",
    rotation: true,
    teams: [
      {"ids":[326102,315204,328802,328501],"label":"Из рейтинга игроков · люди","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/548860","date":"2026-03-18","refs":[477554,538649,541674,537268]},
      {"ids":[323302,327002,328501,328901],"label":"Из рейтинга игроков · неизвестные","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/548860","date":"2026-03-18","refs":[423172,490961,537268,546085]},
      {"ids":[315204,328501,326001,328802],"label":"Автопрохождение · люди","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/548860","date":"2026-03-18","refs":[538649,537268,474562,541674]},
      {"ids":[328401,345007,323404,326501],"label":"Автопрохождение · богини","stage":"Challenge","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/548860","date":"2026-03-18","refs":[531139,425509,532423,486102]},
    ]
  },
  "valentiCoop": {
    group: "disaster",
    name: "Валенти · совместный бой",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Гайд предусматривает двух игроков. Подбор заполняет твои четыре позиции. Согласуй второй отряд с напарником.",
    source: "https://altema.jp/nanatsunotaizai/valentisaimetusen",
    rotation: true,
    teams: [
      {"ids":[359002,320002,300204,301307],"label":"Через суперприёмы","stage":"Отряд первого игрока","by":"Altema · JP","source":"https://altema.jp/nanatsunotaizai/valentisaimetusen","date":"2023-04-01","note":"Сариэль набирает шкалу суперприёма, Элизабет поддерживает первый отряд."},
    ]
  },
  "eastinCoop": {
    group: "disaster",
    name: "Эстин · совместный бой",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Играют два участника. В гайде приведены обе стороны, в стенде подбирается своя сторона.",
    source: "https://altema.jp/nanatsunotaizai/ystinsaimetusen",
    rotation: true,
    teams: [
      {"ids":[373002,301205,300617,333002],"label":"Поддержка с Лиз","stage":"Отряд второго игрока","by":"Altema · JP","source":"https://altema.jp/nanatsunotaizai/ystinsaimetusen","date":"2021-09-10","note":"Лиз и Гаутер помогают напарнику с рангами карт, Деспирс стоит в запасе."},
    ]
  },
  "dkhard": {
    group: "challenge",
    name: "Битва с Королем Демонов · Высокая",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Сверь порядок карт на своей сложности. У обоих отрядов четыре бойца на поле.",
    source: "https://gamewith.jp/7taizai/article/show/431807",
    paired: true,
    playerGuide: "https://forum.netmarble.com/7ds_en/view/209/288390",
    teams: [
      {"ids":[305102,312406,327002,327801],"label":"Состав из гайда","stage":"Адская и ниже · пара из гайда","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/431807","date":"2026-10-09","pair":2,"side":"A","refs":[203665,514230,490961,520144]},
      {"ids":[385002,323501,392003,327702],"label":"Состав из гайда","stage":"Адская и ниже · пара из гайда","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/431807","date":"2026-10-09","pair":2,"side":"B","refs":[269513,431617,290432,515092]},
    ]
  },
  "dkextreme": {
    group: "challenge",
    name: "Битва с Королем Демонов · Экстремальная",
    bench: "beast",
    needs: ["damage","support"],
    advice: "Сверь порядок карт на своей сложности. У обоих отрядов четыре бойца на поле.",
    source: "https://gamewith.jp/7taizai/article/show/431807",
    paired: true,
    playerGuide: "https://forum.netmarble.com/7ds_en/view/209/288390",
    teams: [
      {"ids":[305102,312406,327002,327801],"label":"Состав из гайда","stage":"Адская и ниже · пара из гайда","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/431807","date":"2026-10-09","pair":2,"side":"A","refs":[203665,514230,490961,520144]},
      {"ids":[385002,323501,392003,327702],"label":"Состав из гайда","stage":"Адская и ниже · пара из гайда","by":"GameWith · JP","source":"https://gamewith.jp/7taizai/article/show/431807","date":"2026-10-09","pair":2,"side":"B","refs":[269513,431617,290432,515092]},
    ]
  },
  "crockshell": {
    group: "event",
    name: "Тихая топь · Crockshell",
    bench: "raid",
    needs: ["damage","support"],
    advice: "Два отряда по три героя. Собери девять эффектов воспламенения, прежде чем переходить к основному урону.",
    source: "https://altema.jp/nanatsunotaizai/clockshell",
    rotation: true,
    paired: true,
    slots: 3,
    originalName: "Demonic Beast Crockshell",
    stageProof: {"name":"Тихая топь","url":"https://hedwig-cf.netmarble.com/forum-common/nanagb/7ds_en/a2253b8f428141fe8335bbfc86c24ca8_1689092959641.png"},
    teams: [
      {"ids":[303503,300609,322004,null],"label":"Состав для прохождения","stage":"Архивная ротация","by":"Altema · JP","source":"https://altema.jp/nanatsunotaizai/clockshell","date":"2022-04-01","pair":1,"side":"A"},
      {"ids":[354005,310103,304408,null],"label":"Состав для прохождения","stage":"Архивная ротация","by":"Altema · JP","source":"https://altema.jp/nanatsunotaizai/clockshell","date":"2022-04-01","pair":1,"side":"B"},
    ]
  },
};
