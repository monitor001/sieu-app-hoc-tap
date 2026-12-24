// Chương trình "Vườn Lớn Khôn" — 7 miền phát triển toàn diện.
// Dữ liệu được viết theo dạng hàng gọn để dễ rà soát nội dung, sau đó được
// chuyển thành object và cân bằng vị trí đáp án đúng để bé không học vẹt.

export const DOMAINS = [
  {
    id: 'the-chat',
    name: 'Thể chất & Tự lập',
    shortName: 'Thể chất',
    icon: '🏃',
    color: '#16a34a',
    soft: '#dcfce7',
    goal: 'Vận động, dinh dưỡng, giấc ngủ, vệ sinh và tự chăm sóc bản thân.',
    apps: ['am-nhac-van-dong', 'be-kham-pha-3-tuoi'],
  },
  {
    id: 'ngon-ngu',
    name: 'Ngôn ngữ & Giao tiếp',
    shortName: 'Ngôn ngữ',
    icon: '💬',
    color: '#0284c7',
    soft: '#e0f2fe',
    goal: 'Nghe, nói, kể chuyện, đặt câu hỏi, đọc viết và trình bày ý kiến.',
    apps: ['ke-chuyen-theo-tranh', 'ke-chuyen-truoc-khi-ngu', 'chu-cai-tieng-viet'],
  },
  {
    id: 'tu-duy',
    name: 'Tư duy & Toán học',
    shortName: 'Tư duy',
    icon: '🧩',
    color: '#7c3aed',
    soft: '#ede9fe',
    goal: 'Số, hình, quy luật, quan sát, lập luận và giải quyết vấn đề.',
    apps: ['star-catch', 'art-kids'],
  },
  {
    id: 'cam-xuc',
    name: 'Cảm xúc & Xã hội',
    shortName: 'Cảm xúc',
    icon: '💛',
    color: '#db2777',
    soft: '#fce7f3',
    goal: 'Gọi tên và điều hòa cảm xúc, đồng cảm, hợp tác, ứng xử với bạn bè.',
    apps: ['khong-ai-hoan-hao-unicef', 'be-gau-loi-hay'],
  },
  {
    id: 'kham-pha',
    name: 'Khám phá Khoa học & Tự nhiên',
    shortName: 'Khám phá',
    icon: '🔬',
    color: '#0891b2',
    soft: '#cffafe',
    goal: 'Quan sát, thí nghiệm an toàn, hiểu thế giới sống và bảo vệ môi trường.',
    apps: ['be-kham-pha-3-tuoi', 'star-catch', 'truyen-tranh-co-tich'],
  },
  {
    id: 'sang-tao',
    name: 'Sáng tạo & Thẩm mỹ',
    shortName: 'Sáng tạo',
    icon: '🎨',
    color: '#ea580c',
    soft: '#ffedd5',
    goal: 'Âm nhạc, hội họa, tưởng tượng, kể chuyện và biểu đạt cái tôi.',
    apps: ['art-kids', 'am-nhac-van-dong', 'ke-chuyen-theo-tranh'],
  },
  {
    id: 'cong-dan',
    name: 'Công dân nhỏ & An toàn',
    shortName: 'Công dân nhỏ',
    icon: '🌏',
    color: '#b45309',
    soft: '#fef3c7',
    goal: 'Quy tắc an toàn, trách nhiệm, giúp đỡ cộng đồng, tiền và tiêu dùng.',
    apps: ['be-gau-an-toan', 'be-mit-qua-pho', 'be-gau-loi-hay'],
  },
];

export const AGE_TRACKS = [
  {
    id: '0-3',
    label: '0–3 tuổi',
    title: 'Ba mẹ chơi cùng con',
    subtitle: '14 hoạt động ngắn, không cần bé nhìn màn hình',
    emoji: '🍼',
    days: 14,
    parentLed: true,
  },
  {
    id: '3-5',
    label: '3–5 tuổi',
    title: 'Mầm nhỏ khám phá',
    subtitle: 'Học qua chơi, mỗi ngày một câu hỏi và một việc làm thật',
    emoji: '🐣',
    days: 28,
    parentLed: false,
  },
  {
    id: '6-8',
    label: '6–8 tuổi',
    title: 'Chồi xanh ham học',
    subtitle: 'Rèn tư duy, lời nói và thói quen tự lập tuổi tiểu học',
    emoji: '🎒',
    days: 28,
    parentLed: false,
  },
  {
    id: '8-11',
    label: '8–11 tuổi',
    title: 'Lớn khôn có trách nhiệm',
    subtitle: 'Lập luận, hợp tác, quản lý thời gian và đóng góp cho cộng đồng',
    emoji: '🚀',
    days: 28,
    parentLed: false,
  },
];

export const WEEK_THEMES = [
  { week: 1, title: 'Khám phá bản thân', note: 'Con là ai và cơ thể, cảm xúc của con.' },
  { week: 2, title: 'Chăm sóc & gia đình', note: 'Tự chăm sóc mình và yêu thương người thân.' },
  { week: 3, title: 'Kết nối & hợp tác', note: 'Chơi, học và giải quyết việc chung với người khác.' },
  { week: 4, title: 'Thế giới & lớn lên', note: 'Hiểu thế giới, bảo vệ môi trường và sống có trách nhiệm.' },
];

