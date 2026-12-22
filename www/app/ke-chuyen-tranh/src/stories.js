// 20 bộ tranh truyện tương tác thuộc 6 thể loại mầm non (80 khung tranh theo trình tự 4 bước)

export const PICTURE_STORIES = [
  {
    id: 'tho-bong-chia-ca-rot',
    title: 'Thỏ Bông Chia Cà Rốt',
    theme: 'friendship',
    themeLabel: 'Tình bạn & Chia sẻ',
    age: '3–6 tuổi',
    emoji: '🐰',
    description: 'Thỏ Bông thu hoạch được ba củ cà rốt giòn ngọt và chia sẻ cùng bạn Sóc Nâu đang đói bụng.',
    frames: [
      {
        caption: 'Sáng sớm đẹp trời, Thỏ Bông ra vườn và thu hoạch được ba củ cà rốt màu cam thật to và giòn ngọt.',
        prompt: 'Con đếm xem bạn Thỏ Bông có mấy củ cà rốt nào?',
        vocab: ['cà rốt', 'thu hoạch', 'sáng sớm'],
      },
      {
        caption: 'Trên đường về nhà, Thỏ Bông gặp bạn Sóc Nâu vừa đi hái hạt dẻ về, trông Sóc hơi mệt và đói bụng.',
        prompt: 'Con thấy bạn Sóc Nâu đang cảm thấy như thế nào?',
        vocab: ['gặp gỡ', 'đói bụng', 'hạt dẻ'],
      },
      {
        caption: 'Thỏ Bông mỉm cười thật tươi, lấy ngay củ cà rốt ngon nhất tặng cho bạn Sóc Nâu.',
        prompt: 'Bạn Thỏ Bông đã làm hành động gì thật tốt bụng nhỉ?',
        vocab: ['chia sẻ', 'tặng bạn', 'tốt bụng'],
      },
      {
        caption: 'Hai bạn cùng ngồi dưới nắng vàng thưởng thức bữa ăn ngon lành. Chia sẻ làm niềm vui nhân lên gấp đôi!',
        prompt: 'Khi con chia sẻ đồ chơi hoặc bánh kẹo với bạn, con thấy trong lòng thế nào?',
        vocab: ['niềm vui', 'tình bạn', 'ấm áp'],
      },
    ],
  },
  {
    id: 'rua-con-len-dinh-doi',
    title: 'Rùa Con Lên Đỉnh Đồi',
    theme: 'habit',
    themeLabel: 'Nề nếp & Kiên trì',
    age: '3–7 tuổi',
    emoji: '🐢',
    description: 'Rùa Con bước chậm rãi nhưng không bỏ cuộc, cuối cùng ngắm được cầu vồng rực rỡ trên đỉnh đồi.',
    frames: [
      {
        caption: 'Dưới chân ngọn đồi xanh mướt, Rùa Con ngước nhìn lên đỉnh cao và quyết tâm tự mình leo lên đó.',
        prompt: 'Ngọn đồi có màu gì và Rùa Con đang chuẩn bị làm gì thế?',
        vocab: ['ngọn đồi', 'quyết tâm', 'bắt đầu'],
      },
      {
        caption: 'Con dốc khá cao làm Rùa Con thấm mệt, mồ hôi lấm tấm, nhưng Rùa tự nhủ: "Cứ bước từng bước nhỏ thôi!"',
        prompt: 'Khi gặp việc hơi khó, Rùa Con có bỏ cuộc không con?',
        vocab: ['kiên trì', 'từng bước', 'cố gắng'],
      },
      {
        caption: 'Bạn Chim Sâu bay ngang qua, hót líu lo cổ vũ: "Cố lên Rùa Con ơi, sắp tới đỉnh đồi rồi!"',
        prompt: 'Ai đã bay đến động viên bạn Rùa Con vậy nhỉ?',
        vocab: ['cổ vũ', 'động viên', 'chim sâu'],
      },
      {
        caption: 'Cuối cùng Rùa Con cũng lên đến đỉnh đồi và ngắm nhìn cầu vồng rực rỡ thật xứng đáng!',
        prompt: 'Trên đỉnh đồi, Rùa Con nhìn thấy điều gì đẹp tuyệt vời?',
        vocab: ['đỉnh đồi', 'cầu vồng', 'thành công'],
      },
    ],
  },
  {
    id: 'giot-nuoc-nho-du-lich',
    title: 'Giọt Nước Nhỏ Đi Du Lịch',
    theme: 'nature',
    themeLabel: 'Thiên nhiên kỳ diệu',
    age: '4–8 tuổi',
    emoji: '💧',
    description: 'Hành trình kỳ diệu của Giọt Nước Nhỏ: từ biển xanh bay lên thành mây, hóa thành mưa tưới mát hoa.',
    frames: [
      {
        caption: 'Giọt Nước Nhỏ sống cùng hàng triệu anh em ngoài đại dương xanh thẳm, ngày ngày nhảy múa theo sóng.',
        prompt: 'Ban đầu, Giọt Nước Nhỏ đang ở đâu vậy con?',
        vocab: ['đại dương', 'sóng biển', 'trong veo'],
      },
      {
        caption: 'Ông Mặt Trời chiếu những tia nắng ấm áp, giúp Giọt Nước Nhỏ hóa thành làn hơi nhẹ tênh bay lên bầu trời.',
        prompt: 'Nhờ có ai mà Giọt Nước Nhỏ có thể bay lên cao thế nhỉ?',
        vocab: ['ánh nắng', 'bốc hơi', 'bay cao'],
      },
      {
        caption: 'Trên cao, Giọt Nước gặp rất nhiều bạn mới, cùng nắm tay nhau kết thành đám mây lớn rồi rơi xuống thành cơn mưa mát.',
        prompt: 'Khi đám mây lớn và nặng, điều gì xảy ra tiếp theo?',
        vocab: ['đám mây', 'cơn mưa', 'nhảy dù'],
      },
      {
        caption: 'Giọt Nước đáp xuống vườn hoa, tưới mát cho bông hoa hồng nở rộ trước khi chảy theo dòng suối trở về biển.',
        prompt: 'Cơn mưa đã giúp ích gì cho bông hoa trong vườn nào?',
        vocab: ['tưới mát', 'nở rộ', 'tuần hoàn'],
      },
    ],
  },
  {
    id: 'meo-mun-tim-mu-do',
    title: 'Chú Mèo Mun Tìm Mũ Đỏ',
    theme: 'habit',
    themeLabel: 'Nề nếp & Kiên trì',
    age: '3–6 tuổi',
    emoji: '🐱',
    description: 'Mèo Mun quên mất để chiếc mũ đỏ yêu thích ở đâu và học được thói quen cất đồ đúng chỗ.',
    frames: [
      {
        caption: 'Sáng nay Mèo Mun chuẩn bị đi chơi công viên nhưng tìm mãi chẳng thấy chiếc mũ đỏ yêu thích đâu cả.',
        prompt: 'Mèo Mun đang tìm món đồ gì để đi chơi công viên?',
        vocab: ['mũ đỏ', 'tìm kiếm', 'băn khoăn'],
      },
      {
        caption: 'Mèo Mun bình tĩnh tìm quanh chiếc ghế sofa màu cam trong phòng khách nhưng vẫn không thấy mũ đâu.',
        prompt: 'Mèo Mun đã tìm ở đâu đầu tiên nhỉ?',
        vocab: ['ghế sofa', 'quan sát', 'bình tĩnh'],
      },
      {
        caption: 'Bỗng Mèo Mun nhớ ra hôm qua mình đã cất đồ chơi vào giỏ xanh. A! Chiếc mũ đỏ nằm ngay trên đó!',
        prompt: 'Con chỉ tay xem chiếc mũ đỏ đang nằm ở chỗ nào trong tranh?',
        vocab: ['giỏ đồ chơi', 'phát hiện', 'ngăn nắp'],
      },
      {
        caption: 'Mèo Mun đội chiếc mũ đỏ thật bảnh bao và tự hứa từ nay sẽ luôn cất đồ đúng chỗ sau khi dùng.',
        prompt: 'Ở nhà con thường cất mũ và đồ chơi của mình ở đâu?',
        vocab: ['gọn gàng', 'đúng chỗ', 'tự giác'],
      },
    ],
  },
  {
    id: 'cay-hat-dau-be-na',
    title: 'Cây Hạt Đậu Của Bé Na',
    theme: 'nature',
    themeLabel: 'Thiên nhiên kỳ diệu',
    age: '3–7 tuổi',
    emoji: '🌱',
    description: 'Bé Na gieo một hạt đậu nhỏ, chăm chỉ tưới nước mỗi ngày và chứng kiến cây lớn lên nở hoa trắng.',
    frames: [
      {
        caption: 'Bé Na nhẹ nhàng đặt một hạt đậu nhỏ xíu vào chiếc chậu đất nâu ấm áp đặt ngoài ban công.',
        prompt: 'Bé Na vừa gieo gì vào trong chậu đất vậy con?',
        vocab: ['hạt đậu', 'chậu đất', 'gieo hạt'],
      },
      {
        caption: 'Mỗi buổi sáng, bé Na đều cầm bình tưới màu xanh tưới nước nhẹ nhàng. Một chồi non xanh biếc nhú lên!',
        prompt: 'Để hạt đậu nảy mầm, bé Na đã chăm sóc nó như thế nào?',
        vocab: ['tưới nước', 'chồi non', 'chăm sóc'],
      },
      {
        caption: 'Nhờ có nắng ấm và nước mát, cây đậu vươn cao thật nhanh với những chiếc lá xanh mướt xòe rộng.',
        prompt: 'Con thấy cây đậu bây giờ khác lúc mới gieo ở điểm nào?',
        vocab: ['vươn cao', 'lá xanh', 'lớn nhanh'],
      },
      {
        caption: 'Một sáng đẹp trời, trên ngọn cây đậu nở ra một bông hoa trắng nhụy vàng thật xinh xắn làm bé Na reo vui!',
        prompt: 'Bông hoa trên cây đậu có màu gì thế con?',
        vocab: ['nở hoa', 'kiên nhẫn', 'kỳ diệu'],
      },
    ],
  },
  {
    id: 'gau-con-chiec-o-cau-vong',
    title: 'Gấu Con Và Chiếc Ô Cầu Vồng',
    theme: 'friendship',
    themeLabel: 'Tình bạn & Chia sẻ',
    age: '3–7 tuổi',
    emoji: '🐻',
    description: 'Trời bất chợt đổ mưa, Gấu Con dùng chiếc ô cầu vồng che chung với bạn Thỏ Bông cùng đi về nhà.',
    frames: [
      {
        caption: 'Buổi chiều trời đổ cơn mưa rào, Gấu Con bung chiếc ô cầu vồng rực rỡ để đi dạo về nhà.',
        prompt: 'Chiếc ô của Gấu Con có những màu sắc nào con kể thử xem?',
        vocab: ['cơn mưa', 'chiếc ô', 'rực rỡ'],
      },
      {
        caption: 'Đi ngang qua bãi cỏ, Gấu Con thấy bạn Thỏ Bông quên mang ô nên đang đứng trú mưa dưới tán cây.',
        prompt: 'Bạn Thỏ Bông đang gặp khó khăn gì giữa trời mưa?',
        vocab: ['trú mưa', 'quên ô', 'lo lắng'],
      },
      {
        caption: 'Gấu Con chạy ngay tới gọi: "Thỏ ơi, vào đi chung ô với mình nhé!" Chiếc ô rộng đủ che cho cả hai bạn.',
        prompt: 'Nếu con là Gấu Con, con sẽ nói gì với bạn Thỏ?',
        vocab: ['giúp đỡ', 'che chung', 'tốt bụng'],
      },
      {
        caption: 'Mưa tạnh, ông Mặt Trời ló dạng và một chiếc cầu vồng khổng lồ hiện lên chúc mừng tình bạn đẹp của hai bạn!',
        prompt: 'Sau cơn mưa, trên bầu trời xuất hiện điều gì thật đẹp?',
        vocab: ['tạnh mưa', 'cầu vồng', 'hạnh phúc'],
      },
    ],
  },
  {
    id: 'chuyen-tau-dem-soc-nau',
    title: 'Chuyến Tàu Đêm Của Sóc Nâu',
    theme: 'adventure',
    themeLabel: 'Phiêu lưu vui nhộn',
    age: '4–8 tuổi',
    emoji: '🚂',
    description: 'Sóc Nâu lần đầu đi chuyến tàu đêm băng qua rừng thông và đàn đom đóm để đến thăm nhà bà ngoại.',
    frames: [
      {
        caption: 'Sóc Nâu cầm chiếc vé nhỏ trên tay, háo hức chuẩn bị bước lên chuyến tàu đêm đi thăm bà ngoại.',
        prompt: 'Sóc Nâu chuẩn bị đi đâu trên chuyến tàu màu đỏ thế con?',
        vocab: ['vé tàu', 'háo hức', 'khởi hành'],
      },
      {
        caption: 'Đoàn tàu lăn bánh êm ru, lướt qua khu rừng thông xanh thẫm dưới ánh trăng tròn sáng tỏ.',
        prompt: 'Nhìn qua ô cửa sổ toa tàu, Sóc Nâu thấy bầu trời ban đêm thế nào?',
        vocab: ['lăn bánh', 'rừng thông', 'ánh trăng'],
      },
      {
        caption: 'Bỗng cả một đàn đom đóm vàng lấp lánh bay lượn quanh cửa sổ như đang vẫy tay chào Sóc Nâu dũng cảm.',
        prompt: 'Những chấm sáng vàng bay quanh tàu là bạn gì nhỉ?',
        vocab: ['đom đóm', 'lấp lánh', 'dũng cảm'],
      },
      {
        caption: 'Tàu dừng ở sân ga nhỏ. Ngôi nhà mái đỏ ấm áp của bà ngoại hiện ra ngay trước mắt chào đón Sóc Nâu!',
        prompt: 'Sóc Nâu đã đến nơi chưa? Con đoán bà ngoại sẽ nói gì với Sóc Nâu?',
        vocab: ['sân ga', 'bà ngoại', 'sum họp'],
      },
    ],
  },
  {
    id: 'bua-tiec-sinh-nhat-trong-rung',
    title: 'Bữa Tiệc Sinh Nhật Trong Rừng',
    theme: 'adventure',
    themeLabel: 'Phiêu lưu vui nhộn',
    age: '3–7 tuổi',
    emoji: '🎂',
    description: 'Các bạn nhỏ trong rừng bí mật chuẩn bị hoa và bánh kem để tổ chức sinh nhật bất ngờ cho Gấu Con.',
    frames: [
      {
        caption: 'Hôm nay là sinh nhật của Gấu Con! Cả khu rừng treo đầy bóng bay rực rỡ chúc mừng bạn nhỏ.',
        prompt: 'Hôm nay là ngày đặc biệt gì của bạn Gấu Con nào?',
        vocab: ['sinh nhật', 'bóng bay', 'hào hứng'],
      },
      {
        caption: 'Thỏ Bông hái hoa tươi trang trí, còn Sóc Nâu khéo léo mang tới chiếc bánh kem dâu tây ngọt ngào.',
        prompt: 'Mỗi bạn đã chuẩn bị món quà gì cho bữa tiệc thế?',
        vocab: ['bánh kem', 'trang trí', 'chung tay'],
      },
      {
        caption: 'Gấu Con nhắm mắt ước một điều ước thật đẹp rồi thổi tắt ngọn nến lung linh trong tiếng vỗ tay rộn ràng.',
        prompt: 'Nếu hôm nay là sinh nhật con, con sẽ ước điều gì nào?',
        vocab: ['thổi nến', 'điều ước', 'rộn ràng'],
      },
      {
        caption: 'Cả nhóm bạn cùng hát vang, chia bánh ngọt và cảm ơn nhau vì đã tạo nên một ngày thật đáng nhớ!',
        prompt: 'Con muốn gửi lời chúc gì đến bạn Gấu Con nhân ngày sinh nhật?',
        vocab: ['biết ơn', 'đoàn kết', 'kỷ niệm'],
      },
    ],
  },
  {
    id: 'vit-con-giup-ga-con-qua-suoi',
    title: 'Vịt Con Giúp Gà Con Qua Suối',
    theme: 'friendship',
    themeLabel: 'Tình bạn & Chia sẻ',
    age: '3–6 tuổi',
    emoji: '🐥',
    description: 'Gà Con không biết bơi nên loay hoay bên bờ suối, Vịt Con tốt bụng tìm cây cầu gỗ đưa bạn qua bên kia an toàn.',
    frames: [
      {
        caption: 'Vịt Con và Gà Con rủ nhau đi hái dâu rừng. Đi tới một con suối nhỏ trong veo, Gà Con dừng lại vì không biết bơi.',
        prompt: 'Vì sao bạn Gà Con phải dừng lại bên bờ suối thế con?',
        vocab: ['con suối', 'không biết bơi', 'bờ cỏ'],
      },
      {
        caption: 'Vịt Con bơi sang bên kia rất dễ dàng, rồi quay lại mỉm cười bảo: "Đừng lo Gà Con ơi, để mình giúp bạn nhé!"',
        prompt: 'Bạn Vịt Con có bỏ mặc bạn Gà Con không nào?',
        vocab: ['giúp đỡ', 'quan tâm', 'an ủi'],
      },
      {
        caption: 'Vịt Con tìm thấy một tấm ván gỗ chắc chắn bắc ngang qua dòng suối nhỏ làm thành chiếc cầu xinh xắn.',
        prompt: 'Vịt Con đã nghĩ ra cách gì thông minh để giúp Gà Con qua suối?',
        vocab: ['cầu gỗ', 'thông minh', 'bắc cầu'],
      },
      {
        caption: 'Gà Con bước qua cầu thật an toàn, vui vẻ cảm ơn Vịt Con. Hai bạn nắm tay nhau tiếp tục hành trình thật vui!',
        prompt: 'Khi được bạn giúp đỡ, mình nên nói lời gì với bạn nhỉ?',
        vocab: ['cảm ơn', 'an toàn', 'tình bạn'],
      },
    ],
  },
  {
    id: 'cun-bong-chia-bong-cho-meo-con',
    title: 'Cún Bông Chia Bóng Cho Mèo Con',
    theme: 'friendship',
    themeLabel: 'Tình bạn & Chia sẻ',
    age: '3–6 tuổi',
    emoji: '🐶',
    description: 'Cún Bông có quả bóng đỏ mới tinh và rủ Mèo Con cùng chuyền bóng qua lại ngoài sân cỏ thật vui.',
    frames: [
      {
        caption: 'Sáng Chủ nhật, Cún Bông ôm quả bóng đỏ mới tinh ra sân cỏ chơi đùa thật thích thú.',
        prompt: 'Quả bóng của bạn Cún Bông có màu gì thế con?',
        vocab: ['quả bóng', 'sân cỏ', 'thích thú'],
      },
      {
        caption: 'Gần đó, Mèo Con đứng nhìn theo quả bóng nảy lên xuống với ánh mắt rất muốn được chơi cùng.',
        prompt: 'Con đoán xem bạn Mèo Con đang muốn làm gì nào?',
        vocab: ['muốn chơi', 'nhìn theo', 'bạn mới'],
      },
      {
        caption: 'Cún Bông vẫy đuôi chạy lại gọi: "Mèo Con ơi, lại đây đá bóng chung với mình cho vui nhé!"',
        prompt: 'Cún Bông đã rủ Mèo Con chơi cùng bằng lời nói thật dễ thương đúng không?',
        vocab: ['rủ bạn', 'chơi chung', 'thân thiện'],
      },
      {
        caption: 'Hai bạn chuyền quả bóng đỏ qua lại không biết chán. Chơi cùng nhau lúc nào cũng vui hơn chơi một mình!',
        prompt: 'Ở lớp con thích chơi trò gì cùng các bạn nhất?',
        vocab: ['chuyền bóng', 'vui vẻ', 'hòa đồng'],
      },
    ],
  },
  {
    id: 'chu-sau-nho-hoa-buom-xinh',
    title: 'Chú Sâu Nhỏ Hóa Bướm Xinh',
    theme: 'nature',
    themeLabel: 'Thiên nhiên kỳ diệu',
    age: '3–7 tuổi',
    emoji: '🦋',
    description: 'Hành trình kỳ diệu của chú Sâu Xanh: ăn lá non, dệt chiếc kén ấm, ngủ một giấc rồi hóa thành bạn Bướm rực rỡ.',
    frames: [
      {
        caption: 'Trên cành cây xanh mướt có một chú Sâu Nhỏ màu xanh lá rất chăm chỉ gặm từng chiếc lá non mềm.',
        prompt: 'Bạn Sâu Nhỏ đang ăn gì trên cành cây thế con?',
        vocab: ['sâu xanh', 'lá non', 'chăm chỉ'],
      },
      {
        caption: 'Khi đã lớn tròn trịa, Sâu Nhỏ khéo léo dệt một chiếc kén nhỏ màu trắng treo êm ái dưới tán lá xanh.',
        prompt: 'Chiếc kén giống như ngôi nhà nhỏ để bạn Sâu làm gì nhỉ?',
        vocab: ['chiếc kén', 'treo lơ lửng', 'nghỉ ngơi'],
      },
      {
        caption: 'Sau những ngày ngủ yên trong chiếc kén ấm, một buổi sáng nắng lên, chiếc kén khẽ hé mở thật nhẹ nhàng.',
        prompt: 'Con đoán xem điều kỳ diệu gì sắp bước ra từ chiếc kén?',
        vocab: ['hé mở', 'kỳ diệu', 'sáng sớm'],
      },
      {
        caption: 'Ồ! Một bạn Bướm Xinh có đôi cánh màu cam và tím bay vút lên bầu trời, vẫy chào cả khu vườn đầy hoa!',
        prompt: 'Đôi cánh của bạn Bướm Xinh có những màu nào con kể thử xem?',
        vocab: ['bướm xinh', 'đôi cánh', 'bay cao'],
      },
    ],
  },
  {
    id: 'ong-vang-di-tim-mat-hoa',
    title: 'Ong Vàng Đi Tìm Mật Hoa',
    theme: 'nature',
    themeLabel: 'Thiên nhiên kỳ diệu',
    age: '3–7 tuổi',
    emoji: '🐝',
    description: 'Chú Ong Vàng chăm chỉ bay qua vườn hoa hướng dương hút mật ngọt mang về tổ cùng đàn ong làm mật.',
    frames: [
      {
        caption: 'Ông Mặt Trời vừa thức dậy, chú Ong Vàng đeo chiếc giỏ nhỏ bay ra khỏi tổ để đi tìm mật hoa ngọt.',
        prompt: 'Bạn Ong Vàng có bộ áo sọc màu gì thế con?',
        vocab: ['ong vàng', 'chăm chỉ', 'buổi sáng'],
      },
      {
        caption: 'Ong Vàng đậu nhẹ lên bông hoa hướng dương vàng rực, khẽ hỏi xin một chút mật thơm lừng.',
        prompt: 'Bông hoa hướng dương có màu gì và giống hình gì nhỉ?',
        vocab: ['hướng dương', 'mật hoa', 'lịch sự'],
      },
      {
        caption: 'Chú bay tiếp sang khóm hoa tím bên bờ rào cho đến khi chiếc giỏ nhỏ đầy ắp những giọt mật lấp lánh.',
        prompt: 'Ong Vàng đã ghé thăm mấy khóm hoa rồi con đếm xem?',
        vocab: ['đầy ắp', 'lấp lánh', 'kiên nhẫn'],
      },
      {
        caption: 'Ong Vàng bay về tổ, cùng các anh chị ong cất từng giọt mật ngọt vàng óng vào những ô tổ hình lục giác thật đẹp!',
        prompt: 'Mật ong có vị gì và Ong Vàng dạy chúng ta đức tính tốt nào?',
        vocab: ['mật ngọt', 'tổ ong', 'siêng năng'],
      },
    ],
  },
  {
    id: 'voi-con-tu-danh-rang-sang-ngoi',
    title: 'Voi Con Tự Đánh Răng Sáng Ngời',
    theme: 'habit',
    themeLabel: 'Nề nếp & Kiên trì',
    age: '2–6 tuổi',
    emoji: '🐘',
    description: 'Buổi sáng thức dậy, Voi Con tự lấy bàn chải đánh răng sạch bong bọt trắng để có nụ cười thơm tho.',
    frames: [
      {
        caption: 'Chuông báo thức reo leng keng, Voi Con vươn vai thức dậy, bước vào phòng tắm sáng sủa.',
        prompt: 'Sáng thức dậy, việc đầu tiên bạn Voi Con làm là gì nhỉ?',
        vocab: ['thức dậy', 'vươn vai', 'phòng tắm'],
      },
      {
        caption: 'Voi Con tự lấy bàn chải màu xanh và bóp một hạt kem đánh răng nhỏ xíu thơm mùi dâu tây.',
        prompt: 'Kem đánh răng của Voi Con thơm mùi gì thế con?',
        vocab: ['bàn chải', 'kem đánh răng', 'tự lập'],
      },
      {
        caption: 'Chú chải răng thật kỹ từ trên xuống dưới, từ trong ra ngoài. Bọt trắng nổi lên xốp như đám mây nhỏ!',
        prompt: 'Con thử làm động tác chải răng vòng tròn giống Voi Con xem nào!',
        vocab: ['chải răng', 'bọt trắng', 'sạch bong'],
      },
      {
        caption: 'Súc miệng sạch sẽ xong, Voi Con soi gương cười thật tươi với hàm răng trắng sáng và hơi thở thơm mát!',
        prompt: 'Mỗi ngày con đánh răng mấy lần để răng luôn chắc khỏe?',
        vocab: ['trắng sáng', 'thơm mát', 'nụ cười'],
      },
    ],
  },
  {
    id: 'be-bo-rua-tay-truoc-khi-an',
    title: 'Bé Bo Rửa Tay Trước Khi Ăn',
    theme: 'habit',
    themeLabel: 'Nề nếp & Kiên trì',
    age: '2–6 tuổi',
    emoji: '🧼',
    description: 'Chơi nặn cát ngoài sân xong, bé Bo nhớ rửa tay sạch sẽ bằng xà phòng trước khi ngồi vào bàn ăn cơm.',
    frames: [
      {
        caption: 'Bé Bo chơi xây lâu đài cát ngoài sân rất say mê nên đôi bàn tay dính đầy bụi cát lấm lem.',
        prompt: 'Con nhìn xem đôi bàn tay của bé Bo sau khi chơi cát thế nào?',
        vocab: ['lâu đài cát', 'lấm lem', 'ngoài sân'],
      },
      {
        caption: 'Mẹ gọi vào ăn cơm. Bé Bo chạy ngay đến bồn rửa tay, xoa xà phòng tạo thật nhiều bong bóng thơm.',
        prompt: 'Trước khi ăn cơm, bé Bo nhớ phải làm gì đầu tiên?',
        vocab: ['xà phòng', 'bong bóng', 'rửa tay'],
      },
      {
        caption: 'Bé rửa sạch từng kẽ ngón tay dưới vòi nước mát lành rồi lau khô bằng chiếc khăn bông mềm màu vàng.',
        prompt: 'Chiếc khăn lau tay của bé Bo có màu gì thế con?',
        vocab: ['nước mát', 'lau khô', 'sạch sẽ'],
      },
      {
        caption: 'Đôi bàn tay sạch bong thơm tho rồi! Bé Bo ngồi ngay ngắn vào bàn ăn cơm thật ngon miệng và khỏe mạnh.',
        prompt: 'Vì sao chúng mình cần rửa tay bằng xà phòng trước khi ăn nhỉ?',
        vocab: ['ngon miệng', 'khỏe mạnh', 'gọn gàng'],
      },
    ],
  },
  {
    id: 'chuyen-thuyen-giay-tren-dong-suoi',
    title: 'Chuyến Thuyền Giấy Trên Dòng Suối',
    theme: 'adventure',
    themeLabel: 'Phiêu lưu vui nhộn',
    age: '3–7 tuổi',
    emoji: '⛵',
    description: 'Chiếc thuyền giấy trắng do bé gấp bắt đầu chuyến phiêu lưu trên dòng suối, gặp cá vàng và dừng bên hoa sen.',
    frames: [
      {
        caption: 'Sau cơn mưa rào, bé khéo léo gấp một chiếc thuyền giấy màu trắng thật xinh có lá cờ nhỏ màu đỏ.',
        prompt: 'Chiếc thuyền giấy của bé có gắn thêm lá cờ màu gì nào?',
        vocab: ['thuyền giấy', 'khéo léo', 'lá cờ'],
      },
      {
        caption: 'Bé nhẹ nhàng thả thuyền xuống dòng suối trong vắt. Làn nước mát đẩy chiếc thuyền lướt đi êm ru.',
        prompt: 'Chiếc thuyền giấy đang trôi ở đâu thế con?',
        vocab: ['dòng suối', 'trong vắt', 'lướt êm'],
      },
      {
        caption: 'Giữa dòng suối, một chú Cá Vàng ngoi lên vẫy đuôi chào chiếc thuyền giấy như gặp người bạn mới.',
        prompt: 'Ai vừa ngoi lên chào chiếc thuyền giấy trên dòng suối nhỉ?',
        vocab: ['cá vàng', 'vẫy đuôi', 'chào hỏi'],
      },
      {
        caption: 'Cuối dòng suối, chiếc thuyền giấy ghé vào một đầm sen hồng nở rộ tuyệt đẹp, kết thúc chuyến du lịch thật vui!',
        prompt: 'Điểm dừng chân cuối cùng của thuyền giấy có loài hoa gì đẹp thế?',
        vocab: ['hoa sen', 'cập bến', 'phiêu lưu'],
      },
    ],
  },
  {
    id: 'khinh-khi-cau-cua-cao-nho',
    title: 'Khinh Khí Cầu Của Bạn Cáo Nhỏ',
    theme: 'adventure',
    themeLabel: 'Phiêu lưu vui nhộn',
    age: '3–7 tuổi',
    emoji: '🦊',
    description: 'Cáo Nhỏ bước lên chiếc khinh khí cầu rực rỡ bay qua cánh đồng hoa, vẫy chào mây trắng rồi hạ cánh an toàn.',
    frames: [
      {
        caption: 'Trên bãi cỏ xanh, bạn Cáo Nhỏ háo hức bước vào chiếc giỏ của khinh khí cầu sọc cầu vồng thật to.',
        prompt: 'Bạn Cáo Nhỏ chuẩn bị bay lên trời bằng phương tiện gì thế con?',
        vocab: ['cáo nhỏ', 'khinh khí cầu', 'háo hức'],
      },
      {
        caption: 'Khinh khí cầu từ từ bay lên cao! Nhìn xuống dưới, cánh đồng hoa vàng trông nhỏ xíu như tấm thảm đẹp.',
        prompt: 'Từ trên cao nhìn xuống, cánh đồng hoa trông như thế nào nhỉ?',
        vocab: ['bay cao', 'cánh đồng', 'tấm thảm'],
      },
      {
        caption: 'Lên gần những đám mây trắng xốp, Cáo Nhỏ vẫy tay chào đàn chim én đang bay lượn ngang qua.',
        prompt: 'Trên bầu trời, Cáo Nhỏ gặp những người bạn nào?',
        vocab: ['mây trắng', 'chim én', 'vẫy chào'],
      },
      {
        caption: 'Chiều xuống, khinh khí cầu nhẹ nhàng hạ cánh xuống ngọn đồi êm ái. Cáo Nhỏ vui sướng kể cho mọi người nghe chuyến bay tuyệt vời!',
        prompt: 'Nếu con được ngồi khinh khí cầu, con muốn bay qua nơi nào nhất?',
        vocab: ['hạ cánh', 'an toàn', 'tuyệt vời'],
      },
    ],
  },
  // ===== THỂ LOẠI MỚI 5: CỔ TÍCH VIỆT NAM =====
  {
    id: 'cay-khe-ngot-cua-nguoi-em',
    title: 'Cây Khế Ngọt Của Người Em',
    theme: 'folktale',
    themeLabel: 'Cổ tích Việt Nam',
    age: '3–6 tuổi',
    emoji: '🏮',
    description: 'Người em hiền lành chăm sóc cây khế trĩu quả vàng ươm và vui vẻ chia sẻ cùng chú chim lớn tốt bụng.',
    frames: [
      {
        caption: 'Bên mái nhà nhỏ có một cây khế cao lớn. Người em hiền lành ngày nào cũng tưới nước chăm sóc cho cây.',
        prompt: 'Người em đang làm gì để cây khế lớn nhanh và ra quả ngọt?',
        vocab: ['cây khế', 'tưới nước', 'chăm chỉ'],
      },
      {
        caption: 'Đến mùa quả chín, trên cành khế trĩu nặng những quả khế màu vàng tươi hình ngôi sao thật đẹp.',
        prompt: 'Quả khế chín có màu gì và giống hình gì thế con?',
        vocab: ['quả chín', 'vàng tươi', 'ngôi sao'],
      },
      {
        caption: 'Một chú chim lớn lông rực rỡ bay đến ăn khế chín. Người em mỉm cười hiền hậu mời chim ăn thật no.',
        prompt: 'Người em có tốt bụng khi chia sẻ khế ngọt cho chú chim không?',
        vocab: ['chim lớn', 'chia sẻ', 'tốt bụng'],
      },
      {
        caption: 'Chú chim cảm động tặng lại người em túi quà nhỏ ấm áp. Nhờ lòng hiền lành, khu vườn lúc nào cũng đầy tiếng cười!',
        prompt: 'Ở nhà con thích làm việc tốt gì giúp đỡ ông bà và ba mẹ?',
        vocab: ['lòng tốt', 'cảm ơn', 'hạnh phúc'],
      },
    ],
  },
  {
    id: 'chu-cuoi-va-cay-da-trung-thu',
    title: 'Chú Cuội Và Đêm Trung Thu',
    theme: 'folktale',
    themeLabel: 'Cổ tích Việt Nam',
    age: '3–6 tuổi',
    emoji: '🌕',
    description: 'Đêm rằm Trung Thu trăng tròn sáng tỏ, các bạn nhỏ rước đèn ông sao và ngắm chú Cuội dưới gốc cây đa.',
    frames: [
      {
        caption: 'Tối rằm tháng Tám, vầng trăng tròn vành vạnh nhô lên sau lũy tre làng tỏa ánh sáng vàng dịu.',
        prompt: 'Đêm Trung Thu ông Trăng có hình tròn hay hình khuyết vậy con?',
        vocab: ['trung thu', 'trăng tròn', 'sáng tỏ'],
      },
      {
        caption: 'Các bạn nhỏ trong làng háo hức cầm chiếc đèn ông sao đỏ rực đi rước đèn quanh sân đình.',
        prompt: 'Chiếc đèn Trung Thu trên tay bạn nhỏ có hình gì nhỉ?',
        vocab: ['đèn ông sao', 'rước đèn', 'vui nhộn'],
      },
      {
        caption: 'Ngước nhìn lên mặt trăng sáng, bé thấy bóng cây đa cổ thụ và chú Cuội hiền lành đang mỉm cười.',
        prompt: 'Con nhìn thấy ai đang ngồi dưới gốc cây đa trên mặt trăng?',
        vocab: ['chú cuội', 'cây đa', 'mặt trăng'],
      },
      {
        caption: 'Cả nhà cùng ngồi quây quần bên mâm cỗ có bánh nướng, bánh dẻo và trái cây đón đêm Trung Thu thật ấm áp!',
        prompt: 'Trong ngày Trung Thu con thích nhất điều gì nào?',
        vocab: ['bánh trung thu', 'sum họp', 'ấm áp'],
      },
    ],
  },
  // ===== THỂ LOẠI MỚI 6: CẢM XÚC & LỄ PHÉP =====
  {
    id: 'be-na-biet-noi-loi-xin-loi',
    title: 'Bé Na Biết Nói Lời Xin Lỗi',
    theme: 'feelings',
    themeLabel: 'Cảm xúc & Lễ phép',
    age: '3–6 tuổi',
    emoji: '💗',
    description: 'Lỡ làm đổ tháp gỗ của bạn, bé Na dũng cảm nói lời xin lỗi và cùng bạn xây lại tòa tháp cao đẹp hơn.',
    frames: [
      {
        caption: 'Bạn Bi đang chăm chú xếp một tòa tháp bằng những khối gỗ nhiều màu sắc thật cao và đẹp.',
        prompt: 'Bạn Bi đang chơi trò chơi gì thế con?',
        vocab: ['tháp gỗ', 'xếp hình', 'chăm chú'],
      },
      {
        caption: 'Bé Na chạy ngang qua hơi vội nên lỡ chạm nhẹ làm tòa tháp gỗ đổ xuống sàn. Bạn Bi hơi buồn.',
        prompt: 'Khi tháp gỗ bị đổ, con thấy bạn Bi đang cảm thấy thế nào?',
        vocab: ['lỡ tay', 'bị đổ', 'hơi buồn'],
      },
      {
        caption: 'Bé Na dừng lại ngay, nhẹ nhàng nói: "Mình xin lỗi bạn Bi nhé! Để mình giúp bạn xếp lại nha."',
        prompt: 'Bé Na đã nói lời hay gì để làm bạn Bi vui lên?',
        vocab: ['xin lỗi', 'lễ phép', 'dũng cảm'],
      },
      {
        caption: 'Hai bạn cùng chung tay xếp lại tòa tháp gỗ còn cao và vững hơn trước nữa. Cả hai cười thật tươi!',
        prompt: 'Khi mình biết xin lỗi và giúp bạn, tình bạn sẽ thế nào nhỉ?',
        vocab: ['làm hòa', 'chung tay', 'vui vẻ'],
      },
    ],
  },
  {
    id: 'gau-con-hit-tho-khi-hoi-gian',
    title: 'Gấu Con Hít Thở Khi Hơi Giận',
    theme: 'feelings',
    themeLabel: 'Cảm xúc & Lễ phép',
    age: '3–6 tuổi',
    emoji: '🌬️',
    description: 'Khi lắp ghép mãi chưa khớp khiến lòng hơi bực, Gấu Con nhớ hít thở thật chậm để bình tĩnh và làm thành công.',
    frames: [
      {
        caption: 'Gấu Con đang lắp ghép một chiếc xe gỗ nhỏ nhưng thử hai lần mà bánh xe vẫn chưa khớp vào trục.',
        prompt: 'Bạn Gấu Con đang gặp khó khăn gì khi lắp chiếc xe gỗ?',
        vocab: ['lắp ghép', 'xe gỗ', 'khó khăn'],
      },
      {
        caption: 'Gấu Con hơi nhíu mày và thấy hai má nóng lên một chút vì bực mình.',
        prompt: 'Khi không làm được ngay một việc khó, con có hay thấy hơi bực như Gấu Con không?',
        vocab: ['hơi giận', 'nhíu mày', 'cảm xúc'],
      },
      {
        caption: 'Gấu Con nhớ lời cô giáo dặn: đặt tay lên bụng, hít vào một hơi như ngửi hoa rồi thổi ra thật chậm!',
        prompt: 'Con thử cùng Gấu Con hít vào một hơi và thổi ra thật chậm xem nào!',
        vocab: ['hít thở', 'bình tĩnh', 'thư giãn'],
      },
      {
        caption: 'Bình tĩnh lại rồi, Gấu Con quan sát kỹ và lắp khớp ngay bánh xe! Chiếc xe gỗ lăn bon bon thật tuyệt!',
        prompt: 'Nhờ bình tĩnh hít thở, Gấu Con đã làm được điều gì thật giỏi?',
        vocab: ['thành công', 'kiên nhẫn', 'tự hào'],
      },
    ],
  },
];
