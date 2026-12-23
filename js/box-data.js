// CONTENT: box levels (piles of boxes seen from different sides). Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, lessons: [...] }
// Level: { id (unique, starts with 'box-'), title, intro, kind, heights, ... }
// heights: how many boxes stand on each cell, one string per row of cells, one digit (0-4) per
//          cell. The first row is at the back, the last row at the front (near "Phía trước").
// kind 'count': how many boxes in all?   options: [numbers], one of them is right
// kind 'view':  what does the pile look like from one side?
//               view: 'front' | 'side' (from the right) | 'top'
//               options: pictures, one of them is right.
//                 front: the tallest pile of each column, left to right:   '321'
//                 side:  the tallest pile of each row, front row first:    '123'
//                 top:   1 = boxes there, 0 = none, rows from the back:    '110/011'
// kind 'build': the child builds a pile that looks like the pictures.
//               show: which pictures are given, of 'front', 'side', 'top'.
//               heights is one right pile; any pile with the same pictures wins.
// tests/check-boxes.js checks every level has exactly one right option (or can be built).

var BOX_STAGES = [
  {
    id: 'box1', name: 'Đếm hộp', sub: 'đếm cả hộp bị che', icon: '🔢',
    lessons: [
      {
        id: 'box-first', title: 'Mấy cái hộp?', kind: 'count', heights: ['21'], options: [2, 3, 4],
        intro: 'Cún xếp hộp thành chồng. Đếm xem có tất cả mấy hộp nhé! Vuốt ngang để xoay xem.'
      },
      {
        id: 'box-under', title: 'Hộp nằm dưới', kind: 'count', heights: ['11', '21'], options: [4, 5, 6],
        intro: 'Hộp ở trên phải có hộp ở dưới đỡ. Nhớ đếm cả hộp nằm dưới nhé!'
      },
      {
        id: 'box-hidden', title: 'Hộp bị che', kind: 'count', heights: ['22', '21'], options: [5, 6, 7, 8],
        intro: 'Có hộp bị che khuất không nhìn thấy. Đếm từng chồng một cho khỏi sót!'
      },
      {
        id: 'box-stairs', title: 'Bậc thang', kind: 'count', heights: ['321', '210', '100'], options: [6, 8, 10, 12],
        intro: 'Chồng hộp như cái cầu thang. Đếm từng chồng rồi cộng lại nhé!'
      },
      {
        id: 'box-many', title: 'Chồng hộp lớn', kind: 'count', heights: ['332', '221', '110'], options: [12, 14, 15, 16],
        intro: 'Nhiều hộp quá! Đếm theo từng hàng: hàng sau, hàng giữa, hàng trước.'
      },
      {
        id: 'box-wall', title: 'Bức tường', kind: 'count', heights: ['222', '222'], options: [8, 10, 12, 14],
        intro: 'Chồng nào cũng cao bằng nhau. Đếm một chồng rồi tính cả bức tường nhé!'
      },
      {
        id: 'box-corners', title: 'Bốn góc', kind: 'count', heights: ['202', '010', '202'], options: [7, 8, 9, 10],
        intro: 'Có ô trống, có ô chỉ một hộp. Xoay xem cho kỹ kẻo sót hộp ở giữa!'
      },
      {
        id: 'box-tower', title: 'Tháp cao', kind: 'count', heights: ['240', '121', '010'], options: [9, 10, 11, 13],
        intro: 'Cái tháp ở giữa cao tới bốn hộp. Đếm từng chồng một nhé!'
      },
      {
        id: 'box-hill', title: 'Ngọn đồi', kind: 'count', heights: ['1221', '2332', '1221'], options: [18, 20, 22, 24],
        intro: 'Sân rộng hơn rồi. Đếm từng hàng, ghi nhớ rồi cộng lại!'
      },
      {
        id: 'box-big', title: 'Cầu thang lớn', kind: 'count', heights: ['4321', '3210', '2100', '1000'], options: [16, 18, 20, 24],
        intro: 'Màn đếm khó nhất! Mỗi hàng lại thấp dần đi. Con đếm được bao nhiêu?'
      }
    ]
  },
  {
    id: 'box2', name: 'Cún thấy gì?', sub: 'nhìn từ trước, từ bên, từ trên', icon: '👀',
    lessons: [
      {
        id: 'box-front', title: 'Nhìn từ phía trước', kind: 'view', view: 'front', heights: ['12'], options: ['21', '12', '22'],
        intro: 'Cún đứng ở phía trước nhìn vào chồng hộp. Cún thấy hình nào?'
      },
      {
        id: 'box-front2', title: 'Hộp sau, hộp trước', kind: 'view', view: 'front', heights: ['20', '11'], options: ['11', '12', '21'],
        intro: 'Nhìn từ phía trước, chồng cao ở sau vẫn nhô lên trên chồng thấp ở trước.'
      },
      {
        id: 'box-side', title: 'Nhìn từ bên phải', kind: 'view', view: 'side', heights: ['30', '11', '10'], options: ['311', '113', '131'],
        intro: 'Bây giờ Cún sang đứng bên phải. Từ chỗ đó Cún thấy hình nào?'
      },
      {
        id: 'box-top', title: 'Nhìn từ trên xuống', kind: 'view', view: 'top', heights: ['210', '031', '002'],
        options: ['011/110/100', '110/011/001', '111/011/001'],
        intro: 'Nhìn thẳng từ trên xuống thì chỉ thấy nóc hộp. Chỗ nào có hộp, chỗ nào trống?'
      },
      {
        id: 'box-front3', title: 'Chồng hộp rối', kind: 'view', view: 'front', heights: ['120', '311', '012'], options: ['322', '223', '321', '312'],
        intro: 'Với mỗi cột, tìm chồng cao nhất. Cún đứng phía trước thấy hình nào?'
      },
      {
        id: 'box-side2', title: 'Trước khác, bên khác', kind: 'view', view: 'side', heights: ['10', '12'], options: ['12', '21', '11'],
        intro: 'Nhìn từ trước một kiểu, nhìn từ bên phải một kiểu. Cún đang đứng bên phải nhé!'
      },
      {
        id: 'box-top2', title: 'Nhìn từ trên lần nữa', kind: 'view', view: 'top', heights: ['102', '030'], options: ['101/010', '010/101', '111/010'],
        intro: 'Chồng cao hay thấp, nhìn từ trên xuống đều chỉ là một ô. Ô nào có hộp?'
      },
      {
        id: 'box-side3', title: 'Bên phải chồng hộp rối', kind: 'view', view: 'side', heights: ['120', '311', '012'], options: ['232', '322', '223', '332'],
        intro: 'Với mỗi hàng, tìm chồng cao nhất. Hàng trước nằm bên trái hình nhé!'
      },
      {
        id: 'box-front4', title: 'Bốn cột', kind: 'view', view: 'front', heights: ['1032', '2101'], options: ['2132', '2312', '1032', '2131'],
        intro: 'Sân có bốn cột. Đứng phía trước, mỗi cột Cún thấy cao mấy hộp?'
      },
      {
        id: 'box-side4', title: 'Con mắt tinh', kind: 'view', view: 'side', heights: ['0130', '2011', '1002'], options: ['223', '322', '232', '123'],
        intro: 'Màn khó nhất của chặng! Cún đứng bên phải, có ba hàng hộp trước mặt.'
      }
    ]
  },
  {
    id: 'box3', name: 'Xếp theo hình', sub: 'xếp hộp cho giống hình vẽ', icon: '🏗️',
    lessons: [
      {
        id: 'box-build', title: 'Con xếp nhé', kind: 'build', show: ['front'], heights: ['21'],
        intro: 'Chạm vào ô để đặt hộp. Xếp sao cho nhìn từ phía trước giống hình vẽ, rồi bấm "Xem thử"!'
      },
      {
        id: 'box-build2', title: 'Hai hình vẽ', kind: 'build', show: ['front', 'side'], heights: ['12', '01'],
        intro: 'Có hai hình: nhìn từ trước và nhìn từ bên phải. Chồng hộp phải giống cả hai!'
      },
      {
        id: 'box-build3', title: 'Sân rộng hơn', kind: 'build', show: ['front', 'side'], heights: ['300', '020', '001'],
        intro: 'Sân có chín ô. Có nhiều cách xếp đúng, con tìm một cách nhé!'
      },
      {
        id: 'box-build4', title: 'Thêm hình từ trên', kind: 'build', show: ['front', 'side', 'top'], heights: ['210', '011'],
        intro: 'Hình nhìn từ trên cho biết ô nào có hộp. Xếp cho giống cả ba hình!'
      },
      {
        id: 'box-build5', title: 'Thợ xếp hộp', kind: 'build', show: ['front', 'side', 'top'], heights: ['310', '120', '011'],
        intro: 'Sân chín ô, ba hình vẽ. Xem hình từ trên trước, rồi xếp cao dần cho giống hai hình kia.'
      },
      {
        id: 'box-build6', title: 'Chéo nhau', kind: 'build', show: ['front', 'side'], heights: ['10', '02'],
        intro: 'Nhìn từ trước: thấp rồi cao. Nhìn từ bên phải: cao rồi thấp. Xếp sao cho đúng cả hai?'
      },
      {
        id: 'box-build7', title: 'Từ bên và từ trên', kind: 'build', show: ['side', 'top'], heights: ['200', '110'],
        intro: 'Lần này không có hình nhìn từ trước. Xem hình từ trên để biết đặt hộp ở ô nào!'
      },
      {
        id: 'box-build8', title: 'Tháp ở giữa', kind: 'build', show: ['front', 'side'], heights: ['010', '131', '010'],
        intro: 'Nhìn từ trước hay từ bên phải đều thấy cái tháp ở giữa. Con xếp thử xem!'
      },
      {
        id: 'box-build9', title: 'Sân dài', kind: 'build', show: ['front', 'side', 'top'], heights: ['1203', '1010'],
        intro: 'Sân có bốn cột, hai hàng. Xếp cho giống cả ba hình nhé!'
      },
      {
        id: 'box-build10', title: 'Thợ cả', kind: 'build', show: ['front', 'side', 'top'], heights: ['2100', '0310', '0012'],
        intro: 'Màn cuối! Sân mười hai ô, ba hình vẽ. Xem hình từ trên trước rồi xếp cao dần.'
      }
    ]
  }
];
