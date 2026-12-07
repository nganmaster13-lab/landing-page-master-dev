import type { AppDocumentPage, LegalDocument } from '../types';

const contactEmail = 'nganmaster13@gmail.com';
const legalLinkClass = 'text-ink underline underline-offset-4 hover:text-accent';

const privacyEn: LegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: "December 7, 2026",
  introduction: (
    <>
      <p>What Potto collects, why, where it is stored, how long we keep it and how to delete it.</p>
      <p>This policy explains how Potto handles personal data when you use the Potto app and its services.</p>
      <p>Read it together with our <a href="/potto/terms/" className={legalLinkClass}>Terms of Use</a>.</p>
    </>
  ),
  sections: [
    {
      id: "summary",
      title: "The Short Version",
      content: (
        <>
          <ul className="list-disc space-y-2 pl-5">
          <li>We collect only what the features need. No ads, and we never sell your data.</li>
          <li>No analytics, advertising or tracking SDKs are built into the app.</li>
          <li>Menu, meal and fridge photos are deleted automatically after 7 days.</li>
          <li>Your location is used for one nearby search and is not stored.</li>
          <li>Deleting your account in the app erases your data immediately.</li>
          </ul>
        </>
      ),
    },
    {
      id: "collect",
      title: "Data We Collect",
      content: (
        <>
          <p><strong>Account:</strong> email address, display name and password. Passwords are stored only as a salted one-way hash. If you ask to reset your password, we email you a one-time code and store only a hash of it.</p>
          <p><strong>Health & preference profile:</strong> age or date of birth, sex, height, weight, goal, activity level, calorie and macro targets, dietary preferences, allergies, disliked foods, household size, weekly budget, currency and language. This is health-related information; you choose what to provide and can change it at any time.</p>
          <p><strong>What you do in the app:</strong> meal plans, calorie diary entries, kitchen pantry items, favorites, menus you scan and the dishes read from them, questions you ask in the menu chat, and group meal sessions.</p>
          <p><strong>Photos:</strong> pictures of menus, meals or fridge contents that you choose to take or pick from your library. The app asks for camera and photo-library access only when you use these features.</p>
          <p><strong>Location:</strong> only when you tap “Find restaurants near me” and allow location access while using the app.</p>
          <p><strong>Technical data:</strong> IP address and device type linked to your sign-in session, and failed sign-in counts used to block password guessing.</p>
        </>
      ),
    },
    {
      id: "use",
      title: "How We Use It",
      content: (
        <>
          <p>We use your data only to run Potto for you:</p>
          <ul className="list-disc space-y-2 pl-5">
          <li>to calculate targets and plan meals that fit them;</li>
          <li>to score menu dishes and warn about your allergens;</li>
          <li>to suggest recipes from your ingredients and adjust your day with Autopilot;</li>
          <li>to keep your diary and plans in sync across devices;</li>
          <li>to secure your account and enforce fair-use limits.</li>
          </ul>
          <p>We do not sell your data, show ads, build advertising profiles, or use your data to train AI models.</p>
        </>
      ),
    },
    {
      id: "ai",
      title: "AI Processing",
      content: (
        <>
          <p>When you scan a menu, analyse a photo or ask the menu chat a question, the photo or text — together with the relevant parts of your profile, such as targets and allergies — is processed by AI models running on Cloudflare Workers AI. Cloudflare processes it on our behalf as a service provider. It is not sent to any other AI company.</p>
        </>
      ),
    },
    {
      id: "location",
      title: "Location",
      content: (
        <>
          <p>Your coordinates are sent to our server, which asks OpenStreetMap’s Overpass service for restaurants around that point. We save the list of restaurants found for an area, not your position. You can turn location access off at any time in your device settings and still use every other feature.</p>
        </>
      ),
    },
    {
      id: "group",
      title: "Other People’s Information",
      content: (
        <>
          <p>In Group Meal Match you may enter friends’ names, budgets, dietary preferences and allergies. This is stored in your account, visible only to you, and deleted when you delete the session or your account. Please enter it only with their agreement.</p>
        </>
      ),
    },
    {
      id: "services",
      title: "Service Providers",
      content: (
        <>
          <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-labelledby="services-title">
          <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
          <thead>
          <tr><th scope="col" className="border-b border-line p-2 font-medium text-ink">Service</th><th scope="col" className="border-b border-line p-2 font-medium text-ink">What it does</th><th scope="col" className="border-b border-line p-2 font-medium text-ink">What it receives</th></tr>
          </thead>
          <tbody>
          <tr><td className="border-b border-line p-2 align-top">Cloudflare (Workers, D1, R2, Workers AI)</td><td className="border-b border-line p-2 align-top">Runs our server, database, photo storage and AI models</td><td className="border-b border-line p-2 align-top">All account and app data described above</td></tr>
          <tr><td className="border-b border-line p-2 align-top">Mailjet</td><td className="border-b border-line p-2 align-top">Sends password reset emails</td><td className="border-b border-line p-2 align-top">Your email address, language and the reset code — only when you ask to reset your password</td></tr>
          <tr><td className="border-b border-line p-2 align-top">OpenStreetMap Overpass</td><td className="border-b border-line p-2 align-top">Finds restaurants near you</td><td className="border-b border-line p-2 align-top">Approximate search area (coordinates and radius), sent by our server</td></tr>
          <tr><td className="border-b border-line p-2 align-top">Open Food Facts</td><td className="border-b border-line p-2 align-top">Suggests ingredient names as you type</td><td className="border-b border-line p-2 align-top">The text you type and your IP address</td></tr>
          <tr><td className="border-b border-line p-2 align-top">TheMealDB</td><td className="border-b border-line p-2 align-top">Recipe details and ingredient pictures</td><td className="border-b border-line p-2 align-top">Recipe or ingredient names and your IP address</td></tr>
          <tr><td className="border-b border-line p-2 align-top">ExchangeRate-API</td><td className="border-b border-line p-2 align-top">Converts prices into your currency</td><td className="border-b border-line p-2 align-top">Only your IP address (no personal data)</td></tr>
          <tr><td className="border-b border-line p-2 align-top">Apple App Store, Google Play</td><td className="border-b border-line p-2 align-top">Distribute the app</td><td className="border-b border-line p-2 align-top">Governed by their own privacy policies</td></tr>
          </tbody>
          </table>
          </div>
        </>
      ),
    },
    {
      id: "storage",
      title: "Where Data Is Stored",
      content: (
        <>
          <p>Account and app data are stored in Cloudflare D1, a database whose primary copy is in the Asia-Pacific region, and photos in Cloudflare R2. All traffic uses encrypted HTTPS connections. Your data may be processed in other countries where Cloudflare operates.</p>
        </>
      ),
    },
    {
      id: "retention",
      title: "How Long We Keep It",
      content: (
        <>
          <ul className="list-disc space-y-2 pl-5">
          <li>Account, profile, diary, plans, pantry, favorites and scanned menus: until you delete them or your account.</li>
          <li>Menu, meal and fridge photos: deleted automatically after 7 days.</li>
          <li>Password reset codes: expire after 15 minutes and are deleted within about a day.</li>
          <li>Sign-in sessions: up to 30 days, or until you sign out.</li>
          <li>Failed sign-in and AI usage counters: about 2 days.</li>
          <li>Server error logs kept by Cloudflare for troubleshooting: a few days.</li>
          </ul>
        </>
      ),
    },
    {
      id: "rights",
      title: "Your Choices & Rights",
      content: (
        <>
          <p>You can view and edit your profile, diary, pantry and favorites in the app at any time.</p>
          <p><strong>Delete your account:</strong> Profile → Delete account. This permanently erases your account, profile, plans, diary, pantry, favorites, menus, group sessions and all uploaded photos straight away. It cannot be undone.</p>
          <p>Depending on where you live, you may also have the right to request a copy of your data, object to processing, or complain to a data protection authority. Email us and we will respond within 30 days.</p>
        </>
      ),
    },
    {
      id: "security",
      title: "Security",
      content: (
        <>
          <p>We use encrypted connections, hashed passwords, short-lived access tokens and sign-in throttling. No system is perfectly secure; if we learn of a breach affecting your data we will notify you as required by law.</p>
        </>
      ),
    },
    {
      id: "children",
      title: "Children",
      content: (
        <>
          <p>Potto is not intended for children under 13 and we do not knowingly collect their data. If you believe a child has created an account, contact us and we will delete it.</p>
        </>
      ),
    },
    {
      id: "changes",
      title: "Changes to This Policy",
      content: (
        <>
          <p>We will update this page when our practices change and show the new date at the top. For significant changes we will also tell you in the app.</p>
        </>
      ),
    },
    {
      id: "contact",
      title: "Contact",
      content: (
        <>
          <p>Questions or requests about your data? Contact the Potto team.</p>
          <a href={`mailto:${contactEmail}`} className={legalLinkClass}>nganmaster13@gmail.com</a>
        </>
      ),
    },
  ],
};

