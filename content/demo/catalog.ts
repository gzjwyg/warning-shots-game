export type Localized<T> = Partial<Record<string, T>> & { 'zh-CN': T };
export function localize<T>(values: Localized<T>, locale: string): T {
  return values[locale] ?? values[locale.split('-')[0]] ?? values['zh-CN'];
}
export interface Reference {
  id: string;
  kind: 'opinion' | 'official' | 'fiction';
  scenarios: string[];
  title: Localized<string>;
  author: string;
  publisher: string;
  date?: string;
  url?: string;
  note: Localized<string>;
}
const both = ['SCN-grid-down', 'SCN-frozen-payments'];
export const references: Reference[] = [
  {
    id: 'SRC-bdn-preparation',
    kind: 'opinion',
    scenarios: both,
    author: 'BDN',
    publisher: 'Future Sonder',
    date: '2026-07-25',
    title: {
      'zh-CN': 'When Is It Worth Personally Preparing for AI Disasters?',
      en: 'When Is It Worth Personally Preparing for AI Disasters?',
    },
    url: 'https://futuresonder.substack.com/p/when-is-it-worth-personally-preparing',
    note: { 'zh-CN': '作者讨论个人准备在哪些情景下值得投入，以及平时也能用到的选择。' },
  },
  {
    id: 'SRC-jefftk-biorisk',
    kind: 'opinion',
    scenarios: both,
    author: 'jefftk',
    publisher: 'LessWrong',
    date: '2026-09-03',
    title: { 'zh-CN': 'Personal Effort to Reduce Biorisk', en: 'Personal Effort to Reduce Biorisk' },
    url: 'https://www.lesswrong.com/posts/ksdewBFC5vtCDM4tx/personal-effort-to-reduce-biorisk',
    note: { 'zh-CN': '作者从个人与家庭的角度讨论韧性。这里收录原文供延伸阅读。' },
  },
  {
    id: 'SRC-ca-outages',
    kind: 'official',
    scenarios: ['SCN-grid-down'],
    author: 'Government of Canada',
    publisher: 'Canada.ca',
    title: { 'zh-CN': '加拿大政府 · 停电前的家庭准备', en: 'Power outages – Get prepared' },
    url: 'https://www.canada.ca/en/services/policing/emergencies/preparedness/get-prepared/hazards-emergencies/power-outages/how-prepare.html',
    note: { 'zh-CN': '列出停电时接收公告、备用电量与照明的考虑。适用地区为加拿大。' },
  },
  {
    id: 'SRC-ca-kit',
    kind: 'official',
    scenarios: both,
    author: 'Government of Canada',
    publisher: 'Canada.ca',
    title: { 'zh-CN': '加拿大政府 · 家庭应急包', en: 'Emergency kits' },
    url: 'https://www.canada.ca/en/services/policing/emergencies/preparedness/get-prepared/emergency-kits.html',
    note: { 'zh-CN': '可对照食品、饮水、随身电源与纸质联系资料等物品类别。适用地区为加拿大。' },
  },
  {
    id: 'SRC-demo-model',
    kind: 'fiction',
    scenarios: both,
    author: 'Warning Shots',
    publisher: '游戏制作组',
    title: { 'zh-CN': '栖河里 · 情景与模型说明', en: 'Qihe Lane scenario notes' },
    note: {
      'zh-CN':
        '栖河里、居民、停电时间线、物资点数和判定阈值均为试玩设定。每人每日 4 升水、成人每日 2,000 千卡、6 层起模拟失压，均为本局模型参数。楼宇条件不同，现实应查看本地通知。',
    },
  },
];
export interface ReadingText {
  language: string;
  title: string;
  author: string;
  blurb: string;
  sections?: { heading: string; paragraphs: string[] }[];
  sourceUrl?: string;
}
export interface ReadingEntry {
  id: string;
  medium: 'paper' | 'ebook' | 'web';
  contents: Localized<ReadingText>;
}
export const bookshelf: ReadingEntry[] = [
  {
    id: 'BOOK-stairwell-notes',
    medium: 'paper',
    contents: {
      'zh-CN': {
        language: 'zh-CN',
        title: '楼梯间的留言簿',
        author: '沈禾',
        blurb: '一本蓝线装订的小册子，封底夹着半截铅笔。',
        sections: [
          {
            heading: '夹在门缝里的纸',
            paragraphs: [
              '十四楼的门口多了一张纸。沈禾把它摊在餐桌上，纸角有一小块油渍，正好落在她家门牌号旁边。上面只有一句话：晚六点，我在一楼读公告。',
              '她本来想拍照发群里。手机亮了一下，网络图标转了半天。她找出铅笔，在门牌号旁边画了一个小圈，算是给送纸的人回了信。',
            ],
          },
          {
            heading: '一张会走路的表',
            paragraphs: [
              '到了傍晚，三楼的周老师捧着本子，一户一户问谁还没有听到公告。孩子抢着替他画圆圈。画到七楼，纸页上已经有深有浅，像一串气泡。',
              '轮到沈禾，她说自己可以记下一次更新的时间。周老师把夹在封底的铅笔抽了出来。原来这本子可以换人拿。',
            ],
          },
          {
            heading: '谁家有空位',
            paragraphs: [
              '隔天，小唐拿来一大袋面包，问大家能不能帮着分。标签纸只剩窄窄一条，沈禾先写了日期，再挨个写门牌号。等写到自己，笔尖已经秃了。',
              '她这才发现，桌上最要紧的空位从来不装东西。有人放下袋子，有人摊开本子，有人可以坐下来，把一句话说完整。',
            ],
          },
          {
            heading: '灯再亮起来',
            paragraphs: [
              '楼道灯恢复那天，没有人急着撕掉纸条。孩子在最后一个圆圈旁边画了一盏歪歪扭扭的小灯，又给灯画了一根长长的拉绳。',
              '沈禾把本子送回一楼。她在最后一页写：下回谁先看见灯亮，记得也来留一行。封底那半截铅笔，还有地方写。',
            ],
          },
        ],
      },
    },
  },
  {
    id: 'BOOK-last-broadcast',
    medium: 'ebook',
    contents: {
      'zh-CN': {
        language: 'zh-CN',
        title: '末班播音室',
        author: '林舟',
        blurb: '值夜编辑留在阅读器里的四段离线随笔。',
        sections: [
          {
            heading: '十九点整',
            paragraphs: [
              '值班室的钟慢了两分钟。林舟坐下时先在稿纸上写了日期。今天的播音单只有三栏：消息来自哪里，何时收到，下一次何时更新。',
              '有人送来一张没有落款的截图。消息写得很满，三栏却一栏也填不出来。林舟把它搁在桌角，先播已经署名的那一张。',
            ],
          },
          {
            heading: '电池盖里的名字',
            paragraphs: [
              '旧收音机的电池盖内侧刻着一个「罗」字。以前借走它的人用胶带修过天线，也有人给调节轮涂过一点白漆，夜里摸起来就知道转多少。',
              '林舟听见楼下传来自己的声音，慢了半拍。他第一次知道，念完一句之后留出的空白，刚好够听众写下一个时间。',
            ],
          },
          {
            heading: '空着的下一栏',
            paragraphs: [
              '第二天没有传来新的维修时间。林舟在稿子里删掉「很快」两个字，改写成「下一次公告在傍晚」。不知道的部分，终于有了自己的位置。',
              '他关掉屏幕，把最后一页存进阅读器。走廊里的小孩问，消息是不是越多越好。他指着那张三栏纸说，你能把最要紧的那一栏念给我吗？',
            ],
          },
          {
            heading: '下一班的灯',
            paragraphs: [
              '次日清早，接班的人把第一条公告读了两遍。第一遍给正在听的人，第二遍给那些刚刚找到纸笔的人。窗外面包店卷起了半边铁门。',
              '交班前林舟翻到阅读器扉页，补上一句：播音结束之后，总得有人把声音带回家。随后他把桌灯留给下一班，自己走进有风的早晨。',
            ],
          },
        ],
      },
    },
  },
];
export function safeWebUrl(candidate?: string) {
  if (!candidate) return undefined;
  try {
    const url = new URL(candidate);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}