// [band, day, domain, title, lead, question, options, explain, doNow, parentTip, appId, minutes]
const QUIZ_ROWS = [
  // ───────────── 3–5 tuổi ─────────────
  ['3-5', 1, 'the-chat', 'Vươn vai như mèo con', 'Sáng nay mình cùng bắt chước chú mèo con để cơ thể thật dẻo dai nhé.', 'Động tác nào giúp cơ thể mềm dẻo và tỉnh táo hơn?', ['Vươn vai, gập người nhẹ nhàng', 'Ngồi xem ti vi cả ngày', 'Nhịn uống nước'], 'Vận động nhẹ làm máu lưu thông và cơ thể dẻo dai. Ngồi lâu, nhịn nước làm người mệt hơn.', 'Bắt chước 5 động tác con mèo: vươn vai, cong lưng, rướn người, bước nhẹ, thở sâu. Mỗi động tác 3 lần.', 'Ba mẹ làm mẫu cùng con và khen sự cố gắng, không cần ép con đúng hoàn hảo.', 'am-nhac-van-dong', 7],
  ['3-5', 2, 'ngon-ngu', 'Kể chuyện bằng ba câu', 'Hôm nay con đã làm gì vui? Mình kể lại thành ba câu cho ba mẹ nghe nhé.', 'Khi kể chuyện, con nên nói thế nào?', ['Nói to, rõ và kể theo thứ tự', 'Nói thật nhanh cho xong', 'Chỉ nói một chữ'], 'Người nghe hiểu mình khi mình nói rõ, đủ ý và kể theo trình tự.', 'Kể: Ai? Đã làm gì? Sau đó thế nào? Ba mẹ chỉ hỏi thêm để con nói tiếp.', 'Nghe đến hết câu rồi mới hỏi; ghi lại một câu hay của con để đọc lại buổi tối.', 'ke-chuyen-theo-tranh', 8],
  ['3-5', 3, 'tu-duy', 'Tìm cặp giống nhau', 'Mình cùng tìm những món đồ giống nhau quanh nhà và đếm thật to nhé.', 'Có 3 quả táo, thêm 1 quả táo nữa. Tất cả là mấy quả?', ['4 quả', '3 quả', '5 quả'], '3 quả thêm 1 quả là 4 quả. Con có thể đếm từng quả để kiểm tra.', 'Lấy 5 cái thìa, xếp thành 2 nhóm: 3 cái và 2 cái. Hỏi con gộp lại được mấy cái.', 'Cho con chạm và đếm đồ thật thay vì chỉ nhìn hình; khen cả cách con sửa khi đếm sai.', 'star-catch', 7],
  ['3-5', 4, 'cam-xuc', 'Gương mặt cảm xúc', 'Khuôn mặt mình có thể kể chuyện vui, buồn, lo lắng và tức giận đấy.', 'Khi con vui, khuôn mặt con thường thế nào?', ['Mắt sáng, miệng cười', 'Luôn cau mày', 'Không có cảm giác gì'], 'Niềm vui thường hiện qua ánh mắt, nụ cười và giọng nói hào hứng.', 'Ba mẹ làm gương mặt vui, buồn, ngạc nhiên; con đoán tên cảm xúc và làm lại.', 'Dạy con nói “Con đang vui/buồn/lo” thay vì chỉ nói “Con không biết”, mỗi ngày vài lần.', 'khong-ai-hoan-hao-unicef', 7],
  ['3-5', 5, 'kham-pha', 'Chiếc lá kỳ diệu', 'Mình ra vườn nhặt một chiếc lá và xem nó có gì lạ nhé.', 'Lá cây cần gì để lớn lên?', ['Ánh sáng và nước', 'Kẹo ngọt', 'Bóng tối hoàn toàn'], 'Cây dùng ánh sáng, nước và không khí để tạo thức ăn và lớn lên.', 'Nhặt 3 chiếc lá khác nhau: so màu, sờ mặt lá, tìm gân lá. Hỏi con chiếc nào to hơn.', 'Hỏi câu mở: “Con thấy gì?” rồi mới giải thích; giữ lá làm “bộ sưu tập” khô.', 'be-kham-pha-3-tuoi', 10],
  ['3-5', 6, 'sang-tao', 'Vẽ niềm vui', 'Hôm nay con sẽ vẽ một điều làm con vui nhất. Màu gì cũng được nhé!', 'Con có thể dùng màu gì để vẽ niềm vui?', ['Màu con thích và thấy vui', 'Chỉ một màu buồn', 'Không được dùng màu'], 'Không có một màu “đúng” cho cảm xúc; con được chọn màu và nét phù hợp với mình.', 'Vẽ tự do trong 10 phút. Ba mẹ hỏi: “Bức này kể điều gì?” và viết lại lời con.', 'Khen quá trình và ý tưởng, tránh so sánh tranh của con với tranh mẫu.', 'art-kids', 10],
  ['3-5', 7, 'cong-dan', 'Ổ điện không phải đồ chơi', 'Ổ điện và dây điện có thể gây nguy hiểm. Mình học cách tránh xa nhé.', 'Khi thấy ổ điện, con nên làm gì?', ['Không chạm vào, gọi người lớn', 'Cắm que vào chơi', 'Đổ nước vào'], 'Ổ điện có điện rất nguy hiểm. Con chỉ quan sát từ xa và gọi người lớn khi cần.', 'Cùng con chỉ ra ổ điện, dây sạc và dùng câu “Dừng lại – không chạm – gọi người lớn”.', 'Che ổ điện thấp bằng nắp an toàn; tuyệt đối không để con thử cắm vật lạ.', 'be-gau-an-toan', 7],
  ['3-5', 8, 'the-chat', 'Giờ đi ngủ thần kỳ', 'Buổi tối có một “nghi thức ngủ ngon” giúp con dễ ngủ và sáng dậy vui hơn.', 'Việc nào giúp con ngủ ngon?', ['Đánh răng, đi vệ sinh, nghe truyện nhẹ', 'Chơi đuổi bắt ầm ĩ', 'Uống thật nhiều nước ngọt'], 'Trình tự yên tĩnh báo cho cơ thể biết đã đến giờ ngủ; vận động mạnh và nước ngọt làm con khó ngủ.', 'Chọn 3 việc lặp lại mỗi tối: đánh răng, kể một câu chuyện ngắn, tắt đèn và thở chậm 3 lần.', 'Giữ giờ ngủ – thức đều đặn kể cả cuối tuần; phòng ngủ tối, mát và bớt màn hình.', 'ke-chuyen-truoc-khi-ngu', 8],
  ['3-5', 9, 'ngon-ngu', 'Hai lời kỳ diệu', '“Cảm ơn” và “xin lỗi” là hai câu giúp mọi người gần nhau hơn.', 'Bạn cho con mượn bút, con nói gì?', ['Cảm ơn bạn', 'Không nói gì', 'Đòi thêm bút nữa'], 'Nói lời cảm ơn thể hiện con biết trân trọng việc người khác làm cho mình.', 'Đóng vai: bạn cho bút, làm rơi đồ, con đưa hộp màu. Tập nói câu phù hợp và nhìn vào mắt.', 'Ba mẹ nói lời cảm ơn với con và với nhau để con học qua gương mẫu.', 'be-gau-loi-hay', 7],
  ['3-5', 10, 'tu-duy', 'Chia bánh công bằng', 'Có bánh ngọt, mình cùng chia sao cho ai cũng vui nhé.', 'Có 4 cái bánh chia cho 2 bạn. Mỗi bạn được mấy cái?', ['2 cái', '3 cái', '4 cái'], '4 cái chia đều cho 2 bạn: mỗi bạn 2 cái. Chia đều là các phần bằng nhau.', 'Chia 4 quả nho khô cho 2 cái chén, rồi 6 quả nho cho 3 chén. Đếm lại cho con xem.', 'Dùng “chia đều” khi dọn bàn ăn; đừng biến thành bài kiểm tra, hãy để con tự điều chỉnh.', 'be-kham-pha-3-tuoi', 7],
  ['3-5', 11, 'cam-xuc', 'Cơn giận của con', 'Ai cũng có lúc giận. Giận không xấu, nhưng mình cần cách để không làm đau mình và người khác.', 'Khi tức giận, con nên làm gì?', ['Hít thở sâu rồi nói ra', 'Đánh bạn', 'Ném đồ chơi'], 'Hít thở chậm giúp cơ thể dịu lại; nói “Con đang giận vì...” để người lớn hiểu và giúp.', 'Tập “bông hoa – ngọn nến”: hít như ngửi hoa 3 giây, thở như thổi nến 4 giây, lặp 3 lần.', 'Đặt tên cảm xúc cho con khi con đang giận, đợi con dịu rồi mới nhắc quy tắc “không đánh, không phá”.', 'be-gau-loi-hay', 8],
  ['3-5', 12, 'kham-pha', 'Nổi hay chìm?', 'Mình thả thử vài món đồ vào chậu nước và đoán xem món nào nổi nhé.', 'Vật nào có thể nổi trên nước?', ['Chiếc lá', 'Viên đá', 'Cái thìa sắt'], 'Vật nhẹ, rỗng hoặc giữ nhiều không khí thường nổi; đá và sắt nặng hơn nên chìm.', 'Thử chiếc lá, nắp nhựa, viên sỏi, thìa inox. Trước mỗi lần thả, con giơ tay chọn “nổi/chìm”.', 'Dùng chậu nước thấp, cạnh con; đặt câu hỏi “Con đoán vì sao?” thay vì đưa đáp án ngay.', 'be-kham-pha-3-tuoi', 10],
  ['3-5', 13, 'sang-tao', 'Nhịp điệu bàn tay', 'Mình không cần nhạc cụ cầu kỳ vẫn tạo được âm thanh vui tai.', 'Con có thể tạo âm thanh bằng gì?', ['Vỗ tay, vỗ đùi, gõ thìa', 'Chỉ có ti vi', 'Không có gì'], 'Cơ thể và đồ vật quanh nhà đều có thể tạo nhịp; âm thanh là cách con kể chuyện bằng nhịp điệu.', 'Vỗ tay nhanh – chậm – to – nhỏ; hát một câu đồng dao và vỗ theo 4 nhịp.', 'Không cần đúng nhịp ngay; khuyến khích con sáng tạo kiểu gõ và nghe lại cùng nhau.', 'am-nhac-van-dong', 7],
  ['3-5', 14, 'cong-dan', 'Việc nhà của con', 'Mỗi người trong nhà cùng góp sức thì nhà mình gọn và ấm áp hơn.', 'Chơi xong, con nên làm gì?', ['Cất đồ chơi vào đúng chỗ', 'Bỏ đó đi ngủ', 'Đẩy sang góc khác'], 'Cất đồ sau khi chơi giúp lần sau con tìm thấy ngay và giữ nhà sạch, an toàn.', 'Chọn 1 việc vừa sức: cất đồ chơi, xếp dép, mang bát của mình vào bồn. Làm cùng ba mẹ.', 'Dán hình ảnh từng việc ở nơi con thấy; khen việc con làm thay vì chỉ nhắc lỗi.', 'be-gau-loi-hay', 7],
  ['3-5', 15, 'the-chat', 'Một chân qua cầu', 'Mình dán một “cây cầu” bằng băng dính dưới sàn và cùng đi thật khéo nhé.', 'Khi chơi vận động, điều gì quan trọng?', ['Bình tĩnh, giữ thăng bằng và nhường bạn', 'Chen lên trước', 'Không cần nhìn'], 'Đi chậm, nhìn phía trước và giữ thăng bằng giúp con ít ngã; chơi công bằng giúp bạn vui.', 'Đi trên đường thẳng, đi kiễng chân, đi bằng gót chân; sau đó đổi vai để con làm “trọng tài”.', 'Khoảng trống an toàn, không để vật cản; khen con kiên trì thay vì chỉ khen thắng.', 'am-nhac-van-dong', 10],
  ['3-5', 16, 'ngon-ngu', 'Hỏi vì sao', 'Mỗi câu hỏi “vì sao” là một cánh cửa mở ra điều mới.', 'Muốn biết điều gì đó, con hỏi thế nào?', ['Vì sao...? Làm thế nào...?', 'Không hỏi ai', 'Chỉ hét lên'], 'Hỏi bằng câu đầy đủ giúp người khác hiểu con muốn biết gì và trả lời dễ hơn.', 'Chọn một đồ vật, hỏi 3 câu: “Cái này là gì? Dùng để làm gì? Vì sao nó như vậy?”', 'Trả lời “ba mẹ chưa biết, mình cùng tìm nhé” cũng là cách nuôi dưỡng ham học.', 'be-kham-pha-3-tuoi', 8],
  ['3-5', 17, 'tu-duy', 'Xếp hình tìm quy luật', 'Mình cùng xếp hình theo tiếng vỗ tay: một, hai, một, hai... nhé.', 'Tròn, vuông, tròn, vuông... tiếp theo là hình gì?', ['Hình tròn', 'Hình tam giác', 'Hình vuông'], 'Quy luật lặp lại “tròn – vuông” nên sau hình vuông là hình tròn.', 'Xếp 6 hình bằng nút áo hoặc que: đỏ – xanh – đỏ – xanh, người sau đoán và xếp tiếp.', 'Bắt đầu với quy luật 2 bước, để con tự tạo quy luật và ba mẹ làm “người đoán”.', 'star-catch', 8],
  ['3-5', 18, 'cam-xuc', 'Lắng nghe bạn', 'Bạn đang buồn, mình có thể làm một việc nhỏ để bạn thấy đỡ buồn hơn.', 'Bạn đang buồn, con có thể làm gì?', ['Đến gần, hỏi thăm và an ủi', 'Cười thật to', 'Lấy đồ của bạn'], 'Đồng cảm là nhận ra bạn đang buồn và làm điều nhẹ nhàng, không phải lúc nào cũng cần nói nhiều.', 'Đóng vai hai tình huống: bạn buồn vì làm rơi kẹo, bạn buồn vì bị trêu. Tập nói câu tử tế.', 'Hỏi con “Nếu con là bạn, con muốn được đối xử thế nào?” sau mỗi câu chuyện.', 'khong-ai-hoan-hao-unicef', 8],
  ['3-5', 19, 'kham-pha', 'Trồng một mầm cây', 'Mình gieo một hạt đậu nhỏ và chăm nó mỗi ngày, xem điều gì sẽ xảy ra.', 'Con cần làm gì để hạt nảy mầm?', ['Gieo vào đất, tưới nước, để nơi có nắng', 'Bỏ hạt vào hộp kín', 'Chỉ ngắm hạt'], 'Hạt cần nước, không khí và hơi ấm; khi mọc mầm cây cần ánh sáng để lớn.', 'Gieo 3 hạt đậu vào chậu nhỏ, tưới ẩm mỗi ngày, đặt cạnh cửa sổ. Vẽ lại mỗi 2 ngày.', 'Tưới vừa đủ, không ngập; để con quan sát thay vì làm hộ, kể cả khi quên tưới.', 'be-kham-pha-3-tuoi', 10],
  ['3-5', 20, 'sang-tao', 'Kể chuyện bằng tranh', 'Một câu chuyện có thể bắt đầu từ ba bức tranh con tự vẽ.', 'Con có thể kể một câu chuyện bằng cách nào?', ['Vẽ tranh rồi kể', 'Chỉ đọc chữ', 'Không nói gì'], 'Tranh giúp con nhớ trình tự và tự tin kể; lời kể làm bức tranh sống động hơn.', 'Gấp đôi tờ giấy thành 3 khung, vẽ: mở đầu – điều gì xảy ra – kết thúc. Kể cho ba mẹ nghe.', 'Ghi âm giọng con kể để nghe lại; không sửa lời con, chỉ hỏi thêm chi tiết.', 'ke-chuyen-theo-tranh', 10],
  ['3-5', 21, 'cong-dan', 'Đi đường cùng ba mẹ', 'Ra đường có rất nhiều điều mới, mình cùng nhớ cách đi an toàn nhé.', 'Khi đi trên đường, con phải làm gì?', ['Nắm tay người lớn, đi trên vỉa hè', 'Tự chạy sang đường', 'Đi giữa lòng đường'], 'Nắm tay người lớn và đi đúng phần đường giúp con không bị khuất tầm nhìn và tránh xe.', 'Đi bộ 5 phút: chỉ vỉa hè, vạch sang đường, đèn giao thông; con giơ tay khi thấy xe dừng.', 'Luôn nắm tay hoặc dùng dây an toàn; giải thích ngắn “vì sao” thay vì chỉ nói “không được”.', 'be-mit-qua-pho', 8],
  ['3-5', 22, 'the-chat', 'Một ngày khỏe mạnh', 'Hôm nay mình chọn một bữa ăn nhiều màu sắc và một hoạt động ngoài trời nhé.', 'Bữa ăn nào giúp con lớn nhanh?', ['Có rau, cơm, thịt hoặc cá và trái cây', 'Chỉ bánh kẹo', 'Chỉ nước ngọt'], 'Cơ thể cần nhiều nhóm chất: rau, đạm, tinh bột và trái cây; bánh kẹo, nước ngọt chỉ nên ít.', 'Cùng con xếp “đĩa 3 màu”: xanh (rau), nâu (cơm/bánh mì), đỏ/cam (cá, trứng, cà rốt). Chọn 1 món cho bữa tối.', 'Cho con chọn trong 2 lựa chọn lành mạnh; không dùng đồ ngọt làm phần thưởng khi con ăn rau.', 'be-kham-pha-3-tuoi', 8],
  ['3-5', 23, 'ngon-ngu', 'Con muốn kể điều này', 'Có một điều con muốn ba mẹ nghe. Mình tập mở lời thật rõ nhé.', 'Khi muốn kể điều hay, con bắt đầu thế nào?', ['Con muốn kể cho ba mẹ nghe...', 'Bịt miệng ba mẹ', 'Giật điện thoại'], 'Lời mở đầu lịch sự giúp ba mẹ chú ý và con dễ được lắng nghe hơn.', 'Tập nói “Ba mẹ ơi, con muốn kể...” trước khi kể. Ba mẹ đặt điện thoại xuống, nhìn con và nghe.', 'Mỗi ngày dành 5 phút “giờ con nói”; không ngắt lời, khen câu con đặt được.', 'be-gau-loi-hay', 7],
  ['3-5', 24, 'tu-duy', 'Sắp xếp buổi sáng', 'Buổi sáng có nhiều việc. Mình sắp xếp để không bị vội nhé.', 'Việc nào nên làm trước khi đi học?', ['Đánh răng, mặc quần áo, ăn sáng', 'Xem ti vi thật lâu', 'Chơi đồ chơi rải khắp nhà'], 'Làm việc cần thiết trước giúp con có thời gian, không phải chạy vội và ít quên đồ.', 'Vẽ 3 hình: đánh răng, mặc áo, ăn sáng. Con xếp thứ tự và dán lên tường.', 'Cho con tự chọn thứ tự các việc trong khung giờ cố định; nhắc bằng hình thay vì mệnh lệnh.', 'am-nhac-van-dong', 8],
  ['3-5', 25, 'cam-xuc', 'Thử lại khi chưa được', 'Có việc khó, nhưng “chưa được” không có nghĩa là “không bao giờ được”.', 'Khi chưa ghép được hình, con nên làm gì?', ['Hít thở, thử lại hoặc nhờ giúp', 'Bỏ cuộc và khóc mãi', 'Xé hình'], 'Hít thở giúp bình tĩnh; thử cách khác hoặc nhờ giúp là bước học quan trọng, không phải yếu đuối.', 'Chọn một câu đố vừa sức; con thử 2 cách, ba mẹ gợi ý 1 câu hỏi, không cầm tay làm hộ.', 'Khen “Con đã thử cách mới” thay vì “Con giỏi quá”; bình thường hóa việc sai và sửa.', 'khong-ai-hoan-hao-unicef', 8],
  ['3-5', 26, 'kham-pha', 'Trái Đất cần con giúp', 'Những việc nhỏ mỗi ngày cũng làm Trái Đất sạch và xanh hơn.', 'Việc nào giúp Trái Đất sạch hơn?', ['Vứt rác đúng chỗ, tiết kiệm nước', 'Xả nước liên tục', 'Bẻ cành cây'], 'Rác đúng chỗ và dùng nước tiết kiệm giữ môi trường sạch; cây cối cần được bảo vệ.', 'Đi nhặt 5 mẩu rác nhỏ trong sân (có găng tay), tắt vòi nước khi đánh răng, tưới cây bằng nước rửa rau.', 'Giải thích tác động ngắn gọn và để con tự làm; ghi lại “việc xanh” con đã làm hôm nay.', 'art-kids', 8],
  ['3-5', 27, 'sang-tao', 'Đồ chơi từ hộp giấy', 'Chiếc hộp giấy cũ có thể trở thành xe, nhà hay con rối.', 'Con có thể làm gì với hộp giấy cũ?', ['Làm ô tô, ngôi nhà hoặc con rối', 'Chỉ có thể vứt đi', 'Không làm được gì'], 'Đồ cũ có thể được tái sử dụng bằng trí tưởng tượng; đó là cách con sáng tạo và tiết kiệm.', 'Chuẩn bị hộp giấy, băng dính, bút màu. Con chọn làm gì, ba mẹ chỉ giúp phần cắt khó.', 'Để con dẫn dắt ý tưởng; chấp nhận sản phẩm chưa đẹp để con dám làm lại.', 'art-kids', 12],
  ['3-5', 28, 'cong-dan', 'Điều con muốn làm cho mọi người', 'Một việc tốt nhỏ hôm nay có thể làm người khác vui cả ngày.', 'Con có thể giúp ai hôm nay?', ['Giúp bà xách đồ, chia đồ chơi với bạn', 'Chỉ nghĩ cho mình', 'Bắt nạt bạn nhỏ'], 'Giúp đỡ vừa sức làm cộng đồng tốt hơn và dạy con biết quan tâm.', 'Chọn 1 việc: giúp bà, chia đồ chơi, an ủi bạn. Vẽ mặt cười cho “việc tốt” đó.', 'Ghi lại việc tốt của con mỗi tối; không thưởng bằng tiền, hãy kể lại niềm vui con mang đến.', 'be-gau-loi-hay', 7],

  // ───────────── 6–8 tuổi ─────────────
  ['6-8', 1, 'the-chat', 'Cơ thể khỏe, tâm trí vui', 'Một ngày học hiệu quả bắt đầu từ cơ thể được chăm sóc tử tế.', 'Cách nào giúp con tỉnh táo nhất trước giờ học?', ['Ngủ đủ, ăn sáng và vận động nhẹ', 'Ngủ 4 tiếng rồi uống nước ngọt', 'Xem màn hình đến sát giờ'], 'Giấc ngủ đủ, bữa sáng và vận động nhẹ giúp não bộ tập trung; thiếu ngủ và quá nhiều đường làm con mệt hơn.', 'Làm 3 phút vận động: 10 lần nhón gót, 10 lần vươn vai, 5 lần ngồi đứng. Đo nhịp tim trước và sau.', 'Cố định giờ ngủ, sáng: cho con tự chọn 1 trong 2 bữa sáng lành mạnh.', 'am-nhac-van-dong', 7],
  ['6-8', 2, 'ngon-ngu', 'Kể chuyện có ba phần', 'Một câu chuyện hay có mở đầu, diễn biến và kết thúc. Mình thử kể lại chuyện hôm qua nhé.', 'Câu chuyện mạch lạc cần gì?', ['Mở đầu, diễn biến, kết thúc', 'Chỉ kể đoạn hay nhất', 'Nói thật nhanh cho xong'], 'Người nghe theo dõi được khi các sự việc được kể theo trình tự và có ý nghĩa.', 'Kể lại một việc trong ngày bằng 3 câu: “Đầu tiên... Sau đó... Cuối cùng...”. Ba mẹ hỏi thêm 1 câu.', 'Ghi âm lời kể, cùng nghe lại và chỉ 1 điểm con làm tốt, 1 điểm có thể rõ hơn.', 'ke-chuyen-theo-tranh', 8],
  ['6-8', 3, 'tu-duy', 'Quy luật và con số', 'Các con số quanh ta thường có quy luật. Mình cùng tìm nhé.', '2, 4, 6, ... số tiếp theo là số nào?', ['8', '7', '9'], 'Mỗi số tăng thêm 2, nên sau 6 là 8. Quy luật là “cộng thêm 2”.', 'Tạo 3 dãy số: cộng 2, cộng 3, trừ 1. Con điền số còn thiếu và giải thích quy luật.', 'Hỏi “Vì sao con nghĩ vậy?” thay vì chỉ chấm đúng/sai; khuyến khích con tạo quy luật của riêng mình.', 'star-catch', 8],
  ['6-8', 4, 'cam-xuc', 'Hiểu cảm xúc của mình', 'Cơ thể thường “báo trước” cảm xúc cho mình biết.', 'Khi tim đập nhanh, tay nắm chặt, con có thể đang cảm thấy gì?', ['Tức giận hoặc lo lắng', 'Rất buồn ngủ', 'Không có cảm xúc nào'], 'Tim đập nhanh, thở gấp, tay nắm chặt là dấu hiệu cơ thể chuẩn bị cho cảm xúc mạnh như giận, lo hoặc sợ.', 'Vẽ “thang cảm xúc” 1–5, ghi dấu hiệu cơ thể ở mỗi mức. Chọn cách làm dịu phù hợp.', 'Dạy con gọi tên cảm xúc trước khi xử lý hành vi; cùng con chọn một “góc bình tĩnh”.', 'khong-ai-hoan-hao-unicef', 8],
  ['6-8', 5, 'kham-pha', 'Vì sao quả cam nổi, cam bóc vỏ chìm?', 'Một thí nghiệm nhỏ có thể giải thích điều tưởng như vô lý.', 'Vì sao quả cam còn vỏ nổi nhưng quả cam bóc vỏ lại chìm?', ['Vỏ giữ nhiều không khí làm quả nhẹ hơn', 'Quả bóc vỏ nặng hơn Trái Đất', 'Nước đổi màu'], 'Vỏ cam xốp, giữ nhiều không khí nên cả quả nhẹ hơn nước; khi bóc vỏ, phần thịt đặc hơn nên chìm.', 'Thả quả cam còn vỏ và quả cam bóc vỏ vào bát nước. Ghi dự đoán, kết quả và giải thích bằng lời con.', 'Dùng nước sạch, khăn lau; hỏi “Con có thể thử thêm vật gì để kiểm tra ý tưởng?”.', 'be-kham-pha-3-tuoi', 10],
  ['6-8', 6, 'sang-tao', 'Vẽ bằng cảm xúc', 'Màu sắc và nét vẽ có thể kể cảm xúc mà lời nói chưa kịp nói.', 'Con muốn vẽ “bình yên”. Lựa chọn nào hợp lý nhất?', ['Màu nhẹ, nét chậm, hình ảnh con thích', 'Luôn dùng màu đen và nét gắt', 'Không cần suy nghĩ gì'], 'Không có quy tắc tuyệt đối, nhưng màu và nét thường đi cùng cảm giác con muốn truyền tải.', 'Vẽ 2 bức: “bình yên” và “năng lượng”. Sau đó đặt tên và kể trong 30 giây.', 'Hỏi về lựa chọn màu và cảm giác khi vẽ; treo tranh ở nơi con thấy.', 'art-kids', 10],
  ['6-8', 7, 'cong-dan', 'An toàn điện trong nhà', 'Điện giúp nhà mình sáng và tiện nghi, nhưng cần được tôn trọng.', 'Con thấy dây điện bị hở. Con nên làm gì?', ['Không chạm, báo người lớn ngay', 'Lấy kéo cắt thử', 'Dùng tay kéo ra'], 'Dây hở có thể gây điện giật. Con cần tránh xa và báo người lớn có chuyên môn.', 'Cùng con đi kiểm tra 3 điểm: ổ cắm, dây sạc, ấm đun nước. Đánh dấu chỗ cần người lớn xử lý.', 'Không để con tự sửa điện; dạy con câu “Dừng lại – báo người lớn” và biết số cứu hộ.', 'be-gau-an-toan', 8],
  ['6-8', 8, 'the-chat', 'Ngủ đủ để học tốt', 'Ngủ không phải thời gian lãng phí; đó là lúc cơ thể và trí nhớ được sạc pin.', 'Trẻ 6–8 tuổi cần ngủ khoảng mấy tiếng mỗi đêm?', ['9–12 tiếng', '4–5 tiếng', '14–16 tiếng'], 'Khuyến nghị cho trẻ 6–12 tuổi là khoảng 9–12 giờ ngủ mỗi đêm tùy từng trẻ.', 'Cùng con tính giờ đi ngủ để đủ 9–10 tiếng. Thử 7 ngày và ghi lại cảm giác buổi sáng.', 'Tắt màn hình 1 giờ trước ngủ; phòng ngủ chỉ để ngủ, học và chơi ở nơi khác.', 'am-nhac-van-dong', 7],
  ['6-8', 9, 'ngon-ngu', 'Nói lời khó nói', 'Xin lỗi đúng cách cần lời nói và hành động sửa chữa.', 'Con làm vỡ cốc của bạn. Con nên nói gì?', ['Mình xin lỗi, mình cùng dọn và nhờ người lớn giúp', 'Không phải lỗi của mình', 'Nói bạn tự dọn'], 'Một lời xin lỗi tử tế gồm: nhận lỗi, nói xin lỗi, sửa hoặc giúp khắc phục.', 'Đóng vai 2 tình huống: làm vỡ cốc, quên mang vở cho bạn. Tập câu xin lỗi và hành động sửa sai.', 'Khen con khi con nhận lỗi; người lớn cũng nên xin lỗi con khi mình sai.', 'be-gau-loi-hay', 8],
  ['6-8', 10, 'tu-duy', 'Chia đều và phần dư', 'Không phải lúc nào cũng chia hết. Mình học cách nhận ra phần còn dư.', '9 viên bi chia đều cho 4 bạn: mỗi bạn 2 viên, còn thừa mấy viên?', ['1 viên', '2 viên', '0 viên'], '4 bạn × 2 viên = 8 viên. 9 − 8 = 1 viên dư. Phép chia 9 : 4 = 2 dư 1.', 'Dùng 9 nút áo chia cho 4 chén. Ghi lại: mỗi chén 2, dư 1. Thử với 10 và 11 nút.', 'Cho con chia bánh, bút, đồ chơi thật; nói “dư” là bình thường, không phải lỗi.', 'be-kham-pha-3-tuoi', 8],
  ['6-8', 11, 'cam-xuc', 'Hạ nhiệt cơn giận', 'Khi giận, cơ thể nóng lên. Mình cần một kế hoạch để hạ nhiệt an toàn.', 'Bước nào giúp con bình tĩnh lại?', ['Hít vào 4 nhịp, thở ra 6 nhịp, uống nước', 'Hét thật to vào mặt bạn', 'Đập đồ'], 'Thở chậm kích hoạt cơ thể bình tĩnh; rời khỏi tình huống một chút giúp con không hành động bốc đồng.', 'Tập “4–6”: hít 4 giây, thở 6 giây, 5 lần. Viết 3 việc con có thể làm khi giận.', 'Cùng con lập “kế hoạch hạ nhiệt” treo ở nhà; nhắc kế hoạch, không dán nhãn con là “đứa hay giận”.', 'be-gau-loi-hay', 8],
  ['6-8', 12, 'kham-pha', 'Nước đi đâu khi nắng lên?', 'Vũng nước ngoài sân biến mất. Nước không mất đi, nó đổi chỗ đấy.', 'Vũng nước biến mất sau trời nắng. Nước đi đâu?', ['Bốc hơi vào không khí', 'Chảy xuống tâm Trái Đất', 'Bị gió mang cả vũng đi'], 'Nắng làm nước bay hơi thành hơi nước trôi trong không khí; hơi nước gặp lạnh sẽ thành mây và mưa.', 'Làm thí nghiệm: đặt 2 cốc nước bằng nhau, một cốc đậy nilon, để chỗ nắng 2 giờ. So sánh mực nước.', 'Đánh dấu mực nước bằng băng dính; hỏi con vì sao cốc đậy kín lại khác cốc hở.', 'be-kham-pha-3-tuoi', 12],
  ['6-8', 13, 'sang-tao', 'Nhịp và ô nhịp', 'Âm nhạc có nhịp điệu như bước chân đều đặn.', 'Một ô nhịp 4/4 có 4 phách. Nếu mỗi phách con vỗ tay một lần thì vỗ mấy lần?', ['4 lần', '2 lần', '8 lần'], 'Nhịp 4/4 có 4 phách trong mỗi ô nhịp. Vỗ một lần mỗi phách là 4 lần.', 'Hát “Cả nhà thương nhau”, vỗ tay theo phách. Sau đó vỗ nhanh gấp đôi ở mỗi phách.', 'Không cần nhạc cụ; dùng thìa, hộp giấy và cơ thể. Cùng con nghe và bắt nhịp.', 'am-nhac-van-dong', 9],
  ['6-8', 14, 'cong-dan', 'Việc nhà vừa sức', 'Tự làm việc vừa sức giúp con tự tin và biết giúp gia đình.', 'Việc nào con có thể tự làm?', ['Xếp quần áo, dọn bàn ăn, tưới cây', 'Nấu cả bữa ăn một mình', 'Sửa ổ điện'], 'Chọn việc an toàn, vừa sức và được người lớn hướng dẫn là cách tốt để rèn tự lập.', 'Chọn 1 việc cố định trong 7 ngày: dọn bàn, xếp quần áo hoặc tưới cây. Đánh dấu mỗi ngày làm.', 'Giao việc theo khả năng, đừng làm hộ khi con chậm; ghi nhận đóng góp của con.', 'be-gau-loi-hay', 8],
  ['6-8', 15, 'the-chat', 'Vận động và hợp tác', 'Chơi đồng đội vui nhất khi mọi người đều được tham gia.', 'Khi chơi đồng đội, điều gì giúp đội vui và thắng tốt hơn?', ['Phân vai, lắng nghe, khích lệ nhau', 'Chỉ một bạn chơi', 'Đổ lỗi khi thua'], 'Phân công rõ, lắng nghe và khích lệ giúp đội phối hợp tốt; đổ lỗi làm mọi người mất tinh thần.', 'Chơi chuyền bóng 3 người: đếm số lần chuyền không rơi trong 1 phút. Bàn cách cải thiện lần sau.', 'Khen cách con hợp tác; cho con thử vai trò đội trưởng và người hỗ trợ.', 'am-nhac-van-dong', 10],
  ['6-8', 16, 'ngon-ngu', 'Kể lại một sự việc', 'Kể lại rõ ràng giúp người nghe hình dung được câu chuyện.', 'Kể lại một sự việc rõ ràng cần trả lời các câu hỏi nào?', ['Ai, khi nào, ở đâu, việc gì, vì sao', 'Chỉ kể kết quả', 'Chỉ nói cảm xúc'], 'Năm câu hỏi Ai – Khi nào – Ở đâu – Việc gì – Vì sao giúp câu chuyện đủ ý và có trình tự.', 'Kể về một tiết học đáng nhớ trong 1 phút. Ba mẹ ghi lại, sau đó con bổ sung chi tiết còn thiếu.', 'Hỏi con “Còn gì nữa?” thay vì “Kể thiếu rồi”; dạy con sắp xếp theo thời gian.', 'ke-chuyen-theo-tranh', 9],
  ['6-8', 17, 'tu-duy', 'Lập trình bằng mũi tên', 'Lập trình là viết các bước rõ ràng để hoàn thành một việc.', 'Mũi tên “→ → ↑” nghĩa là đi thế nào?', ['Tiến 2 ô rồi lên 1 ô', 'Lùi 2 ô rồi xuống 1 ô', 'Sang phải 1 ô rồi lên 2 ô'], 'Mỗi mũi tên là một bước. Hai mũi tên sang phải là tiến 2 ô, một mũi tên lên là lên 1 ô.', 'Vẽ lưới 4×4, đặt đích. Con viết 4–6 mũi tên để bạn/ba mẹ đi theo. Thử sửa khi đi sai.', 'Bắt đầu bằng lưới 3×3; dùng mũi tên giấy để con sửa chương trình khi gặp vật cản.', 'star-catch', 10],
  ['6-8', 18, 'cam-xuc', 'Đặt mình vào vị trí bạn', 'Đồng cảm là hiểu cảm giác của người khác mà không phải chịu đựng thay họ.', 'Bạn bị trêu. Con nên làm gì?', ['Nói với bạn trêu dừng lại, an ủi bạn, báo người lớn nếu cần', 'Cười cùng', 'Quay video'], 'Im lặng có thể khiến bạn thấy đơn độc; lên tiếng tử tế và báo người lớn khi cần là hành động đồng cảm.', 'Đọc 2 tình huống và hỏi: “Bạn đang cảm thấy gì? Con có thể làm gì an toàn?” Thực hành câu nói.', 'Đừng bắt con làm “anh hùng” một mình; dạy con tìm người lớn và giữ an toàn cho bản thân.', 'khong-ai-hoan-hao-unicef', 9],
  ['6-8', 19, 'kham-pha', 'Hạt nảy mầm cần gì?', 'Mình gieo hạt và thử thay đổi một điều kiện để xem điều gì xảy ra.', 'Điều kiện nào cần cho hạt nảy mầm?', ['Nước, không khí và hơi ấm', 'Chỉ có đất khô', 'Chỉ có bóng tối'], 'Hạt nảy mầm cần nước, không khí và nhiệt độ ấm; ánh sáng cần hơn khi cây đã mọc lá.', 'Gieo 4 hạt đậu: đủ nước, khô, ngập nước, để lạnh. Dự đoán và quan sát sau 5 ngày.', 'Cho con tự ghi nhật ký; nếu hạt không nảy, hỏi “Vì sao?” thay vì vội kết luận.', 'be-kham-pha-3-tuoi', 12],
  ['6-8', 20, 'sang-tao', 'Truyện tranh 4 khung', 'Bốn khung tranh có thể kể một câu chuyện hoàn chỉnh.', 'Bốn khung tranh nên sắp thế nào?', ['Theo trình tự mở đầu → diễn biến → kết thúc', 'Đảo lộn tùy ý', 'Chỉ cần khung đẹp nhất'], 'Trình tự giúp người đọc hiểu được nguyên nhân và kết quả của câu chuyện.', 'Gấp tờ A4 thành 4 khung. Vẽ một câu chuyện không lời, sau đó kể cho ba mẹ và nhờ ba mẹ đoán.', 'Để con tự viết lời thoại; nhắc con thêm cảm xúc cho nhân vật.', 'ke-chuyen-theo-tranh', 12],
  ['6-8', 21, 'cong-dan', 'An toàn giao thông chủ động', 'An toàn không chỉ là “đi đúng”, mà còn là quan sát và phòng tránh.', 'Khi qua đường có vạch sang đường và đèn người đi bộ màu xanh, con nên làm gì?', ['Quan sát xe dừng hẳn, đi cùng người lớn/nhóm rồi qua', 'Chạy thật nhanh', 'Vừa đi vừa xem điện thoại'], 'Đèn xanh cho phép đi nhưng con vẫn cần nhìn xe dừng hẳn và bỏ điện thoại để quan sát.', 'Đi bộ qua một vạch sang đường gần nhà, dừng – nhìn – nghe – qua. Con chỉ 3 nguy cơ có thể gặp.', 'Luôn nhắc “nhìn trái – phải – trái”; không nghe tai nghe khi sang đường.', 'be-mit-qua-pho', 9],
  ['6-8', 22, 'the-chat', 'Đĩa ăn nhiều màu', 'Bữa ăn đủ chất không cần cầu kỳ, chỉ cần đa dạng màu sắc.', 'Đĩa ăn cân bằng nên có gì?', ['Rau xanh, đạm, tinh bột, trái cây và nước', 'Chỉ cơm trắng', 'Chỉ nước ngọt và bánh'], 'Mỗi nhóm thực phẩm cung cấp chất khác nhau; đa dạng giúp cơ thể đủ năng lượng và vi chất.', 'Cùng con xếp đĩa thật: 1/2 rau trái cây, 1/4 đạm, 1/4 tinh bột. Chọn món cho bữa tối.', 'Không dán nhãn “thực phẩm xấu”; dạy tỉ lệ và tần suất, cho con tham gia nấu một món đơn giản.', 'be-kham-pha-3-tuoi', 9],
  ['6-8', 23, 'ngon-ngu', 'Đặt câu hỏi hay', 'Câu hỏi hay mở ra điều mới, câu hỏi đóng chỉ cần “có/không”.', 'Câu hỏi nào giúp con hiểu sâu hơn?', ['Vì sao...? Nếu... thì sao?', 'Đúng không?', 'Có phải không?'], 'Câu hỏi “vì sao”, “như thế nào”, “nếu... thì sao” mời người khác giải thích và suy luận.', 'Chọn một chủ đề con thích, viết 3 câu hỏi mở và hỏi ba mẹ. Ghi lại câu trả lời hay nhất.', 'Khen câu hỏi của con; đôi khi trả lời “Con nghĩ sao?” để con tự lập luận.', 'be-gau-loi-hay', 8],
  ['6-8', 24, 'tu-duy', 'Thời gian và tiền', 'Quản lý thời gian và tiền là kỹ năng có thể học từ tiểu học.', 'Con có 20.000đ, mua vở 12.000đ. Con còn bao nhiêu?', ['8.000đ', '10.000đ', '18.000đ'], '20.000 − 12.000 = 8.000đ. Tiền còn lại nên được đếm lại và cất cẩn thận.', 'Cho con 20.000đ đi chợ cùng ba mẹ, tự chọn 2 món và tính tiền thừa. Ghi vào sổ chi tiêu nhỏ.', 'Cho tiền tiêu vặt định kỳ và để con quyết định; dạy phân biệt “cần” và “muốn”.', 'be-gau-loi-hay', 9],
  ['6-8', 25, 'cam-xuc', 'Khi chưa làm được', 'Có những việc khó, nhưng cách con nói với chính mình sẽ quyết định con có thử tiếp không.', 'Khi chưa làm được, con nên nghĩ thế nào?', ['Mình chưa làm được – mình sẽ thử cách khác', 'Mình dốt mãi mãi', 'Không cần cố gắng'], '“Chưa” cho thấy còn có thể học; tìm cách khác hoặc nhờ giúp giúp con tiến bộ.', 'Viết 2 câu “Mình chưa... nhưng mình có thể...”. Chọn 1 việc khó và thử 2 cách khác nhau.', 'Khen nỗ lực và chiến lược; kể câu chuyện người lớn từng sai và học lại.', 'khong-ai-hoan-hao-unicef', 8],
  ['6-8', 26, 'kham-pha', 'Rác đi đâu?', 'Mỗi món rác có con đường riêng. Mình học cách giảm rác từ đầu.', 'Việc nào giảm rác nhất?', ['Mang bình nước riêng, dùng túi vải', 'Mua thêm chai nhựa', 'Vứt rác xuống sông'], 'Giảm rác ngay từ khi mua đồ là cách hiệu quả nhất; tái sử dụng và phân loại giúp rác được xử lý đúng cách.', 'Kiểm tra thùng rác nhà mình trong 1 ngày, phân loại: nhựa, giấy, rác hữu cơ. Chọn 1 thay đổi để giảm rác.', 'Cùng con tập phân loại tại nhà; giải thích “tái chế cần nơi xử lý phù hợp”, không chỉ bỏ vào thùng.', 'art-kids', 10],
  ['6-8', 27, 'sang-tao', 'Sáng chế từ đồ tái chế', 'Một chai nhựa cũ có thể trở thành hệ thống tưới cây đơn giản.', 'Bước nào quan trọng khi làm đồ tái chế an toàn?', ['Rửa sạch, cắt gọn và nhờ người lớn nếu dùng vật sắc', 'Dùng dao nhọn một mình', 'Không cần vệ sinh'], 'Đồ cũ cần rửa sạch; vật sắc cần người lớn hỗ trợ để tránh đứt tay.', 'Làm bình tưới từ chai nhựa: ba mẹ đục lỗ nắp, con vẽ trang trí và thử tưới một chậu cây.', 'Giao phần cắt cho người lớn, để con làm phần thiết kế và thử nghiệm.', 'art-kids', 12],
  ['6-8', 28, 'cong-dan', 'Dự án nhỏ giúp cộng đồng', 'Một việc tốt được lên kế hoạch sẽ bền vững hơn một lời hứa.', 'Một dự án nhỏ tốt nhất nên bắt đầu thế nào?', ['Tìm một việc vừa sức, lên kế hoạch ngắn, rủ người cùng làm', 'Chờ người khác làm', 'Nghĩ thật lớn rồi không làm'], 'Việc vừa sức, có thời hạn và người đồng hành giúp con hoàn thành và thấy mình có ích.', 'Chọn 1 việc: nhặt rác sân trường, tặng sách cũ, chăm chậu cây lớp. Lên 3 bước và làm trong tuần.', 'Để con tự chọn việc và làm chủ; ba mẹ hỗ trợ an toàn, không biến thành “thành tích”.', 'be-gau-loi-hay', 10],

  // ───────────── 8–11 tuổi ─────────────
  ['8-11', 1, 'the-chat', 'Sức khỏe là nền tảng', 'Học giỏi cần một cơ thể khỏe và một tinh thần đủ năng lượng.', 'Cách sắp xếp nào tốt nhất cho một ngày học?', ['Ngủ đủ, ăn sáng, vận động 20–30 phút và nghỉ xen kẽ', 'Học liên tục 4 giờ không nghỉ', 'Chơi game đến 2 giờ sáng'], 'Ngủ đủ, dinh dưỡng, vận động và nghỉ xen kẽ giúp duy trì sự tập trung và sức khỏe lâu dài.', 'Thử 25 phút học – 5 phút vận động nhẹ trong 3 vòng. Ghi lại cảm giác trước và sau.', 'Cùng con lập lịch tuần có thời gian ngủ, học, vận động và giải trí; để con tự điều chỉnh.', 'am-nhac-van-dong', 8],
  ['8-11', 2, 'ngon-ngu', 'Thuyết trình 1 phút', 'Nói ngắn, rõ và có ví dụ thuyết phục hơn là nói thật nhiều.', 'Một bài nói 1 phút nên có gì?', ['Một ý chính, ví dụ, mở đầu và kết rõ ràng', 'Đọc hết từ tờ giấy', 'Nói thật nhanh 5 ý'], 'Một ý chính rõ, ví dụ cụ thể và kết luận giúp người nghe nhớ điều con muốn truyền đạt.', 'Chọn một món đồ con thích, thuyết trình 1 phút: “Mình thích... vì... Ví dụ... Nên mình...”.', 'Quay video 1 phút để con tự nghe lại; góp ý 1 điều tốt và 1 điều có thể rõ hơn.', 'ke-chuyen-theo-tranh', 9],
  ['8-11', 3, 'tu-duy', 'Tính toán trong đời sống', 'Toán không chỉ ở lớp; nó ở mọi nơi khi mình mua sắm.', 'Con mua 3 quyển vở giá 8.000đ/quyển, đưa 50.000đ. Con được trả lại bao nhiêu?', ['26.000đ', '24.000đ', '32.000đ'], '3 quyển giá: 3 × 8.000 = 24.000đ. Tiền thừa: 50.000 − 24.000 = 26.000đ.', 'Cùng con đi mua 3 món, tự tính tổng và tiền thừa trước khi thanh toán. Đối chiếu với hoá đơn.', 'Để con tự trả tiền ở quầy khi an toàn; dạy con kiểm tra hoá đơn và tiền thừa.', 'be-gau-loi-hay', 8],
  ['8-11', 4, 'cam-xuc', 'Cảm xúc và cơ thể', 'Cơ thể là “bảng thông báo” của cảm xúc. Biết đọc nó giúp con chủ động hơn.', 'Ba dấu hiệu cơ thể thường gặp khi căng thẳng là gì?', ['Tim đập nhanh, thở gấp, bụng cồn cào', 'Chỉ thấy vui', 'Không có dấu hiệu nào'], 'Khi căng thẳng, cơ thể có thể báo bằng tim đập nhanh, thở gấp, bụng khó chịu hoặc đau đầu.', 'Ghi 3 dấu hiệu của con khi căng thẳng và 3 hành động giúp con bình tĩnh. Chọn một hành động thử ngay.', 'Dạy con chiến lược “1 phút”: rời màn hình, thở chậm, uống nước, rồi quay lại vấn đề.', 'khong-ai-hoan-hao-unicef', 9],
  ['8-11', 5, 'kham-pha', 'Quan sát và suy luận', 'Khoa học bắt đầu từ một câu hỏi và một quan sát cẩn thận.', 'Cây trên bậu cửa sổ nghiêng về phía ánh sáng. Vì sao?', ['Cây mọc hướng về phía ánh sáng', 'Cây sợ cửa', 'Nước chỉ có ở cửa sổ'], 'Cây có xu hướng hướng về nguồn sáng để quang hợp; đây là hiện tượng hướng sáng.', 'Đặt 2 chậu cây cùng loại: một cạnh cửa sổ, một trong góc tối 5 ngày. Quan sát hướng mọc và giải thích.', 'Cho con tự đặt giả thuyết và ghi kết quả; đừng vội sửa nếu kết quả khác dự đoán.', 'be-kham-pha-3-tuoi', 12],
  ['8-11', 6, 'sang-tao', 'Thiết kế nhân vật', 'Một nhân vật hay không phải người hoàn hảo, mà là người có mục tiêu và biết vượt khó.', 'Nhân vật có sức mạnh cần thêm điều gì để câu chuyện thuyết phục?', ['Mục tiêu, điểm yếu và cách vượt khó', 'Chỉ sức mạnh vô địch', 'Không cần câu chuyện'], 'Điểm yếu và thử thách tạo ra xung đột, giúp nhân vật trưởng thành và người đọc đồng cảm.', 'Vẽ một nhân vật: tên, 1 sức mạnh, 1 điểm yếu, 1 mục tiêu. Viết 3 câu về một trở ngại nhân vật gặp.', 'Hỏi “Nhân vật của con sẽ làm gì khi thất bại?” để con phát triển câu chuyện, không chỉ tô màu.', 'art-kids', 12],
  ['8-11', 7, 'cong-dan', 'An toàn số', 'Điện thoại, mạng xã hội là công cụ, nhưng con cần biết ranh giới an toàn.', 'Người lạ nhắn tin xin ảnh hoặc địa chỉ nhà. Con nên làm gì?', ['Không trả lời, chụp lại và báo người lớn', 'Gửi ảnh để giữ lịch sự', 'Hẹn gặp một mình'], 'Thông tin cá nhân, ảnh riêng tư và cuộc gặp một mình với người lạ trên mạng đều có thể nguy hiểm.', 'Cùng con kiểm tra cài đặt riêng tư của 1 ứng dụng; tập câu từ chối và cách chặn, báo cáo.', 'Không dọa cấm đoán; nói rõ “ba mẹ sẽ giúp con xử lý, không mắng con” để con dám báo.', 'be-gau-an-toan', 10],
  ['8-11', 8, 'the-chat', 'Ngủ, màn hình và trí nhớ', 'Giấc ngủ giúp não sắp xếp lại điều đã học trong ngày.', 'Vì sao nên tắt màn hình khoảng 1 giờ trước khi ngủ?', ['Ánh sáng xanh và nội dung kích thích làm khó ngủ', 'Chỉ để tiết kiệm điện', 'Vì màn hình luôn nóng'], 'Ánh sáng màn hình và nội dung hấp dẫn làm não khó đi vào giấc ngủ, khiến giấc ngủ ngắn và chập chờn hơn.', 'Thử “1 giờ không màn hình” trước ngủ trong 3 tối: đọc sách giấy, kể chuyện, nghe nhạc nhẹ. Ghi lại cảm giác.', 'Sạc thiết bị ngoài phòng ngủ; cùng con chọn một hoạt động thay thế trước ngủ.', 'ke-chuyen-truoc-khi-ngu', 8],
  ['8-11', 9, 'ngon-ngu', 'Phản hồi và xin lỗi', 'Nhận phản hồi đúng cách giúp con mạnh lên, không yếu đi.', 'Khi bạn góp ý đúng, con nên làm gì?', ['Cảm ơn, xem điều nào đúng để sửa', 'Cãi lại bằng mọi giá', 'Im lặng mãi'], 'Phản hồi là thông tin để cải thiện. Cảm ơn và chọn điều hợp lý để sửa giúp con trưởng thành.', 'Nhờ ba mẹ góp ý 1 điều về một sản phẩm con làm. Con hỏi lại để hiểu, chọn 1 điểm sửa và thử lại.', 'Tách hành vi khỏi con người: “Việc này chưa rõ” thay vì “Con kém”. Con cũng được góp ý người lớn.', 'be-gau-loi-hay', 9],
  ['8-11', 10, 'tu-duy', 'Tỉ lệ và chia phần', 'Tỉ lệ giúp mình hiểu và so sánh các phần của một tổng.', 'Chia 12 cái bánh cho 4 bạn, mỗi bạn được 1/4 số bánh. Mỗi bạn được mấy cái?', ['3 cái', '4 cái', '2 cái'], '1/4 của 12 là 12 : 4 = 3. Mỗi bạn được 3 cái bánh.', 'Chia một chiếc bánh pizza giấy thành 4, 8 phần bằng nhau. Tô 1/4 và 1/8, so sánh phần nào lớn hơn.', 'Nấu ăn là cách học phân số tự nhiên: đong 1/2 cốc, 1/4 thìa; để con tự đọc công thức.', 'be-kham-pha-3-tuoi', 9],
  ['8-11', 11, 'cam-xuc', 'Điều hòa cảm xúc mạnh', 'Cảm xúc mạnh không xấu, nhưng hành động lúc mạnh nhất có thể gây hậu quả.', 'Cách nào giúp con xử lý giận dữ an toàn?', ['Nhận biết dấu hiệu, tạm rời 1 phút, hít thở, nói nhu cầu', 'Đập cửa', 'Nhắn tin giận dỗi mãi'], 'Nhận biết sớm và tạm rời giúp con không hành động bốc đồng; sau đó con có thể nói điều mình cần.', 'Viết “bản đồ giận dữ”: dấu hiệu, điều làm con dịu, câu con sẽ nói. Thực hành một lần với tình huống giả định.', 'Cùng con thống nhất tín hiệu xin tạm dừng; tôn trọng khi con cần 1 phút, không đuổi theo để mắng.', 'khong-ai-hoan-hao-unicef', 10],
  ['8-11', 12, 'kham-pha', 'Thí nghiệm công bằng', 'Để biết một yếu tố có tác dụng, mình cần thay đổi chỉ một yếu tố và giữ các yếu tố khác giống nhau.', 'Để kiểm tra cây có cần ánh sáng, cách làm nào đúng nhất?', ['Hai cây giống nhau: một có nắng, một trong tối, cùng nước và đất', 'Chỉ trồng một cây', 'Tưới nước khác nhau cho mỗi cây'], 'So sánh công bằng cần giữ các điều kiện khác giống nhau và chỉ thay đổi điều đang muốn kiểm tra.', 'Trồng 2 chậu giống nhau: một cạnh cửa sổ, một trong tủ tối, cùng tưới nước. Ghi dự đoán và kết quả sau 5–7 ngày.', 'Dạy con gọi tên biến “giống nhau” và “khác nhau”; nhấn mạnh một thí nghiệm không chứng minh tuyệt đối.', 'be-kham-pha-3-tuoi', 12],
  ['8-11', 13, 'sang-tao', 'Nhịp và cảm thụ âm nhạc', 'Mỗi bài hát có nhịp điệu, và mình có thể học cách nghe nhịp ấy.', 'Một bài hát có nhịp 3/4, mỗi ô nhịp có mấy phách?', ['3 phách', '4 phách', '2 phách'], 'Chữ số phía trên trong nhịp chỉ số phách trong mỗi ô nhịp: 3/4 có 3 phách, mỗi phách là một nốt đen.', 'Nghe một bài hát thiếu nhi, đếm “một – hai – ba” theo nhịp. Thử vỗ 2 phách mạnh hơn phách còn lại.', 'Không cần học nhạc lý khô khan; nghe và bắt nhịp bằng cơ thể trước, giải thích sau.', 'am-nhac-van-dong', 9],
  ['8-11', 14, 'cong-dan', 'Tự lập với việc nhà', 'Tự lập là biết làm việc vừa sức và hiểu vì sao việc đó quan trọng.', 'Con được giao nấu cơm. Việc nào an toàn và đúng cách?', ['Nhờ người lớn hướng dẫn trước, dùng khăn lót tay khi mở nồi', 'Mở nắp nồi bằng tay trần', 'Để nồi cạnh mép bàn'], 'Bếp và hơi nóng có thể gây bỏng; người lớn cần hướng dẫn, dùng khăn lót và để nồi ở vị trí an toàn.', 'Cùng con nấu một món đơn giản: con đong gạo, rửa rau; ba mẹ phụ trách dao, lửa và nồi nóng.', 'Tăng dần việc theo kỹ năng; đừng giao việc nguy hiểm rồi bỏ mặc. Ghi nhận sự tự lập.', 'be-gau-loi-hay', 10],
  ['8-11', 15, 'the-chat', 'Vận động, thua và trưởng thành', 'Thể thao dạy con điều mà sách vở khó dạy: thắng không kiêu, thua không nản.', 'Khi đội thua, cách nào giúp con trưởng thành?', ['Phân tích điều làm tốt/chưa tốt, khen đối thủ, rút kinh nghiệm', 'Đổ lỗi cho bạn', 'Bỏ không chơi nữa'], 'Phân tích trận đấu, tôn trọng đối thủ và rút kinh nghiệm giúp con tiến bộ và giữ tinh thần thể thao.', 'Sau một trận chơi, hỏi 3 câu: “Điều gì tốt? Điều gì chưa tốt? Lần sau thử gì?”. Ghi 1 điều vào sổ.', 'Khen sự hợp tác và nỗ lực, không chỉ kết quả; làm gương khi người lớn thua.', 'am-nhac-van-dong', 10],
  ['8-11', 16, 'ngon-ngu', 'Lập luận thuyết phục', 'Thuyết phục không phải nói to hơn, mà là đưa lý do tốt và lắng nghe người khác.', 'Ý kiến thuyết phục cần gì?', ['Luận điểm, lý do, ví dụ và lắng nghe ý kiến khác', 'Nói to hơn người khác', 'Lặp đi lặp lại cùng một câu'], 'Một lập luận tốt có ý kiến rõ, lý do, ví dụ và biết lắng nghe để trao đổi.', 'Chọn một vấn đề gia đình (giờ dùng màn hình, việc nhà). Viết 3 lý do và trình bày 1 phút, sau đó nghe ba mẹ phản hồi.', 'Tổ chức “họp gia đình” 10 phút mỗi tuần; mỗi người có lượt nói và lượt nghe.', 'be-gau-loi-hay', 10],
  ['8-11', 17, 'tu-duy', 'Logic và lập trình', 'Mình dùng logic để phân biệt điều chắc chắn với điều chỉ có thể.', 'Nếu trời mưa thì mang áo mưa. Trời không mưa. Có thể kết luận gì?', ['Không thể kết luận chắc chắn phải mang áo mưa', 'Chắc chắn phải mang áo mưa', 'Chắc chắn không cần mang gì'], 'Mệnh đề “nếu mưa thì mang áo mưa” không nói gì khi trời không mưa; vì vậy không thể kết luận chắc chắn.', 'Viết 3 câu “Nếu... thì...”. Tìm trường hợp “vế đầu sai” và xem vế sau có bắt buộc không. Thử trò chơi suy luận.', 'Dùng ví dụ đời thường; đừng biến thành bài logic khô khan. Khuyến khích con tự tạo câu đố.', 'star-catch', 10],
  ['8-11', 18, 'cam-xuc', 'Xung đột và hòa giải', 'Xung đột là bình thường; điều quan trọng là mình giải quyết thế nào.', 'Hai bạn tranh nhau một quyển truyện. Con có thể làm gì?', ['Gợi ý chia lượt, bốc thăm hoặc tìm hoạt động chung', 'Giật lấy', 'Mách để bạn bị phạt'], 'Thương lượng và tìm giải pháp cùng thắng giúp cả hai giữ được mối quan hệ và học cách hợp tác.', 'Đóng vai 2 tình huống tranh đồ. Tập câu: “Mình đang muốn... Bạn muốn... Mình cùng thử... được không?”', 'Đừng vội làm trọng tài; hỏi mỗi bạn muốn gì và cùng tìm giải pháp, chỉ can thiệp khi có bạo lực.', 'khong-ai-hoan-hao-unicef', 10],
  ['8-11', 19, 'kham-pha', 'Hệ sinh thái trong chậu', 'Một chậu cây nhỏ cũng là một hệ sinh thái cần được cân bằng.', 'Muốn cây khỏe, ngoài nước còn cần gì?', ['Đất thoát nước, ánh sáng phù hợp và không tưới quá nhiều', 'Tưới liên tục cho ngập chậu', 'Đặt trong tủ kín'], 'Rễ cần không khí; đất thoát nước và tưới vừa phải giúp rễ không bị úng. Ánh sáng phù hợp giúp cây quang hợp.', 'Quan sát một chậu cây: đất, rễ, lá, côn trùng. Vẽ sơ đồ “ai cần ai” và tìm 1 việc để chăm cây tốt hơn.', 'Đừng chỉ nói “tưới nước”; cho con sờ đất và quan sát lá để tự quyết định khi nào cần tưới.', 'be-kham-pha-3-tuoi', 12],
  ['8-11', 20, 'sang-tao', 'Sáng tạo có thông điệp', 'Một tác phẩm hay truyền được một thông điệp mà người xem nhớ.', 'Một tác phẩm về bảo vệ nước nên được làm thế nào?', ['Chọn thông điệp rõ, hình ảnh phù hợp và gây cảm xúc', 'Viết thật nhiều chữ nhỏ', 'Chép lại bài mẫu'], 'Thông điệp rõ, hình ảnh phù hợp và cảm xúc giúp người xem hiểu và ghi nhớ hơn là nhiều chữ.', 'Làm poster A4: 1 câu thông điệp (dưới 10 chữ), 1 hình ảnh chính, 1 hành động cụ thể. Trưng bày ở nhà.', 'Hỏi con muốn người xem làm gì sau khi xem; góp ý về thông điệp, không áp đặt phong cách.', 'art-kids', 12],
  ['8-11', 21, 'cong-dan', 'An toàn giao thông chủ động', 'Khi lớn hơn, con cần dự đoán nguy hiểm trước khi nó xảy ra.', 'Đi xe đạp thế nào là an toàn nhất?', ['Đội mũ bảo hiểm, đi đúng làn, có đèn phản quang', 'Đi ngược chiều cho nhanh', 'Vừa đạp vừa nghe tai nghe to'], 'Mũ bảo hiểm, đúng làn, đèn phản quang và quan sát giúp giảm nguy cơ tai nạn; tai nghe làm con không nghe được xe.', 'Cùng con kiểm tra xe đạp: phanh, lốp, đèn, mũ. Đi một vòng an toàn và chỉ 3 tình huống cần dừng lại.', 'Không cho trẻ dưới 12 tuổi đi xe đạp ra đường lớn một mình; dạy con dừng lại khi không chắc chắn.', 'be-mit-qua-pho', 10],
  ['8-11', 22, 'the-chat', 'Dinh dưỡng và sức bền', 'Bữa sáng tốt giúp con học buổi sáng mà không bị “hết pin” giữa chừng.', 'Bữa sáng nào giúp con học tốt hơn?', ['Cơm hoặc bánh mì, trứng/sữa và trái cây', 'Chỉ nước ngọt', 'Không ăn sáng'], 'Bữa sáng cân bằng có tinh bột, đạm và trái cây giúp ổn định đường huyết và cung cấp năng lượng cho não.', 'Cùng con chuẩn bị bữa sáng 3 ngày: chọn 1 món tinh bột, 1 món đạm, 1 trái cây. Chụp lại và so sánh cảm giác buổi học.', 'Chuẩn bị nguyên liệu từ tối hôm trước để con tự làm phần đơn giản; tránh dùng đồ ngọt để “thưởng”.', 'be-kham-pha-3-tuoi', 9],
  ['8-11', 23, 'ngon-ngu', 'Tranh biện và lắng nghe', 'Lắng nghe ý kiến trái chiều là kỹ năng của người biết tư duy.', 'Khi nghe ý kiến trái chiều, con nên làm gì?', ['Tóm tắt lại ý bạn để hiểu, rồi nêu lý do của mình', 'Ngắt lời ngay', 'Bịt tai'], 'Tóm tắt giúp xác nhận mình hiểu đúng; sau đó nêu lý do một cách tôn trọng để đối thoại.', 'Chọn một chủ đề (nên/không nên dùng điện thoại trong bữa ăn). Mỗi người nói 1 phút, người kia phải tóm tắt trước khi phản hồi.', 'Khen con khi con nói “Mình hiểu bạn muốn..., nhưng mình nghĩ...” thay vì chỉ khen thắng tranh luận.', 'be-gau-loi-hay', 10],
  ['8-11', 24, 'tu-duy', 'Kế hoạch và ngân sách', 'Lập kế hoạch giúp con biết tiền và thời gian của mình đi đâu.', 'Con có 50.000đ, muốn mua sách 30.000đ và tiết kiệm 10.000đ. Còn lại bao nhiêu?', ['10.000đ', '20.000đ', '30.000đ'], '50.000 − 30.000 − 10.000 = 10.000đ. Phần còn lại có thể để dự phòng hoặc tiết kiệm thêm.', 'Lập kế hoạch chi tiêu 1 tuần với 50.000đ: cột “cần”, “muốn”, “tiết kiệm”. Ghi lại thực tế cuối tuần.', 'Cho con quản lý khoản tiền nhỏ và được sai; trò chuyện về quảng cáo, giá trị và sự cần thiết.', 'be-gau-loi-hay', 9],
  ['8-11', 25, 'cam-xuc', 'Tư duy phát triển', 'Khả năng thay đổi nhờ học hỏi và luyện tập, không phải cố định từ khi sinh ra.', 'Khi gặp bài khó, câu nói nào giúp con tiến bộ?', ['Mình chưa làm được, mình thử cách khác', 'Mình không bao giờ làm được', 'Bài này vô nghĩa'], 'Câu “chưa” giữ niềm tin vào khả năng học hỏi và mở ra hành động: thử cách khác hoặc nhờ giúp.', 'Chọn một kỹ năng con chưa làm được (vẽ, bơi, đàn). Luyện 10 phút/ngày trong 5 ngày, ghi lại điều tiến bộ.', 'Kể về một lỗi của chính ba mẹ và cách ba mẹ học lại; khen chiến lược và sự kiên trì.', 'khong-ai-hoan-hao-unicef', 8],
  ['8-11', 26, 'kham-pha', 'Môi trường và lựa chọn', 'Mỗi lựa chọn tiêu dùng là một bình chọn cho thế giới con muốn sống.', 'Lựa chọn nào giảm rác nhựa nhất?', ['Dùng bình nước riêng và hộp cơm', 'Mua nước đóng chai mỗi ngày', 'Dùng túi ni lông một lần'], 'Dùng đồ bền, dùng lại nhiều lần giảm rác nhựa ngay từ nguồn; tái chế chỉ là giải pháp sau cùng.', 'Trong 1 tuần, ghi lại số chai nhựa/túi ni lông nhà mình dùng. Chọn 1 thay đổi và đo lại tuần sau.', 'Cùng con thực hành thay vì chỉ nghe; nói về rác thải đúng nơi, không đổ lỗi cá nhân.', 'art-kids', 9],
  ['8-11', 27, 'sang-tao', 'Thiết kế giải pháp', 'Sáng tạo không chỉ là tạo ra đồ vật mới, mà là giải quyết một vấn đề.', 'Để giải quyết việc đồ chơi để bừa, giải pháp bền vững là gì?', ['Tạo nhãn/hộp cố định và quy tắc dọn sau khi chơi', 'Mua thêm thật nhiều đồ chơi', 'Cất hết đồ chơi không cho chơi'], 'Giải pháp bền vững tấn công nguyên nhân: chỗ để rõ ràng và thói quen dọn, thay vì chỉ thêm đồ hoặc cấm đoán.', 'Thiết kế lại góc đồ chơi: đo kích thước, vẽ sơ đồ, làm nhãn. Thử 3 ngày và điều chỉnh nếu bé khác không dùng được.', 'Dạy con quy trình: quan sát vấn đề → ý tưởng → thử → đánh giá → cải tiến. Để con tự đánh giá.', 'art-kids', 12],
  ['8-11', 28, 'cong-dan', 'Dự án cộng đồng', 'Người công dân nhỏ biết nhìn thấy vấn đề và bắt tay làm điều vừa sức.', 'Một kế hoạch dự án nhỏ cần có những gì?', ['Mục tiêu, người làm, thời gian, kết quả và cách kiểm tra', 'Chỉ một câu khẩu hiệu', 'Chờ may mắn'], 'Kế hoạch đủ rõ giúp con biết làm gì, khi nào, với ai và làm sao biết mình thành công.', 'Chọn dự án: trồng cây, quyên góp sách, giảm rác ở trường. Viết kế hoạch 5 dòng và thực hiện trong 1 tuần.', 'Để con tự làm chủ và tự đánh giá; ba mẹ hỗ trợ an toàn, không biến thành cuộc thi thành tích.', 'be-gau-loi-hay', 10],
];