const privacyVi: LegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: "07/12/2026",
  introduction: (
    <>
      <p>Potto thu thập gì, để làm gì, lưu ở đâu, giữ bao lâu và cách xóa.</p>
      <p>Chính sách này giải thích cách Potto xử lý dữ liệu cá nhân khi bạn dùng ứng dụng Potto và các dịch vụ liên quan.</p>
      <p>Vui lòng đọc kèm <a href="/potto/terms/" className={legalLinkClass}>Điều khoản sử dụng</a>.</p>
    </>
  ),
  sections: [
    {
      id: "summary",
      title: "Tóm tắt",
      content: (
        <>
          <ul className="list-disc space-y-2 pl-5">
          <li>Chúng tôi chỉ thu thập những gì tính năng cần. Không quảng cáo, không bao giờ bán dữ liệu của bạn.</li>
          <li>App không tích hợp SDK phân tích, quảng cáo hay theo dõi nào.</li>
          <li>Ảnh menu, món ăn và tủ lạnh tự động bị xóa sau 7 ngày.</li>
          <li>Vị trí chỉ dùng cho một lần tìm quán gần đó và không được lưu lại.</li>
          <li>Xóa tài khoản trong app sẽ xóa dữ liệu của bạn ngay lập tức.</li>
          </ul>
        </>
      ),
    },
    {
      id: "collect",
      title: "Dữ liệu chúng tôi thu thập",
      content: (
        <>
          <p><strong>Tài khoản:</strong> email, tên hiển thị và mật khẩu. Mật khẩu chỉ được lưu dưới dạng băm một chiều có muối (salted hash). Khi bạn yêu cầu đặt lại mật khẩu, chúng tôi gửi mã dùng một lần qua email và chỉ lưu bản băm của mã.</p>
          <p><strong>Hồ sơ sức khỏe & sở thích:</strong> tuổi hoặc ngày sinh, giới tính, chiều cao, cân nặng, mục tiêu, mức vận động, mục tiêu calo và các chất dinh dưỡng, chế độ ăn, dị ứng, món không thích, số người trong nhà, ngân sách tuần, đơn vị tiền tệ và ngôn ngữ. Đây là thông tin liên quan đến sức khỏe; bạn tự chọn cung cấp gì và có thể thay đổi bất cứ lúc nào.</p>
          <p><strong>Hoạt động trong app:</strong> kế hoạch bữa ăn, nhật ký calo, nguyên liệu trong tủ, món yêu thích, menu bạn quét và các món đọc được, câu hỏi trong chat về menu, và các phiên ăn cùng nhóm.</p>
          <p><strong>Ảnh:</strong> ảnh menu, món ăn hoặc tủ lạnh do bạn chụp hoặc chọn từ thư viện. App chỉ xin quyền camera và thư viện ảnh khi bạn dùng các tính năng này.</p>
          <p><strong>Vị trí:</strong> chỉ khi bạn bấm “Tìm quán ăn gần tôi” và cho phép truy cập vị trí trong lúc dùng app.</p>
          <p><strong>Dữ liệu kỹ thuật:</strong> địa chỉ IP và loại thiết bị gắn với phiên đăng nhập, cùng số lần đăng nhập sai dùng để chặn dò mật khẩu.</p>
        </>
      ),
    },
    {
      id: "use",
      title: "Chúng tôi dùng dữ liệu để làm gì",
      content: (
        <>
          <p>Chúng tôi chỉ dùng dữ liệu của bạn để vận hành Potto cho chính bạn:</p>
          <ul className="list-disc space-y-2 pl-5">
          <li>tính mục tiêu và lập thực đơn phù hợp;</li>
          <li>chấm điểm món trong menu và cảnh báo chất gây dị ứng;</li>
          <li>gợi ý món từ nguyên liệu bạn có và điều chỉnh ngày ăn bằng Autopilot;</li>
          <li>đồng bộ nhật ký và kế hoạch giữa các thiết bị;</li>
          <li>bảo vệ tài khoản và áp dụng giới hạn sử dụng hợp lý.</li>
          </ul>
          <p>Chúng tôi không bán dữ liệu, không hiển thị quảng cáo, không lập hồ sơ quảng cáo và không dùng dữ liệu của bạn để huấn luyện mô hình AI.</p>
        </>
      ),
    },
    {
      id: "ai",
      title: "Xử lý bằng AI",
      content: (
        <>
          <p>Khi bạn quét menu, phân tích ảnh hoặc hỏi chat về menu, ảnh hoặc nội dung đó — kèm phần hồ sơ liên quan như mục tiêu và dị ứng — được xử lý bởi mô hình AI chạy trên Cloudflare Workers AI. Cloudflare xử lý thay mặt chúng tôi với vai trò nhà cung cấp dịch vụ. Dữ liệu không được gửi cho bất kỳ công ty AI nào khác.</p>
        </>
      ),
    },
    {
      id: "location",
      title: "Vị trí",
      content: (
        <>
          <p>Tọa độ của bạn được gửi tới máy chủ của chúng tôi, máy chủ sẽ hỏi dịch vụ Overpass của OpenStreetMap danh sách quán quanh điểm đó. Chúng tôi chỉ lưu danh sách quán của khu vực, không lưu vị trí của bạn. Bạn có thể tắt quyền vị trí bất cứ lúc nào trong cài đặt máy mà vẫn dùng được mọi tính năng khác.</p>
        </>
      ),
    },
    {
      id: "group",
      title: "Thông tin của người khác",
      content: (
        <>
          <p>Trong Ăn cùng nhóm, bạn có thể nhập tên, ngân sách, chế độ ăn và dị ứng của bạn bè. Thông tin này lưu trong tài khoản của bạn, chỉ bạn xem được, và bị xóa khi bạn xóa phiên nhóm hoặc xóa tài khoản. Vui lòng chỉ nhập khi họ đồng ý.</p>
        </>
      ),
    },
    {
      id: "services",
      title: "Nhà cung cấp dịch vụ",
      content: (
        <>
          <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-labelledby="services-title">
          <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
          <thead>
          <tr><th scope="col" className="border-b border-line p-2 font-medium text-ink">Dịch vụ</th><th scope="col" className="border-b border-line p-2 font-medium text-ink">Dùng để</th><th scope="col" className="border-b border-line p-2 font-medium text-ink">Nhận được gì</th></tr>
          </thead>
          <tbody>
          <tr><td className="border-b border-line p-2 align-top">Cloudflare (Workers, D1, R2, Workers AI)</td><td className="border-b border-line p-2 align-top">Chạy máy chủ, cơ sở dữ liệu, lưu ảnh và mô hình AI</td><td className="border-b border-line p-2 align-top">Toàn bộ dữ liệu tài khoản và dữ liệu trong app nêu trên</td></tr>
          <tr><td className="border-b border-line p-2 align-top">Mailjet</td><td className="border-b border-line p-2 align-top">Gửi email đặt lại mật khẩu</td><td className="border-b border-line p-2 align-top">Email, ngôn ngữ và mã đặt lại — chỉ khi bạn yêu cầu đặt lại mật khẩu</td></tr>
          <tr><td className="border-b border-line p-2 align-top">OpenStreetMap Overpass</td><td className="border-b border-line p-2 align-top">Tìm quán ăn gần bạn</td><td className="border-b border-line p-2 align-top">Khu vực tìm kiếm (tọa độ và bán kính), do máy chủ của chúng tôi gửi</td></tr>
          <tr><td className="border-b border-line p-2 align-top">Open Food Facts</td><td className="border-b border-line p-2 align-top">Gợi ý tên nguyên liệu khi bạn gõ</td><td className="border-b border-line p-2 align-top">Chữ bạn gõ và địa chỉ IP</td></tr>
          <tr><td className="border-b border-line p-2 align-top">TheMealDB</td><td className="border-b border-line p-2 align-top">Chi tiết công thức và ảnh nguyên liệu</td><td className="border-b border-line p-2 align-top">Tên món hoặc nguyên liệu và địa chỉ IP</td></tr>
          <tr><td className="border-b border-line p-2 align-top">ExchangeRate-API</td><td className="border-b border-line p-2 align-top">Quy đổi giá sang đơn vị tiền của bạn</td><td className="border-b border-line p-2 align-top">Chỉ địa chỉ IP (không có dữ liệu cá nhân)</td></tr>
          <tr><td className="border-b border-line p-2 align-top">Apple App Store, Google Play</td><td className="border-b border-line p-2 align-top">Phân phối ứng dụng</td><td className="border-b border-line p-2 align-top">Theo chính sách quyền riêng tư riêng của họ</td></tr>
          </tbody>
          </table>
          </div>
        </>
      ),
    },
    {
      id: "storage",
      title: "Dữ liệu được lưu ở đâu",
      content: (
        <>
          <p>Dữ liệu tài khoản và app lưu trong Cloudflare D1, cơ sở dữ liệu có bản chính đặt tại khu vực châu Á – Thái Bình Dương; ảnh lưu trong Cloudflare R2. Mọi kết nối đều mã hóa HTTPS. Dữ liệu có thể được xử lý tại các quốc gia khác nơi Cloudflare hoạt động.</p>
        </>
      ),
    },
    {
      id: "retention",
      title: "Thời gian lưu trữ",
      content: (
        <>
          <ul className="list-disc space-y-2 pl-5">
          <li>Tài khoản, hồ sơ, nhật ký, kế hoạch, tủ lạnh, món yêu thích và menu đã quét: cho tới khi bạn xóa chúng hoặc xóa tài khoản.</li>
          <li>Ảnh menu, món ăn và tủ lạnh: tự động xóa sau 7 ngày.</li>
          <li>Mã đặt lại mật khẩu: hết hạn sau 15 phút và bị xóa trong khoảng một ngày.</li>
          <li>Phiên đăng nhập: tối đa 30 ngày hoặc tới khi bạn đăng xuất.</li>
          <li>Bộ đếm đăng nhập sai và lượt dùng AI: khoảng 2 ngày.</li>
          <li>Nhật ký lỗi máy chủ do Cloudflare lưu để khắc phục sự cố: vài ngày.</li>
          </ul>
        </>
      ),
    },
    {
      id: "rights",
      title: "Lựa chọn & quyền của bạn",
      content: (
        <>
          <p>Bạn có thể xem và sửa hồ sơ, nhật ký, tủ lạnh và món yêu thích trong app bất cứ lúc nào.</p>
          <p><strong>Xóa tài khoản:</strong> Hồ sơ → Xóa tài khoản. Thao tác này xóa vĩnh viễn và ngay lập tức tài khoản, hồ sơ, kế hoạch, nhật ký, tủ lạnh, món yêu thích, menu, phiên nhóm và toàn bộ ảnh đã tải lên. Không thể khôi phục.</p>
          <p>Tùy nơi bạn sống, bạn có thể có quyền yêu cầu bản sao dữ liệu, phản đối việc xử lý, hoặc khiếu nại tới cơ quan bảo vệ dữ liệu. Hãy email cho chúng tôi, chúng tôi sẽ phản hồi trong vòng 30 ngày.</p>
        </>
      ),
    },
    {
      id: "security",
      title: "Bảo mật",
      content: (
        <>
          <p>Chúng tôi dùng kết nối mã hóa, mật khẩu được băm, mã truy cập ngắn hạn và giới hạn số lần đăng nhập sai. Không hệ thống nào an toàn tuyệt đối; nếu phát hiện sự cố ảnh hưởng tới dữ liệu của bạn, chúng tôi sẽ thông báo theo quy định pháp luật.</p>
        </>
      ),
    },
    {
      id: "children",
      title: "Trẻ em",
      content: (
        <>
          <p>Potto không dành cho trẻ dưới 13 tuổi và chúng tôi không cố ý thu thập dữ liệu của trẻ. Nếu bạn cho rằng một trẻ em đã tạo tài khoản, hãy liên hệ để chúng tôi xóa.</p>
        </>
      ),
    },
    {
      id: "changes",
      title: "Thay đổi chính sách",
      content: (
        <>
          <p>Chúng tôi sẽ cập nhật trang này khi cách xử lý dữ liệu thay đổi và ghi ngày mới ở đầu trang. Với thay đổi quan trọng, chúng tôi sẽ thông báo thêm trong app.</p>
        </>
      ),
    },
    {
      id: "contact",
      title: "Liên hệ",
      content: (
        <>
          <p>Có câu hỏi hoặc yêu cầu về dữ liệu của bạn? Hãy liên hệ đội ngũ Potto.</p>
          <a href={`mailto:${contactEmail}`} className={legalLinkClass}>nganmaster13@gmail.com</a>
        </>
      ),
    },
  ],
};

