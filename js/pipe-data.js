// CONTENT: pipe levels (joining a network in the mind before touching it). Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, lessons: [...] }
// Level: { id (unique, starts with 'pipe-'), title, intro, pipes, turns, tap, bowls }
// pipes: the board as it has to be to win, one text per row (back row first), cells apart by a space.
//        A cell is a letter and a number of quarter turns clockwise (0 to 3), or '..' for no pipe:
//        'I' straight (turn 0: back to front), 'L' elbow (turn 0: back and right),
//        'T' tee (turn 0: back, right and front), 'X' cross.
// turns: for every cell, how many taps it is away from that at the start, one digit per cell ('0' = already right).
// tap:   where the water comes in on the rim: 'L1' = left side of row 1, 'T2' = top of column 2 (also 'R', 'B').
// bowls: where the bowls stand on the rim, written the same way. The level is won when all get water.
// tests/check-pipes.js checks that the board written here wins and the start does not.

var PIPE_STAGES = [
  {
    id: 'pipe1', name: 'Nối ống', sub: 'xoay ống cho nước chảy tới bát', icon: '🔧',
    lessons: [
      {
        id: 'pipe-first', title: 'Xoay một ống', tap: 'L0', bowls: ['R0'],
        pipes: ['I1 I1 I1'],
        turns: ['100'],
        intro: 'Cún khát nước! Nước từ thùng xanh chảy theo ống. Chạm một đoạn ống để xoay nó, cho nước chảy tới bát của Cún nhé!'
      },
      {
        id: 'pipe-elbow', title: 'Ống cong', tap: 'T0', bowls: ['B2'],
        pipes: ['L0 I1 L2', '.. .. I0'],
        turns: ['001', '001'],
        intro: 'Ống cong đổi hướng nước chảy. Ống nào có nước thì chuyển sang màu xanh.'
      },
      {
        id: 'pipe-turns', title: 'Rẽ mấy lần', tap: 'T1', bowls: ['R0'],
        pipes: ['.. I0 L1', '.. L0 L3'],
        turns: ['010', '030'],
        intro: 'Mỗi lần chạm, ống xoay một phần tư vòng theo chiều kim đồng hồ.'
      },
      {
        id: 'pipe-nine', title: 'Bàn chín ô', tap: 'L2', bowls: ['R0'],
        pipes: ['L1 I1 I1', 'I0 .. ..', 'L3 .. ..'],
        turns: ['210', '000', '200'],
        intro: 'Xoay càng ít lần càng nhiều sao. Nhìn xem ống cần quay về hướng nào rồi hãy chạm!'
      },
      {
        id: 'pipe-snake', title: 'Ống ngoằn ngoèo', tap: 'L1', bowls: ['B1'],
        pipes: ['L1 I1 L2', 'L3 .. I0', '.. L1 L3'],
        turns: ['112', '000', '021'],
        intro: 'Đường ống dài và ngoằn ngoèo. Lần theo từ thùng nước, từng đoạn một!'
      }
    ]
  },
  {
    id: 'pipe2', name: 'Ống thừa', sub: 'không phải ống nào cũng cần', icon: '🧩',
    lessons: [
      {
        id: 'pipe-spare', title: 'Có ống thừa', tap: 'L1', bowls: ['R1'],
        pipes: ['I3 I0 L3', 'I1 I1 I1'],
        turns: ['000', '111'],
        intro: 'Trên bàn có cả những ống không cần tới. Xoay chúng là phí một lần đấy!'
      },
      {
        id: 'pipe-spare-nine', title: 'Chọn đường', tap: 'L2', bowls: ['R0'],
        pipes: ['.. L1 I1', 'I0 I0 L0', 'I1 L3 L0'],
        turns: ['001', '010', '010'],
        intro: 'Có nhiều đường từ thùng tới bát. Tìm đường nào cần xoay ít nhất!'
      },
      {
        id: 'pipe-spare-long', title: 'Đường vòng', tap: 'T0', bowls: ['R0'],
        pipes: ['I0 L1 I1', 'L0 L3 T2', 'T1 L0 L3'],
        turns: ['131', '000', '000'],
        intro: 'Ống thẳng chỉ có hai kiểu: dọc hoặc ngang. Xoay một lần là đổi kiểu.'
      },
      {
        id: 'pipe-wide', title: 'Bàn rộng', tap: 'T3', bowls: ['B1'],
        pipes: ['L3 .. L1 L3', 'I3 .. L0 L2', 'I3 L1 I1 L3'],
        turns: ['0011', '0010', '0002'],
        intro: 'Bàn rộng hơn rồi. Dò đường bằng mắt từ bát ngược về thùng cũng được!'
      },
      {
        id: 'pipe-wide-long', title: 'Đường xa', tap: 'T3', bowls: ['B2'],
        pipes: ['L2 I2 L1 L3', 'I1 L1 L3 I3', 'L3 L0 L2 L1'],
        turns: ['0031', '0300', '0000'],
        intro: 'Bát ở xa thùng nước. Đoạn nào đã đúng hướng thì đừng động vào!'
      },
      {
        id: 'pipe-tee', title: 'Ống ba ngả', tap: 'T2', bowls: ['B1'],
        pipes: ['L1 L2 I0 L0', 'I0 L0 L3 L2', 'L0 L2 T3 I0'],
        turns: ['2000', '1000', '3000'],
        intro: 'Ống ba ngả cho nước chảy ra hai phía. Nước chảy ra ngoài một chút cũng không sao.'
      },
      {
        id: 'pipe-full', title: 'Kín cả bàn', tap: 'L0', bowls: ['B1'],
        pipes: ['I1 L2 L0 T0', 'L3 L0 I1 L2', 'L3 L1 I1 L3'],
        turns: ['1100', '0200', '0302'],
        intro: 'Ô nào cũng có ống. Đừng xoay bừa: mỗi lần chạm đều bị đếm!'
      },
      {
        id: 'pipe-wide-snake', title: 'Rắn nước', tap: 'T2', bowls: ['B3'],
        pipes: ['L1 I1 L3 I0', 'L0 I1 L2 L2', 'L2 L2 L0 L2'],
        turns: ['2110', '3100', '0020'],
        intro: 'Đường ống uốn như con rắn. Lần theo từng đoạn nhé!'
      },
      {
        id: 'pipe-big', title: 'Bàn mười sáu ô', tap: 'L3', bowls: ['R0'],
        pipes: ['I0 T2 L0 L1', 'T2 L1 I1 L3', 'L1 L3 L1 ..', 'L3 .. T2 ..'],
        turns: ['0001', '0002', '3100', '3000'],
        intro: 'Bàn to nhất từ đầu tới giờ. Con tìm đường trước, xoay sau!'
      },
      {
        id: 'pipe-big-long', title: 'Thợ ống nước', tap: 'T2', bowls: ['R3'],
        pipes: ['L1 L2 I0 I2', 'I0 L0 L3 I3', 'L0 I1 I1 L2', '.. L2 L0 L0'],
        turns: ['1110', '1020', '2001', '0001'],
        intro: 'Đường rất dài. Kiên nhẫn lần theo là tới!'
      }
    ]
  },
  {
    id: 'pipe3', name: 'Chia nước', sub: 'nhiều bát cùng có nước', icon: '🥣',
    lessons: [
      {
        id: 'pipe-two', title: 'Hai cái bát', tap: 'L1', bowls: ['R0', 'R1'],
        pipes: ['L1 I1 T1', 'L3 .. L0'],
        turns: ['210', '101'],
        intro: 'Cún có hai cái bát. Ống ba ngả sẽ chia nước ra hai đường!'
      },
      {
        id: 'pipe-two-nine', title: 'Chia đôi dòng nước', tap: 'L0', bowls: ['B0', 'B2'],
        pipes: ['L2 .. ..', 'L0 L2 ..', 'L1 T3 L2'],
        turns: ['000', '100', '201'],
        intro: 'Cả hai bát đều phải có nước thì mới xong.'
      },
      {
        id: 'pipe-two-spare', title: 'Hai bát, có ống thừa', tap: 'L1', bowls: ['R1', 'R2'],
        pipes: ['I3 I1 L2', 'L2 I1 L1', 'L0 I1 T3'],
        turns: ['000', '301', '002'],
        intro: 'Lại có ống thừa. Tìm chỗ dòng nước tách làm hai trước!'
      },
      {
        id: 'pipe-two-wide', title: 'Hai bát xa nhau', tap: 'T1', bowls: ['B0', 'R1'],
        pipes: ['I2 L0 I1 L2', 'I3 I2 .. T0', 'L1 I1 I1 L3'],
        turns: ['0112', '0001', '0011'],
        intro: 'Hai bát ở hai nơi. Nước phải tách ra ở đâu đó giữa đường.'
      },
      {
        id: 'pipe-two-full', title: 'Hai bát, kín bàn', tap: 'L0', bowls: ['B2', 'R1'],
        pipes: ['L2 L1 L2 T1', 'L0 L3 T0 I1', 'I2 L1 I0 L1'],
        turns: ['0300', '1030', '0010'],
        intro: 'Ô nào cũng có ống, và có hai bát. Nhìn kỹ rồi mới xoay nhé!'
      },
      {
        id: 'pipe-three', title: 'Ba cái bát', tap: 'T0', bowls: ['R0', 'R2', 'R1'],
        pipes: ['L0 I1 I1 T1', '.. .. .. T0', '.. .. .. L0'],
        turns: ['0102', '0003', '0002'],
        intro: 'Ba cái bát! Dòng nước phải tách ra hai lần.'
      },
      {
        id: 'pipe-three-spare', title: 'Ba bát, có ống thừa', tap: 'L2', bowls: ['B3', 'R1', 'B1'],
        pipes: ['I3 .. L1 L2', 'T1 .. I0 T0', 'I1 T1 L3 I0'],
        turns: ['0023', '0013', '0001'],
        intro: 'Ba bát và nhiều ống thừa. Đi ngược từ mỗi bát về thùng nước xem!'
      },
      {
        id: 'pipe-two-big', title: 'Bàn to, hai bát', tap: 'L0', bowls: ['B3', 'B0'],
        pipes: ['I1 L2 L0 ..', 'L2 L0 L2 ..', 'L3 I2 I0 ..', 'L1 I1 T3 L2'],
        turns: ['1200', '0210', '0000', '2010'],
        intro: 'Bàn mười sáu ô với hai cái bát. Từ từ thôi!'
      },
      {
        id: 'pipe-three-big', title: 'Bàn to, ba bát', tap: 'L3', bowls: ['B2', 'B3', 'R2'],
        pipes: ['L1 I1 L2 L1', 'I0 L0 L0 L2', 'I0 .. L1 T0', 'L3 .. L1 T2'],
        turns: ['2010', '1003', '1000', '0011'],
        intro: 'Ba bát trên bàn to. Tìm các ống ba ngả: nước tách ra ở đó.'
      },
      {
        id: 'pipe-last', title: 'Cả nhà uống nước', tap: 'L1', bowls: ['R1', 'R2', 'B1'],
        pipes: ['.. L1 I1 I1 L2', 'L2 I0 T0 L2 T0', 'I0 I0 L2 L0 L0', 'L0 T2 L1 L1 L1'],
        turns: ['03111', '01000', '00002', '13000'],
        intro: 'Bài cuối: bàn hai mươi ô, ba cái bát. Thợ ống nước giỏi nhất là con!'
      }
    ]
  }
];
