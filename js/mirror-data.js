// CONTENT: mirror levels (symmetry). Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, lessons: [...] }
// Level: { id (unique, starts with 'mir-'), title, intro, mirror, grid, given }
// grid: the finished picture, one string per row. '.' empty, 'r' red box, 'b' blue drum,
//       'y' yellow cone, 'g' green ball. It must look the same in the mirror(s).
// mirror: 'v' one standing mirror down the middle (left = right)
//         'h' one mirror across the middle (top = bottom)
//         'both' the two together
// given: the cells shown at the start; the child fills the others.
//        'left' | 'top' | 'topleft' (a half or a quarter), or rows of '#' (given) and '.' (to fill)
// tests/check-mirrors.js checks the picture is symmetric and every cell to fill can be worked out.

var MIRROR_STAGES = [
  {
    id: 'mir1', name: 'Gương đứng', sub: 'bên trái sao, bên phải vậy', icon: '🪞',
    lessons: [
      {
        id: 'mir-first', title: 'Soi gương', mirror: 'v', given: 'left',
        intro: 'Tấm gương ở giữa. Xếp bên phải cho giống hệt bên trái trong gương, rồi bấm "Soi gương" nhé!',
        grid: ['r..r', 'rrrr', 'r..r']
      },
      {
        id: 'mir-step', title: 'Bậc thang', mirror: 'v', given: 'left',
        intro: 'Ô sát gương bên này thì soi sang ô sát gương bên kia. Đếm từ gương ra nhé!',
        grid: ['b..b', 'bbbb', '.bb.', 'bbbb']
      },
      {
        id: 'mir-two', title: 'Hai loại khối', mirror: 'v', given: 'left',
        intro: 'Có hai loại khối rồi. Nhớ chọn đúng khối trong khay trước khi xếp!',
        grid: ['ryyr', 'r..r', 'yrry', '.yy.']
      },
      {
        id: 'mir-wide', title: 'Gương rộng', mirror: 'v', given: 'left',
        intro: 'Mỗi bên có ba cột. Cột xa gương nhất soi sang cột xa gương nhất bên kia.',
        grid: ['r....r', 'rb..br', '.bbbb.', 'y.bb.y']
      },
      {
        id: 'mir-big', title: 'Bức tranh lớn', mirror: 'v', given: 'left',
        intro: 'Làm từng hàng một cho khỏi nhầm nhé!',
        grid: ['g.rr.g', '.grrg.', 'yg..gy', 'y.bb.y', '.bbbb.']
      }
    ]
  },
  {
    id: 'mir2', name: 'Gương nằm', sub: 'bên trên sao, bên dưới vậy', icon: '↕️',
    lessons: [
      {
        id: 'mir-down', title: 'Gương nằm ngang', mirror: 'h', given: 'top',
        intro: 'Bây giờ gương nằm ngang. Hàng sát gương ở trên soi xuống hàng sát gương ở dưới!',
        grid: ['r.r', '.r.', '.r.', 'r.r']
      },
      {
        id: 'mir-down2', title: 'Trên và dưới', mirror: 'h', given: 'top',
        intro: 'Soi từ trên xuống dưới: cột nào vẫn ở cột đó, chỉ đổi hàng thôi.',
        grid: ['bb.y', '.b.y', '.b.y', 'bb.y']
      },
      {
        id: 'mir-down3', title: 'Mũi tên', mirror: 'h', given: 'top',
        intro: 'Hàng xa gương nhất ở trên sẽ thành hàng xa gương nhất ở dưới.',
        grid: ['r.g.r', '.rgr.', '.rgr.', 'r.g.r']
      },
      {
        id: 'mir-down4', title: 'Gương nằm rộng', mirror: 'h', given: 'top',
        intro: 'Sáu cột lận! Làm từng cột một: cột nào soi xuống đúng cột đó.',
        grid: ['r.bb.r', '.yggy.', '.yggy.', 'r.bb.r']
      },
      {
        id: 'mir-tall', title: 'Gương nằm cao', mirror: 'h', given: 'top',
        intro: 'Mỗi bên gương có ba hàng. Hàng sát gương soi sang hàng sát gương.',
        grid: ['r..b', '.rb.', 'g..y', 'g..y', '.rb.', 'r..b']
      },
      {
        id: 'mir-tall2', title: 'Ba hàng, năm cột', mirror: 'h', given: 'top',
        intro: 'Hàng trên cùng sẽ thành hàng dưới cùng. Đừng xếp lộn thứ tự nhé!',
        grid: ['y.r.y', '.gbg.', 'b.r.b', 'b.r.b', '.gbg.', 'y.r.y']
      },
      {
        id: 'mir-gaps', title: 'Mỗi bên một nửa', mirror: 'h',
        intro: 'Lần này mỗi bên gương đều thiếu vài ô. Nhìn bên kia để biết ô trống cần khối gì!',
        grid: ['ry.b', '.yrb', '.yrb', 'ry.b'],
        given: ['##..', '..##', '##..', '..##']
      },
      {
        id: 'mir-gaps2', title: 'Ghép hai nửa', mirror: 'h',
        intro: 'Ô nào cũng có một ô "bạn" bên kia gương. Tìm ô bạn rồi xếp cho giống!',
        grid: ['g.rb.y', 'yg.rb.', 'yg.rb.', 'g.rb.y'],
        given: ['###...', '...###', '###...', '...###']
      },
      {
        id: 'mir-gaps3', title: 'Cột này trên, cột kia dưới', mirror: 'h',
        intro: 'Cột thì có sẵn ở trên, cột thì có sẵn ở dưới. Soi từng cột qua gương nhé!',
        grid: ['rb.g', '.ybr', 'gr.y', 'gr.y', '.ybr', 'rb.g'],
        given: ['#.#.', '#.#.', '#.#.', '.#.#', '.#.#', '.#.#']
      },
      {
        id: 'mir-gaps4', title: 'Bàn cờ', mirror: 'h',
        intro: 'Ô có sẵn nằm xen kẽ như bàn cờ. Mỗi ô trống có đúng một ô bạn bên kia gương.',
        grid: ['rg.b.y', '.yrg.b', 'b.ygr.', 'b.ygr.', '.yrg.b', 'rg.b.y'],
        given: ['#.#.#.', '.#.#.#', '#.#.#.', '.#.#.#', '#.#.#.', '.#.#.#']
      }
    ]
  },
  {
    id: 'mir3', name: 'Hai gương', sub: 'một góc thành cả bức tranh', icon: '✨',
    lessons: [
      {
        id: 'mir-four', title: 'Hai tấm gương', mirror: 'both', given: 'topleft',
        intro: 'Có hai tấm gương! Soi sang phải trước, rồi soi cả nửa trên xuống dưới.',
        grid: ['r..r', '.rr.', '.rr.', 'r..r']
      },
      {
        id: 'mir-four2', title: 'Bốn góc', mirror: 'both', given: 'topleft',
        intro: 'Một góc được soi thành bốn góc. Góc đối diện giống như bị lật hai lần!',
        grid: ['byyb', 'b..b', 'b..b', 'byyb']
      },
      {
        id: 'mir-four5', title: 'Tranh cao', mirror: 'both', given: 'topleft',
        intro: 'Góc có sẵn cao ba hàng. Soi sang phải trước, rồi soi cả nửa trên xuống.',
        grid: ['r..r', 'byyb', '.gg.', '.gg.', 'byyb', 'r..r']
      },
      {
        id: 'mir-four6', title: 'Tranh rộng', mirror: 'both', given: 'topleft',
        intro: 'Góc có sẵn rộng ba cột. Cột sát gương vẫn sát gương ở bên kia.',
        grid: ['g.rr.g', 'yb..by', 'yb..by', 'g.rr.g']
      },
      {
        id: 'mir-four3', title: 'Đường chéo', mirror: 'both', given: 'topleft',
        intro: 'Bức tranh lớn hơn rồi. Soi sang phải cho xong, rồi mới soi xuống dưới nhé!',
        grid: ['r....r', '.g..g.', '..rr..', '..rr..', '.g..g.', 'r....r']
      },
      {
        id: 'mir-four4', title: 'Bông hoa', mirror: 'both', given: 'topleft',
        intro: 'Ba loại khối, hai tấm gương. Từ từ từng góc một nhé!',
        grid: ['yb..by', 'b.gg.b', '.gggg.', '.gggg.', 'b.gg.b', 'yb..by']
      },
      {
        id: 'mir-four7', title: 'Tấm thảm', mirror: 'both', given: 'topleft',
        intro: 'Bốn loại khối, hai tấm gương. Xong một góc rồi mới sang góc khác nhé!',
        grid: ['rbyybr', 'b.gg.b', 'yg..gy', 'yg..gy', 'b.gg.b', 'rbyybr']
      },
      {
        id: 'mir-scatter', title: 'Mỗi góc một ít', mirror: 'both',
        intro: 'Các khối có sẵn nằm ở nhiều góc. Mỗi ô trống soi qua gương nào thì gặp ô có sẵn?',
        grid: ['rbbr', 'yggy', 'yggy', 'rbbr'],
        given: ['#.#.', '....', '#.#.', '....']
      },
      {
        id: 'mir-scatter2', title: 'Tìm ô bạn', mirror: 'both',
        intro: 'Mỗi ô trống có ba ô bạn qua hai tấm gương. Tìm ô bạn nào có sẵn khối rồi xếp theo.',
        grid: ['yr..ry', 'rgbbgr', '.byyb.', '.byyb.', 'rgbbgr', 'yr..ry'],
        given: ['#...#.', '.#.#..', '..#...', '#...#.', '.....#', '..#...']
      },
      {
        id: 'mir-master', title: 'Người soi gương giỏi', mirror: 'both',
        intro: 'Màn cuối! Các khối có sẵn nằm rải rác. Mỗi ô trống có bạn ở ba chỗ, tìm một bạn là đủ.',
        grid: ['rg..gr', 'gbyybg', '.yrry.', '.yrry.', 'gbyybg', 'rg..gr'],
        given: ['#.#...', '.#....', '#.#...', '....#.', '...#.#', '....#.']
      }
    ]
  }
];