// [band, day, domain, title, lead, doNow, parentTip, appId, minutes]
// 0–3 tuổi: hoạt động do ba mẹ chơi cùng con, không yêu cầu bé dùng màn hình.
const PARENT_ROWS = [
  ['0-3', 1, 'the-chat', 'Chơi vận động cùng con', 'Mỗi ngày 5–10 phút vận động cùng ba mẹ giúp con phát triển thăng bằng và cơ bắp.', 'Thả gối mềm xuống sàn; giữ tay con bước qua, bò qua hoặc ngồi lên. Cười và nói “lên – xuống” theo từng bước.', 'Không cần thiết bị; làm chậm, đỡ con khi cần và dừng ngay nếu con mệt.', 'am-nhac-van-dong', 6],
  ['0-3', 2, 'ngon-ngu', 'Đọc sách cùng con', 'Đọc thành tiếng mỗi ngày là cách tốt nhất giúp con yêu ngôn ngữ.', 'Chọn sách tranh ít chữ; chỉ hình và gọi tên, chờ con chỉ/nói theo. Đọc lại cùng trang con thích 2–3 lần.', 'Không cần đọc hết quyển; để con dẫn nhịp. Đọc chậm, rõ, ngữ điệu vui.', 'ke-chuyen-truoc-khi-ngu', 6],
  ['0-3', 3, 'tu-duy', 'Tìm và gọi tên đồ vật', 'Mỗi lần con chỉ và gọi tên, não con đang tạo thêm kết nối.', 'Giấu 3 món đồ quen thuộc, để con tìm. Hỏi “Cái này là gì? To hay nhỏ? Màu gì?” và chờ con phản hồi.', 'Theo khả năng ngôn ngữ của con; chấp nhận chỉ tay, gật đầu hoặc từ đơn thay vì câu đầy đủ.', 'be-kham-pha-3-tuoi', 5],
  ['0-3', 4, 'cam-xuc', 'Gương mặt cảm xúc', 'Con học cảm xúc qua khuôn mặt và giọng nói của ba mẹ.', 'Làm mặt vui, buồn, ngạc nhiên; nói “Ba đang vui”, “Mẹ đang ngạc nhiên”. Bé chỉ vào mặt tương ứng.', 'Đừng bắt con cười khi con đang khó chịu; chỉ gọi tên và ở cạnh con.', 'khong-ai-hoan-hao-unicef', 5],
  ['0-3', 5, 'kham-pha', 'Khám phá nước', 'Nước là món đồ chơi khoa học miễn phí mà bé nào cũng thích.', 'Chậu nước nông: thả thìa, cốc, lá; tưới, vớt, đổ. Nói “nổi”, “chìm”, “ướt”, “khô”.', 'Luôn có người lớn bên cạnh, không để nước sâu; dọn ngay nước trên sàn để tránh trơn.', 'be-kham-pha-3-tuoi', 8],
  ['0-3', 6, 'sang-tao', 'Nghe nhạc và vỗ tay', 'Âm nhạc giúp con cảm nhận nhịp điệu và tương tác với người lớn.', 'Bật 1 bài chậm; bế con nhún nhẹ theo nhịp, vỗ tay theo lời. Dừng lại và chờ con tiếp tục.', 'Không bật quá to, không kéo dài quá 10 phút; tắt màn hình nếu con còn nhỏ.', 'am-nhac-van-dong', 6],
  ['0-3', 7, 'cong-dan', 'Học chạm an toàn', 'Dạy con biết điều gì được chạm và điều gì cần tránh từ rất sớm.', 'Chỉ vào ổ điện, nồi nóng, dao; nói “Không chạm – nguy hiểm” với giọng bình tĩnh. Sau đó đưa con đến chỗ an toàn.', 'Không dọa bóng tối hay con vật; dùng câu ngắn, nhất quán và che các vật nguy hiểm trong tầm với.', 'be-gau-an-toan', 5],
  ['0-3', 8, 'the-chat', 'Rửa tay và đánh răng', 'Thói quen vệ sinh hình thành nhờ lặp lại vui vẻ, không phải nhắc nhở căng thẳng.', 'Hát bài ngắn 20 giây khi rửa tay; đánh răng cùng nhau, để con tự cầm bàn chải trước.', 'Dùng kem đánh răng trẻ em phù hợp tuổi; hỗ trợ chải lại cho sạch, không phê bình con.', 'am-nhac-van-dong', 6],
  ['0-3', 9, 'ngon-ngu', 'Kể lại ngày của con', 'Kể lại những việc đã làm giúp con ghi nhớ và học từ mới.', 'Buổi tối, ba mẹ kể 2–3 việc trong ngày của con: “Sáng con đã ăn… Chiều con chơi…”. Mời con nói theo.', 'Dùng câu ngắn, nhắc lại từ con nói và thêm 1 từ mới; tránh kiểm tra con trình bày.', 'ke-chuyen-truoc-khi-ngu', 6],
  ['0-3', 10, 'tu-duy', 'Xếp đồ theo màu', 'Phân loại theo màu, hình dạng là bước đầu của toán học.', 'Đổ 10 khối/nút áo ra bàn; xếp theo màu, kích thước. Hỏi “Còn cái nào màu đỏ?” và đếm 1–3.', 'Bắt đầu với 2 màu; khen con chỉ đúng và để con tự tạo nhóm.', 'be-kham-pha-3-tuoi', 5],
  ['0-3', 11, 'cam-xuc', 'Chỉ vào cảm xúc', 'Con chưa nói được cảm xúc nhưng có thể chỉ và nhận ra qua giọng.', 'Dùng sách tranh/ảnh: chỉ mặt vui, buồn, giận; nói tên. Khi con biểu lộ cảm xúc, gọi tên: “Con đang tức vì đồ chơi bị lấy”.', 'Đừng phủ nhận “Có gì đâu”; hãy xác nhận cảm xúc và đặt giới hạn hành vi.', 'khong-ai-hoan-hao-unicef', 5],
  ['0-3', 12, 'kham-pha', 'Quan sát con vật, chiếc lá', 'Quan sát chậm rãi kích thích trí tò mò và kỹ năng tập trung.', 'Chọn một chiếc lá hoặc con vật an toàn; cùng con nhìn, nghe, sờ. Nói chậm: “Lá màu xanh, sờ ráp…”.', 'Không giữ con vật; rửa tay sau khi chạm ngoài trời; nhấn mạnh quan sát, không bắt.', 'be-kham-pha-3-tuoi', 6],
  ['0-3', 13, 'sang-tao', 'Tô màu bằng ngón tay', 'Con sáng tạo bằng cách để lại dấu vết; không cần bức tranh “đẹp”.', 'Dùng màu tô ngón tay an toàn hoặc màu từ rau củ; con di màu trên giấy, ba mẹ gọi tên màu.', 'Bảo vệ sàn bằng giấy báo; chọn màu an toàn nếu con còn cho tay vào miệng.', 'art-kids', 8],
  ['0-3', 14, 'cong-dan', 'Cất đồ chơi cùng nhau', 'Gọn gàng là thói quen xã hội đầu đời, được học qua trò chơi.', 'Hát bài “Dọn đồ chơi” 1 phút; mỗi lần cất một món vào rổ. Ba mẹ làm cùng, không làm hộ hết.', 'Chia nhỏ việc (chỉ 3 món), dùng rổ có nhãn hình; khen việc con vừa làm.', 'be-gau-loi-hay', 5],
];