const termsEn: LegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: "December 6, 2026",
  introduction: (
    <>
      <p>The rules that apply when you use Potto to plan meals at home, read restaurant menus and choose where to eat.</p>
      <p>These Terms of Use are an agreement between you and Potto about your use of the Potto app and its services.</p>
      <p>By creating an account or using Potto, you accept these Terms and our <a href="/potto/policy/" className={legalLinkClass}>Privacy Policy</a>. If you do not agree, please do not use the service.</p>
    </>
  ),
  sections: [
    {
      id: "service",
      title: "About Potto",
      content: (
        <>
          <p>Potto helps you eat well at home and when eating out:</p>
          <ul className="list-disc space-y-2 pl-5">
          <li><strong>Plan</strong> — weekly meal plans fitted to your calorie and protein targets, budget and household, with a grocery list.</li>
          <li><strong>Eat out</strong> — read a restaurant menu from a photo or pasted text, score each dish for you, ask questions about the menu, find restaurants nearby and pick a place that suits a whole group.</li>
          <li><strong>Autopilot</strong> — when you eat out, adjust the rest of the day's plan to keep you on target.</li>
          <li><strong>Calories</strong> — a food diary, including logging a meal from a photo.</li>
          <li><strong>Fridge</strong> — keep a list of ingredients at home, scan your fridge and get recipes you can cook now.</li>
          </ul>
          <p>Potto is a planning and information tool. It is not a medical device and does not give medical or professional nutrition advice.</p>
        </>
      ),
    },
    {
      id: "eligibility",
      title: "Who Can Use Potto",
      content: (
        <>
          <p>You must be at least 13 years old. If you are under the age of majority where you live, use Potto only with permission from a parent or legal guardian.</p>
        </>
      ),
    },
    {
      id: "accounts",
      title: "Your Account",
      content: (
        <>
          <p>You sign in with an email address and password. Keep your password private; you are responsible for activity on your account. Tell us if you think someone else has accessed it.</p>
          <p>You can permanently delete your account at any time in the app: <strong>Profile → Delete account</strong>. Deletion happens immediately and cannot be undone — see the <a href="/potto/policy/" className={legalLinkClass}>Privacy Policy</a> for what is removed.</p>
        </>
      ),
    },
    {
      id: "ai",
      title: "AI Features",
      content: (
        <>
          <p>Reading menus, analysing meal and fridge photos, and the “Ask about this menu” chat use artificial intelligence. AI output can be wrong or incomplete: dish names can be misread, and calories, nutrients, ingredients and prices are estimates.</p>
          <p>To keep Potto free, AI features have daily limits per account (for example a set number of menu scans or chat questions per day). When a limit is reached the feature pauses until the next day, or falls back to a simpler estimate.</p>
        </>
      ),
    },
    {
      id: "allergies",
      title: "Food Safety & Allergies",
      content: (
        <>
          <p>Allergy warnings in Potto come from dish names, typical recipes and what the AI can read from a menu. Restaurants change recipes and cross-contamination is invisible to us, so Potto can never confirm that a dish is free of an allergen.</p>
          <p className="rounded-lg border border-line bg-paper-2 p-4 font-medium text-ink"><strong>If you have a food allergy, always confirm the ingredients with restaurant staff before ordering.</strong></p>
          <p>You are responsible for checking that food is safe for you and for anyone you cook or order for.</p>
        </>
      ),
    },
    {
      id: "estimates",
      title: "Nutrition, Prices & Restaurants",
      content: (
        <>
          <p>Calories, protein, carbohydrates, fat, portion sizes, meal costs and grocery prices are estimates; actual values depend on the restaurant, brand, quantity, cooking method, location and market prices.</p>
          <p>Nearby restaurants come from OpenStreetMap (© OpenStreetMap contributors, Open Database License) and may be out of date. Potto is not affiliated with the restaurants shown.</p>
        </>
      ),
    },
    {
      id: "group",
      title: "Group Meal Match",
      content: (
        <>
          <p>When you plan a group meal you may enter other people’s names, budgets, dietary preferences and allergies. Only enter information they are happy for you to share, and only use it to choose a place to eat together.</p>
        </>
      ),
    },
    {
      id: "uploads",
      title: "Photos & Content You Provide",
      content: (
        <>
          <p>Upload only photos of menus, meals or ingredients that you are allowed to use. Do not upload documents, photos of people, or anything unlawful or unrelated to food.</p>
          <p>You keep ownership of what you upload. You let us store and process it only to provide the feature you used.</p>
        </>
      ),
    },
    {
      id: "acceptable-use",
      title: "Acceptable Use",
      content: (
        <>
          <p>You agree not to misuse Potto, including attempts to:</p>
          <ul className="list-disc space-y-2 pl-5">
          <li>gain unauthorized access to accounts or systems;</li>
          <li>disrupt or overload the service, or get around usage limits;</li>
          <li>scrape or extract data with automated tools;</li>
          <li>upload unlawful or harmful content;</li>
          <li>copy, resell or reverse-engineer protected parts of the app.</li>
          </ul>
          <p>We may suspend accounts that break these rules.</p>
        </>
      ),
    },
    {
      id: "paid",
      title: "Price",
      content: (
        <>
          <p>Potto is currently free. If paid plans are introduced, the price, billing period and renewal terms will be shown before you buy, and purchases made through an app store follow that store’s billing and refund rules.</p>
        </>
      ),
    },
    {
      id: "third-party",
      title: "Third-Party Services",
      content: (
        <>
          <p>Potto runs on Cloudflare and uses OpenStreetMap, Open Food Facts, TheMealDB and ExchangeRate-API, and is distributed through the Apple App Store and Google Play. These providers have their own terms. See the <a href="/potto/policy/#services" className={legalLinkClass}>Privacy Policy</a> for what each one receives.</p>
        </>
      ),
    },
    {
      id: "ip",
      title: "Intellectual Property",
      content: (
        <>
          <p>The Potto name, design, software and original content are protected by intellectual-property laws. Using the app does not give you ownership of them.</p>
        </>
      ),
    },
    {
      id: "availability",
      title: "Service Availability",
      content: (
        <>
          <p>We aim to keep Potto available and reliable but cannot guarantee uninterrupted access. Features may change, be limited or be unavailable during maintenance, outages of providers we rely on, or product updates.</p>
        </>
      ),
    },
    {
      id: "liability",
      title: "Limitation of Liability",
      content: (
        <>
          <p>To the maximum extent allowed by law, Potto is not responsible for losses arising from reliance on automated suggestions, allergy warnings, nutrition or price estimates, menu readings, restaurant information or service interruptions. Nothing in these Terms limits consumer rights that cannot be waived by law.</p>
        </>
      ),
    },
    {
      id: "changes",
      title: "Changes to These Terms",
      content: (
        <>
          <p>We may update these Terms when the app or the law changes. The date at the top shows the latest revision. Continuing to use Potto after an update means the revised Terms apply.</p>
        </>
      ),
    },
    {
      id: "contact",
      title: "Contact",
      content: (
        <>
          <p>Questions about these Terms? Contact the Potto team.</p>
          <a href={`mailto:${contactEmail}`} className={legalLinkClass}>nganmaster13@gmail.com</a>
        </>
      ),
    },
  ],
};

