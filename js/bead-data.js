// CONTENT: bead levels (patterns). Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, lessons: [...] }
// Level: { id (unique, starts with 'bead-'), title, intro, colors, shapes, ask, grid }
// colors: one letter per bead, in order: 'r' red, 'b' blue, 'y' yellow, 'g' green.
// shapes: one letter per bead: 'o' ball, 'c' cube, 't' cone. Left out = all balls.
// ask:    positions (from 0) of the beads the child has to find; the others are shown.
// grid:   true = the 9 beads sit in a box of 3 x 3, row by row, instead of on a string.
//
// On a string, colours follow one rule and shapes another: a group that repeats ('rbrbrb') or
// runs that grow ('rbrbbrbbb'). In a box, each of the two is the same along every row, the same
// down every column, or all different in every row and every column.
// tests/check-beads.js checks that what the child sees leads to one answer only.

var BEAD_STAGES = [
  {
    id: 'bead1', name: 'Lặp lại', sub: 'một nhóm hạt cứ lặp đi lặp lại', icon: '🔁',
    lessons: [
      {
        id: 'bead-first', title: 'Đỏ rồi xanh', colors: 'rbrbrbrb', ask: [6, 7],
        intro: 'Cún đang xâu vòng hạt. Xem các hạt đi theo thứ tự nào, chọn hạt cho chỗ trống rồi bấm "Xâu thử" nhé!'
      },
      {
        id: 'bead-three', title: 'Ba màu', colors: 'rbyrbyrby', ask: [4, 8],
        intro: 'Có ba màu lần lượt nối nhau. Chỗ trống ở giữa cũng theo đúng thứ tự đó!'
      },
      {
        id: 'bead-pair', title: 'Hai đỏ một xanh', colors: 'rrbrrbrrb', ask: [2, 4, 7],
        intro: 'Một nhóm hạt có thể có hai hạt giống nhau. Tìm xem nhóm nào lặp lại nhé!'
      },
      {
        id: 'bead-four', title: 'Nhóm bốn hạt', colors: 'rbbyrbbyrbby', ask: [2, 4, 7, 9],
        intro: 'Nhóm lặp lại lần này dài hơn. Đếm xem mỗi nhóm có mấy hạt!'
      },
      {
        id: 'bead-hide', title: 'Trống ở đầu', colors: 'gygrgygrgy', ask: [0, 3, 6, 9],
        intro: 'Chỗ trống nằm ngay đầu chuỗi. Xem phía sau để đoán phía trước nhé!'
      }
    ]
  },
  {
    id: 'bead2', name: 'Lớn dần', sub: 'mỗi lần lại thêm hạt', icon: '📈',
    lessons: [
      {
        id: 'bead-grow', title: 'Thêm một hạt xanh', colors: 'rbrbbrbbbr', ask: [1, 5, 8],
        intro: 'Sau mỗi hạt đỏ, số hạt xanh lại nhiều hơn một. Đếm kỹ từng nhóm nhé!'
      },
      {
        id: 'bead-stairs', title: 'Một, hai, ba, bốn', colors: 'rbbrrrbbbb', ask: [2, 5, 8],
        intro: 'Một đỏ, hai xanh, ba đỏ... Mỗi nhóm nhiều hơn nhóm trước một hạt!'
      },
      {
        id: 'bead-keep', title: 'Chỉ màu đỏ lớn lên', colors: 'rbyrrbyrrrby', ask: [4, 6, 9, 10],
        intro: 'Có màu thêm hạt, có màu vẫn giữ nguyên. Con xem màu nào lớn lên?'
      },
      {
        id: 'bead-both', title: 'Cả hai cùng lớn', colors: 'ygyyggyyyggg', ask: [3, 5, 8, 9],
        intro: 'Cả vàng lẫn xanh lá đều thêm hạt sau mỗi lượt. Đếm từng nhóm nhé!'
      },
      {
        id: 'bead-jump', title: 'Thêm hai hạt', colors: 'rbrrrbrrrrrb', ask: [2, 5, 8],
        intro: 'Lần này mỗi lượt thêm tới hai hạt. Đếm số hạt đỏ ở từng nhóm xem!'
      },
      {
        id: 'bead-fixed', title: 'Hai xanh giữ nguyên', colors: 'bbrbbrrbbrrr', ask: [2, 4, 6, 7],
        intro: 'Lúc nào cũng hai hạt xanh, còn hạt đỏ thì thêm dần. Đếm số hạt đỏ nhé!'
      },
      {
        id: 'bead-middle', title: 'Ở giữa lớn lên', colors: 'rgbrggbrgggb', ask: [2, 3, 6, 8],
        intro: 'Mỗi nhóm bắt đầu bằng đỏ, kết thúc bằng xanh dương. Ở giữa có mấy hạt xanh lá?'
      },
      {
        id: 'bead-from-two', title: 'Bắt đầu từ hai', colors: 'yybyyybyyyyb', ask: [2, 3, 7, 9],
        intro: 'Hai vàng, ba vàng, bốn vàng... Sau mỗi nhóm vàng là một hạt xanh.'
      },
      {
        id: 'bead-three-grow', title: 'Ba màu cùng lớn', colors: 'rbyrrbbyyrrr', ask: [2, 4, 8, 10],
        intro: 'Ba màu lần lượt nối nhau, lượt sau mỗi màu nhiều hơn lượt trước một hạt.'
      },
      {
        id: 'bead-uneven', title: 'Nhanh và chậm', colors: 'ryyrryyyyrrr', ask: [3, 4, 7, 10],
        intro: 'Đỏ mỗi lượt thêm một hạt, vàng mỗi lượt thêm hai hạt. Đếm từng nhóm thật kỹ!'
      }
    ]
  },
  {
    id: 'bead3', name: 'Màu và dáng', sub: 'màu theo một kiểu, dáng theo kiểu khác', icon: '🎨',
    lessons: [
      {
        id: 'bead-shape', title: 'Tròn và vuông', colors: 'rrrrrrrr', shapes: 'ococococ', ask: [5, 6],
        intro: 'Hạt bây giờ có nhiều dáng: tròn, vuông. Xem dáng đi theo thứ tự nào nhé!'
      },
      {
        id: 'bead-two', title: 'Xem màu, rồi xem dáng', colors: 'rbrbrbrb', shapes: 'ooccoocc', ask: [5, 7],
        intro: 'Màu đi theo một kiểu, dáng đi theo kiểu khác. Xem màu trước, rồi xem dáng!'
      },
      {
        id: 'bead-mix', title: 'Hai nhịp', colors: 'rrbrrbrrb', shapes: 'ococococo', ask: [2, 4, 7],
        intro: 'Màu lặp theo nhóm ba, dáng lặp theo nhóm hai. Tìm màu trước, tìm dáng sau nhé!'
      },
      {
        id: 'bead-cone', title: 'Thêm hạt nón', colors: 'ybybybybyb', shapes: 'octoctocto', ask: [3, 6, 8],
        intro: 'Có thêm hạt hình nón. Dáng nối nhau: tròn, vuông, nón. Còn màu thì sao?'
      },
      {
        id: 'bead-hard', title: 'Dáng lớn dần', colors: 'rgrgrgrgrg', shapes: 'ococcoccco', ask: [1, 3, 8],
        intro: 'Màu cứ lặp lại, còn số hạt vuông thì nhiều dần lên. Khó đấy, con thử xem!'
      },
      {
        id: 'bead-triple', title: 'Nhóm hai, nhóm ba', colors: 'rrbbrrbbrrbb', shapes: 'octoctoctoct', ask: [1, 2, 5, 10],
        intro: 'Màu đi theo từng đôi. Dáng nối nhau: tròn, vuông, nón. Tìm màu trước, tìm dáng sau!'
      },
      {
        id: 'bead-weave', title: 'Ba màu, hai dáng', colors: 'ygbygbygbygb', shapes: 'ooccooccoocc', ask: [1, 2, 5, 10],
        intro: 'Ba màu lần lượt nối nhau. Còn dáng thì hai tròn rồi hai vuông.'
      },
      {
        id: 'bead-colgrow', title: 'Màu lớn dần', colors: 'rbrbbrbbbr', shapes: 'ototototot', ask: [1, 3, 5, 6],
        intro: 'Dáng cứ tròn rồi nón. Còn số hạt xanh thì nhiều dần lên sau mỗi hạt đỏ!'
      },
      {
        id: 'bead-shapegrow', title: 'Ba dáng lớn dần', colors: 'ryryryryryry', shapes: 'octooccttooo', ask: [1, 3, 4, 8],
        intro: 'Màu cứ đỏ rồi vàng. Dáng thì tròn, vuông, nón, mỗi lượt lại thêm một hạt.'
      },
      {
        id: 'bead-twogrow', title: 'Màu lớn, dáng cũng lớn', colors: 'rbrrbbrrrbbb', shapes: 'ococcocccocc', ask: [1, 4, 6, 10],
        intro: 'Màu lớn dần một kiểu, dáng lớn dần kiểu khác. Màn khó nhất của chặng đây!'
      }
    ]
  },
  {
    id: 'bead4', name: 'Hộp hạt', sub: 'xem cả hàng ngang lẫn cột dọc', icon: '🎁',
    lessons: [
      {
        id: 'bead-box', title: 'Mỗi hàng một màu', grid: true, colors: 'rrrbbbyyy', ask: [4, 8],
        intro: 'Cún cất hạt vào hộp chín ngăn. Xem các hạt cùng hàng giống nhau ở điểm nào nhé!'
      },
      {
        id: 'bead-rowcol', title: 'Hàng màu, cột dáng', grid: true, colors: 'rrrbbbyyy', shapes: 'octoctoct', ask: [4, 8],
        intro: 'Cùng hàng thì cùng màu. Cùng cột thì cùng dáng. Xem cả hàng lẫn cột nhé!'
      },
      {
        id: 'bead-diff', title: 'Không màu nào trùng', grid: true, colors: 'rbyyrbbyr', ask: [2, 4, 6],
        intro: 'Mỗi hàng, mỗi cột đều có đủ ba màu, không màu nào lặp lại. Còn thiếu màu nào?'
      },
      {
        id: 'bead-turn', title: 'Cột màu, hàng dáng', grid: true, colors: 'gbrgbrgbr', shapes: 'oootttccc', ask: [1, 5, 6],
        intro: 'Lần này cùng cột thì cùng màu, cùng hàng thì cùng dáng. Đừng nhầm nhé!'
      },
      {
        id: 'bead-master', title: 'Đủ màu, đủ dáng', grid: true, colors: 'rbyyrbbyr', shapes: 'octtoccto', ask: [2, 4, 7],
        intro: 'Mỗi hàng, mỗi cột có đủ ba màu và đủ ba dáng. Tìm màu trước, tìm dáng sau!'
      },
      {
        id: 'bead-oneshape', title: 'Đủ ba dáng', grid: true, colors: 'ggggggggg', shapes: 'octtoccto', ask: [1, 3, 4, 7],
        intro: 'Hạt nào cũng xanh lá. Mỗi hàng, mỗi cột có đủ ba dáng, không dáng nào lặp lại.'
      },
      {
        id: 'bead-latrow', title: 'Hàng cùng dáng', grid: true, colors: 'rbybyryrb', shapes: 'ooocccttt', ask: [1, 3, 4, 6],
        intro: 'Cùng hàng thì cùng dáng. Còn màu thì mỗi hàng, mỗi cột có đủ ba màu.'
      },
      {
        id: 'bead-collat', title: 'Cột cùng màu', grid: true, colors: 'ybgybgybg', shapes: 'otccottco', ask: [0, 2, 5, 6],
        intro: 'Cùng cột thì cùng màu. Còn dáng thì mỗi hàng, mỗi cột có đủ ba dáng.'
      },
      {
        id: 'bead-rowlat', title: 'Hàng cùng màu', grid: true, colors: 'bbbgggrrr', shapes: 'tocctooct', ask: [0, 2, 6, 7],
        intro: 'Cùng hàng thì cùng màu. Còn dáng thì không dáng nào lặp lại trong hàng, trong cột.'
      },
      {
        id: 'bead-final', title: 'Hộp khó nhất', grid: true, colors: 'gryrygygr', shapes: 'cottcootc', ask: [0, 2, 5, 7],
        intro: 'Thiếu tới bốn hạt. Mỗi hàng, mỗi cột có đủ ba màu và đủ ba dáng. Con làm được mà!'
      }
    ]
  }
];
