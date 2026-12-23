// CONTENT: coding levels. Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, lessons: [...] }
// Level: { id (unique), title, intro, map, dir, blocks, best, max }
// map: one string per row. '#' tree, '.' grass, 'S' start, 'G' home, 'b' bone.
//      The engine adds a border of trees around it.
// dir: where the puppy looks at the start: 'up' 'right' 'down' 'left'.
// blocks: blocks offered: forward, left, right, repeat, iftree.
// best: number of blocks of the shortest answer (3 stars).
// max: optional limit on the number of blocks.

var CODING_STAGES = [
  {
    id: 'pup1', name: 'Đi và rẽ', sub: 'dặn Cún từng bước', icon: '🐾',
    lessons: [
      {
        id: 'pup-go', title: 'Về nhà nào', dir: 'right', blocks: ['forward'], best: 3,
        intro: 'Chạm khối "Đi tới" để dặn Cún, rồi bấm Chạy nhé!',
        map: ['S..G']
      },
      {
        id: 'pup-turn', title: 'Rẽ phải', dir: 'right', blocks: ['forward', 'left', 'right'], best: 5,
        intro: 'Tới góc thì Cún phải rẽ. Rẽ chỉ là quay người, chưa bước đi đâu.',
        map: ['S..', '##.', '##G']
      },
      {
        id: 'pup-left', title: 'Rẽ trái', dir: 'right', blocks: ['forward', 'left', 'right'], best: 5,
        intro: 'Lần này nhà ở phía trên. Xem mũi tên trước mặt Cún để chọn hướng rẽ nhé!',
        map: ['##G', '##.', 'S..']
      },
      {
        id: 'pup-bone', title: 'Nhặt xương', dir: 'right', blocks: ['forward', 'left', 'right'], best: 7,
        intro: 'Nhặt đủ xương rồi mới về nhà nhé!',
        map: ['S.##', '#b##', '#..G']
      },
      {
        id: 'pup-steps', title: 'Bậc thang nhỏ', dir: 'right', blocks: ['forward', 'left', 'right'], best: 7,
        intro: 'Rẽ phải để đi xuống. Muốn Cún nhìn lại hướng cũ thì rẽ trái.',
        map: ['S.#', '#b.', '##G']
      },
      {
        id: 'pup-back', title: 'Quay đầu lại', dir: 'right', blocks: ['forward', 'left', 'right'], best: 8,
        intro: 'Cục xương ở sau lưng Cún! Rẽ mấy lần thì quay được ra sau nhỉ?',
        map: ['bS.G']
      }
    ]
  },
  {
    id: 'pup2', name: 'Lặp lại', sub: 'làm nhiều lần cho gọn', icon: '🔁',
    lessons: [
      {
        id: 'pup-repeat', title: 'Đường dài', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat'], best: 2, max: 4,
        intro: 'Đường dài quá! Bỏ khối "Đi tới" vào trong khối "Lặp lại" cho gọn.',
        map: ['S.b...G']
      },
      {
        id: 'pup-stairs', title: 'Bậc thang dài', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat'], best: 5, max: 6,
        intro: 'Mỗi bậc: đi tới, rẽ phải để xuống, rồi rẽ trái để quay lại hướng cũ. Lặp lại mấy lần nhỉ?',
        map: ['S.##', '#b.#', '##b.', '###G']
      },
      {
        id: 'pup-square', title: 'Vòng quanh vườn', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat'], best: 4, max: 6,
        intro: 'Khu vườn có bốn cạnh giống nhau. Mỗi cạnh Cún làm những gì?',
        map: ['S.b', 'G#.', 'b.b']
      },
      {
        id: 'pup-corner', title: 'Hai đoạn đường', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat'], best: 4, max: 6,
        intro: 'Có hai đoạn đường dài bằng nhau. Chạm ô ＋ ở ngoài để thêm khối ra ngoài vòng lặp.',
        map: ['S....', '####b', '####.', '####.', '####G']
      },
      {
        id: 'pup-nested', title: 'Vòng trong vòng', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat'], best: 4, max: 5,
        intro: 'Đặt được một khối "Lặp lại" vào trong khối "Lặp lại" khác đấy!',
        map: ['S...b', 'G###.', '.###.', '.###.', 'b...b']
      },
      {
        id: 'pup-up-stairs', title: 'Bậc thang đi lên', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat'], best: 5, max: 6,
        intro: 'Lần này bậc thang đi lên. Mỗi bậc: đi tới, rẽ trái để lên, rồi rẽ phải để quay lại hướng cũ.',
        map: ['###.G', '##b.#', '#b.##', 'S.###']
      },
      {
        id: 'pup-u', title: 'Hình chữ U', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat'], best: 4, max: 6,
        intro: 'Đường đi hình chữ U có ba đoạn giống hệt nhau. Mỗi đoạn Cún làm những gì?',
        map: ['S.b', '##.', 'G.b']
      },
      {
        id: 'pup-c', title: 'Ba đoạn đường dài', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat'], best: 4, max: 6,
        intro: 'Ba đoạn đường dài bằng nhau, nối với nhau bằng những lần rẽ phải. Lồng vòng lặp vào nhau nhé!',
        map: ['S..b', '###.', '###.', 'G..b']
      },
      {
        id: 'pup-long-l', title: 'Hai vòng lặp', dir: 'down', blocks: ['forward', 'left', 'right', 'repeat'], best: 5, max: 7,
        intro: 'Hai đoạn đường dài khác nhau thì cần hai khối "Lặp lại", mỗi khối một con số.',
        map: ['S####', '.####', '.####', 'b...G']
      },
      {
        id: 'pup-round-trip', title: 'Đi rồi vòng về', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat'], best: 7, max: 9,
        intro: 'Đi hết đường trên, xuống dưới rồi quay về. Tìm những đoạn giống nhau để lồng vòng lặp cho gọn!',
        map: ['S...b', '####.', 'G...b']
      }
    ]
  },
  {
    id: 'pup3', name: 'Nếu gặp cây', sub: 'Cún tự biết lúc nào phải rẽ', icon: '🌳',
    lessons: [
      {
        id: 'pup-if', title: 'Gặp cây thì rẽ', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat', 'iftree'], best: 4, max: 5,
        intro: 'Khối "Nếu gặp cây" chỉ làm việc khi có cây ngay trước mặt Cún.',
        map: ['S..b', '###.', 'G..b']
      },
      {
        id: 'pup-if-left', title: 'Rẽ bên nào?', dir: 'left', blocks: ['forward', 'left', 'right', 'repeat', 'iftree'], best: 4, max: 5,
        intro: 'Có cây ngay trước mặt rồi! Rẽ bên nào thì đi được nhỉ?',
        map: ['S###', '.##G', 'b..b']
      },
      {
        id: 'pup-if-back', title: 'Đi tới đi lui', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat', 'iftree'], best: 5, max: 6,
        intro: 'Hết đường thì quay đầu lại. Nhớ nhặt cả hai cục xương nhé!',
        map: ['bG.S.b']
      },
      {
        id: 'pup-if-end', title: 'Đoạn cuối khác rồi', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat', 'iftree'], best: 7, max: 8,
        intro: 'Vòng lặp đưa Cún đi gần hết đường. Đoạn cuối thì dặn riêng nhé!',
        map: ['S..b', '###.', 'b...', '.###', 'G###']
      },
      {
        id: 'pup-if-ring', title: 'Vòng quanh rừng cây', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat', 'iftree'], best: 4, max: 5,
        intro: 'Cứ đi tới, gặp cây thì rẽ phải. Cún sẽ tự đi hết một vòng!',
        map: ['S..b', 'G##.', 'b..b']
      },
      {
        id: 'pup-if-gate', title: 'Cái cổng', dir: 'up', blocks: ['forward', 'left', 'right', 'repeat', 'iftree'], best: 4, max: 5,
        intro: 'Đường đi hình cái cổng. Cún không cần biết mỗi đoạn dài bao nhiêu: gặp cây thì rẽ!',
        map: ['b..b', '.##.', 'S##G']
      },
      {
        id: 'pup-if-spiral', title: 'Xoắn ốc', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat', 'iftree'], best: 5, max: 6,
        intro: 'Đường xoắn ốc dài lắm, mà vòng lặp chỉ lặp được nhiều nhất 9 lần. Mỗi lần lặp cho Cún đi hai bước xem sao!',
        map: ['S...b', '####.', 'b.G#.', '.###.', 'b...b']
      },
      {
        id: 'pup-if-lane', title: 'Tránh cây', dir: 'right', blocks: ['forward', 'left', 'right', 'repeat', 'iftree'], best: 6, max: 8,
        intro: 'Gặp cây chắn đường thì lách sang đường bên cạnh: rẽ phải, đi tới, rồi rẽ trái.',
        map: ['S.b#...', '##....G']
      },
      {
        id: 'pup-if-twice', title: 'Hỏi hai lần', dir: 'left', blocks: ['forward', 'left', 'right', 'repeat', 'iftree'], best: 6, max: 8,
        intro: 'Rẽ một lần rồi mà trước mặt vẫn là cây thì sao? Đặt hai khối "Nếu gặp cây" liền nhau!',
        map: ['b.S.b', '####.', '####G']
      },
      {
        id: 'pup-if-dead-end', title: 'Ngõ cụt', dir: 'up', blocks: ['forward', 'left', 'right', 'repeat', 'iftree'], best: 6, max: 8,
        intro: 'Cục xương nằm trong ngõ cụt. Vào lấy xong thì Cún phải tự quay đầu đi ra!',
        map: ['G..b', '.##.', 'b##S']
      }
    ]
  }
];