function rotateOptions(options, answer, target) {
  const n = options.length;
  const shift = ((answer - target) % n + n) % n;
  return {
    options: [...options.slice(shift), ...options.slice(0, shift)],
    answer: target,
  };
}

function buildMissions() {
  const quiz = QUIZ_ROWS.map((row, index) => {
    const [band, day, domain, title, lead, question, options, explain, doNow, parentTip, appId, minutes] = row;
    const target = index % 3;
    const balanced = rotateOptions(options, 0, target);
    return {
      id: `${band}-d${String(day).padStart(2, '0')}`,
      band,
      day,
      domain,
      title,
      lead,
      question,
      options: balanced.options,
      answer: balanced.answer,
      explain,
      doNow,
      parentTip,
      appId,
      minutes,
      parentLed: false,
    };
  });

  const parent = PARENT_ROWS.map((row) => {
    const [band, day, domain, title, lead, doNow, parentTip, appId, minutes] = row;
    return {
      id: `${band}-d${String(day).padStart(2, '0')}`,
      band,
      day,
      domain,
      title,
      lead,
      doNow,
      parentTip,
      appId,
      minutes,
      parentLed: true,
    };
  });

  return [...quiz, ...parent].sort((a, b) => {
    if (a.band !== b.band) return AGE_TRACKS.findIndex((t) => t.id === a.band) - AGE_TRACKS.findIndex((t) => t.id === b.band);
    return a.day - b.day;
  });
}

