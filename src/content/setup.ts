import type { RoleTour } from '@/lib/types';
import { OWNER_USER } from '@/lib/types';

const U = OWNER_USER;

export const SETUP_TOUR: RoleTour = {
  id: 'setup',
  name: { en: 'Installation & Setup', ur: 'انسٹالیشن اور سیٹ اپ' },
  tagline: { en: 'From download to first login', ur: 'ڈاؤن لوڈ سے پہلے لاگ ان تک' },
  intro: {
    en: 'One installer, one licence key, one setup form. This tour shows the screens you see exactly once — when the app is first installed on the shop PC. After this, every launch goes straight to the sign-in screen and works without internet.',
    ur: 'ایک انسٹالر، ایک لائسنس کی، ایک سیٹ اپ فارم۔ یہ دورہ وہ اسکرینیں دکھاتا ہے جو صرف ایک بار نظر آتی ہیں — جب ایپ پہلی بار دکان کے کمپیوٹر پر انسٹال ہو۔ اس کے بعد ہر بار سیدھا لاگ ان اسکرین کھلتی ہے اور انٹرنیٹ کے بغیر چلتی ہے۔',
  },
  highlights: [
    { en: 'A single .exe — no server, no database to install', ur: 'ایک ہی .exe — نہ سرور، نہ ڈیٹا بیس انسٹال کرنا' },
    { en: 'You choose where the data lives (local disk, USB, or network folder)', ur: 'آپ چنتے ہیں ڈیٹا کہاں رہے (لوکل ڈسک، USB، یا نیٹ ورک فولڈر)' },
    { en: 'Licence is tied to the PC and verified offline forever after', ur: 'لائسنس کمپیوٹر سے جڑتا ہے اور بعد میں ہمیشہ آف لائن تصدیق ہوتی ہے' },
    { en: 'Business type picks sensible defaults (IMEI for mobile shops, sizes for clothing…)', ur: 'کاروبار کی قسم مناسب ڈیفالٹ چن لیتی ہے (موبائل کے لیے IMEI، کپڑوں کے لیے سائز…)' },
  ],
  chapters: [
    {
      id: 'install', title: { en: 'Install', ur: 'انسٹال' },
      steps: [
        { id: 'st-data', screen: 'data-location', spot: 'dl.card', user: U,
          title: { en: 'First question: where should your data live?', ur: 'پہلا سوال: ڈیٹا کہاں رکھیں؟' },
          body: { en: 'The installer suggests a folder on the PC. Keep it, or point it at a USB or network drive. This is just a suggestion — you can move it later from Settings. Everything (sales, stock, receipts, backups) is stored there, on your premises.', ur: 'انسٹالر کمپیوٹر پر ایک فولڈر تجویز کرتا ہے۔ وہی رکھیں، یا USB یا نیٹ ورک ڈرائیو چنیں۔ یہ صرف تجویز ہے — بعد میں ترتیبات سے منتقل بھی کر سکتے ہیں۔ سب کچھ (فروخت، اسٹاک، رسیدیں، بیک اپ) وہیں، آپ کی دکان میں محفوظ رہتا ہے۔' },
          tryIt: { en: 'Click "Use this folder".', ur: '"یہ فولڈر استعمال کریں" پر کلک کریں۔' } },
      ],
    },
    {
      id: 'licence', title: { en: 'Licence', ur: 'لائسنس' },
      steps: [
        { id: 'st-welcome', screen: 'activation', spot: 'act.welcome', user: U, scene: { step: 'welcome' },
          title: { en: 'Have a key, or need one?', ur: 'کی موجود ہے، یا چاہیے؟' },
          body: { en: 'If we already gave you a licence key, go straight to activation. If not, request one from inside the app — no email, no website.', ur: 'اگر ہم نے لائسنس کی دے دی ہے تو سیدھا ایکٹیویشن پر جائیں۔ نہیں تو ایپ کے اندر ہی درخواست دیں — نہ ای میل، نہ ویب سائٹ۔' } },
        { id: 'st-request', screen: 'activation', spot: 'act.request-form', user: U, scene: { step: 'request' },
          title: { en: 'Request a licence in four fields', ur: 'چار خانوں میں لائسنس کی درخواست' },
          body: { en: 'Business name, your name, phone, and what kind of business — that is all. Our team receives it, approves it, and your key is ready. What you type here also pre-fills the setup form later.', ur: 'کاروبار کا نام، آپ کا نام، فون، اور کاروبار کی قسم — بس۔ ہماری ٹیم کو ملتی ہے، منظور ہوتی ہے، اور آپ کی کی تیار۔ یہاں جو لکھیں وہ بعد میں سیٹ اپ فارم میں خود بھر جاتا ہے۔' },
          tryIt: { en: 'Click "Submit request".', ur: '"درخواست بھیجیں" پر کلک کریں۔' } },
        { id: 'st-pending', screen: 'activation', spot: 'act.pending-key', user: U, scene: { step: 'pending' },
          title: { en: 'Your key, shown right away', ur: 'آپ کی کی، فوراً سامنے' },
          body: { en: 'The key is generated on the spot. Save it. Once we approve (usually the same day), press "I\'ve been approved" and continue.', ur: 'کی فوراً بن جاتی ہے۔ محفوظ کر لیں۔ منظوری کے بعد (عموماً اسی دن) "منظوری مل گئی" دبائیں اور آگے بڑھیں۔' } },
        { id: 'st-activate', screen: 'activation', spot: 'act.key-input', user: U, scene: { step: 'activate' },
          title: { en: 'Activate — needs internet once', ur: 'ایکٹیویٹ — انٹرنیٹ صرف ایک بار' },
          body: { en: 'Type the key and press Activate. Our server signs a licence bound to this PC and the app stores it. From then on it verifies the licence offline — no internet needed to open the shop, ever. If it is moved to another PC, activation must be redone.', ur: 'کی لکھ کر ایکٹیویٹ دبائیں۔ ہمارا سرور اس کمپیوٹر سے جڑا لائسنس جاری کرتا ہے اور ایپ اسے محفوظ کر لیتی ہے۔ اس کے بعد تصدیق آف لائن ہوتی ہے — دکان کھولنے کے لیے کبھی انٹرنیٹ نہیں چاہیے۔ دوسرے کمپیوٹر پر منتقل ہو تو دوبارہ ایکٹیویٹ کرنا ہوتا ہے۔' },
          tryIt: { en: 'Enter any key and click Activate.', ur: 'کوئی بھی کی لکھ کر ایکٹیویٹ دبائیں۔' } },
        { id: 'st-locked', screen: 'activation', spot: 'act.locked', user: U, scene: { step: 'locked' },
          title: { en: 'If a subscription lapses, data is never lost', ur: 'اگر سبسکرپشن ختم ہو جائے، ڈیٹا کبھی ضائع نہیں ہوتا' },
          body: { en: 'The app locks politely and says so plainly: your data is safe and untouched. Pay, press "I\'ve paid — check now", and you are back in seconds.', ur: 'ایپ شائستگی سے بند ہو کر صاف بتاتی ہے: آپ کا ڈیٹا محفوظ اور جوں کا توں ہے۔ ادائیگی کریں، "ادائیگی ہو گئی — ابھی چیک کریں" دبائیں، اور چند سیکنڈ میں واپس۔' } },
      ],
    },
    {
      id: 'business', title: { en: 'Set up the business', ur: 'کاروبار سیٹ اپ کریں' },
      steps: [
        { id: 'st-setup', screen: 'setup', spot: 'setup.card', user: U,
          title: { en: 'One form, shown once', ur: 'ایک فارم، ایک بار' },
          body: { en: 'This is the Super Admin setup — it appears only right after activation and locks permanently after you submit. Most fields are already filled from your licence request.', ur: 'یہ سپر ایڈمن سیٹ اپ ہے — صرف ایکٹیویشن کے فوراً بعد آتا ہے اور جمع کرنے کے بعد ہمیشہ کے لیے بند ہو جاتا ہے۔ زیادہ تر خانے آپ کی لائسنس درخواست سے پہلے ہی بھرے ہوتے ہیں۔' } },
        { id: 'st-type', screen: 'setup', spot: 'setup.type', user: U, scene: { type: 'mobile_shop' },
          title: { en: 'Business type sets smart defaults', ur: 'کاروبار کی قسم سمجھدار ڈیفالٹ لگاتی ہے' },
          body: { en: 'Pick "Mobile shop" and serial/IMEI tracking, variants and quotations switch on. "Clothing store" turns on sizes/colours. "Retail" keeps it minimal. You can still tick or untick modules by hand.', ur: '"موبائل شاپ" چنیں تو سیریل/IMEI ٹریکنگ، ورائٹی اور کوٹیشن آن ہو جاتی ہیں۔ "کپڑوں کی دکان" سائز/رنگ آن کرتی ہے۔ "ریٹیل" کم سے کم رکھتی ہے۔ ماڈیول ہاتھ سے بھی ٹک/ان ٹک کر سکتے ہیں۔' },
          tryIt: { en: 'Change the type to "Clothing store" and watch the modules.', ur: 'قسم "کپڑوں کی دکان" کریں اور ماڈیولز کو دیکھیں۔' } },
        { id: 'st-modules', screen: 'setup', spot: 'setup.modules', user: U, scene: { type: 'mobile_shop' },
          title: { en: 'Modules: only what this shop needs', ur: 'ماڈیولز: صرف وہ جو اس دکان کو چاہیے' },
          body: { en: 'Item variants, serial/IMEI tracking, quotations, multi-location. What is off simply does not appear anywhere in the app — a grocery shop never sees an IMEI field. Gift cards and restaurant tables are coming soon.', ur: 'آئٹم ورائٹی، سیریل/IMEI ٹریکنگ، کوٹیشن، ملٹی لوکیشن۔ جو آف ہو وہ ایپ میں کہیں نظر نہیں آتا — گروسری کی دکان کو کبھی IMEI کا خانہ نہیں دکھتا۔ گفٹ کارڈ اور ریسٹورنٹ ٹیبل جلد آ رہے ہیں۔' } },
        { id: 'st-tax', screen: 'setup', spot: 'setup.tax', user: U, scene: { type: 'mobile_shop' },
          title: { en: 'Tax: included in prices, or on top?', ur: 'ٹیکس: قیمت میں شامل، یا اوپر؟' },
          body: { en: 'Set the tax type and rate. Tick "Prices already include tax" and a Rs 1,000 item rings up as Rs 1,000; untick it and tax is added on top. Individual items and categories can override the rate later.', ur: 'ٹیکس کی قسم اور شرح رکھیں۔ "قیمتوں میں ٹیکس پہلے سے شامل ہے" ٹک کریں تو 1,000 روپے کی چیز 1,000 ہی بنتی ہے؛ ان ٹک کریں تو ٹیکس اوپر جڑتا ہے۔ الگ آئٹم اور کیٹیگری بعد میں شرح بدل سکتے ہیں۔' } },
        { id: 'st-admin', screen: 'setup', spot: 'setup.admin', user: U, scene: { type: 'mobile_shop' },
          title: { en: 'Create the owner\'s login', ur: 'مالک کا لاگ ان بنائیں' },
          body: { en: 'The Business Admin username and password — this is the account the owner uses every day, and the one that creates staff accounts. Also created silently: a hidden support account (random password) so we can help you by phone code later.', ur: 'بزنس ایڈمن کا صارف نام اور پاس ورڈ — یہی اکاؤنٹ مالک روز استعمال کرتا ہے، اور اسی سے عملے کے اکاؤنٹ بنتے ہیں۔ خاموشی سے ایک خفیہ سپورٹ اکاؤنٹ (بے ترتیب پاس ورڈ) بھی بنتا ہے تاکہ بعد میں فون کوڈ سے مدد کر سکیں۔' } },
        { id: 'st-finish', screen: 'setup', spot: 'setup.finish', user: U, scene: { type: 'mobile_shop' },
          title: { en: 'Create business & finish', ur: 'کاروبار بنائیں اور مکمل کریں' },
          body: { en: 'One click. The business is created, a backup recovery key is generated, and the app moves to the sign-in screen. Logo and colour are set later by the owner in Settings.', ur: 'ایک کلک۔ کاروبار بن جاتا ہے، بیک اپ ریکوری کی بنتی ہے، اور ایپ لاگ ان اسکرین پر آ جاتی ہے۔ لوگو اور رنگ بعد میں مالک ترتیبات میں لگاتا ہے۔' },
          tryIt: { en: 'Click the finish button.', ur: 'مکمل کرنے کا بٹن دبائیں۔' } },
        { id: 'st-login', screen: 'login', spot: 'login.card', user: U,
          title: { en: 'Done. From now on it is just this.', ur: 'ہو گیا۔ اب سے بس یہی۔' },
          body: { en: 'Every future launch opens here — offline, in its own window. Sign in as the Business Admin, add your items and staff, and start selling. The Owner tour shows you everything from here.', ur: 'اب ہر بار یہیں کھلتا ہے — آف لائن، اپنی ونڈو میں۔ بزنس ایڈمن کے طور پر لاگ ان کریں، آئٹم اور عملہ شامل کریں، اور بیچنا شروع کریں۔ یہاں سے آگے سب کچھ "مالک" کا دورہ دکھاتا ہے۔' } },
      ],
    },
  ],
  outro: {
    title: { en: 'Installed in ten minutes. Then it just runs.', ur: 'دس منٹ میں انسٹال۔ پھر بس چلتا رہتا ہے۔' },
    body: { en: 'Data location, licence, business form, first login. No IT person required — our team can do it with you on a call. Updates arrive inside the app and install with one click.', ur: 'ڈیٹا کی جگہ، لائسنس، کاروباری فارم، پہلا لاگ ان۔ کسی آئی ٹی والے کی ضرورت نہیں — ہماری ٹیم کال پر آپ کے ساتھ کر سکتی ہے۔ اپڈیٹس ایپ کے اندر آتی ہیں اور ایک کلک میں انسٹال ہوتی ہیں۔' },
    points: [
      { en: 'Works offline from the first launch after activation', ur: 'ایکٹیویشن کے بعد پہلے ہی لانچ سے آف لائن چلتا ہے' },
      { en: 'Licence bound to your PC; support code if you ever get locked out', ur: 'لائسنس آپ کے کمپیوٹر سے جڑا؛ کبھی لاک ہوں تو سپورٹ کوڈ' },
      { en: 'Business type → the right modules, automatically', ur: 'کاروبار کی قسم ← صحیح ماڈیولز، خود بخود' },
      { en: 'Move data or restore a backup on a new PC any time', ur: 'کبھی بھی ڈیٹا منتقل کریں یا نئے کمپیوٹر پر بیک اپ بحال کریں' },
    ],
  },
};