const termsVi: LegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: "06/12/2026",
  introduction: (
    <>
      <p>Các quy định khi bạn dùng Potto để lên thực đơn ở nhà, đọc menu quán và chọn nơi ăn.</p>
      <p>Điều khoản sử dụng này là thỏa thuận giữa bạn và Potto về việc sử dụng ứng dụng Potto và các dịch vụ liên quan.</p>
      <p>Khi tạo tài khoản hoặc sử dụng Potto, bạn đồng ý với Điều khoản này và <a href="/potto/policy/" className={legalLinkClass}>Chính sách quyền riêng tư</a>. Nếu không đồng ý, vui lòng không sử dụng dịch vụ.</p>
    </>
  ),
  sections: [
    {
      id: "service",
      title: "Giới thiệu Potto",
      content: (
        <>
          <p>Potto giúp bạn ăn uống lành mạnh cả khi nấu ở nhà lẫn khi ăn ngoài:</p>
          <ul className="list-disc space-y-2 pl-5">
          <li><strong>Kế hoạch</strong> — thực đơn tuần theo mục tiêu calo, protein, ngân sách và số người trong nhà, kèm danh sách đi chợ.</li>
          <li><strong>Ăn ngoài</strong> — đọc menu quán từ ảnh chụp hoặc chữ dán vào, chấm điểm từng món cho riêng bạn, hỏi đáp về menu, tìm quán gần bạn và chọn quán hợp với cả nhóm.</li>
          <li><strong>Autopilot</strong> — khi bạn ăn ngoài, tự điều chỉnh các bữa còn lại trong ngày để bạn vẫn đúng mục tiêu.</li>
          <li><strong>Calo</strong> — nhật ký ăn uống, có thể ghi món bằng ảnh chụp.</li>
          <li><strong>Tủ lạnh</strong> — lưu danh sách nguyên liệu ở nhà, quét tủ lạnh và gợi ý món nấu được ngay.</li>
          </ul>
          <p>Potto là công cụ lập kế hoạch và cung cấp thông tin, không phải thiết bị y tế và không thay thế tư vấn y khoa hay dinh dưỡng chuyên môn.</p>
        </>
      ),
    },
    {
      id: "eligibility",
      title: "Ai được sử dụng Potto",
      content: (
        <>
          <p>Bạn phải từ 13 tuổi trở lên. Nếu chưa đủ tuổi thành niên theo quy định nơi bạn sống, bạn chỉ dùng Potto khi có sự đồng ý của cha mẹ hoặc người giám hộ.</p>
        </>
      ),
    },
    {
      id: "accounts",
      title: "Tài khoản của bạn",
      content: (
        <>
          <p>Bạn đăng nhập bằng email và mật khẩu. Hãy giữ mật khẩu bí mật; bạn chịu trách nhiệm về mọi hoạt động trên tài khoản của mình. Hãy báo cho chúng tôi nếu bạn nghi ngờ người khác đã truy cập tài khoản.</p>
          <p>Bạn có thể xóa vĩnh viễn tài khoản bất cứ lúc nào trong app: <strong>Hồ sơ → Xóa tài khoản</strong>. Việc xóa diễn ra ngay và không thể khôi phục — xem <a href="/potto/policy/" className={legalLinkClass}>Chính sách quyền riêng tư</a> để biết những gì bị xóa.</p>
        </>
      ),
    },
    {
      id: "ai",
      title: "Tính năng AI",
      content: (
        <>
          <p>Tính năng đọc menu, phân tích ảnh món ăn và ảnh tủ lạnh, và chat “Hỏi về menu này” sử dụng trí tuệ nhân tạo (AI). Kết quả của AI có thể sai hoặc thiếu: tên món có thể bị đọc nhầm, còn calo, dinh dưỡng, nguyên liệu và giá chỉ là ước tính.</p>
          <p>Để Potto miễn phí, mỗi tài khoản có giới hạn lượt dùng AI mỗi ngày (ví dụ số lần quét menu hay số câu hỏi chat). Khi hết lượt, tính năng tạm dừng tới ngày hôm sau hoặc chuyển sang ước tính đơn giản hơn.</p>
        </>
      ),
    },
    {
      id: "allergies",
      title: "An toàn thực phẩm & dị ứng",
      content: (
        <>
          <p>Cảnh báo dị ứng trong Potto dựa trên tên món, công thức phổ biến và những gì AI đọc được từ menu. Quán có thể thay đổi công thức và chúng tôi không thể biết nguy cơ nhiễm chéo, nên Potto không bao giờ khẳng định được một món hoàn toàn không chứa chất gây dị ứng.</p>
          <p className="rounded-lg border border-line bg-paper-2 p-4 font-medium text-ink"><strong>Nếu bạn bị dị ứng thực phẩm, hãy luôn hỏi lại nhân viên quán về thành phần trước khi gọi món.</strong></p>
          <p>Bạn chịu trách nhiệm kiểm tra thực phẩm có an toàn cho bản thân và cho người bạn nấu hoặc gọi món giúp hay không.</p>
        </>
      ),
    },
    {
      id: "estimates",
      title: "Dinh dưỡng, giá cả & thông tin quán",
      content: (
        <>
          <p>Calo, protein, tinh bột, chất béo, khẩu phần, chi phí bữa ăn và giá đi chợ đều là ước tính; con số thực tế phụ thuộc vào quán, thương hiệu, lượng dùng, cách nấu, nơi mua và giá thị trường.</p>
          <p>Danh sách quán gần bạn lấy từ OpenStreetMap (© những người đóng góp OpenStreetMap, giấy phép Open Database License) và có thể chưa cập nhật. Potto không liên kết với các quán được hiển thị.</p>
        </>
      ),
    },
    {
      id: "group",
      title: "Ăn cùng nhóm",
      content: (
        <>
          <p>Khi lên kế hoạch ăn cùng nhóm, bạn có thể nhập tên, ngân sách, chế độ ăn và dị ứng của người khác. Chỉ nhập những thông tin họ đồng ý chia sẻ, và chỉ dùng để chọn quán ăn chung.</p>
        </>
      ),
    },
    {
      id: "uploads",
      title: "Ảnh & nội dung bạn cung cấp",
      content: (
        <>
          <p>Chỉ tải lên ảnh menu, món ăn hoặc nguyên liệu mà bạn được phép sử dụng. Không tải lên giấy tờ, ảnh có người, hay nội dung trái pháp luật hoặc không liên quan đến đồ ăn.</p>
          <p>Bạn vẫn giữ quyền sở hữu nội dung mình tải lên. Bạn cho phép chúng tôi lưu trữ và xử lý nội dung đó chỉ để cung cấp tính năng bạn đang dùng.</p>
        </>
      ),
    },
    {
      id: "acceptable-use",
      title: "Sử dụng đúng mục đích",
      content: (
        <>
          <p>Bạn đồng ý không lạm dụng Potto, bao gồm các hành vi:</p>
          <ul className="list-disc space-y-2 pl-5">
          <li>truy cập trái phép tài khoản hoặc hệ thống;</li>
          <li>làm gián đoạn, quá tải dịch vụ hoặc lách giới hạn lượt dùng;</li>
          <li>thu thập dữ liệu hàng loạt bằng công cụ tự động;</li>
          <li>tải lên nội dung trái pháp luật hoặc gây hại;</li>
          <li>sao chép, bán lại hoặc dịch ngược các phần được bảo hộ của app.</li>
          </ul>
          <p>Chúng tôi có thể tạm khóa tài khoản vi phạm.</p>
        </>
      ),
    },
    {
      id: "paid",
      title: "Chi phí",
      content: (
        <>
          <p>Hiện tại Potto miễn phí. Nếu sau này có gói trả phí, giá, chu kỳ thanh toán và điều khoản gia hạn sẽ được hiển thị trước khi bạn mua, và giao dịch qua kho ứng dụng tuân theo quy định thanh toán, hoàn tiền của kho đó.</p>
        </>
      ),
    },
    {
      id: "third-party",
      title: "Dịch vụ bên thứ ba",
      content: (
        <>
          <p>Potto chạy trên Cloudflare, dùng dữ liệu từ OpenStreetMap, Open Food Facts, TheMealDB, ExchangeRate-API và được phân phối qua Apple App Store, Google Play. Các nhà cung cấp này có điều khoản riêng. Xem <a href="/potto/policy/#services" className={legalLinkClass}>Chính sách quyền riêng tư</a> để biết mỗi bên nhận được dữ liệu gì.</p>
        </>
      ),
    },
    {
      id: "ip",
      title: "Sở hữu trí tuệ",
      content: (
        <>
          <p>Tên Potto, thiết kế, phần mềm và nội dung gốc được pháp luật về sở hữu trí tuệ bảo hộ. Việc sử dụng app không chuyển quyền sở hữu các tài sản này cho bạn.</p>
        </>
      ),
    },
    {
      id: "availability",
      title: "Tính sẵn sàng của dịch vụ",
      content: (
        <>
          <p>Chúng tôi cố gắng để Potto luôn hoạt động ổn định nhưng không thể đảm bảo không bao giờ gián đoạn. Tính năng có thể thay đổi, bị giới hạn hoặc tạm ngừng khi bảo trì, khi nhà cung cấp gặp sự cố hoặc khi cập nhật sản phẩm.</p>
        </>
      ),
    },
    {
      id: "liability",
      title: "Giới hạn trách nhiệm",
      content: (
        <>
          <p>Trong phạm vi tối đa pháp luật cho phép, Potto không chịu trách nhiệm cho thiệt hại phát sinh từ việc dựa vào gợi ý tự động, cảnh báo dị ứng, ước tính dinh dưỡng hay giá cả, kết quả đọc menu, thông tin quán hoặc gián đoạn dịch vụ. Điều khoản này không hạn chế các quyền của người tiêu dùng mà pháp luật không cho phép từ bỏ.</p>
        </>
      ),
    },
    {
      id: "changes",
      title: "Thay đổi điều khoản",
      content: (
        <>
          <p>Chúng tôi có thể cập nhật Điều khoản khi app hoặc quy định pháp luật thay đổi. Ngày ở đầu trang cho biết lần sửa gần nhất. Tiếp tục dùng Potto sau khi cập nhật nghĩa là bạn chấp nhận Điều khoản mới.</p>
        </>
      ),
    },
    {
      id: "contact",
      title: "Liên hệ",
      content: (
        <>
          <p>Có câu hỏi về Điều khoản? Hãy liên hệ đội ngũ Potto.</p>
          <a href={`mailto:${contactEmail}`} className={legalLinkClass}>nganmaster13@gmail.com</a>
        </>
      ),
    },
  ],
};

