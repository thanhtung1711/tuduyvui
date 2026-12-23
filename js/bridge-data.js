// CONTENT: bridge levels (finding a way through, without getting stuck). Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, lessons: [...] }
// Level: { id (unique, starts with 'bridge-'), title, intro, kind, nodes, edges, start }
// kind:  'islands' = an island sinks when the puppy leaves it: visit every island once;
//        'bridges' = a bridge breaks when the puppy has crossed it: cross every bridge once.
// nodes: the islands, each [column, row] on a grid (row 0 at the back).
// edges: the bridges, each [island, island] (numbers from 0). A bridge joins two islands that are
//        neighbours on the grid, straight or slanted; two slanted bridges never cross.
// start: the island the puppy starts on. Left out = the child chooses it.
// tests/check-bridges.js checks that every level can be won, and that there is a way to get stuck
// (or else it would be no puzzle).

var BRIDGE_STAGES = [
  {
    id: 'bridge1', name: 'Đảo chìm', sub: 'ghé mỗi đảo đúng một lần', icon: '🏝️',
    lessons: [
      {
        id: 'bridge-first', title: 'Bốn hòn đảo', kind: 'islands', start: 1,
        nodes: [[1, 0], [2, 0], [0, 1], [1, 1]],
        edges: [[0, 1], [0, 3], [2, 3]],
        intro: 'Mỗi đảo có một khúc xương. Chạm đảo bên cạnh để Cún qua cầu. Coi chừng: Cún rời đảo nào thì đảo đó chìm xuống!'
      },
      {
        id: 'bridge-five', title: 'Đừng để sót', kind: 'islands', start: 2,
        nodes: [[0, 0], [1, 0], [2, 0], [1, 1], [2, 1]],
        edges: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]],
        intro: 'Đi sai là có đảo bị bỏ lại mà không quay về được. Nhìn hết các đảo rồi hãy đi!'
      },
      {
        id: 'bridge-six', title: 'Sáu hòn đảo', kind: 'islands', start: 2,
        nodes: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
        edges: [[0, 1], [0, 3], [1, 2], [1, 4], [3, 4], [4, 5]],
        intro: 'Lỡ hết đường thì bấm "Lùi lại" để đi lại một bước. Không lùi lần nào thì được ba sao!'
      },
      {
        id: 'bridge-corner', title: 'Đảo cụt', kind: 'islands', start: 0,
        nodes: [[0, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]],
        edges: [[0, 1], [1, 2], [1, 4], [2, 3], [2, 5], [4, 5]],
        intro: 'Đảo chỉ có một cây cầu là đảo cụt: vào rồi thì không ra được. Nên ghé nó lúc nào nhỉ?'
      },
      {
        id: 'bridge-seven', title: 'Bảy hòn đảo', kind: 'islands', start: 0,
        nodes: [[0, 0], [1, 0], [2, 0], [1, 1], [2, 1], [1, 2], [2, 2]],
        edges: [[0, 1], [1, 3], [2, 4], [3, 4], [3, 5], [3, 6], [4, 6], [5, 6]],
        intro: 'Bảy đảo rồi đấy. Dò đường bằng mắt trước, đi bằng tay sau!'
      }
    ]
  },
  {
    id: 'bridge2', name: 'Cầu gãy', sub: 'qua mỗi cây cầu đúng một lần', icon: '🌉',
    lessons: [
      {
        id: 'bridge-break', title: 'Cầu cũ', kind: 'bridges', start: 0,
        nodes: [[0, 0], [1, 0], [0, 1], [1, 1]],
        edges: [[0, 1], [0, 2], [1, 3], [2, 3]],
        intro: 'Giờ xương nằm trên cầu. Đảo không chìm nữa, nhưng cầu thì cũ lắm: Cún qua xong là cầu gãy!'
      },
      {
        id: 'bridge-tail', title: 'Thêm một nhánh', kind: 'bridges', start: 3,
        nodes: [[0, 0], [1, 0], [0, 1], [1, 1], [1, 2]],
        edges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]],
        intro: 'Đảo thì được ghé nhiều lần, nhưng mỗi cây cầu chỉ qua được một lần thôi.'
      },
      {
        id: 'bridge-six-bridges', title: 'Sáu cây cầu', kind: 'bridges', start: 2,
        nodes: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
        edges: [[0, 2], [0, 3], [1, 3], [2, 3], [2, 4], [3, 4]],
        intro: 'Trước khi rời một đảo, xem ở đó còn mấy cây cầu chưa qua.'
      },
      {
        id: 'bridge-seven-bridges', title: 'Bảy cây cầu', kind: 'bridges', start: 0,
        nodes: [[2, 0], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
        edges: [[0, 2], [1, 2], [1, 4], [2, 4], [2, 5], [3, 4], [4, 5]],
        intro: 'Đừng đi vào chỗ không còn cầu để ra khi vẫn còn xương ở nơi khác!'
      },
      {
        id: 'bridge-slant', title: 'Cầu bắc chéo', kind: 'bridges', start: 2,
        nodes: [[0, 0], [1, 0], [2, 0], [1, 1], [2, 1]],
        edges: [[0, 1], [0, 3], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4]],
        intro: 'Có cả cầu bắc chéo nữa. Cứ từ từ, trước mỗi bước nhìn xem có bị kẹt không.'
      },
      {
        id: 'bridge-eight', title: 'Tám cây cầu', kind: 'bridges', start: 4,
        nodes: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
        edges: [[0, 3], [0, 4], [1, 2], [1, 4], [2, 4], [2, 5], [3, 4], [4, 5]],
        intro: 'Tám khúc xương trên tám cây cầu. Đi một mạch được không?'
      },
      {
        id: 'bridge-nine', title: 'Chín cây cầu', kind: 'bridges', start: 0,
        nodes: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]],
        edges: [[0, 2], [1, 3], [2, 3], [2, 5], [2, 6], [3, 4], [3, 6], [4, 6], [5, 6]],
        intro: 'Đảo có số cầu lẻ (một, ba cây) rất đặc biệt: Cún phải bắt đầu hoặc kết thúc ở đó.'
      },
      {
        id: 'bridge-choose', title: 'Con chọn chỗ đứng', kind: 'bridges',
        nodes: [[0, 0], [1, 0], [0, 1], [1, 1], [1, 2]],
        edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]],
        intro: 'Lần này con chọn nơi Cún bắt đầu: chạm một đảo để đặt Cún. Mẹo: tìm đảo có số cầu lẻ!'
      },
      {
        id: 'bridge-choose-eight', title: 'Bắt đầu từ đâu?', kind: 'bridges',
        nodes: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]],
        edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5]],
        intro: 'Đếm số cầu ở từng đảo. Đảo nào có số cầu lẻ thì đặt Cún ở đó.'
      },
      {
        id: 'bridge-choose-ten', title: 'Mười cây cầu', kind: 'bridges',
        nodes: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2], [1, 2]],
        edges: [[0, 1], [0, 3], [1, 3], [1, 2], [1, 4], [3, 4], [3, 5], [4, 5], [4, 6], [5, 6]],
        intro: 'Mười cây cầu trở lên! Chọn đúng chỗ bắt đầu là đã xong một nửa.'
      }
    ]
  },
  {
    id: 'bridge3', name: 'Thử thách', sub: 'nhiều đảo, nhiều cầu', icon: '🏆',
    lessons: [
      {
        id: 'bridge-hard-eight', title: 'Tám hòn đảo', kind: 'islands', start: 0,
        nodes: [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1]],
        edges: [[0, 1], [0, 4], [1, 2], [2, 5], [2, 3], [2, 6], [3, 7], [4, 5], [5, 6], [6, 7]],
        intro: 'Trở lại với đảo chìm: ghé mỗi đảo một lần. Tám đảo, nhìn kỹ rồi đi!'
      },
      {
        id: 'bridge-hard-pick', title: 'Đặt Cún ở đâu?', kind: 'islands',
        nodes: [[1, 0], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
        edges: [[0, 1], [1, 2], [1, 4], [2, 5], [3, 4], [4, 5]],
        intro: 'Đảo chìm, và con chọn nơi Cún bắt đầu. Mẹo: đảo cụt nên là đảo đầu tiên hoặc đảo cuối cùng.'
      },
      {
        id: 'bridge-hard-nine', title: 'Chín hòn đảo', kind: 'islands', start: 6,
        nodes: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
        edges: [[0, 1], [0, 3], [1, 2], [1, 4], [2, 4], [3, 6], [3, 7], [4, 5], [4, 7], [5, 8], [6, 7]],
        intro: 'Chín đảo xếp thành ô vuông. Đi xoắn ốc hay đi ngoằn ngoèo?'
      },
      {
        id: 'bridge-hard-cross', title: 'Mười một cây cầu', kind: 'bridges', start: 4,
        nodes: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
        edges: [[0, 1], [0, 2], [1, 3], [2, 3], [2, 5], [3, 4], [3, 6], [4, 6], [4, 7], [5, 6], [6, 7]],
        intro: 'Cầu gãy: qua mỗi cây cầu một lần. Nhiều cầu lắm, đừng để bị kẹt!'
      },
      {
        id: 'bridge-hard-two-ends', title: 'Hai đảo cụt', kind: 'islands',
        nodes: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 2]],
        edges: [[0, 1], [0, 3], [1, 2], [1, 4], [1, 5], [3, 4], [4, 5], [5, 7], [6, 7]],
        intro: 'Đảo chìm, con chọn chỗ bắt đầu. Có hai đảo cụt thì một cái là đầu, một cái là cuối.'
      },
      {
        id: 'bridge-hard-ten', title: 'Mười hòn đảo', kind: 'islands', start: 3,
        nodes: [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
        edges: [[0, 1], [0, 4], [1, 2], [1, 5], [2, 3], [2, 6], [4, 5], [4, 7], [5, 6], [5, 8], [7, 8], [8, 9]],
        intro: 'Mười đảo. Dò cả đường đi bằng mắt trước khi chạm nhé!'
      },
      {
        id: 'bridge-hard-web', title: 'Mạng nhện', kind: 'bridges',
        nodes: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
        edges: [[0, 1], [0, 3], [1, 3], [1, 2], [1, 4], [1, 5], [2, 5], [3, 4], [4, 5], [4, 6], [5, 6]],
        intro: 'Cầu gãy, con chọn chỗ bắt đầu. Nhớ mẹo đảo có số cầu lẻ!'
      },
      {
        id: 'bridge-hard-maze', title: 'Quần đảo', kind: 'islands',
        nodes: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2]],
        edges: [[0, 1], [0, 3], [1, 2], [1, 4], [2, 5], [3, 4], [4, 5], [4, 7], [5, 6], [5, 8], [6, 9], [8, 9]],
        intro: 'Đảo chìm, mười đảo, tự chọn chỗ bắt đầu. Tìm đảo cụt trước!'
      },
      {
        id: 'bridge-hard-many', title: 'Mười ba cây cầu', kind: 'bridges',
        nodes: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
        edges: [[0, 1], [0, 3], [1, 4], [2, 4], [2, 5], [3, 4], [3, 6], [4, 5], [4, 7], [5, 7], [5, 8], [6, 7], [7, 8]],
        intro: 'Cầu gãy trên chín đảo. Bình tĩnh đếm cầu ở từng đảo!'
      },
      {
        id: 'bridge-hard-last', title: 'Nhà thám hiểm', kind: 'islands', start: 4,
        nodes: [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 2], [3, 2]],
        edges: [[0, 1], [0, 4], [1, 2], [1, 5], [2, 3], [2, 6], [3, 6], [4, 5], [5, 6], [5, 7], [5, 8], [7, 8], [8, 9]],
        intro: 'Bài cuối và khó nhất: đảo chìm, mười đảo. Chúc Cún may mắn!'
      }
    ]
  }
];
