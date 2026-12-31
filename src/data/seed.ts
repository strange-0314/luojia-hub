import type { CourseItem, ExamItem, SkuItem } from '../types'

export const SEED_EXAMS: ExamItem[] = [
  {
    id: 'exam-calc',
    course: '高等数学 B1',
    date: '2027-01-06',
    credits: 5,
    note: '16套真题181题已整理',
    completed: false,
  },
  {
    id: 'exam-sixiu',
    course: '思想道德与法治',
    date: '2027-01-08',
    credits: 3,
    note: '2023版教材全6章+开卷速背',
    completed: false,
  },
  {
    id: 'exam-xigai',
    course: '习概',
    date: '2027-01-09',
    credits: 3,
    note: '27页精讲+4页速背纸',
    completed: false,
  },
  {
    id: 'exam-eng',
    course: '大学交际英语 3',
    date: '2027-01-10',
    credits: 2,
    note: '词汇+翻译+写作模板',
    completed: false,
  },
  {
    id: 'exam-mil',
    course: '军事理论与技能',
    date: '2027-01-11',
    credits: 2,
    note: '2026级 08:30-10:30，含新4军种+4兵种与2026国防动员法',
    time: '08:30-10:30',
    completed: false,
  },
  {
    id: 'exam-la',
    course: '线性代数 A',
    date: '2027-01-13',
    credits: 3,
    note: '6套近年真题已整理',
    completed: false,
  },
  {
    id: 'exam-prob',
    course: '概率论与数理统计',
    date: '2027-01-15',
    credits: 3,
    note: '7套真题83题+4处勘误',
    completed: false,
  },
  {
    id: 'exam-c',
    course: 'C 语言程序设计',
    date: '2027-01-16',
    credits: 3,
    note: '5套核心真题145题+13处勘误',
    completed: false,
  },
]

export const DEFAULT_SEMESTER = '2026-2027-1'

export const SEED_COURSES: CourseItem[] = [
  { id: 'c-calc', name: '高等数学 B1', credits: 5, score: 86, semester: DEFAULT_SEMESTER },
  { id: 'c-la', name: '线性代数 A', credits: 3, score: 88, semester: DEFAULT_SEMESTER },
  { id: 'c-prob', name: '概率论与数理统计', credits: 3, score: 82, semester: DEFAULT_SEMESTER },
  { id: 'c-c', name: 'C 语言程序设计', credits: 3, score: 90, semester: DEFAULT_SEMESTER },
  { id: 'c-mil', name: '军事理论', credits: 2, score: 91, semester: DEFAULT_SEMESTER },
  { id: 'c-xigai', name: '习概', credits: 3, score: 87, semester: DEFAULT_SEMESTER },
  { id: 'c-sixiu', name: '思修', credits: 3, score: 85, semester: DEFAULT_SEMESTER },
  { id: 'c-eng', name: '大学交际英语3', credits: 2, score: 84, semester: DEFAULT_SEMESTER },
]

