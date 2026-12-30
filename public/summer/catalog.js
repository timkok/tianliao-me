'use strict';
const links = {
  "dag": "https://www.gddaguanmuseum.com/nd.jsp?fromColId=-1&id=672",
  "tn": "https://www.gddaguanmuseum.com/nd.jsp?fromColId=-1&id=566",
  "parkg": "https://huacheng.gz-cmc.com/pages/2026/07/20/abf48ef08d3840d195cc1f014d125a57.html",
  "pgr": "https://guangzhoubaiyun.gz-cmc.com/pages/2026/07/21/e470c52400d34e52a65cc5822262327e.html",
  "pgic": "https://lyylj.gz.gov.cn/stly/gyjq/gzsetgy/lxwm/",
  "pgc": "https://kjj.gz.gov.cn/xwlb/spbd/content/post_9844417.html",
  "pgic4": "https://www.thepaper.cn/newsDetail_forward_32862495",
  "hpy": "https://www.hp.gov.cn/xwzx/bmdt/content/post_9553338.html",
  "hpkp": "https://www.hp.gov.cn/gzjg/qzfgwhgzbm/qkxjsj/tzgg/content/post_9650775.html",
  "guang": "https://m.thepaper.cn/newsDetail_forward_33626199",
  "gkjt": "https://kjj.gz.gov.cn/kpzl/kpjd/content/post_8582220.html",
  "emb": "https://embassysummer.com/Locations/guangzhou/",
  "embco": "https://embassysummer.com/contact-us/",
  "pka": "https://tyj.gz.gov.cn/bmzc/xwbd/content/post_10246357.html",
  "pkb": "https://tyj.gz.gov.cn/xxgk/zfxxgkml/zfxxgkml/gzdt/content/post_10957305.html",
  "asp": "https://m.gzpkq.com/col.jsp?id=109",
  "graych": "https://cn.cisgz.com/curriculum/athletics",
  "ccn": "https://cn.cisgz.com/aboutus/contact",
  "grzy": "https://cisgz.com/aboutus/events260.html",
  "camp": "https://cisgz.com/aboutus/events308.html",
  "hplib": "https://www.hp.gov.cn/gzjg/qzfgwhgzbm/qwhgdlyj/xxgk/content/post_10991527.html",
  "lib3": "https://action.gzlib.org.cn/action/web/integral.do?actionCmd=viewSP&id=50124036",
  "ml4": "https://action.gzlib.org.cn/action/web/integral.do?actionCmd=viewSP&id=50123636",
  "wxg": "https://weibo.com/2/detail/5371974542164734",
  "ncb": "https://www.nchbwg.cn/Study_1/2088302274198003712.html",
  "csf": "https://www.hunantoday.cn/news/xhn/202607/33234830.html",
  "cscon2": "https://hn.rednet.cn/content/2020/05/12/7213112.html",
  "lehcn": "https://www.leh-foshan.cn/chinese-newsandevents/events/summerprogramme-cn",
  "leh": "https://www.leh-foshan.cn/newsandevents/events/leh-foshan-british-style-summer-experience",
  "fs": "https://www.cisgd.com/news/summer-camp-register-now-for-the-cis-summer-camp-and-start-your-exciting-summer/",
  "bsg": "https://www.nordangliaeducation.com/bsg-guangzhou/outstanding-experiences/bsg-summer-camp",
  "bsco": "https://www.nordangliaeducation.com/bsg-guangzhou/contact-us",
  "sr2": "https://www.soccerrangers.club/en/camps",
  "srabt": "https://www.soccerrangers.club/en/about",
  "sc": "https://jyj.gz.gov.cn/gkmlpt/content/10/10846/post_10846951.html",
  "ll23": "https://www.gzyangai.com/Home/Resource/detail/id/20.html",
  "tb": "https://www.sohu.com/a/662584190_120046696",
  "fm": "https://www.gzyangai.com/Home/Activity/detail/id/410.html",
  "yac": "https://www.gzyangai.com/Home/Activity/detail/id/388.html",
  "ar0": "https://news.gzsport.edu.cn/info/16525",
  "rar0": "https://www.rah.org.cn/content/5149",
  "rar5": "https://www.rah.org.cn/content/3730",
  "rong": "https://www.rah.org.cn/",
  "xts": "https://jyj.gz.gov.cn/",
  "pju": "https://www.hp.gov.cn/gzhpclj/gkmlpt/content/10/10778/post_10778497.html",
  "gc": "https://volunteer.redcross.org.cn/app/opp/view.php?id=M16oiE5Bo8OiS",
  "rhou": "https://www.54cn.net/article/94435125312882689",
  "ta": "https://www.54cn.net/article/94510301408921602",
  "ss1": "https://www.sz.gov.cn/cn/xxgk/zfxxgj/gqdt/content/post_12400956.html",
  "hzc": "https://www.csust.edu.cn/tyxy/info/1032/2932.htm",
  "hhx": "https://www.csust.edu.cn/tyxy/info/1020/2950.htm",
  "jxta": "https://www.sport.gov.cn/n20001280/n20001265/n20067611/c24512079/content.html",
  "has": "https://tzb.sz.gov.cn/xwzx/gzdt/tzsx/qbgz/content/post_1183878.html",
  "szx": "https://www.sz.gov.cn/cn/xxgk/zfxxgj/tpxw/content/post_12924936.html",
  "yindex": "https://www.youthlink.cn/#/programs",
  "chen": "https://en.ceaie.edu.cn/",
  "moc": "https://hudong.moe.gov.cn/jyb_xwfb/s5147/202609/t20260928_1452214.html",
  "hx": "https://new.hxcs.org/about/contact/",
  "hy": "https://new.hxcs.org/category/wechat/",
  "hyy": "https://new.hxcs.org/%E9%A3%8E%E9%9F%B5%E5%8D%97%E7%B2%A4-%C2%B7-%E5%9B%BD%E7%90%83%E4%BC%A0%E6%83%85/",
  "usa": "https://newyork.china-consulate.gov.cn/chn/tzgg/201804/t20180410_5542834.htm",
  "youth": "https://www.youthlink.cn/#/programDetail?id=1917480786696663041",
  "szt": "https://zs.sztu.edu.cn/info/1075/4537.htm",
  "sztc": "https://jw.sztu.edu.cn/info/1007/3370.htm",
  "caen": "https://en.cayaus.org/get-involved",
  "sust": "https://global.sustech.edu.cn/en/yes_project/detail/nid-19",
  "jpj": "https://new.jju.edu.cn/info/1048/93706.htm",
  "pmcps": "https://www.mcpsathleticzone.com/montgomery-county-public-schools-announces-continuation-of-pickleball-diplomacy-initiative-with-sapphire-delegation-journey-to-china/",
  "amer": "https://www.campofchina.org/",
  "newc5": "https://m.hxzpt.com/?param=eyJ2ZW5kZXJpZCI6NjY3LCJzaWQiOjkwNH0%3D",
  "newe": "https://newspaper.gzdaily.cn/h5/html5/2026-07/20/content_868_911541.htm",
  "newe2": "https://huacheng.gz-cmc.com/pages/2026/07/19/293d393cc1074a8698fb6dae55c68787.html",
  "newe3": "https://tyj.gz.gov.cn/bmzc/qzty/content/post_11110263.html",
  "newsg": "https://www.gzst.org.cn/gzst/portal/chl/doc/37069.html",
  "newz4": "https://hd.gzst.org.cn/action/web/integral.do?actionCmd=viewSP&id=50120376",
  "newsh4": "https://hd.gzst.org.cn/action/web/integral.do?actionCmd=viewSP&id=50128076",
  "newlehcn": "https://www.leh-foshan.cn/chinese-newsandevents/events/summerprogramme-cn",
  "nyh": "https://hxcs.org/news-events/wechat/?hxcat=wechat",
  "ywform": "https://portal.ycyw.com/YWIES-GZ/EnquiryEvents/Schedule/26f0b8fc-5ac0-490d-9412-e1b674b3d419",
  "jxai": "https://www.ccf.org.cn/Chapters/Local_Activities/Chapter_News/2026-07-28/918615.shtml",
  "ccfx": "https://adl.ccf.org.cn/CCF_BC/lxwm/",
  "gzy": "https://www.gzyangai.com/Home/Activity/detail/id/388.html",
  "playfair": "https://m.sohu.com/a/1054439088_121106875",
  "primary": "https://www.ycyw-edu.com/tc/2026-ycyw-summer-programme-primary-programme",
  "nyorg": "https://www.campofchina.org/_files/ugd/f3b845_92210878f4994c39a4b4cd5f0a03fd6a.pdf#page=1",
  "jnu": "https://action.gzlib.org.cn/action/web/integral.do?actionCmd=viewSP&id=50119116",
  "txg": "https://www.icswb.com/h/100039/20260626/984295.html",
  "ywc": "https://www.ywies-gz.com/sc/admissions",
  "gzyjx": "https://www.gzyangai.com/Home/Activity/detail/id/350.html",
  "jdx": "https://www.jdzcjq.gov.cn/zwgk/fdzdgknr/zdly/ly/t1099958.shtml",
  "gzcard": "https://www.gzlib.org.cn/registGuide/index.jhtml",
  "hpopen": "https://www.hp.gov.cn/gzhpcz/gkmlpt/content/11/11079/mpost_11079077.html",
  "gzyshop26": "https://www.gzyangai.com/Home/Activity/detail/id/379.html"
};
const camps = [
  {
    "id": "seed",
    "group": "play",
    "name": "广图 × 暨大 · 手绘种子书",
    "kind": "自然与手作",
    "city": "广州",
    "area": "天河区",
    "icon": "leaves",
    "color": "green",
    "state": "往期三场连报",
    "time": "2026 年 8 月 2、6、9 日 10:30–12:00",
    "tags": [
      "day",
      "ten",
      "multi",
      "stem",
      "arts",
      "family",
      "returning"
    ],
    "brief": "20 组亲子家庭一起读绘本、观察种子，分三次完成一本手工书。三场都要来，有机会再次见到新朋友。",
    "org": "广州图书馆、暨南大学「田知小队」",
    "place": "珠江东路 4 号，广州图书馆南四楼中区",
    "age": "7–12 岁亲子家庭，未满 12 岁须监护人陪同。",
    "detail": "2026 年「手绘成书·趣味识种子」为公益系列课，7 月 23 日公布，7 月 27 日开放报名。要参加完整系列。未说明会不会把不同家庭的孩子编入固定小组。2027 年还没有新排期。",
    "tip": "微信搜「广图+」或查看广图活动预告。外籍人士可持护照现场办证，未满 14 岁须监护人到场并出示有效证件。能否提前用境外手机预约要另问。邮箱与总机为馆方公共联系渠道。",
    "ask": "2027 年暑期还会有「手绘成书」或其他需要连续参加的系列课吗？孩子们能否跨家庭分组，一起完成作品？",
    "mini": "广图+",
    "email": "gtwlzy@gzlib.gov.cn",
    "phones": [
      [
        "广州图书馆总机",
        "020-83836666"
      ]
    ],
    "sources": [
      [
        "jnu",
        "广州图书馆 · 三场活动原文和总机"
      ],
      [
        "gzcard",
        "广州图书馆 · 护照及监护人办证要求"
      ]
    ],
    "enAsk": "Are there any summer science or bookmaking workshops that the same group of families attends across several sessions? How can a visiting family register in advance?",
    "mailLabel": "图书馆公共邮箱",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "daguan",
    "name": "大观博物馆小小讲解员",
    "kind": "戏剧与文博",
    "city": "佛山",
    "area": "南海区",
    "icon": "museum",
    "color": "coral",
    "state": "往期活动",
    "time": "2026 年 7 月 13–17 日或 8 月 3–7 日",
    "tags": [
      "team",
      "ten",
      "multi",
      "arts",
      "day",
      "returning"
    ],
    "brief": "20 人一起玩团队游戏、排舞台剧、做手工。连续五天见到同伴，适合喜欢边玩边交朋友的孩子。",
    "org": "广东大观博物馆",
    "place": "桂城街道灯湖西路 28 号",
    "age": "当期 6–12 岁，每期 20 人。",
    "detail": "周一至周五 9:00–17:30。孩子分组讨论、模拟讲解、制作小型博物馆，还能参与汇演。往期标准价 660 元，含午餐、材料及外出研学交通等。",
    "tip": "用微信识别原文“报名方式”下的工作号二维码。优先问单人报名后如何分组、同组是否五天不变、海外证件保险和出镜选择。",
    "ask": "请问 2027 年会再办五天讲解营吗？孩子独自报名能和本地同龄孩子固定分组、一起排戏吗？",
    "qr": "dag",
    "phones": [
      [
        "馆方咨询（2025 公告）",
        "0757-86221798"
      ]
    ],
    "sources": [
      [
        "dag",
        "广东大观博物馆 · 招募与工作微信二维码"
      ],
      [
        "tn",
        "广东大观博物馆 · 咨询热线"
      ]
    ],
    "group": "play",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "park",
    "name": "儿童公园自然走读营",
    "kind": "自然探索",
    "city": "广州",
    "area": "白云区",
    "icon": "leaves",
    "color": "green",
    "state": "往期走读",
    "time": "2026 年暑期 · 7 月报道",
    "tags": [
      "day",
      "ten",
      "multi",
      "stem"
    ],
    "group": "play",
    "brief": "5–10 岁的「自然＋生活」走读营，每天换个主题探索自然、练习生活技能。可问能否与同龄伙伴连续参加。",
    "org": "广州市儿童公园 · 儿童自然学校",
    "place": "白云区齐心路 61 号",
    "age": "往期自然走读营 5–10 岁。10 岁正处上限，先看新一年的生日截止规则。",
    "detail": "2026 年报道中，主题围绕户外探索和生活实践，没有列出英语学习环节。公园另外有联动华南农业大学资源的博物主题日间营，涉及策展、园林与实验室。两种营的年龄和费用需分别确认。",
    "tip": "公众号内搜“儿童自然学校”“自然+生活”或“小小大学生”。先问是否有 9–10 岁小组、几天同组、每天几点接送。免费入园和课程收费分开确认。",
    "ask": "请问自然走读营和博物日间营什么时候招生？是否有 9–10 岁固定小组，能在同一周内和同伴一起完成任务？",
    "official": "广州市儿童公园",
    "phones": [
      [
        "公园咨询",
        "020-86211956"
      ]
    ],
    "sources": [
      [
        "parkg",
        "广州日报 · 走读营及年龄"
      ],
      [
        "pgr",
        "广州白云 · 日间营与亲子工坊"
      ],
      [
        "pgic",
        "市林业和园林局 · 公园地址与电话"
      ],
      [
        "pgc",
        "市科技局 · 公众号预约方式"
      ],
      [
        "pgic4",
        "科普开放日 · 公众号名称"
      ]
    ],
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "yaohua",
    "group": "play",
    "name": "广州耀华 · PBL 运动夏令营",
    "kind": "校园综合营",
    "city": "广州",
    "area": "花都区",
    "icon": "kite",
    "color": "blue",
    "state": "走读待确认",
    "time": "2026 年 7 月 27–31 日，往届 5 月 31 日截止",
    "tags": [
      "ten",
      "team",
      "multi",
      "sport",
      "stem",
      "arts"
    ],
    "brief": "五天里玩跑酷、网球、陶艺和水上运动，还做生态工程项目。往届接收校外生，能否走读要单独问。",
    "org": "广州耀华国际教育学校（YWIES Guangzhou）",
    "place": "花都区花东镇北兴学而街 9 号，集合点以当期通知为准",
    "age": "2026 年为 6–12 岁，G1–G5。跨学年先问按哪个年级登记。",
    "detail": "官方项目名为「广州耀华 PBL 运动夏令营」。2026 年校外生 8,600 元，校内生 8,000 元。报名表标注双语并提供住宿，项目介绍未单列英语课。是否必须住宿、有无单独语言课、能否只报下午和固定组队，均待校方答复。",
    "tip": "在校方小学项目页查「廣州耀華」。官网招生页有公众号二维码和邮箱。请注明要咨询暑期 PBL 营，普通学期的走读政策不能直接套用。",
    "ask": "2027 年还会开 PBL 运动夏令营吗？校外生可每天自行接送吗？双语是否只用于带活动？可以免修语言课，和同一组孩子连续五天合作吗？",
    "enAsk": "Could a visiting student join the Guangzhou PBL & Sports Camp as a day camper for five days with the same group, without separate language lessons?",
    "email": "enquiry.gz@ywies.com",
    "phones": [
      [
        "校方招生办",
        "020-86832662"
      ]
    ],
    "qr": "ywc",
    "qrLabel": "学校公众号二维码",
    "qrHint": "打开校方招生页 · 查看页尾公众号",
    "sources": [
      [
        "primary",
        "耀中耀华 · 2026 小学项目及校外生费用"
      ],
      [
        "ywform",
        "广州校区 · 往届双语报名页（旧表可能关闭）"
      ],
      [
        "ywc",
        "广州耀华 · 招生办及公众号二维码"
      ]
    ],
    "mailLabel": "校方招生办邮箱",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "gzsummer",
    "group": "play",
    "name": "广州加拿大 · 综合夏校",
    "kind": "校园综合营",
    "city": "广州",
    "area": "番禺区",
    "icon": "shapes",
    "color": "amber",
    "state": "2023 年先例",
    "time": "2023 年校方英文简章，一周或两周，周一至周五",
    "tags": [
      "ten",
      "age",
      "multi",
      "day",
      "stem",
      "arts",
      "sport"
    ],
    "brief": "广州 CIS 曾让校外孩子按半天或全天选营，家长可接送。有 STEAM、美术与运动方向，需等新的选课表。",
    "org": "广州加拿大外籍人员子女学校 · Canadian International School of Guangzhou",
    "place": "番禺区东艺路 122 号",
    "age": "旧简章总范围 3–18 岁，每门课另有年龄范围。",
    "detail": "这份夏校简章与灰熊体育学院的常规课、佛山 CIS 小学营各自独立。2023 年有单周和双周选项，校车及午餐点心另收费。尚未核实 2027 年是否办营、能否只上下午活动或不参加英语课。",
    "tip": "在微信搜索公众号 CIS-GZ，或在学校联系页底部识别一对一招生咨询二维码。招生手机只用于通话。请索取校外生分龄课表，确认接送时段及同组安排。",
    "ask": "请问暑期校外生可否只选一周 STEAM、艺术或综合活动，半天或全天走读？希望和同龄人共同做作品，无需语言培训。",
    "enAsk": "Will the Guangzhou campus offer a one-week, half-day or full-day STEAM or arts camp for external students with no required English course? Can families arrange their own pickup?",
    "official": "CIS-GZ",
    "qr": "ccn",
    "qrLabel": "招生咨询微信二维码",
    "qrHint": "打开学校联系页 · 查看页尾二维码",
    "email": "info@cisgz.com",
    "phones": [
      [
        "校方总机",
        "020-39939920"
      ],
      [
        "招生手机",
        "13924025321"
      ]
    ],
    "sources": [
      [
        "camp",
        "广州 CIS · 2023 英文简章及家长接送条款"
      ],
      [
        "ccn",
        "广州 CIS · 公众号、二维码与电话"
      ]
    ],
    "season": "参考往届（2023 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "hpy",
    "name": "科学城宫探索课",
    "kind": "科学与动手",
    "city": "广州",
    "area": "黄埔区",
    "icon": "robot",
    "color": "blue",
    "state": "常设场馆",
    "time": "2024 年场馆课程及亲子活动记录",
    "tags": [
      "stem",
      "family"
    ],
    "brief": "可以玩模型、学编程、做机器人。先问暑期是否有固定小组一起做作品的日营。",
    "org": "广州市黄埔区青少年宫 · 科学城宫",
    "place": "黄埔区香雪七路 1 号（科学城宫）",
    "age": "区青少年宫曾有 6–16 岁亲子机器人活动，具体课程按当期简章。",
    "detail": "科学城宫有模型、机器人等科技课程。2024 年黄埔区科技活动周的机器人俱乐部比赛就在科学城宫四楼，年龄范围 6–16 岁。活动记录可用来找老师，2027 年是否有整周走读项目仍待确认。",
    "tip": "在公众号搜「科学城宫」「暑假班」「工作坊」。先问能否不经本地学校报名、按周参加和固定组队。孔老师的号码仅为往期比赛电话，未注明微信同号。",
    "ask": "请问科学城宫暑期有没有按周走读的机器人、数学游戏或模型制作营？个人报名后能和本地同龄孩子组队完成作品吗？",
    "official": "广州市黄埔区青少年宫",
    "sources": [
      [
        "hpy",
        "黄埔区政府 · 科学城宫课程设置"
      ],
      [
        "hpkp",
        "黄埔区政府 · 亲子机器人及公众号"
      ]
    ],
    "group": "play",
    "phones": [
      [
        "孔老师 · 2024 机器人活动",
        "13352850527"
      ]
    ],
    "season": "参考往届（2024 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "librarylab",
    "name": "一本书的图书馆之旅",
    "kind": "职业体验",
    "city": "广州",
    "area": "少儿图书馆",
    "group": "play",
    "icon": "book",
    "color": "blue",
    "state": "往期活动",
    "time": "2026 年 8 月 15 日 9:30–11:30",
    "tags": [
      "day",
      "ten",
      "arts"
    ],
    "org": "广州少年儿童图书馆",
    "place": "广州少年儿童图书馆，具体集合点见活动通知",
    "age": "图书馆之旅 9–15 岁。另有 7–18 岁创客活动。",
    "brief": "两小时体验小馆员的工作，给图书做加工、分拣，试试线装修补，再和其他小读者分享。",
    "detail": "可配合暑期行程选场次。另可留意非暑期的「青苗实验室」创客编程，2026 年 11 月场为小班活动。",
    "tip": "外籍读者可用护照申请读者证，微信小程序可转人工审核，也可去总服务台。未满 14 岁请家长备好监护人证件。办证后仍需另报活动。",
    "ask": "暑假会再开放小馆员或小组编程吗？境外手机号如何办证、预约？",
    "phones": [
      [
        "创客活动往期咨询",
        "020-83671874"
      ]
    ],
    "sources": [
      [
        "newz4",
        "少儿图书馆 · 暑期活动"
      ],
      [
        "newsg",
        "少儿图书馆 · 护照办证办法"
      ],
      [
        "newsh4",
        "少儿图书馆 · 创客编程"
      ]
    ],
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "hptech",
    "name": "广州开发区科技馆",
    "kind": "亲子科学",
    "city": "广州",
    "area": "黄埔区",
    "group": "play",
    "icon": "robot",
    "color": "green",
    "state": "预约参观",
    "time": "常规周三至周日，上午 9–12 时或下午 12–17 时",
    "tags": [
      "day",
      "family",
      "stem",
      "ten"
    ],
    "brief": "可以只约下午，家长陪孩子免费探索展馆。适合半天空档，现场没有固定营队。",
    "org": "广州开发区科技馆",
    "place": "广州黄埔 · 广州开发区科技馆",
    "age": "3 岁及以上一人一票，未满 14 岁需年满 18 岁的成人陪同。",
    "detail": "常规可预约含当日在内的 7 天。节假日与临时闭馆以实时预约页面为准。亲子自行参观，无托管和固定分组。",
    "tip": "微信搜索馆名进入实名预约。使用护照的家庭请先核对证件选项。",
    "ask": "请问可以用外国护照预约吗？暑期有没有面向个人报名的半日小组科学工作坊？",
    "official": "广州开发区科技馆",
    "sources": [
      [
        "newc5",
        "科技馆 · 预约须知和时段"
      ],
      [
        "hpopen",
        "黄埔区财政局 · 2026 年场馆免费开放记录"
      ]
    ],
    "season": "参考往届（2026 年场馆）",
    "scheduleStatus": "reference"
  },
  {
    "id": "math",
    "name": "「万物皆数」数学嘉年华",
    "kind": "数学游戏",
    "city": "广州",
    "area": "越秀区",
    "icon": "shapes",
    "color": "green",
    "state": "往期活动",
    "time": "2026 年 7 月 11、12、18、19 日",
    "tags": [
      "stem",
      "day"
    ],
    "brief": "玩几何拼图、棋艺对战和古代算学。适合用一个周末体验数学游戏，可先问有没有组队闯关。",
    "org": "广州青少年科技馆、东莞松山湖数学探索馆",
    "place": "越秀区西胜街 42 号（科技馆地址）",
    "age": "活动回顾未写明年龄限制，单项按预约条件确认。",
    "detail": "数学嘉年华是 2026 年科普欢乐周的一部分，设七个板块、五十多项互动项目。适合动手解谜或找同伴对弈。自由体验项目可能只见一次，未明确固定分组。",
    "tip": "在“科普广州”搜“数学嘉年华”或“科普之夏”。馆方预约指引来自 2022 年市科技局介绍，按新一期规则办理。",
    "ask": "请问今年数学嘉年华有没有面向小学高年级的组队挑战、棋类对战或数学工作坊？个人怎么配队？",
    "official": "科普广州",
    "sources": [
      [
        "guang",
        "科普广州 · 2026 年活动回顾"
      ],
      [
        "gkjt",
        "广州市科技局 · 场馆与预约入口"
      ]
    ],
    "group": "play",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "embassy",
    "name": "科学城爱莎 · Embassy Summer",
    "kind": "英语与科技",
    "city": "广州",
    "area": "黄埔区",
    "icon": "book",
    "color": "violet",
    "state": "含英语课，可走读",
    "time": "2027 年 7 月 11 日至 8 月 8 日",
    "tags": [
      "ten",
      "age",
      "multi",
      "stem",
      "dates",
      "day",
      "language"
    ],
    "brief": "可走读，每周仍有 15 小时语言课。下午有 STEM、团队挑战和外出活动，能否单报下午待确认。",
    "org": "Embassy Summer，场地在广州科学城爱莎外籍人员子女学校",
    "place": "广州科学城爱莎校园",
    "age": "7–12 岁、13–17 岁。官网显示每班至多 17 名。",
    "detail": "商业机构在校内办营。页面列每周走读 8,980 元、住宿 10,680 元，每周有 15 小时语言学习及 STEM 工作坊。英语课占比不低，未见个别支持承诺。",
    "tip": "直接联系办营方 Embassy Summer。请对方书面确认能否单独参加下午、最低天数、校外生报名和接送方式。",
    "ask": "能否不住校、免上英语课，只报下午活动或自选几天？如果必须全天参加，能用数学、STEM 或合作项目替代英语课吗？",
    "english": true,
    "sources": [
      [
        "emb",
        "Embassy Summer · 英文主页和联系入口"
      ],
      [
        "embco",
        "Embassy Summer · 官方咨询邮箱"
      ]
    ],
    "email": "studyembassy@ecenglish.com",
    "language": "有英语课 · 免修待确认",
    "group": "play",
    "season": "2027 已公布",
    "scheduleStatus": "announced"
  },
  {
    "id": "pickle",
    "name": "海珠亲子匹克球公益赛",
    "kind": "双打与体验",
    "city": "广州",
    "area": "海珠区",
    "icon": "racket",
    "color": "amber",
    "state": "往期活动",
    "time": "2026 年 7 月 19 日",
    "tags": [
      "sport",
      "family",
      "day"
    ],
    "brief": "家长和孩子搭档打双打。往届每组公益费用 168 元，适合想一起下场、先体验一天的家庭。",
    "org": "文明海珠亲子公益赛 · 搏壹体育（广州）有限公司执行",
    "place": "海珠区圣火酷动网球匹克球公园",
    "age": "一位成人和一位孩子组队，下一届年龄分组待公布。",
    "detail": "与单独送孩子参加的日营不同，家长需要上场。希望孩子与同龄人组队，也可留意广州青少年巡回赛，2026 年有 U10、U12 和 U14 等组别。",
    "tip": "在微信搜“文明海珠 匹克球”，注意区分亲子赛与竞技分组赛。下一届报名时间未核实。",
    "ask": "请问广州暑期有少儿匹克球半日体验、轮换双打或同龄交流日吗？可否单人报名配对，能否推荐黄埔或天河的场次和报名微信？",
    "sources": [
      [
        "newe",
        "广州日报 · 家庭双打"
      ],
      [
        "newe2",
        "广州日报新花城 · 活动回顾"
      ],
      [
        "newe3",
        "广州市体育局 · 青少年赛分组"
      ],
      [
        "pka",
        "广州市体育局 · 亲子嘉年华"
      ],
      [
        "pkb",
        "广州市体育局 · 2026 体育节"
      ]
    ],
    "group": "play",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "jump",
    "group": "play",
    "name": "儿童公园 · 花样跳绳研学营",
    "kind": "运动游戏",
    "city": "广州",
    "area": "白云区",
    "icon": "run",
    "color": "coral",
    "state": "往期连续活动",
    "time": "2026 年 8 月 3–7 日、10–14 日，周一至周五",
    "tags": [
      "ten",
      "age",
      "sport",
      "multi"
    ],
    "brief": "教练带孩子练基础和花样跳绳，边玩边了解身体怎么发力。往期连排两周工作日，适合问固定搭档。",
    "org": "广州市儿童公园、赖宣志工作室",
    "place": "广州市儿童公园，白云区齐心路 61 号",
    "age": "往期为 6–15 岁青少年。",
    "detail": "2026 年活动汇总列了两段连续工作日，未说明能否单周报名、每天几小时、是否混龄和收费。每天的上课时长和课外看护要分别确认。",
    "tip": "微信搜公园公众号里的「夏日跃动」「跳绳研学营」。公园咨询电话可转问课程安排。",
    "ask": "请问 2027 年跳绳营可以只报一周吗？每天几点接送，是否分龄、有搭档或小组编排？",
    "official": "广州市儿童公园",
    "phones": [
      [
        "公园咨询",
        "020-86211956"
      ]
    ],
    "sources": [
      [
        "pgr",
        "白云区融媒体 · 2026 公园课程介绍"
      ],
      [
        "playfair",
        "市林业和园林局署名稿转载 · 第 06 部分"
      ],
      [
        "pgic",
        "市林业和园林局 · 公园地址与电话"
      ]
    ],
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "baiyun",
    "group": "play",
    "name": "白云山 · 竹林与溪鱼观察",
    "kind": "自然观察",
    "city": "广州",
    "area": "白云区",
    "icon": "leaves",
    "color": "green",
    "state": "往期单场",
    "time": "2026 年 7 月 25 日、8 月 1 日为两个独立主题",
    "tags": [
      "ten",
      "age",
      "family",
      "day",
      "stem"
    ],
    "brief": "一家人去竹林认竹，或在溪边观察唐鱼、做简单水质检测，写下观察笔记。适合周末半天空档。",
    "org": "广州市白云山明珠楼景区管理中心",
    "place": "白云山明珠楼景区，集合点以报名通知为准",
    "age": "往届为 6–14 岁亲子家庭。",
    "detail": "市林业和园林局发布的活动汇总列出《竹林探幽》和《溪涧唐鱼》，两次均为免费活动。景区门票和材料需按新公告核实。两个主题分别开放，不能保证同一批孩子参加。",
    "tip": "微信关注「广州市白云山风景名胜区」或「生态自然学社」，搜主题名。2026 年原文目前通过媒体转载查到，预约只认主办方新通知。",
    "ask": "请问今年暑期有适合家庭预约的自然观察小组吗？孩子们能否两三人一起做观察记录？",
    "official": "广州市白云山风景名胜区",
    "otherOfficial": "生态自然学社",
    "sources": [
      [
        "playfair",
        "市林业和园林局署名稿转载 · 第 03 部分"
      ]
    ],
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "grizzly",
    "name": "广州加拿大 · 灰熊体育学院",
    "kind": "综合体育",
    "city": "广州",
    "area": "番禺区",
    "icon": "ball",
    "color": "green",
    "state": "常规课程",
    "time": "2022–2023 学年常规课程记录，暑期安排另询",
    "tags": [
      "sport"
    ],
    "brief": "校方写明校外学生可报常规运动课，未列英语课。先问是否开综合夏令营，能否轮换项目。",
    "org": "广州加拿大外籍人员子女学校 · Grizzly Sports Academy",
    "place": "番禺区东艺路 122 号",
    "age": "项目分龄待问。常规课接收非本校学生，夏令营另核。",
    "detail": "广州 CIS 的灰熊体育学院有足球、篮球、游泳、体操、舞蹈等课后及周末课程。校方没有把英语学习列作这些课的要求，但也未证明 2027 有多项目走读营。学校曾另办含学术、体育和艺术等选择的夏校。",
    "tip": "优先问每天轮换的综合营。明确区分用英语带活动与专门上英语课。小红书可按校方公布的“广州市加拿大外籍人员子女学校”查询。",
    "ask": "请问 2027 暑期有接收校外生的多项目走读营吗？希望轮换运动、艺术和团队游戏，不参加英语课，能否单周报名？",
    "official": "CIS-GZ",
    "email": "info@cisgz.com",
    "phones": [
      [
        "招生热线",
        "020-39939920"
      ],
      [
        "招生手机",
        "13924025321"
      ]
    ],
    "sources": [
      [
        "graych",
        "广州 CIS · 灰熊体育学院课程"
      ],
      [
        "ccn",
        "广州 CIS · 邮箱、公众号与小红书"
      ],
      [
        "grzy",
        "CIS · 英文校外生说明"
      ],
      [
        "camp",
        "CIS · 2023 年独立夏校记录"
      ]
    ],
    "group": "play",
    "qr": "ccn",
    "qrLabel": "招生咨询微信二维码",
    "qrHint": "打开学校联系页 · 查看页尾二维码",
    "season": "参考往届（2022–2023 学年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "hplib",
    "name": "香雪馆科学魔术与手作",
    "kind": "科学与阅读",
    "city": "广州",
    "area": "黄埔区",
    "icon": "spark",
    "color": "violet",
    "state": "往期活动",
    "time": "2026 年暑期系列活动",
    "tags": [
      "arts",
      "stem"
    ],
    "brief": "香雪馆有科学魔术和手作，区图书馆还办过手工书创作。适合在科学城附近安排半天。",
    "org": "黄埔区图书馆",
    "place": "黄埔区图书馆香雪馆等，按每场通知确认",
    "age": "不同活动分龄，需逐场确认。",
    "detail": "暑期项目分布在香雪馆、大沙馆、西区馆等。可先找能一起制作作品、交流展示的工作坊。演出以观看为主，结交固定同伴的机会较少。",
    "tip": "从黄埔区图书馆的“羊城之夏”“阅读攀登计划”找预约信息。留意是否必须持本地读者证。",
    "ask": "请问香雪馆是否有可以连续几次参加的小组创作、解谜或手作？如何用海外证件预约？",
    "sources": [
      [
        "hplib",
        "黄埔区政府 · 2026 暑期活动回顾"
      ]
    ],
    "group": "play",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "makers",
    "name": "广图小小创客",
    "kind": "编程与游戏",
    "city": "广州",
    "area": "天河区",
    "icon": "robot",
    "color": "blue",
    "state": "月度活动",
    "time": "2026 年 10 月活动样本",
    "tags": [
      "stem",
      "ten",
      "day"
    ],
    "brief": "给机器人编动作、做 Scratch 弹珠游戏。每月有不同主题，适合没有整周空档的时候。",
    "org": "广州图书馆 · 阅创空间",
    "place": "广州图书馆，按当场活动页确认教室",
    "age": "机器人场 7–12 岁，弹珠游戏场 8–12 岁。未满 12 岁需监护人陪同。",
    "detail": "机器人场名额 15 人。关注馆方读者平台“排期”，每期单独预约，电话只用于咨询。微博另有研学馆线索，未作为暑期招生依据。",
    "tip": "广州图书馆允许外籍人士凭护照现场办证，未满 14 岁须由监护人陪同并出示双方有效证件。提前问能否用海外手机号预约、是否要求积分和自带设备。",
    "ask": "请问暑期有双人编程或机器人团队任务吗？用护照办证后如何预约，是否需要国内手机号？",
    "phones": [
      [
        "阅创空间咨询",
        "020-83884389"
      ]
    ],
    "sources": [
      [
        "lib3",
        "广州图书馆 · 机器人及活动排期"
      ],
      [
        "ml4",
        "广州图书馆 · Scratch 弹珠游戏"
      ],
      [
        "wxg",
        "微博线索 · 另一个研学空间"
      ],
      [
        "gzcard",
        "广州图书馆 · 儿童读者注册办法"
      ]
    ],
    "group": "play",
    "mini": "广图+",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "tianxin",
    "group": "play",
    "name": "长沙天心阁 · 心小星",
    "kind": "非遗与表演",
    "city": "长沙",
    "area": "天心区",
    "icon": "museum",
    "color": "violet",
    "state": "往期选拔",
    "time": "2026 年 7 月 14–16 日连续三个上午，7 月 5 日截止",
    "tags": [
      "ten",
      "age",
      "arts",
      "day",
      "multi",
      "returning"
    ],
    "brief": "三天上午学讲长沙古城、做拓片、试钩针，再和伙伴打模拟讲解擂台。往期 30 个名额，需要选拔。",
    "org": "长沙天心阁管理处等",
    "place": "长沙天心阁景区",
    "age": "2026 年面向全市 6–16 岁中小学生。外地短住资格须另询。",
    "detail": "2026 年 6 月 26 日发布招募。三天培训后可参与志愿讲解，往期要求报名表和展示视频。先向主办方确认短期参与是否合适，是否有后续服务要求。",
    "tip": "邮箱和电话出自 2026 年招募报道。先发不带孩子照片及视频的询问信，核实当届渠道、材料用途和本地学籍要求。",
    "ask": "暑期短住长沙的学生可以申请三天培训吗？是否要求长沙学籍、后续长期服务或现场选拔？",
    "email": "249969804@qq.com",
    "phones": [
      [
        "往期咨询（工作日）",
        "0731-85829982"
      ]
    ],
    "sources": [
      [
        "txg",
        "长沙晚报 · 天心阁招募与咨询方式"
      ]
    ],
    "mailLabel": "2026 招募联系邮箱",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "jxai",
    "group": "play",
    "name": "江西财经大学 · 人工智能探索营",
    "kind": "校园科技",
    "city": "南昌",
    "area": "南昌",
    "icon": "robot",
    "color": "blue",
    "state": "往届开营报道",
    "time": "2026 年 7 月 20 日开营，为期五天",
    "tags": [
      "stem",
      "multi"
    ],
    "brief": "百余名中小学生进大学校园探索人工智能。先核实小学生年龄、是否能自己报名和动手合作的时间。",
    "org": "中国计算机学会南昌、江西财经大学计算机与人工智能学院",
    "place": "南昌，具体校区及接送点待确认",
    "age": "往年报道只写中小学生，未公布具体年级范围。",
    "detail": "学会公布了 2026 年开营记录，暂无 2027 年个人招生简章。是否要求当地学籍、学校推荐、编程基础或住宿仍要核实。",
    "tip": "邮箱属于学会科普部，可请求转交南昌承办团队。往期报道如无法打开，可按题名在中国计算机学会官网检索「CCF南昌中小学生人工智能夏令营」。",
    "ask": "能否帮忙转询 CCF 南昌？暑期探索营是否开放小学生个人报名和走读？有适合初学者的两三人合作任务吗？",
    "email": "yingwang@ccf.org.cn",
    "mailLabel": "CCF 科普部 · 转询",
    "sources": [
      [
        "jxai",
        "中国计算机学会 · 2026 年开营消息（公开索引）"
      ],
      [
        "ccfx",
        "中国计算机学会 · 科普部联系方式"
      ]
    ],
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "clay",
    "group": "play",
    "name": "景德镇 · 小陶然陶艺体验",
    "kind": "陶艺手作",
    "city": "景德镇",
    "area": "昌江区",
    "icon": "shapes",
    "color": "amber",
    "state": "单次体验",
    "time": "2026 年 7–8 月参观指南，具体课程按现场安排",
    "tags": [
      "day",
      "arts"
    ],
    "brief": "在陶瓷博物馆试一次拉坯、素坯彩绘或上釉。适合作为旅途中半天的手工活动，能否拼桌认识同伴要问。",
    "org": "景德镇中国陶瓷博物馆 · 小陶然陶艺体验中心",
    "place": "博物馆一楼",
    "age": "参观指南未列陶艺项目年龄限制，先核实分龄与成人陪同。",
    "detail": "2026 年暑期单人拉坯 59 元，素坯彩绘 89 元，拉坯加上釉包烧 99 元。往期可提前五天约入馆，护照走人工核验。入馆与付费陶艺分开办理。",
    "tip": "微信小程序「畅游景德镇」用于入馆预约。另核实课程是否需预约、作品烧制后如何领取及能否与同龄人同桌。",
    "ask": "暑期有可以拼组的儿童陶艺工作坊吗？能否用护照登记，作品可否代寄或当天取走？",
    "mini": "畅游景德镇",
    "sources": [
      [
        "jdx",
        "昌江区政府 · 暑期预约、护照入馆和陶艺价格"
      ]
    ],
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "nanchang",
    "name": "南昌市博物馆探秘小组",
    "kind": "文物解谜",
    "city": "南昌",
    "area": "南昌市博物馆",
    "icon": "museum",
    "color": "amber",
    "state": "往期活动",
    "time": "2026 年 8 月 16、23、30 日",
    "tags": [
      "team",
      "ten",
      "age",
      "arts",
      "day"
    ],
    "brief": "分年龄做小组任务。8–11 岁辨认文物、模拟制陶，12–15 岁合作解谜，适合短住时插入半天。",
    "org": "南昌市博物馆",
    "place": "馆内三楼会议室（当期）",
    "age": "8–11 岁和 12–15 岁分开活动。",
    "detail": "当期每场 9:30–11:30，限 20 人，需提前预约。通过故事和合作任务分组探索。公告要求参与者跟随引导、遵守分组安排。",
    "tip": "在公众号搜“寻迹豫章”或“暑期活动”，先问能否用护照预约。普通组没有个别支持说明。",
    "ask": "请问古韵文物组今年暑期还开吗？可以只报一场吗？未在本地上学的孩子怎么预约和分组？",
    "official": "南昌市博物馆",
    "sources": [
      [
        "ncb",
        "南昌市博物馆 · 分组与公众号报名"
      ]
    ],
    "group": "play",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "changsha",
    "name": "长沙非遗小小讲解员",
    "kind": "非遗与表达",
    "city": "长沙",
    "area": "非遗馆",
    "icon": "leaves",
    "color": "green",
    "state": "往期选拔",
    "time": "2026 年暑假",
    "tags": [
      "arts",
      "ten",
      "age"
    ],
    "brief": "先培训，再做志愿讲解、研学和短视频展示。往期面向全市选拔，先问能否短期体验。",
    "org": "长沙非物质文化遗产馆及各分馆",
    "place": "长沙非遗馆和分馆，按当期确认",
    "age": "当期面向全市 8–15 岁青少年招募选拔。",
    "detail": "有系统培训和面向观众的讲解任务。若在长沙只停留几天，可优先问同期的手作体验和单次活动。",
    "tip": "下方为 2020 年团队预约电话，只适合作转询线索。需核对现有联系方式和外地学生资格。",
    "ask": "请问短住学生能报名非遗星推官吗？如需长期志愿服务，有可以和本地孩子一起做的单次手作课吗？",
    "phones": [
      [
        "往期咨询 · 2020 年",
        "0731-84111906"
      ]
    ],
    "sources": [
      [
        "csf",
        "新湖南 · 2026 年长沙非遗暑期活动"
      ],
      [
        "cscon2",
        "红网 · 2020 年团队预约电话"
      ]
    ],
    "group": "play",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "leh",
    "name": "佛山霍利斯 STEAM 营",
    "kind": "校园探索",
    "city": "佛山",
    "area": "禅城区",
    "icon": "shapes",
    "color": "violet",
    "state": "往期走读",
    "time": "2026 年 8 月（首期中英文页面分别写 4 日和 3 日开始，请向学校确认）",
    "tags": [
      "day",
      "ten",
      "age",
      "multi",
      "language",
      "stem",
      "arts",
      "sport"
    ],
    "group": "play",
    "brief": "校内外学生均可参加，日间有科学、编程、艺术和体育。课程也列了英语，能否只选活动待问。",
    "org": "佛山市霍利斯外籍人员子女学校（LEH Foshan）",
    "place": "佛山禅城区景平路 26 号",
    "age": "当期 5–14 岁，分 5–6、7–10 和 11–14 岁三组。",
    "detail": "当期走读时间 9:00–17:00，住宿可选。中英文官网介绍中，STEAM 有动手课题，语言类包括英语、写作、戏剧与演讲。未见仅面向中国籍学生的说明，也未核实个人选课权限、特需陪伴或学籍要求。",
    "tip": "问清能否全选 STEM、动手创作和团队游戏，外校学生与本地在校生如何混组。确认校车或接送再安排从广州出发。",
    "ask": "请问校外生能否按周走读，只选科学、编程、艺术与团队活动？会单独开英语学习课吗，能否换成数学或项目课？",
    "email": "admissions@leh-foshan.cn",
    "phones": [
      [
        "校方咨询",
        "0757-66881881"
      ]
    ],
    "english": true,
    "language": "含语言课程 · 可否选修待核",
    "sources": [
      [
        "lehcn",
        "佛山霍利斯 · 年龄分组与走读时间"
      ],
      [
        "leh",
        "LEH Foshan · English course list"
      ]
    ],
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "cis",
    "name": "CIS 小学综合营",
    "kind": "校园探索",
    "city": "佛山",
    "area": "校内营",
    "icon": "book",
    "color": "violet",
    "state": "往期活动",
    "time": "2026 年 7 月 13–24 日或 7 月 27 日至 8 月 7 日",
    "tags": [
      "team",
      "multi",
      "stem",
      "arts",
      "sport",
      "language"
    ],
    "brief": "小学部列有英语、探究、艺术和运动。连续两周分年级活动，英语占多少时间、能否替换需先问。",
    "org": "CIS 佛山校方",
    "place": "佛山校内小学营，校区和接送点待核",
    "age": "当期学前班至五年级。按就读年级还是即将升入的年级需确认。",
    "detail": "2026 年小学项目采用英语、探究学习和跨学科活动。标价 8,800 元，早鸟价 6,800 元。同页还有赴加拿大营，选择“校内营｜小学夏令营”。",
    "tip": "先用学校招生邮箱询问美方学校年级对应、短住校外生和日常中文互动机会。",
    "ask": "请问校内小学营有独立英语课吗？可否换数学或 STEAM？能否按周走读，与本地孩子组队？",
    "email": "admissions@cisfoshan.com",
    "phones": [
      [
        "校方咨询",
        "0757-26392023"
      ]
    ],
    "sources": [
      [
        "fs",
        "CIS 佛山 · 小学夏令营招生页"
      ]
    ],
    "language": "含英语 · 课时待问",
    "group": "play",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "bsg",
    "name": "广州英国学校主题日营",
    "kind": "综合日营",
    "city": "广州",
    "area": "白云区",
    "icon": "kite",
    "color": "blue",
    "state": "往期活动",
    "time": "2026 年 6 月 22 日至 7 月 3 日",
    "tags": [
      "team",
      "ten",
      "multi",
      "arts",
      "stem",
      "sport",
      "language",
      "day"
    ],
    "brief": "有英语口语、写作和故事课，也有科学探索和团队游戏。往期可走读，暂未见只参加下午的选项。",
    "org": "The British School of Guangzhou（BSG）",
    "place": "白云区同和路 983-3 号（校方联系地址，营址另确认）",
    "age": "当期 3–12 岁，按 EY、KS1、KS2 分组。",
    "detail": "往期工作日 9:00–15:00，由学校老师带领。英语游戏、戏剧、STEAM、团队运动和主题日。2026 年一周 4,800 元、两周 8,600 元，含午餐。校车与可选出行另计。",
    "tip": "英文营务邮箱可询问课表。往期日期偏早，先看能否跳过语言课，再核对出行日期。",
    "ask": "能否以走读形式单独参加下午的团队挑战、编程与戏剧，跳过英语与写作课？",
    "email": "sarah.jian@bsg.org.cn",
    "phones": [
      [
        "学校总机",
        "020-87094788"
      ]
    ],
    "english": true,
    "sources": [
      [
        "bsg",
        "BSG · 英文课程表及营务邮箱"
      ],
      [
        "bsco",
        "BSG · 学校地址及电话"
      ]
    ],
    "language": "英语活动较多",
    "group": "play",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "rangers",
    "name": "SoccerRangers 足球周营",
    "kind": "团队运动",
    "city": "深圳",
    "area": "场地待确认",
    "icon": "ball",
    "color": "green",
    "state": "可咨询，名额待询",
    "time": "2027 年 7 月 12、19、26 日及 8 月 2 日起",
    "tags": [
      "team",
      "ten",
      "age",
      "multi",
      "sport",
      "dates",
      "day"
    ],
    "brief": "每周五天，可半日参加。按年龄和经验分组，每组最多 8 人。第三周重视团队配合。",
    "org": "SoccerRangers",
    "place": "深圳，俱乐部需逐周确认球场",
    "age": "JR 为 7–10 岁，AR 为 11 岁及以上。分组可能调整。",
    "detail": "四期主题依次为控球、盘带与射门、团队配合与比赛阅读、比赛实践。上午 9–12 时，下午 15–18 时。每场最多 24 人。分组训练未写明特需陪伴。",
    "tip": "先用微信问周次、混合分组、场地和名额。确认收费与取消政策后再定行程。",
    "ask": "请问第三周上午班是否有与本地孩子混合组队的机会？可以按个人报名吗？想确认场地和费用。",
    "wx": "CoachDanDu",
    "english": true,
    "phones": [
      [
        "俱乐部",
        "13926579791"
      ]
    ],
    "sources": [
      [
        "sr2",
        "SoccerRangers · 2027 英文周历及咨询"
      ],
      [
        "srabt",
        "俱乐部 · 微信号与电话"
      ]
    ],
    "group": "play",
    "season": "2027 已公布",
    "scheduleStatus": "announced"
  },
  {
    "id": "gzschool",
    "name": "广州学校科技特色夏令营",
    "kind": "学校推荐",
    "city": "广州",
    "area": "市教育局",
    "icon": "shapes",
    "color": "amber",
    "state": "学籍受限",
    "time": "2026 年招募条件",
    "tags": [
      "stem"
    ],
    "brief": "主要招收有广州学籍的中小学生。海外家庭先核实推荐资格，暂不列为可直接报名的活动。",
    "org": "广州市教育局",
    "place": "广州，各营地不同",
    "age": "按营别和学段选拔，主要面向广州市学籍学生。",
    "detail": "需经过推荐与资格审核。往期入营后限制请假，特殊情况离营视为退营，留意是否能全程参加。",
    "tip": "只在新通知明确有外校、海外或个人报名通道后，才值得投入申请时间。",
    "ask": "请问有没有面向在海外就读、没有广州学籍学生的独立名额或开放日？",
    "sources": [
      [
        "sc",
        "广州市教育局 · 招募对象与流程"
      ]
    ],
    "group": "play",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "hands",
    "group": "care",
    "name": "扬爱 · 社区购物生活技能班",
    "kind": "生活实践",
    "city": "广州",
    "area": "越秀区",
    "icon": "heart",
    "color": "coral",
    "state": "4 月课程回顾",
    "time": "2026 年 4 月社区购物班，2027 年暑期安排待询",
    "tags": [
      "pair",
      "assistant"
    ],
    "brief": "在模拟商店里，两人轮流扮演顾客和售货员，练习看清单、问价格和付款。另一期曾有一对一助教。",
    "org": "广州市扬爱特殊孩子家长俱乐部",
    "place": "越秀区「护苗成长」项目，具体上课地点需询问",
    "age": "2026 年项目面向 8 岁以上儿童，具体分组、年龄上限和暑期名额待询。",
    "detail": "2026 年 4 月回顾记录了两人一组的购物练习。另一期生活技能班的回顾提到助教一对一协助，但未标年份。请单独确认新一期的师生比、固定助教、家长陪同和提前离场安排。",
    "tip": "扬爱往期暑期活动限会员，先用官方工作微信问是否有青少年小组，短住家庭能否自费体验，能否让家长同场。",
    "ask": "请问是否有面向青少年的生活技能体验班，可以从 30 分钟的模拟购物开始，由固定助教一对一协助吗？",
    "enAsk": "Is there a version of the daily living skills class for teenagers with a dedicated assistant for a short trial?",
    "wx": "13527721311",
    "wxLabel": "扬爱工作微信（手机同号）",
    "email": "parentclub@yangai.org",
    "phones": [
      [
        "扬爱办公电话",
        "020-83319795"
      ]
    ],
    "sources": [
      [
        "gzyshop26",
        "扬爱 · 2026 年 4 月社区购物主题班"
      ],
      [
        "gzyjx",
        "扬爱 · 另一期一对一助教记录（未标年份）"
      ],
      [
        "gzy",
        "扬爱 · 微信、会员与暑期报名办法"
      ]
    ],
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "twinkle",
    "name": "Twinkle 亮晶晶",
    "kind": "社区支持",
    "city": "广州",
    "area": "白云区",
    "icon": "spark",
    "color": "amber",
    "state": "旧址待核",
    "time": "2021 年名录 · 2023 年报道",
    "tags": [],
    "brief": "名录列有孤独症谱系儿童服务。先核实是否仍在云景花园，再问青少年短期体验。",
    "place": "云景花园工商区云丰大厦东区一楼 101（2021 年旧址）",
    "org": "Twinkle 亮晶晶社区教育支持中心",
    "age": "未查到接收年龄。请先确认是否接收 13 岁。",
    "detail": "广州扬爱在 2021 年的白云区名录中列出这家中心。2023 年另有广州 Twinkle 亮晶晶教育中心与扬爱合办社区活动的报道。两份资料都无法确认目前的运营状态、地址及课程。",
    "tip": "先向扬爱核实中心的现名、地址和联系电话。若能联系上，再问能否由同一位老师带一次约 30 分钟的运动或兴趣活动。",
    "ask": "请问 Twinkle 亮晶晶社区教育支持中心目前是否仍在云景花园？可以提供最新对外联系方式和青少年课程安排吗？",
    "phones": [
      [
        "扬爱家长俱乐部",
        "020-83319795"
      ]
    ],
    "email": "parentclub@yangai.org",
    "sources": [
      [
        "ll23",
        "广州扬爱 · 2021 年白云区机构名录"
      ],
      [
        "tb",
        "羊城派 · 2023 年社区活动报道"
      ],
      [
        "fm",
        "广州扬爱 · 2026 年联系方式"
      ],
      [
        "yac",
        "广州扬爱 · 工作微信及会员条件"
      ]
    ],
    "wx": "13527721311",
    "wxLabel": "扬爱工作微信 · 用于转询",
    "group": "care",
    "season": "参考往届（2021、2023 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "kdl",
    "name": "广州体育学院融合跑",
    "kind": "运动体验",
    "city": "广州",
    "area": "天河区",
    "icon": "run",
    "color": "green",
    "state": "往期活动",
    "time": "2026 年 3 月 28–29 日",
    "tags": [
      "pair",
      "sport",
      "family"
    ],
    "brief": "特教、运动康复等专业学生全程一对一陪伴特奥运动员。另有运动游戏和感统体验。",
    "place": "广州体育学院西区田径场周边",
    "org": "广州体育学院承办，广州市越秀区阳光心智障碍者服务协会协办",
    "age": "未列出年龄范围。需确认特奥运动员组资格及家庭参加方式。",
    "detail": "当期校园跑约 3 公里，设融合组和特奥运动员组。校方明确记录了志愿者对特奥运动员的全程一对一陪伴。其他组的安排、赛前等候和游戏环节是否有同样支持，均需另问。",
    "tip": "通过学校活动报道中的承办、协办单位了解下一场。先问可否只参加运动游戏、走一小段或提前结束。志愿陪跑和专业私教承担的工作不同。",
    "ask": "请问暑期有没有校外家庭可参加的运动游戏或融合跑？能只体验一个环节吗？融合组能否安排同一名志愿者全程陪伴？",
    "sources": [
      [
        "ar0",
        "广州体育学院 · 2026 KDL 校园联跑"
      ]
    ],
    "group": "care",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "rah",
    "name": "融爱之家亲子行",
    "kind": "自然探索",
    "city": "广州",
    "area": "越秀区机构",
    "icon": "leaves",
    "color": "violet",
    "state": "往期活动",
    "time": "2026 年 4 月报道 · 2025 年 7 月运动会",
    "tags": [
      "family",
      "sport"
    ],
    "brief": "曾有 10 组家庭与指导老师结对探索自然，另办过暑期亲子运动会。可先问短场次。",
    "org": "广州市越秀区融爱之家特殊儿童服务中心",
    "place": "广州，下一期集合地点待公布",
    "age": "有青少年参加。未见逐岁年龄条件或海外家庭申请细则。",
    "detail": "亲子行约 3 小时，孩子与家长一起参与。机构也曾在 7 月举办面向特需家庭的运动会。报道提到老师结对，但没有承诺每位孩子都有一名固定人员全程陪同。",
    "tip": "先问能不能参加其中一项游戏，家长能否一直在旁边，需要安静休息时能否离开再回来。",
    "ask": "请问暑期会安排亲子运动会或自然探索吗？是否有时长较短、可以中途休息的单项体验？每位指导老师带几个家庭？",
    "phones": [
      [
        "中心咨询",
        "18520096280"
      ]
    ],
    "sources": [
      [
        "rar0",
        "融爱之家 · 乐融成长亲子行"
      ],
      [
        "rar5",
        "融爱之家 · 暑期亲子运动会"
      ],
      [
        "rong",
        "融爱之家 · 官方联系入口"
      ]
    ],
    "email": "rongaihome@163.com",
    "group": "care",
    "season": "参考往届（2025、2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "yangai",
    "name": "扬爱暑期活动",
    "kind": "家庭支持",
    "city": "广州",
    "area": "越秀区机构",
    "icon": "heart",
    "color": "coral",
    "state": "会员活动",
    "time": "2026 年暑期预告",
    "tags": [],
    "brief": "有社交活动和家长支持。上期仅限会员，可用工作微信先问短住家庭能否加入。",
    "org": "广州市扬爱特殊孩子家长俱乐部",
    "place": "市内各活动分开安排，先问具体场地",
    "age": "按活动划分，逐项确认青少年名额。",
    "detail": "2026 年通过广州扬爱会员小程序接受报名，预告涵盖社交、生活与职业训练等。部分活动收费。公告中工作时间为北京时间工作日 9:30–17:30。",
    "tip": "可同时问会员申请、家长群和短时体验。不方便打国内电话时，优先发微信。",
    "ask": "请问暑期短住家庭能申请会员吗？有允许家长在场的青少年社交活动、运动游戏或固定老师带的短时课程吗？",
    "wx": "13527721311",
    "mini": "广州扬爱会员",
    "phones": [
      [
        "工作手机",
        "13527721311"
      ],
      [
        "俱乐部",
        "020-83319795"
      ]
    ],
    "email": "parentclub@yangai.org",
    "sources": [
      [
        "yac",
        "广州扬爱 · 2026 暑期预告及微信"
      ],
      [
        "fm",
        "广州扬爱 · 机构联系方式"
      ]
    ],
    "group": "care",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "angel",
    "name": "天河区小天使",
    "kind": "机构支持",
    "city": "广州",
    "area": "天河区",
    "icon": "heart",
    "color": "blue",
    "state": "机构名录，不是营期",
    "time": "2025–2027 年定点机构名单",
    "tags": [
      "age"
    ],
    "brief": "服务年龄明确为 0–14 岁。可问暑期短期自费项目、单次评估和固定老师的安排。",
    "org": "广州市天河区小天使康复训练中心",
    "place": "天河区粤垦路 623 号 201 房",
    "age": "名录列出 0–14 岁孤独症谱系儿童，覆盖 13 岁。",
    "detail": "市教育局发布的资源手册列明了服务对象及联系方式。服务名录只能用来寻找机构，无法据此确认有暑期班、运动课、短期名额或补贴资格。",
    "tip": "从美国致电可直接找徐小姐。先问无本地户籍、学籍或残疾证的孩子能否短期自费参加，是否需提前评估。",
    "ask": "请问中心是否接受暑期短住家庭自费参加？有适合青少年的一对一运动或兴趣活动吗？初次评估需要预约多久？",
    "phones": [
      [
        "中心座机",
        "020-87295363"
      ]
    ],
    "sources": [
      [
        "xts",
        "广州市教育局 · 资源手册（印刷页码 21）",
        {
          "path": "/attachment/7/7997/7997213/10753408.pdf",
          "publisher": "广州市教育局网站",
          "notice": "原 PDF 地址已失效，请向发布机构查询。"
        }
      ]
    ],
    "group": "care",
    "season": "参考往届（2025–2027 年名录）",
    "scheduleStatus": "reference"
  },
  {
    "id": "walk",
    "name": "星河漫步公益徒步",
    "kind": "亲子徒步",
    "city": "广州",
    "area": "黄埔区",
    "icon": "mountain",
    "color": "green",
    "state": "往期活动",
    "time": "2026 年 4 月 18 日",
    "tags": [
      "pair",
      "family",
      "sport"
    ],
    "brief": "志愿者与心智障碍儿童家庭一对一结对。家长一起走，可先问是否有短路线。",
    "org": "长岭街“双百工程”社工站等单位",
    "place": "黄埔区长岭街道水声水库旁",
    "age": "未公布确切年龄及跨街道报名条件。",
    "detail": "第三届活动以家庭为单位配对志愿者。家长可同行，志愿者陪伴一户家庭。报道未说明是否能专人照看孩子，也没有公布暑期场次。",
    "tip": "下方是街道办公开电话，可请工作人员转介社工站。先确认服务地域、集合人数、路线和提前离开的位置。",
    "ask": "请问长岭街社工站近期还有星河漫步或类似的亲子结对活动吗？跨区家庭能参加吗？可以走短程后单独离队吗？",
    "phones": [
      [
        "长岭街道办 · 转介",
        "020-31602671"
      ]
    ],
    "sources": [
      [
        "pju",
        "黄埔区政府 · 第三届星河漫步"
      ]
    ],
    "group": "care",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "reading",
    "name": "融爱之家伴读小组",
    "kind": "阅读与游戏",
    "city": "广州",
    "area": "场地待确认",
    "icon": "book",
    "color": "coral",
    "state": "往期活动",
    "time": "2026 年 8 月 29 日",
    "tags": [],
    "brief": "一名特需儿童、一名同伴和一名志愿者共读绘本、一起游戏。家庭需另询报名入口。",
    "org": "融爱之家、广州市红十字心理救援队",
    "place": "广州，先与机构确认下期场馆",
    "age": "暂未查到青少年分组，先了解同伴年龄与读物。",
    "detail": "公开页面写明 1＋1＋1 伴读形式。这个页面用于招募志愿者，家庭报名应向融爱之家询问。三人结组也可能与其他小组共处一个空间。",
    "tip": "询问是否有适合青少年的漫画、科普读物或桌游，能否保持固定同伴并在较安静的区域参加。",
    "ask": "请问伴读活动面向家庭的报名入口在哪里？有青少年组吗？同一场会有多少组，能否单独坐在安静区域？",
    "phones": [
      [
        "融爱之家",
        "18520096280"
      ]
    ],
    "sources": [
      [
        "gc",
        "中国红十字志愿者 · 伴读活动说明"
      ],
      [
        "rong",
        "融爱之家 · 咨询电话"
      ]
    ],
    "email": "rongaihome@163.com",
    "group": "care",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "rainbow",
    "name": "少年宫「雨后彩虹」",
    "kind": "融合艺术",
    "city": "广州",
    "area": "广州市少年宫",
    "icon": "music",
    "color": "violet",
    "state": "往期活动",
    "time": "2025 年暑期 · 2026 年另有学期班",
    "tags": [],
    "brief": "2025 年暑期有 141 个免费学位，全年课程含音乐、美术与社交。需咨询特需学位。",
    "org": "广州市少年宫融合教育部",
    "place": "广州，具体校区按课程确认",
    "age": "不同班别条件各异，需按当期特需学生招生表核对。",
    "detail": "以往项目有专门面向特殊少年儿童的免费培训。部分融合班也招普通学员，报名类别不同，普通学员入口不能证明特需学位开放。",
    "tip": "请融合教育部指明特需学员入口，问清是否须本地证件、能否短期插班和陪读，以及教室人数。",
    "ask": "请问雨后彩虹暑期特需学位的报名入口和时间是什么？有音乐、美术或其他短期兴趣课吗？",
    "phones": [
      [
        "融合教育部",
        "020-37857455"
      ]
    ],
    "sources": [
      [
        "rhou",
        "广州市少年宫 · 免费培训项目报告"
      ],
      [
        "ta",
        "广州市少年宫 · 学期班招生类别"
      ]
    ],
    "group": "care",
    "season": "参考往届（2025 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "siblings",
    "name": "扬爱手足家庭营",
    "kind": "家庭住宿营",
    "city": "惠州",
    "area": "广州集合",
    "icon": "tent",
    "color": "amber",
    "state": "封闭营期",
    "time": "2026 年 8 月 21–23 日",
    "tags": [],
    "brief": "三天两夜分组活动，往期不接受中途退出。需要家长随时陪伴的家庭应先问清安排。",
    "org": "广州市扬爱特殊孩子家长俱乐部",
    "place": "广州集合，惠州市护苗培智学校",
    "age": "当期 6–18 岁指家庭中非特需的手足。特需孩子的资格另询。",
    "detail": "当期招 10 户，费用每户 1,500 元。家长、特需孩子和手足分成三组，家长到场不代表始终和孩子在一起。需核实会员要求、住宿、自理和照护条件。",
    "tip": "对不能分组或需要随时离场的孩子，优先询问扬爱的半日活动。未经确认，先别安排全封闭行程。",
    "ask": "请问有走读或半日的家庭活动吗？如果参加家庭营，是否可以全程同组，随时休息并提前离营？",
    "phones": [
      [
        "扬爱家长俱乐部",
        "020-83319795"
      ]
    ],
    "email": "parentclub@yangai.org",
    "sources": [
      [
        "fm",
        "广州扬爱 · 2026 年手足家庭营简章"
      ],
      [
        "yac",
        "广州扬爱 · 微信及报名平台"
      ]
    ],
    "wx": "13527721311",
    "group": "care",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "station",
    "name": "新桥「星星驿站」",
    "kind": "日间照料",
    "city": "深圳",
    "area": "宝安区",
    "icon": "heart",
    "color": "blue",
    "state": "辖区优先",
    "time": "2025 年 9 月启用报道",
    "tags": [],
    "brief": "设有休息区和音乐、感统活动空间。优先服务辖区内缺少看护条件的家庭。",
    "org": "宝安区新桥街道，依托金娃娃儿童关爱中心",
    "place": "深圳市宝安区新桥街道",
    "age": "报道未明确年龄范围，外地短住家庭能否申请待核实。",
    "detail": "启用时提供工作日日间托管、集体课程与户内外活动。报道中的 13 是首批接收人数。年龄限制、现有名额和临时托管政策应另行确认。",
    "tip": "若在宝安短住，先询新桥街道或区残联的居住要求、筛选流程和短期活动安排。",
    "ask": "请问非辖区短住家庭能否预约参观或参加一次亲子活动？是否可以自费申请短时照料？",
    "sources": [
      [
        "ss1",
        "深圳市政府 · 新桥街道启用报道"
      ]
    ],
    "group": "care",
    "season": "参考往届（2025 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "hunan",
    "name": "长沙理工暑期运动实践",
    "kind": "运动游戏",
    "city": "长沙",
    "area": "天心区",
    "icon": "run",
    "color": "green",
    "state": "往期活动",
    "time": "2024 年 7 月 · 为期两周",
    "tags": [
      "family",
      "sport"
    ],
    "brief": "研究生团队在昊天启智开展分组运动游戏和亲子运动会。中心外的孩子需先问资格。",
    "org": "长沙理工大学体育学院实践团、昊天启智能潜能发展中心",
    "place": "长沙市天心区",
    "age": "无公开年龄区间，待核实是否接收青少年。",
    "detail": "往期有针对孤独症儿童的体育实践和亲子运动环节。学校报道记录的是团队进入中心开展活动的过程，未发现面向社会的暑期个人报名表。",
    "tip": "先向中心问是否有暑期短期学员名额，再问实践团活动能否拆成短场，家长可否陪同。",
    "ask": "请问暑期运动实践是否继续？除中心现有学员外，短住家庭能参加亲子运动会或单次活动吗？",
    "sources": [
      [
        "hzc",
        "长沙理工大学 · 暑期实践安排"
      ],
      [
        "hhx",
        "长沙理工大学 · 亲子活动回顾"
      ]
    ],
    "group": "care",
    "season": "参考往届（2024 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "jiangxi",
    "name": "江西师大「星运相伴」",
    "kind": "球类运动",
    "city": "南昌",
    "area": "江西师范大学",
    "icon": "ball",
    "color": "coral",
    "state": "往期活动",
    "time": "截至 2021 年 12 月已有六期",
    "tags": [
      "sport"
    ],
    "brief": "有羽毛球、篮球和体育游戏的实践记录。曾有连续 12 周的课程，先问短期体验。",
    "org": "江西师范大学、江西省残联及相关协会",
    "place": "江西师范大学项目，下一期场地需另询",
    "age": "未核实当前开放年龄及校外个人资格。",
    "detail": "往期由研究生和志愿者参与，羽毛球案例包含热身、技能练习和放松环节。12 周是报道中的一个案例，无法据此确认新一季安排。",
    "tip": "可向江西师大体育学院或省精协询问目前运行情况、分组、固定陪练、短期体验和家长旁观条件。",
    "ask": "请问星运相伴还开展青少年球类活动吗？能安排一次短时的羽毛球体验和固定的陪练老师吗？",
    "sources": [
      [
        "jxta",
        "国家体育总局 · 项目回顾"
      ]
    ],
    "group": "care",
    "season": "参考往届（2021 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "today",
    "name": "今日深圳 · 青春飞扬",
    "kind": "科技与城市",
    "city": "深圳",
    "area": "含周边",
    "icon": "kite",
    "color": "coral",
    "state": "定向组团",
    "time": "2024、2026 年活动报道",
    "tags": [
      "multi",
      "stem",
      "arts"
    ],
    "brief": "有低龄营员先例。曾有海外孩子一起走访科技与文化场馆，关键是找到美国组团方。",
    "org": "深圳市侨办、市侨联等，承办单位随期次变化",
    "place": "深圳，部分往期含潮汕",
    "age": "2024 年参加者 6–16 岁。这是当期实际年龄，不能直接当作招生范围。",
    "detail": "2024 年参加者多为深圳和潮籍侨团侨领后代。2026 年有 APEC 主题营。没有查到面向美国普通家庭的 2027 公开入口。",
    "tip": "先向本地中文学校或深圳、潮属侨团核对当年美国推荐单位。问是否限籍贯、非会员能否参加及深圳本地集合。",
    "ask": "请问 2027 年有小学年龄的海外交流团吗？美国东北部由哪家机构推荐？家长能否在深圳送到集合点？",
    "sources": [
      [
        "has",
        "深圳市委统战部 · 2024 年年龄及来源"
      ],
      [
        "szx",
        "深圳市政府 · 2026 年主题营"
      ]
    ],
    "group": "exchange",
    "season": "参考往届（2024、2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "yes",
    "name": "YES 美方项目检索",
    "kind": "申请入口",
    "city": "全国",
    "area": "中美交流",
    "icon": "book",
    "color": "blue",
    "state": "项目平台",
    "time": "2026 年 9 月新倡议 · 按项目核实",
    "tags": [],
    "brief": "先在 YouthLink 看年龄、学段与美国资格，再问承办方。五年十万人是交流倡议，具体营各自招生。",
    "org": "中国教育国际交流协会",
    "place": "中国各地 · 线上查询",
    "age": "每个项目单独设定。年龄、学段、国籍及是否接受个人申请均须核实。",
    "detail": "在 Programs 选项目，先看 Admission，再看 Contact、Fees、Financial Aids。官网有项目记录不代表个人报名已经开放，也不代表免费。",
    "tip": "向项目组问有无小学年龄的走读项目和美国合作机构。每次核对今年的申请截止时间、提交方和可否在中国自行集合。",
    "ask": "能否推荐广州、深圳、湖南或江西接受美国小学生的 2027 短期交流？有哪些项目允许家庭直报、国内集合或亲子参加？",
    "email": "YES@ceaie.edu.cn",
    "english": true,
    "sources": [
      [
        "yindex",
        "YES · 英文项目库"
      ],
      [
        "chen",
        "中国教育国际交流协会 · 联系方式"
      ],
      [
        "moc",
        "教育部 · 五年十万人倡议"
      ]
    ],
    "group": "exchange",
    "season": "参考往届（2026 年渠道）",
    "scheduleStatus": "reference"
  },
  {
    "id": "hx",
    "name": "华夏中文学校 · 中山营",
    "kind": "美国组团",
    "city": "中山",
    "area": "新泽西渠道",
    "icon": "racket",
    "color": "green",
    "state": "往期组团",
    "time": "2026 年 6 月 28 日开营",
    "tags": [
      "sport",
      "multi"
    ],
    "brief": "49 名美国华裔青少年参加过乒乓球、科技和岭南文化活动。可向分校问低龄团与家长同行政策。",
    "org": "华夏中文学校 · 寻根之旅",
    "place": "美国学校联络，广东中山参营",
    "age": "纽约总领馆 2018 年常规寻根营指引为 12–18 岁。新一期以组团通知为准。",
    "detail": "寻根营通常由海外机构组团。先联系分校和总校公共邮箱，问非在校生、独立住宿、个人照护和集合。13 岁即使年龄过关，也不能推断有足够陪伴。",
    "tip": "总校邮箱负责转询。10 岁可问是否另有短期日营或低龄组。",
    "ask": "请问有适合小学高年级的国内综合日营或交流团吗？中山营是否允许家长随行、短时参加或安排专人支持？",
    "email": "pr@hxcs.org",
    "sources": [
      [
        "hx",
        "华夏总校 · 联系及分校目录"
      ],
      [
        "hy",
        "华夏中文学校 · 微信公众号栏目"
      ],
      [
        "hyy",
        "华夏中文学校 · 2026 中山团"
      ],
      [
        "usa",
        "驻纽约总领馆 · 往期常规寻根营问答"
      ],
      [
        "nyh",
        "华夏中文学校 · 官网微信公众号文章汇总"
      ]
    ],
    "group": "exchange",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "sztu",
    "name": "深技大「相约深圳」",
    "kind": "大学研学",
    "city": "深圳",
    "area": "坪山区",
    "icon": "robot",
    "color": "violet",
    "state": "往期 13 岁起",
    "time": "2025 年 YES 项目",
    "tags": [
      "age",
      "multi",
      "stem"
    ],
    "brief": "往期最低 13 岁，从初中阶段起，需配合团队安排。10 岁低于门槛，个别支持仍待问。",
    "org": "深圳技术大学、全美华裔青少年协会等",
    "place": "深圳技术大学及市内研学点",
    "age": "YES 2025 招生页列 13–45 岁，面向美国，学段自初中起。",
    "detail": "学校报道有美国初高中生及大学师生参加，内容含科技、传统文化与同伴交流。未发现固定老师全程一对一或可只参加部分活动的承诺。",
    "tip": "先向美方 CAYA 营务问是否招收其他州家庭，再问校方。项目页邮箱跳转与展示文字不一致，以下使用与校方通讯录相符的地址。",
    "ask": "2027 年会有小学组吗？初中组是否允许家长全程同行、只参加白天活动并视情况休息或提前离开？",
    "email": "dongyuanyuan@sztu.edu.cn",
    "phones": [
      [
        "国际合作与交流部",
        "0755-23256058"
      ]
    ],
    "english": true,
    "sources": [
      [
        "youth",
        "YES · 2025 Admission 与 Contact"
      ],
      [
        "szt",
        "深技大 · 2025 研学回顾"
      ],
      [
        "sztc",
        "校方 · 国际合作与交流部联系表"
      ],
      [
        "caen",
        "美方 CAYA · 营务联系"
      ]
    ],
    "group": "exchange",
    "season": "参考往届（2025 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "sust",
    "name": "南科大体育文化交流营",
    "kind": "大学交流",
    "city": "深圳",
    "area": "南山区",
    "icon": "waves",
    "color": "blue",
    "state": "往期 14 岁起",
    "time": "2025 年 6 月 30 日至 7 月 4 日",
    "tags": [
      "multi",
      "sport"
    ],
    "brief": "往期只收 14–18 岁美国青少年，未成年人须有监护人全程陪同。先等低龄组或新规则。",
    "org": "南方科技大学 · YES 项目",
    "place": "深圳南方科技大学",
    "age": "2025 年要求 14–18 岁，两种目标年龄均未达标。",
    "detail": "五天十人，游泳、运动体验与文化交流相结合。英语授课，需基础游泳能力、团队配合及健康证明。当期无资助，费用待定。",
    "tip": "让校方明确有无低龄组或家庭半日活动。家长全程在场并不能取消年龄要求。",
    "ask": "请问 2027 年有面向小学至初中低年级的科技、运动与文化综合营或半日体验吗？可否走读或在深圳集合？",
    "email": "zhuq3@sustech.edu.cn",
    "english": true,
    "sources": [
      [
        "sust",
        "南科大 · 2025 年英文项目简章"
      ]
    ],
    "group": "exchange",
    "season": "参考往届（2025 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "jball",
    "name": "九江中美匹克球交流",
    "kind": "匹克球交流",
    "city": "九江",
    "area": "庐山西海",
    "icon": "racket",
    "color": "green",
    "state": "代表团活动",
    "time": "2026 年 12 月 1 日",
    "tags": [
      "sport"
    ],
    "brief": "有中美友谊赛和植树互动。美方由马里兰学区高中生组成，暂无新泽西小学生个人报名证据。",
    "org": "九江学院参与，美国 MCPS 学区代表团",
    "place": "江西九江庐山西海",
    "age": "该美国代表团来自 20 所高中。未见 10 岁或 13 岁散客通道。",
    "detail": "校际交流有组团来源限制。对小学阶段更实用的选择是广州亲子体验，或等待小学、初中组的混合双打日。",
    "tip": "美国端关注自己所在学校和青少年体育协会是否另有组团。不要把往届团的新闻当成公开报名页。",
    "ask": "有接收外州小学生的匹克球交流日或低龄亲子双打项目吗？可以在当地集合参加吗？",
    "english": true,
    "sources": [
      [
        "jpj",
        "九江学院 · 活动记录"
      ],
      [
        "pmcps",
        "美国 MCPS · 代表团构成"
      ]
    ],
    "group": "exchange",
    "season": "参考往届（2026 年）",
    "scheduleStatus": "reference"
  },
  {
    "id": "caya",
    "name": "全美华裔青少年协会",
    "kind": "美国组团",
    "city": "美国",
    "area": "CAYA",
    "icon": "book",
    "color": "amber",
    "state": "营务入口",
    "time": "英文联系页 · 2025 年有深圳合作记录",
    "tags": [],
    "brief": "与深技大有实际合作记录。可用英文问 2027 年广东低龄团、跨州报名和境内集合。",
    "org": "CAYA · 海外华裔青少年营务",
    "place": "美国端咨询",
    "age": "按具体营期和主办方执行，协会联系页未给出统一门槛。",
    "detail": "英文 Get Involved 页面列有海外营务负责人 Mandy Mai。先问是否需要会员或学校推荐，以及在中国集合的日期。",
    "tip": "邮件注明想了解中国境内线下营。若往期年龄偏大，请对方推荐小学组或家庭体验。",
    "ask": "请问 2027 年是否有面向新泽西家庭的中国南方低龄交流团或亲子活动？可以在国内自行集合吗？",
    "email": "hello@cayaus.org",
    "english": true,
    "sources": [
      [
        "caen",
        "CAYA · 营务负责人"
      ],
      [
        "szt",
        "深技大 · 中美合作记录"
      ]
    ],
    "group": "exchange",
    "season": "参考往届（2025 年合作）",
    "scheduleStatus": "reference"
  },
  {
    "id": "north",
    "name": "北美华人华裔寻根协会",
    "kind": "美国组团",
    "city": "美国",
    "area": "纽约",
    "icon": "leaves",
    "color": "green",
    "state": "渠道备查",
    "time": "2026 年招募记录，2027 年项目待公布",
    "tags": [],
    "brief": "纽约的多营种信息入口。部分活动从 12 或 13 岁起，需逐营核实，不能视为低龄组。",
    "org": "Xungen Association of Chinese-Americans, Inc.",
    "place": "纽约 · 海外联系",
    "age": "各营不同，具体身份、学段和住宿条件需另核实。",
    "detail": "可通过美方协会了解当季去向、年龄、当地集合与陪同政策。机构网页和官方招生简章须核对，地域及名额随年调整。",
    "tip": "先索取中方承办单位和报名简章，再看证件、参与限制和服务。",
    "ask": "请问是否有广东、湖南、江西的家庭交流项目，或不要求独立住宿的青少年短期体验？",
    "email": "contact-address-omitted",
    "sources": [
      [
        "amer",
        "协会 · 营种与联系方式"
      ],
      [
        "usa",
        "驻纽约总领馆 · 组团问答"
      ],
      [
        "nyorg",
        "协会 · 早期英文年龄及自理要求，按新简章核实"
      ]
    ],
    "group": "exchange",
    "season": "参考往届（2026 年渠道）",
    "scheduleStatus": "reference"
  }
];
