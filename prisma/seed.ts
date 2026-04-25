import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Users
  const adminPw = await bcrypt.hash("admin123", 10);
  const staffPw = await bcrypt.hash("staff123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@treemap.vn" },
    update: {},
    create: { email: "admin@treemap.vn", name: "Admin BQL", password: adminPw, role: "ADMIN" },
  });

  const staff = await prisma.user.upsert({
    where: { email: "staff@treemap.vn" },
    update: {},
    create: { email: "staff@treemap.vn", name: "Nhân viên Cây xanh", password: staffPw, role: "STAFF" },
  });

  console.log("✅ Users created");

  // Tree categories
  const categories = await Promise.all([
    prisma.treeCategory.upsert({
      where: { id: "cat-bang" },
      update: {},
      create: {
        id: "cat-bang",
        nameVi: "Bàng lá nhỏ",
        nameEn: "Tropical Almond",
        nameSci: "Terminalia catappa",
        flowerSeason: "Tháng 3 - 5",
        flowerColor: "Trắng nhạt, nhỏ li ti",
        growthRate: "Nhanh",
        ecology: "Cây thân gỗ lớn, tán xòe rộng, lá đổi màu đỏ đẹp vào cuối năm trước khi rụng. Cung cấp bóng mát tốt. Quả ăn được, chim chóc ưa thích.",
        fengShui: "Cây Bàng mang ý nghĩa che chở, bảo vệ. Tán lá rộng tượng trưng cho sự bao bọc, che chắn cho gia đình. Thích hợp trồng phía đông hoặc đông nam nhà.",
        imageUrl: "https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=600&q=80",
      },
    }),
    prisma.treeCategory.upsert({
      where: { id: "cat-phuong" },
      update: {},
      create: {
        id: "cat-phuong",
        nameVi: "Phượng vĩ",
        nameEn: "Royal Poinciana",
        nameSci: "Delonix regia",
        flowerSeason: "Tháng 5 - 7 (mùa hè)",
        flowerColor: "Đỏ cam rực rỡ",
        growthRate: "Nhanh",
        ecology: "Cây hoa đặc trưng của mùa hè Việt Nam. Hoa đỏ rực rỡ nở vào đầu mùa hè. Tán rộng, cành nhánh đẹp. Thân cây có đặc điểm thẩm mỹ cao.",
        fengShui: "Phượng Vĩ đại diện cho sự rực rỡ, thành công và may mắn. Màu đỏ của hoa tượng trưng cho tài lộc, phú quý. Phù hợp trồng ở các khu vực công cộng, tạo sinh khí.",
        imageUrl: "https://images.unsplash.com/photo-1566408669374-5a6d5dca1ef5?w=600&q=80",
      },
    }),
    prisma.treeCategory.upsert({
      where: { id: "cat-long" },
      update: {},
      create: {
        id: "cat-long",
        nameVi: "Long não",
        nameEn: "Camphor Tree",
        nameSci: "Cinnamomum camphora",
        flowerSeason: "Tháng 4 - 5",
        flowerColor: "Vàng nhạt",
        growthRate: "Trung bình",
        ecology: "Cây thường xanh, lá có mùi thơm dịu nhẹ của long não. Tán lá xanh quanh năm. Có tác dụng xua đuổi côn trùng tự nhiên.",
        fengShui: "Long não là cây thần thánh trong văn hóa Á Đông, biểu tượng của trường thọ và trí tuệ. Hương thơm giúp thanh lọc không khí, xua tà khí và mang lại bình an cho gia đình.",
        imageUrl: "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=600&q=80",
      },
    }),
    prisma.treeCategory.upsert({
      where: { id: "cat-sanh" },
      update: {},
      create: {
        id: "cat-sanh",
        nameVi: "Sanh",
        nameEn: "Chinese Banyan",
        nameSci: "Ficus benjamina",
        flowerSeason: "Không hoa đặc trưng",
        flowerColor: "—",
        growthRate: "Trung bình",
        ecology: "Cây thường xanh, lá nhỏ bóng. Bộ rễ đẹp, phù hợp làm cây cảnh quan. Chịu được điều kiện đô thị tốt. Hấp thụ bụi và tạp chất không khí hiệu quả.",
        fengShui: "Sanh tượng trưng cho sự trường tồn, vững chắc và thịnh vượng. Bộ rễ khỏe mạnh biểu tượng cho nền tảng gia đình vững chắc. Cây giữ tài lộc, không cho vận khí thoát ra.",
        imageUrl: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80",
      },
    }),
    prisma.treeCategory.upsert({
      where: { id: "cat-muong" },
      update: {},
      create: {
        id: "cat-muong",
        nameVi: "Muồng vàng",
        nameEn: "Golden Shower Tree",
        nameSci: "Cassia fistula",
        flowerSeason: "Tháng 3 - 5",
        flowerColor: "Vàng tươi rực rỡ",
        growthRate: "Trung bình",
        ecology: "Hoa vàng rủ thành chùm dài, rất đẹp. Cây rụng lá một phần vào mùa khô trước khi ra hoa. Trái dài như chiếc gậy màu đen, chứa nhân có vị ngọt.",
        fengShui: "Muồng Vàng mang ý nghĩa vàng vọt, phú quý. Hoa vàng tượng trưng cho vàng bạc, tài lộc tuôn trào. Rất phù hợp trồng tại khuôn viên nhà để thu hút tài vận.",
        imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
      },
    }),
    prisma.treeCategory.upsert({
      where: { id: "cat-dau" },
      update: {},
      create: {
        id: "cat-dau",
        nameVi: "Dầu rái",
        nameEn: "Keruing Tree",
        nameSci: "Dipterocarpus alatus",
        flowerSeason: "Tháng 2 - 3",
        flowerColor: "Trắng hồng",
        growthRate: "Chậm",
        ecology: "Cây gỗ quý của rừng nhiệt đới Việt Nam. Thân thẳng, cao lớn, tán rộng. Hạt có cánh quay tròn khi rơi. Là cây di sản quan trọng trong hệ sinh thái đô thị.",
        fengShui: "Dầu Rái là cây thể hiện sức mạnh và uy nghiêm. Thân cây cao vút tượng trưng cho chí khí vươn cao. Bảo vệ ngôi nhà khỏi tà khí và mang lại vượng khí dồi dào.",
        imageUrl: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=600&q=80",
      },
    }),
    prisma.treeCategory.upsert({
      where: { id: "cat-loc-vung" },
      update: {},
      create: {
        id: "cat-loc-vung",
        nameVi: "Lộc vừng",
        nameEn: "Barringtonia",
        nameSci: "Barringtonia acutangula",
        flowerSeason: "Tháng 6 - 9",
        flowerColor: "Đỏ hồng, hoa rủ thành chùm dài",
        growthRate: "Trung bình",
        ecology: "Cây ưa ẩm, thường trồng gần hồ nước. Hoa đỏ hồng rủ thành chùm dài và đẹp vào buổi tối. Lá xanh quanh năm, tán đẹp và rũ tự nhiên.",
        fengShui: "Lộc Vừng là cây chiêu lộc, chiêu tài bậc nhất trong phong thủy. 'Lộc' nghĩa là tài lộc. Hoa đỏ tượng trưng cho may mắn, hưng thịnh. Trồng cạnh hồ nước càng tăng vượng khí.",
        imageUrl: "https://images.unsplash.com/photo-1467043198406-dc953a3defa0?w=600&q=80",
      },
    }),
    prisma.treeCategory.upsert({
      where: { id: "cat-me" },
      update: {},
      create: {
        id: "cat-me",
        nameVi: "Me chua",
        nameEn: "Tamarind",
        nameSci: "Tamarindus indica",
        flowerSeason: "Tháng 3 - 4",
        flowerColor: "Vàng có sọc đỏ",
        growthRate: "Chậm",
        ecology: "Cây thân gỗ lớn, sống lâu năm. Trái me chua có giá trị ẩm thực cao. Tán lá nhỏ và dày tạo bóng mát dễ chịu. Cây chịu hạn tốt.",
        fengShui: "Me Chua mang ý nghĩa cân bằng âm dương. Vị chua tượng trưng cho sự cân bằng trong cuộc sống. Cây lâu năm biểu tượng cho bền bỉ, kiên định và ổn định gia đình.",
        imageUrl: "https://images.unsplash.com/photo-1502004241641-db2b5b3c7949?w=600&q=80",
      },
    }),
    prisma.treeCategory.upsert({
      where: { id: "cat-gao" },
      update: {},
      create: {
        id: "cat-gao",
        nameVi: "Gạo / Gòn",
        nameEn: "Silk Cotton Tree",
        nameSci: "Ceiba pentandra",
        flowerSeason: "Tháng 12 - 2 (mùa khô)",
        flowerColor: "Trắng kem hoặc hồng nhạt",
        growthRate: "Nhanh",
        ecology: "Cây to lớn, có bạnh vè ở gốc rất ấn tượng. Hoa nở vào mùa khô khi cây rụng lá. Bông gòn trắng bay phủ kín khu vực xung quanh vào mùa quả chín.",
        fengShui: "Gòn là cây thần thánh trong nhiều nền văn hóa Đông Nam Á. Biểu tượng của sức mạnh, trường thọ và che chở. Gốc bạnh vè uy nghi tượng trưng cho nền tảng vững chắc.",
        imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&q=80",
      },
    }),
    prisma.treeCategory.upsert({
      where: { id: "cat-sua" },
      update: {},
      create: {
        id: "cat-sua",
        nameVi: "Sưa đỏ",
        nameEn: "Vietnamese Rosewood",
        nameSci: "Dalbergia tonkinensis",
        flowerSeason: "Tháng 2 - 4",
        flowerColor: "Vàng nhạt, hoa chùm",
        growthRate: "Chậm",
        ecology: "Gỗ quý hiếm, có mùi thơm đặc trưng. Hoa vàng nhỏ nở thành chùm vào đầu xuân trước khi ra lá. Là loài gỗ quý được bảo vệ tại Việt Nam.",
        fengShui: "Sưa Đỏ là cây quý hiếm, mang ý nghĩa sang trọng và cao quý bậc nhất. Mùi hương đặc trưng giúp thanh lọc tâm trí, xua đuổi tà khí. Sở hữu cây Sưa là biểu tượng của gia đình phú quý.",
        imageUrl: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600&q=80",
      },
    }),
  ]);

  console.log(`✅ ${categories.length} tree categories created`);

  // Tree instances on map
  const treeData = [
    // Zone A - top left
    { categoryId: "cat-bang", x: 70, y: 120, status: "HEALTHY" as const, nursery: "Vườn ươm Hà Nội", plantedAt: new Date("2022-03-15"), notes: "Cây đầu tiên trồng tại Zone A" },
    { categoryId: "cat-phuong", x: 150, y: 100, status: "HEALTHY" as const, nursery: "Vườn ươm Xuân Mai", plantedAt: new Date("2022-04-01"), notes: null },
    { categoryId: "cat-long", x: 230, y: 130, status: "MONITORING" as const, nursery: "Vườn ươm Hà Nội", plantedAt: new Date("2022-03-20"), notes: "Theo dõi sau đợt mưa lớn" },
    { categoryId: "cat-muong", x: 80, y: 200, status: "HEALTHY" as const, nursery: "Vườn ươm Sóc Sơn", plantedAt: new Date("2022-05-10"), notes: null },
    { categoryId: "cat-sanh", x: 200, y: 210, status: "HEALTHY" as const, nursery: "Vườn ươm Sóc Sơn", plantedAt: new Date("2022-06-01"), notes: null },
    { categoryId: "cat-bang", x: 290, y: 180, status: "CRITICAL" as const, nursery: "Vườn ươm Hà Nội", plantedAt: new Date("2022-03-15"), notes: "Có dấu hiệu sâu đục thân, cần xử lý gấp" },
    // Zone B - top right
    { categoryId: "cat-dau", x: 480, y: 90, status: "HEALTHY" as const, nursery: "Vườn ươm Cúc Phương", plantedAt: new Date("2021-11-20"), notes: null },
    { categoryId: "cat-loc-vung", x: 560, y: 110, status: "HEALTHY" as const, nursery: "Vườn ươm Cúc Phương", plantedAt: new Date("2021-12-05"), notes: null },
    { categoryId: "cat-phuong", x: 650, y: 90, status: "HEALTHY" as const, nursery: "Vườn ươm Xuân Mai", plantedAt: new Date("2022-01-15"), notes: null },
    { categoryId: "cat-sua", x: 720, y: 130, status: "MONITORING" as const, nursery: "Vườn ươm Hà Nội", plantedAt: new Date("2021-09-10"), notes: "Cây quý, cần theo dõi thường xuyên" },
    { categoryId: "cat-dau", x: 500, y: 200, status: "HEALTHY" as const, nursery: "Vườn ươm Cúc Phương", plantedAt: new Date("2021-11-20"), notes: null },
    { categoryId: "cat-gao", x: 700, y: 210, status: "HEALTHY" as const, nursery: "Vườn ươm Bắc Giang", plantedAt: new Date("2020-03-01"), notes: "Cây lâu năm, đã qua vườn ươm 5 năm" },
    // Central Park
    { categoryId: "cat-long", x: 130, y: 460, status: "HEALTHY" as const, nursery: "Vườn ươm Hà Nội", plantedAt: new Date("2022-07-01"), notes: "Cây công viên trung tâm" },
    { categoryId: "cat-loc-vung", x: 175, y: 490, status: "HEALTHY" as const, nursery: "Vườn ươm Cúc Phương", plantedAt: new Date("2022-07-01"), notes: "Trồng cạnh hồ cảnh" },
    { categoryId: "cat-me", x: 220, y: 460, status: "HEALTHY" as const, nursery: "Vườn ươm Sóc Sơn", plantedAt: new Date("2019-05-20"), notes: "Cây cổ thụ, tuổi > 20 năm" },
    { categoryId: "cat-sanh", x: 150, y: 420, status: "MONITORING" as const, nursery: "Vườn ươm Hà Nội", plantedAt: new Date("2022-08-15"), notes: "Mới trồng, đang thích nghi" },
    // Zone C - bottom right
    { categoryId: "cat-bang", x: 460, y: 390, status: "HEALTHY" as const, nursery: "Vườn ươm Hà Nội", plantedAt: new Date("2023-01-10"), notes: null },
    { categoryId: "cat-muong", x: 540, y: 510, status: "HEALTHY" as const, nursery: "Vườn ươm Sóc Sơn", plantedAt: new Date("2023-02-14"), notes: null },
    { categoryId: "cat-phuong", x: 660, y: 380, status: "HEALTHY" as const, nursery: "Vườn ươm Xuân Mai", plantedAt: new Date("2023-01-20"), notes: null },
    { categoryId: "cat-gao", x: 750, y: 480, status: "CRITICAL" as const, nursery: "Vườn ươm Bắc Giang", plantedAt: new Date("2022-11-01"), notes: "Bị nấm gốc, đang xử lý" },
  ];

  let treeCount = 0;
  for (const data of treeData) {
    await prisma.tree.create({ data });
    treeCount++;
  }

  console.log(`✅ ${treeCount} trees planted on map`);

  // Some care logs
  const allTrees = await prisma.tree.findMany({ take: 5 });
  const logTypes = ["FERTILIZE", "PRUNE", "SPRAY", "INSPECT"] as const;

  for (const tree of allTrees) {
    await prisma.careLog.create({
      data: {
        treeId: tree.id,
        userId: staff.id,
        type: logTypes[Math.floor(Math.random() * logTypes.length)],
        content: "Kiểm tra định kỳ tháng 4/2025. Cây sinh trưởng tốt, không có dấu hiệu sâu bệnh.",
      },
    });
  }

  console.log("✅ Care logs created");
  console.log("\n🎉 Seed completed!");
  console.log("   Admin: admin@treemap.vn / admin123");
  console.log("   Staff: staff@treemap.vn / staff123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
