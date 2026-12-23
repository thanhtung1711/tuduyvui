// CONTENT: cake-tower levels (planning, thinking backwards). Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, lessons: [...] }
// Level: { id (unique, starts with 'tower-'), title, intro, cakes, start, goal, best }
// cakes: how many cakes (2 to 5); their sizes are 1 (smallest) to `cakes`.
// start: the three plates at the start, each a list of sizes, bottom first; a cake never lies on a smaller one.
// goal:  the three plates as they have to be (shown as the picture in the panel).
// best:  fewest moves. tests/check-towers.js checks it by trying every way.

var TOWER_STAGES = [
  {
    id: 'tower1', name: 'Làm quen', sub: 'bánh to ở dưới, bánh nhỏ ở trên', icon: '🍰',
    lessons: [
      {
        id: 'tower-first', title: 'Hai chiếc bánh', cakes: 2, best: 3,
        start: [[2, 1], [], []], goal: [[], [], [2, 1]],
        intro: 'Cún muốn xếp bánh cho giống hình mẫu. Chạm một đĩa để nhấc chiếc bánh trên cùng, rồi chạm đĩa khác để đặt xuống. Bánh to không được đè lên bánh nhỏ!'
      },
      {
        id: 'tower-near', title: 'Sắp xong rồi', cakes: 3, best: 2,
        start: [[1], [2], [3]], goal: [[], [], [3, 2, 1]],
        intro: 'Chỉ còn hai lần chuyển nữa là giống hình mẫu. Chuyển bánh nào trước nhỉ?'
      },
      {
        id: 'tower-three', title: 'Ba lần chuyển', cakes: 3, best: 3,
        start: [[2, 1], [3], []], goal: [[], [3, 2, 1], []],
        intro: 'Nhìn hình mẫu: cả ba bánh phải nằm ở đĩa giữa. Chuyển càng ít lần càng nhiều sao!'
      },
      {
        id: 'tower-five', title: 'Năm lần chuyển', cakes: 3, best: 5,
        start: [[1], [2], [3]], goal: [[3, 2, 1], [], []],
        intro: 'Muốn chuyển bánh to thì các bánh nhỏ phải tránh sang đĩa khác trước đã.'
      },
      {
        id: 'tower-classic', title: 'Ba chiếc bánh', cakes: 3, best: 7,
        start: [[3, 2, 1], [], []], goal: [[], [], [3, 2, 1]],
        intro: 'Chuyển cả chồng ba bánh sang đĩa bên phải. Ít nhất là bảy lần chuyển đấy!'
      }
    ]
  },
  {
    id: 'tower2', name: 'Chuyển cả chồng', sub: 'gom hết bánh về một đĩa', icon: '🎂',
    lessons: [
      {
        id: 'tower-gather', title: 'Gom bánh về giữa', cakes: 3, best: 6,
        start: [[], [1], [3, 2]], goal: [[], [3, 2, 1], []],
        intro: 'Bánh đang nằm rải rác. Gom hết về đĩa giữa, bánh to nhất nằm dưới cùng!'
      },
      {
        id: 'tower-left', title: 'Về đĩa bên trái', cakes: 3, best: 7,
        start: [[], [], [3, 2, 1]], goal: [[3, 2, 1], [], []],
        intro: 'Lần này chuyển ngược lại: cả chồng từ bên phải về bên trái.'
      },
      {
        id: 'tower-four-near', title: 'Bốn bánh, năm lần', cakes: 4, best: 5,
        start: [[3, 1], [2], [4]], goal: [[], [], [4, 3, 2, 1]],
        intro: 'Thêm một chiếc bánh nữa. Bánh to nhất đã nằm đúng chỗ chưa? Nếu rồi thì đừng động vào nó!'
      },
      {
        id: 'tower-four-seven', title: 'Bốn bánh, bảy lần', cakes: 4, best: 7,
        start: [[3], [], [4, 2, 1]], goal: [[], [], [4, 3, 2, 1]],
        intro: 'Tìm chiếc bánh to nhất còn nằm sai chỗ. Phải dọn đường cho nó trước.'
      },
      {
        id: 'tower-four-eight', title: 'Dọn đường', cakes: 4, best: 8,
        start: [[4], [], [3, 2, 1]], goal: [[], [4, 3, 2, 1], []],
        intro: 'Muốn đặt bánh to xuống một đĩa thì đĩa đó phải trống, hoặc chỉ có bánh to hơn.'
      },
      {
        id: 'tower-four-nine', title: 'Chín lần chuyển', cakes: 4, best: 9,
        start: [[], [4, 1], [3, 2]], goal: [[4, 3, 2, 1], [], []],
        intro: 'Nghĩ ngược từ hình mẫu: bước cuối cùng sẽ là đặt bánh nhỏ nhất lên trên cùng.'
      },
      {
        id: 'tower-four-ten', title: 'Mười lần chuyển', cakes: 4, best: 10,
        start: [[3], [4, 2], [1]], goal: [[], [], [4, 3, 2, 1]],
        intro: 'Đừng vội. Trước mỗi lần nhấc bánh, nghĩ xem chiếc sau đó sẽ đi đâu.'
      },
      {
        id: 'tower-four-eleven', title: 'Mười một lần', cakes: 4, best: 11,
        start: [[3], [], [4, 2, 1]], goal: [[], [4, 3, 2, 1], []],
        intro: 'Bánh nhỏ nhất đi lại nhiều nhất: cứ hai lần chuyển thì một lần là nó.'
      },
      {
        id: 'tower-four-thirteen', title: 'Gần cả chồng', cakes: 4, best: 13,
        start: [[2], [4, 3], [1]], goal: [[4, 3, 2, 1], [], []],
        intro: 'Mười ba lần chuyển. Bấm "Làm lại" nếu con thấy mình đi lạc nhé!'
      },
      {
        id: 'tower-four', title: 'Bốn chiếc bánh', cakes: 4, best: 15,
        start: [[4, 3, 2, 1], [], []], goal: [[], [], [4, 3, 2, 1]],
        intro: 'Cả chồng bốn bánh sang đĩa bên phải: ít nhất mười lăm lần chuyển. Con làm được không?'
      }
    ]
  },
  {
    id: 'tower3', name: 'Theo hình mẫu', sub: 'mỗi đĩa một kiểu', icon: '🖼️',
    lessons: [
      {
        id: 'tower-pic', title: 'Mỗi đĩa một ít', cakes: 3, best: 3,
        start: [[3, 1], [], [2]], goal: [[3, 2], [], [1]],
        intro: 'Hình mẫu không còn là một chồng nữa. Xem kỹ bánh nào nằm ở đĩa nào!'
      },
      {
        id: 'tower-pic-five', title: 'Chia bánh', cakes: 3, best: 5,
        start: [[3, 1], [], [2]], goal: [[2, 1], [3], []],
        intro: 'Bánh nào đã nằm đúng chỗ như hình mẫu thì cố đừng động vào.'
      },
      {
        id: 'tower-pic-four', title: 'Bốn bánh chia ra', cakes: 4, best: 4,
        start: [[3], [2, 1], [4]], goal: [[2], [1], [4, 3]],
        intro: 'Bốn bánh, bốn lần chuyển. Mỗi lần chuyển đều phải đúng!'
      },
      {
        id: 'tower-pic-six', title: 'Sáu lần chuyển', cakes: 4, best: 6,
        start: [[3, 1], [], [4, 2]], goal: [[2, 1], [], [4, 3]],
        intro: 'Bắt đầu từ chiếc bánh to nhất còn sai chỗ: nó phải tới đĩa nào?'
      },
      {
        id: 'tower-pic-eight', title: 'Tám lần chuyển', cakes: 4, best: 8,
        start: [[3, 1], [2], [4]], goal: [[], [4, 3], [2, 1]],
        intro: 'Có lúc phải đặt tạm một chiếc bánh sang đĩa khác rồi mới lấy lại.'
      },
      {
        id: 'tower-pic-ten', title: 'Mười lần chuyển', cakes: 4, best: 10,
        start: [[2, 1], [4], [3]], goal: [[4, 3, 2], [], [1]],
        intro: 'Dài hơn rồi đấy. Xong bánh to mới lo bánh nhỏ nhé!'
      },
      {
        id: 'tower-pic-big', title: 'Năm chiếc bánh', cakes: 5, best: 6,
        start: [[2, 1], [5], [4, 3]], goal: [[3], [5, 1], [4, 2]],
        intro: 'Năm chiếc bánh! Nhìn thì nhiều nhưng chỉ cần sáu lần chuyển thôi.'
      },
      {
        id: 'tower-pic-big-eight', title: 'Năm bánh, tám lần', cakes: 5, best: 8,
        start: [[2, 1], [5, 4], [3]], goal: [[4, 2, 1], [5, 3], []],
        intro: 'So từng đĩa với hình mẫu, từ bánh dưới cùng lên.'
      },
      {
        id: 'tower-pic-big-ten', title: 'Năm bánh, mười lần', cakes: 5, best: 10,
        start: [[5], [4, 3, 2, 1], []], goal: [[4, 1], [], [5, 3, 2]],
        intro: 'Bánh to nhất nằm đúng chỗ chưa? Rồi tới bánh to thứ hai?'
      },
      {
        id: 'tower-pic-last', title: 'Thợ bánh giỏi nhất', cakes: 5, best: 12,
        start: [[], [4, 3, 1], [5, 2]], goal: [[5, 3, 2, 1], [], [4]],
        intro: 'Bài cuối: mười hai lần chuyển. Nghĩ trước vài bước rồi hãy nhấc bánh!'
      }
    ]
  }
];
