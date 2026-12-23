// CONTENT: pouring levels (planning several steps ahead). Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, lessons: [...] }
// Level: { id (unique, starts with 'pour-'), title, intro, jugs, start, tap, goal, best }
// jugs:  how many litres each jug holds, left to right (2 or 3 jugs, 1 to 9 litres).
// start: litres in each jug at the start. Left out = all empty.
// tap:   true = there is a tap (fills a jug to the top) and a flower pot (empties a jug).
// goal:  the level is won when one jug holds exactly this many litres.
// best:  fewest pours that win. tests/check-pours.js checks it by trying every way.

var POUR_STAGES = [
  {
    id: 'pour1', name: 'Rót qua lại', sub: 'rót từ bình này sang bình kia', icon: '🫗',
    lessons: [
      {
        id: 'pour-first', title: 'Rót một lần', jugs: [5, 3], start: [5, 0], goal: 2, best: 1,
        intro: 'Cún cần đúng 2 lít nước. Chạm bình có nước, rồi chạm bình trống để rót sang. Rót tới khi bình kia đầy thì dừng!'
      },
      {
        id: 'pour-two', title: 'Rót hai lần', jugs: [8, 5, 3], start: [8, 0, 0], goal: 2, best: 2,
        intro: 'Có ba bình. Rót đầy bình 5 lít, rồi từ đó rót đầy bình 3 lít thì còn lại mấy lít?'
      },
      {
        id: 'pour-three', title: 'Cần 3 lít', jugs: [9, 5, 2], start: [9, 0, 0], goal: 3, best: 2,
        intro: 'Không có bình nào 3 lít cả. Nhưng 5 bớt đi 2 thì bằng mấy nhỉ?'
      },
      {
        id: 'pour-six', title: 'Cần 6 lít', jugs: [7, 4, 3], start: [7, 0, 0], goal: 6, best: 3,
        intro: 'Lần này phải rót ba lần. Nghĩ trước rồi hãy rót nhé!'
      },
      {
        id: 'pour-back', title: 'Rót ngược lại', jugs: [8, 5, 3], start: [8, 0, 0], goal: 6, best: 3,
        intro: 'Có lúc phải rót ngược về bình lớn. Thử xem!'
      },
      {
        id: 'pour-five', title: 'Cần 5 lít', jugs: [9, 6, 2], start: [9, 0, 0], goal: 5, best: 3,
        intro: 'Số lần rót càng ít thì càng nhiều sao. Bấm "Làm lại" nếu con muốn thử cách khác!'
      }
    ]
  },
  {
    id: 'pour2', name: 'Vòi nước', sub: 'hứng nước ở vòi, thừa thì tưới cây', icon: '🚰',
    lessons: [
      {
        id: 'pour-tap', title: 'Mở vòi nước', jugs: [5, 3], tap: true, goal: 2, best: 2,
        intro: 'Các bình đều trống. Chạm vòi nước rồi chạm một bình để hứng đầy bình đó. Muốn đổ nước đi thì chạm bình rồi chạm chậu cây!'
      },
      {
        id: 'pour-one', title: 'Cần 1 lít', jugs: [4, 3], tap: true, goal: 1, best: 2,
        intro: 'Hứng đầy bình nào trước thì rót sang bình kia sẽ còn lại 1 lít?'
      },
      {
        id: 'pour-small', title: 'Đổ đi rồi rót tiếp', jugs: [5, 2], tap: true, goal: 1, best: 4,
        intro: 'Từ bình 5 lít rót ra hai lần 2 lít thì còn lại mấy lít? Bình nhỏ đầy rồi thì đổ đi tưới cây: chạm bình, rồi chạm chậu cây!'
      },
      {
        id: 'pour-left', title: 'Phần còn thừa', jugs: [5, 3], tap: true, goal: 1, best: 4,
        intro: 'Hai lần 3 lít là 6 lít, mà bình lớn chỉ chứa 5 lít. Vậy thừa ra mấy lít?'
      },
      {
        id: 'pour-seven', title: 'Bình 7 lít', jugs: [7, 3], tap: true, goal: 1, best: 4,
        intro: 'Từ bình 7 lít rót ra hai lần 3 lít thì còn lại mấy lít?'
      },
      {
        id: 'pour-twice', title: 'Hứng hai lần', jugs: [4, 3], tap: true, goal: 2, best: 4,
        intro: 'Hứng bình nhỏ hai lần, lần nào cũng rót hết sang bình lớn. Lần thứ hai sẽ thừa lại mấy lít?'
      },
      {
        id: 'pour-nine', title: 'Bình 9 lít', jugs: [9, 4], tap: true, goal: 1, best: 4,
        intro: 'Từ bình 9 lít rót ra hai lần 4 lít thì còn lại mấy lít?'
      },
      {
        id: 'pour-four', title: 'Cần 4 lít', jugs: [5, 3], tap: true, goal: 4, best: 6,
        intro: 'Bài này phải rót sáu lần. Gợi ý: làm sao để bình 3 lít chỉ còn trống đúng 1 lít?'
      },
      {
        id: 'pour-long', title: 'Rót thật khéo', jugs: [7, 3], tap: true, goal: 2, best: 6,
        intro: 'Ba lần 3 lít là 9 lít. Bình lớn chứa được 7 lít thì thừa ra mấy lít?'
      },
      {
        id: 'pour-near', title: 'Hai bình gần bằng nhau', jugs: [5, 4], tap: true, goal: 2, best: 6,
        intro: 'Hứng bình 4 lít rồi rót sang bình 5 lít, làm ba lượt. Bình 5 lít đầy thì đổ đi tưới cây rồi rót tiếp phần thừa!'
      }
    ]
  },
  {
    id: 'pour3', name: 'Thử thách', sub: 'nghĩ trước nhiều bước', icon: '🏆',
    lessons: [
      {
        id: 'pour-hard-one', title: 'Ba bình, cần 1 lít', jugs: [8, 5, 3], start: [8, 0, 0], goal: 1, best: 4,
        intro: 'Không có vòi nước, chỉ rót qua lại giữa ba bình. Phải rót bốn lần đấy!'
      },
      {
        id: 'pour-hard-five', title: 'Ba bình, cần 5 lít', jugs: [7, 4, 3], start: [7, 0, 0], goal: 5, best: 5,
        intro: 'Phải rót năm lần mới ra 5 lít. Thử rót đầy bình 3 lít trước xem sao!'
      },
      {
        id: 'pour-hard-seven', title: 'Ba bình, cần 7 lít', jugs: [8, 5, 3], start: [8, 0, 0], goal: 7, best: 5,
        intro: 'Bình to nhất phải còn đúng 7 lít, tức là chỉ thiếu 1 lít. Năm lần rót nhé!'
      },
      {
        id: 'pour-hard-eight', title: 'Ba bình, cần 8 lít', jugs: [9, 5, 2], start: [9, 0, 0], goal: 8, best: 5,
        intro: 'Làm sao để lấy ra khỏi bình 9 lít đúng 1 lít? Bình 5 lít và bình 2 lít sẽ giúp con!'
      },
      {
        id: 'pour-hard-four', title: 'Chia đôi 8 lít', jugs: [8, 5, 3], start: [8, 0, 0], goal: 4, best: 6,
        intro: 'Bài toán nổi tiếng từ xưa: có 8 lít nước, làm sao lấy ra đúng một nửa?'
      },
      {
        id: 'pour-hard-tap', title: 'Bình 7 và bình 5', jugs: [7, 5], tap: true, goal: 4, best: 6,
        intro: 'Hai bình gần bằng nhau nên mỗi lần chỉ chênh ra 2 lít. Kiên nhẫn nhé!'
      },
      {
        id: 'pour-hard-six', title: 'Cần 6 lít', jugs: [7, 4], tap: true, goal: 6, best: 6,
        intro: 'Muốn bình 7 lít còn đúng 6 lít thì phải rót ra đúng 1 lít. Làm sao để bình 4 lít chỉ còn trống 1 lít?'
      },
      {
        id: 'pour-hard-small', title: 'Bình nhỏ chăm chỉ', jugs: [7, 3], tap: true, goal: 5, best: 8,
        intro: 'Hứng bình nhỏ nhiều lần rồi rót sang bình lớn. Bình lớn đầy thì đổ đi và rót tiếp phần thừa!'
      },
      {
        id: 'pour-hard-nine', title: 'Bình 9 và bình 4', jugs: [9, 4], tap: true, goal: 6, best: 8,
        intro: 'Bình 4 lít đang có sẵn 1 lít thì chỉ rót thêm được 3 lít. Mà 9 bớt 3 thì còn mấy nhỉ?'
      },
      {
        id: 'pour-hard-last', title: 'Thử thách cuối', jugs: [8, 5], tap: true, goal: 1, best: 8,
        intro: 'Bài dài nhất: tám lần rót. Cứ hứng đầy bình lớn, rót sang bình nhỏ, rồi xem bình lớn còn lại bao nhiêu!'
      }
    ]
  }
];