const overviewEn: LegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: "December 6, 2026",
  introduction: (
    <>
      <p>Terms of Use, Privacy Policy and Support for the Potto app.</p>
      <ul className="space-y-4">
      <li><a href="/potto/terms/" className={legalLinkClass}>Terms of Use</a>
      <p className="text-base text-muted">Rules for using Potto, AI features and allergy safety.</p></li>
      <li><a href="/potto/policy/" className={legalLinkClass}>Privacy Policy</a>
      <p className="text-base text-muted">What we collect, how long we keep it and how to delete it.</p></li>
      <li><a href="/potto/support/" className={legalLinkClass}>Support</a>
      <p className="text-base text-muted">Contact the Potto team.</p></li>
      </ul>
    </>
  ),
  sections: [],
};

const supportEn: LegalDocument = {
  company: 'Potto',
  contactEmail,
  introduction: (
    <>
      <p>Help with the Potto app and your account.</p>
    </>
  ),
  sections: [
    {
      id: "contact",
      title: "Contact Potto",
      content: (
        <>
          <p>Email the Potto team for help with the app or questions about your account.</p>
          <a href={`mailto:${contactEmail}`} className={legalLinkClass}>nganmaster13@gmail.com</a>
        </>
      ),
    },
    {
      id: "account-deletion",
      title: "Account deletion",
      content: (
        <>
          <p>In the app, go to <strong>Profile → Delete account</strong>. See <a href="/potto/policy/#rights" className={legalLinkClass}>Your Choices &amp; Rights</a> for what is deleted.</p>
        </>
      ),
    },
  ],
};