export const SALES_CATALOG: SkuItem[] = [
  {
    sku: 'math-bundle',
    name: '高数B1+线代A三件套',
    price: 12.9,
    pages: '114+118+4页',
    dm_script:
      '哈喽同学～高数 B1 + 线代 A 是整理好的完整三件套（高清 PDF 可直接打印）：114页按年份精讲 + 118页按题型刷题 + 4页双面公式纸，两科打包 12.9 米，付完秒发网盘或邮箱～',
  },
  {
    sku: 'math-mock',
    name: '高数+线代4套冲刺模拟卷',
    price: 9.9,
    pages: '53页',
    dm_script:
      '哈喽同学～这套是武大高数 B1 + 线代 A 考前冲刺模拟卷（4套原创仿真卷+逐题解析采分点），53页高清PDF，4套一起 9.9 米（老同学加购 6.9 米），付完秒发网盘或邮箱～',
  },
  {
    sku: 'prob-real',
    name: '概率论7套真题精讲+速记卡',
    price: 9.9,
    pages: '44+4页',
    dm_script:
      '哈喽同学～这套武大《概率论与数理统计》按2022秋-2025春7套真实原卷重做（83题Python验算+4处网传答案勘误）+4页公式速记卡，一共 9.9 米，付完秒发网盘或邮箱～',
  },
  {
    sku: 'c-real',
    name: 'C语言5大核心真题+13处勘误',
    price: 9.9,
    pages: '46+4页',
    dm_script:
      '哈喽同学～这套武大《C语言程序设计》按17份历年真题精编（5大核心卷145题+48道代码gcc实测+13处网传答案勘误）+4页口袋速查卡，一共 9.9 米，付完秒发网盘或邮箱～',
  },
  {
    sku: 'xigai',
    name: '习概精讲+4页速背纸',
    price: 6.9,
    pages: '27+4页',
    dm_script:
      '哈喽同学～这套《习概》包含 27 页全书核心考点精讲 + 4 页双面考前速背纸（高清PDF可直接打印），6.9 米，付完秒发网盘或邮箱～',
  },
  {
    sku: 'sixiu',
    name: '思修精讲+4页速背纸',
    price: 6.9,
    pages: '31+4页',
    dm_script:
      '哈喽同学～这套《思想道德与法治》按2023版教材整理，含 31 页全书精讲题库 + 4 页双面速背纸，一套 6.9 米，付完秒发网盘或邮箱～',
  },
  {
    sku: 'shigang',
    name: '史纲时间轴精讲+4页速背纸',
    price: 6.9,
    pages: '32+4页',
    dm_script:
      '哈喽同学～这套《中国近现代史纲要》含 32 页精讲（1840-2020s时间轴+11大会议与土地政策对比表+60题精讲）+ 4 页双面速背纸，一套 6.9 米，付完秒发网盘或邮箱～',
  },
  {
    sku: 'mayuan',
    name: '马原原理精讲+4页速背纸',
    price: 6.9,
    pages: '34+4页',
    dm_script:
      '哈喽同学～这套《马克思主义基本原理》含 34 页全书精讲（三大板块图谱+辩证法原理库+政经计算模板）+ 4 页双面速背纸，一套 6.9 米，付完秒发网盘或邮箱～',
  },
  {
    sku: 'mil',
    name: '军事理论全5章精讲+速背纸',
    price: 6.9,
    pages: '35+4页',
    dm_script:
      '哈喽同学～这套《军事理论》含 35 页全5章高频题库（已同步新4军种4兵种和2026国防动员法）+ 4 页双面速背纸，6.9 米，付完秒发网盘或邮箱～',
  },
  {
    sku: 'eng3',
    name: '大学交际英语3精讲+速背纸',
    price: 6.9,
    pages: '21+4页',
    dm_script:
      '哈喽同学～这套《大学交际英语3》含 21 页高频词汇+阅读翻译+写作万能模板 + 4 页双面速背纸，6.9 米，付完秒发网盘或邮箱～',
  },
  {
    sku: 'pet-avatar',
    name: '宠物拟人头像/壁纸定制',
    price: 19.9,
    pages: '3风格+壁纸',
    dm_script:
      '哈喽～宠物拟人头像支持宫廷油画、职场西装、魔法师、赛博霓虹等风格，单张 9.9 米、三连风格+9:16手机壁纸 19.9 米，发1-2张清晰正脸照先看预览满意再发原图～',
  },
]

export const QUOTES = [
  { text: '樱顶的风会记得你今晚多刷的那一套真题。', from: '珞珈夜读' },
  { text: '平时分是底盘，期末卷是方向盘，两手都要稳。', from: '保分笔记' },
  { text: '老斋舍的樱花会开，绩点也会在你愿意坐下来的时候慢慢长。', from: '校园提示' },
  { text: '错题本不是羞耻簿，是下一场考试的藏宝图。', from: '刷题实验室' },
  { text: '东湖的浪可以慢，番茄钟的一格不能糊弄。', from: '专注工作台' },
  { text: '今天的习惯格子点亮一格，四年窗口就少浪费一周。', from: '人生 4000 周' },
  { text: '桂园的饭可以晚点吃，公式纸最好现在就默一遍。', from: '干饭与复习' },
  { text: '把会的讲清楚，把不会的标出来，这就是武大期末的正确打开方式。', from: '珞珈百宝箱' },
]

export const CAMPUS_TIPS = [
  '总图周末座位紧，开馆前到梅园操场一侧排队更从容。',
  '樱花季进校请走预约通道，行政楼拍照尽量避开旅行团高峰。',
  '信息学部晚自习可优先考虑信息分馆，闭馆前回宿舍动线短。',
  '凌波门看日出请结伴，栈道湿滑，冬季江风很大。',
  '学生大伙食堂只对在籍师生开放，记得带校园卡或珞珈电子卡。',
]
