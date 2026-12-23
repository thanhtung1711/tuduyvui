// CONTENT: garden levels (picture sudoku). Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, skill, lessons: [...] }
// Level: { id (unique, starts with 'veg-'), title, intro, grid }
// grid: one string per row, 4 x 4 or 6 x 6. '.' empty bed, '1'..'6' a vegetable already planted:
//       1 carrot, 2 broccoli, 3 eggplant, 4 corn, 5 tomato, 6 mushroom.
//       Plots are 2 x 2 in a 4 x 4 garden, 3 wide and 2 high in a 6 x 6 garden.
// skill: what a level of the stage may ask for (tests/check-gardens.js checks it):
//       1 = there is always a row, column or plot with one empty bed left
//       2 = also ruling vegetables out by looking at row, column and plot together
// New grids: node tools/make-gardens.js

var GARDEN_STAGES = [
  {
    id: 'veg1', name: 'Vườn nhỏ', sub: 'tìm rau còn thiếu', icon: '🌱', skill: 1,
    lessons: [
      {
        id: 'veg-first', title: 'Ô còn thiếu',
        intro: 'Mỗi hàng, mỗi cột, mỗi luống phải có đủ 4 loại rau, không trùng nhau. Chạm ô đất trống, rồi chọn rau còn thiếu nhé!',
        grid: ['24.3', '1.42', '423.', '31.4']
      },
      {
        id: 'veg-more', title: 'Thêm vài ô',
        intro: 'Tìm hàng, cột hoặc luống chỉ còn thiếu một cây, trồng vào đó trước nhé!',
        grid: ['342.', '1243', '4.3.', '2..4']
      },
      {
        id: 'veg-column', title: 'Nhìn theo cột',
        intro: 'Hàng còn thiếu nhiều thì nhìn sang cột xem còn thiếu rau gì nhé!',
        grid: ['423.', '3.2.', '241.', '13..']
      },
      {
        id: 'veg-plot', title: 'Nhìn theo luống',
        intro: 'Mỗi luống bốn ô cũng phải đủ 4 loại rau đó!',
        grid: ['34.2', '21..', '..2.', '1243']
      },
      {
        id: 'veg-thin', title: 'Vườn thưa hơn',
        intro: 'Trồng xong một cây là lại có ô mới dễ đoán. Cứ từ từ nhé!',
        grid: ['.321', '.2.3', '341.', '...4']
      }
    ]
  },
  {
    id: 'veg2', name: 'Loại trừ', sub: 'ô này không thể là rau gì?', icon: '🔍', skill: 2,
    lessons: [
      {
        id: 'veg-not', title: 'Không thể là…',
        intro: 'Ô trống không trồng được rau đã có trong hàng, cột và luống của nó. Vậy còn lại rau gì?',
        grid: ['.4.3', '.12.', '13.2', '4...']
      },
      {
        id: 'veg-cross', title: 'Hàng và cột',
        intro: 'Nhìn cả hàng lẫn cột của một ô để loại bớt rau nhé!',
        grid: ['..42', '241.', '....', '43.1']
      },
      {
        id: 'veg-where', title: 'Tìm chỗ cho rau',
        intro: 'Thử hỏi ngược lại: trong luống này, cà rốt còn trồng được ở ô nào?',
        grid: ['13.4', '421.', '....', '.4..']
      },
      {
        id: 'veg-corner', title: 'Góc vườn',
        intro: 'Bắt đầu từ góc nào có nhiều cây nhất: ở đó dễ đoán nhất!',
        grid: ['.4..', '.12.', '1.43', '4...']
      },
      {
        id: 'veg-left', title: 'Dồn về một bên',
        intro: 'Cây trồng sẵn dồn về bên trái. Dùng chúng để đoán dần sang bên phải nhé!',
        grid: ['1...', '32..', '43..', '.14.']
      },
      {
        id: 'veg-few', title: 'Vườn vắng',
        intro: 'Ít cây trồng sẵn hơn rồi. Bí thì bấm Gợi ý, Cún chỉ cho!',
        grid: ['3..4', '....', '.132', '..4.']
      },
      {
        id: 'veg-middle', title: 'Giữa vườn',
        intro: 'Tìm ô mà hàng, cột và luống của nó đã có đủ ba loại rau khác nhau.',
        grid: ['.31.', '..4.', '3...', '.23.']
      },
      {
        id: 'veg-slant', title: 'Hàng chéo',
        intro: 'Trồng được một cây rồi thì xem lại các ô bên cạnh: sẽ có ô mới đoán được!',
        grid: ['1...', '43..', '..3.', '3..4']
      },
      {
        id: 'veg-five', title: 'Chỉ năm cây',
        intro: 'Chỉ có năm cây trồng sẵn. Thử hỏi: trong luống này, bông cải còn trồng được ở ô nào?',
        grid: ['.3..', '1..4', '..13', '....']
      },
      {
        id: 'veg-hard4', title: 'Thử thách vườn nhỏ',
        intro: 'Màn khó nhất của vườn nhỏ đây. Con làm được mà!',
        grid: ['..2.', '1.4.', '.1..', '4...']
      }
    ]
  },
  {
    id: 'veg3', name: 'Vườn lớn', sub: '6 loại rau, luống 6 ô', icon: '🏡', skill: 2,
    lessons: [
      {
        id: 'veg-six', title: 'Sáu loại rau',
        intro: 'Vườn lớn có 6 loại rau. Mỗi hàng, mỗi cột, mỗi luống 6 ô phải đủ cả 6 loại!',
        grid: ['.36452', '42516.', '...5.6', '56.241', '.1.625', '652.14']
      },
      {
        id: 'veg-rows', title: 'Hàng sắp đầy',
        intro: 'Tìm hàng chỉ còn thiếu một cây, trồng vào đó trước rồi mới tới hàng khác.',
        grid: ['..436.', '361254', '645132', '.3..4.', '.1..23', '4235.6']
      },
      {
        id: 'veg-long', title: 'Luống dài',
        intro: 'Luống bây giờ có 2 hàng, 3 cột. Tìm luống sắp đầy trước nhé!',
        grid: ['456123', '.12..6', '63.4.2', '5.4..1', '.6.2.4', '.43615']
      },
      {
        id: 'veg-cols', title: 'Cột sắp đầy',
        intro: 'Cột nào chỉ còn một, hai ô trống? Bắt đầu từ đó nhé!',
        grid: ['163.45', '..4.61', '.42.56', '.1642.', '6.153.', '43...2']
      },
      {
        id: 'veg-slow', title: 'Kiên nhẫn nào',
        intro: 'Cứ tìm ô dễ nhất trước, vườn sẽ đầy dần.',
        grid: ['.3.156', '.5123.', '.2.6..', '16432.', '..6.13', '.15.62']
      },
      {
        id: 'veg-step', title: 'Từng bước một',
        intro: 'Mỗi cây trồng đúng lại mở ra một ô mới. Đừng vội!',
        grid: ['.46.25', '.3..61', '.145..', '3.514.', '.612.3', '..361.']
      },
      {
        id: 'veg-thin6', title: 'Vườn lớn thưa cây',
        intro: 'Nhiều ô trống hơn rồi. Nhìn kỹ hàng, cột và luống nhé!',
        grid: ['1..56.', '3.5.24', '....46', '.4.35.', '216435', '.5..1.']
      },
      {
        id: 'veg-wide', title: 'Vườn rộng thênh thang',
        intro: 'Ô nào khó thì bỏ qua, tìm ô khác dễ hơn rồi quay lại sau.',
        grid: ['52..63', '3.6...', '2..316', '.31.24', '.526..', '.6...2']
      },
      {
        id: 'veg-thinnest', title: 'Thưa nhất vườn',
        intro: 'Ít cây trồng sẵn nhất từ trước tới giờ. Bí quá thì bấm Gợi ý, Cún chỉ cho!',
        grid: ['..12.6', '.5....', '6.2..3', '3..4..', '16..25', '.2.641']
      },
      {
        id: 'veg-master', title: 'Người làm vườn giỏi',
        intro: 'Màn cuối của vườn lớn! Từ từ từng ô một nhé.',
        grid: ['42.1..', '...45.', '6..231', '3.254.', '.4...5', '53..2.']
      }
    ]
  }
];
