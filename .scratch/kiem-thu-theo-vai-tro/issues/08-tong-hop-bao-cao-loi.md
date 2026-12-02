# 08: Tổng hợp báo cáo lỗi

**What to build:** Một báo cáo lỗi duy nhất, đặt cùng thư mục với spec, gom mọi phát hiện của ticket 01–07 để người dùng đọc và chọn lỗi cần sửa ở lô sau.

**Blocked by:** 02, 06, 07

**Status:** can-nguoi

Cần người: sau khi có báo cáo, người dùng quyết lỗi nào sửa, và quyết giữ hay dọn dữ liệu thử trên Supabase.

**Vùng chạm:** báo cáo kiểm thử

- [ ] Danh sách lỗi xếp theo mức Chặn, Nặng, Vừa, Nhẹ; mỗi lỗi đủ: mã, tiêu đề, vai trò và tài khoản, tầng, màn, bước tái hiện, mong đợi kèm dẫn chiếu AC/luật/design-spec, thực tế, ảnh chụp, loại
- [ ] Bảng phủ vai trò × màn không có ô trống: đạt, có lỗi (kèm mã), bị chặn đúng, hoặc chưa kiểm được (kèm lý do)
- [ ] Danh sách mọi bản ghi thử đã tạo trên Supabase: loại, mã, trại, tài khoản tạo
- [ ] Mục riêng xác nhận mười việc đã biết trong nhật ký 2026-12-02 còn hay hết; mục riêng các câu "spec chưa nói" gửi BA; kết quả bộ tự động của ticket 01
- [ ] Báo cáo và ảnh không chứa mật khẩu hay số liệu thật của Giấy xác nhận

## Comments

- 2026-12-02: Xong. Báo cáo ở bao-cao-loi.md (cùng thư mục với spec). Không kèm ảnh chụp. Chờ người dùng chọn lỗi cần sửa và quyết giữ hay dọn dữ liệu thử.