export const MISSIONS = buildMissions();

export const MISSION_BY_ID = new Map(MISSIONS.map((mission) => [mission.id, mission]));
export const DOMAIN_BY_ID = new Map(DOMAINS.map((domain) => [domain.id, domain]));
export const TRACK_BY_ID = new Map(AGE_TRACKS.map((track) => [track.id, track]));

export function getTrack(band) {
  return TRACK_BY_ID.get(band) || TRACK_BY_ID.get('3-5');
}

export function getMissionsForBand(band) {
  return MISSIONS.filter((mission) => mission.band === band).sort((a, b) => a.day - b.day);
}

export function getMission(missionId) {
  return MISSION_BY_ID.get(missionId) || null;
}

export function getDomainTotals(band) {
  const totals = Object.fromEntries(DOMAINS.map((domain) => [domain.id, 0]));
  for (const mission of getMissionsForBand(band)) {
    if (totals[mission.domain] !== undefined) totals[mission.domain] += 1;
  }
  return totals;
}

export function getWeek(day) {
  return Math.min(4, Math.max(1, Math.ceil(day / 7)));
}

export function getWeekTheme(week) {
  return WEEK_THEMES.find((item) => item.week === week) || WEEK_THEMES[0];
}

export function getProgramStats(completedIds, band) {
  const missions = getMissionsForBand(band);
  const completed = new Set(completedIds);
  const done = missions.filter((mission) => completed.has(mission.id)).length;
  const total = missions.length;
  return {
    done,
    total,
    percent: total ? Math.round((done / total) * 100) : 0,
    remaining: total - done,
  };
}