const overviewVi: LegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: "06/12/2026",
  introduction: (
    <>
      <p>Điều khoản sử dụng, Chính sách quyền riêng tư và hỗ trợ cho ứng dụng Potto.</p>
      <ul className="space-y-4">
      <li><a href="/potto/terms/" className={legalLinkClass}>Điều khoản sử dụng</a>
      <p className="text-base text-muted">Quy định sử dụng Potto, tính năng AI và an toàn dị ứng.</p></li>
      <li><a href="/potto/policy/" className={legalLinkClass}>Chính sách quyền riêng tư</a>
      <p className="text-base text-muted">Dữ liệu được thu thập, lưu bao lâu và cách xóa.</p></li>
      <li><a href="/potto/support/" className={legalLinkClass}>Hỗ trợ</a>
      <p className="text-base text-muted">Liên hệ đội ngũ Potto.</p></li>
      </ul>
    </>
  ),
  sections: [],
};

const supportVi: LegalDocument = {
  company: 'Potto',
  contactEmail,
  introduction: (
    <>
      <p>Trợ giúp về ứng dụng Potto và tài khoản của bạn.</p>
    </>
  ),
  sections: [
    {
      id: "contact",
      title: "Liên hệ Potto",
      content: (
        <>
          <p>Hãy gửi email cho đội ngũ Potto nếu bạn cần trợ giúp khi dùng ứng dụng hoặc có câu hỏi về tài khoản.</p>
          <a href={`mailto:${contactEmail}`} className={legalLinkClass}>nganmaster13@gmail.com</a>
        </>
      ),
    },
    {
      id: "account-deletion",
      title: "Xóa tài khoản",
      content: (
        <>
          <p>Trong ứng dụng, vào <strong>Hồ sơ → Xóa tài khoản</strong>. Xem mục <a href="/potto/policy/#rights" className={legalLinkClass}>Lựa chọn &amp; quyền của bạn</a> để biết những dữ liệu nào sẽ bị xóa.</p>
        </>
      ),
    },
  ],
};

export const pottoPages: AppDocumentPage[] = [
  {
    route: "/potto",
    label: "Overview",
    title: "Legal",
    document: overviewEn,
    vietnamese: { label: "Tổng quan", title: "Pháp lý", document: overviewVi },
  },
  {
    route: "/potto/policy",
    label: "Privacy",
    title: "Privacy Policy",
    document: privacyEn,
    vietnamese: { label: "Quyền riêng tư", title: "Chính sách quyền riêng tư", document: privacyVi },
  },
  {
    route: "/potto/terms",
    label: "Terms",
    title: "Terms of Use",
    document: termsEn,
    vietnamese: { label: "Điều khoản", title: "Điều khoản sử dụng", document: termsVi },
  },
  {
    route: "/potto/support",
    label: "Support",
    title: "Support",
    document: supportEn,
    vietnamese: { label: "Hỗ trợ", title: "Hỗ trợ", document: supportVi },
  },
];
